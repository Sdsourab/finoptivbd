"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SESSION_KEY = "finoptiv_sid";
const REF_KEY = "finoptiv_ref_tag";
const UTM_KEY = "finoptiv_utm_campaign";
const ENDPOINT = "/api/backend/analytics/event";

function getSessionId(): string {
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid || sid.length < 12) {
      sid =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID().replace(/-/g, "").slice(0, 24)
          : `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `ephem_${Date.now()}`;
  }
}

function getDeviceType(): "desktop" | "mobile" | "tablet" {
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function sendEvent(payload: Record<string, unknown>, useBeacon = false) {
  const body = JSON.stringify(payload);
  try {
    if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt user actions.
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeMsRef = useRef(0);
  const visibleSinceRef = useRef<number | null>(null);
  const maxScrollRef = useRef(0);
  const currentPathRef = useRef("");
  const currentTitleRef = useRef("");
  const sentEngagementRef = useRef(false);

  // Store ?ref= / ?utm_source= / ?utm_campaign= once per session so full journeys are attributed.
  useEffect(() => {
    if (typeof window === "undefined" || navigator.webdriver) return;
    const rawRef =
      searchParams.get("ref") ||
      searchParams.get("utm_source") ||
      searchParams.get("source");
    const rawCampaign = searchParams.get("utm_campaign");
    try {
      if (rawRef) window.sessionStorage.setItem(REF_KEY, rawRef.slice(0, 80));
      if (rawCampaign) window.sessionStorage.setItem(UTM_KEY, rawCampaign.slice(0, 80));
    } catch {
      // ignore storage quota errors
    }
  }, [searchParams]);

  // Track page_view + active time + max scroll depth per route.
  useEffect(() => {
    if (typeof window === "undefined" || navigator.webdriver) return;
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api/")) return;

    const sessionId = getSessionId();
    const deviceType = getDeviceType();
    let refTag: string | undefined;
    let utmCampaign: string | undefined;
    try {
      refTag = window.sessionStorage.getItem(REF_KEY) || undefined;
      utmCampaign = window.sessionStorage.getItem(UTM_KEY) || undefined;
    } catch {
      // ignore
    }

    currentPathRef.current = pathname;
    currentTitleRef.current = document.title.slice(0, 200);
    activeMsRef.current = 0;
    visibleSinceRef.current = document.visibilityState === "visible" ? Date.now() : null;
    maxScrollRef.current = 0;
    sentEngagementRef.current = false;

    sendEvent({
      session_id: sessionId,
      event_type: "page_view",
      path: pathname,
      page_title: currentTitleRef.current,
      referrer: document.referrer || undefined,
      ref_tag: refTag,
      utm_campaign: utmCampaign,
      device_type: deviceType,
    });

    function flushEngagement() {
      if (sentEngagementRef.current) return;
      if (visibleSinceRef.current !== null) {
        activeMsRef.current += Date.now() - visibleSinceRef.current;
        visibleSinceRef.current = null;
      }
      const secs = Math.min(7200, Math.round(activeMsRef.current / 1000));
      if (secs < 2 && maxScrollRef.current < 10) return;
      sentEngagementRef.current = true;
      sendEvent(
        {
          session_id: sessionId,
          event_type: "engagement",
          path: currentPathRef.current,
          page_title: currentTitleRef.current,
          ref_tag: refTag,
          device_type: deviceType,
          duration_seconds: secs,
          scroll_pct: maxScrollRef.current,
        },
        true,
      );
    }

    function onScroll() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        maxScrollRef.current = 100;
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
      if (pct > maxScrollRef.current) maxScrollRef.current = pct;
    }

    function onVisibility() {
      if (document.visibilityState === "hidden") {
        if (visibleSinceRef.current !== null) {
          activeMsRef.current += Date.now() - visibleSinceRef.current;
          visibleSinceRef.current = null;
        }
        flushEngagement();
      } else {
        sentEngagementRef.current = false;
        visibleSinceRef.current = Date.now();
      }
    }

    function onPageHide() {
      flushEngagement();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      flushEngagement();
    };
  }, [pathname]);

  // Global lightweight click listener for CTAs, external links, GitHub, and contact actions.
  useEffect(() => {
    if (typeof window === "undefined" || navigator.webdriver) return;

    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const el = target.closest("[data-track], a, button") as HTMLElement | null;
      if (!el) return;
      if (window.location.pathname.startsWith("/admin")) return;

      let label = el.getAttribute("data-track") || "";
      if (!label && el.tagName === "A") {
        const href = (el as HTMLAnchorElement).href || "";
        if (href.startsWith("mailto:")) label = "Mailto link";
        else if (href.includes("mail.google.com")) label = "Gmail Web";
        else if (href.includes("github.com")) label = "GitHub link";
        else if (href.includes("linkedin.com")) label = "LinkedIn link";
        else if (href.includes("/work/")) label = `Project: ${el.textContent?.trim().slice(0, 40) || "View"}`;
      } else if (!label && el.tagName === "BUTTON") {
        const txt = (el.textContent || "").trim();
        if (/hire me|start a project|send message|write to sourav|order|copy/i.test(txt)) {
          label = txt.slice(0, 60);
        }
      }

      if (!label) return;
      let refTag: string | undefined;
      try {
        refTag = window.sessionStorage.getItem(REF_KEY) || undefined;
      } catch {
        // ignore
      }
      sendEvent(
        {
          session_id: getSessionId(),
          event_type: "click",
          path: window.location.pathname,
          ref_tag: refTag,
          device_type: getDeviceType(),
          target_label: label.slice(0, 120),
        },
        true,
      );
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

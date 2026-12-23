"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bold,
  Code2,
  Eye,
  FileText,
  Heading2,
  Link2,
  List,
  Plus,
  Quote,
  Trash2,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import { getCategories, getMethodologies } from "@/lib/api";
import type { Article, Category, ContentType, Methodology } from "@/lib/types";
import { ImageUpload } from "./ImageUpload";
import { MarkdownContent } from "../MarkdownContent";

function slugify(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

type StatDraft = {
  label: string;
  value: string;
};

type FormState = {
  content_type: ContentType;
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string;
  category_id: string;
  methodology_id: string;
  problem: string;
  data_description: string;
  method: string;
  result: string;
  business_implication: string;
  colab_url: string;
  dataset_available: boolean;
  notebook_available: boolean;
  deterministic: boolean;
  body_markdown: string;
  external_url: string;
  github_url: string;
  status: "draft" | "published";
};

function toFormState(a?: Article): FormState {
  return {
    content_type: a?.content_type ?? "case_study",
    title: a?.title ?? "",
    slug: a?.slug ?? "",
    excerpt: a?.excerpt ?? "",
    cover_image_url: a?.cover_image_url ?? "",
    category_id: a?.category_id ?? "",
    methodology_id: a?.methodology_id ?? "",
    problem: a?.problem ?? "",
    data_description: a?.data_description ?? "",
    method: a?.method ?? "",
    result: a?.result ?? "",
    business_implication: a?.business_implication ?? "",
    colab_url: a?.colab_url ?? "",
    dataset_available: a?.dataset_available ?? false,
    notebook_available: a?.notebook_available ?? false,
    deterministic: a?.deterministic ?? false,
    body_markdown: a?.body_markdown ?? "",
    external_url: a?.external_url ?? "",
    github_url: a?.github_url ?? "",
    status: a?.status ?? "draft",
  };
}

function countWords(value: string): number {
  return value
    .replace(/[#>*_~]/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

const fieldClass =
  "mt-1 w-full rounded-xl border border-white/10 bg-bg-card px-3.5 py-3 text-body text-text-primary placeholder:text-text-muted/70 focus:border-lime-accent/45 focus:outline-none";
const labelClass = "block text-small text-text-secondary";

export function ArticleForm({ initial }: { initial?: Article }) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [form, setForm] = useState<FormState>(toFormState(initial));
  const [stats, setStats] = useState<StatDraft[]>(
    initial?.stats?.map((s) => ({ label: s.label, value: s.value })) ?? [],
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [methodologies, setMethodologies] = useState<Methodology[]>([]);
  const [slugTouched, setSlugTouched] = useState(
    Boolean(initial?.slug && initial.slug !== slugify(initial.title)),
  );
  const [isExternal, setIsExternal] = useState(Boolean(initial?.external_url));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
    getMethodologies().then(setMethodologies).catch(() => setMethodologies([]));
  }, []);

  const analysisText = [
    form.problem,
    form.data_description,
    form.method,
    form.result,
    form.business_implication,
    form.body_markdown,
  ].join(" ");
  const wordCount = countWords(analysisText);
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function insertMarkdown(before: string, after = "") {
    const element = textareaRef.current;
    if (!element) return;

    const start = element.selectionStart;
    const end = element.selectionEnd;
    const selected = form.body_markdown.slice(start, end);
    const replacement = before + (selected || "your text") + after;
    const nextValue =
      form.body_markdown.slice(0, start) + replacement + form.body_markdown.slice(end);

    set("body_markdown", nextValue);

    requestAnimationFrame(() => {
      element.focus();
      const selectionStart = start + before.length;
      const selectionEnd = selectionStart + (selected || "your text").length;
      element.setSelectionRange(selectionStart, selectionEnd);
    });
  }

  function addStat() {
    setStats((current) => [...current, { label: "", value: "" }]);
  }

  function updateStat(index: number, key: keyof StatDraft, value: string) {
    setStats((current) =>
      current.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)),
    );
  }

  function removeStat(index: number) {
    setStats((current) => current.filter((_, idx) => idx !== index));
  }

  async function save(statusOverride: "draft" | "published" = form.status) {
    setSaving(true);
    setError(null);

    const title = form.title.trim();
    const slug = slugify(form.slug);
    const excerpt = form.excerpt.trim();

    if (!title || !slug || !excerpt) {
      setError("Title, slug and excerpt are required.");
      setSaving(false);
      return;
    }

    if (statusOverride === "published") {
      if (isExternal && !form.external_url.trim()) {
        setError("Add the external URL before publishing.");
        setSaving(false);
        return;
      }

      if (
        !isExternal &&
        form.content_type === "case_study" &&
        !form.business_implication.trim()
      ) {
        setError("Business Implication is required before publishing a case study.");
        setSaving(false);
        return;
      }

      if (!isExternal && form.content_type === "blog_post" && !form.body_markdown.trim()) {
        setError("Add the Markdown body before publishing a blog post.");
        setSaving(false);
        return;
      }
    }

    const cleanedStats = stats
      .map((s, idx) => ({
        label: s.label.trim(),
        value: s.value.trim(),
        sort_order: idx,
      }))
      .filter((s) => s.label && s.value);

    try {
      const payload: Record<string, unknown> = {
        content_type: form.content_type,
        title,
        slug,
        excerpt,
        cover_image_url: form.cover_image_url.trim() || null,
        category_id: form.category_id || null,
        methodology_id: form.methodology_id || null,
        colab_url: form.colab_url.trim() || null,
        dataset_available: form.dataset_available,
        notebook_available: form.notebook_available,
        deterministic: form.deterministic,
        status: statusOverride,
        external_url: isExternal && form.external_url.trim() ? form.external_url.trim() : null,
        github_url: form.github_url.trim() || null,
        reading_time_minutes: isExternal ? null : readingTime,
      };

      if (!isExternal) {
        if (form.content_type === "case_study") {
          payload.problem = form.problem;
          payload.data_description = form.data_description;
          payload.method = form.method;
          payload.result = form.result;
          payload.business_implication = form.business_implication;
        }
        payload.body_markdown = form.body_markdown;
      }

      const saved = initial
        ? await adminApi.updateArticle(initial.id, payload)
        : await adminApi.createArticle(payload);

      if (cleanedStats.length > 0 || (initial?.stats?.length ?? 0) > 0) {
        try {
          await adminApi.replaceArticleStats(saved.id, cleanedStats);
        } catch (statsErr) {
          setError(
            `Article saved, but impact stats failed: ${
              statsErr instanceof Error ? statsErr.message : "Unknown error"
            }. Opening edit view to retry.`,
          );
          router.push(`/admin/articles/${encodeURIComponent(saved.id)}`);
          router.refresh();
          return;
        }
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await save(form.status);
  }

  const checklist = [
    { label: "Title", done: form.title.trim().length > 0 },
    {
      label: "Short excerpt",
      done: form.excerpt.trim().length > 0 && form.excerpt.trim().length <= 220,
    },
    { label: "Cover image", done: form.cover_image_url.trim().length > 0 },
    {
      label: isExternal
        ? "External URL"
        : form.content_type === "case_study"
          ? "Business implication"
          : "Markdown body",
      done: isExternal
        ? form.external_url.trim().length > 0
        : form.content_type === "case_study"
          ? form.business_implication.trim().length > 0
          : form.body_markdown.trim().length > 0,
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-bg-card/55 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-accent">
              Publishing workspace
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-white">
              Write once. Preview exactly. Publish cleanly.
            </h2>
          </div>
          <div className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-text-muted">
            ~{readingTime} min read · {wordCount} words
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className={labelClass}>
            Content type
            <select
              value={form.content_type}
              onChange={(e) => set("content_type", e.target.value as ContentType)}
              className={fieldClass}
            >
              <option value="case_study">Case study</option>
              <option value="blog_post">Blog post</option>
            </select>
          </label>

          <label className={labelClass}>
            Status
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value as "draft" | "published")}
              className={fieldClass}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>

          <label className={labelClass}>
            Category
            <select
              value={form.category_id}
              onChange={(e) => set("category_id", e.target.value)}
              className={fieldClass}
            >
              <option value="">None</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Methodology
            <select
              value={form.methodology_id}
              onChange={(e) => set("methodology_id", e.target.value)}
              className={fieldClass}
            >
              <option value="">None</option>
              {methodologies.map((meth) => (
                <option key={meth.id} value={meth.id}>
                  {meth.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-bg-card/35 p-5 md:p-6">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-lime-accent" aria-hidden />
              <h2 className="font-display text-display-4 font-semibold text-white">Core details</h2>
            </div>

            <div className="mt-5 space-y-5">
              <label className={labelClass}>
                Title
                <input
                  value={form.title}
                  maxLength={240}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((current) => ({
                      ...current,
                      title,
                      ...(slugTouched ? {} : { slug: slugify(title) }),
                    }));
                  }}
                  required
                  className={fieldClass}
                  placeholder="A clear, useful title"
                />
              </label>

              <label className={labelClass}>
                Slug
                <input
                  value={form.slug}
                  maxLength={200}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", e.target.value);
                  }}
                  onBlur={() => set("slug", slugify(form.slug))}
                  required
                  className={fieldClass + " font-mono"}
                  placeholder="short-url-safe-slug"
                />
                <span className="mt-1 block text-caption text-text-muted">
                  Auto-formatted on blur. Public URL: /{form.content_type === "case_study" ? "work" : "writing"}/{slugify(form.slug) || "..."}
                </span>
              </label>

              <label className={labelClass}>
                Excerpt
                <textarea
                  value={form.excerpt}
                  maxLength={1000}
                  onChange={(e) => set("excerpt", e.target.value)}
                  required
                  rows={3}
                  className={fieldClass}
                  placeholder="One short paragraph that makes people want to open the full piece."
                />
                <span className="mt-1 block text-caption text-text-muted">
                  Recommended: 120–180 characters for search and social previews ({form.excerpt.length} chars).
                </span>
              </label>

              <ImageUpload
                value={form.cover_image_url}
                onChange={(url) => set("cover_image_url", url)}
                label="Cover image"
              />

              <div className="rounded-xl border border-white/10 bg-bg-card p-4">
                <label className="flex items-start gap-3 text-small text-text-secondary">
                  <input
                    type="checkbox"
                    checked={isExternal}
                    onChange={(e) => setIsExternal(e.target.checked)}
                    className="mt-1 accent-lime-accent"
                  />
                  <span>
                    <span className="font-semibold text-white">This content lives somewhere else</span>
                    <span className="mt-1 block text-text-muted">
                      Keep the Finoptiv page, cover image and social preview, but send readers to Medium, LinkedIn, Colab, GitHub, etc.
                    </span>
                  </span>
                </label>

                {isExternal ? (
                  <label className={labelClass + " mt-4"}>
                    External URL
                    <input
                      type="url"
                      value={form.external_url}
                      onChange={(e) => set("external_url", e.target.value)}
                      placeholder="https://..."
                      required
                      className={fieldClass}
                    />
                  </label>
                ) : null}
              </div>

              <label className={labelClass}>
                GitHub repository URL (optional)
                <input
                  type="url"
                  value={form.github_url}
                  onChange={(e) => set("github_url", e.target.value)}
                  placeholder="https://github.com/Sdsourab/your-repo"
                  className={fieldClass + " font-mono"}
                />
                <span className="mt-1 block text-caption text-text-muted">
                  Shows live official GitHub star count alongside the no-account Finoptiv star button.
                </span>
              </label>
            </div>
          </section>

          {!isExternal && form.content_type === "case_study" ? (
            <>
              <section className="rounded-2xl border border-white/10 bg-bg-card/35 p-5 md:p-6">
                <h2 className="font-display text-display-4 font-semibold text-white">Case study structure</h2>
                <p className="mt-2 text-small leading-6 text-text-muted">
                  These sections turn the analysis into a clear business story. Markdown is supported inside every field.
                </p>

                <div className="mt-5 space-y-4">
                  {[
                    ["Problem", "problem"],
                    ["Data", "data_description"],
                    ["Method", "method"],
                    ["Result", "result"],
                    ["Business Implication", "business_implication"],
                  ].map(([label, key]) => (
                    <label key={key} className={labelClass}>
                      {label}
                      <textarea
                        value={form[key as keyof FormState] as string}
                        onChange={(e) =>
                          set(key as keyof FormState, e.target.value as never)
                        }
                        rows={3}
                        className={fieldClass}
                        placeholder={"Write " + label.toLowerCase() + "..."}
                      />
                      {key === "business_implication" ? (
                        <span className="mt-1 block text-caption text-text-muted">
                          Required before publishing.
                        </span>
                      ) : null}
                    </label>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-bg-card/35 p-5 md:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-display-4 font-semibold text-white">Impact stats</h2>
                  <button
                    type="button"
                    onClick={addStat}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-caption text-text-secondary hover:bg-white/[0.05] hover:text-white"
                  >
                    <Plus size={14} aria-hidden />
                    Add stat
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {stats.length === 0 && (
                    <p className="text-caption text-text-muted">Optional headline metrics shown above the case study.</p>
                  )}
                  {stats.map((stat, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
                      <input
                        value={stat.value}
                        maxLength={40}
                        onChange={(e) => updateStat(idx, "value", e.target.value)}
                        placeholder="e.g. 7,450"
                        className={fieldClass + " mt-0"}
                      />
                      <input
                        value={stat.label}
                        maxLength={80}
                        onChange={(e) => updateStat(idx, "label", e.target.value)}
                        placeholder="e.g. Papers analyzed"
                        className={fieldClass + " mt-0"}
                      />
                      <button
                        type="button"
                        onClick={() => removeStat(idx)}
                        aria-label="Remove stat"
                        className="rounded-lg border border-white/10 p-3 text-error hover:bg-error/10"
                      >
                        <Trash2 size={14} aria-hidden />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-bg-card/35 p-5 md:p-6">
                <h2 className="font-display text-display-4 font-semibold text-white">Reproducibility</h2>
                <div className="mt-4 space-y-4">
                  <label className={labelClass}>
                    Colab / notebook URL (optional)
                    <input
                      type="url"
                      value={form.colab_url}
                      onChange={(e) => set("colab_url", e.target.value)}
                      placeholder="https://colab.research.google.com/..."
                      className={fieldClass}
                    />
                  </label>
                  <div className="flex flex-wrap gap-5 text-small text-text-secondary">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.dataset_available}
                        onChange={(e) => set("dataset_available", e.target.checked)}
                        className="accent-lime-accent"
                      />
                      Dataset available
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.notebook_available}
                        onChange={(e) => set("notebook_available", e.target.checked)}
                        className="accent-lime-accent"
                      />
                      Notebook available
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.deterministic}
                        onChange={(e) => set("deterministic", e.target.checked)}
                        className="accent-lime-accent"
                      />
                      Deterministic run
                    </label>
                  </div>
                </div>
              </section>
            </>
          ) : null}

          {!isExternal ? (
            <section className="rounded-2xl border border-white/10 bg-bg-card/35 p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-display-4 font-semibold text-white">Detailed analysis</h2>
                  <p className="mt-1 text-small text-text-muted">
                    Markdown is fully supported: headings, bold, lists, links, images, tables, quotes, code and more.
                  </p>
                </div>
                <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-text-muted">
                  {form.content_type === "blog_post" ? "Main article" : "Optional deep dive"}
                </span>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#031613]">
                <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-white/[0.025] p-2">
                  {[
                    { label: "H2", icon: Heading2, action: () => insertMarkdown("## ", "") },
                    { label: "Bold", icon: Bold, action: () => insertMarkdown("**", "**") },
                    { label: "List", icon: List, action: () => insertMarkdown("- ", "") },
                    { label: "Quote", icon: Quote, action: () => insertMarkdown("> ", "") },
                    { label: "Code", icon: Code2, action: () => insertMarkdown("```\n", "\n```") },
                    { label: "Link", icon: Link2, action: () => insertMarkdown("[", "](https://example.com)") },
                  ].map(({ label, icon: Icon, action }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={action}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-caption text-text-secondary transition-colors hover:bg-white/[0.06] hover:text-white"
                      title={label}
                    >
                      <Icon size={13} aria-hidden />
                      {label}
                    </button>
                  ))}
                </div>

                <textarea
                  ref={textareaRef}
                  value={form.body_markdown}
                  onChange={(e) => set("body_markdown", e.target.value)}
                  rows={20}
                  className="w-full resize-y border-0 bg-transparent px-4 py-4 font-mono text-small leading-7 text-white/90 outline-none"
                  placeholder={"## What changed?\n\nWrite the main story here...\n\n### Key finding\n\n- Finding one\n- Finding two\n\n| Metric | Before | After |\n| --- | ---: | ---: |\n| Revenue | 100 | 128 |"}
                  spellCheck={false}
                />
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-bg-card/55">
            <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
              <Eye size={16} className="text-lime-accent" aria-hidden />
              <h2 className="font-display text-display-4 font-semibold text-white">Live preview</h2>
            </div>

            <div className="max-h-[900px] overflow-y-auto p-5 md:p-6">
              {form.title ? (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-accent">
                    {form.content_type === "case_study" ? "Case Study" : "Writing"}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-semibold leading-tight text-white">
                    {form.title}
                  </h3>
                  {form.excerpt ? (
                    <div className="mt-4">
                      <MarkdownContent>{form.excerpt}</MarkdownContent>
                    </div>
                  ) : null}
                  {form.cover_image_url ? (
                    <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.cover_image_url}
                        alt=""
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-small text-text-muted">
                  Your published article preview will appear here.
                </div>
              )}

              {!isExternal && form.body_markdown ? (
                <div className="mt-8 border-t border-white/10 pt-8">
                  <MarkdownContent>{form.body_markdown}</MarkdownContent>
                </div>
              ) : null}

              {!isExternal && form.content_type === "case_study" ? (
                <div className="mt-8 space-y-3 border-t border-white/10 pt-8">
                  {[
                    ["Problem", form.problem],
                    ["Data", form.data_description],
                    ["Method", form.method],
                    ["Result", form.result],
                    ["Business Implication", form.business_implication],
                  ]
                    .filter(([, value]) => Boolean(value))
                    .map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                        <p className="font-display text-base font-semibold text-white">{label}</p>
                        <div className="mt-3">
                          <MarkdownContent>{value}</MarkdownContent>
                        </div>
                      </div>
                    ))}
                </div>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-bg-card/35 p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-muted">Publish check</p>
            <div className="mt-4 space-y-2">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-small">
                  <span className={item.done ? "text-success" : "text-text-muted"}>
                    {item.done ? "✓" : "○"}
                  </span>
                  <span className={item.done ? "text-text-secondary" : "text-text-muted"}>{item.label}</span>
                </div>
              ))}
            </div>
            {!form.cover_image_url ? (
              <p className="mt-4 text-caption leading-5 text-warning">
                A cover image is strongly recommended. It becomes the public article/social preview image.
              </p>
            ) : null}
          </section>
        </aside>
      </div>

      {error ? (
        <div className="rounded-xl border border-error/25 bg-error/[0.06] px-4 py-3 text-small text-error">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <p className="text-caption text-text-muted">
          The public page uses the same Markdown renderer shown in the preview.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => save("draft")}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-small font-semibold text-text-secondary transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("published")}
            className="rounded-xl bg-lime-accent px-5 py-2.5 text-small font-semibold text-deep-forest-green transition-colors hover:bg-lime-accent-hover disabled:opacity-60"
          >
            {saving ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>
    </form>
  );
}

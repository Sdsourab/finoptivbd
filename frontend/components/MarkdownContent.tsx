"use client";

import React, { type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugifyHeading } from "@/lib/markdown";

function textFromChildren(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(textFromChildren).join("");
  if (React.isValidElement(value)) return textFromChildren(value.props.children);
  return "";
}

export function MarkdownContent({
  children,
  compact = false,
  className = "",
}: {
  children: string;
  compact?: boolean;
  className?: string;
}) {
  const headingIds = new Map<string, number>();

  const makeHeadingId = (value: ReactNode) => {
    const base = slugifyHeading(textFromChildren(value));
    const count = (headingIds.get(base) ?? 0) + 1;
    headingIds.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };

  return (
    <div
      className={[
        compact ? "space-y-1.5" : "space-y-6",
        "text-text-secondary",
        className,
      ].join(" ")}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1
              id={makeHeadingId(children)}
              className="scroll-mt-24 font-display text-2xl font-semibold leading-tight text-white"
            >
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2
              id={makeHeadingId(children)}
              className="scroll-mt-24 font-display text-xl font-semibold leading-tight text-white"
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              id={makeHeadingId(children)}
              className={[
                "scroll-mt-24 font-display font-semibold text-lime-accent",
                compact ? "text-sm uppercase tracking-[0.08em]" : "text-lg",
              ].join(" ")}
            >
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4
              id={makeHeadingId(children)}
              className="scroll-mt-24 font-display text-base font-semibold text-white"
            >
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className={compact ? "text-small leading-6" : "text-body leading-8"}>
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-white">{children}</strong>
          ),
          em: ({ children }) => <em className="text-white/90">{children}</em>,
          ul: ({ children }) => (
            <ul className="ml-5 list-disc space-y-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="ml-5 list-decimal space-y-2">{children}</ol>
          ),
          li: ({ children }) => (
            <li className={compact ? "text-small leading-6" : "text-body leading-7"}>
              {children}
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-xl border-l-2 border-lime-accent/70 bg-lime-accent/[0.05] py-3 pl-4 pr-4 text-white/80">
              {children}
            </blockquote>
          ),
          code: ({ className: codeClassName, children, ...props }) => (
            <code
              {...props}
              className={[
                codeClassName || "",
                "rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[0.9em] text-lime-accent",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-[#031613] p-4 shadow-inner [&>code]:block [&>code]:overflow-x-auto [&>code]:rounded-none [&>code]:border-0 [&>code]:bg-transparent [&>code]:p-0 [&>code]:font-mono [&>code]:text-sm [&>code]:leading-7 [&>code]:text-white/90">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[620px] border-collapse text-left text-small">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-white/[0.04] text-text-primary">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-white/10 px-4 py-3 font-semibold">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-white/[0.06] px-4 py-3 align-top text-text-secondary">
              {children}
            </td>
          ),
          tr: ({ children }) => (
            <tr className="transition-colors hover:bg-white/[0.025]">{children}</tr>
          ),
          a: ({ href, children }) => {
            const isExternal = Boolean(href && /^https?:\/\//i.test(href));
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="font-medium text-lime-accent underline decoration-lime-accent/30 underline-offset-4 transition-colors hover:decoration-lime-accent"
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) =>
            src ? (
              <figure className="my-8 overflow-hidden rounded-2xl border border-white/10 bg-bg-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={alt || ""}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="max-h-[720px] w-full object-contain"
                />
                {alt ? (
                  <figcaption className="border-t border-white/10 px-4 py-3 text-center text-caption text-text-muted">
                    {alt}
                  </figcaption>
                ) : null}
              </figure>
            ) : null,
          input: ({ type, checked, ...props }) =>
            type === "checkbox" ? (
              <input
                {...props}
                type="checkbox"
                checked={Boolean(checked)}
                readOnly
                disabled
                className="mr-2 accent-lime-accent"
              />
            ) : null,
          hr: () => <hr className="border-white/10" />,
          del: ({ children }) => (
            <del className="text-text-muted decoration-white/30">{children}</del>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

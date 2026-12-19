import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownContent({
  children,
  compact = false,
  className = "",
}: {
  children: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={[
        compact ? "space-y-1.5" : "space-y-5",
        "text-text-secondary",
        className,
      ].join(" ")}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-2xl font-semibold leading-tight text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-xl font-semibold leading-tight text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              className={
                compact
                  ? "font-display text-sm font-semibold uppercase tracking-[0.08em] text-lime-accent"
                  : "font-display text-lg font-semibold text-lime-accent"
              }
            >
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-display text-base font-semibold text-white">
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
          em: ({ children }) => (
            <em className="text-white/90">{children}</em>
          ),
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
            <blockquote className="border-l-2 border-lime-accent/60 pl-4 text-white/80">
              {children}
            </blockquote>
          ),
          code: ({ className, children, ...props }) => {
            const inline = !className?.includes("language-");
            return inline ? (
              <code
                {...props}
                className="rounded bg-white/6 px-1.5 py-0.5 font-mono text-[0.9em] text-lime-accent"
              >
                {children}
              </code>
            ) : (
              <code
                {...props}
                className="block overflow-x-auto rounded-xl border border-white/10 bg-black/20 p-4 font-mono text-sm leading-6 text-white/90"
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => <pre className="overflow-x-auto">{children}</pre>,
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noreferrer" : undefined}
              className="font-medium text-lime-accent underline decoration-lime-accent/30 underline-offset-4 hover:decoration-lime-accent"
            >
              {children}
            </a>
          ),
          hr: () => <hr className="border-white/10" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

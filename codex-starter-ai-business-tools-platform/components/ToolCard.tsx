import Link from "next/link";
import type { ToolDefinition } from "@/lib/types";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-white p-5 shadow-sm transition hover:border-accent/50 hover:shadow-soft">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded border border-teal-100 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-accent">
          {tool.category}
        </span>
        {tool.featured ? (
          <span className="rounded border border-amber-100 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            優先検証
          </span>
        ) : null}
      </div>
      <h3 className="text-lg font-bold leading-7 text-ink">{tool.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-7 text-muted">{tool.problemStatement}</p>
      <dl className="mt-4 border-t border-line pt-4 text-xs leading-6 text-muted">
        <dt className="font-semibold text-ink">対象</dt>
        <dd className="mt-1">{tool.targetUser}</dd>
      </dl>
      <Link
        href={`/tools/${tool.slug}`}
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent"
      >
        無料で診断する
      </Link>
    </article>
  );
}

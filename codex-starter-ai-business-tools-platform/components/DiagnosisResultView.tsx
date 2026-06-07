"use client";

import Link from "next/link";
import type { DiagnosisResult, ToolDefinition } from "@/lib/types";
import { writeEvent } from "@/lib/analytics";

export function DiagnosisResultView({
  result,
  tool
}: {
  result: DiagnosisResult;
  tool: ToolDefinition;
}) {
  const requestHref = `/request?tool=${encodeURIComponent(tool.slug)}&summary=${encodeURIComponent(
    result.summary
  )}`;

  return (
    <section className="mt-8 space-y-5" aria-live="polite">
      <div className="rounded-lg border border-line bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-accent">診断結果</p>
        <h2 className="mt-2 text-2xl font-bold text-ink">{result.scoreLabel}</h2>
        <p className="mt-3 leading-8 text-muted">{result.summary}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-[0.7fr_1.3fr]">
        <div className="rounded-lg border border-line bg-white p-6">
          <p className="text-sm font-semibold text-muted">スコア</p>
          <p className="mt-3 text-5xl font-bold text-accent">{result.score}</p>
          <p className="mt-2 text-sm text-muted">100点満点の目安です</p>
        </div>
        <ResultList title="見つかった問題点" items={result.issues} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ResultList title="改善案" items={result.improvements} />
        <ResultList title="次にやること" items={result.recommendedActions} />
      </div>

      {result.appIdea ? (
        <div className="rounded-lg border border-line bg-white p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-xl font-bold text-ink">{result.appIdea.name}</h3>
            <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              実装難易度: {result.appIdea.difficulty}
            </span>
          </div>
          <p className="mt-3 leading-7 text-muted">{result.appIdea.description}</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {result.appIdea.features.map((feature) => (
              <li key={feature} className="rounded-md bg-slate-50 px-3 py-2 text-sm text-ink">
                {feature}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="rounded-lg bg-ink p-6 text-white">
        <p className="text-sm font-semibold text-white/70">制作相談</p>
        <h3 className="mt-2 text-2xl font-bold">{tool.ctaTitle}</h3>
        <p className="mt-3 leading-7 text-white/78">
          診断結果をもとに、御社専用のミニ業務アプリとしてカスタム制作できます。
        </p>
        <p className="mt-2 leading-7 text-white/78">{result.ctaHint}</p>
        <Link
          href={requestHref}
          onClick={() =>
            writeEvent({
              type: "cta_click",
              toolSlug: tool.slug,
              payload: { title: tool.ctaTitle, summary: result.summary }
            })
          }
          className="mt-5 inline-flex rounded-md bg-white px-5 py-3 font-semibold text-ink"
        >
          この内容で制作相談する
        </Link>
      </div>
    </section>
  );
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-line bg-white p-6">
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-7 text-muted">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

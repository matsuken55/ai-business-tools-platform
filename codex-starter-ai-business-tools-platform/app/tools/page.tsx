import type { Metadata } from "next";
import { ToolGrid } from "@/components/ToolGrid";
import { getCategories, tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "無料診断ツール一覧",
  description: "仕事のムダ診断ラボで使える無料診断ツールの一覧です。"
};

export default function ToolsPage({
  searchParams
}: {
  searchParams: { category?: string };
}) {
  const categories = getCategories();
  const selectedCategory = searchParams.category;
  const visibleTools = selectedCategory
    ? tools.filter((tool) => tool.category === selectedCategory)
    : tools;
  const featuredCount = visibleTools.filter((tool) => tool.featured).length;

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-sm font-semibold text-accent">Tool library</p>
              <h1 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
                無料診断ツール一覧
              </h1>
              <p className="mt-3 max-w-3xl leading-7 text-muted">
                12個の診断ツールは設定ファイルから自動生成されています。業務テーマごとの反応を比較し、需要のあるツールから深掘りできます。
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:min-w-[360px]">
              <SummaryItem label="登録ツール" value={`${tools.length}`} />
              <SummaryItem label="表示中" value={`${visibleTools.length}`} />
              <SummaryItem label="優先検証" value={`${featuredCount}`} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 rounded-lg border border-line bg-white p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-ink">カテゴリで絞り込み</h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                小さな業務課題を、営業・Web・業務整理・AI活用などの領域から選べます。
              </p>
            </div>
            {selectedCategory ? (
              <a href="/tools" className="text-sm font-semibold text-accent">
                絞り込みを解除
              </a>
            ) : null}
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            <a
              href="/tools"
              className={`shrink-0 rounded-md border px-3 py-2 text-sm font-semibold ${
                !selectedCategory
                  ? "border-accent bg-teal-50 text-accent"
                  : "border-line bg-paper text-ink"
              }`}
            >
              すべて
            </a>
            {categories.map((category) => {
              const count = tools.filter((tool) => tool.category === category).length;
              return (
                <a
                  key={category}
                  href={`/tools?category=${encodeURIComponent(category)}`}
                  className={`shrink-0 rounded-md border px-3 py-2 text-sm font-semibold ${
                    selectedCategory === category
                      ? "border-accent bg-teal-50 text-accent"
                      : "border-line bg-paper text-ink"
                  }`}
                >
                  {category}
                  <span className="ml-2 text-xs text-muted">{count}</span>
                </a>
              );
            })}
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-accent">
              {selectedCategory ?? "すべてのカテゴリ"}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ink">診断ツール</h2>
          </div>
          <p className="text-sm text-muted">{visibleTools.length}件を表示中</p>
        </div>

        <ToolGrid tools={visibleTools} />
      </section>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-paper px-3 py-3 text-center">
      <p className="text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs leading-5 text-muted">{label}</p>
    </div>
  );
}

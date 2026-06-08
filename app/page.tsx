import Link from "next/link";
import { ToolGrid } from "@/components/ToolGrid";
import { getCategories, getFeaturedTools, tools } from "@/lib/tools";

export default function HomePage() {
  const categories = getCategories();
  const featuredTools = getFeaturedTools();

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16">
        <div>
          <div className="inline-flex rounded border border-teal-100 bg-teal-50 px-3 py-1.5 text-sm font-semibold text-accent">
            小規模事業者向け 業務改善診断
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-[0] text-ink sm:text-5xl">
            仕事のムダ、1分で診断。
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
            メール、見積もり、LP、FAQ、マニュアル、AI活用。現場で詰まりやすい小さな業務を、改善案と次の行動まで整理します。
          </p>
          <div className="mt-6 grid gap-3 text-sm text-muted sm:grid-cols-3">
            {[
              ["12", "無料診断ツール"],
              ["1分", "入力してすぐ確認"],
              ["モック可", "APIキーなしで検証"]
            ].map(([value, label]) => (
              <div key={label} className="border-l-2 border-line pl-3">
                <p className="text-2xl font-bold text-ink">{value}</p>
                <p className="mt-1">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/tools"
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-6 py-3 font-semibold text-white transition hover:bg-ink"
            >
              無料ツールを使ってみる
            </Link>
            <Link
              href="/request"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-line bg-white px-6 py-3 font-semibold text-ink transition hover:border-accent"
            >
              制作相談を見る
            </Link>
          </div>
          <p className="mt-4 text-sm leading-7 text-muted">
            ログイン不要。まずは市場検証用MVPとして、反応の良いテーマを見極められます。
          </p>
        </div>
        <div className="rounded-lg border border-line bg-slate-50 p-4">
          <div className="border-b border-line px-1 pb-3">
            <p className="text-sm font-semibold text-ink">優先検証ツール</p>
            <p className="mt-1 text-xs leading-5 text-muted">問い合わせや制作相談に近いテーマを上から表示しています。</p>
          </div>
          <div className="mt-3 divide-y divide-line overflow-hidden rounded-md border border-line bg-white">
            {featuredTools.slice(0, 5).map((tool, index) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="grid grid-cols-[2rem_1fr] gap-3 p-3 transition hover:bg-teal-50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded bg-ink text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-xs font-semibold text-accent">{tool.category}</span>
                    <span className="mt-1 block font-bold text-ink">{tool.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-muted">{tool.description}</span>
                  </span>
                </Link>
              ))}
          </div>
        </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-accent">Featured tools</p>
              <h2 className="mt-2 text-2xl font-bold text-ink">市場検証に使いやすい診断</h2>
              <p className="mt-2 text-muted">制作相談につながりやすい業務課題から、まずは短く試せます。</p>
            </div>
            <Link href="/tools" className="text-sm font-semibold text-accent">
              すべて見る
            </Link>
          </div>
          <ToolGrid tools={featuredTools} />
        </div>
      </section>

      <section className="border-y border-line bg-white py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold text-accent">Categories</p>
            <h2 className="mt-2 text-2xl font-bold text-ink">業務領域から探す</h2>
            <p className="mt-3 leading-7 text-muted">
              営業、Web集客、業務整理、AI活用など、現場で発生しやすい課題別に診断を用意しています。
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {categories.map((category) => {
              const count = tools.filter((tool) => tool.category === category).length;
              return (
                <Link
                  key={category}
                  href={`/tools?category=${encodeURIComponent(category)}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-line bg-paper px-4 py-3 text-sm font-semibold text-ink transition hover:border-accent hover:bg-teal-50"
                >
                  <span>{category}</span>
                  <span className="shrink-0 rounded bg-white px-2 py-1 text-xs text-muted">{count}件</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-sm font-semibold text-accent">Process</p>
          <h2 className="mt-2 text-2xl font-bold text-ink">診断から相談までの流れ</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              "気になる診断ツールを選ぶ",
              "現在の文章や作業内容を入力する",
              "AIが問題点と改善案を整理する",
              "必要に応じて、自社用ミニアプリ化を相談する"
            ].map((step, index) => (
              <div key={step} className="rounded-lg border border-line bg-white p-5">
                <p className="text-xs font-semibold uppercase text-accent">Step {index + 1}</p>
                <p className="mt-3 text-sm font-semibold leading-7 text-ink">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-lg bg-ink p-6 text-white sm:p-8">
          <h2 className="text-2xl font-bold">診断結果を、自社専用の業務アプリへ。</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/78">
            無料診断で見つかった改善ポイントをもとに、フォーム化、チェックリスト化、ミニアプリ化まで相談できます。
          </p>
          <Link
            href="/request"
            className="mt-6 inline-flex rounded-md bg-white px-5 py-3 font-semibold text-ink"
          >
            この内容で制作相談する
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-bold text-ink">よくある質問</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-white p-5">
            <h3 className="font-bold">AIで何でも自動化できますか？</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              いいえ。初期版では、具体的な作業改善の診断と整理を重視しています。
            </p>
          </div>
          <div className="rounded-lg border border-line bg-white p-5">
            <h3 className="font-bold">ツールは何個ありますか？</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              現在は{tools.length}個です。設定ファイルに追加するとページが自動生成されます。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

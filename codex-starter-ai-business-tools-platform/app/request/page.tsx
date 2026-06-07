import type { Metadata } from "next";
import { RequestForm } from "@/components/RequestForm";

export const metadata: Metadata = {
  title: "制作相談",
  description: "無料診断の結果をもとに、自社用ミニアプリ制作を相談できます。"
};

export default function RequestPage({
  searchParams
}: {
  searchParams: { tool?: string; summary?: string };
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-sm font-semibold text-accent">Request</p>
      <h1 className="mt-3 text-3xl font-bold text-ink">自社用ミニアプリ制作を相談する</h1>
      <p className="mt-4 max-w-3xl leading-8 text-muted">
        無料診断の結果をもとに、自社用のフォーム・診断ツール・ミニ業務アプリとして制作できます。
        まずは現在の状況や、作りたい内容をお聞かせください。
      </p>
      <div className="mt-8">
        <RequestForm toolSlug={searchParams.tool} summary={searchParams.summary} />
      </div>
    </div>
  );
}

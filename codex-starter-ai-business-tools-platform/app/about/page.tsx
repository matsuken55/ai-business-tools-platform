import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "サービス説明",
  description: "仕事のムダ診断ラボの目的と使い方を説明します。"
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-sm font-semibold text-accent">About</p>
      <h1 className="mt-3 text-3xl font-bold text-ink">小さな業務課題を、短く診断する場所です。</h1>
      <div className="mt-6 space-y-5 leading-8 text-muted">
        <p>
          仕事のムダ診断ラボは、メール、見積もり、LP、FAQ、マニュアル、AI活用などの小さな悩みを無料で整理する診断ツール集です。
        </p>
        <p>
          目的は「AIで何でもできます」と見せることではなく、具体的な作業改善として、どこを直すと楽になるかを見つけることです。
        </p>
        <p>
          診断結果から、自社用のフォーム、チェックリスト、ミニ業務アプリの制作相談につなげられます。
        </p>
      </div>
    </div>
  );
}

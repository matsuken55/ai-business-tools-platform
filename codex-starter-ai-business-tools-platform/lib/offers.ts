export type RevenueOffer = {
  id: "detailed_report" | "mini_app";
  title: string;
  description: string;
  ctaLabel: string;
  kind: "lead" | "future_paid";
  stripePriceEnvName?: string;
};

export const revenueOffers: RevenueOffer[] = [
  {
    id: "detailed_report",
    title: "詳細レポートを依頼する",
    description: "入力内容をもとに、問題点・改善案・優先順位をもう少し深く整理します。",
    ctaLabel: "メールアドレスを入力して申し込む",
    kind: "future_paid",
    stripePriceEnvName: "STRIPE_DETAILED_REPORT_PRICE_ID"
  },
  {
    id: "mini_app",
    title: "自社用ミニアプリ化を相談する",
    description: "診断テーマを、自社専用フォームや業務ミニアプリとして制作相談できます。",
    ctaLabel: "制作相談へ進む",
    kind: "lead",
    stripePriceEnvName: "STRIPE_MINI_APP_DEPOSIT_PRICE_ID"
  }
];

export function getRevenueOffer(id: RevenueOffer["id"]) {
  return revenueOffers.find((offer) => offer.id === id);
}

import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "簡易管理画面",
  description: "ツール別利用状況、CTAクリック、問い合わせを確認できます。"
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-sm font-semibold text-accent">Admin</p>
      <h1 className="mt-3 text-3xl font-bold text-ink">簡易管理画面</h1>
      <p className="mt-3 max-w-3xl leading-7 text-muted">
        初期版ではブラウザのlocalStorageに保存された診断、CTAクリック、詳細レポート申込、制作相談ログを集計します。
      </p>
      <div className="mt-8">
        <AdminDashboard />
      </div>
    </div>
  );
}

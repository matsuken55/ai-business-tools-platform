"use client";

import { useEffect, useMemo, useState } from "react";
import { exportEventsCsv, readEvents } from "@/lib/analytics";
import { tools } from "@/lib/tools";
import type { EventLog } from "@/lib/types";

export function AdminDashboard() {
  const [events, setEvents] = useState<EventLog[]>([]);

  useEffect(() => {
    setEvents(readEvents());
  }, []);

  const stats = useMemo(
    () =>
      tools.map((tool) => {
        const toolEvents = events.filter((event) => event.toolSlug === tool.slug);
        return {
          tool,
          diagnoses: toolEvents.filter((event) => event.type === "diagnosis").length,
          ctaClicks: toolEvents.filter((event) => event.type === "cta_click").length,
          reportRequests: toolEvents.filter((event) => event.type === "report_request").length,
          requests: toolEvents.filter((event) => event.type === "request").length
        };
      }),
    [events]
  );

  function handleExport() {
    const csv = exportEventsCsv(events);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "waste-diagnosis-lab-events.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const totalDiagnoses = events.filter((event) => event.type === "diagnosis").length;
  const totalCtaClicks = events.filter((event) => event.type === "cta_click").length;
  const totalReportRequests = events.filter((event) => event.type === "report_request").length;
  const totalRequests = events.filter((event) => event.type === "request").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="診断回数" value={totalDiagnoses} />
        <StatCard label="CTAクリック" value={totalCtaClicks} />
        <StatCard label="詳細レポート申込" value={totalReportRequests} />
        <StatCard label="制作相談" value={totalRequests} />
      </div>

      <div className="rounded-lg border border-line bg-white p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-ink">ツール別利用状況</h2>
          <button
            onClick={handleExport}
            className="rounded-md border border-line px-4 py-2 text-sm font-semibold hover:border-accent"
          >
            CSVエクスポート
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="py-3 pr-4">ツール</th>
                <th className="py-3 pr-4">カテゴリ</th>
                <th className="py-3 pr-4">診断</th>
                <th className="py-3 pr-4">CTA</th>
                <th className="py-3 pr-4">詳細レポート</th>
                <th className="py-3 pr-4">制作相談</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((row) => (
                <tr key={row.tool.slug} className="border-b border-line/70">
                  <td className="py-3 pr-4 font-semibold">{row.tool.title}</td>
                  <td className="py-3 pr-4 text-muted">{row.tool.category}</td>
                  <td className="py-3 pr-4">{row.diagnoses}</td>
                  <td className="py-3 pr-4">{row.ctaClicks}</td>
                  <td className="py-3 pr-4">{row.reportRequests}</td>
                  <td className="py-3 pr-4">{row.requests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-white p-5">
        <h2 className="text-xl font-bold text-ink">直近診断一覧</h2>
        <div className="mt-4 space-y-3">
          {events.length === 0 ? (
            <p className="text-sm text-muted">まだ記録がありません。診断や相談を実行すると表示されます。</p>
          ) : (
            events.slice(0, 20).map((event) => (
              <div key={event.id} className="rounded-md bg-slate-50 p-4 text-sm">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-semibold text-ink">
                    {event.type} {event.toolSlug ? ` / ${event.toolSlug}` : ""}
                  </p>
                  <p className="text-muted">{new Date(event.createdAt).toLocaleString("ja-JP")}</p>
                </div>
                <p className="mt-2 line-clamp-2 text-muted">{JSON.stringify(event.payload)}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold text-accent">{value}</p>
    </div>
  );
}

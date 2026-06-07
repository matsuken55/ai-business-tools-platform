"use client";

import { FormEvent, useState } from "react";
import { writeEvent } from "@/lib/analytics";
import { getToolBySlug } from "@/lib/tools";

export function RequestForm({
  toolSlug,
  summary
}: {
  toolSlug?: string;
  summary?: string;
}) {
  const [sent, setSent] = useState(false);
  const tool = toolSlug ? getToolBySlug(toolSlug) : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      company: String(form.get("company") ?? ""),
      message: String(form.get("message") ?? ""),
      toolSlug,
      summary
    };
    writeEvent({ type: "request", toolSlug, payload });
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-line bg-white p-7 shadow-sm">
        <p className="text-sm font-semibold text-accent">送信完了</p>
        <h2 className="mt-2 text-2xl font-bold text-ink">相談内容を記録しました。</h2>
        <p className="mt-3 leading-7 text-muted">
          初期版では外部送信はせず、管理画面で確認できるローカルログとして保存しています。
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-6 shadow-sm">
      {tool ? (
        <div className="mb-5 rounded-md bg-teal-50 p-4 text-sm leading-7 text-teal-900">
          診断ツール: {tool.title}
          {summary ? <span className="block">診断要約: {summary}</span> : null}
        </div>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">お名前</span>
          <input
            name="name"
            required
            className="mt-2 w-full rounded-md border border-line px-3 py-3 outline-none focus:border-accent focus:ring-4 focus:ring-teal-100"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">メールアドレス</span>
          <input
            name="email"
            type="email"
            required
            className="mt-2 w-full rounded-md border border-line px-3 py-3 outline-none focus:border-accent focus:ring-4 focus:ring-teal-100"
          />
        </label>
      </div>
      <label className="mt-5 block">
        <span className="text-sm font-semibold">会社名・屋号</span>
        <input
          name="company"
          className="mt-2 w-full rounded-md border border-line px-3 py-3 outline-none focus:border-accent focus:ring-4 focus:ring-teal-100"
        />
      </label>
      <label className="mt-5 block">
        <span className="text-sm font-semibold">相談したい内容</span>
        <textarea
          name="message"
          required
          defaultValue={
            tool
              ? `${tool.title}の診断結果をもとに、自社用ミニアプリ化について相談したいです。`
              : ""
          }
          className="mt-2 min-h-40 w-full rounded-md border border-line px-3 py-3 leading-7 outline-none focus:border-accent focus:ring-4 focus:ring-teal-100"
        />
      </label>
      <button className="mt-6 w-full rounded-md bg-accent px-5 py-3 font-semibold text-white transition hover:bg-ink">
        相談内容を送信する
      </button>
    </form>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { DiagnosisResultView } from "@/components/DiagnosisResultView";
import { writeEvent } from "@/lib/analytics";
import { hasFreeDiagnosisRemaining, readFreeUsage, recordFreeDiagnosis } from "@/lib/freeUsage";
import {
  countFormDataCharacters,
  FREE_DAILY_DIAGNOSIS_LIMIT,
  FREE_INPUT_CHAR_LIMIT
} from "@/lib/limits";
import type { DiagnosisResult, ToolDefinition } from "@/lib/types";

type FormValue = string | string[];

export function DiagnosisForm({ tool }: { tool: ToolDefinition }) {
  const [formData, setFormData] = useState<Record<string, FormValue>>({});
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [freeUsageCount, setFreeUsageCount] = useState(0);
  const inputCharacterCount = countFormDataCharacters(formData);
  const isOverFreeInputLimit = inputCharacterCount > FREE_INPUT_CHAR_LIMIT;
  const hasRemainingFreeDiagnosis = freeUsageCount < FREE_DAILY_DIAGNOSIS_LIMIT;

  useEffect(() => {
    setFreeUsageCount(readFreeUsage().count);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasFreeDiagnosisRemaining()) {
      setError("無料診断は未登録ユーザーの場合、1日1回までです。詳細レポートや制作相談をご利用ください。");
      setFreeUsageCount(readFreeUsage().count);
      return;
    }
    if (isOverFreeInputLimit) {
      setError(`無料版の入力は${FREE_INPUT_CHAR_LIMIT}文字までです。内容を短くして再度お試しください。`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolSlug: tool.slug, formData })
      });
      const payload = (await response.json()) as {
        result?: DiagnosisResult;
        error?: string;
        mode?: "mock" | "openai";
      };
      if (!response.ok || !payload.result) {
        throw new Error(payload.error ?? "診断に失敗しました。");
      }
      setResult(payload.result);
      recordFreeDiagnosis();
      setFreeUsageCount(readFreeUsage().count);
      writeEvent({
        type: "diagnosis",
        toolSlug: tool.slug,
        payload: {
          input: formData,
          summary: payload.result.summary,
          score: payload.result.score,
          mode: payload.mode
        }
      });
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "診断に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="mb-5 rounded-md bg-teal-50 p-4 text-sm leading-7 text-teal-900">
          無料版は未登録ユーザー1日1回、入力{FREE_INPUT_CHAR_LIMIT}文字までです。結果はライト版で表示します。
          APIキー未設定時はモック診断で動作します。
        </div>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-line bg-paper p-3 text-sm">
            <p className="font-semibold text-ink">本日の無料診断</p>
            <p className="mt-1 text-muted">
              {hasRemainingFreeDiagnosis
                ? `残り${FREE_DAILY_DIAGNOSIS_LIMIT - freeUsageCount}回`
                : "上限に達しました"}
            </p>
          </div>
          <div
            className={`rounded-md border p-3 text-sm ${
              isOverFreeInputLimit ? "border-amber-300 bg-amber-50" : "border-line bg-paper"
            }`}
          >
            <p className="font-semibold text-ink">入力文字数</p>
            <p className={isOverFreeInputLimit ? "mt-1 text-amber-800" : "mt-1 text-muted"}>
              {inputCharacterCount} / {FREE_INPUT_CHAR_LIMIT}文字
            </p>
          </div>
        </div>
        <div className="space-y-5">
          {tool.inputFields.map((field) => (
            <label key={field.name} className="block">
              <span className="text-sm font-semibold text-ink">
                {field.label}
                {field.required ? <span className="ml-1 text-amber-700">必須</span> : null}
              </span>
              {field.type === "textarea" ? (
                <textarea
                  required={field.required}
                  placeholder={field.placeholder}
                  className="mt-2 min-h-36 w-full rounded-md border border-line px-3 py-3 leading-7 outline-none transition focus:border-accent focus:ring-4 focus:ring-teal-100"
                  value={(formData[field.name] as string) ?? ""}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, [field.name]: event.target.value }))
                  }
                />
              ) : field.type === "select" ? (
                <select
                  required={field.required}
                  className="mt-2 w-full rounded-md border border-line bg-white px-3 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-teal-100"
                  value={(formData[field.name] as string) ?? ""}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, [field.name]: event.target.value }))
                  }
                >
                  <option value="">選択してください</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "multiselect" ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {field.options?.map((option) => {
                    const currentValues = ((formData[field.name] as string[]) ?? []) as string[];
                    return (
                      <label
                        key={option}
                        className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={currentValues.includes(option)}
                          onChange={(event) =>
                            setFormData((current) => {
                              const values = ((current[field.name] as string[]) ?? []) as string[];
                              return {
                                ...current,
                                [field.name]: event.target.checked
                                  ? [...values, option]
                                  : values.filter((value) => value !== option)
                              };
                            })
                          }
                        />
                        {option}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <input
                  required={field.required}
                  type={field.type === "number" ? "number" : "text"}
                  placeholder={field.placeholder}
                  className="mt-2 w-full rounded-md border border-line px-3 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-teal-100"
                  value={(formData[field.name] as string) ?? ""}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, [field.name]: event.target.value }))
                  }
                />
              )}
              {field.helperText ? (
                <span className="mt-1 block text-xs leading-6 text-muted">{field.helperText}</span>
              ) : null}
            </label>
          ))}
        </div>
        {error ? (
          <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            {error}
          </div>
        ) : null}
        <button
          type="submit"
          disabled={isLoading || isOverFreeInputLimit || !hasRemainingFreeDiagnosis}
          className="mt-6 w-full rounded-md bg-accent px-5 py-3 font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "診断中です..." : "ライト版を無料で診断する"}
        </button>
      </form>

      {result ? <DiagnosisResultView result={result} tool={tool} /> : null}
    </div>
  );
}

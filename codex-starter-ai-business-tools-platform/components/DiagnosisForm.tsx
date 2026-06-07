"use client";

import { FormEvent, useState } from "react";
import { DiagnosisResultView } from "@/components/DiagnosisResultView";
import { writeEvent } from "@/lib/analytics";
import type { DiagnosisResult, ToolDefinition } from "@/lib/types";

type FormValue = string | string[];

export function DiagnosisForm({ tool }: { tool: ToolDefinition }) {
  const [formData, setFormData] = useState<Record<string, FormValue>>({});
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
          個人情報や機密情報は必要以上に入力しないでください。APIキー未設定時はモック診断で動作します。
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
          disabled={isLoading}
          className="mt-6 w-full rounded-md bg-accent px-5 py-3 font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "診断中です..." : "無料で診断する"}
        </button>
      </form>

      {result ? <DiagnosisResultView result={result} tool={tool} /> : null}
    </div>
  );
}

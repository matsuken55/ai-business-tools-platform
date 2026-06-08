import { NextResponse } from "next/server";
import { createMockDiagnosis } from "@/lib/mockDiagnosis";
import { countFormDataCharacters, FREE_INPUT_CHAR_LIMIT } from "@/lib/limits";
import { toLiteDiagnosisResult } from "@/lib/resultPolicy";
import { getToolBySlug } from "@/lib/tools";
import type { DiagnosisResult } from "@/lib/types";

const JSON_INSTRUCTION = `必ず次のJSON形式だけで返してください。
{
  "summary": "診断結果の短い要約",
  "score": 78,
  "scoreLabel": "改善余地あり",
  "issues": ["重要な問題点1", "重要な問題点2"],
  "improvements": ["重要な改善案1", "重要な改善案2"],
  "recommendedActions": ["次にやること1", "次にやること2"],
  "appIdea": {
    "name": "専用ミニアプリ案",
    "description": "アプリ化した場合の説明",
    "features": ["機能1", "機能2"],
    "difficulty": "低"
  },
  "ctaHint": "相談導線につなげる一文"
}`;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      toolSlug?: string;
      formData?: Record<string, string | string[]>;
    };
    const tool = body.toolSlug ? getToolBySlug(body.toolSlug) : undefined;
    if (!tool) {
      return NextResponse.json({ error: "診断ツールが見つかりません。" }, { status: 404 });
    }

    const formData = body.formData ?? {};
    const inputCharacterCount = countFormDataCharacters(formData);
    if (inputCharacterCount > FREE_INPUT_CHAR_LIMIT) {
      return NextResponse.json(
        { error: `無料版の入力は${FREE_INPUT_CHAR_LIMIT}文字までです。` },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        mode: "mock",
        result: toLiteDiagnosisResult(createMockDiagnosis(tool, formData))
      });
    }

    try {
      const result = await diagnoseWithOpenAI(tool.systemPrompt, tool.title, formData);
      return NextResponse.json({ mode: "openai", result: toLiteDiagnosisResult(result) });
    } catch (error) {
      return NextResponse.json({
        mode: "mock",
        result: toLiteDiagnosisResult(createMockDiagnosis(tool, formData)),
        warning:
          error instanceof Error
            ? `OpenAI連携でエラーが出たためモック結果を表示しました: ${error.message}`
            : "OpenAI連携でエラーが出たためモック結果を表示しました。"
      });
    }
  } catch {
    return NextResponse.json({ error: "入力内容を読み取れませんでした。" }, { status: 400 });
  }
}

async function diagnoseWithOpenAI(
  systemPrompt: string,
  toolTitle: string,
  formData: Record<string, string | string[]>
): Promise<DiagnosisResult> {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      input: [
        {
          role: "system",
          content: `${systemPrompt}\n${JSON_INSTRUCTION}\n無料ライト版として短く返してください。issues, improvements, recommendedActionsは各2件までです。ユーザーを不安にさせすぎず、具体的な作業改善として返してください。`
        },
        {
          role: "user",
          content: `${toolTitle}の入力内容です。\n${JSON.stringify(formData, null, 2)}`
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI API status ${response.status}`);
  }

  const payload = (await response.json()) as {
    output_text?: string;
    output?: Array<{ content?: Array<{ text?: string }> }>;
  };
  const text =
    payload.output_text ??
    payload.output?.flatMap((item) => item.content ?? []).find((content) => content.text)?.text;

  if (!text) {
    throw new Error("JSONレスポンスが空でした。");
  }

  return parseDiagnosisJson(text);
}

function parseDiagnosisJson(text: string): DiagnosisResult {
  const trimmed = text.trim().replace(/^```json\s*/i, "").replace(/```$/i, "");
  const parsed = JSON.parse(trimmed) as DiagnosisResult;
  if (
    !parsed.summary ||
    typeof parsed.score !== "number" ||
    !Array.isArray(parsed.issues) ||
    !Array.isArray(parsed.improvements) ||
    !Array.isArray(parsed.recommendedActions)
  ) {
    throw new Error("診断JSONの形式が不足しています。");
  }
  return parsed;
}

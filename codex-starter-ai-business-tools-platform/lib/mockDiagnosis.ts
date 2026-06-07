import type { DiagnosisResult, ToolDefinition } from "@/lib/types";

export function createMockDiagnosis(
  tool: ToolDefinition,
  formData: Record<string, string | string[]>
): DiagnosisResult {
  const filledCount = Object.values(formData).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value.trim().length > 0
  ).length;
  const score = Math.min(88, 58 + filledCount * 7 + (tool.featured ? 4 : 0));

  return {
    summary: `${tool.title}のモック診断です。入力内容から見ると、すぐに直せる改善点と、仕組み化すると効果が出やすい作業が見つかりました。`,
    score,
    scoreLabel: score >= 80 ? "良好。仕組み化でさらに改善" : "改善余地あり",
    issues: [
      `${tool.problemStatement}`,
      "判断基準や確認項目が人によってばらつきやすい状態です。",
      "毎回同じ確認や文章作成をしている部分は、時間のムダになりやすいです。"
    ],
    improvements: [
      "入力前に確認すべき項目を3つから5つに絞ると、作業の抜け漏れを減らせます。",
      "よく使う表現やチェック観点をテンプレート化すると、対応品質が安定します。",
      "診断結果をそのまま次の行動に移せるよう、返信文案やTODOまで一緒に整理すると効果的です。"
    ],
    recommendedActions: [
      "今回の入力内容をもとに、チェックリストを1枚作る",
      "よくあるパターンを3種類だけテンプレート化する",
      "毎回発生する入力・確認・出力を専用フォーム化できるか検討する"
    ],
    appIdea: {
      name: `${tool.title}ミニアプリ`,
      description: `${tool.targetUser}向けに、入力内容を整理し、改善案と次のアクションを自動で出す小さな業務アプリです。`,
      features: [
        "用途別の入力フォーム",
        "チェックリスト自動生成",
        "改善案と文案の保存",
        "チーム内で使えるテンプレート管理"
      ],
      difficulty: tool.inputFields.length >= 4 ? "中" : "低"
    },
    ctaHint: tool.ctaDescription
  };
}

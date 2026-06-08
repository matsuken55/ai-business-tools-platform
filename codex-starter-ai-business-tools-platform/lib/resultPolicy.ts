import type { DiagnosisResult } from "@/lib/types";

export function toLiteDiagnosisResult(result: DiagnosisResult): DiagnosisResult {
  return {
    ...result,
    summary: limitText(result.summary, 120),
    issues: result.issues.slice(0, 2).map((item) => limitText(item, 90)),
    improvements: result.improvements.slice(0, 2).map((item) => limitText(item, 90)),
    recommendedActions: result.recommendedActions.slice(0, 2).map((item) => limitText(item, 90)),
    appIdea: result.appIdea
      ? {
          ...result.appIdea,
          description: limitText(result.appIdea.description, 110),
          features: result.appIdea.features.slice(0, 3)
        }
      : undefined,
    ctaHint: limitText(result.ctaHint, 100)
  };
}

function limitText(text: string, maxLength: number) {
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

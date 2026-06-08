# DATA_SCHEMA.md

## ToolDefinition

```ts
type ToolDefinition = {
  slug: string;
  title: string;
  category: string;
  description: string;
  targetUser: string;
  problemStatement: string;
  inputFields: InputField[];
  systemPrompt: string;
  resultSchemaDescription: string;
  ctaTitle: string;
  ctaDescription: string;
  seoTitle: string;
  seoDescription: string;
  useCases: string[];
  faqs: FAQ[];
  featured?: boolean;
  priority?: number;
};
```

## InputField

```ts
type InputField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "multiselect" | "number";
  placeholder?: string;
  required?: boolean;
  options?: string[];
  helperText?: string;
};
```

## DiagnosisResult

```ts
type DiagnosisResult = {
  summary: string;
  score: number;
  scoreLabel: string;
  issues: string[];
  improvements: string[];
  recommendedActions: string[];
  appIdea?: {
    name: string;
    description: string;
    features: string[];
    difficulty: "低" | "中" | "高";
  };
  ctaHint: string;
};
```

## EventLog

```ts
type EventLog = {
  id: string;
  type: "diagnosis" | "cta_click" | "request";
  toolSlug?: string;
  createdAt: string;
  payload: Record<string, unknown>;
};
```

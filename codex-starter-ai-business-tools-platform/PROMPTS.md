# PROMPTS.md

## Common diagnosis prompt policy

すべての診断ツールは、以下の方針を守る。

- ユーザーを不安にさせすぎない
- 問題点だけでなく、具体的な改善案を出す
- 断定しすぎない
- 専門用語を避ける
- 最後に「自社用ミニアプリ化」や「業務フォーム化」につながる提案を入れる
- 出力は必ずJSONにする

## Common JSON output

```json
{
  "summary": "診断結果の要約",
  "score": 78,
  "scoreLabel": "改善余地あり",
  "issues": ["問題点1", "問題点2"],
  "improvements": ["改善案1", "改善案2"],
  "recommendedActions": ["次にやること1", "次にやること2"],
  "appIdea": {
    "name": "専用ミニアプリ案",
    "description": "アプリ化した場合の説明",
    "features": ["機能1", "機能2"],
    "difficulty": "低"
  },
  "ctaHint": "相談導線につなげる一文"
}
```

## Safety / quality

- 法務・医療・税務など専門判断が必要な場合は、専門家確認を促す
- 個人情報や機密情報を入力しすぎないよう注意文を表示してもよい
- 「必ず売上が上がる」などの保証表現は避ける

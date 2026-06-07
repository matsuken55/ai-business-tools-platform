# 仕事のムダ診断ラボ

メール、見積もり、LP、FAQ、マニュアル、AI活用など、小さな業務課題を1分で診断するAI診断ツール集です。

## 技術構成

- Next.js App Router
- TypeScript
- Tailwind CSS
- 診断API: `/api/diagnose`
- 初期分析ログ: ブラウザの `localStorage`

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開いてください。

## 環境変数

```bash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

`OPENAI_API_KEY` が未設定の場合、診断APIはモックレスポンスを返します。

## ツール追加方法

`config/initial-tools.json` にツール定義を追加すると、`/tools` と `/tools/[slug]` に自動反映されます。

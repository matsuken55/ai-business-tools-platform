# IMPLEMENTATION_PLAN.md

Codexは以下の順番で実装してください。

## Phase 1: Project setup

- Next.js / TypeScript / Tailwind CSS のプロジェクトを作成する
- 基本レイアウトを作る
- 日本語UIを前提にする
- `config/tools.ts` または `config/initial-tools.json` を読み込む仕組みを作る

## Phase 2: Common tool engine

- ツール一覧ページ `/tools`
- 動的ツールページ `/tools/[slug]`
- 設定ファイルから入力フォームを生成
- 設定ファイルから説明文、FAQ、ユースケース、CTAを表示
- 診断送信後に共通結果コンポーネントを表示

## Phase 3: Diagnosis API

- `/api/diagnose` を作る
- `toolSlug` と `formData` を受け取る
- 該当ツールのプロンプトとスキーマを取得
- `OPENAI_API_KEY` があればOpenAI APIを呼ぶ
- APIキーがない場合はモックレスポンスを返す
- JSONパースエラー時もユーザーに分かりやすく表示

## Phase 4: Initial 12 tools

`config/initial-tools.json` の12個を実装に取り込む。

## Phase 5: CTA / request flow

- 診断結果画面にCTAを表示
- `/request` に制作相談フォームを作る
- toolSlug / 診断結果ID / 診断要約を引き継げるようにする
- 送信完了画面を作る

## Phase 6: Admin / analytics

初期版の簡易管理画面を作る。

表示項目：
- ツール別診断回数
- CTAクリック数
- 問い合わせ数
- 直近診断一覧
- CSVエクスポート

保存方式：
- 初期版はlocalStorageまたは簡易JSONでも可
- 可能であればSupabase対応を後から追加しやすい構造にする

## Phase 7: Polish

- レスポンシブ対応
- エラー表示
- ローディング表示
- OGP / SEOメタ情報
- FAQ表示
- カテゴリフィルター
- おすすめツール表示

## Phase 8: Completion report

作業完了後、以下を報告する。

- 作成/変更したファイル
- 起動方法
- 環境変数
- 実装済み機能
- 未実装機能
- 次に確認すべき点

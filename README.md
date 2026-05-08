# Ask Earth 🌏

> 日本の観光スポットを、AIと地図で楽しく探索できるWebアプリ

---

## 📖 概要

Ask Earth は、Re:Earth CMS に登録された日本の観光スポット情報を、自然言語チャットで検索・地図表示できる Web アプリケーションです。

「東京のカフェを教えて」「広島の世界遺産は？」「デートにおすすめの夜景スポット」などと自由に質問すると、Anthropic Claude API の Tool Use 機能が CMS の検索ツールを自律的に呼び出し、条件に合う観光スポットを抽出します。AI が自然な日本語で観光案内を生成すると同時に、抽出されたスポットが MapLibre GL JS の地図上にピンとして表示されます。

検索フォームではなく対話インターフェースで観光地を探せるのが特徴です。

---

## ✨ 主な機能

- 💬 **自然言語チャット**: 自由な日本語で観光スポットを質問できる
- 🤖 **AI による自律検索**: Claude が Tool Use で CMS から条件に合うスポットを抽出
- 🗺️ **地図連動**: 検索結果のスポットが地図にピン表示、複数件は全件が見える範囲に自動ズーム
- 📍 **ピンクリック**: スポット名とカテゴリのポップアップ表示
- 🔄 **連続会話**: 過去の文脈を踏まえた追加質問が可能
- 🌏 **ウェルカム画面**: サンプル質問のクイックスタート

---

## 🛠️ 技術スタック

### Frontend

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- [TypeScript](https://www.typescriptlang.org/)
- [React 19](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

### Backend (Next.js API Routes)

- [Anthropic Claude API](https://www.anthropic.com/api) (`@anthropic-ai/sdk`)
- Tool Use (function calling) で CMS を AI から自律的に呼び出し

### Map

- [MapLibre GL JS](https://maplibre.org/) + [OpenStreetMap](https://www.openstreetmap.org/) タイル

### Data Source

- [Re:Earth CMS Integration API](https://docs.reearth.io/cms/) (観光スポット 11 件を画像付きで登録)

### AI Model

- `claude-sonnet-4-5-20250929`

---

## 🏗️ アーキテクチャ

```
┌──────────────────┐
│   ユーザー（ブラウザ）  │
│  (Next.js + React) │
└────────┬─────────┘
         │ POST /api/chat
         ▼
┌──────────────────┐
│   Next.js Server  │
│   (API Routes)    │
└────────┬─────────┘
         │
         ├──→ Claude API (Tool Use)
         │       ↓
         │   search_spots ツール呼び出し判断
         │       ↓
         └──→ Re:Earth CMS Integration API
                 ↓
             観光スポット取得
                 ↓
             Claude が結果を自然言語化
                 ↓
             ピン情報と一緒にレスポンス
```

---

## 🚀 セットアップ

### 必要なもの

- Node.js 20 以上
- npm
- Re:Earth CMS のアカウントと Integration Token
- Anthropic API Key

### 手順

```bash
# リポジトリをクローン
git clone https://github.com/0319-2004/ask-earth.git
cd ask-earth

# 依存パッケージをインストール
npm install

# 環境変数を設定（.env.local を作成）
cp .env.example .env.local
# .env.local を編集して各種値を設定

# 開発サーバー起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開くとアプリが動作します。

### 環境変数

`.env.local` に以下を設定してください：

```bash
# Re:Earth CMS Integration API
REEARTH_CMS_BASE_URL=https://api.cms.reearth.io/api
REEARTH_CMS_WORKSPACE=your-workspace-alias
REEARTH_CMS_PROJECT=your-project-alias
REEARTH_CMS_MODEL=your-model-key
REEARTH_CMS_TOKEN=secret_xxxxx

# Anthropic API
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
```

---

## 📁 プロジェクト構造

```
ask-earth/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts          # 本番用チャット API
│   │   │   ├── test/route.ts          # CMS 接続テスト
│   │   │   ├── test-claude/route.ts   # Claude 接続テスト
│   │   │   └── test-tool/route.ts     # Tool Use 動作確認
│   │   └── page.tsx                   # メインのチャット + 地図 UI
│   ├── components/
│   │   └── Map.tsx                    # MapLibre 地図コンポーネント
│   └── lib/
│       ├── cms-client.ts              # Re:Earth CMS API クライアント
│       ├── claude-client.ts           # Claude API + Tool Use 実装
│       └── tools.ts                   # Tool Use の定義
├── public/                            # 静的ファイル
└── .env.local                         # 環境変数（Git 管理外）
```

---

## 📝 開発の歩み

このプロジェクトは Eukarya 社のインターン課題として開発しました。

主な実装フェーズ：

1. **Phase 1**: Re:Earth CMS クライアント実装
2. **Phase 2**: Anthropic Claude API クライアント実装（OAuth Token から API Key への切り替えあり）
3. **Phase 3**: Tool Use 設計とループ処理の実装
4. **Phase 4**: 本番用 `/api/chat` エンドポイント
5. **Phase 5**: チャット UI + MapLibre 地図表示の統合

---

## 👤 著者

- GitHub: [@0319-2004](https://github.com/0319-2004)

## 📄 ライセンス

このプロジェクトは Eukarya 社のインターン課題として作成されました。

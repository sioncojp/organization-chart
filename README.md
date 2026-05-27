# 組織図 (Organization Chart)

![組織図プレビュー](./docs/preview.png)

JSON ベースで組織図を描画する React アプリケーションです。`key` / `parent` の親子関係を持つフラットな配列を渡すだけで、ヘッダー(CEO 等) → エグゼクティブ行 → 部門カラム → サブツリーのカスケード、までを自動レイアウトします。

## 技術スタック

- React 19 + TypeScript
- Vite
- pnpm (パッケージマネージャ)

## セットアップ

### 必要要件

- Node.js (推奨 LTS)
- [pnpm](https://pnpm.io/)

### インストール

```bash
pnpm install
```

### 組織データの配置

リポジトリには組織データそのものは含まれていません(プライバシー保護のため `.gitignore` 済み)。プロジェクトルートに `organization-data.json` を作成してください。

```
organization-chart/
├─ organization-data.json   ← ここに作成
├─ src/
└─ ...
```

JSON の形式は後述の「データフォーマット」を参照してください。

## Usage (使い方)

### 1. 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで `http://localhost:5173/` を開くと組織図が表示されます。`organization-data.json` を保存し直すと HMR で即時反映されます。

### 2. 本番ビルド

```bash
pnpm build
```

`dist/` 配下に静的ファイルが出力されます。任意の静的ホスティングに配置できます。

### 3. ビルド結果のプレビュー

```bash
pnpm preview
```

### 4. 組織図の編集

`organization-data.json` の `nodes` 配列を編集するだけで組織図が更新されます。コードを書き換える必要はありません。

## データフォーマット

`organization-data.json` は以下の構造の JSON です。

```json
{
  "showCreatedAt": true,
  "createdAt": "2025/06/03",
  "nodes": [
    { "key": 1, "parent": null, "title": "CEO\n山田 太郎" },
    { "key": 2, "parent": 1, "title": "COO\n田中 一郎", "type": "executive" },
    { "key": 3, "parent": 1, "title": "CTO\n鈴木 花子", "type": "executive" },
    { "key": 4, "parent": 1, "title": "CFO\n高橋 明子", "type": "executive" },
    { "key": 5, "parent": 1, "title": "営業本部" },
    { "key": 6, "parent": 1, "title": "コーポレート本部" },
    { "key": 7, "parent": 1, "title": "開発本部" },
    { "key": 501, "parent": 5, "title": "第一営業部" },
    { "key": 5011, "parent": 501, "title": "営業サポート" },
    { "key": 502, "parent": 5, "title": "第二営業部" },
    { "key": 601, "parent": 6, "title": "総務部" },
    { "key": 602, "parent": 6, "title": "法務部" },
    { "key": 603, "parent": 6, "title": "経理部" },
    { "key": 701, "parent": 7, "title": "バックエンド" },
    { "key": 702, "parent": 7, "title": "フロントエンド" },
    { "key": 703, "parent": 7, "title": "SRE" }
  ]
}

```

### トップレベルのフィールド

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `nodes` | `OrgNode[]` | ✅ | 組織のノード配列(後述) |
| `showCreatedAt` | `boolean` | ⛔ | `true` の場合のみ左上に作成日を表示する。省略時は非表示 |
| `createdAt` | `string` | ⛔ | 作成日として表示する文字列。`showCreatedAt: true` のときのみ使用 |

### ノードのフィールド

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `key` | `number` | ✅ | ノードを一意に識別する ID |
| `parent` | `number \| null` | ✅ | 親ノードの `key`。ルートのみ `null` |
| `title` | `string` | ✅ | ボックスに表示する文字列。`\n` で改行可能 |
| `type` | `"executive"` | ⛔ | 任意。指定されたノードは CEO 直下の「エグゼクティブ行」に表示される |

### レイアウトのルール

- `parent: null` のノードがチャートの最上位(ルート)になります。ルートは 1 つだけ定義してください。
- ルート直下のノードのうち、`type: "executive"` を持つものはエグゼクティブ行(CEO 直下の中段)に、それ以外は部門行(部門カラムの並び)に配置されます。
- 各部門配下のノードは、JSON の出現順にカスケード(縦並び)で描画されます。
- カスケードの中で子を持つノードは、さらに右にネストしてサブカスケードが描画されます。

### 異なる組織構成での利用

コードは特定の役職名(CEO 等)に依存していません。たとえば以下のような構成でも動作します。

```json
{
  "nodes": [
    { "key": 1, "parent": null, "title": "代表" },
    { "key": 2, "parent": 1, "title": "営業部" },
    { "key": 3, "parent": 1, "title": "開発部" }
  ]
}
```

エグゼクティブ行を持たない組織図(`type: "executive"` のノードが 0 件)は、ルートから直接部門行へ接続するレイアウトになります。

## ディレクトリ構成

```
organization-chart/
├─ organization-data.json              # 組織データ(.gitignore 済み)
├─ src/
│  ├─ components/
│  │  ├─ OrganizationChart.tsx         # 組織図のコンポーネント本体
│  │  └─ OrganizationChart.css         # スタイル(線・ボックス・カスケード)
│  ├─ data/
│  │  └─ organization.ts               # JSON を読み込んで型付きで再エクスポート
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ index.css
├─ index.html
├─ package.json
├─ vite.config.ts
└─ tsconfig.app.json
```

## カスタマイズ

### 配色・線・ボックスの見た目

`src/components/OrganizationChart.css` の冒頭にある CSS 変数で調整できます。

```css
:root {
  --organization-chart-line: #14b8a6;          /* 接続線の色 */
  --organization-chart-line-width: 1.5px;      /* 接続線の太さ */
  --organization-chart-box-border: #d4d4d8;    /* ボックスの枠線色 */
  --organization-chart-box-bg: #ffffff;        /* ボックスの背景色 */
  --organization-chart-radius: 8px;            /* ボックスの角丸 */
  --organization-chart-box-width: 140px;       /* 通常ボックスの幅 */
  /* ... */
}
```

### 表示日付の切り替え

`organization-data.json` の `showCreatedAt` / `createdAt` を編集してください(コード変更不要)。

```json
{
  "showCreatedAt": true,
  "createdAt": "2025/06/03",
  "nodes": [...]
}
```

`showCreatedAt` を `false` に設定するか、フィールドごと省略すると作成日は非表示になります。

## ライセンス

社内利用想定のため未指定。

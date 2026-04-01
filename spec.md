# 人間関係データベースアプリ 仕様書

## 概要

知り合いの人物情報と人間関係を管理するローカルWebアプリ。  
MacBook上で `npm run dev` を実行し、`localhost:3000` でアクセスする。

---

## 技術スタック

| 要素 | 内容 |
|------|------|
| フレームワーク | Next.js 14 (App Router) |
| 言語 | TypeScript |
| スタイル | Tailwind CSS |
| データ永続化 | `data/db.json`（JSONファイル） |
| 画像保存先 | `data/uploads/`（フェーズ2以降） |

---

## 画面仕様

### 一覧画面 (`/`)

- 登録済み人物をカードグリッド（2〜4列）で表示
- 名前の部分一致検索
- 各カードには氏名・職業・アイコン（写真またはデフォルトアイコン）を表示
- カードホバー時に削除ボタン（✕）が現れ、確認ダイアログ付きで削除できる
- カードクリックで詳細画面に遷移
- 「＋ 新規作成」ボタン（フェーズ2で実装）

### 詳細画面 (`/person/[id]`)

- 「← 一覧に戻る」リンク
- **概要セクション**
  - 写真（未設定時はデフォルトアイコン）
  - 氏名・職業・生年・年齢（`現在年 - birthYear` で自動計算）
  - 自己紹介文（`description`）
  - カスタムフィールド（`fieldDefinitions` に定義された項目のみ表示）
- **関係性セクション**
  - 登録済み関係性を `関係性ラベル + 相手の名前` カードで表示
  - カードクリックで相手の詳細画面に遷移
  - 「＋ 追加」ボタンで関係性追加モーダルを開く

### 関係性追加モーダル

- 関係性タイプをセレクトボックスで選択（既存一覧 + 「新しい関係性を作成...」）
- 「新しい関係性を作成...」選択時、名前入力フィールドが追加表示される
- 相手の人物をセレクトボックスで選択（自分自身は除外）
- 重複チェック（同じ組み合わせが既にある場合はエラー表示）
- 保存後、詳細画面をリフレッシュしてモーダルを閉じる

---

## APIエンドポイント

### `GET /api/persons`
全人物を配列で返す。

### `POST /api/persons`
新規人物を作成する。

**リクエストボディ**
```json
{
  "name": "string（必須）",
  "photo": "string | null",
  "birthYear": "number | null",
  "occupation": "string | null",
  "description": "string | null",
  "customFields": [],
  "relations": []
}
```

### `GET /api/persons/[id]`
指定IDの人物を返す。存在しない場合は404。

### `PATCH /api/persons/[id]`
指定IDの人物を部分更新する。存在しない場合は404。

### `DELETE /api/persons/[id]`
指定IDの人物を削除する。存在しない場合は404。

### `GET /api/meta`
`fieldDefinitions` と `relationTypes` を返す。

### `POST /api/relation-types`
新しい関係性タイプを作成する。同じラベルが既存の場合は既存のものを返す（冪等）。

**リクエストボディ**
```json
{ "label": "string（必須）" }
```

---

## データモデル

### `db.json` の構造

```json
{
  "persons": [Person],
  "fieldDefinitions": [FieldDefinition],
  "relationTypes": [RelationType]
}
```

### `Person`

| フィールド | 型 | 説明 |
|---|---|---|
| `id` | `string` (UUID) | 一意識別子 |
| `name` | `string` | 氏名（必須） |
| `photo` | `string \| null` | `"uploads/ファイル名"` 形式の相対パス |
| `birthYear` | `number \| null` | 生まれ年（年齢自動計算に使用） |
| `occupation` | `string \| null` | 職業 |
| `description` | `string \| null` | 自己紹介・メモ |
| `customFields` | `CustomField[]` | 動的追加フィールドの値 |
| `relations` | `Relation[]` | この人物が持つ関係性 |
| `createdAt` | `string` (ISO8601) | 作成日時 |

### `CustomField`

| フィールド | 型 | 説明 |
|---|---|---|
| `fieldId` | `string` | `fieldDefinitions` の `id` を参照 |
| `value` | `string` | フィールドの値 |

### `Relation`

| フィールド | 型 | 説明 |
|---|---|---|
| `relationTypeId` | `string` | `relationTypes` の `id` を参照 |
| `targetPersonId` | `string` | 相手の `persons` の `id` を参照 |

### `FieldDefinition`

| フィールド | 型 | 説明 |
|---|---|---|
| `id` | `string` | 一意識別子 |
| `label` | `string` | 表示ラベル（例: "メモ"） |

### `RelationType`

| フィールド | 型 | 説明 |
|---|---|---|
| `id` | `string` | 一意識別子 |
| `label` | `string` | 表示ラベル（例: "父", "恋人", "友人"） |

---

## コンポーネント構成

```
components/
├── PersonCard.tsx        # 一覧用カード（氏名・職業・写真・削除ボタン）
├── PersonDetail.tsx      # 詳細画面本体（概要・関係性セクション）
├── RelationLink.tsx      # 関係性リンクカード（ラベル＋相手名・クリックで遷移）
└── AddRelationModal.tsx  # 関係性追加モーダル
```

---

## フェーズ管理

### フェーズ1（実装済み）

- [x] 人物カード一覧画面
- [x] 人物カード詳細画面
- [x] 関係性リンクのクリックで別の詳細画面に遷移
- [x] 名前検索
- [x] 人物削除（確認ダイアログ付き）
- [x] 関係性の追加（新規タイプ作成対応、重複チェック付き）

### フェーズ2（未実装・予定）

- [ ] 人物新規作成モーダル（「＋ 新規作成」ボタンの実装）
- [ ] 人物情報編集（氏名・職業・説明・カスタムフィールド）
- [ ] 画像アップロード（`/api/uploads/[filename]` での配信含む）
- [ ] 関係性の削除
- [ ] カスタムフィールド定義の追加・削除
- [ ] 関係性グラフ表示

---

## 開発ルール

1. **`db.json` の読み書きは必ず `lib/db.ts` のユーティリティ関数を経由する**
2. **ファイル変更前に仕様を説明し、ユーザの承認を得てから実装する**
3. **コミットはユーザの承認後に行う**
4. `"use client"` が必要なコンポーネントには必ず付与する
5. TypeScriptの型エラーを出さない
6. 年齢計算は `現在年 - birthYear`（誕生日は考慮しない）

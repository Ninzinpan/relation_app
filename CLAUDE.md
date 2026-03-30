# 人間関係データベースアプリ

## プロジェクト概要
知り合いの人物情報と人間関係を管理するローカルWebアプリ。
MacBookでの動作を想定。`npm run dev` で localhost:3000 で起動する。

## 技術スタック
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- データ永続化: JSON ファイル (`data/db.json`) + 画像は `data/uploads/` に保存

## ディレクトリ構成

```
app/
├── page.tsx                    # 人物カード一覧画面
├── person/[id]/page.tsx        # 人物カード詳細画面
└── api/
    ├── persons/route.ts        # GET全件取得 / POST新規作成
    ├── persons/[id]/route.ts   # GET1件取得 / DELETE削除
    └── meta/route.ts           # fieldDefinitions と relationTypes を取得
components/
├── PersonCard.tsx              # 一覧カードコンポーネント
├── PersonDetail.tsx            # 詳細画面コンポーネント
└── RelationLink.tsx            # 関係性リンクコンポーネント
lib/
├── db.ts                       # JSON読み書きのユーティリティ（必ずここ経由）
└── types.ts                    # 型定義
data/
├── db.json                     # データ本体
└── uploads/                    # アップロード画像保存先（.gitkeepを配置）
```

## データ設計（db.json の構造）

```json
{
  "persons": [
    {
      "id": "string (uuid)",
      "name": "string",
      "photo": "string | null",
      "birthYear": "number | null",
      "occupation": "string | null",
      "description": "string | null",
      "customFields": [{ "fieldId": "string", "value": "string" }],
      "relations": [{ "relationTypeId": "string", "targetPersonId": "string" }],
      "createdAt": "string (ISO8601)"
    }
  ],
  "fieldDefinitions": [{ "id": "string", "label": "string" }],
  "relationTypes": [{ "id": "string", "label": "string" }]
}
```

### 固定項目
- `name`（必須）
- `photo`（任意）→ `"uploads/abc123.jpg"` のような相対パスを保持
- `birthYear`（任意）→ 年齢を自動計算して表示（現在年 - birthYear）
- `occupation`（任意）
- `description`（任意）

### 動的項目
- `fieldDefinitions` に定義を追加することで全人物カードに任意の項目を追加できる
- `customFields` は `fieldDefinitions` に存在する項目のみ表示

### 関係性タイプ
- `relationTypes` に "父"・"恋人"・"友人" などを定義
- `relations` は `relationTypeId` と `targetPersonId` のペアで保持

## 画像ファイルの管理方法
- アップロードされた画像は `data/uploads/` ディレクトリに保存
- `db.json` の `photo` フィールドには `"uploads/ファイル名"` の形式で相対パスを保存
- Next.js API経由で `/api/uploads/[filename]` として配信（フェーズ2以降実装予定）
- フェーズ1では画像アップロードAPIは不実装（型定義には含める）

## フェーズ管理

### フェーズ1（実装済み）
- [x] 人物カード一覧画面 (`/`)
- [x] 人物カード詳細画面 (`/person/[id]`)
- [x] 関係性リンクのクリックで別の詳細画面に遷移
- [x] 名前検索
- [x] 人物削除（確認ダイアログ付き）

### フェーズ2以降（未実装・予定）
- [ ] 人物新規作成モーダル
- [ ] 人物情報編集
- [ ] 画像アップロード機能
- [ ] 関係性の追加・削除
- [ ] カスタムフィールドの追加・削除
- [ ] 関係性グラフ表示

## 開発時の注意事項

1. **db.jsonの読み書きは必ず `lib/db.ts` のユーティリティ関数を経由すること**
2. **ファイルを変更する際は、必ず変更点と実装する機能の仕様を説明し、ユーザの承認を得てから実行すること**
3. **GitHubを使うこと**（コミットはユーザの承認後に行う）
4. `"use client"` が必要なコンポーネントには必ず付与する
5. TypeScriptの型エラーが出ないようにする
6. 年齢計算は `現在年 - birthYear` で算出（誕生日は考慮しない）

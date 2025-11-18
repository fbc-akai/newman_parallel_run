## Postmanコレクション並列実行手順

### 1. 依存パッケージのインストール

```sh
npm install
```

### 2. テストデータの準備

`resources/test_data.json` にリクエストごとのデータ（例：id, nameなど）を配列で記述します。

例：
```json
[
  { "id": "xxxx", "name": "yyyy" },
  { "id": "zzzz", "name": "wwww" }
]
```

### 3. Postmanコレクションの準備

`resources/postman_collection.json` にテストしたいPostmanコレクションをエクスポートして配置します。

### 4. アクセストークンなどの共通パラメータの指定（必要に応じて）

コマンドライン引数で `key=value` 形式で渡すと、各リクエストの環境変数として利用できます。

例：
```sh
npm start access_token=YOUR_TOKEN
```

### 5. テストの実行

```sh
npm start
```

`resources/test_data.json` の件数分、リクエストが並列実行されます。

---

#### 補足

- 各リクエストごとに一時的な環境ファイルが生成され、実行後に自動削除されます。
- コレクション内で `{{id}}` などの変数を使うことで、テストデータの値が自動で反映されます。

---
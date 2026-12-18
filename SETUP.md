# はずきさんにやってもらう作業

## A. スマホで試す（毎回）

1. パソコンとスマホを **同じWi-Fi** につなぐ
2. パソコンで、このフォルダでターミナルを開き、次を実行（Claudeが起動している時は不要）
   ```
   npm run dev
   ```
3. 表示される `Network: http://10.x.x.x:5173/` のアドレスを、スマホのブラウザ（Safari / Chrome）に入力
4. 開けないとき：初回に Windows の「ファイアウォールでブロックされています」が出たら **「プライベート ネットワーク」にチェック → 「アクセスを許可する」**

## B. GitHub アカウント（段階5で使う。今作っておくと楽）

1. https://github.com/signup を開く
2. メールアドレス・パスワード・ユーザー名を入れて **Create account**
   - ユーザー名はサイトのアドレスになります（例：`hazuki` → `https://hazuki.github.io/santa-letter/`）
3. 届いたメールのコードを入力して完了

## C. Supabase（段階2で使う。いま進めてください）

1. https://supabase.com を開き、右上の **Start your project**
2. **Continue with GitHub** を押す（Bで作ったGitHubでログイン → **Authorize supabase**）
3. 組織（Organization）の作成画面が出たら、名前は何でもOK（例：`hazuki`）、Plan は **Free** → **Create organization**
4. **New project** の画面で
   - Project name：`santa-letter`
   - Database Password：**Generate a password** を押し、出てきたパスワードを**自分のメモ帳に保存**（Claudeに送らなくてOK）
   - Region：**Northeast Asia (Tokyo)**
   - **Create new project** を押す（準備に1〜2分かかります）
5. 左のメニュー **Authentication**（人のアイコン）→ **Sign In / Providers**（または *Settings*）
   - **Allow anonymous sign-ins** を **ON** → **Save changes**
6. 公開用キーをコピーする（Project URL は受け取り済み）
   - 左下の **Project Settings**（歯車）→ 左の一覧の **API Keys**
   - 画面上部のタブ **「Publishable and secret API keys」** の **Publishable key**（`sb_publishable_` で始まる）の右の **コピー** ボタン
   - 見つからなければ、となりのタブ **「Legacy API Keys」** → **anon / public** の行の **Copy**（`eyJ` で始まる長い文字）
   - どちらか1つをClaudeに貼り付けてください
7. データベースの設定（SQL）を実行する
   - パソコンで次のコマンドを実行すると、設定ファイルの中身がコピーされます
     ```
     Get-Content -Raw -Encoding utf8 supabase\schema.sql | Set-Clipboard
     ```
   - Supabase の左メニュー **SQL Editor** → **New query**（＋）→ 入力欄に **Ctrl+V** で貼り付け → 右下の **Run**
   - 下に **Success. No rows returned** と出ればOK
   - 「destructive operation」などの確認が出たら **Run this query** を押してOK（新しく作るだけで、消すものはありません）

> ⚠️ **service_role** キー／**Secret key**（`sb_secret_...`）は**絶対に貼らない・どこにも入れない**でください。これは管理者の合鍵です。
> anon / publishable キーはサイトに入れても大丈夫なキーです（安全はデータベース側のルール＝RLSで守ります）。

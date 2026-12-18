# ひみつのサンタレター オンライン版 ― 計画

## ファイル構成

```
himitsu-santa-letter/
├ index.html              画面のHTML（今のファイルのDOM部分）
├ public/                 OGP画像・ファビコンなど
├ src/
│ ├ style.css             見た目（今のCSSそのまま＋新画面の分）
│ ├ core.js               Three.jsの準備・共通ヘルパー
│ ├ room.js               リビング・入れ物・手紙の3Dモデル（部屋バージョン ROOM_VER）
│ ├ audio.js              効果音・BGM・立体音響の鈴
│ ├ cine.js               サンタ登場ムービー
│ ├ game.js               操作・画面の流れ（ふたりモード／子供モード／サンタモード）
│ ├ draw.js               （段階2）イラストの手紙のお絵かき
│ ├ api.js                （段階2）Supabaseとのやりとり
│ └ admin.js              （段階5）管理画面
├ admin.html              （段階5）管理画面
├ supabase/schema.sql     テーブル・RLS・関数（SupabaseのSQL Editorに貼って実行）
└ .github/workflows/deploy.yml  （段階5）GitHub Pagesに自動公開
```

## テーブル設計（Supabase）

| テーブル | 主な列 |
|---|---|
| `letters` | id, code（6文字の短いコード）, author（匿名ユーザーID）, art（ストロークJSON・上限あり）, color, room_ver, spot（入れ物ID or 位置・向き）, prints（足あと）, opened（開けっぱなしの入れ物）, status（public / hidden / deleted）, official（運営の手紙）, report_count, play_count, found_count, best_ms, created_at |
| `plays` | letter_id, player, found, ms, created_at（1人1通につき1回だけ数える） |
| `reports` | letter_id, reporter, reason（1人1通につき1回） |
| `admins` | user_id（はずきさんの管理用アカウントだけ） |

- RLS：`letters` は「公開中のもの」だけ誰でも読める。書き込みは**関数（RPC）経由だけ**
- RPC：`create_letter`（1日5通チェック）、`record_play`（統計を更新して「何人目の発見者か」を返す）、`report_letter`（3件で自動非表示）、`pick_letter`（おまかせ／未発見）、`my_letters`、管理用 `admin_*`
- サイトに入れるのは anon key だけ。service role key はどこにも入れない
- 隠し場所はクライアントから読めてしまう（許容）。将来は「座標をサーバーだけが持ち、タップ位置を送って判定」にできる、とメモ

## 画面の流れ

```
タイトル ─┬─ かくす（子供） → お絵かき → 封筒の色 → 部屋で隠す → 保存 → リンク＆共有
          ├─ さがす（サンタ）→ リンクの手紙／おまかせ／まだ見つかってない
          │                  → ムービー → 90秒 → 結果（〇人目の発見者・〇秒／隠し場所）→ 共有・通報
          ├─ ふたりで遊ぶ（今のまま・保存なし）
          └─ わたしの手紙（挑戦人数・発見人数・最速）
リンク：https://〜/?l=ABC123 で開くと、その手紙のサンタモードへ
```

## 段階
1. 今のHTMLをViteに移す（同じように動く）
2. タイトルのモード選択・イラストの手紙・子供モードで保存
3. サンタモード（リンク・おまかせ）・結果と発見者数
4. わたしの手紙・逃げきりの知らせ・共有ボタン
5. 通報・管理画面・GitHub Pagesに公開

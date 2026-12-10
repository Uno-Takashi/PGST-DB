<p align="center">
  <img src="public/favicon.svg" alt="" width="96" height="96">
</p>

<h1 align="center">PGST DB</h1>

<p align="center">
  PUKEY GODDESS SHOT TRICK のお酒・酩酊トリック・ファムトリック・魂をまとめた、非公式のデータベースサイト。
</p>

<h3 align="center">
  <a href="https://pgst-db.u-not.app/">🍸 pgst-db.u-not.app でサイトを開く</a>
</h3>

<p align="center">
  <a href="https://pgst-db.u-not.app/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fpgst-db.u-not.app%2F&label=pgst-db.u-not.app" alt="サイトの稼働状況"></a>
  <a href="https://github.com/Uno-Takashi/PGST-DB/actions/workflows/ci.yml"><img src="https://github.com/Uno-Takashi/PGST-DB/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="https://github.com/Uno-Takashi/PGST-DB/actions/workflows/release.yml"><img src="https://github.com/Uno-Takashi/PGST-DB/actions/workflows/release.yml/badge.svg" alt="release"></a>
  <a href="https://github.com/Uno-Takashi/PGST-DB/releases/latest"><img src="https://img.shields.io/github/v/release/Uno-Takashi/PGST-DB" alt="最新のリリース"></a>
</p>

## 概要

- ゲームのファイルから取り出した数値と文言を、検索・絞り込みしながら見られる静的サイトです
  - **お酒**: 度数、特殊酒かどうか
  - **酩酊トリック**: Lv ごとの効果と必要酔い度、解放に使う魂、試合中に生まれる派生カード
  - **ファムトリック**: ファムが発動するルールと効果
  - **魂**: 系統ごとの一覧と、解放されるトリック
  - **遊び方**: 試合の流れと、ゲーム内の用語
- **Tier 表**: 酩酊トリックを好きな段に並べて、自分だけの Tier 表を作れます
  - 表は 2 種類あります。トリック 1 つにつきカード 1 枚の表と、Lv 1〜MAX を別々のカードとして並べる表です（別々に保存されます）
  - カードの下に名前が出て、カードに重ねるとその Lv の効果と必要酔い度が出ます
  - カードはドラッグするか、押して選んでから置きたい段を押して動かします
  - 段の名前・色・数・並び順を変えられ、表にタイトルを付けられます
  - 作った表はブラウザに自動で保存され、画像 (PNG) での保存と、リンクでの共有ができます
- ゲームが対応している 15 言語で表示できます。お酒やトリックの名前・効果の文は、どの言語でもゲームと同じ表記です
  （サイト自身の文言は日本語と英語で、ほかの言語では英語になります）
- サーバーを持たない静的サイトで、GitHub Pages にそのまま置けます

関連するリポジトリ:

- [PGST_Stats](https://github.com/Uno-Takashi/PGST_Stats) — プレイの記録を集める mod と統計サイト。ここのデータの出どころ
- [PGST-Bridge](https://github.com/Uno-Takashi/PGST-Bridge) — AI からゲームを操作するための API

## 開発環境構築

Node.js (LTS) が必要です。

```bash
corepack enable
pnpm install
pnpm dev        # http://localhost:5173/
```

[Dev Container](https://code.visualstudio.com/docs/devcontainers/containers) にも対応しています（`.devcontainer/`）。

### よく使うコマンド

```bash
pnpm dev              # 開発サーバー
pnpm storybook        # Storybook (http://localhost:6006)
pnpm build            # 本番ビルド (dist/)
pnpm test             # 単体テストと dataset の検証
pnpm run test:unit    # 単体テストだけ
pnpm run test:dataset # dataset の検証だけ
pnpm lint             # oxlint
pnpm typecheck        # tsc -b
pnpm format           # oxfmt --write .
```

## データ

掲載するデータは [`dataset/`](./dataset/) にあります。数値は YAML、ゲームの文言は言語ごとの JSON です。

```
dataset/
  versions.json       データを持っているゲームのバージョンの一覧
  <ビルド ID>/         そのバージョンのデータ
    drinks.yaml       お酒 (度数、特殊酒かどうか)
    tricks.yaml       酩酊トリック (必要酔い度、解放条件、派生カード)
    fam-rules.yaml    ファムトリック
    souls.yaml        魂 (ランク、系統、解放するトリック)
    terms/<言語>.json  ゲームから取り出した名前と効果の文 (15 言語)
```

### ゲームのバージョン

データはゲームのバージョンごとに分けて持ち、ヘッダーの言語の隣で切り替えられます（サイト全体が、選んだバージョンのデータ・文言・画像になります）。
バージョンは Steam のビルド ID で表します。ゲームを更新するたびに変わる番号で、手元のゲームから読めます。

```bash
pnpm game:version            # 手元のゲームのビルド ID と更新日を表示する
pnpm game:version --write    # dataset/versions.json に足す
```

新しいバージョンを足すときは、`--write` のあと、そのビルドから取り出したデータを `dataset/<ビルド ID>/` に置きます。
ゲームの文言は、PGST_Stats の `tools/asset-extract` が作る用語集から `pnpm import:terms` で取り込めます。

手順の全体は Claude Code のスキルにまとめてあります。

- [`update-dataset`](./.claude/skills/update-dataset/SKILL.md): ゲームからデータを取り出し直して、新しいバージョンとして足す
- [`maintenance`](./.claude/skills/maintenance/SKILL.md): ライブラリの依存関係を最新にし、データを取り直すかを尋ねる

- 形は [`src/infrastructure/dataset/datasetSchema.ts`](./src/infrastructure/dataset/datasetSchema.ts) の Zod スキーマで決めています。
  直したら `pnpm run test:dataset` で、形と参照の食い違い（解放に使う魂が存在するか、など）を確かめてください
- ゲームの更新で数値や文言が変わったときは、PGST_Stats の `tools/asset-extract` で取り出し直して反映します

### ゲームの画像

ゲームから取り出した画像は `public/game/<ビルド ID>/` に入っています。画像の権利は権利者に帰属します。
画像がない ID は、絵の代わりに名前の札が出ます。

ゲームの更新で画像を取り直したときは、次のコマンドで `public/game/<ビルド ID>/` に写してコミットします（一覧の先頭のバージョンの置き場に写します）。

```bash
pnpm sync:game                  # 隣の PGST_Stats (frontend/public/game) から写す
pnpm sync:game <画像のフォルダ>   # 場所を指定する
```

## 構成

参考にした [magicalmirai-setlists](https://github.com/Uno-Takashi/magicalmirai-setlists) と同じ技術と層の分け方です。

| 領域           | 採用技術                                        |
| -------------- | ----------------------------------------------- |
| 言語・UI       | TypeScript / React 19                           |
| ビルド         | Vite（ページごとの HTML と sitemap も書き出す） |
| スタイル       | Tailwind CSS v4                                 |
| アニメーション | Motion / GSAP                                   |
| テスト         | Vitest / Storybook                              |
| 整形・検査     | oxfmt / oxlint / husky + lint-staged            |

```
src/
  domain/           ゲームのデータの型と、それだけで決まる規則
  application/      画面に並べるための組み立て、検索、Tier 表の操作 (React に依らない)
  infrastructure/   dataset の読み込み、多言語の文言、画像、Tier 表の PNG 描画
  presentation/     画面 (ページ、部品、ルーティング)
build/              ビルド時にページごとの HTML を作る処理
scripts/            ゲームの画像を置くスクリプト
```

## 公開

公開先は <https://pgst-db.u-not.app/> です（GitHub Pages の独自ドメイン）。

公開はリリースと一緒に行います。

1. `package.json` の `version` を上げる PR を作り、マージする
2. GitHub の Actions で [`release`](./.github/workflows/release.yml) を main から実行する

`release` は検査を通したあと、タグ `v<version>` を切って [GitHub のリリース](https://github.com/Uno-Takashi/PGST-DB/releases)を作り
（変更点は前のリリースからの PR を自動でまとめます）、その中身を GitHub Pages に公開します。
同じ版を 2 度は出せないので、出し直すときは `version` を上げます。

リリースを作らずに公開だけをやり直すときは、[`deploy`](./.github/workflows/deploy.yml) を手動で実行します
（リポジトリの Settings で Pages のソースを GitHub Actions にしておきます）。
公開先の URL は [`.env`](./.env) の `VITE_SITE_URL` と `VITE_BASE_PATH` で決まります。

### 検索と SNS 向けの情報

- ページごとの HTML をビルド時に書き出し、title・説明文・canonical・OGP・構造化データ（JSON-LD）と、
  中身の要約を入れています（[`build/`](./build/)）。JavaScript を実行しない収集器にも中身が届きます
- SNS のカードの画像（`public/og.png`）とアイコン（`public/icon-*.png`、`apple-touch-icon.png`）は、
  ゲームの画像を使わず、[`scripts/brand/`](./scripts/brand/) の HTML から作っています。
  見た目を変えたときは `pnpm make:brand` で作り直します（手元の Chrome か Edge を使います）
- 実装は [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) に沿わせています
  （モーダルは `<dialog>`、検索欄は `<search>`、ページは開いたときに読み込む、など）。
  `npx modern-web-guidance@latest legacy-scan src` で古い書き方が残っていないかを確かめられます

## 権利について

非公式のファンサイトです。ゲームの名称・画像・文章の権利は、それぞれの権利者に帰属します。

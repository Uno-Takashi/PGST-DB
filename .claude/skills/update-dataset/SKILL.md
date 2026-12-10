---
name: update-dataset
description: ゲーム (PUKEY GODDESS SHOT TRICK) からデータを取り出し直して、dataset/ に新しいバージョンとして足す。ゲームが更新されたとき、「データセットを再取得して」「データを最新にして」「新しいバージョンを足して」と言われたとき、maintenance スキルから呼ばれたときに使う。
---

# データセットの再取得

手元に入っているゲームからデータを取り出し、`dataset/<ビルド ID>/` に置く。
データはゲームのバージョン (Steam のビルド ID) ごとに分けて持ち、古いバージョンは消さずに残す。

`pnpm` が入っていなければ `corepack pnpm@<package.json の packageManager の版>` で代用する。

## 前提を確かめる

始める前に次を確かめ、欠けていたら利用者に伝えて止まる (勝手に代わりを探さない)。

- ゲームが Steam に入っていて、最新に更新されている (AppID 4150720)
- 隣に `../PGST_Stats` があり、`tools/asset-extract` がある (.NET 10 で動く取り出しツール)
- 環境変数 `OODLE_DLL` が `oo2core_*_win64.dll` を指している。
  pak は Oodle で圧縮されていて、この DLL がないと読めない。DLL は配布できないものなので、
  **ネットから拾ってこない。** 利用者に場所を尋ねる。Steam に入っているほかの Unreal Engine 製のゲームに
  あることが多い (別ドライブのライブラリも `steamapps/libraryfolders.vdf` から探す)

## 手順

### 1. バージョンを読む

```bash
pnpm game:version
```

表示されたビルド ID が `dataset/versions.json` にもうあるなら、ゲームは前回から変わっていない。
同じバージョンを取り直すか、やめるかを利用者に尋ねる。

新しいビルド ID なら足す。

```bash
pnpm game:version --write
```

続けて、直前のバージョンのフォルダを写して出発点にする (数値の YAML は手で直すので、前の版から始めるのが早い)。

```bash
cp -r dataset/<前のビルド ID> dataset/<新しいビルド ID>
```

### 2. 文言を取り出す

`../PGST_Stats/tools/asset-extract` で行う (詳しくはその README)。

```powershell
$game = "C:\Program Files (x86)\Steam\steamapps\common\PUKEY_GODDESS_SHOT_TRICK\PUKEY_GODDESS_SHOT_TRICK"
dotnet run -- usmap "$game\Binaries\Win64\PUKEY_GODDESS_SHOT_TRICK-Win64-Shipping.exe" $env:TEMP\Mappings.usmap
dotnet run -- text "$game\Content\Paks" $env:TEMP\game-text.json $env:TEMP\Mappings.usmap
python -I build_terms.py $env:TEMP\game-text.json ..\..\frontend\src\i18n\game-terms.json
```

- `Mappings.usmap` はゲームを更新するたびに作り直す
- `game-text.json` は台詞も含む中間ファイルなので、どのリポジトリにも入れない

このリポジトリに戻って、言語ごとのファイルに分けて置く。

```bash
pnpm import:terms
```

### 3. 数値を確かめる

`dataset/<ビルド ID>/` の YAML (度数、必要酔い度、解放条件、魂) は自動では作られない。
ゲームのデータアセットを見て、前のバージョンから変わったところを手で直す。

```powershell
dotnet run -- list "$game\Content\Paks" DA_Drink_
dotnet run -- dump "$game\Content\Paks" <一覧に出たパス> $env:TEMP\Mappings.usmap
```

| ファイル         | 見るデータアセット  |
| ---------------- | ------------------- |
| `drinks.yaml`    | `DA_Drink_*`        |
| `tricks.yaml`    | `DA_SkillItemV2_*`  |
| `fam-rules.yaml` | `DA_FamSkillItem_*` |
| `souls.yaml`     | `DA_Soul_*`         |

- 項目の意味は各 YAML の冒頭のコメントと、`src/infrastructure/dataset/datasetSchema.ts` にある
- ID が増えた・消えた項目は YAML にも足す・消す。名前の文言がない ID は載せない
- ファムトリックは、データアセットで `bIsEnabled` が `false` のものを載せない
- 読み取れなかった値は推測で埋めない。`null` にするか、利用者に確かめる

### 4. 画像を取り出す

取り出した画像は `public/game/<ビルド ID>/` に写してコミットする (公開サイトでもそこから出す)。

```powershell
dotnet run -- export "$game\Content\Paks" ..\..\frontend\public\game $env:TEMP\Mappings.usmap
```

```bash
pnpm sync:game
```

### 5. 確かめる

```bash
pnpm run test:dataset   # 形と、参照の食い違い、名前の抜け
pnpm test
pnpm build
```

開発サーバー (`pnpm dev`) でヘッダーのバージョンの選択に新しいバージョンが出て、切り替えると
データが変わることを確かめる。

## 終わったら

- 前のバージョンから何が変わったか (足された・消えた項目、変わった数値と文言) を利用者にまとめて伝える
- 確かめられなかったこと、手で埋めた値があれば、それも伝える
- コミットとプッシュは、頼まれたときだけ行う

#!/usr/bin/env bash
# Dev Container 作成後のセットアップ。
set -euo pipefail

echo "==> corepack で pnpm を有効化"
# Node 25 以降は corepack を同梱しない。無いときは Feature が入れた pnpm をそのまま使う
# (pnpm は package.json の packageManager を読み、その版へ自分で切り替える)。
# sudo は付けない。node は Feature が nvm 配下に入れるので、sudo の secure_path からは見えない。
if command -v corepack >/dev/null 2>&1; then
  corepack enable
  corepack prepare --activate
else
  echo "    corepack が無い (Node $(node -v))。Feature の pnpm を使う"
fi
echo "    pnpm $(pnpm -v) (packageManager: $(node -p 'require("./package.json").packageManager'))"

echo "==> 依存関係をインストール (prepare スクリプトで husky も設定される)"
# CI=true を付けるのは pnpm を非対話にするため。ホスト側で作られた node_modules が
# 残っていると pnpm は作り直しの確認を出すが、postCreateCommand には TTY が無い。
CI=true pnpm install --frozen-lockfile

echo "==> pre-commit フックを確認"
pnpm exec husky
echo "    hooksPath = $(git config --get core.hooksPath || echo '(未設定)')"

if gh auth status >/dev/null 2>&1; then
  echo "==> gh は認証済みです"
else
  echo "==> gh は未認証です。ホストの環境変数に GH_TOKEN を設定してください ('gh auth token' の値か PAT)"
fi

echo "==> フォーマットチェック (oxfmt)"
pnpm run format:check || echo "    未フォーマットのファイルがあります。'pnpm run format' を実行してください"

echo "==> セットアップ完了"
echo "    pnpm dev         開発サーバー (http://localhost:5173/PGST-DB/)"
echo "    pnpm storybook   Storybook (http://localhost:6006)"

# Utatane-Space — GitHub Pages デプロイ手順

公開先: https://utatanesample.github.io/
リポジトリ: https://github.com/UtataneSample/UtataneSample.github.io.git
（public・空であることを確認済み。GitHub への push はまだ行っていない）

## 初回デプロイ（Fine-grained PAT が手元に届いてから）

PAT の条件: 対象リポジトリ `UtataneSample/UtataneSample.github.io` のみ、
Contents: Read and write。PAT はチャットやこのファイルに貼らないこと。

```bash
cd ~/workspace/github-pages-site

git init -b main
git add -A
git commit -m "Utatane-Space: white balletcore site (knock-door entry + 31 characters)"
git remote add origin https://github.com/UtataneSample/UtataneSample.github.io.git
git push -u origin main
```

push 時にユーザ名 `UtataneSample` と PAT（パスワード欄）を入力する。
GitHub Pages の設定はリポジトリ作成時に Pages が有効な既定のはずだが、
反映されない場合は Settings → Pages → Branch を `main` / `/ (root)` にする。
反映まで数分かかることがある。

## 更新するとき

```bash
cd ~/workspace/github-pages-site
# ファイルを編集してから
git add -A
git commit -m "更新内容を一行で"
git push
```

push するだけで公開サイトに反映される（ビルド手順なし・静的ファイルのみ）。

## 構成

- `index.html` — ノック扉の入口 + 部屋（壁 / プロフィール / プロンプト / Xで配布中）
- `assets/css/style.css` — 全スタイル（白バレエコア、ライトのみ）
- `assets/js/app.js` — 入口の挙動・ハッシュルーティング・検索・コピー
- `data/characters.json` — 31人の紹介文・プロンプト全種（服装あり/なし・大人版・制服版・Rose Row・練習着・ネガティブ）
- `data/site.json` — プロフィール・推し一覧・X / zeta リンク
- `data/distributed.json` — X配布プロンプト 6件
- `assets/door/` `assets/emblem/` `assets/dividers/` `assets/rose/` — ユーザー素材（無加工コピー）
- `assets/characters/` — キャラ画像 31人分 + 甘宮オペラ大人版
- `assets/distributed/` — X配布サンプル画像 2枚
- `assets/sounds/` — ノック / 開扉 / 閉扉の実音 mp3（効果音ラボ出典・再配布禁止・サイト組み込み利用のみ）
- `.nojekyll` — GitHub Pages の Jekyll 無効化（`_site` を使わないため）

## 注意

- ユーザー素材（扉・紋章・区切り・薔薇・リボン・✦・音）は無加工が鉄則。
  差し替えるときは元ファイルをバイト単位でそのままコピーし、変換・切り抜き・
  引き伸ばし・透過の塗りつぶしをしないこと。
- 音素材の再配布は禁止。サイトへの組み込み利用のみ。
- 新しい「うちの子」を追加するときは `data/characters.json` に1件追加し、
  画像を `assets/characters/<id>.jpg` に置いて push するだけ。

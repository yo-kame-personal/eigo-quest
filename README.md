# EIGO QUEST ⚔️ — 英語クエスト

GMARCH合格をめざす受験生のための、**単語・文法・速読**トレーニングアプリ。
サーバー不要・完全無料で動く PWA（ホーム画面に追加できるWebアプリ）です。

## 特徴

| 機能 | 内容 |
|---|---|
| ⚔️ 単語クエスト | GMARCHレベル **579語**（基礎/標準/応用/熟語）。4択クイズ＋例文表示 |
| 🧠 間隔反復（SRS） | 正解するたび出題間隔が 1日→3日→約8日… と伸びる。忘れかけた頃に再出題 |
| 🩹 ニガテ復習 | 間違えた単語は自動でニガテ帳へ。2連続正解で卒業 |
| ✏️ 文法クエスト | 頻出9分野 **91問**＋全問解説つき。正答率が低い分野ほど出やすい適応出題 |
| 🏃 速読トレ | 入試スタイルの長文6本。WPM（読速）計測＋内容理解クイズ |
| 🎮 ゲーミフィケーション | XP・レベル・称号・連続日数・デイリークエスト・バッジ・学習ヒートマップ |
| 🎨 きせかえ | テーマカラー5色・ニックネーム・1日の新出単語数を調整可能 |

**学習データはすべて端末内（localStorage）に保存**されます。外部送信なし・通信費もAPI費用もゼロ。
オフラインでも動作します（Service Workerでキャッシュ）。

## 使い方（スマホへの届け方）

### 方法1: GitHub Pages（推奨・無料）

```bash
cd ~/Desktop/dev/eigo-quest
git init && git add . && git commit -m "EIGO QUEST v1"
gh repo create eigo-quest --public --source=. --push
gh api repos/{owner}/eigo-quest/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```

数分後に `https://<ユーザー名>.github.io/eigo-quest/` で公開されます。
このURLをLINEで娘さんに送る → Safariで開く → **共有ボタン → 「ホーム画面に追加」** で完了。

> リポジトリをprivateにしたい場合、GitHub Pages（無料プラン）はpublicリポジトリのみ対応です。
> 中身は単語データとアプリコードだけ（個人情報なし）なのでpublicで問題ありません。

### 方法2: ローカルで試す

```bash
cd ~/Desktop/dev/eigo-quest
python3 -m http.server 8000
# → http://localhost:8000 をブラウザで開く
```

## 機種変更・データ移行

せってい → 「データのバックアップ」→ 書き出す（コピー）→ 新端末でペーストして読み込む。

## ファイル構成

```
eigo-quest/
├── index.html              # エントリポイント
├── css/style.css           # デザイン（テーマ5色）
├── js/
│   ├── store.js            # 状態管理（localStorage）・XP・レベル・ストリーク
│   ├── srs.js              # 間隔反復アルゴリズム（SM-2簡易版）
│   ├── quiz.js             # 単語・文法クイズエンジン（適応出題）
│   ├── reading.js          # 速読トレーニング（WPM計測）
│   └── app.js              # 画面遷移・ホーム・きろく・せってい
├── data/
│   ├── words1〜6.js        # 単語579語（t:1基礎 2標準 3応用 4熟語）
│   ├── grammar1〜2.js      # 文法91問（9分野）
│   └── reading.js          # 長文6本＋設問
├── sw.js                   # オフライン対応（Service Worker）
├── manifest.webmanifest    # PWA設定
└── icons/                  # アプリアイコン
```

## コンテンツの増やし方

- **単語**: `data/words6.js` 等の配列に `{w,p,m,ex,xj,t}` 形式で追記
- **文法**: `data/grammar2.js` に `{cat,q,c,a,e}` 形式で追記（`q` の空所は `___`）
- **長文**: `data/reading.js` に `{title,level,wc,text,qs}` 形式で追記

追記後、`sw.js` の `CACHE` のバージョン名（例: `eigoquest-v2`）を上げると全端末に確実に配信されます。

## 今後の拡張アイデア

- 英作文添削モード（FastAPI + Gemini APIの小さなバックエンドを追加）
- jk_study_support（LINE Bot）のRich Menuからリンクして導線をつなぐ
- 過去問語彙の追加収録、リスニング（Web Speech API）

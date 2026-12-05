# 🀄 はじめて麻雀

麻雀をまったく知らない人でも、チュートリアルでルールを覚えて、CPUと対戦できるブラウザゲームです。
インストールも登録も不要です。

**▶ 遊ぶ：https://pfp-jpg.github.io/mahjong/**

![タイトル画面](images/screenshot-title.png)

## 特徴

- **チュートリアル**：基本の説明のあと、リーチ・ツモ・ポン・ロンを実際の画面で練習できます
- **3段階のCPU**：やさしい／ふつう／つよい
- **対局の長さ**：1局だけ／東風戦／半荘戦
- **ヒント機能**：おすすめの捨て牌、待ち牌、安全な牌を表示します
- **役の早見表**：対局中、右上の牌アイコンから開けます
- **カスタマイズ**：雀卓の画像（GIFアニメも可）とBGMを、自分のファイルに差し替えられます

![対局画面](images/screenshot-game.png)

## 操作方法

| 操作 | マウス・タッチ | キーボード |
|---|---|---|
| 牌を捨てる | クリック（タッチは2回タップ） | ← → で選んで Enter |
| ポン・チー・カン・リーチ・ロン・ツモ | 表示されるボタンを押す | Tab で選んで Enter |
| メニュー（中断・設定・やめる） | 「☰ メニュー」ボタン | Esc |

スマートフォンでは横向きがおすすめです。

## ルール

日本の4人打ちリーチ麻雀です。25,000点持ちで始めます。

- 喰いタンあり
- 赤ドラなし
- 途中流局なし
- 同時ロンは、捨てた人から順番が近い1人のあがり

## 手元で動かす

リポジトリをダウンロードして、`index.html` をブラウザで開くだけです。ビルド作業はありません。

エンジンのテスト（CPU同士の自動対局）は、[Node.js](https://nodejs.org/) があれば実行できます。

```bash
node tests/engine-test.js 20
```

## ファイル構成

```
LICENSE             ライセンス（MIT）
index.html          画面の骨組みとメタ情報
css/style.css       見た目
js/engine.js        麻雀のルール・点数計算・CPU
js/audio.js         効果音と内蔵BGM
js/ui.js            画面の描画と操作
js/tutorial.js      チュートリアル
js/boot.js          起動処理
icons/              ウェブアイコン
images/             共有用画像とスクリーンショット
site.webmanifest    ホーム画面に追加するときの設定
tests/              テスト
```

## クレジット

| 内容 | 提供 |
|---|---|
| 企画・画面デザイン案 | [pfp-jpg](https://github.com/pfp-jpg) |
| プログラム制作の支援 | [Claude](https://claude.com/)（Anthropic） |
| 見出し・牌の文字フォント | [Shippori Mincho B1](https://fonts.google.com/specimen/Shippori+Mincho+B1)（SIL Open Font License） |
| 本文フォント | [Zen Kaku Gothic New](https://fonts.google.com/specimen/Zen+Kaku+Gothic+New)（SIL Open Font License） |
| 牌の絵・アイコン | このプロジェクト用に作成 |
| 効果音・内蔵BGM | ブラウザ（Web Audio API）でプログラムから生成 |

フォントは Google Fonts から読み込んでいます。

## 音楽について

このリポジトリには、外部の音楽ファイルを含めていません。
遊ぶ人は「設定」→「音楽を差し替える」で、自分で用意した音楽ファイルを使えます。選んだファイルはその人のブラウザ内に保存され、どこにも送信されません。

[OpenTracks](https://opentracks.com/) などの素材を使う場合は、各サイトの[利用ライセンス](https://opentracks.com/help/articles/license/)を確認してください。**ダウンロードした音楽ファイルを、このリポジトリにそのまま追加しないでください。**素材の再配布にあたるおそれがあります。

## データの保存

設定、雀卓の画像、BGMは、遊ぶ人のブラウザにだけ保存されます。

## ライセンス

[MITライセンス](LICENSE)です。著作権表示とライセンス文を残せば、自由に利用・改造・再配布できます。

Google Fonts のフォントや、遊ぶ人が追加した画像・音楽には、それぞれのライセンスが適用されます。

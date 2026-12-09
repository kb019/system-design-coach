<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach。あなたが描き、Claude が赤ペンを入れる。" width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.hi.md">हिन्दी</a></p>

# System Design Coach

**ライブホワイトボード付きのシステム設計コーチ。Claude Code のスキルとして動きます。**

ブラウザのキャンバスにアーキテクチャを描くと、Claude がそれを構造化された JSON として読み取り、評価基準に沿ってレビューし、フィードバックをボードに書き戻します。コンポーネントに付くコメント、問題箇所を囲む赤ペンの丸、1〜4 のスコアカード、そしてプレビュー（緑が追加、赤が削除）してワンクリックで適用できる修正案です。適用は元に戻せます。

**まず描いて、それから聞く。** コーチがレビューするのはボードに描かれた内容であって、描こうとしていた内容ではありません。設計を決めて赤ペンを入れてもらうほど効果が上がります。書き込む情報（見積もり、API、データモデル）が多いほど、レビューは的確になります。

[クイックスタート](#quick-start) · [コンセプト](#the-idea) · [ボード](#the-board) · [仕組み](#how-it-works) ·
[問題集](#problem-bank) · [セキュリティ](#security) · [ロードマップ](#roadmap) · [変更履歴](CHANGELOG.md)

> 初期バージョンです。**ボードはローカル**の `127.0.0.1` で動き、各セッションをプレーンな JSON として `~/.system-design-coach/` に保存します。ボード、問題集、レビュー形式は今後も変わる予定です。

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="ブループリントのボードで URL 短縮サービスの設計をレビュー中。リンク DB に赤丸と問題バッジが付き、提案された Redis キャッシュが緑の点線でプレビューされ、削除される DB への直接接続が赤で表示されている。右側のコーチパネルにはレビュー、次のステップ、5 項目のスコアカードが表示されている。">
  <br>
  <sub>レビュー中の様子：赤ペン 1 か所、質問 1 つ、良い判断 2 つ、スコアカード、プレビュー中のキャッシュ提案。</sub>
</p>

<a id="news"></a>
## ニュース

- **[2026.12]** 初の公開リリース：学習モードと面接モード、赤ペン、ワンクリックの修正案、クラウドビュー。

<a id="install"></a>
## インストール

Claude Code が動く環境ならどこでも使えます（**macOS、Linux、Windows**）。必要なのは [Claude Code](https://claude.com/claude-code)、Python 3.8 以降、ブラウザだけです。Python の標準ライブラリしか使わないので、npm もビルド手順も不要です。

Claude Code の skills フォルダにクローンします：

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

あとで更新するには：

```bash
git -C ~/.claude/skills/system-design-coach pull
```

<a id="uninstall"></a>
### アンインストール

Claude に **「system design coach をアンインストールして」** と頼みます。保存したセッションと進捗を残すか削除するかを確認してから、動いているボードを止めてスキルを削除します。自分で実行することもできます：

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # 確認してくれる
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # または --keep-sessions
```

セッションはスキルフォルダの外の `~/.system-design-coach/` にあるので、スキルフォルダを手で削除してもセッションは残ります。クローンではなくリンクでインストールした場合、アンインストールで消えるのはリンクだけです。

<a id="quick-start"></a>
## クイックスタート

<a id="start-a-session"></a>
### セッションを始める

どこでもいいので Claude Code を起動して、こう頼みます：

```text
> システム設計の模擬面接をして
> URL 短縮サービスの設計を練習したい。中級レベルで
> これから描く通知サービスのアーキテクチャをレビューして
```

Claude があなたと問題、レベル（ジュニアからスタッフまで）、モードを決め、`http://127.0.0.1:8765` でボードを開いて待ちます。以前に練習したことがあれば、進捗を読んで苦手な部分に寄せてくれます。

<a id="draw-and-submit"></a>
### 描いて提出する

下のドックからコンポーネントを上へドラッグし（またはボードをダブルクリック）、コンポーネント右端の黄色い点からドラッグしてつなぎ、ダブルクリックで名前を変えます。要件、見積もり、API、データモデルは **Notes**（メモ）タブに書きます。そして 3 つのボタンのどれかを押します：

| ボタン | 得られるもの |
|---|---|
| **Hint**（ヒント） | ヒントの段階に沿った一押し。スコアも答えもなし。 |
| **Request review**（レビュー依頼） | 今の段階に合わせたコメント、赤ペン、スコア、修正案。 |
| **Finish**（終了） | 最終スコアカード、強み、次に学ぶべき 3 つのこと、参考となる構成図。 |

ボタンの横のメッセージ欄で質問することも、いつもどおりターミナルで Claude と話すこともできます。

<a id="the-idea"></a>
## コンセプト

システム設計の練習といえば、たいていは読むだけの記事か、ビデオ通話での模擬面接です。フィードバックは終わったあとに文章でまとめて届きます。シニアエンジニアとホワイトボードの前でやるレビューのほうが身につきます。間違っている箱を指さし、なぜそこにあるのかを聞き、すぐ横に直し方を描いてくれるからです。**このスキルがやるのは、そのレビューです。** Claude は図を画像ではなくデータとして読むので、すべてのコメントは実際のコンポーネントや接続に付き、すべての修正は図への編集として、プレビュー・適用・無視ができます。

| | よくある練習 | System Design Coach |
|---|---|---|
| フィードバックの場所 | 最後にまとめた文章 | 該当するコンポーネントに付き、問題には赤丸 |
| 修正 | 「キューを追加するべきです」 | プレビューできる変更（緑が追加、赤が削除）、ワンクリックで適用、元に戻せる |
| 採点 | なんとなくの印象 | 8 つの観点で 1〜4 点、それぞれの点数の基準つき |
| 指導スタイル | 決まった 1 通り | **学習モード**は説明の前に問いかけ、ヒントをくれる。**面接モード**は面接官のように掘り下げ、提案は最後まで出さない |
| 継続 | 毎回ゼロから | `progress.md` にスコアと苦手を記録し、次のセッションで重点的に扱う |

<a id="the-board"></a>
## ボード

ボードは、よくある作図ツールではなく技術図面のように見えるようデザインしています。製図用の青を使った **blueprint**（ブループリント）テーマ、パンとズームができるグリッド、線画アイコン付きの白い紙のタイル、曲線の接続線。非同期の接続は流れる破線で表示します。黄色は選択、赤は赤ペンです。

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="同じ設計を明るいペーパーテーマで表示。Brief タブが開いていて、問題、機能要件、非機能要件、規模、対象外、面接の段階チェックリストが表示されている。">
  <br>
  <sub>ペーパーテーマ。問題の説明と面接の段階チェックリスト。</sub>
</p>

- **表題欄。** プロジェクト、版、日付、タイマー、レビュー担当、状態（Draft 下書き、In review レビュー中、Redlined 赤ペンあり、Approved 承認）。図面の表題欄と同じです。
- **コンポーネントドック。** 18 種類：クライアント、モバイル、DNS、CDN、ロードバランサー、API ゲートウェイ、サービス、ワーカー、cron、キャッシュ、SQL、NoSQL、オブジェクトストレージ、検索、キュー、ストリーム、外部サービス、メモ。
- **コーチパネル。** **Brief**（問題と面接の段階チェックリスト）、**Notes**（メモ）、**Selected**（選択中）、**Coach**（フィードバック）、そして頼んだときだけ出る **Cloud**（クラウド）。
- **アクセシビリティ。** すべてキーボードで操作でき、タッチ領域は 44 px、`prefers-reduced-motion` が有効ならアニメーションなし。

<a id="cloud-view"></a>
### クラウドビュー

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="AWS に切り替えた設計。各コンポーネントが Application Load Balancer、ECS Fargate、Aurora PostgreSQL、SQS、Lambda などの AWS サービス名に変わり、元の名前がその下に表示されている。Cloud タブでは AWS、Google Cloud、Azure の月額見積もりを比較し、サービスごとの費用を一覧にし、Aurora に赤ペンが入っている。">
  <br>
  <sub>同じ設計を AWS で。Google Cloud、Azure と比較。</sub>
</p>

この設計を AWS、Google Cloud、Azure で動かすとどうなるかを聞くと、ボードの上に切り替えスイッチが現れます。各コンポーネントがそのクラウドのマネージドサービス名に変わり、おおよその月額費用、比較バー、そのクラウド特有の赤ペンが表示されます。Claude はリポジトリに最初のインフラコード（デフォルトは Terraform）を書くこともできます。**指示しない限り、クラウドのリソースを作ることは決してありません。**

<a id="how-it-works"></a>
## 仕組み

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py` が `127.0.0.1` でキャンバスと小さな JSON API を提供します。各セッションは `~/.system-design-coach/<日付>-<名前>/` にあるプレーンな JSON ファイルのフォルダなので、いつでも読んだり、差分を見たり、保存したりできます。

| ファイル | 書き込む側 | 中身 |
|---|---|---|
| `problem.json` | Claude | 問題の説明：要件、規模、制限時間 |
| `draft.json` | キャンバス | 作業中の図。自動保存 |
| `submission.json` | キャンバス | Hint、Review、Finish のたびの提出。版番号つきで、全版を `history/` に保存 |
| `review.json` | Claude | 注釈、スコア、修正案、最後に参考構成図 |
| `cloud.json` | Claude | 任意：クラウドごとのサービス対応、費用、注釈 |
| `progress.md` | Claude | Finish 後に作成：このセッションのスコア、苦手、次に練習すること |

Claude がレビューする前に、`wait_for_submission.py` が簡単なヒューリスティックチェックをします。孤立したコンポーネント、クライアントからデータベースへの直接接続、どこからも到達できないコンポーネント、レプリケーションに触れていないデータベースなどです。Claude はこれを結論ではなく、確かめるべき手がかりとして扱います。レビューを書いたあとは、`validate_review.py` が ID、重要度、スコア、変更操作をすべてチェックしてからボードに表示します。

<a id="rubric"></a>
### 評価基準

各レビューは 8 つの観点を 1（なし）から 4（優秀）で採点します：要件とスコープ、見積もり、API とデータモデル、全体アーキテクチャ、スケーラビリティ、信頼性、データと一貫性、トレードオフと説明。期待値はレベルに合わせます。ジュニアなら端から端まで動く経路があれば十分ですが、シニアにはボトルネック、障害時の挙動、一貫性の選択まで求めます。評価基準の全文、よくあるミス、ヒントの段階は [references/rubric.md](references/rubric.md) にあります。

<a id="problem-bank"></a>
## 問題集

| 問題 | レベル |
|---|---|
| URL 短縮サービス | ジュニア、ミドル |
| レートリミッター | ミドル |
| 通知システム | ミドル |
| 入力補完 / オートコンプリート | ミドル |
| チャット / メッセージング | ミドル、シニア |
| ニュースフィード | ミドル、シニア |
| Web クローラー | ミドル、シニア |
| チケット予約 / ホテル予約 | ミドル、シニア |
| 動画プラットフォーム（YouTube 風） | シニア |
| 配車サービス（Uber 風） | シニア |
| 分散キーバリューストア | シニア |
| 自分で持ち込む | どれでも |

各問題には規模の数字と、良い回答に含まれるべき内容が書いてあります：[references/problems.md](references/problems.md)。

<a id="security"></a>
## セキュリティ

ボードはローカルのツールです。`127.0.0.1` にだけバインドし、読み書きするのは自分のセッションファイルだけです。

- `Host` ヘッダーがローカルでないリクエストは拒否し、他のサイトからの DNS リバインディング攻撃を防ぎます。
- セッションのデータはあなたのマシンの `~/.system-design-coach/` に残ります。図が Claude に届く経路は、Claude Code の会話の他の部分と同じです。
- テレメトリはありません。キャンバスはフォント（IBM Plex）を Google Fonts から読み込むだけで、それ以外の外部リクエストはしません。
- クラウドビューで Claude がリポジトリにコードを書くのは頼まれたときだけで、クラウドのリソースを勝手に作ったり変えたりはしません。

脆弱性の報告は [SECURITY.md](SECURITY.md) を見てください。

<a id="development"></a>
## 開発

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # 作業用フォルダでボードを開く
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # 今の下書きをテキストで表示
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # 書いた review.json をチェック
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| パス | 役割 |
|---|---|
| `SKILL.md` | Claude がセッションを進めるときに従う手順 |
| `assets/board/` | ボード：`index.html`、`css/` のスタイル、`js/` のスクリプト（中の README を参照） |
| `scripts/server.py` | ローカルサーバーと JSON API |
| `scripts/wait_for_submission.py` | 提出を待ち、テキストで表示 |
| `scripts/validate_review.py` | `review.json` をチェック |
| `scripts/sdlib.py` | 共通の関数とコンポーネント種別の一覧 |
| `scripts/uninstall.py` | 保存したセッションを残すか消すかしてから、スキルを削除 |
| `references/` | 評価基準、問題集、`review.json` と `cloud.json` の形式 |

ボードの変更をテストするには、Playwright（ヘッドレス Chromium）でキャンバスを操作し、セッションフォルダにサンプルの `review.json` を書き、両方のテーマでスクリーンショットを撮って、ページにエラーが出ていないことを確認します。コンポーネント種別を追加するときは、`scripts/sdlib.py` の `NODE_TYPES` と `assets/board/js/catalog.js` の `TYPES` の両方に追加してください。2 つの一覧は一致している必要があります。

<a id="roadmap"></a>
## ロードマップ

- **リポジトリモード。** Claude が実際のコードベースを図にし、すべてのコンポーネントに `file:line` の参照を付けます。あなたが記憶でシステムを描き、Claude がコードとの違いに赤ペンを入れます。
- **実際のクラウド料金。** おおよその見積もりの代わりに、AWS Pricing MCP サーバーや Infracost を使います。

<a id="contributing"></a>
## コントリビュート

新しい練習問題も含め、issue やプルリクエストを歓迎します。環境の準備、基本ルール、変更のテスト方法は [CONTRIBUTING.md](CONTRIBUTING.md)（英語）を見てください。セキュリティの問題を非公開で報告するときは [SECURITY.md](SECURITY.md) を見てください。

<a id="license"></a>
## ライセンス

MIT。[LICENSE](LICENSE) を見てください。

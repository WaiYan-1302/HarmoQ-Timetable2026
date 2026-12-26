# HarmoQ タイムテーブルサイト 引き継ぎガイド

九大祭の後輩向けに、このサイトを作った流れと、次の担当者が確認すべきことをまとめました。**前半はプログラミング経験がなくても読める説明**、後半は改修担当者向けの技術資料です。制作時の流れは作成者からの説明と現在のリポジトリを基にしています。

**翻訳について：** この文書は AI アシスタントを使って日本語に翻訳しました。分かりにくい点や意味が伝わりにくい表現があれば、下記の連絡先まで教えてください。

- 公開サイト：<https://harmoq2026kyudaisai.web.app/>
- GitHub リポジトリ：<https://github.com/WaiYan-1302/HarmoQ-Timetable2026>
- このガイドの URL：<https://github.com/WaiYan-1302/HarmoQ-Timetable2026/blob/main/docs/11_JUNIOR_HANDOVER.md>
- ほかの説明書が入った `docs/` フォルダー：<https://github.com/WaiYan-1302/HarmoQ-Timetable2026/tree/main/docs>
- 対象：九大祭 2026 の 10 月 31 日（土）と 11 月 1 日（日）。時刻はすべて日本時間です。

PDF ではリンクをクリックできない場合があります。そのときは、上の URL をコピーしてブラウザーで開いてください。文書中の `README.md` や `docs/` 内のファイル名も、GitHub リポジトリから探せます。

## 質問・来年の引き継ぎについて

プログラミングやアニメーション制作の経験によっては、このプロジェクトの実装や更新が難しく感じられると思います。分からないことがあれば、遠慮なく連絡してください。来年の準備や制作も喜んでお手伝いします。

- メール：[waiyanlynn3142@gmail.com](mailto:waiyanlynn3142@gmail.com)
- LINE ID：`waiyanlynn`

## まず知ってほしいこと

このサイトは、**主に出演するバンドのメンバーが**、自分のバンドの出演予定をスマートフォンで確認するために作りました。バンド名やメンバー名で探し、教室ライブとストリートライブの両方について、いつ・どこに出演する予定かを確認できます。一般の来場者も利用できます。表示する予定は 2 日分だけで、カレンダー型のサイトではありません。2 日目のメインステージ出演順も、別の表示として掲載しています。

教室ライブには、スタッフが操作する進行表示があります。スタッフが出演中のバンドを**確認して反映したときだけ**、サイトはそのバンドを `LIVE` と表示します。時計から分かるのは「予定時刻に当たる」ということだけで、実際に演奏している証拠にはなりません。ストリートライブは予定の表示だけで、出演中の手動操作や遅延調整はありません。

前回の運用では、進行を管理するスタッフを配置できず、操作の研修時間も確保できなかったため、`LIVE` 機能は使いませんでした。次回使う場合は、当日の担当者と事前の操作練習を決めてから有効に運用してください。

### サイトのしくみ（図）

```mermaid
flowchart LR
    Sheet["元のタイムテーブル<br/>表計算ファイル"] --> AI["AI エージェントで<br/>JSON に変換"]
    AI --> Draft["最初の予定データ<br/>要確認"]
    Draft -->|後から最終版で更新| Bundle
    PDF["公式 PDF<br/>教室・ストリート"] --> Import["Python で予定を変換"]
    Import --> Bundle["付属の予定データ<br/>schedule.json"]
    Bundle -->|公開予定がないとき| Screen["サイトの画面"]
    Bundle -->|確認後に公開| Published["Firebase の公開予定"]
    Published -->|公開予定があるとき| Screen
    Staff["スタッフ<br/>教室ライブだけ手動確認"] --> Confirm["ログイン・操作内容の確認"]
    Confirm --> Runtime["Firebase の教室ライブ進行状態"]
    Runtime -->|確認済みなら LIVE を表示| Screen
    Clock["日本時間の時計"] -->|予定時刻の目印だけ| Screen
    Stage["メインステージの出演順<br/>別に管理"] --> Screen
    Screen --> Visitor["バンドメンバー・来場者の<br/>スマートフォン"]
```

Firebase Hosting は画面に必要なファイルを配信します。時計による目印は予定を示すだけです。`LIVE` はスタッフが教室ライブの出演を手動で確認したときに限ります。

### 作った流れ

1. **目的を決めた。** 主にバンドメンバーが自分の出演を両会場で素早く探せる予定表と、スタッフが少ない操作で更新できる画面が必要でした。一般の来場者も使えます。日本語を基本にし、英語への切り替えも付けました。
2. **予定表を JSON にした。** 最初はタイムテーブルの表計算ファイルを AI エージェントに渡し、サイトが読み込める JSON を作りました。後から教室・ストリートの最終版 PDF を Python で読み直して更新しました。同じ出演の複数行をまとめ、緑色の休憩欄を `休憩` として記録しています。現在の最終版は人による確認と承認を受けています。
3. **来場者向け画面を作った。** 2 日の切り替え、2 会場の比較、バンド名やメンバー名の検索、スマートフォンでの見やすさを実装しました。メインステージは別のカード表示です。
4. **スタッフ向け画面を作った。** ログイン、教室ライブの現在のバンドの指定、次のバンドへの切り替え、一時中断、終了、予定時刻の調整を用意しました。変更前に確認画面が出ます。
5. **共有と公開を設定した。** Firebase でスタッフのログインと共有データを扱い、Firebase Hosting でウェブサイトを公開しました。複数のスタッフが古い画面から同時に変更しようとした場合は、古い変更を拒否する仕組みを入れています。

### この制作で確認できる道具

| ロゴ | 道具 | このプロジェクトでの役割 |
| --- | --- | --- |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/codex/codex-original.svg" alt="Codex ロゴ" width="24" height="24"> | [Codex](https://openai.com/codex/) | 文章で依頼して、ファイルの調査・編集を手伝う AI エージェント。この引き継ぎガイドの作成と更新に使いました。変更内容は人が確認します。 |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/vscode/vscode-original.svg" alt="VS Code ロゴ" width="24" height="24"> | [VS Code](https://code.visualstudio.com/) などのコードエディター | `.md` の説明、サイトのコード、JSON の予定を同じフォルダー内で開く作業場所。後輩が使うエディターの例です。 |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/markdown/markdown-original.svg" alt="Markdown ロゴ" width="24" height="24"> | Markdown（`.md`） | サイトの目的、画面やデータの決まり、引き継ぎ手順を文章で残す形式。下の一覧で各ファイルを説明します。 |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/html5/html5-original.svg" alt="HTML ロゴ" width="24" height="24"> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/css3/css3-original.svg" alt="CSS ロゴ" width="24" height="24"> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/javascript/javascript-original.svg" alt="JavaScript ロゴ" width="24" height="24"> | HTML・CSS・JavaScript | HTML がページの骨組み、CSS が見た目とアニメーション、JavaScript が日付切り替え・検索・表示・スタッフ操作を担当します。 |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/python/python-original.svg" alt="Python ロゴ" width="24" height="24"> | Python と `pdfplumber` | 最終版 PDF の表を読み取り、サイト用の JSON 予定データへ変換するスクリプトで使います。 |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/firebase/firebase-original.svg" alt="Firebase ロゴ" width="24" height="24"> | [Firebase](https://firebase.google.com/) | Authentication はスタッフのログイン、Realtime Database は公開予定と進行状態の共有、Hosting はサイトの公開を担当します。Firebase CLI は設定の反映に使います。 |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons/github/github-original.svg" alt="GitHub ロゴ" width="24" height="24"> | [GitHub](https://github.com/WaiYan-1302/HarmoQ-Timetable2026) | コードと説明書を保存し、次の担当者へ引き継ぐ場所です。 |

最初の予定表は表計算ファイルを AI エージェントに渡して JSON にしました。その AI の製品名と、当時使ったエディターの製品名は記録されていません。後から届いた教室・ストリートの公式 PDF は、Python で現在の採用版に変換しました。元の表計算ファイルはこのリポジトリには含まれていません。

ツールの URL（PDF からでも入力できるように記載）：

- Codex：<https://openai.com/codex/>
- VS Code：<https://code.visualstudio.com/>
- Firebase：<https://firebase.google.com/>
- GitHub：<https://github.com/WaiYan-1302/HarmoQ-Timetable2026>

ロゴ画像は Devicon（<https://github.com/devicons/devicon>）のアイコンを説明用に表示しています。各製品のロゴや名称はそれぞれの所有者に属します。

### `.md` ファイルを使ってサイトを作る・直す

`.md` は **Markdown（マークダウン）** という、見出し・箇条書き・リンクを簡単に書ける文章ファイルです。このプロジェクトでは、サイトの目的、画面の決まり、データの形、スタッフの操作方法などを `.md` に残しています。コードが分からなくても、まず文章で「何を作るか」「何を守るか」を読めます。AI エージェントにこれらを読ませると、既存の方針を踏まえた変更を依頼できます。

`.md` を編集しただけでは公開サイトの画面は変わりません。来場者が見る画面は `index.html`、`src/` の JavaScript・CSS、`data/schedule.json` などから作られます。`docs/` と `README.md` は Firebase Hosting の公開対象から除外されています。文章と実際のコードが違う場合は、現在のコードも調べ、必要なら文章を直してください。

| 読むファイル | 何が分かるか・いつ使うか |
| --- | --- |
| [`README.md`](../README.md) | サイト全体、PC での起動方法、公開手順。最初に読む入口です。 |
| [`AGENTS.md`](../AGENTS.md) | AI エージェント向けの作業順と、絶対に守る条件。AI に変更を頼む前に読ませます。 |
| [`00_PROJECT_OVERVIEW.md`](00_PROJECT_OVERVIEW.md) | 誰のためのサイトか、2 日・2 会場という基本方針。 |
| [`01_REPO_AND_CURRENT_STATE.md`](01_REPO_AND_CURRENT_STATE.md) | フォルダーの構成、今できること、まだ足りないこと。 |
| [`02_DESIGN_SYSTEM.md`](02_DESIGN_SYSTEM.md) | 色、文字、スマートフォン表示、読みやすさの方針。見た目を変えるときに読みます。 |
| [`03_PUBLIC_EXPERIENCE.md`](03_PUBLIC_EXPERIENCE.md) | 来場者が見る画面と操作。検索や日付切り替えを変えるときに読みます。 |
| [`04_ADMIN_WORKFLOW.md`](04_ADMIN_WORKFLOW.md) | スタッフのログイン、進行更新、並べ替え、確認手順。 |
| [`05_DATA_CONTRACT.md`](05_DATA_CONTRACT.md) | `schedule.json` の項目と、予定データの守るべき形。予定を更新するときに読みます。 |
| [`06_FIREBASE_SECURITY.md`](06_FIREBASE_SECURITY.md) | ログイン、読み書き権限、公開設定と現在の安全上の限界。 |
| [`07_DELIVERY_AND_TESTING.md`](07_DELIVERY_AND_TESTING.md) | 動作確認の項目と、公開前に確認する条件。 |
| [`08_VISUAL_DESIGN.md`](08_VISUAL_DESIGN.md) | 画面の細かな見た目や配置。デザインを直すときに読みます。 |
| [`09_TECHNICAL_ARCHITECTURE.md`](09_TECHNICAL_ARCHITECTURE.md) | 画面、JSON、Firebase がどうつながるか。技術担当者向けです。 |
| [`10_SITE_BEHAVIOR_REFERENCE.md`](10_SITE_BEHAVIOR_REFERENCE.md) | 現在の来場者画面・スタッフ画面の具体的な動き。変更前後の比較に使います。 |
| [`11_JUNIOR_HANDOVER.md`](11_JUNIOR_HANDOVER.md) | この引き継ぎガイド。初めて担当する人の読み始めに使います。 |

VS Code または別のコードエディターで作業するときは、次の順番が分かりやすいです。

1. [GitHub のプロジェクト](https://github.com/WaiYan-1302/HarmoQ-Timetable2026)を PC にダウンロードまたは複製し、**プロジェクトのフォルダー全体**をエディターで開く。左側のファイル一覧から `.md` やコードを開けます。
2. `README.md` とこのガイドを読み、やりたい変更に関係する表の `.md` を読む。AI エージェントを使う場合は `AGENTS.md` とそこに指定された資料も読ませる。
3. AI エージェントには「どの画面・どのデータをどう変えたいか」を具体的に伝え、該当する `.md` と現在のコードを確認してから、小さく変更するよう依頼する。例：「`AGENTS.md` と関連する `docs/` を読み、来場者向けの日付ボタンの説明文を直してください。現在のコードを確認し、変更後にローカル画面を確認してください」。
4. AI が変えたファイルをエディターの差分表示で確認する。特に日付、時刻、出演者、`LIVE` の意味、公開設定が正しいか、元資料と画面で確かめる。AI の回答だけを確認結果にしない。
5. PC でサイトを起動して確認し、関連する `.md` も実際の動きに合わせて更新する。公開前の詳しい確認は [`07_DELIVERY_AND_TESTING.md`](07_DELIVERY_AND_TESTING.md) を使う。確認済みの変更だけを GitHub に保存し、担当者の手順に沿って公開する。

スタッフのパスワードや秘密鍵は、`.md`、AI への指示、GitHub のいずれにも書かないでください。AI に表計算ファイルから JSON を作らせる場合も、出力を元の予定表と照合してから採用します。

### 後輩が最初にすること

1. [公開サイト](https://harmoq2026kyudaisai.web.app/)をスマートフォンで開き、日付切り替えと検索を試す。
2. このガイドと [README](../README.md)を読む。分からない単語は下の「用語の意味」を参照する。
3. 公式 PDF と公開予定を照らし合わせる担当者、Firebase の管理担当者、当日操作するスタッフを決める。管理者のパスワードは文書や GitHub に書かない。
4. 次回開催に使う場合は、日付や出演者を更新する前に元データのバックアップを取り、担当チームの確認を受ける。古い開催年の予定をそのまま次回用として公開しない。

### 当日の基本的な使い方

- バンドメンバーも一般の来場者もログイン不要です。日付を選び、バンド名やメンバー名で検索して、教室・ストリート両会場の出演予定を確認します。
- スタッフは `#/admin` でログインし、**教室ライブだけ**を操作します。実際に始まったバンドを選び、確認画面の内容を読んでから確定します。
- 遅れが生じた場合、調整するのはこれからの**予想時刻**です。元の予定時刻は消しません。
- 公開順の変更は `#/admin/reorder` の別画面です。来場者の表示が変わるため、日付・会場・変更後の順番を確認します。保存前には予定全体のバックアップを作る仕組みがあります。
- 通信に問題があるときは、操作が反映されたと決めつけず、別の端末でも公開表示と最新状態を確認します。接続切れを明確に知らせる表示は、まだ十分ではありません。

### 用語の意味

| 言葉 | このサイトでの意味 |
| --- | --- |
| 元の予定 | 公式 PDF から確認して登録した時刻。遅延操作でも書き換えません。 |
| 予想時刻 | スタッフが教室ライブの進行を更新した後に計算する表示時刻。 |
| `予定時刻 / Scheduled now` | 時計と予定表が一致するという目印。実際の出演確認ではありません。 |
| `LIVE` | スタッフが教室ライブの現在の出演を手動で確認した状態。 |
| データベース | 複数の端末で共有する予定や進行状態の保存場所。 |
| Hosting | 来場者がブラウザーでサイトを開けるように公開する仕組み。 |

## ここから技術担当者向け

### ファイルの役割

| ファイル | 役割 |
| --- | --- |
| [`index.html`](../index.html) | ページの入口。CSS と JavaScript を読み込みます。 |
| [`src/app.js`](../src/app.js) | 画面表示、検索、言語切り替え、管理画面、メインステージ表示。 |
| [`src/styles.css`](../src/styles.css) | スマートフォン対応を含む見た目と動き。 |
| [`src/timeline.js`](../src/timeline.js) | 教室ライブの予想時刻の並べ直しと予定時刻マーカーの補助処理。 |
| [`src/store.js`](../src/store.js) | Firebase との通信、スタッフ操作、版数確認、バックアップ。 |
| [`data/schedule.json`](../data/schedule.json) | 読み込み済みの元の予定。Firebase に公開データがない場合の表示にも使います。 |
| [`import_official_schedule.py`](../import_official_schedule.py) | 承認済み PDF から JSON を作る Python スクリプト。 |
| [`database.rules.json`](../database.rules.json) | Realtime Database の読み書き権限。 |
| [`firebase.json`](../firebase.json)・[`.firebaserc`](../.firebaserc) | Hosting と Firebase プロジェクトの設定。 |

### データが画面に届くまで

上の図では、付属の予定データが基本になります。Firebase に公開予定が登録されている場合は、その内容を画面表示に使います。進行状態は予定データとは別に保存され、教室ライブでスタッフが確認した内容だけが `LIVE` 表示につながります。

### 予定ファイルを作った方法と JSON を選んだ理由

制作当初は、作成者がタイムテーブルの表計算ファイルを AI エージェントに渡し、各出演を 1 件ずつ表す JSON を作りました。AI による変換結果は、日付・会場・時刻・バンド名・メンバー名を元資料と照らして人が確認する必要があります。元の表計算ファイルと AI への指示文は、このリポジトリには保存されていません。

その後、最終版の教室・ストリート予定が PDF で届きました。現在の [`data/schedule.json`](../data/schedule.json) は、[`import_official_schedule.py`](../import_official_schedule.py) が `src/教室本タイスケ1031.pdf` と `src/ストライ本タイスケ1031.pdf` を読み取って作ったものです。PDF 内で複数行に分かれた出演や連続する緑色の休憩をまとめ、承認済みの表記修正を適用した後、人が確認・承認しました。次回の予定を作る際も、AI や変換スクリプトの出力だけで確定版にせず、必ず元資料と照合してください。

このサイトでは **JSON を予定データの形式として使います**。ブラウザーの JavaScript がそのまま読み込めて、1 件の出演に日付、会場、時刻、メンバー一覧、休憩かどうかをまとめて持たせられるためです。CSV は平らな表なのでメンバー一覧などの扱いに追加の変換が要り、Excel の `.xlsx` はブラウザーで読むための追加処理が要ります。したがって、元資料が表計算ファイルでも、**サイトに渡す最終ファイルは JSON** にします。JSON がどんな用途でも最良という意味ではありません。

予定データは `day`（1 または 2）、`venue`（`classroom` または `street`）、`start`、`end`、`band`、`members`、一意の `id` を持ちます。明示的な休憩には `type: "break"` が付きます。現在の JSON は出演 214 件、休憩 33 件です。時刻は日本時間の `HH:mm` 形式です。詳しくは [データ仕様](05_DATA_CONTRACT.md)を参照してください。

Firebase の主な保存先は `/schedule`（公開予定）、`/runtime/classroom`（教室ライブの状態）、`/scheduleBackups`（並べ替え前の保存データ）、`/admins/<UID>`（操作を許可された人）です。`/runtime/street` は互換性のための記録が残りますが、現在のストリート表示や管理画面のライブ操作には使いません。メインステージの予定は `data/schedule.json` には入らず、`src/app.js` で別に管理されています。

教室ライブの出演開始を確定すると、選ばれた行とそれ以降の教室ライブの表示予想時刻を計算します。前の行の PDF 時刻、元の `start`・`end`、ストリートライブの時刻は変更しません。スタッフ画面は操作前に確認を求め、現在の版数を使って古い更新を拒否します。ただし、判断の多くはブラウザー内のコードで行われるため、これだけで安全な本番用権限管理が完成したわけではありません。

### 自分の PC で見る

Python が使える PC で、プロジェクトの一番上のフォルダーから次を実行します。

```powershell
python -m http.server 8080
```

ブラウザーで `http://localhost:8080/` を開きます。スタッフ画面は `http://localhost:8080/#/admin` です。`index.html` をダブルクリックして開く方法では、データの読み込みが正常に動きません。Firebase の設定がない環境では、スタッフ操作はそのブラウザーだけのデモです。

### 変更と公開の順番

1. まず [README](../README.md)、[管理操作](04_ADMIN_WORKFLOW.md)、[セキュリティ](06_FIREBASE_SECURITY.md)を読み、現在のファイルと公開画面を確認する。
2. 次回の PDF を取り込む場合は、旧データをバックアップし、変換結果の全行について日付・会場・時刻・バンド名・休憩・メンバー名を担当チームと照合する。人による新たな承認が済むまで、取り込んだデータを確定版として扱わない。
3. ローカル表示とスマートフォン表示を確認し、`node --test tests/*.test.mjs` で既存の自動テストを実行する。2 人のスタッフで同時操作と通信障害も確認する。
4. 権限・認証・データ構造・公開設定を変える場合は、移行方法とテストへの影響を先に整理する。Firebase の公開には担当者の管理権限が必要です。コマンドと手順は [README](../README.md#firebase-setup-and-deployment)を参照してください。
5. 公開後に実際のサイトを開き、両日・両会場、検索、教室ライブの確認表示を再点検する。大量の予定を上書きする操作は、バックアップと明示的な確認なしに実行しない。

### 現在の限界と引き継ぎ課題

- このサイトは公開済みの運用プロトタイプです。ブラウザー側の版数確認と現在のデータベースルールは、信頼できるサーバーでの操作内容検証の代わりにはなりません。
- スタッフの権限は細かく分かれていません。進行担当、予定編集担当、管理責任者の分離が必要です。
- 接続切れや古い進行情報を来場者に十分明示する仕組み、2 人同時操作の本番受け入れ試験、通信障害試験、メンバー名の公開許可確認が未完了です。
- 次回開催に使うには、開催日、公式 PDF、メインステージ、会場情報、表示文言、Firebase の管理者と権限を改めて確認する必要があります。

詳しい現在の仕様は [プロジェクト概要](00_PROJECT_OVERVIEW.md)、[公開画面](03_PUBLIC_EXPERIENCE.md)、[技術構成](09_TECHNICAL_ARCHITECTURE.md)、[テストと公開条件](07_DELIVERY_AND_TESTING.md)にまとめています。

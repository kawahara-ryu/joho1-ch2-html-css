/**
 * ハムスター＆ちくわの爆速HTML_CSSスタジオ — 共通テスト実戦演習＆全マシマシ (suite_exam.js)
 */
(function () {
    if (typeof LegoSuite === 'undefined') return;
    const sfx = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : { playClick() {}, playSuccess() {}, playHarisen() {} };
    let bonusScore = 0;

    const suite = LegoSuite.create({
        appId: 'ch2-html-css',
        appTitle: 'ハムスター＆ちくわの爆速HTML/CSSスタジオ',
        unitTitle: 'Webページ構造（HTML・CSS・パス・アクセシビリティ）',
        shortUnit: 'HTML＆CSS',
        chapter: 2,
        charName: 'ハムスター＆ちくわ',
        mascotSrc: './hamster_avatar.jpg',
        mascotQuote: 'HTMLは「文書構造」、CSSは「見た目装飾」！画像には alt 属性、リンクは a href を使うハム！',
        passcode: 'CSSが効かなくてちくわを齧るハム',
        sound: sfx,
        getScore: () => bonusScore,
        addScore: (pts) => { bonusScore += pts; },
        jobLadder: [
            { minScore: 0, title: '時給1,100円 見習いコーダーハム' },
            { minScore: 800, title: 'CSSセレクタ主任' },
            { minScore: 1800, title: 'Webデザイン副店長' },
            { minScore: 3000, title: '名誉コタツフロントエンド長' }
        ],
        epithets: ['構造と装飾を完全分離する職人', '相対パスの迷宮を抜けるハムスター', 'alt属性を絶対忘れない守護神'],
        cramFormulas: [
            { head: '① 構造(HTML) と 装飾(CSS) の分離', body: 'HTML＝見出し・段落・リストなどの「文書構造」 ／ CSS＝色・余白・配置などの「見た目装飾」！' },
            { head: '② 頻出HTMLタグ＆属性（p.62-65）', body: '見出し<h1>〜<h6> / 段落<p> / リンク<a href="..."> / 画像<img src="..." alt="..."> / 文字コード<meta charset="UTF-8">' },
            { head: '③ CSSボックスモデル（外→内）', body: '外側余白 margin → 枠線 border → 内側余白 padding → 中身 content！' },
            { head: '④ 相対パス vs 絶対パス', body: '相対パス＝今いるフォルダ基準（./img/a.png, ../） ／ 絶対パス＝https://〜のフル住所！' }
        ],
        diagnoseMistake: (q, txt) => {
            if (txt.includes('margin') || txt.includes('padding')) {
                return { id: 'box_mix', name: 'margin⇔padding内外逆転症候群', tip: '枠線(border)の外側がmargin、内側がpadding！「パディングは内側のクッション」で覚えよう！' };
            }
            if (txt.includes('HTML') || txt.includes('CSS')) {
                return { id: 'sep_mix', name: 'HTMLとCSSの役割ごっちゃ症候群', tip: 'HTML＝意味と構造（見出し・段落・リンク）、CSS＝デザイン・見た目（色・大きさ・配置）！' };
            }
            return { id: 'web_core', name: 'HTMLタグ属性うっかり症候群', tip: 'リンクは <a href>、画像は <img src alt>、文字コードは <meta charset="UTF-8">！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：HTML文書構造・タグ・リンク＆相対パス',
                badge: 'HTMLコード図・ディレクトリ階層図（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：head と body', body: '<code>&lt;head&gt;</code>＝文字コードやタイトルなどの設定情報 ／ <code>&lt;body&gt;</code>＝画面に表示される本文！' },
                    { head: 'STEP 2：リンク＆画像タグ', body: 'リンク＝<code>&lt;a href="..."&gt;</code>、画像＝<code>&lt;img src="..." alt="..."&gt;</code>（altは代替テキスト）！' },
                    { head: 'STEP 3：相対パス', body: '同じフォルダ＝<code>./</code>、1つ上のフォルダ＝<code>../</code>、子フォルダ内＝<code>img/cat.jpg</code>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        Webページは、文書の意味や構造を記述する <span class="ls-blank-chip" id="ls-chip-0">ア</span> と、色やレイアウトなどの見た目を指定する <span class="ls-blank-chip" id="ls-chip-1">イ</span> を分離して作成するのが基本である。<strong>図1</strong>のソースコードで、ブラウザ画面の本文全体を入れる領域は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 要素である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">💻 図1：WebページのHTMLソースコード ＆ フォルダ階層図</div>
                        <div class="ls-img-figure">
                            <img src="./clear_pixel.jpg" alt="HTMLとCSSスタジオ" class="ls-img-thumb">
                            <div class="ls-code-mock">&lt;html lang="ja"&gt;
&lt;head&gt;&lt;meta charset="UTF-8"&gt;&lt;link rel="stylesheet" href="style.css"&gt;&lt;/head&gt;
&lt;［ウ］&gt;
  &lt;h1&gt;ハムスター工房&lt;/h1&gt;
  &lt;img src="［カ］" ［オ］="ハムスターの写真"&gt;
  &lt;［エ］ href="https://example.com"&gt;公式サイトへ&lt;/［エ］&gt;
&lt;/［ウ］&gt;&lt;/html&gt;</div>
                        </div>
                        <div class="ls-fig-grid2" style="margin-top:6px;">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">フォルダ構成（現在地：index.html）</div>
                                <div class="ls-code-mock">site/
 ├── index.html  ← いまここ！
 ├── style.css
 └── img/
      └── ham.jpg  ← ［カ］で指定!</div>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：主要HTMLタグと役割</div>
                                <table class="ls-table">
                                    <thead><tr><th>タグ・属性</th><th>役割</th></tr></thead>
                                    <tbody>
                                        <tr><td class="hl-blank">&lt;［エ］ href&gt;</td><td>別ページへのハイパーリンク</td></tr>
                                        <tr><td class="hl-blank">［オ］ 属性</td><td>画像非表示・音声読上げ用の代替文</td></tr>
                                        <tr><td>&lt;h1&gt; / &lt;p&gt;</td><td>大見出し / 段落（文章構造）</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1・表1</strong>のとおり、クリックで別ページへ移動するハイパーリンクを作るタグは <span class="ls-blank-chip" id="ls-chip-3">エ</span> であり、目の不自由な人の音声読み上げや画像読込失敗時に表示される代替テキストを指定する属性は <span class="ls-blank-chip" id="ls-chip-4">オ</span> である。また、<code>index.html</code> から <code>img</code> フォルダ内の <code>ham.jpg</code> を相対パスで指定すると <span class="ls-blank-chip" id="ls-chip-5">カ</span> となる。なお、構造と見た目を分離する最大のメリットは <span class="ls-blank-chip" id="ls-chip-6">キ</span> 点にある。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：Webページの文書構造を記述するマークアップ言語', opts: ['HTML', 'CSS', 'HTTP', 'JPEG'], ans: 0, hint: 'HyperText Markup Language の略称4文字！', exp: '見出し・段落・リンクなどの文書構造を記述するのが<strong>HTML</strong>です。' },
                    { label: 'イ', title: '空欄［イ］：色・文字サイズ・配置など見た目を指定する言語', opts: ['CSS', 'HTML', 'DNS', 'SQL'], ans: 0, hint: 'Cascading Style Sheets の略称3文字！', exp: 'デザイン・装飾を担うのが<strong>CSS</strong>です。' },
                    { label: 'ウ', title: '空欄［ウ］：ブラウザ画面に表示される本文全体を入れる要素（図1）', opts: ['body', 'head', 'meta', 'title'], ans: 0, hint: '頭（head）に続く「本体（Body）」のタグ！', exp: '画面に表示する本文コンテンツは <strong>body</strong> 要素内に書きます。' },
                    { label: 'エ', title: '空欄［エ］：ハイパーリンクを作成するHTMLタグ（表1）', opts: ['a', 'p', 'li', 'br'], ans: 0, hint: 'アンカー（Anchor）の頭文字1文字！<code>&lt;〇 href="..."&gt;</code>', exp: 'ハイパーリンクは <strong>a</strong> タグ（href属性）で作成します。' },
                    { label: 'オ', title: '空欄［オ］：音声読上げや画像読込失敗時に使う代替テキスト属性', opts: ['alt', 'src', 'href', 'lang'], ans: 0, hint: 'Alternative text（代替テキスト）の先頭3文字！アクセシビリティの基本！', exp: '画像の説明文を指定する <strong>alt</strong> 属性により視覚障害者等のアクセシビリティが向上します。' },
                    { label: 'カ', title: '空欄［カ］：図1のindex.htmlからimg/ham.jpgを指す相対パス', opts: ['img/ham.jpg', '../ham.jpg', 'ham.jpg', 'style.css/ham.jpg'], ans: 0, hint: 'index.html と同じ階層にある「img」フォルダの中に入っているよ！', exp: '同階層の子フォルダ <code>img</code> 内のファイルなので <strong>img/ham.jpg</strong>（または <code>./img/ham.jpg</code>）です。' },
                    { label: 'キ', title: '空欄［キ］：HTMLとCSSを分離する最大のメリット', opts: ['複数ページのデザインを一括変更しやすい', 'ブラウザなしで画像を自動生成できる', 'URLを短くして通信を暗号化できる', 'alt属性を書かずに画像を表示できる'], ans: 0, hint: '100ページあるサイトの色を全部変えたいとき、共通CSSファイルを1つ直せば済む！', exp: '共通のCSSファイルを書き換えるだけで<strong>複数ページのデザインを一括変更・保守しやすい</strong>のが最大の利点です。' }
                ]
            },
            {
                shortName: '類題2（応用）：CSSボックスモデル・セレクタ＆レスポンシブ',
                badge: 'ボックスモデルSVG・セレクタ比較表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：ボックスモデル', body: '外側から <b>margin(外余白) → border(枠線) → padding(内余白) → content(中身)</b>！' },
                    { head: 'STEP 2：class vs id セレクタ', body: '複数箇所に何度でも使える <code>class</code> はドット <b>.</b>、1ページ1回の <code>id</code> はシャープ <b>#</b>！' },
                    { head: 'STEP 3：レスポンシブデザイン', body: 'PC・タブレット・スマホの画面幅に応じてレイアウトを自動最適化する設計手法！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        CSSでは、すべてのHTML要素を <strong>図1</strong> のような四角い箱（ボックスモデル）として扱う。枠線（<code>border</code>）の<strong>外側</strong>の余白を <span class="ls-blank-chip" id="ls-chip-0">ア</span> 、枠線の<strong>内側</strong>で中身との間に空ける余白を <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">📦 図1：CSSボックスモデル構造図 ＆ 表1：CSSセレクタ指定ルール</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：ボックスモデル（外→内）</div>
                                <div class="ls-svg-dark">
                                    <svg viewBox="0 0 216 116" role="img" aria-label="CSSボックスモデル図">
                                        <rect x="6" y="6" width="204" height="104" rx="7" fill="rgba(250,204,21,0.14)" stroke="#FACC15" stroke-dasharray="4 3"/>
                                        <text x="108" y="19" fill="#FEF08A" font-size="9" font-weight="900" text-anchor="middle">［ア］（枠の外側の余白）</text>
                                        <rect x="24" y="24" width="168" height="72" rx="6" fill="rgba(251,113,133,0.18)" stroke="#FB7185" stroke-width="2.2"/>
                                        <text x="108" y="36" fill="#FECDD3" font-size="8.5" font-weight="900" text-anchor="middle">border（枠線）</text>
                                        <rect x="38" y="40" width="140" height="44" rx="5" fill="rgba(52,211,153,0.18)" stroke="#34D399"/>
                                        <text x="108" y="52" fill="#A7F3D0" font-size="8.5" font-weight="900" text-anchor="middle">［イ］（枠の内側の余白）</text>
                                        <rect x="58" y="56" width="100" height="22" rx="4" fill="#0284C7"/>
                                        <text x="108" y="71" fill="#FFFFFF" font-size="9.5" font-weight="900" text-anchor="middle">content（中身）</text>
                                    </svg>
                                </div>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：CSSセレクタの書き方</div>
                                <table class="ls-table">
                                    <thead><tr><th>HTML側</th><th>CSS書き方</th><th>特徴</th></tr></thead>
                                    <tbody>
                                        <tr><td>&lt;p&gt;</td><td><code>p { ... }</code></td><td>全pタグへ適用</td></tr>
                                        <tr><td><code>class="card"</code></td><td class="hl-blank">［ウ］</td><td>複数回再利用OK</td></tr>
                                        <tr><td><code>id="top"</code></td><td class="hl-blank">［エ］</td><td>1ページ1箇所</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>のとおり、<code>class="card"</code> にスタイルを当てるCSSセレクタは <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 、<code>id="top"</code> に当てるセレクタは <span class="ls-blank-chip" id="ls-chip-3">エ</span> である。また、文字の色を変えるCSSプロパティは <span class="ls-blank-chip" id="ls-chip-4">オ</span> であり、PCやスマホなど異なる画面幅に応じて単一のHTMLの表示レイアウトを自動最適化する手法を <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：枠線(border)の外側の余白（図1）', opts: ['margin', 'padding', 'border', 'content'], ans: 0, hint: 'ノートの外側の余白（マージン）と同じ英語！', exp: '枠線の外側の余白（要素どうしの間隔）を <strong>margin</strong> といいます。' },
                    { label: 'イ', title: '空欄［イ］：枠線(border)の内側の余白（図1）', opts: ['padding', 'margin', 'outline', 'display'], ans: 0, hint: '枠の中に詰めるクッション（パッド）のイメージ！', exp: '枠線の内側（中身との隙間）を <strong>padding</strong> といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：class="card" を指定するCSSセレクタ（表1）', opts: ['.card', '#card', '@card', '*card'], ans: 0, hint: 'classセレクタは先頭に「ドット（ピリオド）」を付けるよ！', exp: 'class属性には先頭にドットを付けた <strong>.card</strong> を使います。' },
                    { label: 'エ', title: '空欄［エ］：id="top" を指定するCSSセレクタ（表1）', opts: ['#top', '.top', '$top', '/top'], ans: 0, hint: 'idセレクタは先頭に「シャープ（#）」を付けるよ！', exp: 'id属性には先頭にシャープを付けた <strong>#top</strong> を使います。' },
                    { label: 'オ', title: '空欄［オ］：文字の色を指定するCSSプロパティ', opts: ['color', 'background-color', 'font-size', 'text-align'], ans: 0, hint: '背景色は background-color、文字色そのものはシンプルな1単語！', exp: '文字色の指定プロパティは <strong>color</strong> です。' },
                    { label: 'カ', title: '空欄［カ］：PC・スマホ等の画面幅に応じて表示を自動最適化する設計', opts: ['レスポンシブデザイン', 'ラスタビットマップ法', 'データベース正規化法', 'パケット交換方式設計'], ans: 0, hint: '画面サイズに柔軟に「応答（Responsive）」して切り替わるWebデザイン！', exp: '画面幅に応じてレイアウトを切り替える設計を<strong>レスポンシブデザイン</strong>といいます。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'html-rp1', tab: '答案1：marginとpadding', student: '🐹 ハムスターのCSS答案',
                intro: 'CSSボックスモデルの余白を逆に覚えているハム！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'CSSのボックスモデルは外側から余白・枠線・内側余白・中身で構成されるハム。', isWrong: false },
                    { text: '枠線(border)の外側の余白が padding で、枠線の内側の余白が margin になるハム！', isWrong: true },
                    { text: 'HTMLで構造を書き、CSSで見た目を分離するとサイト管理が楽になるハム。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 外と内を正しく直してやれ！',
                tsukkomiOpts: ['外側が margin、内側が padding だよ！', '外側が content、内側が border だよ！', 'margin も padding もどちらも枠線の色だよ！'],
                tsukkomiAns: 0,
                diag: { id: 'box_mix', name: 'margin⇔padding内外逆転症候群', tip: '外＝margin、内＝padding！' },
                exp: '枠線の外側が <strong>margin</strong>、枠線の内側が <strong>padding</strong> です！'
            },
            {
                id: 'html-rp2', tab: '答案2：見出しタグの悪用', student: '🍢 ちくわのHTML答案',
                intro: 'HTMLの文書構造とデザインの役割を混同しているハム！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'HTMLの h1〜h6 タグは見出しの階層構造を表すためのタグだハム。', isWrong: false },
                    { text: '本文の文字を大きく目立たせたいだけのときも、見出しでなくても h1 タグで囲むのが正しいハム！', isWrong: true },
                    { text: '文字の大きさや色の調整はCSSの font-size や color で行うハム。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 構造と装飾の分離ルールで論破！',
                tsukkomiOpts: ['見た目だけ大きくしたいときはCSSのfont-sizeを使うんだよ！', '文字を大きくしたいときは br タグを10回並べるんだよ！', '見出しは必ず一番小さい h6 から使い始めるんだよ！'],
                tsukkomiAns: 0,
                diag: { id: 'sep_mix', name: 'HTMLとCSSの役割ごっちゃ症候群', tip: 'HTMLタグは意味（見出し・段落）で選び、文字サイズ調整はCSSで行う！' },
                exp: 'h1は「大見出し」という意味タグ！単なるサイズ変更は <strong>CSS（font-size）</strong> で指定します。'
            },
            {
                id: 'html-rp3', tab: '答案3：classとidの記号', student: '🐹 ハムスター（眠気）の答案',
                intro: 'CSSセレクタの記号を取り違えているハム！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'HTML要素に名前を付けてCSSで装飾するには class や id を使うハム。', isWrong: false },
                    { text: 'class="btn" にCSSを当てるには #btn と書き、id="top" には .top と書くハム！', isWrong: true },
                    { text: '画像タグには音声読み上げ対応のため alt 属性を記述するのが望ましいハム。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ ドットとシャープを正しく訂正！',
                tsukkomiOpts: ['classは「.btn」、idは「#top」と記号が逆だよ！', 'classもidも両方「@」を頭につけるんだよ！', 'CSSではclass属性にスタイルを当てられないよ！'],
                tsukkomiAns: 0,
                diag: { id: 'web_core', name: 'class(.)⇔id(#)あべこべ症候群', tip: 'class＝ドット(.)、id＝シャープ(#)！' },
                exp: '<code>class</code> はドット（<code>.btn</code>）、<code>id</code> はシャープ（<code>#top</code>）です！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: 'HTMLタグ', text: 'ハイパーリンクを作るためのHTMLタグは？', o: ['<a>', '<p>', '<img>', '<meta>'], a: 0 },
                { tag: '属性', text: '画像が表示できない時や音声読上げで使われる代替テキスト属性は？', o: ['alt', 'src', 'href', 'rel'], a: 0 },
                { tag: 'CSS余白', text: 'ボックスモデルで枠線(border)の「外側」の余白は？', o: ['margin', 'padding', 'content', 'width'], a: 0 },
                { tag: 'CSS余白', text: 'ボックスモデルで枠線(border)の「内側」の余白は？', o: ['padding', 'margin', 'outline', 'float'], a: 0 },
                { tag: 'セレクタ', text: 'HTMLの class="box" にCSSを適用するセレクタは？', o: ['.box', '#box', '@box', 'box#'], a: 0 },
                { tag: '設計', text: '画面幅に応じてPC・スマホの表示を自動最適化する手法は？', o: ['レスポンシブデザイン', 'ラスタデザイン', 'アナログデザイン', 'クローズド設計'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 構造と見た目', q: 'Webページで「文書構造」と「見た目装飾」の担当の組合せは？', choices: ['① 構造=CSS / 装飾=HTML', '② 構造=HTML / 装飾=CSS', '③ 両方ともJPEG', '④ 両方ともHTTP'], ans: 1, exp: 'HTML＝意味と構造、CSS＝色・余白・配置の見た目！' },
            { badge: 'LIVE Q2 // alt属性', q: '視覚障害者の音声読上げソフトのためにimgタグに書く属性は？', choices: ['① alt', '② href', '③ color', '④ margin'], ans: 0, exp: 'alt属性（代替テキスト）はWebアクセシビリティの最重要項目！' },
            { badge: 'LIVE Q3 // ボックスモデル', q: '枠線(border)の「内側」にクッションのように空ける余白は？', choices: ['① margin', '② padding', '③ border', '④ radius'], ans: 1, exp: '外＝margin、内＝padding！' },
            { badge: 'LIVE Q4 // セレクタ', q: 'HTMLの class="menu" を指定するCSSセレクタはどれ？', choices: ['① #menu', '② .menu', '③ @menu', '④ /menu'], ans: 1, exp: 'classはドット(.)、idはシャープ(#)！' },
            { badge: 'LIVE Q5 // レスポンシブ', q: 'PC・タブレット・スマホの画面幅に合わせて自動調整する設計は？', choices: ['① レスポンシブデザイン', '② ポートフォリオ設計', '③ ベクタライズ設計', '④ フラットファイル法'], ans: 0, exp: '画面サイズに応じて応答する「レスポンシブデザイン」！' }
        ]
    });

    window.appExamSuite = suite;
    window.addEventListener('DOMContentLoaded', () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
    });
})();

/**
 * （2章体験型）ハムスター＆ちくわの爆速HTML/CSSスタジオ — WEBDEV-V10 超・全マシマシ本体ロジック (main.js)
 */
(function () {
    'use strict';

    const DATA = window.WEBDEV_DATA;
    const STORAGE_KEY = 'ch2_hamster_html_css_v2';

    const sound = new window.LegoSoundEngine({
        bgmTitleSrc: './bgm_title.mp3',
        bgmMainSrc: './bgm_main.mp3',
        titleVol: 0.28,
        mainVol: 0.25
    });

    function loadSave() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const p = JSON.parse(raw);
                return {
                    stars: p.stars || {},
                    bestExamSec: p.bestExamSec || null,
                    blitzBest: p.blitzBest || 0,
                    ngFound: Array.isArray(p.ngFound) ? p.ngFound : [],
                    chikuwa: typeof p.chikuwa === 'number' ? p.chikuwa : 3,
                    tipsSeen: Array.isArray(p.tipsSeen) ? p.tipsSeen : []
                };
            }
        } catch (e) {}
        return { stars: {}, bestExamSec: null, blitzBest: 0, ngFound: [], chikuwa: 3, tipsSeen: [] };
    }
    const save = loadSave();
    function persistSave() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (e) {}
        refreshTitleStats();
    }

    let activeScene = 'title';
    const completedStages = new Set();
    let liveHeart = 100;
    let liveCombo = 0;

    const sessionStats = {
        mistakesByStage: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        didPathBuilder: false,
        didCss4: false,
        didTypedCss: false,
        testedRespToggle: false,
        testedHamToggle: false,
        didDebug4: false,
        usedMaker: false,
        lastExamSec: 0
    };

    function shuffled(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // ==================== 端末LED・進化メーター・ちくわおやつ ====================
    function setDeviceStatus(label, isErr = false, rainbow = false) {
        const led = document.getElementById('device-led');
        const badge = document.getElementById('device-stage-badge');
        if (led) {
            led.classList.toggle('error', isErr);
            led.classList.toggle('rainbow', rainbow);
        }
        if (badge) badge.textContent = label;
    }

    function updateHeart(delta, comboReset = false) {
        liveHeart = Math.max(20, Math.min(999, liveHeart + delta));
        if (comboReset) liveCombo = 0;
        else if (delta > 0) {
            liveCombo++;
            save.chikuwa = Math.min(99, save.chikuwa + 1);
            persistSave();
        }
        const hEl = document.getElementById('live-heart-val');
        const cEl = document.getElementById('title-combo');
        if (hEl) hEl.textContent = String(liveHeart);
        if (cEl) cEl.textContent = String(liveCombo);
    }

    function refreshTitleStats() {
        const starCount = Object.keys(save.stars).filter((k) => save.stars[k]).length;
        const nDone = completedStages.size;
        const pct = Math.round((nDone / 5) * 100);
        const stEl = document.getElementById('stat-stars');
        const btEl = document.getElementById('stat-best-time');
        const blEl = document.getElementById('stat-blitz-best');
        const ngEl = document.getElementById('stat-ng-count');
        const hdrNg = document.getElementById('hdr-ng-cnt');
        const lcdProg = document.getElementById('lcd-prog-pct');
        const lcdBug = document.getElementById('lcd-bug-cnt');
        const chikEl = document.getElementById('chikuwa-cnt');
        const tipEl = document.getElementById('tip-cnt');
        const evoLbl = document.getElementById('evo-stage-label');
        const evoHint = document.getElementById('evo-next-hint');
        const evoFill = document.getElementById('evo-bar-fill');

        if (stEl) stEl.textContent = `${starCount} / 5`;
        if (btEl) btEl.textContent = save.bestExamSec ? `${save.bestExamSec.toFixed(1)}秒` : '--';
        if (blEl) blEl.textContent = `${save.blitzBest} pts`;
        if (ngEl) ngEl.textContent = `${save.ngFound.length} / 4`;
        if (hdrNg) hdrNg.textContent = `${save.ngFound.length}/4`;
        if (lcdProg) lcdProg.textContent = `${pct}%`;
        if (lcdBug) lcdBug.textContent = `${save.ngFound.length}/4個`;
        if (chikEl) chikEl.textContent = String(save.chikuwa);
        if (tipEl) tipEl.textContent = `${save.tipsSeen.length}/10`;

        let stageTxt = '🥚 進化段階：[F] HTMLタマゴ';
        let hintTxt = 'あと1LABで進化！';
        let fillPct = 10;
        if (nDone >= 5) {
            stageTxt = '👑 進化段階：[S] 王冠フルスタックハム';
            hintTxt = '✨ EVOLUTION COMPLETE!';
            fillPct = 100;
        } else if (nDone >= 3) {
            stageTxt = '🕶️ 進化段階：[A] CSSマスターハム';
            hintTxt = `あと${5 - nDone}LABで最終進化！`;
            fillPct = 76;
        } else if (nDone >= 1) {
            stageTxt = '🐹 進化段階：[C] 見習いコーダーハム';
            hintTxt = `あと${3 - nDone}LABで進化！`;
            fillPct = 42;
        }
        if (evoLbl) evoLbl.textContent = stageTxt;
        if (evoHint) evoHint.textContent = hintTxt;
        if (evoFill) evoFill.style.width = `${fillPct}%`;

        for (let i = 1; i <= 5; i++) {
            const rm = document.getElementById(`rm-star-${i}`);
            if (rm) rm.textContent = save.stars[i] ? '★' : '';
        }
    }

    const btnFeed = document.getElementById('btn-feed-chikuwa');
    if (btnFeed) {
        btnFeed.addEventListener('click', () => {
            const dlg = document.getElementById('title-retro-dialog');
            const sprite = document.querySelector('.lcd-pet-sprite');
            if (save.chikuwa <= 0) {
                sound.playHarisen();
                if (dlg) dlg.textContent = '「ちくわが0本だハム！LABの問題に正解するとちくわが増えるハム！」';
                return;
            }
            save.chikuwa--;
            let tipIdx = DATA.chikuwaTips.findIndex((_, i) => !save.tipsSeen.includes(i));
            if (tipIdx === -1) tipIdx = Math.floor(Math.random() * DATA.chikuwaTips.length);
            else save.tipsSeen.push(tipIdx);
            persistSave();
            sound.playArpeggio([523, 659, 784]);
            if (sprite) {
                sprite.classList.remove('happy-hop');
                void sprite.offsetWidth;
                sprite.classList.add('happy-hop');
            }
            if (dlg) dlg.textContent = `🍢 もぐもぐ…「${DATA.chikuwaTips[tipIdx]}」`;
        });
    }

    function unlockNgDisaster(ngId, showModal = true) {
        const ng = DATA.ngGallery[ngId];
        if (!ng) return;
        sound.playAlert();
        setDeviceStatus('[ERR] 🐛 バグ発生中！', true, false);
        updateHeart(-5, true);
        if (!save.ngFound.includes(ngId)) {
            save.ngFound.push(ngId);
            persistSave();
        }
        if (!showModal) return;

        const modal = document.getElementById('modal-disaster');
        const badge = document.getElementById('dis-badge');
        const title = document.getElementById('dis-title');
        const pTitle = document.getElementById('dis-preview-title');
        const pBody = document.getElementById('dis-preview-body');
        const lesson = document.getElementById('dis-lesson');
        const unlock = document.getElementById('dis-ng-unlock');
        if (badge) badge.textContent = ng.badge;
        if (title) title.textContent = ng.title;
        if (pTitle) pTitle.textContent = ng.previewTitle;
        if (pBody) pBody.innerHTML = ng.previewHtml;
        if (lesson) lesson.textContent = ng.lesson;
        if (unlock) unlock.textContent = `🐛 バグ図鑑に記録！（現在 ${save.ngFound.length} / 4 制覇）`;
        if (modal) modal.classList.remove('hidden');
    }

    // ==================== 画面切替 ====================
    const screens = {
        title: document.getElementById('screen-title'),
        1: document.getElementById('screen-stage1'),
        2: document.getElementById('screen-stage2'),
        3: document.getElementById('screen-stage3'),
        4: document.getElementById('screen-stage4'),
        5: document.getElementById('screen-stage5'),
        blitz: document.getElementById('screen-blitz'),
        maker: document.getElementById('screen-maker'),
        result: document.getElementById('screen-result')
    };
    const stageNav = document.getElementById('stage-nav');

    function showScreen(key) {
        stopBlitzTimer();
        stopExamTimer();
        Object.values(screens).forEach((s) => { if (s) s.classList.remove('active'); });
        if (screens[key]) screens[key].classList.add('active');

        if (key === 'title') {
            activeScene = 'title';
            if (stageNav) stageNav.classList.add('hidden');
            setDeviceStatus(completedStages.size >= 5 ? '[S] 👑 王冠フルスタックハム' : '[DEV] 🐹 コーディング待機', false, completedStages.size >= 5);
            sound.playBgm('title');
            refreshTitleStats();
        } else {
            activeScene = 'main';
            if (stageNav) stageNav.classList.remove('hidden');
            sound.playBgm('main');
        }
        document.querySelectorAll('.pet-tab').forEach((btn) => {
            const st = btn.dataset.stage;
            btn.classList.toggle('active', String(key) === st);
            btn.classList.toggle('done', completedStages.has(Number(st)));
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function goToStage(key) {
        showScreen(key);
        if (key === 1) initStage1Sort();
        else if (key === 2) initStage2Css(0);
        else if (key === 3) initStage3Resp(0);
        else if (key === 4) initStage4Debug(0);
        else if (key === 5) initStage5(null);
        else if (key === 'blitz') initBlitz('all');
        else if (key === 'maker') initMakerStudio();
    }

    const btnAudio = document.getElementById('btn-audio');
    if (btnAudio) btnAudio.addEventListener('click', () => sound.toggleMute(btnAudio, activeScene));
    const btnHome = document.getElementById('btn-home');
    if (btnHome) btnHome.addEventListener('click', () => { sound.playClick(); showScreen('title'); });

    document.querySelectorAll('.pet-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
            sound.playClick();
            const s = btn.dataset.stage;
            goToStage(s === 'blitz' || s === 'maker' ? s : Number(s));
        });
    });
    document.querySelectorAll('.rm-chip[data-jump]').forEach((btn) => {
        btn.addEventListener('click', () => { sound.playClick(); goToStage(Number(btn.dataset.jump)); });
    });

    const btnStartAll = document.getElementById('btn-start-all');
    if (btnStartAll) btnStartAll.addEventListener('click', () => { sound.playClick(); goToStage(1); });
    const btnJumpExam = document.getElementById('btn-jump-exam');
    if (btnJumpExam) btnJumpExam.addEventListener('click', () => { sound.playClick(); goToStage(5); });
    const btnStartBlitz = document.getElementById('btn-start-blitz');
    if (btnStartBlitz) btnStartBlitz.addEventListener('click', () => { sound.playClick(); goToStage('blitz'); });
    const btnStartMaker = document.getElementById('btn-start-maker');
    if (btnStartMaker) btnStartMaker.addEventListener('click', () => { sound.playClick(); goToStage('maker'); });

    // ==================== STAGE 1: HTML構造仕分け(R1) ＆ 相対パス＋実遷移ミニブラウザ(R2) ====================
    let s1SelectedId = null;
    let s1Placed = new Set();

    function updateS1Steps() {
        const st1 = document.getElementById('s1-step1');
        const st2 = document.getElementById('s1-step2');
        if (st1) st1.classList.toggle('active', !s1SelectedId);
        if (st2) st2.classList.toggle('active', Boolean(s1SelectedId));
        document.querySelectorAll('#s1-racks .rack-box').forEach((r) => {
            r.classList.toggle('ready-drop', Boolean(s1SelectedId));
        });
    }

    function initStage1Sort() {
        sessionStats.mistakesByStage[1] = 0;
        s1SelectedId = null;
        s1Placed = new Set();
        setDeviceStatus('[LAB1] 🏷️ HTML構造仕分け', false);

        const sortWrap = document.getElementById('s1-sort-wrap');
        const pathWrap = document.getElementById('s1-path-wrap');
        const titleEl = document.getElementById('s1-title');
        const progEl = document.getElementById('s1-progress');
        const nextBtn = document.getElementById('btn-s1-next');
        const dlg = document.getElementById('s1-dialog');
        if (sortWrap) sortWrap.classList.remove('hidden');
        if (pathWrap) pathWrap.classList.add('hidden');
        if (nextBtn) nextBtn.classList.add('hidden');
        if (titleEl) titleEl.textContent = 'ROUND 1 / 2：<head> vs <body> vs 単独タグ仕分け（p.62〜63）';
        if (progEl) progEl.textContent = `0 / ${DATA.stage1Cards.length} 仕分け済み`;
        if (dlg) dlg.textContent = '「<head>はメタデータ、<body>は画面に出る本文、<br>や<img>は単独タグだハム！」';

        const racksEl = document.getElementById('s1-racks');
        if (racksEl) {
            racksEl.innerHTML = '';
            DATA.stage1Racks.forEach((rack) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'rack-box';
                btn.dataset.rack = rack.id;
                btn.innerHTML = `
                    <div class="rack-head"><span>${rack.icon}</span><span>${rack.name}</span></div>
                    <div class="rack-sub">${rack.sub}</div>
                    <div class="rack-placed" id="s1-placed-${rack.id}"></div>
                `;
                btn.addEventListener('click', () => handleS1RackClick(rack.id, btn));
                racksEl.appendChild(btn);
            });
        }

        const trayEl = document.getElementById('s1-tray');
        if (trayEl) {
            trayEl.innerHTML = '';
            shuffled(DATA.stage1Cards).forEach((card) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'drag-card';
                btn.dataset.cardId = card.id;
                btn.textContent = `${card.icon} ${card.label}`;
                btn.addEventListener('click', () => {
                    if (s1Placed.has(card.id)) return;
                    sound.playClick();
                    s1SelectedId = (s1SelectedId === card.id) ? null : card.id;
                    document.querySelectorAll('#s1-tray .drag-card').forEach((el) => {
                        el.classList.toggle('selected', el.dataset.cardId === s1SelectedId);
                    });
                    updateS1Steps();
                });
                trayEl.appendChild(btn);
            });
        }
        updateS1Steps();
    }

    function handleS1RackClick(rackId, rackEl) {
        const dlg = document.getElementById('s1-dialog');
        if (!s1SelectedId) {
            if (dlg) dlg.textContent = '「先に下のHTMLタグカードを1枚タップして選ぶハム！」';
            return;
        }
        const card = DATA.stage1Cards.find((c) => c.id === s1SelectedId);
        if (!card) return;

        if (card.target === rackId) {
            sound.playLightOn();
            updateHeart(+5, false);
            setDeviceStatus('[LAB1] 🏷️ マークアップOK！', false);
            s1Placed.add(card.id);
            const cBtn = document.querySelector(`#s1-tray .drag-card[data-card-id="${card.id}"]`);
            if (cBtn) { cBtn.classList.remove('selected'); cBtn.disabled = true; }
            const wrap = document.getElementById(`s1-placed-${rackId}`);
            if (wrap) {
                const chip = document.createElement('div');
                chip.className = 'placed-chip';
                chip.textContent = `✓ ${card.label}`;
                wrap.appendChild(chip);
            }
            s1SelectedId = null;
            const progEl = document.getElementById('s1-progress');
            if (progEl) progEl.textContent = `${s1Placed.size} / ${DATA.stage1Cards.length} 仕分け済み`;
            updateS1Steps();

            if (s1Placed.size === DATA.stage1Cards.length) {
                sound.playSuccess();
                if (dlg) dlg.textContent = '「ROUND 1 パーフェクトハム！次はフォルダ構成＆相対パス（./img/）＋実遷移ミニブラウザへ！」';
                const nextBtn = document.getElementById('btn-s1-next');
                if (nextBtn) {
                    nextBtn.textContent = 'ROUND 2：相対パス＆ミニブラウザ遷移へ ▶';
                    nextBtn.classList.remove('hidden');
                    nextBtn.onclick = () => { sound.playClick(); initStage1Path(0); };
                }
            } else {
                if (dlg) dlg.textContent = `「ナイスマークアップハム！残り ${DATA.stage1Cards.length - s1Placed.size} 枚だハム！」`;
            }
        } else {
            sound.playHarisen();
            sessionStats.mistakesByStage[1]++;
            updateHeart(-3, true);
            setDeviceStatus('[ERR] 🏷️ タグ配置ミス！', true);
            rackEl.classList.remove('shake');
            void rackEl.offsetWidth;
            rackEl.classList.add('shake');
            if (dlg) dlg.textContent = `「${card.wrongTip}」`;
        }
    }

    function renderMiniNavBrowser(lcdScr, pageName) {
        if (!lcdScr) return;
        if (pageName === 'index.html') {
            lcdScr.innerHTML = `
                <div class="mini-url-bar" id="mini-url-bar">🌐 https://ham.site/index.html</div>
                <div class="path-lcd-status">🏠 トップページ（index.html）</div>
                <button type="button" class="mini-link-btn" id="btn-mini-go-info1">🔗 ./info1.html（ちくわ公園へ遷移！）</button>
            `;
            const goBtn = lcdScr.querySelector('#btn-mini-go-info1');
            if (goBtn) goBtn.onclick = () => { sound.playLightOn(); renderMiniNavBrowser(lcdScr, 'info1.html'); };
        } else {
            lcdScr.innerHTML = `
                <div class="mini-url-bar" id="mini-url-bar">🌐 https://ham.site/info1.html</div>
                <div class="path-lcd-status">🏞️ ちくわ公園ページ（info1.html）へハイパーリンク遷移成功！</div>
                <button type="button" class="mini-link-btn" id="btn-mini-back-index">⬅️ ./index.html（トップへ戻る）</button>
            `;
            const bkBtn = lcdScr.querySelector('#btn-mini-back-index');
            if (bkBtn) bkBtn.onclick = () => { sound.playClick(); renderMiniNavBrowser(lcdScr, 'index.html'); };
        }
    }

    function initStage1Path(mIdx) {
        const sortWrap = document.getElementById('s1-sort-wrap');
        const pathWrap = document.getElementById('s1-path-wrap');
        const titleEl = document.getElementById('s1-title');
        const progEl = document.getElementById('s1-progress');
        const nextBtn = document.getElementById('btn-s1-next');
        const codePrev = document.getElementById('path-code-preview');
        const lcdScr = document.getElementById('path-lcd-screen');
        const promptEl = document.getElementById('path-prompt');
        const optsEl = document.getElementById('path-opts');
        const dlg = document.getElementById('s1-dialog');

        setDeviceStatus('[LAB1] 📁 相対パス指定中', false);
        if (sortWrap) sortWrap.classList.add('hidden');
        if (pathWrap) pathWrap.classList.remove('hidden');
        if (nextBtn) nextBtn.classList.add('hidden');

        const m = DATA.pathMissions[mIdx];
        if (titleEl) titleEl.textContent = 'ROUND 2 / 2：サイトマップ＆相対パスビルダー（p.64〜65）';
        if (progEl) progEl.textContent = `パス ${mIdx + 1} / ${DATA.pathMissions.length}`;
        if (codePrev) codePrev.textContent = m.codeTpl;
        if (promptEl) promptEl.textContent = `📁 ${m.prompt}`;
        if (lcdScr) lcdScr.innerHTML = '<div class="path-lcd-status">📟 相対パスを選んで読み込みテスト！</div>';
        if (dlg) dlg.textContent = '「./ はHTMLファイルと同じ階層の意味だハム！絶対パスを踏むと404になるから気をつけるハム！」';

        let solved = false;
        if (optsEl) {
            optsEl.innerHTML = '';
            shuffled(m.choices).forEach((ch) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'fix-opt-btn';
                btn.dataset.ok = ch.ok ? '1' : '0';
                btn.dataset.ng = ch.ngId || '';
                btn.textContent = ch.text;
                btn.addEventListener('click', () => {
                    if (solved) return;
                    if (codePrev) codePrev.textContent = m.codeTpl.replace('___', ch.text);
                    if (ch.ok) {
                        solved = true;
                        sound.playSuccess();
                        updateHeart(+8, false);
                        setDeviceStatus('[LAB1] ✅ パス読み込み成功！', false);
                        btn.classList.add('correct');
                        optsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
                        if (dlg) dlg.textContent = `「${ch.tip}」`;
                        if (lcdScr) {
                            if (mIdx === 0) {
                                lcdScr.innerHTML = '<img src="./hamster_avatar.jpg" alt="読み込み成功ハムスター" class="path-lcd-img"><div class="path-lcd-status">✅ 200 OK！ ./img/hamster.jpg 表示成功！</div>';
                            } else if (mIdx === 1) {
                                lcdScr.innerHTML = '<div style="padding:10px 14px;border-radius:10px;background:#1E293B;color:#FACC15;font-weight:900;">✨ ./css/style.css 適用完了！</div><div class="path-lcd-status">✅ スタイルシート読み込み成功！</div>';
                            } else {
                                renderMiniNavBrowser(lcdScr, 'index.html');
                                if (dlg) dlg.textContent = '「右のLCDの『🔗 ./info1.html』ボタンを押して実際にページ遷移も試してみてハム！」';
                            }
                        }
                        if (nextBtn) {
                            const isLast = mIdx === DATA.pathMissions.length - 1;
                            nextBtn.textContent = isLast ? 'STAGE 2：章末CSSビルダー＆手打ち記述へ ▶' : `次の相対パス（${mIdx + 2}/3）へ ▶`;
                            nextBtn.classList.remove('hidden');
                            nextBtn.onclick = () => {
                                sound.playClick();
                                if (isLast) {
                                    sessionStats.didPathBuilder = true;
                                    completedStages.add(1);
                                    if (sessionStats.mistakesByStage[1] === 0) { save.stars[1] = true; persistSave(); }
                                    goToStage(2);
                                } else {
                                    initStage1Path(mIdx + 1);
                                }
                            };
                        }
                    } else {
                        sessionStats.mistakesByStage[1]++;
                        btn.classList.add('wrong');
                        if (lcdScr) lcdScr.innerHTML = '<div class="path-lcd-status" style="color:#BE123C;">💀 404 Not Found — ファイルが見つかりません！</div>';
                        if (ch.ngId) unlockNgDisaster(ch.ngId);
                        else { sound.playHarisen(); updateHeart(-4, true); }
                        if (dlg) dlg.textContent = `「${ch.tip}」`;
                    }
                });
                optsEl.appendChild(btn);
            });
        }
    }

    // ==================== STAGE 2: ブロック⇔ガチ手打ち記述 CSS ＋ marginオレンジ可視化＆float実験 ====================
    let cssIdx = 0;
    let cssMode = 'block'; // 'block' | 'type'
    let cssSel = null;
    let cssProp = null;
    let cssVal = null;

    function resetLcdBrowserStyles() {
        const h3 = document.getElementById('lcd-demo-h3');
        const viz = document.getElementById('lcd-margin-viz');
        const slM = document.getElementById('sl-margin');
        const valM = document.getElementById('val-margin');
        const p = document.getElementById('lcd-demo-p');
        if (h3) { h3.style.color = '#0F172A'; h3.style.backgroundColor = 'transparent'; }
        if (viz) { viz.style.padding = '0px'; }
        if (slM) slM.value = '0';
        if (valM) valM.textContent = '0px';
        if (p) { p.style.color = '#1E293B'; p.style.backgroundColor = 'transparent'; }
    }

    function applyPreviewTriple(sel, prop, val) {
        resetLcdBrowserStyles();
        if (!sel || !prop || !val || sel === 'H3') return;
        const p = document.getElementById('lcd-demo-p');
        const h3 = document.getElementById('lcd-demo-h3');
        const viz = document.getElementById('lcd-margin-viz');
        const slM = document.getElementById('sl-margin');
        const valM = document.getElementById('val-margin');
        if (sel === 'img' && prop === 'margin') {
            if (viz) viz.style.padding = val;
            const px = parseInt(val, 10);
            if (!isNaN(px) && slM && valM) { slM.value = String(Math.min(28, Math.max(0, px))); valM.textContent = `${px}px`; }
            return;
        }
        const el = sel === 'p' ? p : (sel === 'h3' ? h3 : null);
        if (!el) return;
        if (prop === 'color') el.style.color = val;
        else if (prop === 'background-color') {
            el.style.backgroundColor = val;
            if (val === 'gray') el.style.color = '#FFFFFF';
        }
    }

    function previewLiveCss() {
        const codeEl = document.getElementById('css-live-code');
        if (cssMode === 'block') {
            if (codeEl) codeEl.textContent = `${cssSel || '?'} { ${cssProp || '?'}: ${cssVal || '?'}; }`;
            applyPreviewTriple(cssSel, cssProp, cssVal);
        } else {
            const inp = document.getElementById('css-type-input');
            const raw = inp ? inp.value.trim() : '';
            if (codeEl) codeEl.textContent = raw || '/* ここに手打ちCSSが表示されます */';
            const parsed = parseTypedCss(raw);
            if (parsed.ok) applyPreviewTriple(parsed.sel, parsed.prop, parsed.val);
        }
    }

    function parseTypedCss(raw) {
        if (!raw) return { ok: false, err: 'まだ何も入力されていないハム！例: p { color: blue; }' };
        if (!raw.includes('{') || !raw.includes('}')) return { ok: false, err: '波かっこ「{ }」が足りないハム！ セレクタ { プロパティ: 値; }' };
        const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*\{\s*([^}]+)\s*\}\s*$/);
        if (!m) return { ok: false, err: '書式を確認するハム！ セレクタ { プロパティ: 値; }' };
        const sel = m[1];
        const inner = m[2].trim();
        if (!inner.includes(':')) return { ok: false, err: 'プロパティと値の間にコロン「:」が必要だハム！' };
        if (!inner.endsWith(';')) return { ok: false, err: '宣言の末尾にセミコロン「;」を忘れているハム！' };
        const parts = inner.replace(/;+$/, '').split(':');
        if (parts.length !== 2) return { ok: false, err: 'プロパティ: 値; の形で1つ指定するハム！' };
        return { ok: true, sel, prop: parts[0].trim().toLowerCase(), val: parts[1].trim().toLowerCase() };
    }

    // marginスライダー ＆ float:left トグルのイベント登録
    const slMargin = document.getElementById('sl-margin');
    if (slMargin) {
        slMargin.addEventListener('input', () => {
            const px = slMargin.value;
            const viz = document.getElementById('lcd-margin-viz');
            const valM = document.getElementById('val-margin');
            if (viz) viz.style.padding = `${px}px`;
            if (valM) valM.textContent = `${px}px`;
        });
    }
    const btnFloatTgl = document.getElementById('btn-float-toggle');
    if (btnFloatTgl) {
        btnFloatTgl.addEventListener('click', () => {
            sound.playClick();
            const viz = document.getElementById('lcd-margin-viz');
            if (!viz) return;
            const on = viz.classList.toggle('float-on');
            btnFloatTgl.classList.toggle('active', on);
            btnFloatTgl.textContent = on ? '🔁 float: left; ON' : '🔁 float: left; OFF（縦積み）';
        });
    }

    function setCssMode(mode) {
        cssMode = mode;
        const bBtn = document.getElementById('btn-css-mode-block');
        const tBtn = document.getElementById('btn-css-mode-type');
        const bWrap = document.getElementById('css-block-wrap');
        const tWrap = document.getElementById('css-type-wrap');
        if (bBtn) bBtn.classList.toggle('active', mode === 'block');
        if (tBtn) tBtn.classList.toggle('active', mode === 'type');
        if (bWrap) bWrap.classList.toggle('hidden', mode !== 'block');
        if (tWrap) tWrap.classList.toggle('hidden', mode !== 'type');
        previewLiveCss();
    }

    const btnModeBlock = document.getElementById('btn-css-mode-block');
    const btnModeType = document.getElementById('btn-css-mode-type');
    const cssTypeInput = document.getElementById('css-type-input');
    if (btnModeBlock) btnModeBlock.addEventListener('click', () => { sound.playClick(); setCssMode('block'); });
    if (btnModeType) btnModeType.addEventListener('click', () => { sound.playClick(); setCssMode('type'); });
    if (cssTypeInput) cssTypeInput.addEventListener('input', () => previewLiveCss());

    function initStage2Css(idx) {
        if (idx === 0) sessionStats.mistakesByStage[2] = 0;
        cssIdx = idx;
        cssSel = null;
        cssProp = null;
        cssVal = null;
        setDeviceStatus('[LAB2] 🎨 CSSライブ編集', false);
        resetLcdBrowserStyles();
        if (cssTypeInput) cssTypeInput.value = '';

        const m = DATA.cssMissions[idx];
        const titleEl = document.getElementById('s2-title');
        const progEl = document.getElementById('s2-progress');
        const nextBtn = document.getElementById('btn-s2-next');
        const applyBtn = document.getElementById('btn-css-apply');
        const dlg = document.getElementById('s2-dialog');
        if (titleEl) titleEl.textContent = m.title;
        if (progEl) progEl.textContent = `CSS ${idx + 1} / ${DATA.cssMissions.length}`;
        if (nextBtn) nextBtn.classList.add('hidden');
        if (dlg) dlg.textContent = '「ブロック選択でも『⌨️ ガチ手打ち記述』でも挑戦OKハム！右のmarginスライダーやfloat切替も触ってみてハム！」';

        document.querySelectorAll('#css-sel-row .code-pick-btn').forEach((b) => {
            b.classList.remove('selected');
            b.onclick = () => {
                sound.playClick();
                cssSel = b.dataset.sel;
                document.querySelectorAll('#css-sel-row .code-pick-btn').forEach((x) => x.classList.toggle('selected', x === b));
                previewLiveCss();
            };
        });
        document.querySelectorAll('#css-prop-row .code-pick-btn').forEach((b) => {
            b.classList.remove('selected');
            b.onclick = () => {
                sound.playClick();
                cssProp = b.dataset.prop;
                document.querySelectorAll('#css-prop-row .code-pick-btn').forEach((x) => x.classList.toggle('selected', x === b));
                previewLiveCss();
            };
        });
        document.querySelectorAll('#css-val-row .code-pick-btn').forEach((b) => {
            b.classList.remove('selected');
            b.onclick = () => {
                sound.playClick();
                cssVal = b.dataset.val;
                document.querySelectorAll('#css-val-row .code-pick-btn').forEach((x) => x.classList.toggle('selected', x === b));
                previewLiveCss();
            };
        });
        previewLiveCss();

        const ngBtn = document.getElementById('btn-ng-no-link');
        if (ngBtn) {
            ngBtn.onclick = () => {
                resetLcdBrowserStyles();
                unlockNgDisaster('missing_css_link');
            };
        }

        if (applyBtn) {
            applyBtn.disabled = false;
            applyBtn.onclick = () => {
                let s = cssSel, pr = cssProp, v = cssVal;
                if (cssMode === 'type') {
                    const parsed = parseTypedCss(cssTypeInput ? cssTypeInput.value : '');
                    if (!parsed.ok) {
                        sound.playHarisen();
                        if (dlg) dlg.textContent = `「${parsed.err}」`;
                        return;
                    }
                    s = parsed.sel; pr = parsed.prop; v = parsed.val;
                } else if (!s || !pr || !v) {
                    if (dlg) dlg.textContent = '「①セレクタ・②プロパティ・③値の3つすべて選んでから実行するハム！」';
                    return;
                }

                if (s === m.needSel && pr === m.needProp && v === m.needVal) {
                    sound.playSuccess();
                    if (cssMode === 'type') { sessionStats.didTypedCss = true; updateHeart(+20, false); }
                    else updateHeart(+10, false);
                    setDeviceStatus('[LAB2] ✅ CSS適用成功！', false);
                    applyBtn.disabled = true;
                    if (dlg) dlg.textContent = cssMode === 'type' ? `「✨ ガチ手打ち記述で一発正解！！${m.okMsg}」` : `「${m.okMsg}」`;
                    if (nextBtn) {
                        const isLast = cssIdx === DATA.cssMissions.length - 1;
                        nextBtn.textContent = isLast ? 'STAGE 3：無段階レスポンシブLCD実験へ ▶' : `次の章末CSS問題（${cssIdx + 2}/4）へ ▶`;
                        nextBtn.classList.remove('hidden');
                        nextBtn.onclick = () => {
                            sound.playClick();
                            if (isLast) {
                                sessionStats.didCss4 = true;
                                completedStages.add(2);
                                if (sessionStats.mistakesByStage[2] === 0) { save.stars[2] = true; persistSave(); }
                                goToStage(3);
                            } else {
                                initStage2Css(cssIdx + 1);
                            }
                        };
                    }
                } else {
                    sound.playHarisen();
                    sessionStats.mistakesByStage[2]++;
                    updateHeart(-4, true);
                    setDeviceStatus('[ERR] 🎨 CSS指定ミスマッチ', true);
                    if (s.toLowerCase() === m.needSel && s !== m.needSel) {
                        if (dlg) dlg.textContent = `「あっ！CSSのセレクタは大文字小文字を区別するハム！小文字の ${m.needSel} に直すハム！（p.63注記）」`;
                    } else {
                        if (dlg) dlg.textContent = '「惜しいハム！問題文の『適用先タグ・項目（color / margin / background-color）・値』を見直すハム！」';
                    }
                }
            };
        }
    }

    // ==================== STAGE 3: 無段階レスポンシブ幅スライダー＆@media発火＋ハンバーガー比較 ====================
    let respWidth = 720;
    let respCssOn = false;
    let navMode = 'ham';
    let s3QIdx = 0;

    function syncRespLcd() {
        const isNarrow = respWidth <= 480;
        const dev = document.getElementById('resp-lcd-device');
        const btnPc = document.getElementById('btn-dev-pc');
        const btnSp = document.getElementById('btn-dev-sp');
        const btnResp = document.getElementById('btn-resp-toggle');
        const btnNav = document.getElementById('btn-nav-mode');
        const slW = document.getElementById('sl-resp-width');
        const mqBadge = document.getElementById('media-query-badge');
        const hamBtn = document.getElementById('mock-ham-btn');
        const hamDrawer = document.getElementById('mock-ham-drawer');
        const tabBar = document.getElementById('mock-tab-bar');
        const cap = document.getElementById('resp-lcd-caption');
        const dlg = document.getElementById('s3-dialog');

        if (slW) slW.value = String(respWidth);
        if (dev) {
            dev.style.maxWidth = `${respWidth}px`;
            dev.classList.toggle('view-pc', !isNarrow);
            dev.classList.toggle('view-sp', isNarrow);
            dev.classList.toggle('resp-on', respCssOn);
            dev.classList.toggle('resp-off', !respCssOn);
        }
        if (btnPc) btnPc.classList.toggle('active', !isNarrow);
        if (btnSp) btnSp.classList.toggle('active', isNarrow);
        if (btnResp) {
            btnResp.textContent = respCssOn ? '✨ レスポンシブCSS：ON' : '⚙️ レスポンシブCSS：OFF';
            btnResp.className = `resp-btn ${respCssOn ? 'btn-resp-on' : 'btn-resp-off'}`;
        }

        const isSpResp = isNarrow && respCssOn;
        if (mqBadge) {
            if (isSpResp) {
                mqBadge.textContent = `${respWidth}px // ✅ @media (max-width: 480px) 発火中！`;
                mqBadge.classList.add('fired');
            } else if (isNarrow && !respCssOn) {
                mqBadge.textContent = `${respWidth}px // ⚠️ レスポンシブOFF（未適用）`;
                mqBadge.classList.remove('fired');
            } else {
                mqBadge.textContent = `${respWidth}px // 🖥️ PC通常CSS適用中`;
                mqBadge.classList.remove('fired');
            }
        }

        if (hamBtn) hamBtn.classList.toggle('hidden', !(isSpResp && navMode === 'ham'));
        if (tabBar) tabBar.classList.toggle('hidden', !(isSpResp && navMode === 'tab'));
        if (!isSpResp && hamDrawer) hamDrawer.classList.add('hidden');
        if (btnNav) btnNav.textContent = navMode === 'ham' ? '🍔 ナビ：ハンバーガー(☰)' : '📌 ナビ：常設タブメニュー';

        if (isNarrow && !respCssOn) {
            if (cap) cap.textContent = '💥 レスポンシブOFFのスマホ画面！PC3列そのまま縮小されて米粒文字＆誤タップ地獄！（BUG #03 記録！）';
            if (!save.ngFound.includes('no_responsive_mobile')) {
                unlockNgDisaster('no_responsive_mobile', false);
                if (dlg) dlg.textContent = '「うわっ文字が米粒だハム！BUG #03をバグ図鑑に記録したハム！『⚙️ レスポンシブCSS：ON』を押すハム！」';
            }
        } else if (isSpResp) {
            if (cap) {
                cap.textContent = navMode === 'ham'
                    ? '✨ @media発火で1列縦並び！右上の「☰」をタップしてハンバーガー展開を体験→常設タブとも見比べよう！'
                    : '📌 常設タブメニュー表示中！「ホーム・おすすめ・お知らせ」が開かなくても一目で分かる！';
            }
        } else {
            if (cap) cap.textContent = '🖥️ PC広画面表示中！幅スライダーを480px以下へ縮めるか「📱 スマホ表示」を押して変化を体感しよう！';
        }
    }

    function initStage3Resp(qIdx) {
        if (qIdx === 0) {
            sessionStats.mistakesByStage[3] = 0;
            respWidth = 720;
            respCssOn = false;
            navMode = 'ham';
        } else {
            respWidth = 310;
            respCssOn = true;
            navMode = 'ham';
        }
        s3QIdx = qIdx;
        setDeviceStatus('[LAB3] 📱 レスポンシブ実験', false);

        const titleEl = document.getElementById('s3-title');
        const progEl = document.getElementById('s3-progress');
        const btnNav = document.getElementById('btn-nav-mode');
        const nextBtn = document.getElementById('btn-s3-next');
        const promptEl = document.getElementById('s3-prompt');
        const optsEl = document.getElementById('s3-options');
        const dlg = document.getElementById('s3-dialog');

        if (titleEl) {
            titleEl.textContent = qIdx === 0
                ? 'CASE 1 / 2：無段階幅スライダー＆レスポンシブLCD切替（2025プレ共テ問1）'
                : 'CASE 2 / 2：ハンバーガーメニュー(☰) vs 常設タブメニュー比較（2025プレ共テ問3）';
        }
        if (progEl) progEl.textContent = `実験 ${qIdx + 1} / ${DATA.stage3Questions.length}`;
        if (btnNav) btnNav.classList.toggle('hidden', qIdx === 0);
        if (nextBtn) nextBtn.classList.add('hidden');
        if (dlg) {
            dlg.textContent = qIdx === 0
                ? '「画面幅スライダーを480px以下へ縮めて崩壊を見てから『⚙️ レスポンシブCSS：ON』を押すハム！」'
                : '「右上の『☰』をタップしてみたり、『📌 常設タブメニュー』と切り替えて弱点を見抜くちく！」';
        }

        const btnPc = document.getElementById('btn-dev-pc');
        const btnSp = document.getElementById('btn-dev-sp');
        const btnResp = document.getElementById('btn-resp-toggle');
        const slW = document.getElementById('sl-resp-width');
        const hamBtn = document.getElementById('mock-ham-btn');
        const hamDrawer = document.getElementById('mock-ham-drawer');

        if (btnPc) btnPc.onclick = () => { sound.playClick(); respWidth = 720; syncRespLcd(); };
        if (btnSp) btnSp.onclick = () => { sound.playClick(); respWidth = 310; syncRespLcd(); };
        if (slW) slW.oninput = () => { respWidth = Number(slW.value); syncRespLcd(); };
        if (btnResp) {
            btnResp.onclick = () => {
                sound.playLightOn();
                respCssOn = !respCssOn;
                if (respCssOn) {
                    sessionStats.testedRespToggle = true;
                    setDeviceStatus('[LAB3] ✨ @media レスポンシブON！', false);
                }
                syncRespLcd();
            };
        }
        if (btnNav) {
            btnNav.onclick = () => {
                sound.playClick();
                navMode = navMode === 'ham' ? 'tab' : 'ham';
                sessionStats.testedHamToggle = true;
                syncRespLcd();
            };
        }
        if (hamBtn && hamDrawer) {
            hamBtn.onclick = () => {
                sound.playClick();
                sessionStats.testedHamToggle = true;
                hamDrawer.classList.toggle('hidden');
            };
        }
        syncRespLcd();

        const q = DATA.stage3Questions[qIdx];
        if (promptEl) promptEl.textContent = `📱 ${q.prompt}`;
        let solved = false;
        if (optsEl) {
            optsEl.innerHTML = '';
            shuffled(q.options).forEach((opt) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'fix-opt-btn';
                btn.dataset.ok = opt.ok ? '1' : '0';
                btn.textContent = opt.text;
                btn.addEventListener('click', () => {
                    if (solved) return;
                    if (opt.ok) {
                        solved = true;
                        sound.playSuccess();
                        updateHeart(+10, false);
                        setDeviceStatus('[LAB3] ✅ レスポンシブ理解OK', false);
                        btn.classList.add('correct');
                        optsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
                        if (dlg) dlg.textContent = `「${opt.feedback}」`;
                        if (nextBtn) {
                            const isLast = s3QIdx === DATA.stage3Questions.length - 1;
                            nextBtn.textContent = isLast ? 'STAGE 4：行クリック特定デバッガーへ ▶' : 'CASE 2：ハンバーガー vs タブメニュー比較へ ▶';
                            nextBtn.classList.remove('hidden');
                            nextBtn.onclick = () => {
                                sound.playClick();
                                if (isLast) {
                                    completedStages.add(3);
                                    if (sessionStats.mistakesByStage[3] === 0) { save.stars[3] = true; persistSave(); }
                                    goToStage(4);
                                } else {
                                    initStage3Resp(1);
                                }
                            };
                        }
                    } else {
                        sound.playHarisen();
                        sessionStats.mistakesByStage[3]++;
                        updateHeart(-4, true);
                        btn.classList.add('wrong');
                        if (dlg) dlg.textContent = `「${opt.feedback}」`;
                    }
                });
                optsEl.appendChild(btn);
            });
        }
    }

    // ==================== STAGE 4: バグ行クリック特定デバッガー（2段階手術！） ====================
    let dbgIdx = 0;

    function initStage4Debug(idx) {
        if (idx === 0) sessionStats.mistakesByStage[4] = 0;
        dbgIdx = idx;
        setDeviceStatus('[LAB4] 🔍 バグ行特定中', false);

        const c = DATA.debugCases[idx];
        const titleEl = document.getElementById('s4-title');
        const progEl = document.getElementById('s4-progress');
        const stepBadge = document.getElementById('debug-step-badge');
        const linesBox = document.getElementById('debug-lines-box');
        const fixPanel = document.getElementById('s4-fix-panel');
        const optsEl = document.getElementById('s4-options');
        const nextBtn = document.getElementById('btn-s4-next');
        const dlg = document.getElementById('s4-dialog');

        if (titleEl) titleEl.textContent = c.title;
        if (progEl) progEl.textContent = `バグ ${idx + 1} / ${DATA.debugCases.length}`;
        if (stepBadge) stepBadge.textContent = '🔍 STEP 1：バグがある行をクリックして特定せよ！';
        if (fixPanel) fixPanel.classList.add('hidden');
        if (nextBtn) nextBtn.classList.add('hidden');
        if (dlg) dlg.textContent = '「まずコードの中から『バグが潜んでいる行』をタップして赤く特定するハム！」';

        const ngBtn = document.getElementById('btn-ng-deploy-bug');
        if (ngBtn) ngBtn.onclick = () => unlockNgDisaster('syntax_explosion');

        let bugFound = false;
        if (linesBox) {
            linesBox.innerHTML = '';
            c.lines.forEach((lineTxt, lIdx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'code-line-btn';
                btn.dataset.lineIdx = String(lIdx);
                btn.innerHTML = `<span class="ln-num">${lIdx + 1}</span><span>${escapeHtml(lineTxt)}</span>`;
                btn.addEventListener('click', () => {
                    if (bugFound) return;
                    if (lIdx === c.bugLineIdx) {
                        bugFound = true;
                        sound.playLightOn();
                        btn.classList.add('bug-hit');
                        btn.innerHTML = `<span class="ln-num">${lIdx + 1}</span><span>${escapeHtml(lineTxt)}  🐛 ← BUG FOUND!</span>`;
                        linesBox.querySelectorAll('button').forEach((b) => { b.disabled = true; });
                        if (stepBadge) stepBadge.textContent = '🎯 バグ行特定完了！下のSTEP 2で修正方法を選べ！';
                        if (fixPanel) fixPanel.classList.remove('hidden');
                        if (dlg) dlg.textContent = '「見事バグ行をピンポイント特定したハム！下の3択から正しい修正方法を選ぶハム！」';
                    } else {
                        sound.playHarisen();
                        btn.classList.add('line-miss');
                        setTimeout(() => btn.classList.remove('line-miss'), 420);
                        if (dlg) dlg.textContent = `「その行は正常だハム！${c.bugHint}」`;
                    }
                });
                linesBox.appendChild(btn);
            });
        }

        let solved = false;
        if (optsEl) {
            optsEl.innerHTML = '';
            shuffled(c.options).forEach((opt) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'fix-opt-btn';
                btn.dataset.ok = opt.ok ? '1' : '0';
                btn.textContent = opt.text;
                btn.addEventListener('click', () => {
                    if (solved) return;
                    if (opt.ok) {
                        solved = true;
                        sound.playSuccess();
                        updateHeart(+10, false);
                        setDeviceStatus('[LAB4] ✅ デバッグ成功！', false);
                        btn.classList.add('correct');
                        optsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
                        if (linesBox) {
                            linesBox.innerHTML = '';
                            c.fixedLines.forEach((ft, fi) => {
                                const d = document.createElement('div');
                                d.className = `code-line-btn ${ft.includes('✅') ? 'line-fixed' : ''}`;
                                d.innerHTML = `<span class="ln-num">${fi + 1}</span><span>${escapeHtml(ft)}</span>`;
                                linesBox.appendChild(d);
                            });
                        }
                        if (dlg) dlg.textContent = `「${opt.feedback}」`;
                        if (nextBtn) {
                            const isLast = dbgIdx === DATA.debugCases.length - 1;
                            nextBtn.textContent = isLast ? 'STAGE 5：共通テスト実践8問へ ▶' : `次のバグ手術（${dbgIdx + 2}/4）へ ▶`;
                            nextBtn.classList.remove('hidden');
                            nextBtn.onclick = () => {
                                sound.playClick();
                                if (isLast) {
                                    sessionStats.didDebug4 = true;
                                    completedStages.add(4);
                                    if (sessionStats.mistakesByStage[4] === 0) { save.stars[4] = true; persistSave(); }
                                    goToStage(5);
                                } else {
                                    initStage4Debug(dbgIdx + 1);
                                }
                            };
                        }
                    } else {
                        sound.playHarisen();
                        sessionStats.mistakesByStage[4]++;
                        updateHeart(-4, true);
                        setDeviceStatus('[ERR] 🐛 修正ミス！', true);
                        btn.classList.add('wrong');
                        if (dlg) dlg.textContent = `「${opt.feedback}」`;
                    }
                });
                optsEl.appendChild(btn);
            });
        }
    }

    // ==================== マイ推し紹介ページ・リアルHTML/CSSジェネレーター ====================
    function renderMaker() {
        const h1Val = (document.getElementById('mk-h1') || {}).value || '私の推しハムスター紹介！';
        const pVal = (document.getElementById('mk-p') || {}).value || '毎日ちくわを齧っています！';
        const colVal = (document.getElementById('mk-color') || {}).value || '#1E1B4B';
        const bgVal = (document.getElementById('mk-bg') || {}).value || '#FEF9C3';
        const mVal = (document.getElementById('mk-margin') || {}).value || '12';

        const mvEl = document.getElementById('mk-margin-val');
        const box = document.getElementById('mk-page-box');
        const ph1 = document.getElementById('mk-prev-h1');
        const pp = document.getElementById('mk-prev-p');
        const pimg = document.getElementById('mk-prev-img');
        const codeOut = document.getElementById('mk-code-out');

        if (mvEl) mvEl.textContent = `${mVal}px`;
        if (box) { box.style.backgroundColor = bgVal; box.style.color = colVal; }
        if (ph1) ph1.textContent = h1Val;
        if (pp) pp.textContent = pVal;
        if (pimg) pimg.style.margin = `${mVal}px`;

        const htmlCode = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(h1Val)}</title>
  <style>
    body { background-color: ${bgVal}; color: ${colVal}; font-family: sans-serif; padding: 20px; }
    img { float: left; width: 160px; margin: ${mVal}px; border-radius: 12px; }
  </style>
</head>
<body>
  <h1>${escapeHtml(h1Val)}</h1>
  <img src="./hamster_avatar.jpg" alt="推し画像">
  <p>${escapeHtml(pVal)}</p>
</body>
</html>`;
        if (codeOut) codeOut.textContent = htmlCode;
        return htmlCode;
    }

    function initMakerStudio() {
        setDeviceStatus('[MAKER] ✨ 推しページ制作中', false, false);
        sessionStats.usedMaker = true;
        const toast = document.getElementById('mk-copy-toast');
        if (toast) toast.textContent = '';
        renderMaker();
    }

    ['mk-h1', 'mk-p', 'mk-color', 'mk-bg', 'mk-margin'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => { sessionStats.usedMaker = true; renderMaker(); });
    });

    const btnMkCopy = document.getElementById('btn-mk-copy');
    if (btnMkCopy) {
        btnMkCopy.addEventListener('click', () => {
            sound.playSuccess();
            const code = renderMaker();
            const toast = document.getElementById('mk-copy-toast');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(code).then(() => {
                    if (toast) toast.textContent = '✅ HTML/CSSコードをコピー完了！メモ帳に貼って「oshi.html」で保存すれば本当にブラウザで開けるハム！';
                }).catch(() => {
                    if (toast) toast.textContent = '✅ 下のコード欄を選択してコピーしてね！';
                });
            } else {
                if (toast) toast.textContent = '✅ 下のコード欄を選択してコピーしてね！';
            }
        });
    }
    const btnMkBack = document.getElementById('btn-mk-back');
    if (btnMkBack) btnMkBack.addEventListener('click', () => { sound.playClick(); showScreen('title'); });

    // ==================== STAGE 5: 共通テスト実践 8問試験 ====================
    let examPool = [];
    let examIdx = 0;
    let examCorrect = 0;
    let examWrongList = [];
    let examIsRetry = false;
    let examStartMs = 0;
    let examTimerId = null;

    function stopExamTimer() {
        if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
    }
    function formatSec(sec) {
        return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
    }

    function initStage5(retrySubset) {
        stopExamTimer();
        setDeviceStatus('[EXAM] 📝 Web認定試験中', false);
        examIsRetry = Boolean(retrySubset && retrySubset.length);
        examPool = examIsRetry ? retrySubset.slice() : DATA.examQuestions.slice();
        examIdx = 0;
        examCorrect = 0;
        examWrongList = [];
        examStartMs = Date.now();

        const timerEl = document.getElementById('exam-timer');
        if (timerEl) timerEl.textContent = '⏱️ 00:00';
        examTimerId = setInterval(() => {
            if (timerEl) timerEl.textContent = `⏱️ ${formatSec((Date.now() - examStartMs) / 1000)}`;
        }, 250);

        const modeLbl = document.getElementById('exam-mode-label');
        if (modeLbl) {
            modeLbl.textContent = examIsRetry
                ? `RETRY MODE // 間違えた問題だけ再特訓（全${examPool.length}問）`
                : `FINAL EXAM // 共通テスト実践（全${examPool.length}問）`;
        }
        renderExamQuestion();
    }

    function buildExamVisual(q) {
        const tp = (q && q.topic) || '';
        if (tp.includes('マークアップ')) {
            return `<svg viewBox="0 0 540 88" role="img" aria-label="HTMLタグの基本構造図">
                <rect x="44" y="20" width="120" height="44" rx="7" fill="#1E3A8A" stroke="#38BDF8" stroke-width="1.8"/><text x="104" y="47" font-size="13" font-family="Consolas,monospace" font-weight="900" fill="#7DD3FC" text-anchor="middle">&lt;h1&gt;</text>
                <rect x="176" y="20" width="188" height="44" rx="7" fill="#064E3B" stroke="#22C55E" stroke-width="1.8"/><text x="270" y="47" font-size="12.5" font-weight="900" fill="#86EFAC" text-anchor="middle">見出しテキスト</text>
                <rect x="376" y="20" width="120" height="44" rx="7" fill="#4A044E" stroke="#F472B6" stroke-width="1.8"/><text x="436" y="47" font-size="13" font-family="Consolas,monospace" font-weight="900" fill="#F9A8D4" text-anchor="middle">&lt;/h1&gt;</text>
                <text x="104" y="79" font-size="10" fill="#BAE6FD" text-anchor="middle">開始タグ</text><text x="270" y="79" font-size="10" fill="#86EFAC" text-anchor="middle">要素の内容</text><text x="436" y="79" font-size="10" fill="#F9A8D4" text-anchor="middle">終了タグ</text>
            </svg>`;
        }
        if (tp.includes('headとbody')) {
            return `<svg viewBox="0 0 540 100" role="img" aria-label="HTMLのheadとbody構造図">
                <rect x="20" y="10" width="500" height="80" rx="8" fill="#0F172A" stroke="#64748B" stroke-width="1.5"/>
                <text x="36" y="26" font-size="10.5" font-family="Consolas,monospace" fill="#94A3B8">&lt;html&gt;</text>
                <rect x="38" y="34" width="224" height="44" rx="6" fill="#1E3A8A" stroke="#38BDF8" stroke-width="1.6"/>
                <text x="150" y="53" font-size="11.5" font-family="Consolas,monospace" font-weight="900" fill="#7DD3FC" text-anchor="middle">&lt;head&gt; 設定情報</text>
                <text x="150" y="69" font-size="9.5" fill="#E2E8F0" text-anchor="middle">文字コード・title・CSS読込</text>
                <rect x="278" y="34" width="224" height="44" rx="6" fill="#064E3B" stroke="#22C55E" stroke-width="1.6"/>
                <text x="390" y="53" font-size="11.5" font-family="Consolas,monospace" font-weight="900" fill="#86EFAC" text-anchor="middle">&lt;body&gt; 表示本文</text>
                <text x="390" y="69" font-size="9.5" fill="#E2E8F0" text-anchor="middle">見出し・段落・画像・リンク</text>
            </svg>`;
        }
        if (tp.includes('役割分担')) {
            return `<svg viewBox="0 0 540 88" role="img" aria-label="HTMLとCSSの役割分担図">
                <rect x="14" y="14" width="246" height="60" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.6"/>
                <text x="137" y="37" font-size="12" font-weight="900" fill="#7DD3FC" text-anchor="middle">HTML（文書構造）</text><text x="137" y="57" font-size="10" fill="#CBD5E1" text-anchor="middle">見出し・段落・表など骨組み</text>
                <rect x="280" y="14" width="246" height="60" rx="8" fill="#1E293B" stroke="#F472B6" stroke-width="1.6"/>
                <text x="403" y="37" font-size="12" font-weight="900" fill="#F9A8D4" text-anchor="middle">CSS（デザイン・装飾）</text><text x="403" y="57" font-size="10" fill="#CBD5E1" text-anchor="middle">色・文字サイズ・余白・配置</text>
            </svg>`;
        }
        if (tp.includes('CSSの基本書式')) {
            return `<svg viewBox="0 0 540 88" role="img" aria-label="CSS書式ルール図">
                <rect x="28" y="18" width="484" height="44" rx="8" fill="#0F172A" stroke="#FACC15" stroke-width="1.8"/>
                <text x="270" y="45" font-size="14" font-family="Consolas,monospace" font-weight="900" text-anchor="middle">
                    <tspan fill="#7DD3FC">p</tspan><tspan fill="#FFFFFF"> { </tspan><tspan fill="#86EFAC">color</tspan><tspan fill="#FFFFFF">: </tspan><tspan fill="#FEF08A">blue</tspan><tspan fill="#FFFFFF">; }</tspan>
                </text>
                <text x="150" y="79" font-size="10" fill="#7DD3FC" text-anchor="middle">セレクタ</text>
                <text x="270" y="79" font-size="10" fill="#86EFAC" text-anchor="middle">プロパティ</text>
                <text x="382" y="79" font-size="10" fill="#FEF08A" text-anchor="middle">値（末尾セミコロン）</text>
            </svg>`;
        }
        if (tp.includes('サイトマップ')) {
            return `<svg viewBox="0 0 540 94" role="img" aria-label="Webサイトのフォルダ階層ツリー図">
                <rect x="24" y="16" width="130" height="30" rx="6" fill="#1E3A8A" stroke="#38BDF8"/><text x="89" y="35" font-size="10.5" font-family="Consolas,monospace" fill="#FFF" text-anchor="middle">site/</text>
                <line x1="89" y1="46" x2="89" y2="74" stroke="#64748B" stroke-width="2"/><line x1="89" y1="58" x2="184" y2="58" stroke="#64748B" stroke-width="2"/><line x1="89" y1="74" x2="310" y2="74" stroke="#64748B" stroke-width="2"/>
                <rect x="184" y="43" width="110" height="24" rx="5" fill="#064E3B" stroke="#22C55E"/><text x="239" y="59" font-size="10" font-family="Consolas,monospace" fill="#86EFAC" text-anchor="middle">index.html</text>
                <rect x="310" y="60" width="204" height="24" rx="5" fill="#713F12" stroke="#FACC15"/><text x="412" y="76" font-size="10" font-family="Consolas,monospace" fill="#FEF08A" text-anchor="middle">img/photo.jpg（相対パス）</text>
            </svg>`;
        }
        if (tp.includes('画像配置')) {
            return `<svg viewBox="0 0 540 94" role="img" aria-label="float leftによる左画像と右テキスト配置図">
                <rect x="28" y="12" width="484" height="70" rx="8" fill="#0F172A" stroke="#64748B" stroke-width="1.6"/>
                <rect x="40" y="22" width="220" height="50" rx="6" fill="#0284C7" stroke="#FFF" stroke-width="1.5"/>
                <text x="150" y="46" font-size="11" font-weight="900" fill="#FFF" text-anchor="middle">画像 (float:left / 50%)</text>
                <text x="150" y="62" font-size="9.5" fill="#E0F2FE" text-anchor="middle">右側に margin 余白</text>
                <line x1="286" y1="30" x2="492" y2="30" stroke="#86EFAC" stroke-width="3"/><line x1="286" y1="45" x2="492" y2="45" stroke="#86EFAC" stroke-width="3"/><line x1="286" y1="60" x2="440" y2="60" stroke="#86EFAC" stroke-width="3"/>
                <text x="389" y="74" font-size="9.5" fill="#CBD5E1" text-anchor="middle">回り込む説明文テキスト</text>
            </svg>`;
        }
        if (tp.includes('レスポンシブ')) {
            return `<svg viewBox="0 0 540 94" role="img" aria-label="PCとスマホのレスポンシブレイアウト図">
                <rect x="20" y="16" width="250" height="62" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1.6"/>
                <text x="145" y="32" font-size="10" font-weight="900" fill="#7DD3FC" text-anchor="middle">PC（広い画面 → 横並び3列）</text>
                <rect x="34" y="40" width="68" height="28" fill="#0284C7" rx="3"/><rect x="111" y="40" width="68" height="28" fill="#0284C7" rx="3"/><rect x="188" y="40" width="68" height="28" fill="#0284C7" rx="3"/>
                <text x="320" y="52" font-size="14" font-weight="900" fill="#FACC15" text-anchor="middle">⇔</text>
                <rect x="372" y="10" width="136" height="74" rx="8" fill="#1E293B" stroke="#22C55E" stroke-width="1.6"/>
                <text x="440" y="25" font-size="9.5" font-weight="900" fill="#86EFAC" text-anchor="middle">スマホ（縦1列）</text>
                <rect x="390" y="30" width="100" height="12" fill="#16A34A" rx="2"/><rect x="390" y="46" width="100" height="12" fill="#16A34A" rx="2"/><rect x="390" y="62" width="100" height="12" fill="#16A34A" rx="2"/>
            </svg>`;
        }
        return `<svg viewBox="0 0 540 94" role="img" aria-label="タブメニューとハンバーガーメニュー比較図">
            <rect x="14" y="12" width="246" height="70" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.6"/>
            <text x="137" y="30" font-size="10.5" font-weight="900" fill="#7DD3FC" text-anchor="middle">タブメニュー（常時表示）</text>
            <rect x="28" y="38" width="66" height="20" fill="#0284C7" rx="3"/><rect x="102" y="38" width="66" height="20" fill="#334155" rx="3"/><rect x="176" y="38" width="66" height="20" fill="#334155" rx="3"/>
            <text x="137" y="73" font-size="9.5" fill="#CBD5E1" text-anchor="middle">一目で全項目が分かる</text>
            <rect x="280" y="12" width="246" height="70" rx="8" fill="#1E293B" stroke="#FACC15" stroke-width="1.6"/>
            <text x="403" y="30" font-size="10.5" font-weight="900" fill="#FEF08A" text-anchor="middle">ハンバーガーメニュー（☰）</text>
            <rect x="380" y="37" width="46" height="24" fill="#334155" stroke="#FACC15" rx="4"/><text x="403" y="54" font-size="14" fill="#FEF08A" text-anchor="middle">☰</text>
            <text x="403" y="73" font-size="9.5" fill="#CBD5E1" text-anchor="middle">省スペースだが開くまで隠れる</text>
        </svg>`;
    }

    function renderExamQuestion() {
        const q = examPool[examIdx];
        const qCounter = document.getElementById('exam-q-counter');
        const scoreBadge = document.getElementById('exam-score-badge');
        const topicEl = document.getElementById('exam-topic');
        const refEl = document.getElementById('exam-ref');
        const qText = document.getElementById('exam-question');
        const choicesEl = document.getElementById('exam-choices');
        const expBox = document.getElementById('exam-exp-box');

        if (qCounter) qCounter.textContent = `第 ${examIdx + 1} 問 / ${examPool.length}`;
        if (scoreBadge) scoreBadge.textContent = `正解: ${examCorrect}`;
        if (topicEl) topicEl.textContent = q.topic;
        if (refEl) refEl.textContent = q.ref;
        if (qText) qText.textContent = q.question;
        if (qText && qText.parentNode) {
            let visEl = document.getElementById('exam-q-visual');
            if (!visEl) {
                visEl = document.createElement('div');
                visEl.id = 'exam-q-visual';
                visEl.className = 'exam-q-visual';
                qText.insertAdjacentElement('afterend', visEl);
            }
            visEl.innerHTML = buildExamVisual(q);
        }
        if (expBox) expBox.classList.add('hidden');

        const indexed = shuffled(q.choices.map((text, origIdx) => ({
            text,
            reason: (q.wrongReasons && q.wrongReasons[origIdx]) || '',
            isCorrect: origIdx === q.answerIndex
        })));
        const labels = ['①', '②', '③', '④'];

        if (choicesEl) {
            choicesEl.innerHTML = '';
            indexed.forEach((ch, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'exam-choice-btn';
                btn.dataset.correct = ch.isCorrect ? '1' : '0';
                btn.textContent = `${labels[idx]} ${ch.text}`;
                btn.addEventListener('click', () => handleExamAnswer(q, ch.isCorrect, btn, choicesEl, indexed, labels));
                choicesEl.appendChild(btn);
            });
        }
    }

    function handleExamAnswer(q, isCorrect, clickedBtn, choicesEl, indexed, labels) {
        choicesEl.querySelectorAll('button').forEach((b) => {
            b.disabled = true;
            if (b.dataset.correct === '1') b.classList.add('is-correct');
        });

        const expBox = document.getElementById('exam-exp-box');
        const expHead = document.getElementById('exam-exp-head');
        const expBody = document.getElementById('exam-exp-body');
        const elimList = document.getElementById('exam-elim-list');
        const nextBtn = document.getElementById('btn-exam-next');

        if (isCorrect) {
            sound.playSuccess();
            examCorrect++;
            updateHeart(+12, false);
            setDeviceStatus('[EXAM] ⭕ 正解！', false);
            if (expHead) { expHead.textContent = '⭕ 正解！神エンジニア級のHTML/CSS理解だハム！'; expHead.style.color = '#34D399'; }
        } else {
            sound.playAlert();
            clickedBtn.classList.add('is-wrong');
            examWrongList.push(q);
            updateHeart(-5, true);
            setDeviceStatus('[EXAM] ❌ 惜しい！', true);
            if (expHead) { expHead.textContent = '❌ 惜しい！下の赤ペン消去法チェックで引っかけを確認ハム！'; expHead.style.color = '#FB7185'; }
        }

        const scoreBadge = document.getElementById('exam-score-badge');
        if (scoreBadge) scoreBadge.textContent = `正解: ${examCorrect}`;
        if (expBody) expBody.textContent = q.explanation;

        if (elimList) {
            elimList.innerHTML = '';
            indexed.forEach((ch, idx) => {
                const row = document.createElement('div');
                row.className = `elim-row ${ch.isCorrect ? 'ok' : 'ng'}`;
                row.textContent = `${labels[idx]} ${ch.reason}`;
                elimList.appendChild(row);
            });
        }
        if (expBox) expBox.classList.remove('hidden');

        if (nextBtn) {
            const isLast = examIdx === examPool.length - 1;
            nextBtn.textContent = isLast ? '👑 王冠進化＆認定証へ ▶' : '次の問題へ ▶';
            nextBtn.onclick = () => {
                sound.playClick();
                if (isLast) {
                    stopExamTimer();
                    const elapsed = Math.max(1, (Date.now() - examStartMs) / 1000);
                    sessionStats.lastExamSec = elapsed;
                    completedStages.add(5);
                    if (!examIsRetry && examCorrect === examPool.length) {
                        save.stars[5] = true;
                        if (!save.bestExamSec || elapsed < save.bestExamSec) save.bestExamSec = +elapsed.toFixed(1);
                        persistSave();
                    }
                    showResultScreen();
                } else {
                    examIdx++;
                    renderExamQuestion();
                }
            };
        }
    }

    // ==================== 30秒早押し＋終了直後「誤答だけ即リカバリー表」 ====================
    let blitzTimerId = null;
    let blitzLeftMs = 30000;
    let blitzScore = 0;
    let blitzCombo = 0;
    let blitzMaxCombo = 0;
    let blitzHits = 0;
    let blitzMisses = [];
    let blitzQueue = [];
    let blitzActive = false;
    let blitzMode = 'all';

    function stopBlitzTimer() {
        if (blitzTimerId) { clearInterval(blitzTimerId); blitzTimerId = null; }
        blitzActive = false;
    }

    function initBlitz(mode) {
        stopBlitzTimer();
        setDeviceStatus('[BLITZ] ⚡ 30秒早押し連打', false);
        blitzMode = mode || blitzMode || 'all';
        document.querySelectorAll('.blitz-tab').forEach((t) => {
            t.classList.toggle('active', t.dataset.bmode === blitzMode);
        });
        blitzLeftMs = 30000;
        blitzScore = 0;
        blitzCombo = 0;
        blitzMaxCombo = 0;
        blitzHits = 0;
        blitzMisses = [];
        blitzQueue = shuffled(DATA.blitzPools[blitzMode] || DATA.blitzPools.all);
        blitzActive = true;

        const playArea = document.getElementById('blitz-play-area');
        const resArea = document.getElementById('blitz-result-area');
        if (playArea) playArea.classList.remove('hidden');
        if (resArea) resArea.classList.add('hidden');
        updateBlitzHud();
        renderBlitzQuestion();

        const startAt = Date.now();
        blitzTimerId = setInterval(() => {
            blitzLeftMs = Math.max(0, 30000 - (Date.now() - startAt));
            updateBlitzHud();
            if (blitzLeftMs <= 0) finishBlitz();
        }, 80);
    }

    document.querySelectorAll('.blitz-tab').forEach((tab) => {
        tab.addEventListener('click', () => { sound.playClick(); initBlitz(tab.dataset.bmode); });
    });

    function updateBlitzHud() {
        const scEl = document.getElementById('blitz-score');
        const cbEl = document.getElementById('blitz-combo');
        const tmEl = document.getElementById('blitz-time-text');
        const flEl = document.getElementById('blitz-time-fill');
        if (scEl) scEl.textContent = `${blitzScore} pts`;
        if (cbEl) cbEl.textContent = `${blitzCombo} COMBO`;
        if (tmEl) tmEl.textContent = `${(blitzLeftMs / 1000).toFixed(1)}s`;
        if (flEl) flEl.style.width = `${(blitzLeftMs / 30000) * 100}%`;
    }

    function renderBlitzQuestion() {
        if (!blitzActive) return;
        const pool = DATA.blitzPools[blitzMode] || DATA.blitzPools.all;
        if (blitzQueue.length === 0) blitzQueue = shuffled(pool);
        const item = blitzQueue.pop();
        const qEl = document.getElementById('blitz-q');
        const optsEl = document.getElementById('blitz-opts');
        const fbEl = document.getElementById('blitz-mini-fb');
        if (qEl) qEl.textContent = item.q;
        if (fbEl) fbEl.textContent = '';
        if (optsEl) {
            optsEl.innerHTML = '';
            item.opts.forEach((optText, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'blitz-opt-btn';
                btn.dataset.ok = idx === item.ans ? '1' : '0';
                btn.textContent = optText;
                btn.addEventListener('click', () => {
                    if (!blitzActive) return;
                    if (idx === item.ans) {
                        sound.playLightOn();
                        blitzCombo++;
                        blitzHits++;
                        if (blitzCombo > blitzMaxCombo) blitzMaxCombo = blitzCombo;
                        const gain = 100 + Math.min(200, (blitzCombo - 1) * 25);
                        blitzScore += gain;
                        btn.classList.add('hit');
                        if (fbEl) fbEl.textContent = `⭕ +${gain} pts！(${blitzCombo}連続)`;
                    } else {
                        sound.playHarisen();
                        blitzCombo = 0;
                        blitzMisses.push({ q: item.q, ans: item.opts[item.ans], chosen: optText });
                        btn.classList.add('miss');
                        if (fbEl) fbEl.textContent = `❌ 正解は「${item.opts[item.ans]}」ハム！`;
                    }
                    updateBlitzHud();
                    setTimeout(() => { if (blitzActive) renderBlitzQuestion(); }, 180);
                });
                optsEl.appendChild(btn);
            });
        }
    }

    function finishBlitz() {
        stopBlitzTimer();
        sound.playFanfare();
        let isNew = false;
        if (blitzScore > save.blitzBest) { save.blitzBest = blitzScore; isNew = true; persistSave(); }
        const playArea = document.getElementById('blitz-play-area');
        const resArea = document.getElementById('blitz-result-area');
        const titleEl = document.getElementById('blitz-res-title');
        const statsEl = document.getElementById('blitz-res-stats');
        const missBox = document.getElementById('blitz-miss-box');
        if (playArea) playArea.classList.add('hidden');
        if (resArea) resArea.classList.remove('hidden');
        if (titleEl) titleEl.textContent = isNew ? '🎉 NEW RECORD！30秒早押し自己ベスト更新！' : '⏱️ 30秒タイムアップ！';
        if (statsEl) statsEl.textContent = `スコア：${blitzScore} pts ／ 正答数：${blitzHits}問 ／ 最大コンボ：${blitzMaxCombo}連続（自己ベスト：${save.blitzBest} pts）`;

        if (missBox) {
            if (blitzMisses.length === 0) {
                missBox.innerHTML = '<div class="blitz-perfect-banner">🏆 ノーミス完全制覇！弱点ゼロの爆速タイピングハム！！</div>';
            } else {
                const uniq = [];
                const seen = new Set();
                blitzMisses.forEach((m) => { if (!seen.has(m.q)) { seen.add(m.q); uniq.push(m); } });
                missBox.innerHTML = `<div style="font-weight:900;color:#FDA4AF;font-size:0.84rem;">📌 今の30秒で間違えた用語・即リカバリー表（${uniq.length}件）</div><div class="blitz-miss-list">${uniq.map((m) => `<div class="blitz-miss-item"><div>❓ ${m.q}</div><div>✅ 正解：<strong>${m.ans}</strong>（あなたの選択：${m.chosen}）</div></div>`).join('')}</div>`;
            }
        }
    }

    const btnBlitzAgain = document.getElementById('btn-blitz-again');
    const btnBlitzToExam = document.getElementById('btn-blitz-to-exam');
    const btnBlitzHome = document.getElementById('btn-blitz-home');
    if (btnBlitzAgain) btnBlitzAgain.addEventListener('click', () => { sound.playClick(); initBlitz(blitzMode); });
    if (btnBlitzToExam) btnBlitzToExam.addEventListener('click', () => { sound.playClick(); goToStage(5); });
    if (btnBlitzHome) btnBlitzHome.addEventListener('click', () => { sound.playClick(); showScreen('title'); });

    // ==================== リザルト＆王冠進化認定証＆8大スタンプ ====================
    function pickEpithet(rate) {
        if (save.ngFound.length >= 4) {
            return {
                title: '【全バグ生還デバッガー】王冠フルスタックハムスター',
                quote: '「404もCSS無反応も米粒スマホも全部生還したハム…王冠より今すぐちくわとひまわりの種食べるハム…👑」'
            };
        }
        if (rate === 1 && sessionStats.didTypedCss) {
            return {
                title: '【ガチ手打ち記述神】伝説の王冠フルスタックハム',
                quote: '「キーボード手打ちCSSまで一発合格したハム！定期テストも共通テストも無双だハム…👑」'
            };
        }
        if (rate === 1) {
            return {
                title: '【レスポンシブ王冠神】伝説の爆速ハムスター',
                quote: '「共通テスト実践8問を満点突破したハム！CSSもバッチリ効いたちく！✨」'
            };
        }
        return {
            title: '【見習いハムコーダー】WEBDEV-V10 ルーキー',
            quote: '「あと少しで王冠進化だハム！下の復習ログと再特訓で満点を掴むハム！」'
        };
    }

    function showResultScreen() {
        showScreen('result');
        sound.playFanfare();
        setDeviceStatus('[EVOLVED] 👑 王冠進化完了！', false, true);

        const total = examPool.length;
        const rate = examCorrect / total;
        const ep = pickEpithet(rate);

        const rankEl = document.getElementById('result-rank-badge');
        const epEl = document.getElementById('id-epithet');
        const scLine = document.getElementById('id-score-line');
        const timeEl = document.getElementById('id-time-badge');
        const commentEl = document.getElementById('result-comment');
        const passEl = document.getElementById('passcode-text');
        const copyToast = document.getElementById('copy-toast');

        if (rankEl) rankEl.textContent = rate === 1 ? 'RANK S // 伝説の王冠ハム' : (rate >= 0.75 ? 'RANK A // 優秀Web開発ハム' : 'RANK B // 見習いコーダー');
        if (epEl) epEl.textContent = ep.title;
        if (scLine) scLine.textContent = `共通テスト実践：${examCorrect} / ${total} 問正解（端末♥ ${liveHeart}）`;
        if (timeEl) timeEl.textContent = `⏱️ ${sessionStats.lastExamSec.toFixed(1)}秒`;
        if (commentEl) commentEl.textContent = ep.quote;
        if (passEl) passEl.textContent = DATA.passcode;
        if (copyToast) copyToast.textContent = '';

        const stampsEl = document.getElementById('id-stamps');
        if (stampsEl) {
            stampsEl.innerHTML = '';
            const stamps = [];
            if (rate === 1) stamps.push({ text: '💮 満点Webエンジニア', gold: true });
            if (save.ngFound.length >= 4) stamps.push({ text: '💮 全バグ生還(4/4)', gold: true });
            if (sessionStats.didPathBuilder) stamps.push({ text: '💮 相対パス./マスター', gold: false });
            if (sessionStats.didCss4) stamps.push({ text: '💮 章末CSS4問制覇', gold: false });
            if (sessionStats.didTypedCss) stamps.push({ text: '💮 CSS手打ち記述マスター', gold: true });
            if (sessionStats.testedRespToggle) stamps.push({ text: '💮 @mediaレスポンシブ済', gold: false });
            if (sessionStats.testedHamToggle) stamps.push({ text: '💮 ☰vsタブ検証済', gold: false });
            if (sessionStats.didDebug4) stamps.push({ text: '💮 行特定デバッグ完遂', gold: false });
            if (stamps.length === 0) stamps.push({ text: '💮 WEBDEV-V10修了', gold: false });

            stamps.forEach((st) => {
                const sp = document.createElement('span');
                sp.className = `id-stamp ${st.gold ? 'gold' : ''}`;
                sp.textContent = st.text;
                stampsEl.appendChild(sp);
            });
        }

        const hBar = document.getElementById('bar-html');
        const cBar = document.getElementById('bar-css');
        const kBar = document.getElementById('bar-chikuwa');
        if (hBar) hBar.style.width = `${Math.min(100, Math.round(rate * 85 + (sessionStats.didPathBuilder ? 15 : 0)))}%`;
        if (cBar) cBar.style.width = `${Math.min(100, Math.round(rate * 80 + (sessionStats.didCss4 ? 10 : 0) + (sessionStats.testedRespToggle ? 10 : 0)))}%`;
        if (kBar) kBar.style.width = `${Math.min(100, Math.round(rate * 100))}%`;

        const revSec = document.getElementById('review-section');
        const revList = document.getElementById('review-list');
        const retryWrongBtn = document.getElementById('btn-retry-wrong');

        if (examWrongList.length > 0) {
            if (revSec) revSec.classList.remove('hidden');
            if (retryWrongBtn) retryWrongBtn.classList.remove('hidden');
            if (revList) {
                revList.innerHTML = '';
                examWrongList.forEach((wq) => {
                    const div = document.createElement('div');
                    div.className = 'review-item';
                    div.innerHTML = `
                        <strong>【${wq.topic}（${wq.ref}）】${wq.question}</strong>
                        <div>✅ 正解：${wq.choices[wq.answerIndex]}</div>
                        <div style="color:#CBD5E1;margin-top:4px;">💡 ${wq.explanation}</div>
                    `;
                    revList.appendChild(div);
                });
            }
        } else {
            if (revSec) revSec.classList.add('hidden');
            if (retryWrongBtn) retryWrongBtn.classList.add('hidden');
        }
    }

    // モーダル制御
    function closeDisasterModal() {
        const m = document.getElementById('modal-disaster');
        if (m) m.classList.add('hidden');
    }
    const btnCloseDis = document.getElementById('btn-close-disaster');
    const btnCloseDisOk = document.getElementById('btn-close-disaster-ok');
    if (btnCloseDis) btnCloseDis.addEventListener('click', () => { sound.playClick(); closeDisasterModal(); });
    if (btnCloseDisOk) btnCloseDisOk.addEventListener('click', () => { sound.playClick(); closeDisasterModal(); });

    function openNgGallery() {
        sound.playClick();
        const modal = document.getElementById('modal-ng-gallery');
        const list = document.getElementById('ng-gallery-list');
        const banner = document.getElementById('ng-gallery-banner');
        if (banner) banner.classList.toggle('hidden', save.ngFound.length < 4);
        if (list) {
            list.innerHTML = '';
            Object.values(DATA.ngGallery).forEach((ng) => {
                const unlocked = save.ngFound.includes(ng.id);
                const div = document.createElement('div');
                div.className = `ng-item ${unlocked ? 'unlocked' : ''}`;
                if (unlocked) div.innerHTML = `<h4>✅ ${ng.badge}：${ng.title}</h4><p>${ng.lesson}</p>`;
                else div.innerHTML = `<h4>🔒 ${ng.badge}：？？？</h4><p>未回収 — 各LABのバグ体験を踏むと解放！</p>`;
                list.appendChild(div);
            });
        }
        if (modal) modal.classList.remove('hidden');
    }

    const btnOpenNg = document.getElementById('btn-open-ng');
    const btnCloseNg = document.getElementById('btn-close-ng');
    if (btnOpenNg) btnOpenNg.addEventListener('click', openNgGallery);
    if (btnCloseNg) btnCloseNg.addEventListener('click', () => {
        sound.playClick();
        const m = document.getElementById('modal-ng-gallery');
        if (m) m.classList.add('hidden');
    });

    const btnCopy = document.getElementById('btn-copy-passcode');
    if (btnCopy) {
        btnCopy.addEventListener('click', () => {
            sound.playClick();
            const txt = DATA.passcode;
            const toast = document.getElementById('copy-toast');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).then(() => {
                    if (toast) toast.textContent = '✅ あいことばをコピーしました！そのまま Google Classroom に貼り付けてね。';
                }).catch(() => {
                    if (toast) toast.textContent = `手動でコピーしてください：${txt}`;
                });
            } else {
                if (toast) toast.textContent = `手動でコピーしてください：${txt}`;
            }
        });
    }

    const btnRetryWrong = document.getElementById('btn-retry-wrong');
    if (btnRetryWrong) {
        btnRetryWrong.addEventListener('click', () => {
            sound.playClick();
            const subset = examWrongList.slice();
            showScreen(5);
            initStage5(subset);
        });
    }
    const btnResultMaker = document.getElementById('btn-result-maker');
    if (btnResultMaker) btnResultMaker.addEventListener('click', () => { sound.playClick(); goToStage('maker'); });
    const btnResultBlitz = document.getElementById('btn-result-blitz');
    if (btnResultBlitz) btnResultBlitz.addEventListener('click', () => { sound.playClick(); goToStage('blitz'); });
    const btnRetryExam = document.getElementById('btn-retry-exam');
    if (btnRetryExam) btnRetryExam.addEventListener('click', () => { sound.playClick(); goToStage(5); });
    const btnBackTitle = document.getElementById('btn-back-title');
    if (btnBackTitle) btnBackTitle.addEventListener('click', () => { sound.playClick(); showScreen('title'); });

    refreshTitleStats();
})();

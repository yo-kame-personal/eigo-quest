// ===== アプリ本体（画面遷移・ホーム・記録・設定） =====

const BADGES = [
  { id: "s3",  n: "3日連続",        e: "🔥", cond: (s) => s.bestStreak >= 3 },
  { id: "s7",  n: "7日連続",        e: "🔥", cond: (s) => s.bestStreak >= 7 },
  { id: "s14", n: "14日連続",       e: "🚀", cond: (s) => s.bestStreak >= 14 },
  { id: "s30", n: "30日連続",       e: "👑", cond: (s) => s.bestStreak >= 30 },
  { id: "w50",  n: "単語50語",      e: "📖", cond: () => SRS.learnedWords().length >= 50 },
  { id: "w150", n: "単語150語",     e: "📚", cond: () => SRS.learnedWords().length >= 150 },
  { id: "w300", n: "単語300語",     e: "🏛", cond: () => SRS.learnedWords().length >= 300 },
  { id: "m25",  n: "25語マスター",  e: "💎", cond: () => SRS.masteredCount() >= 25 },
  { id: "m100", n: "100語マスター", e: "👸", cond: () => SRS.masteredCount() >= 100 },
  { id: "g50",  n: "文法50問",      e: "✏️", cond: (s) => Object.values(s.gcat).reduce((a, g) => a + g.at, 0) >= 50 },
  { id: "g150", n: "文法150問",     e: "🖋", cond: (s) => Object.values(s.gcat).reduce((a, g) => a + g.at, 0) >= 150 },
  { id: "r6",   n: "長文コンプ",    e: "📰", cond: (s) => Object.keys(s.reads).length >= READINGS.length },
  { id: "lv5",  n: "Lv.5到達",      e: "⭐", cond: () => Store.level().lv >= 5 },
  { id: "lv10", n: "Lv.10到達",     e: "🌟", cond: () => Store.level().lv >= 10 },
  { id: "perfect", n: "パーフェクト", e: "💯", cond: null }, // クエスト全問正解で付与
  { id: "q7",   n: "クエスト7回",   e: "🏆", cond: (s) => Object.values(s.days).filter((d) => d.qb).length >= 7 },
];

const App = {
  go(tab) {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    window.scrollTo(0, 0);
    if (tab === "home") this.home();
    else if (tab === "vocab") this.vocabMenu();
    else if (tab === "grammar") this.grammarMenu();
    else if (tab === "reading") Reader.list();
    else if (tab === "stats") this.stats();
  },

  checkBadges() {
    const s = Store.state;
    for (const b of BADGES) {
      if (b.cond && b.cond(s) && Store.addBadge(b.id)) {
        toast(b.e + " バッジ獲得「" + b.n + "」！");
      }
    }
  },

  greeting() {
    const h = new Date().getHours();
    const name = Store.state.name ? Store.state.name + "、" : "";
    if (h < 5) return name + "夜ふかしクエスト中…？";
    if (h < 11) return name + "おはよう☀️ 朝の脳は暗記のゴールデンタイム";
    if (h < 18) return name + "おつかれさま🍀 すきま時間も経験値に";
    return name + "今夜も一歩前進しよう🌙";
  },

  // ---------- ホーム ----------
  home() {
    const s = Store.state;
    const lv = Store.level();
    const d = Store.day();
    const g = Store.questGoals();
    const due = SRS.dueWords().length;
    const weak = SRS.weakWords().length;
    const newLeft = Math.max(0, s.newPerDay - d.nw);
    const questDone = Store.questDone();

    const qitem = (done, text, cur, goal) =>
      '<div class="quest-item' + (done ? " done" : "") + '">' +
        '<span class="quest-check">' + (done ? "✅" : "⬜") + "</span>" +
        '<span class="quest-text">' + text + "</span>" +
        '<span class="quest-prog">' + Math.min(cur, goal) + "/" + goal + "</span>" +
      "</div>";

    screenEl.innerHTML =
      '<div class="hero"><div>' +
        "<h1>EIGO QUEST</h1>" +
        '<div class="greeting">' + esc(this.greeting()) + "</div>" +
      '</div><button class="gear" id="gear-btn">⚙️</button></div>' +

      '<div class="status-row">' +
        '<div class="status-box"><div class="num">🔥' + s.streak + '</div><div class="lbl">連続日数</div></div>' +
        '<div class="status-box"><div class="num">Lv.' + lv.lv + '</div><div class="lbl">' + esc(Store.levelTitle(lv.lv)) + "</div></div>" +
        '<div class="status-box"><div class="num">' + d.xp + '</div><div class="lbl">今日のXP</div></div>' +
      "</div>" +

      '<div class="card">' +
        '<div class="level-bar-row"><span>Lv.' + lv.lv + '</span>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round((lv.cur / lv.need) * 100) + '%"></div></div>' +
        "<span>" + lv.cur + "/" + lv.need + "</span></div>" +
      "</div>" +

      '<div class="card">' +
        '<div style="font-weight:800;margin-bottom:4px">' + (questDone ? "🏆 今日のクエスト達成！" : "📜 今日のクエスト") + "</div>" +
        qitem(d.vq >= g.vq, "単語クエスト " + g.vq + "問", d.vq, g.vq) +
        qitem(d.gq >= g.gq, "文法クエスト " + g.gq + "問", d.gq, g.gq) +
        (questDone ? "" : '<div style="font-size:12px;color:var(--sub);margin-top:6px">クリアで +50XP ボーナス！</div>') +
      "</div>" +

      '<div class="menu-btns">' +
        '<button class="menu-btn" id="go-vocab"><span class="ic">⚔️</span><span class="nm">単語クエスト</span><br><span class="ds">復習' + due + " ・ 新規" + newLeft + "</span></button>" +
        '<button class="menu-btn" id="go-weak"><span class="ic">🩹</span><span class="nm">ニガテ復習</span><br><span class="ds">' + weak + "語</span></button>" +
        '<button class="menu-btn" id="go-grammar"><span class="ic">✏️</span><span class="nm">文法クエスト</span><br><span class="ds">5問サクッと</span></button>' +
        '<button class="menu-btn" id="go-reading"><span class="ic">🏃</span><span class="nm">速読トレ</span><br><span class="ds">WPM計測</span></button>' +
      "</div>";

    document.getElementById("gear-btn").onclick = () => this.settings();
    document.getElementById("go-vocab").onclick = () => Quiz.startVocab("normal");
    document.getElementById("go-weak").onclick = () => Quiz.startVocab("weak");
    document.getElementById("go-grammar").onclick = () => Quiz.startGrammar();
    document.getElementById("go-reading").onclick = () => this.go("reading");
  },

  // ---------- 単語メニュー ----------
  vocabMenu() {
    const learned = SRS.learnedWords().length;
    const mastered = SRS.masteredCount();
    const weak = SRS.weakWords().length;
    const due = SRS.dueWords().length;
    screenEl.innerHTML =
      '<div class="screen-title">📖 単語クエスト</div>' +
      '<div class="status-row">' +
        '<div class="status-box"><div class="num">' + learned + '</div><div class="lbl">学習した単語</div></div>' +
        '<div class="status-box"><div class="num">' + mastered + '</div><div class="lbl">マスター</div></div>' +
        '<div class="status-box"><div class="num">' + weak + '</div><div class="lbl">ニガテ</div></div>' +
      "</div>" +
      '<div class="card" style="font-size:13px;color:var(--sub)">⏰ 今日の復習: <b>' + due + "語</b>。忘れかけたベストなタイミングで再出題するよ（間隔反復）。全" + ALL_WORDS.length + "語収録。</div>" +
      '<button class="btn" id="start-btn">⚔️ クエスト開始（10問）</button>' +
      '<button class="btn sub" id="weak-btn">🩹 ニガテだけ復習</button>' +
      '<button class="btn sub" id="list-btn">📚 単語リストをみる</button>';
    document.getElementById("start-btn").onclick = () => Quiz.startVocab("normal");
    document.getElementById("weak-btn").onclick = () => Quiz.startVocab("weak");
    document.getElementById("list-btn").onclick = () => this.wordList(1);
  },

  wordList(tier) {
    const tiers = { 1: "基礎", 2: "標準", 3: "応用", 4: "熟語" };
    const rows = ALL_WORDS.filter((w) => w.t === tier).map((w) => {
      const r = Store.state.words[w.w];
      const mark = !r ? "" : r.weak ? " 🩹" : r.iv >= 21 ? " 💎" : " ✅";
      return '<div class="weak-word"><span><b>' + esc(w.w) + "</b>" + mark + '</span><span class="wm">' + esc(w.m) + "</span></div>";
    }).join("");
    screenEl.innerHTML =
      '<div class="screen-title">📚 単語リスト<small>✅学習済み 💎マスター 🩹ニガテ</small></div>' +
      '<div class="status-row">' +
        Object.keys(tiers).map((t) =>
          '<button class="btn ' + (Number(t) === tier ? "" : "sub") + '" style="padding:9px 0;font-size:13px;margin:0" data-t="' + t + '">' + tiers[t] + "</button>"
        ).join("") +
      "</div>" +
      '<div class="card">' + rows + "</div>" +
      '<button class="btn ghost" id="back-btn">もどる</button>';
    document.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => this.wordList(Number(b.dataset.t)); });
    document.getElementById("back-btn").onclick = () => this.vocabMenu();
  },

  // ---------- 文法メニュー ----------
  grammarMenu() {
    const s = Store.state;
    const cats = [];
    ALL_GRAMMAR.forEach((q) => { if (!cats.includes(q.cat)) cats.push(q.cat); });
    const bars = cats.map((c) => {
      const g = s.gcat[c];
      const rate = g && g.at > 0 ? Math.round((g.ok / g.at) * 100) : null;
      return '<div class="bar-row"><span class="bl">' + esc(c) + "</span>" +
        '<div class="progress-track"><div class="progress-fill" style="width:' + (rate === null ? 0 : rate) + '%"></div></div>' +
        '<span class="bv">' + (rate === null ? "—" : rate + "%") + "</span></div>";
    }).join("");
    screenEl.innerHTML =
      '<div class="screen-title">✏️ 文法クエスト<small>全' + ALL_GRAMMAR.length + "問収録</small></div>" +
      '<div class="card"><div style="font-weight:800;margin-bottom:10px">分野別の正答率</div>' + bars +
      '<div style="font-size:12px;color:var(--sub);margin-top:8px">正答率が低い分野ほど出題されやすくなるよ。まちがえた問題は必ずもう一度出てくる！</div></div>' +
      '<button class="btn" id="start-btn">✏️ クエスト開始（5問）</button>';
    document.getElementById("start-btn").onclick = () => Quiz.startGrammar();
  },

  // ---------- きろく ----------
  stats() {
    const s = Store.state;
    const lv = Store.level();

    // ヒートマップ（直近12週・週は月曜はじまり）
    const cells = [];
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 83 - ((today.getDay() + 6) % 7));
    const p = (n) => String(n).padStart(2, "0");
    for (let i = 0; ; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      if (d > today) break;
      const key = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
      const xp = s.days[key] ? s.days[key].xp : 0;
      const cls = xp >= 100 ? "l3" : xp >= 50 ? "l2" : xp > 0 ? "l1" : "";
      cells.push('<div class="hm-cell ' + cls + '"></div>');
    }

    const weak = SRS.weakWords().slice(0, 10);
    const gTotal = Object.values(s.gcat).reduce((a, g) => a + g.at, 0);
    const gOk = Object.values(s.gcat).reduce((a, g) => a + g.ok, 0);
    const bestWpm = Object.values(s.reads).reduce((m, r) => Math.max(m, r.wpm), 0);

    screenEl.innerHTML =
      '<div class="screen-title">📊 きろく</div>' +
      '<div class="status-row">' +
        '<div class="status-box"><div class="num">' + s.xp + '</div><div class="lbl">総XP</div></div>' +
        '<div class="status-box"><div class="num">🔥' + s.bestStreak + '</div><div class="lbl">最長連続</div></div>' +
        '<div class="status-box"><div class="num">' + SRS.masteredCount() + '</div><div class="lbl">マスター語</div></div>' +
      "</div>" +
      '<div class="card"><div style="font-weight:800;margin-bottom:10px">🗓 学習カレンダー（12週間）</div>' +
        '<div class="heatmap">' + cells.join("") + "</div>" +
        '<div style="font-size:11px;color:var(--sub);margin-top:8px">色が濃い日ほどたくさん学習した日</div></div>' +
      '<div class="card"><div style="font-weight:800;margin-bottom:6px">📈 これまでの歩み</div>' +
        '<div style="font-size:14px;line-height:2">' +
        "現在 <b>Lv." + lv.lv + "「" + esc(Store.levelTitle(lv.lv)) + "」</b><br>" +
        "学習した単語: <b>" + SRS.learnedWords().length + "</b> / " + ALL_WORDS.length + "語<br>" +
        "文法演習: <b>" + gTotal + "問</b>（正答率" + (gTotal ? Math.round((gOk / gTotal) * 100) : 0) + "%）<br>" +
        "速読自己ベスト: <b>" + (bestWpm || "—") + (bestWpm ? " wpm" : "") + "</b></div></div>" +
      '<div class="card"><div style="font-weight:800;margin-bottom:6px">🩹 いまのニガテ単語</div>' +
        (weak.length === 0 ? '<div style="font-size:13px;color:var(--sub)">ニガテなし！完璧✨</div>'
          : weak.map((w) => '<div class="weak-word"><span><b>' + esc(w.w) + '</b></span><span class="wm">' + esc(w.m) + "</span></div>").join("")) +
      "</div>" +
      '<div class="card"><div style="font-weight:800;margin-bottom:10px">🎖 バッジ</div><div class="badge-grid">' +
        BADGES.map((b) => '<div class="badge' + (s.badges.includes(b.id) ? "" : " locked") + '">' + b.e + " " + b.n + "</div>").join("") +
      "</div></div>";
  },

  // ---------- 設定 ----------
  settings() {
    const s = Store.state;
    screenEl.innerHTML =
      '<div class="screen-title">⚙️ せってい</div>' +
      '<div class="card">' +
        '<div class="field"><label>なまえ（ニックネーム）</label>' +
        '<input type="text" id="set-name" value="' + esc(s.name) + '" maxlength="12" placeholder="例: みお"></div>' +
        '<div class="field"><label>テーマカラー</label><div class="theme-row">' +
          ["sakura", "sky", "mint", "lavender", "night"].map((t) =>
            '<div class="theme-dot' + (s.theme === t ? " sel" : "") + '" data-t="' + t + '"></div>').join("") +
        "</div></div>" +
        '<div class="field"><label>1日に出会う新しい単語の数</label>' +
        '<select id="set-new">' +
          [5, 10, 15, 20].map((n) => '<option value="' + n + '"' + (s.newPerDay === n ? " selected" : "") + ">" + n + "語（" + ["ゆっくり", "標準", "がんばる", "本気"][[5, 10, 15, 20].indexOf(n)] + "）</option>").join("") +
        "</select></div>" +
        '<button class="btn" id="save-btn">保存する</button>' +
      "</div>" +
      '<div class="card"><div style="font-weight:800;margin-bottom:6px">📲 ホーム画面に追加</div>' +
        '<div style="font-size:13px;color:var(--sub)">SafariやChromeの「共有」→「ホーム画面に追加」でアプリとして使えるよ。オフラインでも動く！</div></div>' +
      '<div class="card">' +
        '<div style="font-weight:800;margin-bottom:6px">💾 データのバックアップ</div>' +
        '<div style="font-size:12px;color:var(--sub);margin-bottom:8px">学習データはこのスマホの中だけに保存されます。機種変更のときは書き出してメモに保存してね。</div>' +
        '<button class="btn sub" id="exp-btn">書き出す（コピー）</button>' +
        '<button class="btn sub" id="imp-btn">読み込む（ペースト）</button>' +
        '<textarea id="io-area" rows="3" placeholder="読み込むときはここにペーストしてから「読み込む」" style="width:100%;margin-top:10px;border:2px solid var(--line);border-radius:12px;padding:10px;font-size:12px;font-family:inherit;background:var(--card);color:var(--tx)"></textarea>' +
      "</div>" +
      '<button class="btn ghost" id="reset-btn">データをすべてリセット</button>' +
      '<button class="btn sub" id="back-btn">もどる</button>';

    document.querySelectorAll(".theme-dot").forEach((d) => {
      d.onclick = () => {
        document.querySelectorAll(".theme-dot").forEach((x) => x.classList.remove("sel"));
        d.classList.add("sel");
        document.body.dataset.theme = d.dataset.t;
      };
    });
    document.getElementById("save-btn").onclick = () => {
      s.name = document.getElementById("set-name").value.trim();
      s.theme = document.querySelector(".theme-dot.sel").dataset.t;
      s.newPerDay = Number(document.getElementById("set-new").value);
      Store.save();
      toast("保存したよ ✅");
      this.go("home");
    };
    document.getElementById("exp-btn").onclick = () => {
      const data = Store.export();
      document.getElementById("io-area").value = data;
      if (navigator.clipboard) navigator.clipboard.writeText(data).then(() => toast("コピーしたよ 📋")).catch(() => toast("下の欄から手動でコピーしてね"));
      else toast("下の欄から手動でコピーしてね");
    };
    document.getElementById("imp-btn").onclick = () => {
      const v = document.getElementById("io-area").value.trim();
      if (!v) { toast("先にデータをペーストしてね"); return; }
      try {
        Store.import(v);
        document.body.dataset.theme = Store.state.theme;
        toast("読み込み完了 ✅");
        this.go("home");
      } catch (e) { toast("データの形式が正しくないみたい…"); }
    };
    document.getElementById("reset-btn").onclick = () => {
      if (confirm("本当に全データを消す？（XP・単語の記録がすべて消えます）") && confirm("最終確認: 取り消せません。リセットする？")) {
        Store.reset();
        location.reload();
      }
    };
    document.getElementById("back-btn").onclick = () => this.go("home");
  },

  // ---------- 初回セットアップ ----------
  onboarding() {
    screenEl.innerHTML =
      '<div class="card result-card pop" style="margin-top:30px">' +
        '<div class="result-emoji">⚔️</div>' +
        '<div class="result-title">EIGO QUEST</div>' +
        '<div class="result-msg">GMARCH合格をめざす英語クエストへようこそ！<br>毎日コツコツ、経験値をためて強くなろう。</div>' +
      "</div>" +
      '<div class="card">' +
        '<div class="field"><label>なまえ（ニックネーム）</label>' +
        '<input type="text" id="ob-name" maxlength="12" placeholder="例: みお"></div>' +
        '<div class="field"><label>すきな色をえらんでね</label><div class="theme-row">' +
          ["sakura", "sky", "mint", "lavender", "night"].map((t, i) =>
            '<div class="theme-dot' + (i === 0 ? " sel" : "") + '" data-t="' + t + '"></div>').join("") +
        "</div></div>" +
      "</div>" +
      '<button class="btn" id="ob-start">ぼうけんを始める ▶</button>';
    document.querySelectorAll(".theme-dot").forEach((d) => {
      d.onclick = () => {
        document.querySelectorAll(".theme-dot").forEach((x) => x.classList.remove("sel"));
        d.classList.add("sel");
        document.body.dataset.theme = d.dataset.t;
      };
    });
    document.getElementById("ob-start").onclick = () => {
      const s = Store.state;
      s.name = document.getElementById("ob-name").value.trim();
      s.theme = document.querySelector(".theme-dot.sel").dataset.t;
      s.onboarded = true;
      Store.save();
      confettiBurst();
      this.go("home");
    };
  },
};

// ===== 起動 =====
Store.load();
document.body.dataset.theme = Store.state.theme;
document.querySelectorAll(".tab").forEach((b) => { b.onclick = () => App.go(b.dataset.tab); });
if (Store.state.onboarded) App.go("home");
else App.onboarding();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

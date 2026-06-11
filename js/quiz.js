// ===== 共通UIヘルパー =====
const screenEl = document.getElementById("screen");

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let toastTimer = null;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
function confettiBurst() {
  const emojis = ["🎉", "✨", "⭐", "💮", "🌸", "🎊"];
  for (let i = 0; i < 18; i++) {
    const sp = document.createElement("span");
    sp.className = "confetti";
    sp.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    sp.style.left = Math.random() * 100 + "vw";
    sp.style.animationDelay = Math.random() * 0.5 + "s";
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 2300);
  }
}

// ===== クイズエンジン（単語・文法 共通） =====
const ALL_GRAMMAR = [].concat(GRAMMAR_1, GRAMMAR_2);

const Quiz = {
  s: null, // セッション

  // ---- 単語クエスト ----
  startVocab(mode) {
    const SESSION_LEN = 10;
    let pool = [];
    if (mode === "weak") {
      pool = shuffle(SRS.weakWords()).slice(0, SESSION_LEN).map((w) => ({ w, isNew: false, filler: false }));
      if (pool.length === 0) { toast("ニガテ単語はありません！すごい✨"); return; }
    } else {
      const due = shuffle(SRS.dueWords()).slice(0, SESSION_LEN).map((w) => ({ w, isNew: false, filler: false }));
      pool = due;
      if (pool.length < SESSION_LEN) {
        const newLeft = Math.max(0, Store.state.newPerDay - Store.day().nw);
        const news = SRS.newWords(Math.min(newLeft, SESSION_LEN - pool.length))
          .map((w) => ({ w, isNew: true, filler: false }));
        pool = pool.concat(news);
      }
      if (pool.length < SESSION_LEN) {
        const used = new Set(pool.map((x) => x.w.w));
        const fillers = shuffle(SRS.learnedWords().filter((w) => !used.has(w.w)))
          .slice(0, SESSION_LEN - pool.length)
          .map((w) => ({ w, isNew: false, filler: true }));
        pool = pool.concat(fillers);
      }
      if (pool.length < SESSION_LEN) {
        // 初日などまだ足りない場合は新規をさらに追加
        const used = new Set(pool.map((x) => x.w.w));
        const extra = SRS.newWords(SESSION_LEN * 2).filter((w) => !used.has(w.w))
          .slice(0, SESSION_LEN - pool.length)
          .map((w) => ({ w, isNew: true, filler: false }));
        pool = pool.concat(extra);
      }
      if (pool.length === 0) { toast("出題できる単語がありません"); return; }
    }
    const items = pool.map((x) => this.makeVocabItem(x));
    this.s = { kind: "vocab", mode, items, i: 0, ok: 0, combo: 0, maxCombo: 0, xp: 0, answered: false };
    this.render();
  },

  makeVocabItem(x) {
    const w = x.w;
    const r = Store.state.words[w.w];
    const reverse = r && r.reps >= 2 && Math.random() < 0.4; // 慣れてきたら日→英も
    // 同ティア・同品詞からダミー選択肢を選ぶ
    let cands = ALL_WORDS.filter((o) => o.w !== w.w && o.t === w.t && o.p === w.p);
    if (cands.length < 3) cands = ALL_WORDS.filter((o) => o.w !== w.w && o.t === w.t);
    if (cands.length < 3) cands = ALL_WORDS.filter((o) => o.w !== w.w);
    const seen = new Set([reverse ? w.w : w.m]);
    const distractors = [];
    for (const o of shuffle(cands)) {
      const v = reverse ? o.w : o.m;
      if (!seen.has(v)) { seen.add(v); distractors.push(v); }
      if (distractors.length >= 3) break;
    }
    const correct = reverse ? w.w : w.m;
    const choices = shuffle([correct].concat(distractors));
    return { type: "vocab", w, isNew: x.isNew, filler: x.filler, reverse, choices, a: choices.indexOf(correct) };
  },

  // ---- 文法クエスト ----
  startGrammar() {
    const SESSION_LEN = 5;
    const st = Store.state;
    const catErr = {};
    for (const c in st.gcat) {
      const g = st.gcat[c];
      catErr[c] = g.at > 0 ? (g.at - g.ok) / g.at : 0;
    }
    // 重み: 前回間違えた問題 > 未出題（苦手分野ほど優先） > 正解済み
    const weighted = ALL_GRAMMAR.map((q, i) => {
      const rec = st.gq[i];
      let wt;
      if (rec && rec.last === "ng") wt = 6;
      else if (!rec) wt = 3 * (1 + (catErr[q.cat] || 0) * 3);
      else wt = 1;
      return { i, q, wt };
    });
    const picked = [];
    let cands = weighted.slice();
    for (let n = 0; n < SESSION_LEN && cands.length > 0; n++) {
      const total = cands.reduce((s, x) => s + x.wt, 0);
      let r = Math.random() * total;
      let idx = 0;
      for (let k = 0; k < cands.length; k++) { r -= cands[k].wt; if (r <= 0) { idx = k; break; } }
      picked.push(cands[idx]);
      cands.splice(idx, 1);
    }
    const items = picked.map((x) => {
      const pairs = x.q.c.map((t, ci) => ({ t, ok: ci === x.q.a }));
      const sh = shuffle(pairs);
      return { type: "grammar", qi: x.i, q: x.q, choices: sh.map((p) => p.t), a: sh.findIndex((p) => p.ok) };
    });
    this.s = { kind: "grammar", mode: "normal", items, i: 0, ok: 0, combo: 0, maxCombo: 0, xp: 0, answered: false };
    this.render();
  },

  // ---- 描画 ----
  render() {
    const s = this.s;
    const it = s.items[s.i];
    const pct = Math.round((s.i / s.items.length) * 100);
    let qhtml;
    if (it.type === "vocab") {
      const w = it.w;
      qhtml = it.reverse
        ? '<div class="q-label">この意味の英単語は？' + (it.isNew ? " <span class='chip'>NEW</span>" : "") + "</div>" +
          '<div class="q-word small">' + esc(w.m) + "</div>"
        : '<div class="q-label">' + esc(w.p) + (it.isNew ? " <span class='chip'>NEW</span>" : "") + "</div>" +
          '<div class="q-word">' + esc(w.w) + "</div>";
    } else {
      qhtml = '<div class="q-cat"><span class="chip">' + esc(it.q.cat) + "</span></div>" +
        '<div class="q-sentence">' + esc(it.q.q).replace("___", "<b>（　　）</b>") + "</div>";
    }
    screenEl.innerHTML =
      '<div class="quiz-head">' +
        '<button class="btn ghost" style="width:auto;padding:4px 8px" id="quit-btn">✕</button>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="quiz-count">' + (s.i + 1) + "/" + s.items.length + "</span>" +
        '<span class="combo">' + (s.combo >= 2 ? "🔥x" + s.combo : "") + "</span>" +
      "</div>" +
      '<div class="card q-card pop">' + qhtml + "</div>" +
      '<div class="choices" id="choices">' +
        it.choices.map((c, i) => '<button class="choice" data-i="' + i + '">' + esc(c) + "</button>").join("") +
      "</div>" +
      '<div id="fb-area"></div>';
    document.getElementById("quit-btn").onclick = () => { if (confirm("クエストを中断する？")) App.go("home"); };
    document.querySelectorAll(".choice").forEach((b) => {
      b.onclick = () => this.answer(parseInt(b.dataset.i, 10));
    });
    s.answered = false;
  },

  answer(idx) {
    const s = this.s;
    if (s.answered) return;
    s.answered = true;
    const it = s.items[s.i];
    const correct = idx === it.a;

    // 採点表示
    document.querySelectorAll(".choice").forEach((b, i) => {
      if (i === it.a) b.classList.add("correct");
      else if (i === idx) b.classList.add("wrong");
      else b.classList.add("dim");
      b.disabled = true;
    });

    // 記録 + XP
    let gain;
    if (correct) {
      s.ok++;
      s.combo++;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      gain = (it.type === "vocab" ? 10 : 15) + Math.min(Math.max(s.combo - 1, 0), 5);
    } else {
      s.combo = 0;
      gain = it.type === "vocab" ? 2 : 3;
    }
    s.xp += gain;

    const d = Store.day();
    if (it.type === "vocab") {
      d.vq++;
      if (it.isNew) d.nw++;
      if (it.filler) {
        // 練習出題はSRS間隔を動かさない（間違えたらニガテ登録だけする）
        const r = SRS.rec(it.w.w);
        r.at++; if (correct) { r.ok++; } else { r.lap++; r.weak = true; r.ws = 0; r.due = dayNum(); r.iv = 0; r.reps = 0; }
        Store.save();
      } else {
        SRS.answer(it.w.w, correct);
      }
    } else {
      d.gq++;
      const st = Store.state;
      if (!st.gq[it.qi]) st.gq[it.qi] = { ok: 0, ng: 0, last: "" };
      const rec = st.gq[it.qi];
      if (!st.gcat[it.q.cat]) st.gcat[it.q.cat] = { at: 0, ok: 0 };
      st.gcat[it.q.cat].at++;
      if (correct) { rec.ok++; rec.last = "ok"; st.gcat[it.q.cat].ok++; }
      else { rec.ng++; rec.last = "ng"; }
    }
    const lvUp = Store.addXp(gain);

    // フィードバック表示
    let fb;
    if (it.type === "vocab") {
      const w = it.w;
      fb = '<div class="fb-title">' + (correct ? "⭕ 正解！ +" + gain + "XP" : "❌ ざんねん…") + "</div>" +
        "<b>" + esc(w.w) + "</b>（" + esc(w.p) + "）" + esc(w.m) +
        '<div class="fb-ex">' + esc(w.ex) + "<br>" + esc(w.xj) + "</div>";
    } else {
      const full = it.q.q.replace("___", it.q.c[it.q.a]);
      fb = '<div class="fb-title">' + (correct ? "⭕ 正解！ +" + gain + "XP" : "❌ ざんねん…") + "</div>" +
        "<b>" + esc(full) + "</b>" +
        '<div class="fb-ex">💡 ' + esc(it.q.e) + "</div>";
    }
    const last = s.i >= s.items.length - 1;
    document.getElementById("fb-area").innerHTML =
      '<div class="feedback pop ' + (correct ? "ok" : "ng") + '">' + fb + "</div>" +
      '<button class="btn" id="next-btn" style="margin-top:12px">' + (last ? "結果を見る" : "次へ ▶") + "</button>";
    document.getElementById("next-btn").onclick = () => this.next();
    if (lvUp) {
      confettiBurst();
      toast("🎉 レベルアップ！ Lv." + lvUp + "「" + Store.levelTitle(lvUp) + "」");
    }
  },

  next() {
    const s = this.s;
    s.i++;
    if (s.i >= s.items.length) this.finish();
    else this.render();
  },

  finish() {
    const s = this.s;
    Store.save();

    // デイリークエスト達成チェック
    const d = Store.day();
    let questCleared = false;
    if (Store.questDone() && !d.qb) {
      d.qb = 1;
      Store.addXp(50);
      questCleared = true;
    }
    if (s.ok === s.items.length && s.items.length >= 5) Store.addBadge("perfect");
    App.checkBadges();
    Store.save();

    const rate = s.ok / s.items.length;
    const emoji = rate === 1 ? "👑" : rate >= 0.8 ? "🌟" : rate >= 0.5 ? "💪" : "🌱";
    const msg = rate === 1 ? "パーフェクト！天才すぎる！"
      : rate >= 0.8 ? "すごい！その調子！"
      : rate >= 0.5 ? "いい感じ！まちがえた単語はニガテ帳で復習しよう"
      : "まちがえても大丈夫。明日また出てくるよ！";
    screenEl.innerHTML =
      '<div class="card result-card pop">' +
        '<div class="result-emoji">' + emoji + "</div>" +
        '<div class="result-title">クエスト完了！</div>' +
        '<div class="result-stats">' +
          '<div><div class="num">' + s.ok + "/" + s.items.length + '</div><div class="lbl">正解</div></div>' +
          '<div><div class="num">+' + s.xp + (questCleared ? "+50" : "") + '</div><div class="lbl">XP</div></div>' +
          '<div><div class="num">' + s.maxCombo + '</div><div class="lbl">最大コンボ</div></div>' +
        "</div>" +
        '<div class="result-msg">' + esc(msg) + "</div>" +
      "</div>" +
      (questCleared ? '<div class="card" style="text-align:center;font-weight:800">🏆 デイリークエスト達成！ +50XP</div>' : "") +
      '<button class="btn" id="again-btn">もう1クエスト</button>' +
      '<button class="btn sub" id="home-btn">ホームへ</button>';
    if (questCleared) confettiBurst();
    document.getElementById("again-btn").onclick = () => {
      if (s.kind === "vocab") this.startVocab(s.mode); else this.startGrammar();
    };
    document.getElementById("home-btn").onclick = () => App.go("home");
  },
};

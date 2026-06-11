// ===== 長文速読トレーニング =====
// 読む速さ(WPM)を計測 → 内容理解クイズ3問。GMARCHの長文は速く正確に読む力が命。

const Reader = {
  s: null,

  list() {
    const st = Store.state;
    screenEl.innerHTML =
      '<div class="screen-title">📰 速読トレーニング<small>WPM = 1分間に読める語数</small></div>' +
      READINGS.map((r, i) => {
        const rec = st.reads[i];
        return '<div class="card read-item" data-i="' + i + '" style="cursor:pointer">' +
          '<div class="info"><div class="t">' + esc(r.title) + "</div>" +
          '<div class="m">' + esc(r.level) + " ・ " + r.wc + " words</div></div>" +
          '<div class="wpm">' + (rec ? "🏃 " + rec.wpm + " wpm<br>📖 " + rec.score + "/3" : "未挑戦") + "</div>" +
        "</div>";
      }).join("") +
      '<div class="card" style="font-size:13px;color:var(--sub)">💡 入試長文の目安は <b>80〜120wpm</b>。読み終えたら内容クイズで理解度もチェック！</div>';
    document.querySelectorAll(".read-item").forEach((el) => {
      el.onclick = () => this.intro(parseInt(el.dataset.i, 10));
    });
  },

  intro(i) {
    const r = READINGS[i];
    screenEl.innerHTML =
      '<div class="card q-card pop">' +
        '<div class="result-emoji">📰</div>' +
        '<div class="result-title">' + esc(r.title) + "</div>" +
        '<div class="result-msg">' + esc(r.level) + " ・ " + r.wc + " words ・ 設問3問</div>" +
        '<div class="result-msg" style="margin-top:10px">スタートと同時にタイマーが動くよ。<br>読み終わったらすぐボタンを押してね！</div>' +
      "</div>" +
      '<button class="btn" id="start-btn">▶ 読みはじめる</button>' +
      '<button class="btn ghost" id="back-btn">もどる</button>';
    document.getElementById("start-btn").onclick = () => this.startReading(i);
    document.getElementById("back-btn").onclick = () => this.list();
  },

  startReading(i) {
    const r = READINGS[i];
    this.s = { ri: i, t0: Date.now(), qi: 0, ok: 0, xp: 0, timer: null };
    screenEl.innerHTML =
      '<div class="read-timer" id="rtimer">⏱ 0:00</div>' +
      '<div class="card"><div class="read-text">' + esc(r.text) + "</div></div>" +
      '<button class="btn" id="done-btn">✋ 読み終わった！</button>';
    window.scrollTo(0, 0);
    this.s.timer = setInterval(() => {
      const sec = Math.floor((Date.now() - this.s.t0) / 1000);
      const el = document.getElementById("rtimer");
      if (el) el.textContent = "⏱ " + Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
    }, 1000);
    document.getElementById("done-btn").onclick = () => {
      clearInterval(this.s.timer);
      const sec = (Date.now() - this.s.t0) / 1000;
      this.s.wpm = Math.min(999, Math.round(r.wc / (sec / 60)));
      this.question();
    };
  },

  question() {
    const s = this.s;
    const r = READINGS[s.ri];
    const q = r.qs[s.qi];
    screenEl.innerHTML =
      '<div class="quiz-head">' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round((s.qi / r.qs.length) * 100) + '%"></div></div>' +
        '<span class="quiz-count">Q' + (s.qi + 1) + "/" + r.qs.length + "</span>" +
      "</div>" +
      '<div class="card q-card pop"><div class="q-sentence">' + esc(q.q) + "</div></div>" +
      '<div class="choices">' +
        q.c.map((c, i) => '<button class="choice" data-i="' + i + '">' + esc(c) + "</button>").join("") +
      "</div>" +
      '<div id="fb-area"></div>';
    let answered = false;
    document.querySelectorAll(".choice").forEach((b) => {
      b.onclick = () => {
        if (answered) return;
        answered = true;
        const idx = parseInt(b.dataset.i, 10);
        const correct = idx === q.a;
        document.querySelectorAll(".choice").forEach((bb, i) => {
          if (i === q.a) bb.classList.add("correct");
          else if (i === idx) bb.classList.add("wrong");
          else bb.classList.add("dim");
          bb.disabled = true;
        });
        if (correct) { s.ok++; s.xp += 10; Store.addXp(10); }
        else { s.xp += 2; Store.addXp(2); }
        const last = s.qi >= r.qs.length - 1;
        document.getElementById("fb-area").innerHTML =
          '<div class="feedback pop ' + (correct ? "ok" : "ng") + '">' +
            '<div class="fb-title">' + (correct ? "⭕ 正解！" : "❌ ざんねん…") + "</div>" +
            '<div class="fb-ex">💡 ' + esc(q.e) + "</div></div>" +
          '<button class="btn" id="next-btn" style="margin-top:12px">' + (last ? "結果を見る" : "次へ ▶") + "</button>";
        document.getElementById("next-btn").onclick = () => {
          s.qi++;
          if (s.qi >= r.qs.length) this.finish();
          else this.question();
        };
      };
    });
  },

  finish() {
    const s = this.s;
    const r = READINGS[s.ri];
    s.xp += 20;
    Store.addXp(20); // 完走ボーナス
    Store.day().rd++;
    const st = Store.state;
    const prev = st.reads[s.ri];
    st.reads[s.ri] = {
      wpm: prev ? Math.max(prev.wpm, s.wpm) : s.wpm,
      score: prev ? Math.max(prev.score, s.ok) : s.ok,
      count: (prev ? prev.count : 0) + 1,
    };
    App.checkBadges();
    Store.save();
    const speedMsg = s.wpm >= 120 ? "入試本番レベルの速さ！" : s.wpm >= 80 ? "入試で戦える速さ！" : "焦らなくてOK。読むほど速くなるよ";
    const newBest = prev && s.wpm > prev.wpm;
    screenEl.innerHTML =
      '<div class="card result-card pop">' +
        '<div class="result-emoji">🏁</div>' +
        '<div class="result-title">読了！</div>' +
        '<div class="result-stats">' +
          '<div><div class="num">' + s.wpm + '</div><div class="lbl">WPM' + (newBest ? " 🆕自己ベスト" : "") + '</div></div>' +
          '<div><div class="num">' + s.ok + "/" + r.qs.length + '</div><div class="lbl">理解度</div></div>' +
          '<div><div class="num">+' + s.xp + '</div><div class="lbl">XP</div></div>' +
        "</div>" +
        '<div class="result-msg">' + esc(speedMsg) + "</div>" +
      "</div>" +
      '<button class="btn" id="list-btn">他の長文を読む</button>' +
      '<button class="btn sub" id="home-btn">ホームへ</button>';
    document.getElementById("list-btn").onclick = () => this.list();
    document.getElementById("home-btn").onclick = () => App.go("home");
  },
};

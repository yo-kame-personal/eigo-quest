// ===== 単語の間隔反復（SM-2簡易版） =====
// 正解するたびに出題間隔が 1日→3日→約2.5倍… と伸び、
// 間違えると間隔リセット + ニガテ(weak)フラグが付く。

const ALL_WORDS = [].concat(WORDS_1, WORDS_2, WORDS_3, WORDS_4, WORDS_5, WORDS_6);
const WORD_BY_KEY = {};
ALL_WORDS.forEach((w) => { WORD_BY_KEY[w.w] = w; });

const SRS = {
  rec(word) {
    const s = Store.state;
    if (!s.words[word]) {
      s.words[word] = { ef: 250, iv: 0, due: 0, reps: 0, lap: 0, weak: false, ws: 0, at: 0, ok: 0 };
    }
    return s.words[word];
  },

  has(word) { return !!Store.state.words[word]; },

  answer(word, correct) {
    const r = this.rec(word);
    r.at++;
    if (correct) {
      r.ok++;
      r.reps++;
      if (r.reps === 1) r.iv = 1;
      else if (r.reps === 2) r.iv = 3;
      else r.iv = Math.round(r.iv * r.ef / 100);
      if (r.iv > 120) r.iv = 120;
      r.ef = Math.min(280, r.ef + 4);
      r.due = dayNum() + r.iv;
      if (r.weak) {
        r.ws++;
        if (r.ws >= 2) { r.weak = false; r.ws = 0; }
      }
    } else {
      r.lap++;
      r.reps = 0;
      r.iv = 0;
      r.due = dayNum();
      r.ef = Math.max(130, r.ef - 20);
      r.weak = true;
      r.ws = 0;
    }
    Store.save();
  },

  // 今日復習すべき単語（学習済みで期限到来）
  dueWords() {
    const t = dayNum();
    return ALL_WORDS.filter((w) => {
      const r = Store.state.words[w.w];
      return r && r.at > 0 && r.due <= t;
    });
  },

  // まだ一度も出題していない単語（収録順 = 基礎から）
  newWords(limit) {
    const out = [];
    for (const w of ALL_WORDS) {
      if (!Store.state.words[w.w]) {
        out.push(w);
        if (out.length >= limit) break;
      }
    }
    return out;
  },

  weakWords() {
    return ALL_WORDS.filter((w) => {
      const r = Store.state.words[w.w];
      return r && r.weak;
    });
  },

  learnedWords() {
    return ALL_WORDS.filter((w) => {
      const r = Store.state.words[w.w];
      return r && r.at > 0;
    });
  },

  // マスター = 出題間隔が21日以上に育った単語
  masteredCount() {
    let n = 0;
    for (const k in Store.state.words) {
      if (Store.state.words[k].iv >= 21) n++;
    }
    return n;
  },
};

// ===== 状態管理（localStorage） =====
const STORE_KEY = "eigoquest_v1";

function dayNum() {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}
function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

const Store = {
  state: null,

  defaults() {
    return {
      v: 1,
      name: "",
      theme: "sakura",
      newPerDay: 10,
      onboarded: false,
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastActive: "",       // 最後にXPを獲得した日（streak判定用）
      days: {},             // "YYYY-MM-DD" -> {xp, vq, gq, rd, nw}
      words: {},            // 単語 -> SRSレコード
      gq: {},               // 文法問題index -> {ok, ng, last}
      gcat: {},             // 文法分野 -> {at, ok}
      reads: {},            // 長文index -> {wpm, score, count}
      badges: [],
    };
  },

  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { s = null; }
    this.state = Object.assign(this.defaults(), s || {});
    return this.state;
  },

  save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch (e) {}
  },

  day(date) {
    const k = date || todayStr();
    if (!this.state.days[k]) this.state.days[k] = { xp: 0, vq: 0, gq: 0, rd: 0, nw: 0 };
    return this.state.days[k];
  },

  // XP加算 + ストリーク更新。戻り値: レベルアップしたら新レベル、それ以外はnull
  addXp(n) {
    const before = this.level().lv;
    const today = todayStr();
    if (this.state.lastActive !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const p = (x) => String(x).padStart(2, "0");
      const yest = y.getFullYear() + "-" + p(y.getMonth() + 1) + "-" + p(y.getDate());
      this.state.streak = (this.state.lastActive === yest) ? this.state.streak + 1 : 1;
      if (this.state.streak > this.state.bestStreak) this.state.bestStreak = this.state.streak;
      this.state.lastActive = today;
    }
    this.state.xp += n;
    this.day().xp += n;
    this.save();
    const after = this.level().lv;
    return after > before ? after : null;
  },

  // レベル計算: Lv n→n+1 に必要なXPは 100 + 60*(n-1)
  level() {
    let lv = 1, rest = this.state.xp;
    let need = 100;
    while (rest >= need) { rest -= need; lv++; need = 100 + 60 * (lv - 1); }
    return { lv: lv, cur: rest, need: need };
  },

  levelTitle(lv) {
    const t = [
      [1, "見習い冒険者"], [3, "単語ハンター"], [5, "文法ナイト"],
      [8, "長文スレイヤー"], [11, "英語の賢者"], [14, "GMARCHチャレンジャー"],
      [18, "GMARCH覇者"], [22, "伝説の受験生"],
    ];
    let title = t[0][1];
    for (const [n, name] of t) { if (lv >= n) title = name; }
    return title;
  },

  // デイリークエスト: 単語10問 / 文法5問 / 長文1本(任意枠は単語+10)
  questGoals() { return { vq: 10, gq: 5 }; },
  questDone() {
    const d = this.day(), g = this.questGoals();
    return d.vq >= g.vq && d.gq >= g.gq;
  },

  addBadge(id) {
    if (!this.state.badges.includes(id)) {
      this.state.badges.push(id);
      this.save();
      return true;
    }
    return false;
  },

  export() { return JSON.stringify(this.state); },
  import(json) {
    const s = JSON.parse(json);
    if (!s || typeof s !== "object" || typeof s.xp !== "number") throw new Error("bad data");
    this.state = Object.assign(this.defaults(), s);
    this.save();
  },
  reset() {
    this.state = this.defaults();
    this.save();
  },
};

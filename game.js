// DINOV v0.4.0 — 2026-12-01
// DINOV: Olmos Ovchisi — o'yin dvigateli (4-bosqich: APK)
"use strict";

/* ===================== 1. CONFIG ===================== */
const CONFIG = {
  VERSION: "v0.4.0",
  DATE: "2026-12-01",
  TILE: 16,
  VIEW_W: 10,
  VIEW_H: 12,
  HUD_H: 16,
  LOGIC_W: 160,
  LOGIC_H: 208,
  TICK_MS: 150,
  PUSH_DELAY: 2,
  CRUMBLE_TICKS: 3,
  T_PERIOD: 10,
  T_WARN: 2,            // vaqtli tikan chiqishidan necha tick oldin ogohlantiradi
  MAX_HEARTS: 3,
  ENEMY_STEP: 2,        // dushman necha tickda 1 katak yuradi
  CHEST_VALUE: 5,       // sandiq = 5 ko'k olmos
  HURT_TICKS: 8,        // zarbadan keyin snapshot tiklanguncha (tick)
  MAX_FRAME_MS: 250,    // fondan qaytganda "sakrash" bo'lmasin
  CAM_LERP: 0.2,        // kamera silliqligi (har kadrda)
  DPAD_DEAD: 0.12,      // D-pad markazidagi o'lik zona (o'lchamiga nisbatan)
  DEBUG_TAPS: 5,        // versiya yozuviga necha marta teginsa debug yoqiladi
  TOAST_MS: 1500,
  BLINK_MS: 500,
  SPARKLE_MS: 1400,
  FLAME_MS: 160,
  FX_MS: 360,
  FONT_H: 5,
  // Tosh Kobra (GDD 7)
  KOBRA: {
    HP: 3,
    LEN: 3,                    // bosh + 2 bo'g'in
    STEP: [4, 3, 2],           // necha tickda 1 katak (har zarbadan keyin tezlashadi)
    SPIT: [26, 20, 14],        // zahar tupurish oralig'i (tick)
    HURT_TICKS: 10,            // zarbadan keyin daxlsizlik
  },
  // Ovoz
  VOL_SFX: 0.5,
  VOL_MUSIC: 0.22,
  MUSIC_LOOKAHEAD: 0.12,       // sekund
  MUSIC_TIMER_MS: 30,
  VIBRO_SHORT: 25,
  VIBRO_LONG: 120,
  COLORS: {
    bg: "#0A0A0A", neon: "#39FF14", text: "#F2F2F2", heart: "#FF3B3B",
    blue: "#3EC8FF", red: "#FF2E63", gold: "#FFC83D", dim: "#6A6A6A",
    silver: "#C8D0D8", thread: "#C8C8C8", locked: "#2A2A2A",
    panel: "rgba(10,10,10,0.88)", shade: "rgba(0,0,0,0.55)", hurt: "rgba(255,59,59,0.25)",
    grid: "rgba(255,255,255,0.12)", error: "#FF5555", btn: "#141414",
  },
};

/* ===================== 2. TEXT ===================== */
const TEXT = {
  title: "DINOV",
  subtitle: "OLMOS OVCHISI",
  tapToStart: "Boshlash uchun teging",
  tapToPlay: "O'ynash uchun teging",
  tapNext: "Davom etish uchun teging",
  skipStory: "O'tkazish >>",
  // bosh menyu
  cont: "Davom etish",
  newGame: "Yangi o'yin",
  levels: "Levellar",
  settings: "Sozlamalar",
  back: "< Orqaga",
  newGameAsk: "Progress o'chadi. Yangidan boshlaysizmi?",
  resetAsk: "Butun progress o'chiriladi. Ishonchingiz komilmi?",
  yesBtn: "Ha",
  noBtn: "Yo'q",
  // xarita
  worldMap: "Dunyo xaritasi",
  worlds: ["Yashil Ibodatxona", "Temir Qal'a", "Muz Cho'qqisi"],
  soon: "Tez orada",
  locked: "Yopiq",
  // sozlamalar
  sound: "Ovoz",
  music: "Musiqa",
  vibro: "Vibratsiya",
  on: "yoniq",
  off: "o'chiq",
  resetProgress: "Progressni o'chirish",
  progressReset: "Progress o'chirildi",
  // pauza va o'yin
  pause: "Pauza",
  resume: "Davom etish",
  fromCheckpoint: "Checkpointdan qayta",
  restart: "Levelni qayta boshlash",
  toMenu: "Menyuga chiqish",
  won: "Level tugadi!",
  bossWon: "Kobra yengildi!",
  diamonds: "Olmoslar",
  redGem: "Qizil olmos",
  yes: "bor",
  no: "yo'q",
  time: "Vaqt",
  deaths: "O'limlar",
  next: "Keyingi level",
  lost: "Yutqazdingiz",
  retry: "Qayta urinish",
  menu: "Menyu",
  end1: "1-dunyo tugadi!",
  end2: "2-dunyo tez orada.",
  exitOpen: "Eshik ochildi!",
  checkpoint: "Checkpoint!",
  gotKey: "Kalit olindi",
  gotPick: "Kirka topildi!",
  gotHeart: "+1 yurak",
  gotChest: "Sandiq: +5 olmos",
  needKey: "Bu eshikka kalit kerak",
  bossHit: "Zarba!",
  newStones: "Yangi toshlar!",
  debugOn: "Debug yoqildi",
  debugOff: "Debug o'chdi",
  errors: "Xatolar",
  skip: ">>",
  v: {
    rows: "Qatorlar uzunligi har xil",
    border: "Chegara to'liq # emas",
    unknown: "Noma'lum belgi",
    size: "O'lcham qoidaga mos emas",
    count: "soni noto'g'ri",
    need: "need juda katta (zaxira olmos yo'q)",
    unstable: "Boshlanishda beqaror tosh",
    keys: "Kalitlar eshiklardan kam",
    pTop: "P tepasida tosh bor",
    pEnemy: "P yonida (4 katak) dushman bor",
  },
};

/* ===================== 3. Save ===================== */
const SAVE_KEY = "dinov_save_v1";

const Save = {
  data: null,

  fresh() {
    return {
      version: 1,
      current: LEVELS.length ? LEVELS[0].id : "1-1",
      hasPickaxe: false,
      levels: {},
      seenStory: [],
      settings: { sound: true, music: true, vibro: true },
    };
  },

  load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { raw = null; }
    this.data = this.migrate(raw);
  },

  // eski/buzilgan saqlashni yangi tuzilmaga o'tkazish (o'chirmasdan)
  migrate(d) {
    const f = this.fresh();
    if (!d || typeof d !== "object") return f;
    if (typeof d.current === "string") f.current = d.current;
    f.hasPickaxe = !!d.hasPickaxe;
    if (d.levels && typeof d.levels === "object") f.levels = d.levels;
    if (Array.isArray(d.seenStory)) f.seenStory = d.seenStory.filter((s) => typeof s === "string");
    if (d.settings && typeof d.settings === "object") {
      for (const k in f.settings) {
        if (typeof d.settings[k] === "boolean") f.settings[k] = d.settings[k];
      }
    }
    return f;
  },

  write() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* xotira yopiq */ }
  },

  level(id) {
    return this.data.levels[id] || null;
  },

  isDone(id) {
    const l = this.level(id);
    return !!(l && l.done);
  },

  // natijani eng yaxshisi bilan birlashtirish
  levelDone(id, res) {
    const old = this.level(id) || { done: false, stars: 0, blue: 0, red: false, bestTime: null };
    this.data.levels[id] = {
      done: true,
      stars: Math.max(old.stars || 0, res.stars),
      blue: Math.max(old.blue || 0, res.blue),
      red: !!(old.red || res.red),
      bestTime: old.bestTime == null ? res.sec : Math.min(old.bestTime, res.sec),
    };
    this.write();
  },

  seen(id) {
    return this.data.seenStory.indexOf(id) >= 0;
  },

  markSeen(id) {
    if (!this.seen(id)) { this.data.seenStory.push(id); this.write(); }
  },

  hasProgress() {
    return Object.keys(this.data.levels).length > 0 || this.data.seenStory.length > 0;
  },

  // sozlamalar saqlanadi, qolgani o'chadi
  resetProgress() {
    const settings = this.data.settings;
    this.data = this.fresh();
    this.data.settings = settings;
    this.write();
  },

  setting(k) {
    return !!this.data.settings[k];
  },

  toggle(k) {
    this.data.settings[k] = !this.data.settings[k];
    this.write();
  },
};

/* ===================== 4. Input ===================== */
const DIRS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

const Input = {
  keys: [],          // bosib turilgan klaviatura yo'nalishlari (oxirgisi ustun)
  dpadDir: null,     // D-pad bosib turilgan yo'nalish
  dpadPointer: null,
  pending: null,     // qisqa teginish yo'qolmasin
  arrows: {},

  init() {
    const pad = document.getElementById("dpad");
    ["up", "down", "left", "right"].forEach((d) => {
      this.arrows[d] = document.getElementById("a_" + d);
    });
    pad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.dpadPointer = e.pointerId;
      try { pad.setPointerCapture(e.pointerId); } catch (err) { /* e'tiborsiz */ }
      this.updateDpad(pad, e);
    });
    pad.addEventListener("pointermove", (e) => {
      if (e.pointerId === this.dpadPointer) this.updateDpad(pad, e);
    });
    const release = (e) => {
      if (e.pointerId !== this.dpadPointer) return;
      this.dpadPointer = null;
      this.setDpad(null);
    };
    pad.addEventListener("pointerup", release);
    pad.addEventListener("pointercancel", release);
    pad.addEventListener("lostpointercapture", release);

    const act = document.getElementById("act");
    act.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      Game.action();
    });

    const cv = document.getElementById("screen");
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * CONFIG.LOGIC_W;
      const y = ((e.clientY - r.top) / r.height) * CONFIG.LOGIC_H;
      Game.tap(x, y);
    });

    const keyDir = {
      ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
      KeyW: "up", KeyS: "down", KeyA: "left", KeyD: "right",
    };
    window.addEventListener("keydown", (e) => {
      const d = keyDir[e.code];
      if (d) {
        e.preventDefault();
        if (!this.keys.includes(d)) {
          this.keys.push(d);
          this.pending = d;
        }
        Game.anyKey();
        return;
      }
      if (e.code === "Space") { e.preventDefault(); Game.action(); }
      else if (e.code === "Escape" || e.code === "KeyP") { e.preventDefault(); Game.back(); }
      else if (e.code === "Enter") { e.preventDefault(); Game.confirm(); }
      else if (e.code === "KeyN" && Game.debug) { Game.skipLevel(); }
    });
    window.addEventListener("keyup", (e) => {
      const d = keyDir[e.code];
      if (d) this.keys = this.keys.filter((k) => k !== d);
    });
    window.addEventListener("blur", () => this.clear());
    pad.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("contextmenu", (e) => e.preventDefault());
  },

  updateDpad(pad, e) {
    const r = pad.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    let d = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > CONFIG.DPAD_DEAD) {
      if (Math.abs(dx) > Math.abs(dy)) d = dx > 0 ? "right" : "left";
      else d = dy > 0 ? "down" : "up";
    }
    this.setDpad(d);
  },

  setDpad(d) {
    if (d === this.dpadDir) return;
    this.dpadDir = d;
    if (d) {
      this.pending = d;
      Game.anyKey();
    }
    for (const k in this.arrows) {
      if (this.arrows[k]) this.arrows[k].classList.toggle("on", k === d);
    }
  },

  // hozir bosib turilgan yo'nalish
  held() {
    return this.dpadDir || this.keys[this.keys.length - 1] || null;
  },

  // tick uchun yo'nalish: bosib turilgan yoki qisqa teginish
  take() {
    const d = this.held() || this.pending;
    this.pending = null;
    return d;
  },

  clear() {
    this.keys.length = 0;
    this.pending = null;
    this.dpadPointer = null;
    this.setDpad(null);
  },
};

/* ===================== 5. Audio ===================== */
// Effektlar: [to'lqin, boshlang'ich Hz, oxirgi Hz, davomiylik s, balandlik, kechikish s]
// "noise" — shovqin (filtr chastotasi ikkinchi son).
const SFX = {
  step:   [["triangle", 140, 110, 0.04, 0.15, 0]],
  dig:    [["noise", 1400, 0, 0.07, 0.35, 0]],
  push:   [["square", 90, 70, 0.10, 0.25, 0]],
  land:   [["noise", 500, 0, 0.12, 0.6, 0], ["triangle", 90, 45, 0.12, 0.5, 0]],
  roll:   [["triangle", 160, 120, 0.08, 0.3, 0]],
  blue:   [["square", 1320, 1320, 0.05, 0.3, 0], ["square", 1760, 1760, 0.08, 0.3, 0.05]],
  red:    [["square", 880, 880, 0.07, 0.3, 0], ["square", 1175, 1175, 0.07, 0.3, 0.07], ["square", 1760, 1760, 0.14, 0.3, 0.14]],
  key:    [["triangle", 1047, 1047, 0.06, 0.4, 0], ["triangle", 1568, 1568, 0.1, 0.4, 0.06]],
  door:   [["square", 220, 330, 0.12, 0.3, 0], ["noise", 800, 0, 0.1, 0.2, 0.05]],
  locked: [["square", 110, 100, 0.12, 0.25, 0]],
  open:   [["square", 523, 523, 0.08, 0.3, 0], ["square", 659, 659, 0.08, 0.3, 0.08], ["square", 784, 784, 0.16, 0.3, 0.16]],
  checkpoint: [["triangle", 392, 784, 0.25, 0.4, 0], ["noise", 3000, 0, 0.2, 0.15, 0]],
  heart:  [["triangle", 660, 990, 0.15, 0.4, 0]],
  chest:  [["square", 784, 784, 0.06, 0.3, 0], ["square", 988, 988, 0.06, 0.3, 0.06], ["square", 1319, 1319, 0.12, 0.3, 0.12]],
  pick:   [["square", 523, 1047, 0.2, 0.3, 0]],
  break:  [["noise", 900, 0, 0.18, 0.6, 0], ["square", 120, 60, 0.1, 0.3, 0]],
  crumble:[["noise", 600, 0, 0.2, 0.4, 0]],
  kill:   [["square", 440, 110, 0.2, 0.35, 0]],
  hurt:   [["square", 300, 80, 0.3, 0.45, 0]],
  lose:   [["triangle", 392, 392, 0.2, 0.4, 0], ["triangle", 330, 330, 0.2, 0.4, 0.2], ["triangle", 262, 196, 0.45, 0.4, 0.4]],
  win:    [["square", 523, 523, 0.1, 0.3, 0], ["square", 659, 659, 0.1, 0.3, 0.1], ["square", 784, 784, 0.1, 0.3, 0.2], ["square", 1047, 1047, 0.3, 0.3, 0.3]],
  spit:   [["triangle", 700, 1200, 0.1, 0.25, 0]],
  bossHit:[["square", 200, 60, 0.35, 0.5, 0], ["noise", 700, 0, 0.3, 0.5, 0]],
  bossDie:[["square", 300, 40, 0.8, 0.5, 0], ["noise", 400, 0, 0.8, 0.5, 0.1]],
  newStones: [["noise", 2000, 0, 0.3, 0.25, 0]],
  click:  [["square", 660, 660, 0.03, 0.2, 0]],
};

// Musiqa: MIDI notalar, 0 = pauza. Har qadam = 1/8 nota. Original ohanglar.
const SONGS = {
  menu: {
    bpm: 96, lead: "triangle", bass: "triangle",
    notes: [69, 0, 72, 0, 76, 0, 74, 72, 69, 0, 0, 0, 67, 0, 69, 0, 72, 0, 74, 0, 76, 0, 79, 76, 74, 0, 0, 0, 72, 0, 0, 0],
    bassNotes: [45, 0, 0, 0, 52, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0, 40, 0, 0, 0, 47, 0, 0, 0],
  },
  world1: {
    bpm: 128, lead: "square", bass: "triangle",
    notes: [69, 0, 72, 74, 76, 0, 74, 72, 69, 0, 67, 69, 72, 0, 0, 0, 69, 0, 72, 74, 76, 79, 76, 74, 72, 0, 74, 72, 69, 0, 0, 0,
            76, 0, 79, 0, 81, 0, 79, 76, 74, 0, 72, 74, 76, 0, 0, 0, 72, 0, 74, 0, 72, 69, 67, 0, 69, 0, 0, 0, 0, 0, 0, 0],
    bassNotes: [45, 0, 57, 0, 45, 0, 57, 0, 41, 0, 53, 0, 41, 0, 53, 0, 43, 0, 55, 0, 43, 0, 55, 0, 40, 0, 52, 0, 40, 0, 52, 0,
                45, 0, 57, 0, 45, 0, 57, 0, 41, 0, 53, 0, 41, 0, 53, 0, 43, 0, 55, 0, 40, 0, 52, 0, 45, 0, 45, 0, 45, 0, 0, 0],
  },
  boss: {
    bpm: 150, lead: "square", bass: "square",
    notes: [64, 0, 64, 67, 64, 0, 62, 60, 59, 0, 60, 62, 64, 0, 0, 0, 64, 0, 64, 67, 70, 0, 69, 67, 64, 0, 62, 0, 64, 0, 0, 0],
    bassNotes: [40, 40, 0, 40, 40, 0, 40, 0, 36, 36, 0, 36, 38, 0, 38, 0, 40, 40, 0, 40, 40, 0, 40, 0, 43, 0, 42, 0, 40, 0, 0, 0],
  },
};

const Sound = {
  ctx: null,
  master: null,
  noiseBuf: null,

  // Android: AudioContext faqat birinchi teginishdan keyin
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 0.5);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    Music.kick();
  },

  suspend() {
    if (this.ctx && this.ctx.state === "running") this.ctx.suspend().catch(() => {});
  },

  // bitta tovush: oscillator + gain konverti
  tone(type, f0, f1, dur, vol, when, dest) {
    const c = this.ctx;
    const t = c.currentTime + when;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(dest || this.master);
    if (type === "noise") {
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = c.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.value = f0;
      src.connect(flt);
      flt.connect(g);
      src.start(t);
      src.stop(t + dur + 0.02);
      return;
    }
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.02);
  },

  play(name) {
    if (!this.ctx || this.ctx.state !== "running" || !Save.setting("sound")) return;
    const parts = SFX[name];
    if (!parts) return;
    for (const p of parts) this.tone(p[0], p[1], p[2], p[3], p[4] * CONFIG.VOL_SFX, p[5]);
  },

  vibrate(ms) {
    if (!Save.setting("vibro") || !navigator.vibrate) return;
    try { navigator.vibrate(ms); } catch (e) { /* e'tiborsiz */ }
  },
};

// Oddiy sekvenser (oldindan rejalashtirish bilan)
const Music = {
  song: null,
  name: null,
  step: 0,
  nextTime: 0,
  timer: null,
  bus: null,

  midi(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  },

  // qaysi ohang chalinishi kerak (null — jimlik)
  want(name) {
    this.name = name;
    this.kick();
  },

  kick() {
    const c = Sound.ctx;
    const on = this.name && Save.data && Save.setting("music") && c;
    if (!on) { this.stop(); return; }
    if (this.song === SONGS[this.name] && this.timer) return;
    this.stop();
    this.song = SONGS[this.name];
    if (!this.song) return;
    this.bus = c.createGain();
    this.bus.gain.value = CONFIG.VOL_MUSIC;
    this.bus.connect(Sound.master);
    this.step = 0;
    this.nextTime = c.currentTime + 0.05;
    this.timer = setInterval(() => this.schedule(), CONFIG.MUSIC_TIMER_MS);
  },

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.bus) {
      try { this.bus.disconnect(); } catch (e) { /* e'tiborsiz */ }
    }
    this.bus = null;
    this.song = null;
  },

  schedule() {
    const c = Sound.ctx;
    if (!c || !this.song || c.state !== "running") return;
    const s = this.song;
    const stepDur = 60 / s.bpm / 2;
    while (this.nextTime < c.currentTime + CONFIG.MUSIC_LOOKAHEAD) {
      const when = this.nextTime - c.currentTime;
      const n = s.notes[this.step % s.notes.length];
      const b = s.bassNotes[this.step % s.bassNotes.length];
      if (n) Sound.tone(s.lead, this.midi(n), 0, stepDur * 0.9, 0.35, Math.max(0, when), this.bus);
      if (b) Sound.tone(s.bass, this.midi(b), 0, stepDur * 0.95, 0.5, Math.max(0, when), this.bus);
      this.step++;
      this.nextTime += stepDur;
    }
  },
};


/* ===================== 6. Sprites — sprites.js faylida ===================== */

/* ===================== 7. Level ===================== */
const Level = {
  KNOWN: "#%.:O*RPECt^=kKjJTH$SXFLGpVNIZ",
  ROUND: "O*R",
  ENEMIES: "SXN",

  // xaritadan o'yin holati. hasPick — kirka oldingi leveldan bor
  parse(level, hasPick) {
    const h = level.map.length;
    const w = level.map[0].length;
    const grid = new Array(w * h);
    const enemies = [];
    let boss = null;
    let px = 1;
    let py = 1;
    let totalBlue = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let ch = level.map[y][x];
        if (ch === "P") { px = x; py = y; ch = "."; }
        else if (ch === "S") { enemies.push(this.enemy("S", x, y, 1, 0)); ch = "."; }
        else if (ch === "X") { enemies.push(this.enemy("X", x, y, 0, 1)); ch = "."; }
        else if (ch === "Z") { boss = this.boss(level.boss, x, y); ch = "."; }
        if (ch === "*") totalBlue++;
        if (ch === "$") totalBlue += CONFIG.CHEST_VALUE;
        grid[y * w + x] = ch;
      }
    }
    return {
      level, w, h, grid, enemies,
      falling: new Uint8Array(w * h),
      moveFrom: new Int32Array(w * h).fill(-1),
      px, py, fromX: px, fromY: py,
      facing: "down",
      pushCount: 0, pushDir: null, pushing: false,
      moved: false, steps: 0, swing: false,
      t: 0,                 // dunyo tick hisoblagichi (vaqtli tikanlar)
      crumble: [],          // { i, at } — yiqiluvchi pol
      keysS: 0, keysG: 0, pick: !!hasPick,
      blue: 0, red: false, totalBlue,
      exitOpen: !level.boss && level.need <= 0,
      boss,
      shots: [],            // boss tupugi (yuqoriga uchadi)
      stoneSpots: boss ? this.stoneSpots(level.map, w, h) : [],
      won: false,
      fx: [],
    };
  },

  // Tosh Kobra (GDD 7): pastki yo'lakda sudraladi
  boss(kind, x, y) {
    return { kind, x, y, dir: 1, fromX: x, hp: CONFIG.KOBRA.HP, timer: 0, spitT: 0, hurtT: 0, alive: true };
  },

  // boss arenasidagi toshlar va ularning ostidagi barglar (tugasa qayta paydo bo'ladi)
  stoneSpots(map, w, h) {
    const spots = [];
    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] === "O") spots.push({ i: y * w + x, leaf: map[y + 1][x] === ":" });
      }
    }
    return spots;
  },

  enemy(type, x, y, dx, dy) {
    return { type, x, y, dx, dy, ox: x, oy: y, fromX: x, fromY: y, timer: 0, alive: true };
  },

  snapshot(st) {
    return {
      grid: st.grid.slice(),
      falling: st.falling.slice(),
      enemies: st.enemies.map((e) => Object.assign({}, e)),
      crumble: st.crumble.map((c) => Object.assign({}, c)),
      t: st.t,
      px: st.px, py: st.py, facing: st.facing,
      keysS: st.keysS, keysG: st.keysG, pick: st.pick,
      blue: st.blue, red: st.red, exitOpen: st.exitOpen,
      boss: st.boss ? Object.assign({}, st.boss) : null,
      shots: st.shots.map((q) => Object.assign({}, q)),
    };
  },

  restore(st, snap) {
    st.grid = snap.grid.slice();
    st.falling = snap.falling.slice();
    st.enemies = snap.enemies.map((e) => Object.assign({}, e, { fromX: e.x, fromY: e.y }));
    st.crumble = snap.crumble.map((c) => Object.assign({}, c));
    st.t = snap.t;
    st.moveFrom.fill(-1);
    st.px = snap.px; st.py = snap.py;
    st.fromX = snap.px; st.fromY = snap.py;
    st.facing = snap.facing;
    st.keysS = snap.keysS; st.keysG = snap.keysG; st.pick = snap.pick;
    st.blue = snap.blue; st.red = snap.red; st.exitOpen = snap.exitOpen;
    st.boss = snap.boss ? Object.assign({}, snap.boss, { fromX: snap.boss.x }) : null;
    st.shots = snap.shots.map((q) => Object.assign({}, q, { fromY: q.y }));
    st.pushCount = 0; st.pushDir = null; st.pushing = false;
    st.moved = false; st.won = false; st.swing = false;
    st.fx = [];
  },

  // 02-fayl, 11-bo'lim
  validate(level) {
    const V = TEXT.v;
    const errs = [];
    const map = level.map || [];
    const h = map.length;
    const w = h ? map[0].length : 0;
    if (!h || !w) return [V.size];
    for (let y = 0; y < h; y++) {
      if (map[y].length !== w) errs.push(V.rows + " (" + y + ")");
    }
    if (errs.length) return errs;
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? "#" : map[y][x]);
    const isBoss = !!level.boss;
    if (isBoss ? (w !== 10 || h !== 12) : (w < 10 || w > 24 || h < 12 || h > 40)) {
      errs.push(V.size + " (" + w + "x" + h + ")");
    }
    const cnt = {};
    let border = true;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = map[y][x];
        cnt[ch] = (cnt[ch] || 0) + 1;
        if (this.KNOWN.indexOf(ch) < 0) errs.push(V.unknown + " '" + ch + "' (" + y + "," + x + ")");
        if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && ch !== "#") border = false;
      }
    }
    if (!border) errs.push(V.border);
    const n = (ch) => cnt[ch] || 0;
    if (n("P") !== 1) errs.push("P " + V.count + ": " + n("P"));
    if (n("E") !== 1) errs.push("E " + V.count + ": " + n("E"));
    const needR = isBoss ? 0 : 1;
    if (n("R") !== needR) errs.push("R " + V.count + ": " + n("R"));
    if (!isBoss && level.need > n("*") + CONFIG.CHEST_VALUE * n("$") - 1) errs.push(V.need);
    if (n("k") < n("K") || n("j") < n("J")) errs.push(V.keys);
    // boshlanishda hech narsa qimirlamasin (O1, O2)
    const empty = (x, y) => at(x, y) === "." || this.ENEMIES.indexOf(at(x, y)) >= 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] !== "O") continue;
        const below = at(x, y + 1);
        let bad = empty(x, y + 1);
        if (!bad && this.ROUND.indexOf(below) >= 0) {
          const left = at(x - 1, y) === "." && at(x - 1, y + 1) === ".";
          const right = at(x + 1, y) === "." && at(x + 1, y + 1) === ".";
          bad = left || right;
        }
        if (bad) errs.push(V.unstable + " (" + y + "," + x + ")");
      }
    }
    // P atrofi xavfsiz
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] !== "P") continue;
        if (at(x, y - 1) === "O") errs.push(V.pTop);
        for (let yy = y - 4; yy <= y + 4; yy++) {
          for (let xx = x - 4; xx <= x + 4; xx++) {
            if (this.ENEMIES.indexOf(at(xx, yy)) >= 0) { errs.push(V.pEnemy); yy = y + 5; break; }
          }
        }
      }
    }
    return errs;
  },
};

/* ===================== 8. World (02-fayl qoidalari) ===================== */
const World = {
  enemyAt(st, i) {
    for (const e of st.enemies) {
      if (e.alive && e.y * st.w + e.x === i) return e;
    }
    return null;
  },

  // "." va unda hech kim (Dinov, dushman) yo'q
  isFree(st, i) {
    if (st.grid[i] !== ".") return false;
    if (st.py * st.w + st.px === i) return false;
    return !this.enemyAt(st, i);
  },

  isRound(ch) {
    return ch === "O" || ch === "*" || ch === "R";
  },

  tPeriod(st) {
    return st.level.tPeriod || CONFIG.T_PERIOD;
  },

  // vaqtli tikanlar: avval tPeriod tick yashirin, keyin tPeriod tick chiqib turadi
  spikesOut(st) {
    return Math.floor(st.t / this.tPeriod(st)) % 2 === 1;
  },

  // D1
  canEnter(st, ch) {
    switch (ch) {
      case ".": case ":": case "*": case "R": case "k": case "j": case "T": case "H": case "$":
      case "C": case "c": case "=": case "^": case "t":
        return true;
      case "E": return st.exitOpen;
      case "K": return st.keysS > 0;
      case "J": return st.keysG > 0;
      default: return false;
    }
  },

  // Bir tick. dir — yo'nalish yoki null, act — "Harakat" tugmasi.
  // Qaytaradi: { events: [...], hit: bool, win: bool }
  tick(st, dir, act) {
    const w = st.w;
    const g = st.grid;
    const events = [];
    const updated = new Uint8Array(g.length);
    st.t++;
    st.moveFrom.fill(-1);
    st.fromX = st.px;
    st.fromY = st.py;
    st.moved = false;
    st.pushing = false;
    st.swing = false;
    st.fx = [];
    let hit = false;
    const oldI = st.py * w + st.px;

    // 1. Dinov
    if (act && st.pick) {
      // D5: kirka — qarab turgan tomondagi % ni buzadi
      st.pushCount = 0;
      st.pushDir = null;
      st.swing = true;
      const fx = st.px + DIRS[st.facing][0];
      const fy = st.py + DIRS[st.facing][1];
      const fi = fy * w + fx;
      if (g[fi] === "%") {
        g[fi] = ".";
        events.push("break");
        st.fx.push({ x: fx, y: fy, kind: "dust" });
      }
    } else if (dir) {
      st.facing = dir;
      const dx = DIRS[dir][0];
      const dy = DIRS[dir][1];
      const tx = st.px + dx;
      const ty = st.py + dy;
      const ti = ty * w + tx;
      const t = g[ti];
      if (t === "O" && dy === 0) {
        // D4: faqat gorizontal itarish, 2 tick bosib turish
        const bi = ti + dx;
        if (this.isFree(st, bi) && !st.falling[ti]) {
          st.pushCount = st.pushDir === dir ? st.pushCount + 1 : 1;
          st.pushDir = dir;
          st.pushing = true;
          if (st.pushCount >= CONFIG.PUSH_DELAY) {
            g[bi] = "O";
            g[ti] = ".";
            st.falling[bi] = 0;
            st.falling[ti] = 0;
            updated[bi] = 1;
            st.moveFrom[bi] = ti;
            st.px = tx;
            st.py = ty;
            st.moved = true;
            st.steps++;
            st.pushCount = 0;
            events.push("push");
          }
        } else {
          st.pushCount = 0;
          st.pushDir = null;
        }
      } else {
        st.pushCount = 0;
        st.pushDir = null;
        if (this.canEnter(st, t)) {
          if (t === ":") { g[ti] = "."; events.push("dig"); }
          else if (t === "K") { st.keysS--; g[ti] = "."; events.push("door"); }
          else if (t === "J") { st.keysG--; g[ti] = "."; events.push("door"); }
          if (this.enemyAt(st, ti) || this.bossAt(st, tx, ty)) hit = true; // D3: dushman katagiga kirdi
          st.px = tx;
          st.py = ty;
          st.moved = true;
          st.steps++;
          events.push("step");
        } else if (t === "K" || t === "J") {
          events.push("locked");
        }
      }
    } else {
      st.pushCount = 0;
      st.pushDir = null;
    }
    // D8: yiqiluvchi poldan chiqib ketdi
    if (st.moved && g[oldI] === "=" && !st.crumble.some((c) => c.i === oldI)) {
      st.crumble.push({ i: oldI, at: st.t + CONFIG.CRUMBLE_TICKS });
    }

    // 2. Toshlar: pastdan yuqoriga, chapdan o'ngga (O1–O5)
    for (let y = st.h - 2; y >= 1; y--) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (g[i] !== "O" || updated[i]) continue;
        const b = i + w;
        if (st.px === x && st.py === y + 1) {
          // O4: tinch tosh — Dinov ushlab turadi; tushayotgan tosh — ezadi
          if (st.falling[i]) hit = true;
          continue;
        }
        if (g[b] === "." && st.boss && y + 1 === st.boss.y) {
          // boss yo'lagiga tushgan tosh sinadi; boshiga tegsa — zarba
          this.stoneHitsBoss(st, x, events);
          g[i] = ".";
          st.falling[i] = 0;
          st.fx.push({ x, y: y + 1, kind: "dust" });
          continue;
        }
        if (g[b] === ".") {
          // O1 (+O5: ostidagi dushman o'ladi)
          const en = this.enemyAt(st, b);
          if (en) {
            en.alive = false;
            events.push("kill");
            st.fx.push({ x: en.x, y: en.y, kind: "kill" });
          }
          this.moveStone(st, i, b, updated);
          continue;
        }
        if (this.isRound(g[b]) && !st.falling[b]) {
          // O2: dumalash
          let n = -1;
          if (this.isFree(st, i - 1) && this.isFree(st, b - 1)) n = i - 1;
          else if (this.isFree(st, i + 1) && this.isFree(st, b + 1)) n = i + 1;
          if (n >= 0) {
            this.moveStone(st, i, n, updated);
            events.push("roll");
            continue;
          }
        }
        if (st.falling[i]) {
          // O3
          st.falling[i] = 0;
          events.push("land");
        }
      }
    }

    // 3. Dinamik kataklar: yiqiluvchi pol (vaqtli tikan holati st.t dan hisoblanadi)
    for (let k = st.crumble.length - 1; k >= 0; k--) {
      const c = st.crumble[k];
      if (st.t >= c.at) {
        if (g[c.i] === "=") {
          g[c.i] = ".";
          events.push("crumble");
          st.fx.push({ x: c.i % w, y: Math.floor(c.i / w), kind: "dust" });
        }
        st.crumble.splice(k, 1);
      }
    }

    // 4. Dushmanlar
    for (const e of st.enemies) {
      e.fromX = e.x;
      e.fromY = e.y;
      if (!e.alive) continue;
      e.timer++;
      if (e.timer < CONFIG.ENEMY_STEP) continue;
      e.timer = 0;
      const ni = (e.y + e.dy) * w + (e.x + e.dx);
      if (g[ni] === "." && !this.enemyAt(st, ni)) {
        e.x += e.dx;
        e.y += e.dy;
      } else {
        e.dx = -e.dx;
        e.dy = -e.dy;
      }
    }

    // 4b. Boss
    if (st.boss) this.bossTick(st, events);

    // 5. Zarba
    const pi = st.py * w + st.px;
    if (this.bossAt(st, st.px, st.py)) hit = true;
    for (const q of st.shots) {
      if (q.x === st.px && (q.y === st.py || (q.fromY === st.py && q.y === st.fromY && st.fromX === st.px))) hit = true;
    }
    if (g[pi] === "^") hit = true;
    if (g[pi] === "t" && this.spikesOut(st)) hit = true;
    for (const e of st.enemies) {
      if (!e.alive) continue;
      if (e.x === st.px && e.y === st.py) hit = true;
      // bir-biridan o'tib ketish
      if (e.fromX === st.px && e.fromY === st.py && e.x === st.fromX && e.y === st.fromY) hit = true;
    }
    if (hit) {
      events.push("hurt");
      return { events, hit: true, win: false };
    }

    // 6. Yig'ish va chiqish
    switch (g[pi]) {
      case "*": g[pi] = "."; st.blue++; events.push("blue"); break;
      case "R": g[pi] = "."; st.red = true; events.push("red"); break;
      case "k": g[pi] = "."; st.keysS++; events.push("key"); break;
      case "j": g[pi] = "."; st.keysG++; events.push("key"); break;
      case "T": g[pi] = "."; st.pick = true; events.push("pick"); break;
      case "H": g[pi] = "."; events.push("heart"); break;
      case "$":
        g[pi] = ".";
        st.blue += CONFIG.CHEST_VALUE;
        events.push("chest");
        break;
      case "C":
        g[pi] = "c"; // yongan mash'ala
        events.push("checkpoint");
        st.fx.push({ x: st.px, y: st.py, kind: "spark" });
        break;
      default: break;
    }
    if (!st.exitOpen && !st.boss && st.blue >= st.level.need) {
      st.exitOpen = true;
      events.push("open");
    }
    if (g[pi] === "E" && st.exitOpen) {
      st.won = true;
      events.push("win");
      return { events, hit: false, win: true };
    }
    return { events, hit: false, win: false };
  },

  // boss egallagan kataklar: [bosh, bo'g'in, bo'g'in]
  bossCells(st) {
    const b = st.boss;
    const out = [];
    if (!b || !b.alive) return out;
    for (let k = 0; k < CONFIG.KOBRA.LEN; k++) {
      const x = b.x - b.dir * k;
      if (st.grid[b.y * st.w + x] === ".") out.push(x);
    }
    return out;
  },

  bossAt(st, x, y) {
    const b = st.boss;
    if (!b || !b.alive || y !== b.y) return false;
    return this.bossCells(st).indexOf(x) >= 0;
  },

  stoneHitsBoss(st, x, events) {
    const b = st.boss;
    if (!b.alive || x !== b.x || b.hurtT > 0) return;
    b.hp--;
    b.hurtT = CONFIG.KOBRA.HURT_TICKS;
    st.fx.push({ x, y: b.y, kind: "kill" });
    if (b.hp <= 0) {
      b.alive = false;
      st.shots = [];
      st.exitOpen = true;
      events.push("bossDie", "open");
      for (let k = 0; k < CONFIG.KOBRA.LEN; k++) st.fx.push({ x: b.x - b.dir * k, y: b.y, kind: "kill" });
    } else {
      events.push("bossHit");
    }
  },

  bossTick(st, events) {
    const b = st.boss;
    const K = CONFIG.KOBRA;
    const w = st.w;
    const g = st.grid;
    b.fromX = b.x;
    // tupuk yuqoriga uchadi
    for (let k = st.shots.length - 1; k >= 0; k--) {
      const q = st.shots[k];
      q.fromY = q.y;
      if (g[(q.y - 1) * w + q.x] === ".") q.y--;
      else st.shots.splice(k, 1);
    }
    if (!b.alive) return;
    if (b.hurtT > 0) b.hurtT--;
    const lvl = Math.min(K.STEP.length - 1, K.HP - b.hp);
    // sudralish
    b.timer++;
    if (b.timer >= K.STEP[lvl]) {
      b.timer = 0;
      if (g[b.y * w + b.x + b.dir] === ".") {
        b.x += b.dir;
      } else {
        // orqaga burilish: dum bosh bo'ladi
        const cells = this.bossCells(st);
        b.x = cells[cells.length - 1];
        b.fromX = b.x;
        b.dir = -b.dir;
      }
    }
    // zahar tupurish
    b.spitT++;
    if (b.spitT >= K.SPIT[lvl]) {
      b.spitT = 0;
      if (g[(b.y - 1) * w + b.x] === ".") {
        st.shots.push({ x: b.x, y: b.y - 1, fromY: b.y });
        events.push("spit");
      }
    }
    // joyidagi toshlar tugasa va hech biri tushmayotgan bo'lsa — shiftdan yangilari tushadi
    let busy = st.stoneSpots.some((sp) => g[sp.i] === "O");
    for (let i = 0; i < g.length && !busy; i++) if (g[i] === "O" && st.falling[i]) busy = true;
    if (!busy) {
      const pi = st.py * w + st.px;
      let any = false;
      for (const sp of st.stoneSpots) {
        const under = sp.i + w;
        if (g[sp.i] !== "." || sp.i === pi || (sp.leaf && (g[under] !== "." || under === pi))) continue;
        g[sp.i] = "O";
        st.falling[sp.i] = 0;
        if (sp.leaf) g[under] = ":";
        st.fx.push({ x: sp.i % w, y: Math.floor(sp.i / w), kind: "spark" });
        any = true;
      }
      if (any) events.push("newStones");
    }
  },

  moveStone(st, from, to, updated) {
    const g = st.grid;
    g[to] = "O";
    g[from] = ".";
    st.falling[to] = 1;
    st.falling[from] = 0;
    updated[to] = 1;
    st.moveFrom[to] = from;
  },
};

/* ===================== 9. Enemies, Bosses (World.tick ichida) ===================== */

/* ===================== 10. Render ===================== */
const Render = {
  cv: null,
  ctx: null,
  scale: 1,
  dpr: 1,

  init() {
    this.cv = document.getElementById("screen");
    this.ctx = this.cv.getContext("2d");
    this.resize();
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("orientationchange", () => setTimeout(() => this.resize(), 200));
  },

  resize() {
    const stage = document.getElementById("stage");
    const dpr = window.devicePixelRatio || 1;
    const availW = stage.clientWidth * dpr;
    const availH = stage.clientHeight * dpr;
    const s = Math.max(1, Math.floor(Math.min(availW / CONFIG.LOGIC_W, availH / CONFIG.LOGIC_H)));
    this.scale = s;
    this.dpr = dpr;
    this.cv.width = CONFIG.LOGIC_W * s;
    this.cv.height = CONFIG.LOGIC_H * s;
    this.cv.style.width = (CONFIG.LOGIC_W * s) / dpr + "px";
    this.cv.style.height = (CONFIG.LOGIC_H * s) / dpr + "px";
    this.ctx.imageSmoothingEnabled = false;
  },

  // qurilma pikseliga yaxlitlash (silliq harakat uchun)
  snap(v) {
    return Math.round(v * this.scale) / this.scale;
  },

  spr(name, x, y, sc) {
    const img = Sprites.get(name);
    if (!img) return;
    const k = sc || 1;
    this.ctx.drawImage(img, this.snap(x), this.snap(y), img.width * k, img.height * k);
  },

  rect(x, y, w, h, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  },

  text(str, x, y, color, scale, align) {
    const sc = scale || 1;
    const ctx = this.ctx;
    let cx = x;
    if (align === "center") cx = Math.round(x - textWidth(str, sc) / 2);
    else if (align === "right") cx = Math.round(x - textWidth(str, sc));
    ctx.fillStyle = color;
    for (const ch of str) {
      const gl = glyph(ch);
      for (let r = 0; r < gl.length; r++) {
        for (let c = 0; c < gl[r].length; c++) {
          if (gl[r][c] === "1") ctx.fillRect(cx + c * sc, y + r * sc, sc, sc);
        }
      }
      cx += (gl[0].length + 1) * sc;
    }
  },

  // matnni kenglik bo'yicha qatorlarga bo'lish
  wrap(str, maxW, scale) {
    const words = String(str).split(" ");
    const lines = [];
    let cur = "";
    for (const wd of words) {
      const t = cur ? cur + " " + wd : wd;
      if (textWidth(t, scale) > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else {
        cur = t;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  },

  panel(x, y, w, h) {
    this.rect(0, 0, CONFIG.LOGIC_W, CONFIG.LOGIC_H, CONFIG.COLORS.shade);
    this.rect(x, y, w, h, CONFIG.COLORS.panel);
    const ctx = this.ctx;
    ctx.strokeStyle = CONFIG.COLORS.neon;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  },

  button(b) {
    if (b.invisible) return;
    this.rect(b.x, b.y, b.w, b.h, CONFIG.COLORS.btn);
    const ctx = this.ctx;
    ctx.strokeStyle = b.primary ? CONFIG.COLORS.neon : CONFIG.COLORS.dim;
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    this.text(b.label, b.x + b.w / 2, b.y + Math.floor((b.h - CONFIG.FONT_H) / 2), b.primary ? CONFIG.COLORS.neon : CONFIG.COLORS.text, 1, "center");
  },

  frame(alpha, now) {
    const ctx = this.ctx;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    this.rect(0, 0, CONFIG.LOGIC_W, CONFIG.LOGIC_H, CONFIG.COLORS.bg);
    if (Game.inLevel()) {
      this.field(alpha, now);
      this.hud(now);
      Screens.drawOverlay(now);
    } else {
      Screens.drawMenu(now);
    }
    if (Game.toast && now < Game.toastUntil) {
      const tw = textWidth(Game.toast, 1) + 8;
      const tx = Math.round((CONFIG.LOGIC_W - tw) / 2);
      this.rect(tx, CONFIG.HUD_H + 6, tw, 11, CONFIG.COLORS.panel);
      this.text(Game.toast, CONFIG.LOGIC_W / 2, CONFIG.HUD_H + 9, CONFIG.COLORS.neon, 1, "center");
    }
    if (Game.debug) this.debugInfo(now);
  },

  field(alpha, now) {
    const st = Game.st;
    const T = CONFIG.TILE;
    const ctx = this.ctx;
    const a = Game.mode === "play" ? alpha : 1;
    const dX = st.fromX + (st.px - st.fromX) * a;
    const dY = st.fromY + (st.py - st.fromY) * a;
    Game.updateCamera(dX, dY);
    const camX = Game.cam.x;
    const camY = Game.cam.y;
    const fieldH = CONFIG.VIEW_H * T;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, CONFIG.HUD_H, CONFIG.LOGIC_W, fieldH);
    ctx.clip();
    ctx.translate(-camX, CONFIG.HUD_H - camY);

    const x0 = Math.max(0, Math.floor(camX / T));
    const y0 = Math.max(0, Math.floor(camY / T));
    const x1 = Math.min(st.w - 1, Math.floor((camX + CONFIG.LOGIC_W) / T));
    const y1 = Math.min(st.h - 1, Math.floor((camY + fieldH) / T));

    // vaqtli tikan holati
    const per = World.tPeriod(st);
    const tOut = World.spikesOut(st);
    const tWarn = !tOut && (st.t % (2 * per)) >= per - CONFIG.T_WARN;
    const flame = Math.floor(now / CONFIG.FLAME_MS) % 2;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ch = st.grid[y * st.w + x];
        const px = x * T;
        const py = y * T;
        switch (ch) {
          case "#": this.spr("wall", px, py); continue;
          case "%": this.spr("wall", px, py); this.spr("crack", px, py); continue;
          case ":": this.spr("leaf", px, py); continue;
          case "K": this.spr("door_s", px, py); continue;
          case "J": this.spr("door_g", px, py); continue;
          case "=": {
            const c = st.crumble.find((q) => q.i === y * st.w + x);
            const shake = c ? (Math.floor(now / 50) % 2 ? 1 : -1) : 0;
            this.spr("floor", px, py);
            this.spr("bridge", px + shake, py);
            if (c) this.spr("crack", px + shake, py);
            continue;
          }
          default: break;
        }
        this.spr("floor", px, py);
        switch (ch) {
          case "*":
          case "R":
            this.spr(ch === "*" ? "gem_blue" : "gem_red", px, py);
            this.sparkle(px, py, x * 7 + y * 13, now);
            break;
          case "E":
            this.spr(st.exitOpen ? "door_open" : "door_closed", px, py);
            if (st.exitOpen) {
              const p = 0.25 + 0.2 * Math.sin(now / 200);
              ctx.globalAlpha = p;
              this.rect(px + 5, py + 4, 6, 10, CONFIG.COLORS.neon);
              ctx.globalAlpha = 1;
            }
            break;
          case "k": this.spr("key_s", px, py); this.sparkle(px, py, x * 5 + y, now); break;
          case "j": this.spr("key_g", px, py); this.sparkle(px, py, x * 5 + y, now); break;
          case "T": this.spr("pickaxe", px, py); this.sparkle(px, py, x + y * 3, now); break;
          case "H": this.spr("heart_item", px, py + (Math.floor(now / 400) % 2)); break;
          case "$": this.spr("chest", px, py); this.sparkle(px, py, x * 3 + y * 5, now); break;
          case "C": this.spr("torch_off", px, py); break;
          case "c": this.spr("torch_on_" + flame, px, py); break;
          case "^": this.spr("spike", px, py); break;
          case "t": this.spr(tOut ? "tspike" : (tWarn ? "tspike_low" : "tspike_hole"), px, py); break;
          default: break;
        }
      }
    }

    // toshlar (interpolyatsiya bilan)
    for (let y = Math.max(0, y0 - 1); y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * st.w + x;
        if (st.grid[i] !== "O") continue;
        let sx = x;
        let sy = y;
        const from = st.moveFrom[i];
        if (from >= 0 && Game.mode === "play") {
          const fx = from % st.w;
          const fy = Math.floor(from / st.w);
          sx = fx + (x - fx) * a;
          sy = fy + (y - fy) * a;
        }
        this.spr("stone", sx * T, sy * T);
      }
    }

    // dushmanlar
    for (const e of st.enemies) {
      if (!e.alive) continue;
      const ex = (e.fromX + (e.x - e.fromX) * a) * T;
      const ey = (e.fromY + (e.y - e.fromY) * a) * T;
      const fr = Math.floor(now / 250) % 2;
      if (e.type === "X") {
        // o'rgimchak ipi — boshlang'ich joyidan yuqoriga
        const top = Math.min(e.oy, e.y) * T;
        ctx.globalAlpha = 0.7;
        this.rect(ex + 7, top, 1, Math.max(0, ey + 6 - top), CONFIG.COLORS.thread);
        ctx.globalAlpha = 1;
        this.spr("spider_" + fr, ex, ey);
      } else {
        this.spr("snake_" + (e.dx < 0 ? "left" : "right") + "_" + fr, ex, ey);
      }
    }

    // boss va tupuk
    if (st.boss) this.drawBoss(st, a, now);

    // Dinov
    const hurt = Game.mode === "hurt";
    if (!hurt || Math.floor(now / 80) % 2 === 0) {
      this.spr(this.dinovSprite(st, a, now), dX * T, dY * T);
    }
    // kirka bilan urish
    if (st.swing && Game.mode === "play" && a < 0.8) {
      const d = DIRS[st.facing];
      this.spr("pickaxe", (st.px + d[0] * 0.6) * T, (st.py + d[1] * 0.6) * T);
    }

    // effektlar
    this.effects(now);

    if (Game.debug) {
      ctx.fillStyle = CONFIG.COLORS.grid;
      for (let x = x0; x <= x1 + 1; x++) ctx.fillRect(x * T, y0 * T, 0.25, (y1 - y0 + 1) * T);
      for (let y = y0; y <= y1 + 1; y++) ctx.fillRect(x0 * T, y * T, (x1 - x0 + 1) * T, 0.25);
    }
    ctx.restore();

    if (hurt) this.rect(0, CONFIG.HUD_H, CONFIG.LOGIC_W, fieldH, CONFIG.COLORS.hurt);
  },

  drawBoss(st, a, now) {
    const T = CONFIG.TILE;
    const b = st.boss;
    for (const q of st.shots) {
      const qy = q.fromY + (q.y - q.fromY) * a;
      this.spr("spit", q.x * T, qy * T);
    }
    if (!b.alive) return;
    if (b.hurtT > 0 && Math.floor(now / 70) % 2) return; // zarbadan keyin miltillaydi
    const hx = b.fromX + (b.x - b.fromX) * a;
    const cells = World.bossCells(st);
    for (let k = cells.length - 1; k >= 1; k--) {
      const wob = Math.floor(now / 200 + k) % 2;
      this.spr("kobra_body", (hx - b.dir * k) * T, b.y * T + wob);
    }
    this.spr("kobra_head_" + (b.dir < 0 ? "left" : "right"), hx * T, b.y * T);
  },

  effects(now) {
    const T = CONFIG.TILE;
    const colors = { dust: "#8C8C80", kill: "#FF3B3B", spark: "#FFC83D" };
    Game.fx = Game.fx.filter((f) => now - f.t0 < CONFIG.FX_MS);
    for (const f of Game.fx) {
      const k = (now - f.t0) / CONFIG.FX_MS;
      const r = 2 + k * 7;
      const cx = f.x * T + 7;
      const cy = f.y * T + 7;
      this.ctx.globalAlpha = 1 - k;
      const c = colors[f.kind] || "#FFFFFF";
      this.rect(Math.round(cx - r), Math.round(cy - r), 2, 2, c);
      this.rect(Math.round(cx + r), Math.round(cy - r), 2, 2, c);
      this.rect(Math.round(cx - r), Math.round(cy + r), 2, 2, c);
      this.rect(Math.round(cx + r), Math.round(cy + r), 2, 2, c);
      this.rect(Math.round(cx), Math.round(cy - r * 1.3), 2, 2, c);
      this.rect(Math.round(cx), Math.round(cy + r * 1.3), 2, 2, c);
      this.ctx.globalAlpha = 1;
    }
  },

  dinovSprite(st, a, now) {
    const f = st.facing;
    if (st.pushing && (f === "left" || f === "right")) return "dinov_push_" + f;
    let frame = 0;
    if (st.moved && Game.mode === "play" && a < 0.75) frame = (st.steps % 2) ? 1 : 0;
    if (!st.moved && f === "down" && Game.mode === "play") frame = 0;
    return "dinov_" + f + "_" + frame;
  },

  sparkle(px, py, seed, now) {
    const per = CONFIG.SPARKLE_MS;
    const t = (now + seed * 97) % per;
    if (t > 220) return;
    const ox = 3 + (seed % 3) * 4;
    const oy = 3 + (seed % 2) * 3;
    this.rect(px + ox, py + oy - 1, 1, 3, "#FFFFFF");
    this.rect(px + ox - 1, py + oy, 3, 1, "#FFFFFF");
  },

  hud(now) {
    const st = Game.st;
    const C = CONFIG.COLORS;
    this.rect(0, 0, CONFIG.LOGIC_W, CONFIG.HUD_H, C.bg);
    for (let i = 0; i < CONFIG.MAX_HEARTS; i++) {
      this.spr(i < Game.hearts ? "heart" : "heart_empty", 3 + i * 9, 5);
    }
    if (st.boss) {
      // boss joni
      for (let i = 0; i < CONFIG.KOBRA.HP; i++) {
        this.spr(i < st.boss.hp ? "boss_pip" : "boss_pip_off", 38 + i * 9, 5);
      }
    } else {
      this.spr("ico_blue", 34, 5);
      const need = st.level.need;
      const done = st.exitOpen;
      this.text(st.blue + "/" + need, 44, 6, done ? C.neon : C.blue);
      this.spr(st.red ? "ico_red" : "ico_red_off", 72, 5);
    }
    // inventar: kalitlar va kirka
    let ix = 83;
    if (st.keysS > 0) {
      this.spr("ico_key", ix, 4);
      if (st.keysS > 1) this.text(String(st.keysS), ix + 7, 6, C.silver);
      ix += st.keysS > 1 ? 12 : 8;
    }
    if (st.keysG > 0) {
      this.spr("ico_key_g", ix, 4);
      if (st.keysG > 1) this.text(String(st.keysG), ix + 7, 6, C.gold);
      ix += st.keysG > 1 ? 12 : 8;
    }
    if (st.pick) this.spr("ico_pick", ix, 5);
    this.text(st.level.id, 140, 6, C.gold, 1, "right");
    this.spr("pause", 147, 4);
    this.rect(0, CONFIG.HUD_H - 1, CONFIG.LOGIC_W, 1, "#1C1C1C");
  },

  debugInfo(now) {
    const C = CONFIG.COLORS;
    this.text("FPS " + Main.fps, 2, CONFIG.HUD_H + 2, C.neon);
    if (Game.inLevel()) {
      this.text("(" + Game.st.py + "," + Game.st.px + ")", 158, CONFIG.HUD_H + 2, C.neon, 1, "right");
      this.button(Screens.skipBtn);
    }
    if (Game.errors.length) {
      let y = CONFIG.HUD_H + 10;
      this.text(TEXT.errors + ":", 2, y, C.error);
      for (const e of Game.errors) {
        for (const line of this.wrap(e, 150, 1)) {
          y += 7;
          this.text(line, 2, y, C.error);
        }
      }
    }
  },
};

/* ===================== 11. Screens ===================== */
const Screens = {
  buttons: [],
  skipBtn: { x: 124, y: CONFIG.HUD_H + 10, w: 32, h: 12, label: TEXT.skip, primary: true },

  makeButtons(labels, startY, gap) {
    const bw = 120;
    const bh = 15;
    const x = (CONFIG.LOGIC_W - bw) / 2;
    const g = gap || 5;
    return labels.map((l, i) => ({ x, y: startY + i * (bh + g), w: bw, h: bh, label: l[0], action: l[1], primary: i === 0 }));
  },

  backBtn() {
    return { x: 4, y: 4, w: 44, h: 13, label: TEXT.back, action: "back", primary: false };
  },

  onOff(k) {
    return Save.setting(k) ? TEXT.on : TEXT.off;
  },

  logo(y, sc) {
    const W = CONFIG.LOGIC_W;
    Render.text(TEXT.title, W / 2 + 1, y + 1, "#0F3F0A", sc, "center");
    Render.text(TEXT.title, W / 2, y, CONFIG.COLORS.neon, sc, "center");
  },

  // menyu rejimlari (o'yin maydoni yo'q)
  drawMenu(now) {
    this.buttons = [];
    switch (Game.mode) {
      case "title": this.drawTitle(now); break;
      case "menu": this.drawMain(now); break;
      case "worlds": this.drawWorlds(now); break;
      case "levels": this.drawLevels(now); break;
      case "settings": this.drawSettings(now); break;
      case "story": this.drawStory(now); break;
      case "end": this.drawEnd(now); break;
      default: break;
    }
    if (Game.confirmBox) this.drawConfirm();
    this.buttons.forEach((b) => Render.button(b));
  },

  drawTitle(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    this.logo(40, 5);
    R.text(TEXT.subtitle, W / 2, 72, C.text, 1, "center");
    R.rect(40, 82, 80, 1, "#1C3A16");
    const bob = Math.floor(now / 400) % 2;
    const name = "dinov_down_" + (Math.floor(now / 800) % 2);
    R.spr("gem_blue", 30, 112 + bob, 1);
    R.spr("gem_red", 114, 112 - bob, 1);
    R.spr(name, W / 2 - 24, 96, 3);
    if (Math.floor(now / CONFIG.BLINK_MS) % 2 === 0) {
      R.text(TEXT.tapToStart, W / 2, 160, C.neon, 1, "center");
    }
    R.text(CONFIG.VERSION, W / 2, 196, C.dim, 1, "center");
  },

  drawMain(now) {
    const C = CONFIG.COLORS;
    const W = CONFIG.LOGIC_W;
    this.logo(22, 4);
    Render.text(TEXT.subtitle, W / 2, 50, C.text, 1, "center");
    Render.spr("dinov_down_" + (Math.floor(now / 800) % 2), W / 2 - 16, 62, 2);
    this.buttons = this.makeButtons([
      [TEXT.cont, "continue"],
      [TEXT.newGame, "newgame"],
      [TEXT.levels, "worlds"],
      [TEXT.settings, "settings"],
    ], 104, 6);
    Render.text(CONFIG.VERSION, W / 2, 196, C.dim, 1, "center");
  },

  drawWorlds(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    this.buttons = [this.backBtn()];
    R.text(TEXT.worldMap, W / 2, 24, C.neon, 1, "center");
    const tints = ["#1E2B1C", "#1B1D29", "#23264A"];
    for (let w = 1; w <= 3; w++) {
      const x = 12;
      const y = 36 + (w - 1) * 52;
      const open = Game.worldOpen(w);
      R.rect(x, y, 136, 44, open ? tints[w - 1] : C.locked);
      Render.ctx.strokeStyle = open ? C.neon : C.dim;
      Render.ctx.strokeRect(x + 0.5, y + 0.5, 135, 43);
      R.text(w + ". " + TEXT.worlds[w - 1], x + 8, y + 8, open ? C.text : C.dim);
      if (open) {
        const st = Game.worldStars(w);
        R.spr("star", x + 8, y + 22);
        R.text(st.got + "/" + st.max, x + 18, y + 23, C.gold);
        const red = Game.worldRed(w);
        R.spr("ico_red", x + 60, y + 22);
        R.text(red.got + "/" + red.max, x + 70, y + 23, C.red);
        this.buttons.push({ x, y, w: 136, h: 44, label: "", action: "world" + w, primary: false, invisible: true });
      } else {
        R.spr("ico_lock", x + 8, y + 22);
        R.text(Game.worldLevels(w).length ? TEXT.locked : TEXT.soon, x + 20, y + 23, C.dim);
      }
    }
  },

  drawLevels(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    const wNum = Game.worldSel;
    this.buttons = [this.backBtn()];
    R.text(wNum + ". " + TEXT.worlds[wNum - 1], W / 2, 24, C.neon, 1, "center");
    const list = Game.worldLevels(wNum);
    list.forEach((idx, n) => {
      const lv = LEVELS[idx];
      const x = 12 + (n % 3) * 48;
      const y = 40 + Math.floor(n / 3) * 50;
      const open = Game.levelOpen(idx);
      const sv = Save.level(lv.id);
      R.rect(x, y, 40, 42, open ? "#141414" : C.locked);
      Render.ctx.strokeStyle = open ? (lv.boss ? C.heart : C.neon) : C.dim;
      Render.ctx.strokeRect(x + 0.5, y + 0.5, 39, 41);
      if (!open) {
        R.spr("ico_lock", x + 17, y + 17);
        return;
      }
      if (lv.boss) R.spr("kobra_head_right", x + 12, y + 2);
      else R.text(lv.id, x + 20, y + 8, C.gold, 2, "center");
      const stars = sv ? sv.stars : 0;
      for (let k = 0; k < 3; k++) R.spr(k < stars ? "star" : "star_off", x + 4 + k * 11, y + 25);
      if (!lv.boss) R.spr(sv && sv.red ? "ico_red" : "ico_red_off", x + 17, y + 34);
      this.buttons.push({ x, y, w: 40, h: 42, label: "", action: "lvl" + idx, primary: false, invisible: true });
    });
  },

  drawSettings(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    this.buttons = [this.backBtn()];
    R.text(TEXT.settings, W / 2, 26, C.neon, 2, "center");
    const rows = [
      [TEXT.sound + ": " + this.onOff("sound"), "set_sound"],
      [TEXT.music + ": " + this.onOff("music"), "set_music"],
      [TEXT.vibro + ": " + this.onOff("vibro"), "set_vibro"],
      [TEXT.resetProgress, "reset"],
    ];
    this.makeButtons(rows, 52, 8).forEach((b, i) => {
      b.primary = i < 3 && Save.setting(["sound", "music", "vibro"][i]);
      this.buttons.push(b);
    });
    R.text(CONFIG.VERSION + "  " + CONFIG.DATE, W / 2, 196, C.dim, 1, "center");
  },

  drawConfirm() {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    const box = Game.confirmBox;
    const lines = R.wrap(box.text, 120, 1);
    const h = 40 + lines.length * 8;
    const y = 70;
    R.panel(14, y, W - 28, h);
    lines.forEach((ln, i) => R.text(ln, W / 2, y + 10 + i * 8, C.text, 1, "center"));
    // tasdiq oynasi ochiq — boshqa tugmalar ishlamaydi
    this.buttons = [
      { x: 24, y: y + h - 22, w: 50, h: 15, label: TEXT.yesBtn, action: "confirm_yes", primary: false },
      { x: 86, y: y + h - 22, w: 50, h: 15, label: TEXT.noBtn, action: "confirm_no", primary: true },
    ];
  },

  drawEnd(now) {
    const C = CONFIG.COLORS;
    const W = CONFIG.LOGIC_W;
    this.logo(30, 3);
    Render.spr("gem_red", W / 2 - 16, 64, 2);
    Render.text(TEXT.end1, W / 2, 112, C.neon, 1, "center");
    Render.text(TEXT.end2, W / 2, 124, C.text, 1, "center");
    this.buttons = this.makeButtons([[TEXT.menu, "menu"]], 150);
  },

  // ---- Sahnalar (GDD 2) ----
  drawStory(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    const sc = Game.story;
    const frames = STORIES[sc.id] || [];
    const fr = frames[sc.frame];
    if (!fr) return;
    R.rect(8, 22, W - 16, 112, "#000000");
    const ctx = R.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(8, 22, W - 16, 112);
    ctx.clip();
    this.pic(fr.pic, now);
    ctx.restore();
    ctx.strokeStyle = C.dim;
    ctx.strokeRect(8.5, 22.5, W - 17, 111);
    const lines = R.wrap(fr.text, 144, 1);
    lines.forEach((ln, i) => R.text(ln, W / 2, 144 + i * 9, C.text, 1, "center"));
    // kadr nuqtalari
    for (let i = 0; i < frames.length; i++) R.rect(W / 2 - frames.length * 3 + i * 6, 12, 4, 2, i === sc.frame ? C.neon : C.dim);
    if (Math.floor(now / CONFIG.BLINK_MS) % 2 === 0) R.text(TEXT.tapNext, W / 2, 196, C.neon, 1, "center");
    this.buttons = [{ x: 106, y: 4, w: 50, h: 13, label: TEXT.skipStory, action: "story_skip", primary: false }];
  },

  // sahna rasmlari — kod bilan chiziladi (piksel uslubi)
  pic(id, now) {
    const R = Render;
    const blink = Math.floor(now / 500) % 2;
    switch (id) {
      case "office": {
        R.rect(8, 22, 144, 112, "#141A2E");
        R.rect(16, 30, 60, 48, "#0B1030");
        for (let i = 0; i < 5; i++) R.rect(18 + i * 11, 50 + (i % 3) * 6, 9, 28 - (i % 3) * 6, "#1C2244");
        for (let i = 0; i < 12; i++) R.rect(20 + (i * 7) % 52, 54 + (i * 5) % 20, 2, 2, (i + blink) % 4 ? "#FFC83D" : "#7A5A10");
        R.rect(16, 30, 60, 2, "#3A3A3A");
        R.rect(45, 30, 2, 48, "#3A3A3A");
        R.rect(16, 76, 60, 2, "#3A3A3A");
        R.rect(8, 118, 144, 16, "#2A1A0E");
        R.rect(70, 104, 76, 5, "#5A3A1E");
        R.rect(74, 109, 4, 12, "#3B2A1E");
        R.rect(138, 109, 4, 12, "#3B2A1E");
        R.rect(100, 76, 36, 26, "#222222");
        R.rect(103, 79, 30, 19, "#0F3F0A");
        for (let i = 0; i < 4; i++) R.rect(105, 82 + i * 4, 10 + ((i * 7 + blink * 3) % 16), 1, "#39FF14");
        R.rect(115, 102, 6, 3, "#333333");
        R.spr("dinov_up_0", 74, 86, 2);
        break;
      }
      case "box": {
        R.rect(8, 22, 144, 112, "#1E1A16");
        R.rect(20, 34, 44, 84, "#3B2A1E");
        R.rect(24, 38, 36, 80, "#5A3A1E");
        R.rect(52, 76, 4, 4, "#FFC83D");
        R.rect(8, 118, 144, 16, "#2A1A0E");
        R.rect(82, 92, 52, 28, "#7A5A3A");
        R.rect(82, 92, 52, 4, "#5A3A1E");
        R.rect(82, 104, 52, 2, "#5A3A1E");
        R.rect(106, 92, 4, 28, "#3B2A1E");
        R.rect(80, 88, 56, 5, "#5A3A1E");
        if (blink) R.text("TUK-TUK!", 42, 26, "#FFC83D", 1, "center");
        break;
      }
      case "diary": {
        R.rect(8, 22, 144, 112, "#1E1A16");
        R.rect(22, 34, 56, 88, "#E8DDB5");
        R.rect(82, 34, 56, 88, "#E8DDB5");
        R.rect(78, 32, 4, 92, "#7A5A3A");
        for (let i = 0; i < 9; i++) R.rect(28, 42 + i * 8, 44 - (i % 3) * 6, 1, "#8A7A5A");
        R.spr("gem_red", 94, 46, 2);
        R.rect(90, 92, 40, 1, "#8A7A5A");
        R.rect(90, 100, 30, 1, "#8A7A5A");
        R.rect(90, 108, 36, 1, "#8A7A5A");
        break;
      }
      case "map": {
        R.rect(8, 22, 144, 112, "#1E1A16");
        R.rect(18, 30, 124, 96, "#D8C38F");
        R.rect(18, 30, 124, 3, "#A8935F");
        R.rect(18, 123, 124, 3, "#A8935F");
        const pts = [[34, 100], [58, 84], [80, 92], [100, 62], [120, 48]];
        for (let i = 0; i < pts.length - 1; i++) {
          for (let k = 0; k < 6; k++) {
            const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / 6;
            const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / 6;
            R.rect(Math.round(x), Math.round(y), 2, 2, "#7A5A3A");
          }
        }
        [[58, 84], [100, 62], [120, 48]].forEach((p) => R.text("X", p[0], p[1] - 2, "#C0391B", 2));
        // qora qo'lqop izi
        R.rect(30, 52, 14, 14, "#111111");
        R.rect(30, 44, 3, 8, "#111111");
        R.rect(34, 42, 3, 10, "#111111");
        R.rect(38, 43, 3, 9, "#111111");
        R.rect(42, 46, 3, 7, "#111111");
        R.rect(45, 56, 5, 3, "#111111");
        break;
      }
      case "hat": {
        R.rect(8, 22, 144, 112, "#0A0A0A");
        R.rect(48, 118, 64, 4, "#1C3A16");
        R.spr("dinov_down_" + blink, 48, 52, 4);
        if (blink) {
          R.rect(40, 40, 2, 6, "#FFFFFF"); R.rect(38, 42, 6, 2, "#FFFFFF");
          R.rect(118, 60, 2, 6, "#FFFFFF"); R.rect(116, 62, 6, 2, "#FFFFFF");
        }
        break;
      }
      case "temple": {
        R.rect(8, 22, 144, 112, "#16211A");
        for (let i = 0; i < 5; i++) R.rect(30 + i * 10, 108 - i * 14, 100 - i * 20, 14, i % 2 ? "#6B7A5A" : "#8A9A76");
        R.rect(72, 86, 16, 22, "#1E2B1C");
        R.rect(74, 98, 12, 2, "#D4A73A");
        for (let x = 8; x < 152; x += 16) R.spr("leaf", x, 118);
        R.spr("leaf", 8, 102);
        R.spr("leaf", 136, 102);
        break;
      }
      case "cobra": {
        R.rect(8, 22, 144, 112, "#16211A");
        for (let x = 8; x < 152; x += 16) R.spr("wall", x, 118);
        R.spr("kobra_body", 16, 86, 2);
        R.spr("kobra_body", 40, 86 + blink, 2);
        R.spr("kobra_head_right", 64, 48, 4);
        break;
      }
      case "shard": {
        R.rect(8, 22, 144, 112, "#0A0A0A");
        const k = 0.5 + 0.5 * Math.sin(now / 250);
        R.ctx.globalAlpha = 0.25 + 0.25 * k;
        R.rect(56, 34, 48, 48, "#FF2E63");
        R.ctx.globalAlpha = 1;
        R.spr("gem_red", 48, 26, 4);
        R.spr("dinov_down_0", 64, 98, 2);
        break;
      }
      default:
        break;
    }
  },

  // o'yin ustidagi oynalar
  drawOverlay(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    const st = Game.st;
    const lv = st.level;
    this.buttons = [];
    switch (Game.mode) {
      case "intro": {
        const lines = lv.hint ? R.wrap(lv.hint, 128, 1) : [];
        const h = 52 + lines.length * 8;
        const y = 60;
        R.panel(8, y, W - 16, h);
        R.text(lv.id, W / 2, y + 8, C.gold, 2, "center");
        R.text(lv.name, W / 2, y + 22, C.text, 1, "center");
        lines.forEach((ln, i) => R.text(ln, W / 2, y + 34 + i * 8, C.blue, 1, "center"));
        if (Math.floor(now / CONFIG.BLINK_MS) % 2 === 0) {
          R.text(TEXT.tapToPlay, W / 2, y + h - 11, C.neon, 1, "center");
        }
        break;
      }
      case "pause": {
        R.panel(14, 30, W - 28, 150);
        R.text(TEXT.pause, W / 2, 39, C.neon, 2, "center");
        this.buttons = this.makeButtons([
          [TEXT.resume, "resume"],
          [TEXT.fromCheckpoint, "checkpoint"],
          [TEXT.restart, "restart"],
          [TEXT.sound + ": " + this.onOff("sound"), "set_sound"],
          [TEXT.music + ": " + this.onOff("music"), "set_music"],
          [TEXT.toMenu, "menu"],
        ], 56, 5);
        break;
      }
      case "won": {
        const res = Game.result;
        R.panel(8, 30, W - 16, 156);
        R.text(lv.boss ? TEXT.bossWon : TEXT.won, W / 2, 40, C.neon, 2, "center");
        for (let i = 0; i < 3; i++) R.spr(i < res.stars ? "star" : "star_off", 48 + i * 24, 56, 2);
        const rows = [];
        if (!lv.boss) {
          rows.push([TEXT.diamonds, res.blue + "/" + res.total, C.blue]);
          rows.push([TEXT.redGem, res.red ? TEXT.yes : TEXT.no, res.red ? C.red : C.dim]);
        }
        rows.push([TEXT.time, res.time, C.text]);
        rows.push([TEXT.deaths, String(res.deaths), C.text]);
        rows.forEach((r, i) => {
          R.text(r[0] + ":", 24, 78 + i * 9, C.text);
          R.text(r[1], 136, 78 + i * 9, r[2], 1, "right");
        });
        this.buttons = this.makeButtons([
          [TEXT.next, "next"],
          [TEXT.restart, "restart"],
          [TEXT.menu, "menu"],
        ], 120, 4);
        break;
      }
      case "lost": {
        R.panel(14, 64, W - 28, 76);
        R.text(TEXT.lost, W / 2, 76, C.heart, 2, "center");
        this.buttons = this.makeButtons([
          [TEXT.retry, "restart"],
          [TEXT.menu, "menu"],
        ], 98);
        break;
      }
      default:
        break;
    }
    this.buttons.forEach((b) => R.button(b));
  },

  hit(x, y) {
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.action;
    }
    return null;
  },
};

/* ===================== 12. Main ===================== */
const Game = {
  mode: "title",
  levelIndex: 0,
  st: null,
  snap: null,
  hearts: CONFIG.MAX_HEARTS,
  deaths: 0,
  ticks: 0,
  hurtT: 0,
  result: null,
  errors: [],
  debug: false,
  debugTaps: 0,
  actPending: false,
  fx: [],
  cam: { x: 0, y: 0, snapNext: true },
  toast: "",
  toastUntil: 0,
  worldSel: 1,
  story: null,          // { id, frame, then }
  confirmBox: null,     // { text, yes }

  inLevel() {
    return !!this.st && ["intro", "play", "hurt", "pause", "won", "lost"].indexOf(this.mode) >= 0;
  },

  // ---- progress ----
  worldLevels(w) {
    const out = [];
    LEVELS.forEach((lv, i) => { if (lv.world === w) out.push(i); });
    return out;
  },

  levelOpen(i) {
    if (this.debug || i === 0) return true;
    return Save.isDone(LEVELS[i].id) || Save.isDone(LEVELS[i - 1].id);
  },

  worldOpen(w) {
    const list = this.worldLevels(w);
    return list.length > 0 && this.levelOpen(list[0]);
  },

  worldStars(w) {
    const list = this.worldLevels(w);
    let got = 0;
    list.forEach((i) => { const s = Save.level(LEVELS[i].id); if (s) got += s.stars || 0; });
    return { got, max: list.length * 3 };
  },

  worldRed(w) {
    const list = this.worldLevels(w).filter((i) => !LEVELS[i].boss);
    let got = 0;
    list.forEach((i) => { const s = Save.level(LEVELS[i].id); if (s && s.red) got++; });
    return { got, max: list.length };
  },

  // birinchi tugatilmagan ochiq level
  nextOpenLevel() {
    for (let i = 0; i < LEVELS.length; i++) {
      if (this.levelOpen(i) && !Save.isDone(LEVELS[i].id)) return i;
    }
    return -1;
  },

  // kirka: saqlashda bor yoki oldingi levellardan birida topilgan (debug uchun)
  hasPick(i) {
    return Save.data.hasPickaxe || LEVELS.slice(0, i).some((lv) => lv.map.some((row) => row.indexOf("T") >= 0));
  },

  // ---- oqim ----
  playLevel(i) {
    const lv = LEVELS[i];
    if (lv.story && STORIES[lv.story] && !Save.seen(lv.story)) {
      this.startStory(lv.story, { level: i });
    } else {
      this.startLevel(i);
    }
  },

  startStory(id, then) {
    this.story = { id, frame: 0, then };
    this.mode = "story";
    Input.clear();
  },

  nextFrame() {
    const sc = this.story;
    sc.frame++;
    Sound.play("click");
    if (sc.frame >= (STORIES[sc.id] || []).length) this.endStory();
  },

  endStory() {
    const sc = this.story;
    Save.markSeen(sc.id);
    this.story = null;
    if (sc.then && sc.then.level != null) this.startLevel(sc.then.level);
    else if (sc.then && sc.then.end) this.mode = "end";
    else this.mode = "menu";
  },

  startLevel(i) {
    const lv = LEVELS[i];
    this.levelIndex = i;
    this.errors = Level.validate(lv);
    if (this.errors.length) console.warn("validateLevel " + lv.id + ":", this.errors);
    if (!this.debug) this.errors = [];
    this.st = Level.parse(lv, this.hasPick(i));
    this.snap = Level.snapshot(this.st);
    this.hearts = CONFIG.MAX_HEARTS;
    this.deaths = 0;
    this.ticks = 0;
    this.fx = [];
    this.actPending = false;
    this.cam.snapNext = true;
    this.toast = "";
    this.mode = "intro";
    Save.data.current = lv.id;
    Save.write();
    Input.clear();
  },

  updateCamera(dX, dY) {
    const T = CONFIG.TILE;
    const st = this.st;
    const viewW = CONFIG.LOGIC_W;
    const viewH = CONFIG.VIEW_H * T;
    const mapW = st.w * T;
    const mapH = st.h * T;
    let tx = dX * T + T / 2 - viewW / 2;
    let ty = dY * T + T / 2 - viewH / 2;
    tx = mapW <= viewW ? (mapW - viewW) / 2 : Math.max(0, Math.min(mapW - viewW, tx));
    ty = mapH <= viewH ? (mapH - viewH) / 2 : Math.max(0, Math.min(mapH - viewH, ty));
    if (this.cam.snapNext) {
      this.cam.x = tx;
      this.cam.y = ty;
      this.cam.snapNext = false;
    } else {
      this.cam.x += (tx - this.cam.x) * CONFIG.CAM_LERP;
      this.cam.y += (ty - this.cam.y) * CONFIG.CAM_LERP;
    }
  },

  // bitta o'yin tick'i
  tick() {
    if (this.mode === "play") {
      this.ticks++;
      const act = this.actPending;
      this.actPending = false;
      const st = this.st;
      const res = World.tick(st, Input.take(), act);
      const now = performance.now();
      st.fx.forEach((f) => this.fx.push({ x: f.x, y: f.y, kind: f.kind, t0: now }));
      const ev = res.events;
      // ovoz: har hodisa bir marta
      const played = {};
      ev.forEach((e) => { if (!played[e] && e !== "win") { played[e] = true; Sound.play(e); } });
      if (res.hit) {
        Sound.vibrate(CONFIG.VIBRO_LONG);
        this.hearts--;
        this.deaths++;
        this.hurtT = 0;
        this.mode = "hurt";
        return;
      }
      if (played.blue || played.red || played.key) Sound.vibrate(CONFIG.VIBRO_SHORT);
      if (played.bossHit || played.bossDie) Sound.vibrate(CONFIG.VIBRO_LONG);
      if (played.heart) {
        this.hearts = Math.min(CONFIG.MAX_HEARTS, this.hearts + 1);
        this.showToast(TEXT.gotHeart);
      }
      if (played.key) this.showToast(TEXT.gotKey);
      if (played.pick) this.showToast(TEXT.gotPick);
      if (played.chest) this.showToast(TEXT.gotChest);
      if (played.locked) this.showToast(TEXT.needKey);
      if (played.bossHit) this.showToast(TEXT.bossHit);
      if (played.newStones) this.showToast(TEXT.newStones);
      if (played.open) this.showToast(TEXT.exitOpen);
      if (played.checkpoint) {
        // 02-fayl, 7: birinchi marta yonganda butun holat saqlanadi
        this.snap = Level.snapshot(st);
        this.showToast(TEXT.checkpoint);
      }
      if (res.win) this.finishLevel();
    } else if (this.mode === "hurt") {
      this.hurtT++;
      if (this.hurtT >= CONFIG.HURT_TICKS) {
        if (this.hearts <= 0) {
          this.mode = "lost";
          Sound.play("lose");
        } else {
          this.restoreSnap();
        }
      }
    }
  },

  restoreSnap() {
    Level.restore(this.st, this.snap);
    this.cam.snapNext = true;
    this.actPending = false;
    Input.clear();
    this.mode = "play";
  },

  finishLevel() {
    const st = this.st;
    let stars = 1;
    if (st.boss) stars = 3;
    else if (st.blue >= st.totalBlue) stars = st.red ? 3 : 2;
    const sec = Math.round((this.ticks * CONFIG.TICK_MS) / 1000);
    const mm = Math.floor(sec / 60);
    const ss = sec % 60;
    this.result = {
      stars,
      blue: st.blue,
      total: st.totalBlue,
      red: st.red,
      sec,
      time: mm + ":" + (ss < 10 ? "0" : "") + ss,
      deaths: this.deaths,
    };
    if (st.pick) Save.data.hasPickaxe = true;
    Save.levelDone(st.level.id, this.result);
    const nx = this.levelIndex + 1;
    if (nx < LEVELS.length) { Save.data.current = LEVELS[nx].id; Save.write(); }
    Sound.play("win");
    this.mode = "won";
    Input.clear();
  },

  showToast(t) {
    this.toast = t;
    this.toastUntil = performance.now() + CONFIG.TOAST_MS;
  },

  isTicking() {
    return this.mode === "play" || this.mode === "hurt";
  },

  // ---- tugmalar ----
  doAction(a) {
    if (!a) return;
    Sound.play("click");
    if (a === "resume") this.mode = "play";
    else if (a === "checkpoint") this.restoreSnap(); // yurak kamaymaydi
    else if (a === "restart") this.startLevel(this.levelIndex);
    else if (a === "menu") { this.mode = "menu"; this.st = null; }
    else if (a === "next") this.nextLevel();
    else if (a === "continue") this.continueGame();
    else if (a === "newgame") this.newGame();
    else if (a === "worlds") this.mode = "worlds";
    else if (a === "settings") this.mode = "settings";
    else if (a === "back") this.back();
    else if (a === "reset") this.ask(TEXT.resetAsk, "reset_yes");
    else if (a === "confirm_yes") { const y = this.confirmBox.yes; this.confirmBox = null; this.doAction(y); }
    else if (a === "confirm_no") this.confirmBox = null;
    else if (a === "reset_yes") { Save.resetProgress(); this.showToast(TEXT.progressReset); }
    else if (a === "newgame_yes") { Save.resetProgress(); this.playLevel(0); }
    else if (a === "story_skip") this.endStory();
    else if (a.indexOf("set_") === 0) { Save.toggle(a.slice(4)); Music.kick(); }
    else if (a.indexOf("world") === 0) { this.worldSel = parseInt(a.slice(5), 10); this.mode = "levels"; }
    else if (a.indexOf("lvl") === 0) this.playLevel(parseInt(a.slice(3), 10));
    if (this.mode === "play") Input.clear();
  },

  ask(text, yes) {
    this.confirmBox = { text, yes };
  },

  continueGame() {
    let i = LEVELS.findIndex((lv) => lv.id === Save.data.current);
    if (i < 0 || !this.levelOpen(i)) i = this.nextOpenLevel();
    if (i < 0) { this.mode = "worlds"; return; }
    this.playLevel(i);
  },

  newGame() {
    if (Save.hasProgress()) this.ask(TEXT.newGameAsk, "newgame_yes");
    else this.playLevel(0);
  },

  nextLevel() {
    const lv = LEVELS[this.levelIndex];
    const nx = this.levelIndex + 1;
    // boss yengilgandan keyingi sahna
    const after = lv.boss ? lv.boss + "_keyin" : null;
    const lastOfWorld = nx >= LEVELS.length || LEVELS[nx].world !== lv.world;
    const then = nx < LEVELS.length ? { level: nx } : { end: true };
    this.st = null;
    if (after && STORIES[after]) {
      this.startStory(after, lastOfWorld && nx >= LEVELS.length ? { end: true } : then);
      return;
    }
    if (nx < LEVELS.length) this.playLevel(nx);
    else this.mode = "end";
  },

  skipLevel() {
    if (this.inLevel()) this.nextLevel();
  },

  // Esc / orqaga
  back() {
    if (this.confirmBox) { this.confirmBox = null; return; }
    switch (this.mode) {
      case "play": this.mode = "pause"; break;
      case "pause": this.mode = "play"; Input.clear(); break;
      case "levels": this.mode = "worlds"; break;
      case "worlds":
      case "settings": this.mode = "menu"; break;
      case "story": this.endStory(); break;
      case "intro":
      case "won":
      case "lost":
      case "end": this.mode = "menu"; this.st = null; break;
      default: break;
    }
  },

  tap(x, y) {
    if (this.confirmBox) { this.doAction(Screens.hit(x, y)); return; }
    if (this.mode === "title") { this.mode = "menu"; Sound.play("click"); return; }
    if ((this.mode === "menu" || this.mode === "settings") && y > 188) {
      // versiya yozuviga 5 marta teginish — debug
      this.debugTaps++;
      if (this.debugTaps >= CONFIG.DEBUG_TAPS) {
        this.debugTaps = 0;
        this.debug = !this.debug;
        this.showToast(this.debug ? TEXT.debugOn : TEXT.debugOff);
      }
      return;
    }
    if (this.mode === "story") {
      const a = Screens.hit(x, y);
      if (a) this.doAction(a);
      else this.nextFrame();
      return;
    }
    if (this.debug && this.st && this.isTicking()) {
      const b = Screens.skipBtn;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { this.skipLevel(); return; }
    }
    if (this.mode === "intro") { this.mode = "play"; Input.clear(); return; }
    if (this.mode === "play" && y < CONFIG.HUD_H && x > 136) { this.mode = "pause"; return; }
    this.doAction(Screens.hit(x, y));
  },

  confirm() {
    if (this.confirmBox) { this.doAction("confirm_yes"); return; }
    if (this.mode === "title") this.mode = "menu";
    else if (this.mode === "intro") { this.mode = "play"; Input.clear(); }
    else if (this.mode === "story") this.nextFrame();
    else if (this.buttonsReady()) {
      const b = Screens.buttons.find((q) => q.action !== "back") || Screens.buttons[0];
      this.doAction(b.action);
    }
  },

  buttonsReady() {
    return Screens.buttons.length > 0 && this.mode !== "play";
  },

  anyKey() {
    if (this.mode === "intro") this.mode = "play";
  },

  // "Harakat" tugmasi (D5)
  action() {
    if (this.mode === "intro") { this.mode = "play"; return; }
    if (this.mode === "play" && this.st && this.st.pick) this.actPending = true;
  },

  togglePause() {
    this.back();
  },

  // qaysi musiqa chalinishi kerak
  song() {
    if (this.mode === "title") return null;
    if (["play", "hurt", "intro"].indexOf(this.mode) >= 0 && this.st) {
      return this.st.boss ? "boss" : "world" + this.st.level.world;
    }
    if (["menu", "worlds", "levels", "settings", "story", "end"].indexOf(this.mode) >= 0) return "menu";
    return null;
  },
};

const Main = {
  acc: 0,
  last: 0,
  fps: 0,
  fpsCount: 0,
  fpsTime: 0,
  actEl: null,
  actOn: null,
  songName: undefined,

  start() {
    Game.debug = /[?&]debug=1/.test(location.search);
    Save.load();
    Sprites.init();
    Render.init();
    Input.init();
    // Harakat tugmasidagi kirka rasmi
    const ic = document.getElementById("act_icon");
    if (ic) {
      const c = ic.getContext("2d");
      c.imageSmoothingEnabled = false;
      c.drawImage(Sprites.get("pickaxe"), 0, 0);
    }
    this.actEl = document.getElementById("act");
    // ovoz faqat foydalanuvchi teginganidan keyin ishlaydi
    const unlock = () => Sound.unlock();
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (Game.mode === "play") Game.mode = "pause";
        Music.stop();
        Sound.suspend();
      }
      Input.clear();
    });
    // APK: Android "orqaga" tugmasi (Capacitor App plagini)
    const cap = window.Capacitor;
    const capApp = cap && cap.Plugins && cap.Plugins.App;
    if (capApp && capApp.addListener) {
      capApp.addListener("backButton", () => {
        if ((Game.mode === "menu" || Game.mode === "title") && !Game.confirmBox) capApp.exitApp();
        else Game.back();
      });
    }
    if ("serviceWorker" in navigator && !window.Capacitor && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    if (Game.debug) {
      LEVELS.forEach((lv) => {
        const errs = Level.validate(lv);
        console.log("validateLevel " + lv.id + ": " + (errs.length ? errs.join("; ") : "OK"));
      });
    }
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  },

  // kirka bo'lmasa Harakat tugmasi xira
  updateActButton() {
    const on = !!(Game.inLevel() && Game.st.pick);
    if (on === this.actOn || !this.actEl) return;
    this.actOn = on;
    this.actEl.classList.toggle("off", !on);
  },

  updateMusic() {
    const name = Game.song();
    if (name === this.songName && (Music.timer || !name)) return;
    this.songName = name;
    Music.want(name);
  },

  frame(now) {
    this.acc += Math.min(now - this.last, CONFIG.MAX_FRAME_MS);
    this.last = now;
    if (Game.isTicking()) {
      while (this.acc >= CONFIG.TICK_MS) {
        Game.tick();
        this.acc -= CONFIG.TICK_MS;
        if (!Game.isTicking()) { this.acc = 0; break; }
      }
    } else {
      this.acc = 0;
    }
    this.updateActButton();
    this.updateMusic();
    Render.frame(this.acc / CONFIG.TICK_MS, now);
    this.fpsCount++;
    if (now - this.fpsTime >= 1000) {
      this.fps = this.fpsCount;
      this.fpsCount = 0;
      this.fpsTime = now;
    }
    requestAnimationFrame((t) => this.frame(t));
  },
};

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => Main.start());
  } else {
    Main.start();
  }
}

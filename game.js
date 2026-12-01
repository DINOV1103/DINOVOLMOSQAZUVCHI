// DINOV v0.2.0 — 2026-12-01
// DINOV: Olmos Ovchisi — o'yin dvigateli (2-bosqich: 1-dunyo mexanikalari)
"use strict";

/* ===================== 1. CONFIG ===================== */
const CONFIG = {
  VERSION: "v0.2.0",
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
  COLORS: {
    bg: "#0A0A0A", neon: "#39FF14", text: "#F2F2F2", heart: "#FF3B3B",
    blue: "#3EC8FF", red: "#FF2E63", gold: "#FFC83D", dim: "#6A6A6A",
    silver: "#C8D0D8", thread: "#C8C8C8",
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
  pause: "Pauza",
  resume: "Davom etish",
  fromCheckpoint: "Checkpointdan qayta",
  restart: "Levelni qayta boshlash",
  toMenu: "Menyuga chiqish",
  won: "Level tugadi!",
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
  end1: "Hozircha shu!",
  end2: "Yangi levellar tez orada.",
  exitOpen: "Eshik ochildi!",
  checkpoint: "Checkpoint!",
  gotKey: "Kalit olindi",
  gotPick: "Kirka topildi!",
  gotHeart: "+1 yurak",
  gotChest: "Sandiq: +5 olmos",
  needKey: "Bu eshikka kalit kerak",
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

/* ===================== 3. Save (3-bosqichda) ===================== */
// Saqlash 3-bosqichda qo'shiladi.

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
      else if (e.code === "Escape" || e.code === "KeyP") { e.preventDefault(); Game.togglePause(); }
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

/* ===================== 5. Audio (3-bosqichda) ===================== */
// Ovoz va musiqa 3-bosqichda qo'shiladi.

/* ===================== 6. Sprites ===================== */
const PAL = {
  // Dinov
  k: "#111111", s: "#D9A066", h: "#6B4226", H: "#4A2D18", j: "#1A1A1A", J: "#333333",
  g: "#39FF14", b: "#2B3A55", e: "#3B2A1E", r: "#7A5A3A",
  // 1-dunyo: Yashil Ibodatxona
  1: "#1E2B1C", 2: "#16211A", 3: "#6B7A5A", 4: "#8A9A76", 5: "#4A5640",
  6: "#3F7D3A", 7: "#5FA052", 8: "#2E5E2A", 9: "#D4A73A",
  // tosh, tikan
  a: "#3A3A34", c: "#8C8C80", d: "#B8B8A8", f: "#5E5E54",
  // ko'k olmos
  B: "#3EC8FF", C: "#A8ECFF", D: "#1A7FB0", E: "#0D3F5C",
  // qizil olmos / yurak
  R: "#FF2E63", S: "#FF9AB4", T: "#A3123A", U: "#4F0A1C",
  // eshik, yog'och
  W: "#2A1A0E", X: "#5A3A1E", Y: "#FFC83D", Z: "#000000", G: "#39FF14", K: "#0F3F0A",
  A: "#7A5A10",
  // kumush
  i: "#E8EEF4", l: "#A8B2BC", n: "#5A636C",
  // olov
  o: "#FF8A2A", y: "#FFE066", q: "#C0391B",
  // ilon
  z: "#8BC43F", x: "#3F6F1F", u: "#E04040",
  // o'rgimchak
  v: "#2A1F33", p: "#6A5580",
  // UI
  w: "#F2F2F2", m: "#3A3A3A",
};

const GEM = [
  "................",
  "................",
  "....EEEEEEEE....",
  "...ECCBBBBDDE...",
  "..ECCBBBBBBDDE..",
  ".EEEEEEEEEEEEEE.",
  ".ECCBBBBBBBBDDE.",
  "..ECBBBBBBBBDE..",
  "...ECBBBBBBDE...",
  "....ECBBBBDE....",
  ".....ECBBDE.....",
  "......ECDE......",
  ".......EE.......",
  "................",
  "................",
  "................",
];

// qulfli eshik (kumush/oltin rang keyin almashtiriladi)
const LOCK_DOOR = [
  "..555555555555..",
  ".54444444444445.",
  "5443WWWWWWWW3445",
  "543WXXXXXXXXW345",
  "543WXYXXXXYXW345",
  "543WXXXXXXXXW345",
  "543WWWWWWWWWW345",
  "543WXXXYYXXXW345",
  "543WXXYZZYXXW345",
  "543WXXXZZXXXW345",
  "543WXXXZZXXXW345",
  "543WWWWWWWWWW345",
  "543WXYXXXXYXW345",
  "543WXXXXXXXXW345",
  "543WWWWWWWWWW345",
  "5555555555555555",
];

const KEY = [
  "................",
  "................",
  "................",
  "................",
  "...nnnn.........",
  "..niiiln........",
  ".nil..lnnnnnnnn.",
  ".nil..liiiiiiiln",
  ".nil..llllllllln",
  "..nllllnnnnlnnln",
  "...nnnn....ln.ln",
  "...........nn.nn",
  "................",
  "................",
  "................",
  "................",
];

const TORCH_BASE = [
  "...aaccccccaa...",
  "....accccdca....",
  ".....acccca.....",
  "......aXXa......",
  "......aXWa......",
  "......aXWa......",
  ".....aXXXWa.....",
  "....aaaaaaaa....",
];

const SPIDER_BODY = [
  ".....pppppp.....",
  "....pvvvvvvp....",
  "...pvRvvvvRvp...",
  "...pvvvvvvvvp...",
  "....pvvvvvvp....",
  ".....pppppp.....",
];

function recolor(rows, map) {
  return rows.map((row) => row.replace(/./g, (ch) => (map[ch] !== undefined ? map[ch] : ch)));
}

const SPR = {
  // ---- Dinov: oldi (pastga) ----
  dinov_down_0: [
    "................",
    "......hhhh......",
    ".....hhhhhh.....",
    ".....HHHHHH.....",
    "...hhhhhhhhhh...",
    ".....kssssk.....",
    ".....skssks.....",
    ".....kssssk.....",
    ".....kkkkkk.....",
    "......kkkk......",
    "....JggggggJ....",
    "...JjjjjgjjjJ...",
    "...sJjjjgjjJs...",
    ".....bbbbbb.....",
    ".....bb..bb.....",
    ".....ee..ee.....",
  ],
  dinov_down_1: [
    "................",
    "......hhhh......",
    ".....hhhhhh.....",
    ".....HHHHHH.....",
    "...hhhhhhhhhh...",
    ".....kssssk.....",
    ".....skssks.....",
    ".....kssssk.....",
    ".....kkkkkk.....",
    "......kkkk......",
    "....JggggggJ....",
    "...JjjjjgjjjJ...",
    "...JjjjjgjjjJs..",
    "...s.bbbbbb.....",
    ".....bb...bb....",
    ".....ee...ee....",
  ],
  // ---- Dinov: orqa (yuqoriga) ----
  dinov_up_0: [
    "................",
    "......hhhh......",
    ".....hhhhhh.....",
    ".....HHHHHH.....",
    "...hhhhhhhhhh...",
    ".....kkkkkk.....",
    ".....kkkkkk.....",
    ".....skkkks.....",
    "......kkkk......",
    ".....gggggg.....",
    "....JerrrreJ....",
    "...JjrrrrrrjJ...",
    "...sjerrrrejs...",
    ".....bbbbbb.....",
    ".....bb..bb.....",
    ".....ee..ee.....",
  ],
  dinov_up_1: [
    "................",
    "......hhhh......",
    ".....hhhhhh.....",
    ".....HHHHHH.....",
    "...hhhhhhhhhh...",
    ".....kkkkkk.....",
    ".....kkkkkk.....",
    ".....skkkks.....",
    "......kkkk......",
    ".....gggggg.....",
    "....JerrrreJ....",
    "...JjrrrrrrjJ...",
    "..sJjerrrrejJ...",
    ".....bbbbbbs....",
    "....bb...bb.....",
    "....ee...ee.....",
  ],
  // ---- Dinov: yon (o'ngga; chapga = ko'zgu aksi) ----
  dinov_right_0: [
    "................",
    ".....hhhh.......",
    "....hhhhhh......",
    "....HHHHHH......",
    "..hhhhhhhhhhh...",
    "....kkssss......",
    "....kksskss.....",
    "....kkssssss....",
    "....kkkkkk......",
    ".....kkkk.......",
    "...rJgggggg.....",
    "...rrjjjjjg.....",
    "...rrjjjsj......",
    ".....bbbb.......",
    ".....bb.bb......",
    ".....ee.ee......",
  ],
  dinov_right_1: [
    "................",
    ".....hhhh.......",
    "....hhhhhh......",
    "....HHHHHH......",
    "..hhhhhhhhhhh...",
    "....kkssss......",
    "....kksskss.....",
    "....kkssssss....",
    "....kkkkkk......",
    ".....kkkk.......",
    "...rJgggggg.....",
    "...rrjjjjjg.....",
    "...rrjjjjsj.....",
    ".....bbbb.......",
    "....bb...bb.....",
    "....ee...ee.....",
  ],
  dinov_push_right: [
    "................",
    "......hhhh......",
    ".....hhhhhh.....",
    ".....HHHHHH.....",
    "...hhhhhhhhhhh..",
    ".....kkssss.....",
    ".....kksskss....",
    ".....kkssssss...",
    ".....kkkkkk.....",
    "......kkkk......",
    "...rJgggggg.....",
    "...rrjjjjjjsss..",
    "...rrjjjjj......",
    "....bbbbb.......",
    "...bb...bb......",
    "..ee.....ee.....",
  ],

  // ---- Kataklar (1-dunyo) ----
  floor: [
    "1111111111111111",
    "1111111111111111",
    "1121111111111111",
    "1111111111112111",
    "1111111111111111",
    "1111111211111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111211111111121",
    "1111111111111111",
    "1111111111111111",
    "1111111112111111",
    "1111111111111111",
    "1121111111111111",
    "1111111111111111",
  ],
  wall: [
    "5555555555555555",
    "4444444544444445",
    "4333333543333335",
    "4333333543336635",
    "4333333543367735",
    "4336633543333335",
    "4367773543333335",
    "5555555555555555",
    "4445444444454444",
    "3335433333354333",
    "3335433333354333",
    "3665433333354336",
    "6775433333354367",
    "3335433663354333",
    "3335436773354333",
    "3335433333354333",
  ],
  leaf: [
    "1886881188688118",
    "8667668886776688",
    "8677768867777688",
    "8867688886776888",
    "1888886688888681",
    "8868867768688676",
    "8677686776867777",
    "8867688668866768",
    "1888818888818888",
    "8868888688866881",
    "8677688676867768",
    "8677768777686778",
    "8867688676886768",
    "1886881868818688",
    "8888688888868888",
    "1881188118811881",
  ],
  stone: [
    "................",
    ".....aaaaaa.....",
    "...aaccccccaa...",
    "..accddcccccfa..",
    ".accddddccccffa.",
    ".acddddcccccffa.",
    "accddccccccccffa",
    "acccccccccccfffa",
    "accccccccccffffa",
    "acccccccccfffffa",
    "accccccccffffffa",
    ".accccccffffffa.",
    ".acccfffffffffa.",
    "..affffffffffa..",
    "...aaffffffaa...",
    ".....aaaaaa.....",
  ],
  gem_blue: GEM,
  gem_red: recolor(GEM, { E: "U", C: "S", B: "R", D: "T" }),
  door_closed: [
    "..555555555555..",
    ".54444444444445.",
    "5443WWWWWWWW3445",
    "543WXXXXXXXXW345",
    "543WXYXXXXYXW345",
    "543WXXXXXXXXW345",
    "543WXXXXXXXXW345",
    "543WXXXXXXXXW345",
    "543WWWWYYWWWW345",
    "543WXXXYYXXXW345",
    "543WXXXXXXXXW345",
    "543WXYXXXXYXW345",
    "543WXXXXXXXXW345",
    "543WXXXXXXXXW345",
    "543WWWWWWWWWW345",
    "5555555555555555",
  ],
  door_open: [
    "..555555555555..",
    ".54444444444445.",
    "5443GGGGGGGG3445",
    "543GKKKKKKKKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GKZZZZZZKG345",
    "543GGGGGGGGGG345",
    "5555555555555555",
  ],
  pickaxe: [
    "................",
    "....aaaaaaaa....",
    "..aaddddddddaa..",
    ".adda..XX..adda.",
    ".ad....XX....da.",
    ".a.....XX.....a.",
    ".......XX.......",
    ".......XW.......",
    ".......XW.......",
    ".......XW.......",
    ".......XW.......",
    ".......XW.......",
    ".......XW.......",
    ".......XW.......",
    ".......WW.......",
    "................",
  ],

  // ---- 2-bosqich kataklari ----
  crack: [
    "................",
    "......k.........",
    "......k.........",
    ".....kk.........",
    ".....k..........",
    "....kk...k......",
    "...k.k..k.......",
    "..k...kkk.......",
    "......k..k......",
    ".....k....kk....",
    "....k.......k...",
    "...k........k...",
    "............kk..",
    "...........k....",
    "................",
    "................",
  ],
  bridge: [
    "ZZZZZZZZZZZZZZZZ",
    "WXXXXXXWXXXXXXXW",
    "XrrrrrrXrrrrrrrX",
    "XrXrrrrXrrrrXrrX",
    "WXXXXXXWXXXXXXXW",
    "ZZZZZZZZZZZZZZZZ",
    "WXXXXXXXXXWXXXXW",
    "XrrrrrrrrrXrrrrX",
    "XrrrXrrrrrXrrXrX",
    "WXXXXXXXXXWXXXXW",
    "ZZZZZZZZZZZZZZZZ",
    "WXXXXWXXXXXXXXXW",
    "XrrrrXrrrrrrrrrX",
    "XrrXrXrrrrXrrrrX",
    "WXXXXWXXXXXXXXXW",
    "ZZZZZZZZZZZZZZZZ",
  ],
  spike: [
    "................",
    "................",
    "................",
    "................",
    "..c....c....c...",
    "..c....c....c...",
    ".dcf..dcf..dcf..",
    ".dcf..dcf..dcf..",
    ".dcf..dcf..dcf..",
    "ddcffddcffddcff.",
    "ddcffddcffddcff.",
    "ddcffddcffddcff.",
    "ddcffddcffddcff.",
    "ddcffddcffddcff.",
    "aaaaaaaaaaaaaaa.",
    "................",
  ],
  spike_low: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "..c....c....c...",
    ".dcf..dcf..dcf..",
    ".dcf..dcf..dcf..",
    "aaaaaaaaaaaaaaa.",
    "................",
  ],
  spike_hole: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    ".aaa..aaa..aaa..",
    "aaaaaaaaaaaaaaa.",
    "................",
  ],
  torch_off: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    ".....affffa.....",
  ].concat(TORCH_BASE),
  torch_on_0: [
    "................",
    ".......y........",
    "......yy........",
    "......oyy.......",
    ".....ooyyo......",
    ".....oyyyo......",
    "....qooyooq.....",
    ".....qoooq......",
  ].concat(TORCH_BASE),
  torch_on_1: [
    "................",
    "........y.......",
    "........yy......",
    ".......yyo......",
    "......oyyoo.....",
    "......oyyyo.....",
    ".....qooyooq....",
    "......qoooq.....",
  ].concat(TORCH_BASE),
  key_s: KEY,
  key_g: recolor(KEY, { i: "Y", l: "9", n: "A" }),
  door_s: recolor(LOCK_DOOR, { W: "n", X: "l", Y: "i" }),
  door_g: recolor(LOCK_DOOR, { W: "A", X: "9", Y: "Y" }),
  heart_item: [
    "................",
    "................",
    "................",
    "...UUU...UUU....",
    "..URRRU.URRRU...",
    ".URSSRRURRRRRU..",
    ".URSRRRRRRRRRU..",
    ".URRRRRRRRRRRU..",
    "..URRRRRRRRRU...",
    "...URRRRRRRU....",
    "....URRRRRU.....",
    ".....URRRU......",
    "......URU.......",
    ".......U........",
    "................",
    "................",
  ],
  chest: [
    "................",
    "................",
    "................",
    "...WWWWWWWWWW...",
    "..WXXXXXXXXXXW..",
    "..WXrrrrrrrrXW..",
    "..WYYYYYYYYYYW..",
    "..WXXXXYYXXXXW..",
    "..WWWWWYYWWWWW..",
    "..WXXXXYYXXXXW..",
    "..WXrrrrrrrrXW..",
    "..WXrrrrrrrrXW..",
    "..WYYYYYYYYYYW..",
    "..WWWWWWWWWWWW..",
    "................",
    "................",
  ],
  // ---- Dushmanlar ----
  snake_right_0: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "..........xxx...",
    ".........xzzzx..",
    ".........xzkzxuu",
    "...xxx...xzzzx..",
    "..xzzzx.xzzzx...",
    ".xzzxzzxzzx.....",
    "xzzx..xzzx......",
    ".xx....xx.......",
    "................",
    "................",
  ],
  snake_right_1: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "..........xxx...",
    ".........xzzzx..",
    ".........xzkzx.u",
    "........xzzzx.u.",
    ".xxx...xzzzx....",
    "xzzzx.xzzx......",
    ".xzzxxzzx.......",
    "..xxzzxx........",
    "....xx..........",
    "................",
  ],
  spider_0: [
    "................",
    "................",
    "................",
    "..v..........v..",
    "...v........v...",
    "....v......v....",
  ].concat(SPIDER_BODY, [
    "...v........v...",
    "..v..........v..",
    ".v............v.",
    "................",
  ]),
  spider_1: [
    "................",
    "................",
    "................",
    "................",
    ".v............v.",
    "..vv........vv..",
  ].concat(SPIDER_BODY, [
    "..vv........vv..",
    ".v............v.",
    "................",
    "................",
  ]),

  // ---- HUD ikonkalar ----
  ico_key: [
    "..iii..",
    ".i...i.",
    "..iii..",
    "...i...",
    "...ii..",
    "...i...",
    "...ii..",
  ],
  ico_key_g: [
    "..YYY..",
    ".Y...Y.",
    "..YYY..",
    "...Y...",
    "...YY..",
    "...Y...",
    "...YY..",
  ],
  ico_pick: [
    ".ddddd.",
    "d..X..d",
    "...X...",
    "...X...",
    "...X...",
    "...W...",
  ],
  heart: [
    ".RR.RR.",
    "RSRRRRR",
    "RRRRRRR",
    ".RRRRR.",
    "..RRR..",
    "...R...",
  ],
  heart_empty: [
    ".UU.UU.",
    "UTUUUUU",
    "UUUUUUU",
    ".UUUUU.",
    "..UUU..",
    "...U...",
  ],
  ico_blue: [
    ".EEEEE.",
    "ECBBBDE",
    "EEEEEEE",
    ".EBBBE.",
    "..EBE..",
    "...E...",
  ],
  ico_red: [
    ".UUUUU.",
    "USRRRTU",
    "UUUUUUU",
    ".URRRU.",
    "..URU..",
    "...U...",
  ],
  ico_red_off: [
    ".mmmmm.",
    "m.....m",
    "mmmmmmm",
    ".m...m.",
    "..m.m..",
    "...m...",
  ],
  star: [
    "...Y...",
    "..YYY..",
    "YYYYYYY",
    ".YYYYY.",
    ".YY.YY.",
    "YY...YY",
  ],
  star_off: [
    "...m...",
    "..mmm..",
    "mmmmmmm",
    ".mmmmm.",
    ".mm.mm.",
    "mm...mm",
  ],
  pause: [
    "ww.ww",
    "ww.ww",
    "ww.ww",
    "ww.ww",
    "ww.ww",
    "ww.ww",
    "ww.ww",
  ],
};

// vaqtli tikan — qizil taglik (doimiy tikandan farqi)
SPR.tspike = recolor(SPR.spike, { a: "q" });
SPR.tspike_low = recolor(SPR.spike_low, { a: "q" });
SPR.tspike_hole = recolor(SPR.spike_hole, { a: "q" });

const Sprites = {
  cache: {},

  make(rows, flip) {
    const h = rows.length;
    const w = rows[0].length;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const cx = cv.getContext("2d");
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][flip ? w - 1 - x : x];
        if (ch === "." || PAL[ch] === undefined) continue;
        cx.fillStyle = PAL[ch];
        cx.fillRect(x, y, 1, 1);
      }
    }
    return cv;
  },

  init() {
    for (const name in SPR) {
      this.cache[name] = this.make(SPR[name], false);
    }
    // chapga qarash — o'ngning ko'zgu aksi
    ["dinov_right_0", "dinov_right_1", "dinov_push_right", "snake_right_0", "snake_right_1"].forEach((n) => {
      this.cache[n.replace("right", "left")] = this.make(SPR[n], true);
    });
  },

  get(name) {
    return this.cache[name];
  },
};

/* Piksel shrift 3x5 (kichik harflar kattaga aylanadi) */
const FONT = {
  A: ["010", "101", "111", "101", "101"], B: ["110", "101", "110", "101", "110"],
  C: ["011", "100", "100", "100", "011"], D: ["110", "101", "101", "101", "110"],
  E: ["111", "100", "110", "100", "111"], F: ["111", "100", "110", "100", "100"],
  G: ["011", "100", "101", "101", "011"], H: ["101", "101", "111", "101", "101"],
  I: ["111", "010", "010", "010", "111"], J: ["001", "001", "001", "101", "010"],
  K: ["101", "101", "110", "101", "101"], L: ["100", "100", "100", "100", "111"],
  M: ["101", "111", "111", "101", "101"], N: ["110", "101", "101", "101", "101"],
  O: ["010", "101", "101", "101", "010"], P: ["110", "101", "110", "100", "100"],
  Q: ["010", "101", "101", "110", "011"], R: ["110", "101", "110", "101", "101"],
  S: ["011", "100", "010", "001", "110"], T: ["111", "010", "010", "010", "010"],
  U: ["101", "101", "101", "101", "111"], V: ["101", "101", "101", "010", "010"],
  W: ["101", "101", "111", "111", "101"], X: ["101", "101", "010", "101", "101"],
  Y: ["101", "101", "010", "010", "010"], Z: ["111", "001", "010", "100", "111"],
  0: ["111", "101", "101", "101", "111"], 1: ["010", "110", "010", "010", "111"],
  2: ["110", "001", "010", "100", "111"], 3: ["110", "001", "010", "001", "110"],
  4: ["101", "101", "111", "001", "001"], 5: ["111", "100", "110", "001", "110"],
  6: ["011", "100", "111", "101", "111"], 7: ["111", "001", "010", "010", "010"],
  8: ["111", "101", "111", "101", "111"], 9: ["111", "101", "111", "001", "110"],
  ".": ["0", "0", "0", "0", "1"], ",": ["00", "00", "00", "01", "10"],
  ":": ["0", "1", "0", "1", "0"], "!": ["1", "1", "1", "0", "1"],
  "?": ["110", "001", "010", "000", "010"], "'": ["1", "1", "0", "0", "0"],
  "-": ["000", "000", "111", "000", "000"], "/": ["001", "001", "010", "100", "100"],
  "(": ["01", "10", "10", "10", "01"], ")": ["10", "01", "01", "01", "10"],
  "+": ["000", "010", "111", "010", "000"], "=": ["000", "111", "000", "111", "000"],
  ">": ["100", "010", "001", "010", "100"], "<": ["001", "010", "100", "010", "001"],
  " ": ["00", "00", "00", "00", "00"],
};

function glyph(ch) {
  if (ch === "—" || ch === "–") ch = "-";
  if (ch === "ʻ" || ch === "ʼ" || ch === "‘" || ch === "’" || ch === "`") ch = "'";
  return FONT[ch.toUpperCase()] || FONT["?"];
}

function textWidth(str, scale) {
  const sc = scale || 1;
  let w = 0;
  for (const ch of str) w += glyph(ch)[0].length + 1;
  return Math.max(0, w - 1) * sc;
}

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
    let px = 1;
    let py = 1;
    let totalBlue = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let ch = level.map[y][x];
        if (ch === "P") { px = x; py = y; ch = "."; }
        else if (ch === "S") { enemies.push(this.enemy("S", x, y, 1, 0)); ch = "."; }
        else if (ch === "X") { enemies.push(this.enemy("X", x, y, 0, 1)); ch = "."; }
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
      exitOpen: level.need <= 0,
      won: false,
      fx: [],
    };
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
          if (this.enemyAt(st, ti)) hit = true; // D3: dushman katagiga kirdi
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

    // 5. Zarba
    const pi = st.py * w + st.px;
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
    if (!st.exitOpen && st.blue >= st.level.need) {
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

/* ===================== 9. Enemies (World.tick ichida), Bosses (3-bosqichda) ===================== */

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
    if (Game.mode === "title") {
      Screens.drawTitle(now);
    } else if (Game.st) {
      this.field(alpha, now);
      this.hud(now);
      Screens.drawOverlay(now);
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
    this.spr("ico_blue", 34, 5);
    const need = st.level.need;
    const done = st.exitOpen;
    this.text(st.blue + "/" + need, 44, 6, done ? C.neon : C.blue);
    this.spr(st.red ? "ico_red" : "ico_red_off", 72, 5);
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
    if (Game.st && Game.mode !== "title") {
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

  makeButtons(labels, startY) {
    const bw = 120;
    const bh = 15;
    const x = (CONFIG.LOGIC_W - bw) / 2;
    return labels.map((l, i) => ({ x, y: startY + i * (bh + 5), w: bw, h: bh, label: l[0], action: l[1], primary: i === 0 }));
  },

  drawTitle(now) {
    const C = CONFIG.COLORS;
    const R = Render;
    const W = CONFIG.LOGIC_W;
    // logotip
    R.text(TEXT.title, W / 2 + 1, 41, "#0F3F0A", 5, "center");
    R.text(TEXT.title, W / 2, 40, C.neon, 5, "center");
    R.text(TEXT.subtitle, W / 2, 72, C.text, 1, "center");
    R.rect(40, 82, 80, 1, "#1C3A16");
    // Dinov
    const bob = Math.floor(now / 400) % 2;
    const name = "dinov_down_" + (Math.floor(now / 800) % 2);
    R.spr("gem_blue", 30, 112 + bob, 1);
    R.spr("gem_red", 114, 112 - bob, 1);
    R.spr(name, W / 2 - 24, 96, 3);
    if (Math.floor(now / CONFIG.BLINK_MS) % 2 === 0) {
      R.text(TEXT.tapToStart, W / 2, Game.debug ? 152 : 160, C.neon, 1, "center");
    }
    R.text(CONFIG.VERSION, W / 2, 196, C.dim, 1, "center");
    if (Game.debug) {
      // debug: barcha levellar ochiq (4 tadan qator)
      this.buttons = LEVELS.map((lv, i) => ({
        x: 8 + (i % 4) * 37, y: 162 + Math.floor(i / 4) * 14, w: 33, h: 12,
        label: lv.id, action: "lvl" + i, primary: false,
      }));
      this.buttons.forEach((b) => R.button(b));
    } else {
      this.buttons = [];
    }
  },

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
        R.panel(14, 50, W - 28, 112);
        R.text(TEXT.pause, W / 2, 60, C.neon, 2, "center");
        this.buttons = this.makeButtons([
          [TEXT.resume, "resume"],
          [TEXT.fromCheckpoint, "checkpoint"],
          [TEXT.restart, "restart"],
          [TEXT.toMenu, "menu"],
        ], 78);
        break;
      }
      case "won": {
        const res = Game.result;
        R.panel(8, 36, W - 16, 132);
        R.text(TEXT.won, W / 2, 46, C.neon, 2, "center");
        for (let i = 0; i < 3; i++) R.spr(i < res.stars ? "star" : "star_off", 48 + i * 24, 62, 2);
        const rows = [
          [TEXT.diamonds, res.blue + "/" + res.total, C.blue],
          [TEXT.redGem, res.red ? TEXT.yes : TEXT.no, res.red ? C.red : C.dim],
          [TEXT.time, res.time, C.text],
          [TEXT.deaths, String(res.deaths), C.text],
        ];
        rows.forEach((r, i) => {
          R.text(r[0] + ":", 24, 84 + i * 9, C.text);
          R.text(r[1], 136, 84 + i * 9, r[2], 1, "right");
        });
        this.buttons = this.makeButtons([[TEXT.next, "next"]], 126);
        this.buttons.push({ x: 20, y: 146, w: 120, h: 15, label: TEXT.restart, action: "restart", primary: false });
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
      case "end": {
        R.panel(14, 64, W - 28, 76);
        R.text(TEXT.end1, W / 2, 76, C.neon, 2, "center");
        R.text(TEXT.end2, W / 2, 94, C.text, 1, "center");
        this.buttons = this.makeButtons([[TEXT.menu, "menu"]], 112);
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

  // kirka oldingi levellardan birida topilgan bo'lsa — doim Dinovda (GDD 6)
  pickFromEarlier(i) {
    return LEVELS.slice(0, i).some((lv) => lv.map.some((row) => row.indexOf("T") >= 0));
  },

  startLevel(i) {
    const lv = LEVELS[i];
    this.levelIndex = i;
    this.errors = Level.validate(lv);
    if (this.errors.length) console.warn("validateLevel " + lv.id + ":", this.errors);
    if (!this.debug) this.errors = [];
    this.st = Level.parse(lv, this.pickFromEarlier(i));
    this.snap = Level.snapshot(this.st);
    this.hearts = CONFIG.MAX_HEARTS;
    this.deaths = 0;
    this.ticks = 0;
    this.fx = [];
    this.actPending = false;
    this.cam.snapNext = true;
    this.toast = "";
    this.mode = "intro";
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
      if (res.hit) {
        this.hearts--;
        this.deaths++;
        this.hurtT = 0;
        this.mode = "hurt";
        return;
      }
      if (ev.includes("heart")) {
        this.hearts = Math.min(CONFIG.MAX_HEARTS, this.hearts + 1);
        this.showToast(TEXT.gotHeart);
      }
      if (ev.includes("key")) this.showToast(TEXT.gotKey);
      if (ev.includes("pick")) this.showToast(TEXT.gotPick);
      if (ev.includes("chest")) this.showToast(TEXT.gotChest);
      if (ev.includes("locked")) this.showToast(TEXT.needKey);
      if (ev.includes("open")) this.showToast(TEXT.exitOpen);
      if (ev.includes("checkpoint")) {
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
    if (st.blue >= st.totalBlue) stars = st.red ? 3 : 2;
    const sec = Math.round((this.ticks * CONFIG.TICK_MS) / 1000);
    const mm = Math.floor(sec / 60);
    const ss = sec % 60;
    this.result = {
      stars,
      blue: st.blue,
      total: st.totalBlue,
      red: st.red,
      time: mm + ":" + (ss < 10 ? "0" : "") + ss,
      deaths: this.deaths,
    };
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

  doAction(a) {
    if (!a) return;
    if (a === "resume") this.mode = "play";
    else if (a === "checkpoint") this.restoreSnap(); // yurak kamaymaydi
    else if (a === "restart") this.startLevel(this.levelIndex);
    else if (a === "menu") { this.mode = "title"; this.st = null; }
    else if (a === "next") this.nextLevel();
    else if (a.indexOf("lvl") === 0) this.startLevel(parseInt(a.slice(3), 10));
    if (this.mode === "play") Input.clear();
  },

  nextLevel() {
    if (this.levelIndex + 1 < LEVELS.length) this.startLevel(this.levelIndex + 1);
    else this.mode = "end";
  },

  skipLevel() {
    if (this.st && this.mode !== "title") this.nextLevel();
  },

  tap(x, y) {
    if (this.mode === "title") {
      const a = Screens.hit(x, y);
      if (a) { this.doAction(a); return; }
      if (y > 188) {
        // versiya yozuviga 5 marta teginish — debug
        this.debugTaps++;
        if (this.debugTaps >= CONFIG.DEBUG_TAPS) {
          this.debugTaps = 0;
          this.debug = !this.debug;
          this.showToast(this.debug ? TEXT.debugOn : TEXT.debugOff);
        }
        return;
      }
      this.startLevel(0);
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
    if (this.mode === "title") this.startLevel(0);
    else if (this.mode === "intro") { this.mode = "play"; Input.clear(); }
    else if (this.buttonsReady()) this.doAction(Screens.buttons[0].action);
  },

  buttonsReady() {
    return Screens.buttons.length > 0 && this.mode !== "play";
  },

  anyKey() {
    if (this.mode === "intro") {
      this.mode = "play";
    }
  },

  // "Harakat" tugmasi (D5)
  action() {
    if (this.mode === "intro") { this.mode = "play"; return; }
    if (this.mode === "play" && this.st && this.st.pick) this.actPending = true;
  },

  togglePause() {
    if (this.mode === "play") this.mode = "pause";
    else if (this.mode === "pause") { this.mode = "play"; Input.clear(); }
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

  start() {
    Game.debug = /[?&]debug=1/.test(location.search);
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
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && Game.mode === "play") Game.mode = "pause";
      Input.clear();
    });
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
    const on = !!(Game.st && Game.st.pick && Game.mode !== "title");
    if (on === this.actOn || !this.actEl) return;
    this.actOn = on;
    this.actEl.classList.toggle("off", !on);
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

// DINOV v0.1.0 — 2026-12-01
// Levellar ma'lumoti. Belgilar jadvali va qoidalar — 02-fayl.
"use strict";

const LEVELS = [
  {
    id: "1-1",
    world: 1,
    name: "Kirish darvozasi",
    need: 5,
    hint: "Barglarni qazib yur. Olmoslarni yig' - eshik ochiladi.",
    story: null,
    boss: null,
    map: [
      "############",
      "#P..:::..*.#",
      "#.####:###.#",
      "#*::.#:#*:.#",
      "###..#:#.#:#",
      "#R:#.::.:#.#",
      "#:##.####.*#",
      "#:::*:.:..:#",
      "####.####.##",
      "#*.:.:#:...#",
      "#.####.###:#",
      "#E...:*:...#",
      "############",
    ],
    // Yechim (qator,ustun; 0 dan). Toshlar yo'q — faqat yurish va qazish.
    // Pastga 2 qadam: (3,1) olmos, qayt. O'ngga qazib (1,9) olmos.
    // (1,10) dan pastga (6,10) olmos. (7,10) → 7-qator bo'ylab chapga: (7,4) olmos.
    // Qizil: (7,3)→(7,1)→(6,1)→(5,1). Qaytib (7,4) → yuqoriga (5,4) → o'ngga (5,8)
    //   → (4,8) → (3,8) olmos: 5 ta, eshik ochildi.
    // Qaytib (7,4) → (8,4) → (9,4) → chapga (9,1) olmos → (10,1) → (11,1) eshik.
    // Jami 7 ko'k olmos (need 5); (11,6) — qo'shimcha.
  },
  {
    id: "1-2",
    world: 1,
    name: "Qulagan ustunlar",
    need: 5,
    hint: "Tosh ostida to'xtama! Tosh tushsa - yon tomonga qoch.",
    story: null,
    boss: null,
    map: [
      "############",
      "#P..:::::*.#",
      "#.#O#O#O#..#",
      "#.#*#*#*#.:#",
      "#.#:#:#:#.:#",
      "#..........#",
      "###.#.#.##.#",
      "####O###O#.#",
      "#*::::::::.#",
      "#.##########",
      "#.####O#####",
      "#.####O#R::#",
      "#.####*###.#",
      "#:::.......#",
      "######.###.#",
      "######.###E#",
      "############",
    ],
    // Yechim (qator,ustun; 0 dan):
    // Yuqori yo'lak: o'ngga qazib (1,9) olmos, (2,9) → (5,9) ga tush.
    // 3 ta ustun (3,3)/(3,5)/(3,7): 5-qatordan yuqoriga 2 qadam — olmos.
    //   Tosh ushlanib turadi. Pastga 2 qadam (tosh orqangdan tushadi),
    //   5-qatorda DARHOL yon tomonga bur. Tosh (6,x) chuqurchaga tushadi.
    // (5,10) → (8,10). 8-qator bo'ylab chapga qazib (8,1) olmos.
    //   (7,8) va (7,4) toshlari orqangdan barg o'rniga tushadi — qaytish yo'q, bu normal.
    // (9,1) → (13,1) → 13-qator bo'ylab o'ngga.
    // (12,6) olmos: ustida 2 tosh. (13,6) dan yuqoriga — olmos, pastga qayt,
    //   (13,6) da darhol yon tomonga bur. Ikkala tosh (14,6)-(15,6) chuqurga tushadi.
    // Qizil: (13,10) → (12,10) → (11,10) → (11,9) → (11,8).
    // 5 olmosdan keyin eshik ochiladi: (14,10) → (15,10). Jami 6 ko'k olmos, 1 zaxira.
  },
];

// Sahna matnlari — 3-bosqichda
const STORIES = {};

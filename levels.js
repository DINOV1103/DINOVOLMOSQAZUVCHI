// DINOV v0.3.0 — 2026-12-01
// Levellar ma'lumoti. Belgilar jadvali va qoidalar — 02-fayl.
"use strict";

const LEVELS = [
  {
    id: "1-1",
    world: 1,
    name: "Kirish darvozasi",
    need: 5,
    hint: "Barglarni qazib yur. Olmoslarni yig' - eshik ochiladi.",
    story: "prolog",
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
  {
    id: "1-3",
    world: 1,
    name: "Dumalovchi toshlar",
    need: 5,
    hint: "Toshni itarish uchun unga qarab 2 marta bos. Olmos ustidagi tosh yonga dumalaydi!",
    story: null,
    boss: null,
    map: [
      "############",
      "#P..O..:*.:#",
      "######.###:#",
      "##R#######:#",
      "##:####.O::#",
      "##:####:*#:#",
      "##:...C.:..#",
      "#####.######",
      "#k:.:.######",
      "#####.::*.##",
      "#####O#O#K##",
      "#####*#:#.##",
      "#*...:.:..##",
      "#########*.#",
      "#########.E#",
      "############",
    ],
    // Yechim (qator,ustun; 0 dan):
    // (1,3) dan o'ngga 2 marta bos — tosh (1,5) ga, yana 2 marta — (1,6) ga o'tib (2,6) chuqurga tushadi.
    // 1-qator bo'ylab o'ngga: (1,8) olmos. (1,10) dan pastga (6,10) gacha.
    // Dumalash: (4,8) tosh (5,8) olmos ustida. (6,7) dan (5,7) bargini qazib, pastga qayt va
    //   darhol yonga o't — tosh chapga dumalab (6,7) ga tushadi. (5,7) dan (5,8) olmos.
    // (6,6) checkpoint. Qizil: (6,2) → (5,2) → (4,2) → (3,2).
    // (6,5) → (8,5) → chapga (8,1) kalit. (9,5) → (9,8) olmos.
    // (11,5) olmos (10,5) tosh ostida: (12,5) dan yuqoriga ol, pastga qaytib darhol yonga bur.
    // (12,1) olmos. (10,9) kumush eshik — kalit bilan. (13,9) olmos → (14,10) chiqish. Jami 6, zaxira 1.
  },
  {
    id: "1-4",
    world: 1,
    name: "Kirka",
    need: 5,
    hint: "Kirkani top. Yorilgan devorga qarab o'ngdagi kirka tugmasini bos.",
    story: null,
    boss: null,
    map: [
      "############",
      "#P..:*.:..:#",
      "#.########:#",
      "#.########:#",
      "#.:*.T####:#",
      "##########%#",
      "######O###.#",
      "##*..:%:*:.#",
      "##%###.###:#",
      "#:R###.###:#",
      "##########.#",
      "###*.:..C..#",
      "###%########",
      "#*:.%.:..*.#",
      "##########E#",
      "############",
    ],
    // Yechim (qator,ustun; 0 dan):
    // (1,5) olmos. Chap ustundan pastga: (4,3) olmos, (4,5) kirka.
    // (1,10) → (4,10), pastga qarab kirka: (5,10) buziladi. (7,10) → chapga.
    // (7,5) da o'ngga qarab kirka: (7,6) buziladi, ustidagi (6,6) tosh chuqurga (9,6) tushadi.
    // (7,8) va (7,2) olmoslar. (7,2) da pastga kirka: (8,2) → yashirin xona, (9,2) qizil olmos.
    // (7,10) → (11,10), (11,8) checkpoint. (11,3) olmos, pastga qarab kirka: (12,3).
    // (13,1) olmos. (13,4) ni buzib o'ngga: (13,9) olmos → (14,10) chiqish. Jami 7.
  },
  {
    id: "1-5",
    world: 1,
    name: "Ilonlar yo'lagi",
    need: 5,
    hint: "Ilonga tegma! Barg ostidan tosh tashlab uni yo'q qil yoki chuqurchalarda kutib tur.",
    story: null,
    boss: null,
    map: [
      "##############",
      "#P..::..:..*.#",
      "#.####O#O###:#",
      "#.:*.::#:.:.:#",
      "######.#.###.#",
      "#*.........S*#",
      "#.####.#.#####",
      "#.C.O.:::::*##",
      "#####.####.###",
      "#*.......S...#",
      "#:###.######.#",
      "#R######*:...#",
      "############E#",
      "##############",
    ],
    // Yechim (qator,ustun; 0 dan):
    // (3,3) olmos. (3,5) dan (3,6) bargini qazib, qayt — (2,6) tosh 6-ustun bo'ylab (6,6) chuqurga tushadi,
    //   yo'lda ilon bo'lsa uni o'ldiradi. Xuddi shunday (3,9) dan (3,8) — (2,8) tosh.
    // (1,11) olmos, (1,12) → (4,12) → (5,12) olmos. 5-qator bo'ylab chapga (5,1) olmos.
    //   Ilon tirik bo'lsa — (4,6)/(6,6)/(4,8)/(6,8) chuqurchalarida yo'l berib o't.
    // (6,1) → (7,2) checkpoint. (7,3) dan o'ngga 2 marta bos: tosh (7,5) dan (9,5) ga, keyin (10,5) ga tushadi.
    // (7,6)…(7,11) olmos. (8,10) → 9-qator: (9,1) olmos, (10,1) → (11,1) qizil.
    // (10,12) → (11,8) olmos → (12,12) chiqish. Jami 7.
  },
  {
    id: "1-6",
    world: 1,
    name: "Tikanli zal",
    need: 5,
    hint: "Tikanlarga tegma! Qizil taglikli tikanlar navbat bilan chiqadi - yashiringanda tez o'tib ol.",
    story: null,
    boss: null,
    map: [
      "##############",
      "#P.:..^*^...:#",
      "##.:.^...^.*.#",
      "#:.*...^.^.:.#",
      "#R:..^.^.....#",
      "############.#",
      "#H.C.tttttt..#",
      "#.############",
      "#....t.t.t.*.#",
      "#*:^^^*^^^^^.#",
      "############.#",
      "#E.tt*.:tttt.#",
      "##############",
    ],
    // Yechim (qator,ustun; 0 dan). Vaqtli tikan: 10 tick yashirin, 10 tick chiqib turadi.
    // Yuqori zal: (3,3) olmos, (3,5) tirqishdan o'ngga, (2,7) → (1,7) olmos, (2,11) olmos.
    // Qizil: (3,2) → (3,1) → (4,1).
    // (4,12) → (6,12). 6-qatordagi 6 ta vaqtli tikandan yashirin paytda o't: (6,3) checkpoint, (6,1) yurak.
    // (7,1) → 8-qator: har vaqtli tikandan keyin xavfsiz katakda kutib o't. (8,11) olmos,
    //   (9,1) olmos, (9,6) olmos ((8,6) dan pastga).
    // (8,12) → (11,12). 11-qatorda tikanlardan o'tib (11,5) olmos → (11,1) chiqish. Jami 7.
  },
  {
    id: "1-7",
    world: 1,
    name: "Chirigan ko'prik",
    need: 5,
    hint: "Ko'prik ortingdan qulaydi. Ustidagi toshlar pastga tushadi. O'rgimchakdan ehtiyot bo'l!",
    story: null,
    boss: null,
    map: [
      "############",
      "#P..:*....:#",
      "#.#O#O#O####",
      "#.========.#",
      "###.#.#.##:#",
      "###.#.#.##*#",
      "###.#X#.##*#",
      "#*.........#",
      "#:#.#.#.####",
      "#:##########",
      "#:C..=====*#",
      "#.#####.##:#",
      "#.#####X##R#",
      "#:#####.####",
      "#*.:.*.:..E#",
      "############",
    ],
    // Yechim (qator,ustun; 0 dan):
    // (1,5) olmos. (2,1) → (3,1) → ko'prik bo'ylab o'ngga (3,10). Ko'prik orqada qulaydi,
    //   3 ta tosh pastga tushadi: 5-ustundagisi o'rgimchakni o'ldiradi, hammasi (8,x) chuqurlarga tushadi.
    // (4,10) → (5,10), (6,10) olmoslar. 7-qator bo'ylab chapga (7,1) olmos.
    // (8,1) → (10,1) → (10,2) checkpoint. 2-ko'prik bo'ylab o'ngga (10,10) olmos, (12,10) qizil.
    //   Qaytishda (10,7) dan o'rgimchak chiqib keladi — u pastga ketganda o't.
    // (11,1) → (14,1) olmos, (14,5) olmos → (14,10) chiqish. Jami 7.
  },
  {
    id: "1-8",
    world: 1,
    name: "Ibodatxona yuragi",
    need: 10,
    hint: "Hamma sinovlar bir joyda. Mash'alalarni yoq - xato qilsang, o'sha yerdan boshlaysan.",
    story: null,
    boss: null,
    map: [
      "##############",
      "#P..O..:*.:.:#",
      "######.#####:#",
      "#########.O::#",
      "#########:*#:#",
      "#*C..:......:#",
      "####.O########",
      "####.:########",
      "#*.......S..*#",
      "#.###.######%#",
      "#.##########R#",
      "#.tttt.:..t.##",
      "######.####.##",
      "#####^$^###:##",
      "#k.:..*.^.C..#",
      "#.##O#######:#",
      "#.==========H#",
      "####.#########",
      "####X#########",
      "####.#########",
      "####.#########",
      "#*:..K..:.*.E#",
      "####.#########",
      "##############",
    ],
    // Yechim (qator,ustun; 0 dan). Kirka 1-4 dan beri Dinovda.
    // (1,3) dan o'ngga ikki marta itar — tosh (2,6) ga tushadi. (1,8) olmos.
    // (1,12) → (5,12) → (5,9) → (4,9) barg: (3,10) tosh (4,10) olmos ustida — (4,9) qazib chiq,
    //   tosh chapga dumalaydi; yoki (3,11) dan chapga itar. (4,10) olmos.
    // 5-qator: (5,2) checkpoint, (5,1) olmos. (6,4) → (7,4) dan (7,5) bargini qazib qayt —
    //   (6,5) tosh ilon yo'lagi orqali (9,5) chuqurga tushadi.
    // 8-qator: (8,1) va (8,12) olmoslar. (8,12) da pastga kirka: (9,12) → (10,12) qizil.
    // (9,1) → (11,1). Vaqtli tikanlardan o'tib (11,6) → (12,6) → (13,6) sandiq (+5).
    // (11,9)…(11,11) → (14,11), (14,10) checkpoint. (15,12) → (16,12) yurak.
    // Ko'prik bo'ylab chapga (16,1). (15,4) tosh ko'prik qulaganda o'rgimchakni bosib (22,4) ga tushadi.
    // (15,1) → (14,1) kalit, (14,6) olmos. (16,4) dan pastga (21,4). (21,1) olmos.
    // (21,5) kumush eshik → (21,10) olmos → (21,12) chiqish. Jami 8 olmos + sandiq = 13.
  },
  {
    id: "1-B",
    world: 1,
    name: "Tosh Kobra",
    need: 0,
    hint: "Barglarni yon tomondan qazib, toshni kobraning BOSHIGA tushir. 3 zarba kerak!",
    story: "kobra_oldi",
    boss: "kobra",
    map: [
      "##########",
      "#P......E#",
      "#.O.O.O.O#",
      "#.:.:.:.:#",
      "##.#.#.#.#",
      "##.#.#.#.#",
      "##.#.#.#.#",
      "##.#.#.#.#",
      "##.#.#.#.#",
      "##.#.#.#.#",
      "#..Z.....#",
      "##########",
    ],
    // Yechim: Kobra 10-qatorda chapga-o'ngga sudraladi. Dinov 3-qatordagi toq ustunda turib
    // yonidagi bargni (3,2)/(3,4)/(3,6)/(3,8) qazib qaytadi — tosh shaxta bo'ylab ~8 tickda yo'lakka tushadi.
    // Kobra boshi shu ustunga yetib kelishini oldindan hisoblab tushirish kerak. 3 zarbadan keyin
    // (1,8) eshik ochiladi. Toshlar tugasa, shiftdan yangilari tushadi. Ochiq shaxta ustida
    // tursang, zahar tomchisi tegishi mumkin.
  },
];

// Sahnalar (GDD 2): har kadr — rasm (kodda chiziladi) va matn
const STORIES = {
  prolog: [
    { pic: "office", text: "Toshkent, kechqurun. Dinov hali ham ishxonada, kompyuter oldida." },
    { pic: "box", text: "Eshik taqilladi. Ostonada eski yog'och quti turardi." },
    { pic: "diary", text: "Ichida bobosining kundaligi: \"Turon Yuragi - ming yillik olmos. Uni uch bo'lakka bo'lib, dunyoning uch chekkasiga yashirdim.\"" },
    { pic: "map", text: "Yirtiq xarita chetida - qora qo'lqop izi. Kimdir uni Dinovdan oldin ko'rgan..." },
    { pic: "hat", text: "Dinov shlyapasini kiydi: \"Unda men birinchi yetib boraman!\"" },
    { pic: "temple", text: "1-dunyo: Yashil Ibodatxona. Changalzor ichidagi unutilgan ibodatxona." },
  ],
  kobra_oldi: [
    { pic: "temple", text: "Ibodatxona yuragida tosh qimirladi..." },
    { pic: "cobra", text: "Tosh Kobra! U Turon Yuragining birinchi bo'lagini qo'riqlaydi." },
    { pic: "hat", text: "\"Qurolim yo'q... lekin toshlar bor. Boshiga tushiraman!\"" },
  ],
  kobra_keyin: [
    { pic: "shard", text: "Kobra qulab tushdi. Birinchi bo'lak Dinovning qo'lida!" },
    { pic: "map", text: "Xaritadagi keyingi belgi - tog' tepasidagi Temir Qal'a." },
  ],
};

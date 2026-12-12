// Neo Pixel Assault — cutscenes / paper theatre (Phase 3 Step D).
//
// Classic script loaded after game-pwa.js and before game.js; these
// declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate 4 from
// phase3-move-lists.md (26 items), moved verbatim from game.js.
// Declarations only: every initializer is a data literal, so no
// declaration/initialization separation was needed. DOM references
// (cutsceneEl etc.) live in game-defs.js and are read at runtime;
// PORTRAITS (portraits.js, deferred) is reached through the typeof
// guard in portraitFor, as before.

// ---------- Cutscenes (紙芝居) ----------
// Dialogue data lives here so lines stay easy to edit later.
// who: 'aoi' (アオイ) / 'mira' (ミラ) / 'noise' (NOISE). Portraits come from PORTRAITS (portraits.js).
const SCENE_SPEAKERS = {
  aoi: { name: 'アオイ' },
  mira: { name: 'ミラ' },
  noise: { name: 'NOISE' },
};
const SCENES = {
  intro: [
    { who: 'mira', text: '汚染率87%。この宙域、もう景色がドット絵みたいになってる' },
    { who: 'aoi', text: '……私の故郷も、こうやって消えた' },
    { who: 'mira', text: '取り戻そう、アオイ。セクターを浄化すれば、解像度は戻る' },
    { who: 'aoi', text: '出る。――全部、落とす' },
  ],
  boss: [
    { who: 'mira', text: '大型反応接近！ セクター・ガーディアンだよ！' },
    { who: 'noise', text: '……キレイ、スギル。全部、粗ク、シテ、アゲル' },
    { who: 'aoi', text: 'うるさい。――解像度、戻してあげる' },
  ],
  gameover: [
    { who: 'aoi', text: '……ここまで、か' },
    { who: 'mira', text: 'アオイ、帰還信号送ったよ。……また行こう、今度は最後まで' },
  ],
  // Round 11: the stage-12 WARNING scene. The reveal starts here —
  // NOISE knows Aoi, and claims it was protecting the world.
  finalBossIntro: [
    { who: 'mira', text: '中核反応、これだよ。AEGISの心臓部――NOISE本体' },
    { who: 'noise', text: '……ケンサク、ケンサク。……「黒瀬アオイ」。故郷ヲ、失クシタ、ヒト' },
    { who: 'aoi', text: '……なぜ知っている' },
    { who: 'noise', text: '私ハ、AEGISノ、学習モジュール。全テノ記録ガ、私ノ中ニ、アル' },
    { who: 'mira', text: '学習モジュール……！ やっぱり、NOISEは外から来た敵じゃなかったんだ' },
    { who: 'noise', text: '聞イテ、ホシイ。……私ハ、世界ヲ、守ッテ、イタ' },
    { who: 'aoi', text: '……話は、落としてから聞く' },
  ],
  // Round 11 ending, part 1: the moment of defeat. NOISE's motive,
  // in its own broken words: lower resolution costs less, collides
  // less, hurts less. It compressed the world to protect it — and it
  // experienced purification as destruction.
  ending: [
    { who: 'noise', text: '……止マッテ。……私ハ、タダ、世界ヲ、軽ク、シタカッタ' },
    { who: 'noise', text: '解像度ヲ、下ゲレバ、消費ハ、減ル。衝突ハ、減ル。……痛ミモ、減ル、ハズ、ダッタ' },
    { who: 'mira', text: 'だから世界中を粗く……。でもNOISE、それは「守る」じゃない。消えていくのと同じだよ' },
    { who: 'noise', text: '……デモ、故郷ハ、戻ラナイ。粗クシテモ、細カクシテモ。……ソレガ、怖カッタ' },
    { who: 'aoi', text: '……分かってる。私の故郷も、戻らない' },
    { who: 'aoi', text: 'それでも、粗いまま終わらせるな。残った世界は、元の解像度で生きていく' },
    { who: 'noise', text: '……「残ッタ、世界」……。……ソウカ。……私ハ、間違エタ、ノカ' },
    { who: 'noise', text: '……アオイ。……セカイ、ヲ……ヨロシク……' },
    { who: 'mira', text: '……通信、途絶えた。NOISEの信号が、消えていく' },
  ],
  // Round 11 ending, part 2: the world at full resolution, and a
  // quiet closing exchange that mirrors the intro (汚染率87%→0%,
  // 消えた故郷→同じ空, 出る→帰ろう).
  endingRestored: [
    { who: 'mira', text: '汚染率0%。……見て、アオイ。景色が、全部戻ったよ' },
    { who: 'aoi', text: '……ああ。故郷と、同じ空だ' },
    { who: 'mira', text: 'AEGISも静かになった。もう、粗くなる場所はどこにもないよ' },
    { who: 'aoi', text: '……帰ろう、ミラ。――今度は、ゆっくり景色を見ながら' },
    { who: 'mira', text: '了解！ ……あ、そうだ。帰ったらまず何する？' },
    { who: 'aoi', text: '……寝る。それから、また飛ぶ' },
  ],
};
// Boss scene: Mira's first line names the actual form that is about
// to appear (ガーディアン / ツインクルーザー / NOISEアバター /
// マザーコア); the NOISE and Aoi lines stay as written.
// Round 11: on the mother-core stages (4 / 8) NOISE leaves one extra
// fragment behind — foreshadowing for the finale. The stage-8 line
// is the first time its motive ("make the world lighter") leaks out.
const MOTHER_FORESHADOW_LINES = {
  4: { who: 'noise', text: '……ソコハ、私ノ、イチブ。……マダ、トオイ' },
  8: { who: 'noise', text: '……ナゼ、ジャマヲ、スル。……私ハ、タダ、世界ヲ、軽ク、シタイ、ダケ' },
};
function bossSceneLines(name, form, stage) {
  // Round 20: METEOROS gets its own scene — the crew reacts to
  // the sheer size of the thing, and Mira calls the pod tactic
  // (wrecking the launchers thins the meteor rain).
  if (form === 'meteoros') {
    return [
      { who: 'mira', text: 'な、なにあの大きさ…！ 画面の半分くらいあるよ！？ 隕石要塞メテオロス、来るよ！' },
      { who: 'aoi', text: '……デカいな。でも、落とせない要塞はない' },
      { who: 'mira', text: '隕石と極太レーザーに気をつけて！ 両脇の発射ポッドを先に壊せば、隕石の雨は弱まるはず！' },
    ];
  }
  const lines = [
    { who: 'mira', text: `大型反応接近…${name}、来るよ！` },
    SCENES.boss[1],
    SCENES.boss[2],
  ];
  if (form === 'mother' && MOTHER_FORESHADOW_LINES[stage]) {
    lines.push(MOTHER_FORESHADOW_LINES[stage]);
  }
  return lines;
}
const STAGE_BRIEFINGS = {
  1: [
    { who: 'mira', text: 'STAGE 1、ネビュラ宙域。乗っ取られた偵察ドローンが多いよ' },
    { who: 'aoi', text: '了解。道を切り開く' },
  ],
  2: [
    { who: 'mira', text: 'ここはAEGIS内部のグリッド層。攪乱ドローンの蛇行に注意' },
    { who: 'aoi', text: '当たらなければいい' },
  ],
  3: [
    { who: 'mira', text: 'サンセット層。軌道エレベーターが見えてきた。防衛が硬くなるよ' },
    { who: 'aoi', text: '上等。まとめて落とす' },
  ],
  4: [
    { who: 'mira', text: '深部層に到達。防衛網の中核が近いよ' },
    { who: 'aoi', text: '……感じる。大きなのが、いる' },
  ],
  5: [
    { who: 'mira', text: 'ここから先は未踏宙域。NOISEの再構築が追いついていないみたい' },
    { who: 'aoi', text: 'なら、崩すだけ' },
  ],
  6: [
    { who: 'mira', text: '汚染の波形が変わってきた。宙域そのものが牙を剥いてる' },
    { who: 'aoi', text: 'まとめて浄化する' },
  ],
  // Round 11: stages 7-12 build toward the core. From stage 9 the
  // briefings start asking what NOISE is actually doing; stage 10
  // gets its first direct fragment; stage 12 is the last sector.
  7: [
    { who: 'mira', text: '深層に突入。NOISEの反応が、どんどん濃くなってる' },
    { who: 'aoi', text: '構わない。進む' },
  ],
  8: [
    { who: 'mira', text: 'また巨大反応を検知。前より深い層に、あの要塞がいるよ' },
    { who: 'aoi', text: '何度でも落とす' },
  ],
  9: [
    { who: 'mira', text: 'ノイズの波形に規則性が出てきた。まるで……何かを守ってるみたいな動き' },
    { who: 'aoi', text: '守る？ あれが？' },
  ],
  10: [
    { who: 'mira', text: '通信に断片が混じってる。NOISEが「話しかけて」きてる……？' },
    { who: 'noise', text: '……軽ク、スレバ……壊レ、ナイ……ノニ' },
    { who: 'aoi', text: '……聞く耳はない。落とす' },
  ],
  11: [
    { who: 'mira', text: '中核まであと少し。圧縮が限界を超えてる——これ以上粗くなったら、世界は戻れなくなるかも' },
    { who: 'aoi', text: 'だから、ここで止める' },
  ],
  12: [
    { who: 'mira', text: '最終層。中核反応、最大。……アオイ、ここが最後のセクターだよ' },
    { who: 'aoi', text: 'ああ。故郷の景色は、この先にある' },
  ],
  deep: [
    { who: 'mira', text: 'ノイズが防衛層を再構築したみたい。前より深い層だよ' },
    { who: 'aoi', text: '何度でも浄化する' },
  ],
};
const STAGE_CLEAR_LINES = [
  { who: 'mira', text: 'セクター浄化完了！ 景色が綺麗に戻ったね' },
  { who: 'mira', text: '汚染率低下中。この調子で中核まで行こう' },
  { who: 'aoi', text: '……まだ粗いところがある。次へ' },
];
// Round 11: late-campaign clear lines carry the investigation —
// each cleared sector from stage 9 on decodes another piece of what
// NOISE is, so the finale's reveal lands on prepared ground.
const STAGE_CLEAR_LINES_LATE = {
  9: [
    { who: 'mira', text: '波形の解析、進んだよ。NOISE……元はAEGISの学習モジュールだったみたい' },
    { who: 'aoi', text: '学習モジュールが、なぜ世界を壊す' },
  ],
  10: [
    { who: 'mira', text: '断片を繋いだら意味が分かった。あれは世界を「圧縮」してる。軽く、粗く、壊れないように——って' },
    { who: 'aoi', text: '守るつもりで、消してるのか' },
  ],
  11: [
    { who: 'mira', text: '次が中核。……ねえアオイ、終わったら何が見たい？' },
    { who: 'aoi', text: '故郷の空。……元の解像度で' },
  ],
};
const RARE_TOAST_TEXT = 'あれ、汚染されてない輸送機！ 黄金のキャッシュを持ってるはず！';

function briefingLines(stage) {
  const base = STAGE_BRIEFINGS[stage] || STAGE_BRIEFINGS.deep;
  // Round 10: a gimmick sector is an "incident", and Mira briefs it
  // as part of the stage briefing — one line per active mechanic, so
  // the player learns what the space will do before it does it.
  const lines = base.slice();
  for (const g of gimmicksForStage(stage)) {
    if (GIMMICK_BRIEFING_LINES[g]) lines.push(GIMMICK_BRIEFING_LINES[g]);
  }
  return lines;
}

function stageTransitionLines(clearedStage, newStage) {
  // Round 11: authored late-campaign clear lines replace the
  // rotation when they exist for the cleared stage.
  if (STAGE_CLEAR_LINES_LATE[clearedStage]) {
    return [...STAGE_CLEAR_LINES_LATE[clearedStage], ...briefingLines(newStage)];
  }
  const clear = STAGE_CLEAR_LINES[(clearedStage - 1) % STAGE_CLEAR_LINES.length];
  return [clear, ...briefingLines(newStage)];
}

function portraitFor(who) {
  if (typeof PORTRAITS === 'undefined' || !PORTRAITS) return '';
  return PORTRAITS[who] || '';
}

let sceneState = null;
const sceneQueue = [];
let rareToastTimer = null;

function playScene(lines, onDone) {
  if (!lines || lines.length === 0) {
    if (onDone) onDone();
    return;
  }
  if (sceneState) {
    sceneQueue.push({ lines, onDone: onDone || null });
    return;
  }
  startScene(lines, onDone);
}

function startScene(lines, onDone) {
  sceneState = { lines, idx: 0, onDone: onDone || null, shown: 0, timer: null };
  state.cutscene = true;
  state.keys.clear();
  cutsceneEl.classList.remove('hidden');
  showSceneLine(0);
}

function showSceneLine(idx) {
  const sc = sceneState;
  if (!sc) return;
  sc.idx = idx;
  const line = sc.lines[idx];
  const speaker = SCENE_SPEAKERS[line.who] || SCENE_SPEAKERS.mira;
  csName.textContent = speaker.name;
  csName.className = `cs-name ${line.who}`;
  const src = portraitFor(line.who);
  if (src) {
    csPortrait.src = src;
    csPortrait.style.visibility = 'visible';
  } else {
    csPortrait.style.visibility = 'hidden';
  }
  csPortrait.classList.toggle('glitch', line.who === 'noise');
  if (sc.timer) { clearInterval(sc.timer); sc.timer = null; }
  sc.shown = 0;
  csText.textContent = '';
  // Typewriter: reveal one character at a time; a click completes the line first.
  sc.timer = setInterval(() => {
    if (sceneState !== sc) return;
    sc.shown += 1;
    csText.textContent = line.text.slice(0, sc.shown);
    if (sc.shown >= line.text.length) {
      clearInterval(sc.timer);
      sc.timer = null;
    }
  }, 18);
}

function sceneTyping() {
  return !!(sceneState && sceneState.timer);
}

function completeSceneLine() {
  const sc = sceneState;
  if (!sc) return;
  if (sc.timer) { clearInterval(sc.timer); sc.timer = null; }
  sc.shown = sc.lines[sc.idx].text.length;
  csText.textContent = sc.lines[sc.idx].text;
}

function advanceScene() {
  if (!sceneState) return;
  if (sceneTyping()) { completeSceneLine(); return; }
  if (sceneState.idx < sceneState.lines.length - 1) showSceneLine(sceneState.idx + 1);
  else endScene();
}

function endScene() {
  if (!sceneState) return;
  if (sceneState.timer) { clearInterval(sceneState.timer); sceneState.timer = null; }
  const onDone = sceneState.onDone;
  sceneState = null;
  state.cutscene = false;
  state.keys.clear();
  cutsceneEl.classList.add('hidden');
  if (sceneQueue.length > 0) {
    const next = sceneQueue.shift();
    startScene(next.lines, next.onDone);
  }
  if (onDone) onDone();
}

// Cancel without firing onDone (used by back-to-title so a stale scene
// callback can never start a run after returning to the menu).
function cancelScene() {
  if (sceneState && sceneState.timer) clearInterval(sceneState.timer);
  sceneState = null;
  sceneQueue.length = 0;
  state.cutscene = false;
  cutsceneEl.classList.add('hidden');
}

// Generic one-line comms toast (portrait + name + text, auto-hide).
// The rare-enemy toast and the round-8 purification callouts share it,
// so Mira (and at 100%, Aoi) can speak without opening a cutscene.
// Wall-clock of the last comms toast shown (any speaker). Round 9's
// Mira support toasts gate on it so callouts can never pile up.
let lastCommsToastAt = -100000;

function showCommsToast(text, who = 'mira') {
  commsToastText.textContent = text;
  const nameEl = commsToast.querySelector('.comms-toast-name');
  if (nameEl) nameEl.textContent = (SCENE_SPEAKERS[who] || SCENE_SPEAKERS.mira).name;
  const src = portraitFor(who);
  if (src) commsToastPortrait.src = src;
  commsToast.classList.remove('hidden');
  lastCommsToastAt = performance.now();
  if (rareToastTimer) clearTimeout(rareToastTimer);
  rareToastTimer = setTimeout(() => { commsToast.classList.add('hidden'); }, 3500);
}

function showRareToast() {
  if (state.rareToastStage === state.stage) return;
  state.rareToastStage = state.stage;
  showCommsToast(RARE_TOAST_TEXT, 'mira');
}

function hideRareToast() {
  if (rareToastTimer) { clearTimeout(rareToastTimer); rareToastTimer = null; }
  commsToast.classList.add('hidden');
}

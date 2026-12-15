// Neo Pixel Assault — deferred loading + PWA client (Phase 3 Step D).
//
// Classic script loaded after enemy-patterns.js and before game.js;
// these declarations share the global lexical scope with game.js,
// noise-v4.js and the developer portal. This is candidate 8 from
// phase3-move-lists.md (64 items), moved verbatim from game.js with
// declaration/initialization separation (plan R01/R22): this file is
// declarations only. Every initialization statement (listener
// registration, service-worker registration, heartbeat start, the
// deferred-loader calls) stays in game.js at its original position
// and in its original order, so startup timing — including the
// Math.random() consumption in the pwaTabId assignment — is
// unchanged. Two initializers are separated for the same reason:
// PWA_KNOWN_KEYS (its initializer references the residual consts
// PROFILE_KEY / DEBUG_UNLOCK_KEY in game.js, which would be in
// their temporal dead zone here) and pwaTabId (random/timing) are
// declared here as `let ... = null` and assigned in game.js where
// the original const declarations stood. BUILD_VERSION and
// pwaImportFrozen intentionally remain in game.js.

// ---- Phase 5: deferred loading of non-critical scripts ----------
// portraits.js (192KB of base64 portrait data) and
// developer-portal.js (debug-only UI) used to be blocking <script>
// tags ahead of game.js: every player paid their transfer and
// parse before the title screen could respond, although portraits
// are first painted by the title cast / cutscenes and the portal
// only exists for debug-unlocked users. Both files remain in the
// SW required precache, so offline availability is unchanged —
// they are now fetched in parallel with the opening film instead
// of in series before it. portraitFor() already tolerates
// PORTRAITS being absent, and the title cast is re-filled when
// the file lands. The portal loader re-runs from unlockDebug(),
// so a mid-session code unlock loads it then.
// Review R05: a failed fetch must not latch a loader for the
// whole session (first visit before the SW controls the page, a
// dropped connection, a transient 404). Both loaders therefore
// clear their started flag on error, and retry triggers exist:
// the 'online' event (below) for both, unlockDebug() re-entry
// for the portal. The loaded flag is separate, so a success is
// never fetched twice.
let deferredPortraitsStarted = false;
let deferredPortraitsLoaded = false;
function loadPortraitsDeferred() {
  if (deferredPortraitsStarted || deferredPortraitsLoaded) return;
  deferredPortraitsStarted = true;
  try {
    const s = document.createElement('script');
    s.src = 'portraits.js';
    s.onload = () => {
      deferredPortraitsLoaded = true;
      fillTitleCastPortraits();
    };
    s.onerror = () => { deferredPortraitsStarted = false; };
    (document.head || document.body).appendChild(s);
  } catch {
    // Even a synchronous failure leaves the loader retryable;
    // until a retry lands, portraitFor() returns '' as before.
    deferredPortraitsStarted = false;
  }
}

let deferredPortalStarted = false;
let deferredPortalLoaded = false;
function ensureDeveloperPortal() {
  if (deferredPortalStarted || deferredPortalLoaded || !debugTools.unlocked) return;
  deferredPortalStarted = true;
  try {
    const s = document.createElement('script');
    s.src = 'developer-portal.js?v=noise-v4-1';
    s.onload = () => { deferredPortalLoaded = true; };
    s.onerror = () => { deferredPortalStarted = false; };
    (document.head || document.body).appendChild(s);
  } catch {
    deferredPortalStarted = false;
  }
}

const PWA_SAVE_FORMAT = 'neo-pixel-assault-save';
const PWA_SAVE_FORMAT_VERSION = 1;
// Every localStorage key the game owns (run save, profile, debug
// unlock). Export/import covers exactly these — nothing else in the
// origin's storage is read or written.

let PWA_KNOWN_KEYS = null;

const appVersionEl = document.getElementById('appVersion');
const installAppButton = document.getElementById('installAppButton');
const exportSaveButton = document.getElementById('exportSaveButton');
const importSaveButton = document.getElementById('importSaveButton');
const importSaveFile = document.getElementById('importSaveFile');
const saveDataFeedback = document.getElementById('saveDataFeedback');
const pwaUpdateNotice = document.getElementById('pwaUpdateNotice');
const pwaUpdateButton = document.getElementById('pwaUpdateButton');
const pwaUpdateDismiss = document.getElementById('pwaUpdateDismiss');
const iosInstallGuide = document.getElementById('iosInstallGuide');

function setSaveDataFeedback(message) {
  if (saveDataFeedback) saveDataFeedback.textContent = message;
}

// --- Import freeze (R03e) -----------------------------------------
// pwaImportFrozen (declared with var at the top of game.js — see
// the note there) is set the moment a save import has been written
// and never cleared: the page reloads right after, and until it
// does, saveProgress / saveProfile / the debug-unlock write all
// refuse to flush the still-running in-memory state over the
// imported data. This accessor is a hoisted function declaration
// so the save paths above can consult it.
function pwaWritesFrozen() {
  return !!pwaImportFrozen;
}

// The new worker installs and WAITS. The notice below is the only
// path to applying it, and the apply button is only offered while
// the player is at the title/menus — an update can never reload
// the page mid-run.
let pwaWaitingWorker = null;
let pwaUpdateDismissed = false;
let pwaReloadArmed = false;
// Round 25 review (R02): from the moment the player approves an
// update until the reload lands, every run-start path is locked
// (see pwaStartLocked checks in the start functions), so a run can
// never begin inside the apply window.
let pwaUpdateApplying = false;
function pwaStartLocked() {
  return pwaUpdateApplying;
}
// Second review (R20): if the approved activation never lands —
// controllerchange does not arrive — the start lock must not hold
// the game hostage forever. After this timeout the lock is
// released, the start buttons come back, and the still-waiting
// worker can be applied again from the still-visible notice.
const PWA_APPLY_TIMEOUT_MS = 10000;
let pwaApplyTimer = null;
const pwaUpdateTextEl = pwaUpdateNotice ? pwaUpdateNotice.querySelector('.pwa-update-text') : null;
const PWA_UPDATE_DEFAULT_TEXT = pwaUpdateTextEl ? pwaUpdateTextEl.textContent : '';
let pwaUpdateNoticeTextOverride = null;

function setPwaStartButtonsDisabled(disabled) {
  for (const btn of [startButton, continueButton, endlessButton, bossRushButton]) {
    if (btn) btn.disabled = disabled;
  }
}

function releasePwaApplyLock() {
  if (pwaApplyTimer) { window.clearTimeout(pwaApplyTimer); pwaApplyTimer = null; }
  pwaUpdateApplying = false;
  pwaReloadArmed = false;
  setPwaStartButtonsDisabled(false);
  pwaUpdateNoticeTextOverride = '更新を適用できませんでした。お手数ですが、もう一度「更新する」を押してください。';
  refreshPwaUpdateNotice();
}

// "In play" for update purposes (R02): not just an actively ticking
// run — the intro/briefing cutscenes, a boss rush, the pause
// overlay, the upgrade choice and the ending sequence all count.
// state.started stays true from a run's first scene until the
// player is back at the title, which covers most of these; the
// rest are named explicitly so no state slips through.
function pwaRunInProgress() {
  if (typeof state !== 'object' || !state) return false;
  return !!(
    state.started ||
    state.running ||
    state.paused ||
    state.cutscene ||
    state.bossRush ||
    state.ending ||
    state.upgradeChoosing
  );
}

function refreshPwaUpdateNotice() {
  if (!pwaUpdateNotice) return;
  if (!pwaWaitingWorker || pwaUpdateDismissed) {
    pwaUpdateNotice.classList.add('hidden');
    return;
  }
  pwaUpdateNotice.classList.remove('hidden');
  if (pwaUpdateTextEl) pwaUpdateTextEl.textContent = pwaUpdateNoticeTextOverride || PWA_UPDATE_DEFAULT_TEXT;
  if (pwaUpdateButton) pwaUpdateButton.classList.toggle('hidden', pwaRunInProgress());
}

const pwaVersionWarningEl = document.getElementById('pwaVersionWarning');

// --- Install hint -------------------------------------------------
// Round 25 review (P3): the settings entry is the re-offer path.
// The button now stays available in the settings modal whenever
// the game is not already running standalone — even after the
// player dismissed the browser prompt once (the dismissal is still
// recorded, it just no longer removes the manual entry; opening
// settings and tapping the button is itself the player's choice).
// On iOS there is no beforeinstallprompt at all, so the button
// (and a standing note on iOS) surfaces the manual steps instead.
let deferredInstallPrompt = null;

function pwaIsStandalone() {
  return (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}

function pwaIsIos() {
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && window.navigator.maxTouchPoints > 1);
}

function refreshInstallButton() {
  if (!installAppButton) return;
  installAppButton.classList.toggle('hidden', pwaIsStandalone());
  if (iosInstallGuide) {
    iosInstallGuide.classList.toggle('hidden', pwaIsStandalone() || !pwaIsIos());
  }
}

// --- Multi-tab coordination (second review, R16) ------------------
// An import in one tab is only half the battle: every OTHER open
// tab still holds the OLD in-memory save/profile and would flush
// it back over the imported data on its next saveProgress /
// saveProfile. Two mechanisms guard against that:
//   * Presence: each tab heartbeats into localStorage every 5 s
//     (key per tab, timestamped; stale after 15 s) and answers a
//     BroadcastChannel roll-call. An import REFUSES to start while
//     another live tab is detected — the player is asked to close
//     the other tabs/windows first. Tabs that never answer are
//     covered as long as they run this build (their heartbeat is
//     visible even when a roll-call reply is missed); a tab running
//     an OLDER build has neither mechanism — that residual risk is
//     documented in docs/pwa.md.
//   * Completion broadcast: when an import lands, the importing tab
//     broadcasts 'pwa-import-done'; every other tab freezes its
//     own writes on receipt (the same pwaImportFrozen guard the
//     importer uses) and tells the player to reload — so even a
//     tab that appeared mid-import cannot clobber the new data.
// The heartbeat keys are coordination scratch only: they are not
// part of the save format, are never exported, and a tab removes
// its own key on unload (crashed tabs' keys simply go stale).
const PWA_TAB_HEARTBEAT_PREFIX = 'neo-pixel-assault-tab-';
const PWA_TAB_HEARTBEAT_MS = 5000;
const PWA_TAB_STALE_MS = 15000;
const PWA_TAB_PRUNE_MS = 10 * 60 * 1000;
const PWA_ROLL_CALL_TIMEOUT_MS = 350;

let pwaTabId = null;

let pwaChannel = null;

function pwaHeartbeatKey() {
  return PWA_TAB_HEARTBEAT_PREFIX + pwaTabId;
}
function pwaWriteHeartbeat() {
  try { localStorage.setItem(pwaHeartbeatKey(), String(Date.now())); } catch { /* storage unavailable */ }
}
function pwaClearHeartbeat() {
  try { localStorage.removeItem(pwaHeartbeatKey()); } catch { /* storage unavailable */ }
}
// Count OTHER tabs whose heartbeat is fresh; -1 when storage
// cannot even be scanned (the importer must fail closed then).
// Ancient heartbeat keys (crashed tabs) are pruned on sight.
function pwaCountOtherLiveTabs() {
  let count = 0;
  const now = Date.now();
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(PWA_TAB_HEARTBEAT_PREFIX)) continue;
      if (key === pwaHeartbeatKey()) continue;
      const ts = Number(localStorage.getItem(key));
      if (!Number.isFinite(ts)) continue;
      if (now - ts <= PWA_TAB_STALE_MS) count += 1;
      else if (now - ts > PWA_TAB_PRUNE_MS) {
        try { localStorage.removeItem(key); } catch { /* ignore */ }
      }
    }
  } catch {
    return -1;
  }
  return count;
}
// Ask every other tab to identify itself; resolves with the number
// of distinct responders. Catches live tabs whose heartbeat is not
// (yet) visible; a tab that never responds is still covered by its
// heartbeat as long as it runs this build.
function pwaRollCall() {
  return new Promise((resolve) => {
    if (!pwaChannel) { resolve(0); return; }
    const callId = `${pwaTabId}-${Date.now()}`;
    const responders = new Set();
    const onMessage = (event) => {
      const data = event && event.data;
      if (data && data.type === 'pwa-roll-answer' && data.to === callId && data.from && data.from !== pwaTabId) {
        responders.add(data.from);
      }
    };
    pwaChannel.addEventListener('message', onMessage);
    try { pwaChannel.postMessage({ type: 'pwa-roll-call', id: callId, from: pwaTabId }); } catch { /* channel broken */ }
    window.setTimeout(() => {
      try { pwaChannel.removeEventListener('message', onMessage); } catch { /* ignore */ }
      resolve(responders.size);
    }, PWA_ROLL_CALL_TIMEOUT_MS);
  });
}
// true = another live tab exists; false = none detected;
// 'unknown' = presence could not be determined (fail closed).
async function pwaOtherTabsPresent() {
  const byHeartbeat = pwaCountOtherLiveTabs();
  if (byHeartbeat < 0) return 'unknown';
  if (byHeartbeat > 0) return true;
  const byRollCall = await pwaRollCall();
  return byRollCall > 0;
}

// --- Save export / import -----------------------------------------
function exportSaveData() {
  const data = {};
  for (const key of PWA_KNOWN_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }
  const payload = {
    format: PWA_SAVE_FORMAT,
    version: PWA_SAVE_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'neo-pixel-assault-save.json';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  setSaveDataFeedback('セーブデータを書き出しました。');
}

// --- Save import validation (Round 25 review, R03) -----------------
// Policy (also in docs/pwa.md):
// * The whole file is validated BEFORE anything is written; any
//   violation rejects the import and the current data is untouched.
// * Known fields are checked strictly — JSON types, integer/range
//   bounds, and enum membership (paint / ship / mission types…).
//   A daily mission's label must equal the canonical label for its
//   type+target: labels are a pure function of those two, so any
//   other string is by definition not something this game wrote.
// * Unknown EXTRA fields inside the save/profile objects are
//   tolerated and carried verbatim: the game's own loaders ignore
//   them, and tolerating them keeps an export→import round-trip
//   byte-identical. (Unknown top-level storage keys are still
//   rejected — those would write outside the game's own data.)
// * Keys MISSING from the file are left untouched on import.
// * The debug-unlock key is only carried over when its value is
//   exactly '1' (the only value the game writes); anything else is
//   dropped from the write set.
const PWA_IMPORT_MAX_BYTES = 1024 * 1024;
const PWA_IMPORT_NUMBER_CAP = 1e12;

function pwaIsPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function pwaIsIntInRange(value, min, max) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}
function pwaIsNumberInRange(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function validateImportedRunSave(value) {
  if (!pwaIsPlainObject(value)) return false;
  // loadProgress treats a save without a stage as "no save", and
  // the exporter always writes one — require it, strictly.
  if (!pwaIsIntInRange(value.stage, 1, 9999)) return false;
  if ('score' in value && !pwaIsIntInRange(value.score, 0, PWA_IMPORT_NUMBER_CAP)) return false;
  if ('lives' in value && !pwaIsIntInRange(value.lives, 0, 99)) return false;
  if ('campaignCleared' in value && typeof value.campaignCleared !== 'boolean') return false;
  if ('timestamp' in value && !pwaIsNumberInRange(value.timestamp, 0, Number.MAX_SAFE_INTEGER)) return false;
  if ('upgrades' in value) {
    if (!pwaIsPlainObject(value.upgrades)) return false;
    for (const [id, level] of Object.entries(value.upgrades)) {
      const def = UPGRADE_DEFS.find((d) => d.id === id);
      if (!def) return false;
      if (!pwaIsIntInRange(level, 0, def.max)) return false;
    }
  }
  return true;
}

function validateImportedProfile(value) {
  if (!pwaIsPlainObject(value)) return false;
  if ('stats' in value) {
    if (!pwaIsPlainObject(value.stats)) return false;
    for (const statValue of Object.values(value.stats)) {
      if (!pwaIsNumberInRange(statValue, 0, PWA_IMPORT_NUMBER_CAP)) return false;
    }
  }
  if ('achievements' in value) {
    if (!pwaIsPlainObject(value.achievements)) return false;
    for (const flag of Object.values(value.achievements)) {
      if (typeof flag !== 'boolean') return false;
    }
  }
  if ('paint' in value) {
    if (typeof value.paint !== 'string' || !PAINTS.some((def) => def.id === value.paint)) return false;
  }
  if ('ship' in value) {
    if (typeof value.ship !== 'string' || !Object.prototype.hasOwnProperty.call(SHIPS, value.ship)) return false;
  }
  if ('daily' in value && value.daily !== null) {
    const daily = value.daily;
    if (!pwaIsPlainObject(daily)) return false;
    if (typeof daily.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(daily.date)) return false;
    if (!Array.isArray(daily.missions) || daily.missions.length < 1 || daily.missions.length > 3) return false;
    for (const mission of daily.missions) {
      if (!pwaIsPlainObject(mission)) return false;
      const def = MISSION_POOL.find((d) => d.type === mission.type);
      if (!def) return false;
      if (!def.targets.includes(mission.target)) return false;
      if (!pwaIsNumberInRange(mission.progress, 0, mission.target)) return false;
      if (typeof mission.done !== 'boolean') return false;
      // The label is derived (type, target) -> string; anything
      // else — including markup — is not a label this game wrote.
      if (mission.label !== def.label(mission.target)) return false;
    }
    if ('allDone' in daily && typeof daily.allDone !== 'boolean') return false;
  }
  if ('codePaints' in value) {
    if (!pwaIsPlainObject(value.codePaints)) return false;
    for (const flag of Object.values(value.codePaints)) {
      if (typeof flag !== 'boolean') return false;
    }
  }
  if ('audio' in value) {
    if (!pwaIsPlainObject(value.audio)) return false;
    if ('bgm' in value.audio && !pwaIsNumberInRange(value.audio.bgm, 0, 100)) return false;
    if ('se' in value.audio && !pwaIsNumberInRange(value.audio.se, 0, 100)) return false;
  }
  if ('perfMode' in value && typeof value.perfMode !== 'boolean') return false;
  if ('quality' in value && !QUALITY_MODES.includes(value.quality)) return false;
  if ('bossRush' in value) {
    if (!pwaIsPlainObject(value.bossRush)) return false;
    for (const field of ['bestTime', 'bestScore', 'clears']) {
      if (field in value.bossRush && !pwaIsNumberInRange(value.bossRush[field], 0, PWA_IMPORT_NUMBER_CAP)) return false;
    }
  }
  if ('story2' in value) {
    if (!pwaIsPlainObject(value.story2)) return false;
    for (const field of ['clears', 'bestScore']) {
      if (field in value.story2 && !pwaIsNumberInRange(value.story2[field], 0, PWA_IMPORT_NUMBER_CAP)) return false;
    }
    // R44: bestChapter is a chapter number (0 = not started,
    // 1-6 = authored chapters), so it is range-checked strictly.
    if ('bestChapter' in value.story2 && !pwaIsIntInRange(value.story2.bestChapter, 0, 6)) return false;
  }
  if ('pwa' in value) {
    if (!pwaIsPlainObject(value.pwa)) return false;
    if ('installDismissed' in value.pwa && typeof value.pwa.installDismissed !== 'boolean') return false;
  }
  return true;
}

// Returns the {storageKey: stringValue} write set, or null when the
// file must be rejected. Passing values are written back VERBATIM
// (the original strings), which is what makes a genuine backup
// restore byte-identical.
function validateSaveImport(parsed) {
  if (!pwaIsPlainObject(parsed)) return null;
  if (parsed.format !== PWA_SAVE_FORMAT) return null;
  if (parsed.version !== PWA_SAVE_FORMAT_VERSION) return null;
  const data = parsed.data;
  if (!pwaIsPlainObject(data)) return null;
  const keys = Object.keys(data);
  if (keys.length === 0) return null;
  for (const key of keys) {
    if (!PWA_KNOWN_KEYS.includes(key)) return null;
    if (typeof data[key] !== 'string') return null;
  }
  const writes = {};
  if (SAVE_KEY in data) {
    let save = null;
    try { save = JSON.parse(data[SAVE_KEY]); } catch { return null; }
    if (!validateImportedRunSave(save)) return null;
    writes[SAVE_KEY] = data[SAVE_KEY];
  }
  if (PROFILE_KEY in data) {
    let profileData = null;
    try { profileData = JSON.parse(data[PROFILE_KEY]); } catch { return null; }
    if (!validateImportedProfile(profileData)) return null;
    writes[PROFILE_KEY] = data[PROFILE_KEY];
  }
  if (DEBUG_UNLOCK_KEY in data && data[DEBUG_UNLOCK_KEY] === '1') {
    writes[DEBUG_UNLOCK_KEY] = '1';
  }
  if (Object.keys(writes).length === 0) return null;
  return writes;
}

// The write phase of an import, hardened by the second review:
//   R16 — refuse outright while another live tab is detected: its
//     stale in-memory state could flush over the imported data.
//   R17 — the backup READ distinguishes "key absent" (getItem →
//     null, a legitimate state recorded in the backup) from a read
//     FAILURE (an exception): a failed backup aborts the import
//     BEFORE anything is written. After writing, the new values
//     are re-read and compared before success is claimed; after a
//     rollback, the restored values are re-read and compared too —
//     if the rollback itself cannot be verified, the player is
//     told the restore FAILED, never that it succeeded.
async function performSaveImport(writes) {
  const others = await pwaOtherTabsPresent();
  if (others === 'unknown') {
    setSaveDataFeedback('読み込みに失敗しました：他のタブの確認ができませんでした。現在のセーブは変更されていません。');
    return;
  }
  if (others) {
    setSaveDataFeedback('読み込みを中止しました：このゲームが他のタブ／ウィンドウで開かれています。そちらを閉じてから読み込んでください。現在のセーブは変更されていません。');
    return;
  }
  if (!window.confirm('読み込む前に、このゲームを開いている他のタブ・ウィンドウをすべて閉じてください。\n\n現在のセーブデータを、読み込んだファイルで上書きします。ファイルに含まれないデータは現在のまま残ります。よろしいですか？')) {
    setSaveDataFeedback('読み込みをキャンセルしました。');
    return;
  }
  // R17a: back up all three keys first. A key that does not exist
  // reads back as null and is recorded as absent; a read that
  // THROWS aborts the import before any write happens.
  const backup = {};
  for (const key of PWA_KNOWN_KEYS) {
    try {
      backup[key] = localStorage.getItem(key);
    } catch {
      setSaveDataFeedback('読み込みに失敗しました：現在のセーブを退避できませんでした。現在のセーブは変更されていません。');
      return;
    }
  }
  // Re-read comparison used for both verifications below. Keys not
  // present in `expected` are not checked; an expected null means
  // "must be absent". A throwing read counts as a mismatch.
  const matchesStored = (expected) => PWA_KNOWN_KEYS.every((key) => {
    if (!Object.prototype.hasOwnProperty.call(expected, key)) return true;
    let actual;
    try { actual = localStorage.getItem(key); } catch { return false; }
    return actual === expected[key];
  });
  let writeOk = true;
  try {
    for (const key of PWA_KNOWN_KEYS) {
      if (Object.prototype.hasOwnProperty.call(writes, key)) {
        localStorage.setItem(key, writes[key]);
      }
    }
  } catch {
    writeOk = false;
  }
  // R17c: success is claimed only after the written values are
  // re-read and found exact — a silent short write must not pass.
  if (writeOk && !matchesStored(writes)) writeOk = false;
  if (!writeOk) {
    // Roll back to the backup, then verify the rollback itself
    // (R17b): only a verified restore may be reported as one.
    for (const key of PWA_KNOWN_KEYS) {
      try {
        if (backup[key] === null) localStorage.removeItem(key);
        else localStorage.setItem(key, backup[key]);
      } catch {
        // Storage is failing outright; verification below decides
        // what the player is told.
      }
    }
    if (matchesStored(backup)) {
      setSaveDataFeedback('読み込みに失敗しました：保存領域に書き込めませんでした。現在のセーブを復元しました。');
    } else {
      setSaveDataFeedback('読み込みに失敗しました：セーブの復元も確認できませんでした。書き出しておいたバックアップファイルからの読み込みをおすすめします。');
    }
    return;
  }
  // R03e: freeze the in-memory state out of storage until the
  // reload lands, so nothing flushes the old run/profile over
  // the imported data in the meantime.
  pwaImportFrozen = true;
  // R16: tell every other tab to freeze as well (see the channel
  // handler above) — a tab that appeared mid-import must not
  // clobber the imported data with its stale state either.
  if (pwaChannel) {
    try { pwaChannel.postMessage({ type: 'pwa-import-done', from: pwaTabId }); } catch { /* ignore */ }
  }
  setSaveDataFeedback('セーブデータを読み込みました。再読み込みします。（ファイルに含まれないデータは変更されていません）');
  window.setTimeout(() => window.location.reload(), 600);
}

function importSaveData(file) {
  if (!file) return;
  // R03c: a genuine export is a few KB; refuse anything huge before
  // it is even read into memory.
  if (typeof file.size === 'number' && file.size > PWA_IMPORT_MAX_BYTES) {
    setSaveDataFeedback('読み込みに失敗しました：ファイルが大きすぎます（上限は 1MB です）。現在のセーブは変更されていません。');
    return;
  }
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    let parsed = null;
    try {
      parsed = JSON.parse(String(reader.result));
    } catch {
      parsed = null;
    }
    const writes = parsed && validateSaveImport(parsed);
    if (!writes) {
      setSaveDataFeedback('読み込みに失敗しました：ファイルの形式が正しくありません。現在のセーブは変更されていません。');
      return;
    }
    performSaveImport(writes);
  });
  reader.addEventListener('error', () => {
    setSaveDataFeedback('読み込みに失敗しました：ファイルを読めませんでした。現在のセーブは変更されていません。');
  });
  reader.readAsText(file);
}

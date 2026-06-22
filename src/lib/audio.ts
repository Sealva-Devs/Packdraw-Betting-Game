/**
 * Battle/slot sound effects. Assets in public/assets/public/audio/
 * - tick.mp3: slot item passing center while spinning
 * - basic_win.mp3: single reel stop / item selected
 * - special_win.mp3: battle completed (non-jackpot)
 * - extra_win.mp3: jackpot wheel completed
 * - wheel.m4a: jackpot wheel spinning (looping; stop when spin ends)
 * - upgrade-fail.m4a: upgrader spin lost/failed
 * - alert-success.m4a: toast success
 * - sound-effect-error.m4a: toast error
 *
 * Browsers require a user gesture before playing audio. Call unlockAudio() from a
 * click/touch handler (e.g. first interaction) so subsequent play*() calls work.
 */
const AUDIO_BASE = "/assets/audio";

let unlocked = false;

function createAudio(src: string): HTMLAudioElement {
  const a = new Audio(src);
  a.preload = "auto";
  return a;
}

const TICK_POOL_SIZE = 4;
let tickPool: HTMLAudioElement[] = [];
let tickPoolIndex = 0;
let basicWinAudio: HTMLAudioElement | null = null;
let specialWinAudio: HTMLAudioElement | null = null;
let extraWinAudio: HTMLAudioElement | null = null;
let wheelAudio: HTMLAudioElement | null = null;
let upgradeFailAudio: HTMLAudioElement | null = null;
let alertSuccessAudio: HTMLAudioElement | null = null;
let soundEffectErrorAudio: HTMLAudioElement | null = null;

function getWheel(): HTMLAudioElement {
  if (!wheelAudio) {
    wheelAudio = createAudio(`${AUDIO_BASE}/wheel.m4a`);
    wheelAudio.loop = true;
  }
  return wheelAudio;
}

function getTick(): HTMLAudioElement {
  if (tickPool.length < TICK_POOL_SIZE) {
    for (let i = tickPool.length; i < TICK_POOL_SIZE; i++) {
      tickPool.push(createAudio(`${AUDIO_BASE}/tick.mp3`));
    }
  }
  const a = tickPool[tickPoolIndex % TICK_POOL_SIZE];
  tickPoolIndex += 1;
  return a;
}
function getBasicWin(): HTMLAudioElement {
  if (!basicWinAudio) basicWinAudio = createAudio(`${AUDIO_BASE}/basic_win.mp3`);
  return basicWinAudio;
}
function getSpecialWin(): HTMLAudioElement {
  if (!specialWinAudio) specialWinAudio = createAudio(`${AUDIO_BASE}/special_win.mp3`);
  return specialWinAudio;
}
function getExtraWin(): HTMLAudioElement {
  if (!extraWinAudio) extraWinAudio = createAudio(`${AUDIO_BASE}/extra_win.wav`);
  return extraWinAudio;
}
function getUpgradeFail(): HTMLAudioElement {
  if (!upgradeFailAudio) upgradeFailAudio = createAudio(`${AUDIO_BASE}/upgrade-fail.m4a`);
  return upgradeFailAudio;
}
function getAlertSuccess(): HTMLAudioElement {
  if (!alertSuccessAudio) alertSuccessAudio = createAudio(`${AUDIO_BASE}/alert-success.m4a`);
  return alertSuccessAudio;
}
function getSoundEffectError(): HTMLAudioElement {
  if (!soundEffectErrorAudio) soundEffectErrorAudio = createAudio(`${AUDIO_BASE}/sound-effect-error.m4a`);
  return soundEffectErrorAudio;
}

/**
 * Call this from a user gesture (click, touch, keydown) to unlock audio playback.
 * After unlock, playTick/playBasicWin/etc. will work without further gestures.
 */
export function unlockAudio(): void {
  if (unlocked || typeof document === "undefined") return;
  unlocked = true;
  try {
    const a = tickPool[0] ?? createAudio(`${AUDIO_BASE}/tick.mp3`);
    if (!tickPool.length) tickPool.push(a);
    a.volume = 0;
    a.currentTime = 0;
    a.play()
      .then(() => {
        a.pause();
        a.currentTime = 0;
        a.volume = 0.4;
      })
      .catch(() => {});
  } catch {}
}

export function isAudioUnlocked(): boolean {
  return unlocked;
}

export function playTick(): void {
  if (!unlocked) return;
  try {
    const a = getTick();
    a.currentTime = 0;
    a.volume = 0.4;
    a.play().catch(() => {});
  } catch {}
}

export function playBasicWin(): void {
  if (!unlocked) return;
  try {
    const a = getBasicWin();
    a.currentTime = 0;
    a.volume = 0.6;
    a.play().catch(() => {});
  } catch {}
}

export function playSpecialWin(): void {
  if (!unlocked) return;
  try {
    const a = getSpecialWin();
    a.currentTime = 0;
    a.volume = 0.6;
    a.play().catch(() => {});
  } catch {}
}

export function playExtraWin(): void {
  if (!unlocked) return;
  try {
    const a = getExtraWin();
    a.currentTime = 0;
    a.volume = 0.7;
    a.play().catch(() => {});
  } catch {}
}

/** Play looping wheel sound (jackpot wheel spinning). Call stopWheelSpinning() when spin ends. */
export function playWheelSpinning(): void {
  if (!unlocked) return;
  try {
    const a = getWheel();
    a.currentTime = 0;
    a.volume = 0.5;
    a.play().catch(() => {});
  } catch {}
}

/** Stop the jackpot wheel spinning sound. */
export function stopWheelSpinning(): void {
  try {
    if (wheelAudio) {
      wheelAudio.pause();
      wheelAudio.currentTime = 0;
    }
  } catch {}
}

/** Upgrader spin lost / failed. */
export function playUpgradeFail(): void {
  if (!unlocked) return;
  try {
    const a = getUpgradeFail();
    a.currentTime = 0;
    a.volume = 0.6;
    a.play().catch(() => {});
  } catch {}
}

/** Toast success (alert-success.m4a). */
export function playAlertSuccess(): void {
  if (!unlocked) return;
  try {
    const a = getAlertSuccess();
    a.currentTime = 0;
    a.volume = 0.5;
    a.play().catch(() => {});
  } catch {}
}

/** Toast error (sound-effect-error.m4a). */
export function playSoundEffectError(): void {
  if (!unlocked) return;
  try {
    const a = getSoundEffectError();
    a.currentTime = 0;
    a.volume = 0.5;
    a.play().catch(() => {});
  } catch {}
}

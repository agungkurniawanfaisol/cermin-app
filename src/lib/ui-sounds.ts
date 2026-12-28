/**
 * Nada UI tenang (Web Audio) — tanpa file media.
 * Klik navigasi hormati prefers-reduced-motion.
 * Nada benar/salah tetap diputar: umpan balik jawaban, bukan hiasan.
 */

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export type UiSoundKind = "select" | "navigate" | "correct" | "incorrect";

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  if ("AudioContext" in window) return window.AudioContext;
  const win = window as WindowWithWebkitAudio;
  return win.webkitAudioContext ?? null;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let sharedCtx: AudioContext | null = null;

function getSharedContext(): AudioContext | null {
  const AudioCtx = getAudioContextClass();
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === "closed") {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

function tone(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration: number,
  peakGain: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(peakGain, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Buka AudioContext di gesture sentuh, sebelum await jaringan. */
export function primeUiAudio(): void {
  try {
    const ctx = getSharedContext();
    if (!ctx) return;
    void ctx.resume();
  } catch {
    // Browser menolak konteks — diam saja
  }
}

/** Putar nada singkat. Benar/salah aman setelah primeUiAudio di ketukan yang sama. */
export function playUiSound(kind: UiSoundKind): void {
  const answerFeedback = kind === "correct" || kind === "incorrect";
  if (!answerFeedback && prefersReducedMotion()) return;
  try {
    const ctx = getSharedContext();
    if (!ctx) return;
    void ctx.resume();
    const now = ctx.currentTime;

    if (kind === "select") {
      tone(ctx, 523.25, now, 0.18, 0.07);
      tone(ctx, 659.25, now + 0.07, 0.2, 0.055);
      return;
    }

    if (kind === "navigate") {
      tone(ctx, 440, now, 0.09, 0.035);
      return;
    }

    if (kind === "correct") {
      // Chord naik lebih ceria — tetap sine, tidak nyaring
      tone(ctx, 523.25, now, 0.32, 0.1);
      tone(ctx, 659.25, now + 0.07, 0.34, 0.09);
      tone(ctx, 783.99, now + 0.14, 0.36, 0.08);
      tone(ctx, 1046.5, now + 0.24, 0.28, 0.055);
      return;
    }

    // incorrect: turun lembut, lebih tegas dari sebelumnya
    tone(ctx, 392, now, 0.22, 0.075);
    tone(ctx, 329.63, now + 0.12, 0.28, 0.065);
    tone(ctx, 261.63, now + 0.26, 0.34, 0.05);
  } catch {
    // Browser belum izinkan audio / konteks gagal — diam saja
  }
}

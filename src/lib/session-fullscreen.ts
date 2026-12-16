/** Browser Fullscreen API + prefix vendor. Gagal diam-diam di browser tanpa support (iOS Safari sering). */

type DocWithFs = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
};

type ElWithFs = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
};

export function isSessionFullscreen(): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as DocWithFs;
  return Boolean(document.fullscreenElement ?? doc.webkitFullscreenElement);
}

export async function enterSessionFullscreen(
  target?: HTMLElement | null,
): Promise<boolean> {
  if (typeof document === "undefined") return false;
  if (isSessionFullscreen()) return true;
  const el = (target ?? document.documentElement) as ElWithFs;
  try {
    if (typeof el.requestFullscreen === "function") {
      await el.requestFullscreen();
      return true;
    }
    if (typeof el.webkitRequestFullscreen === "function") {
      await el.webkitRequestFullscreen();
      return true;
    }
    if (typeof el.msRequestFullscreen === "function") {
      await el.msRequestFullscreen();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function exitSessionFullscreen(): Promise<void> {
  if (typeof document === "undefined") return;
  if (!isSessionFullscreen()) return;
  const doc = document as DocWithFs;
  try {
    if (typeof document.exitFullscreen === "function") {
      await document.exitFullscreen();
      return;
    }
    if (typeof doc.webkitExitFullscreen === "function") {
      await doc.webkitExitFullscreen();
      return;
    }
    if (typeof doc.msExitFullscreen === "function") {
      await doc.msExitFullscreen();
    }
  } catch {
    // Abaikan — user mungkin sudah keluar manual
  }
}

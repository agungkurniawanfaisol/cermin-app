"use client";

import { useEffect } from "react";
import { enterSessionFullscreen } from "@/lib/session-fullscreen";

/**
 * Masuk layar penuh saat sesi. Browser wajib gesture user —
 * hanya di interaksi pertama (jangan panggil di mount; sering gagal + bising di next dev).
 */
export function SessionEnterFullscreen() {
  useEffect(() => {
    let done = false;
    let cancelled = false;

    async function tryEnter() {
      if (done || cancelled) return;
      const ok = await enterSessionFullscreen();
      if (ok) {
        done = true;
        remove();
      }
    }

    function onGesture() {
      void tryEnter();
    }

    function remove() {
      window.removeEventListener("pointerdown", onGesture, true);
      window.removeEventListener("keydown", onGesture, true);
      window.removeEventListener("touchstart", onGesture, true);
    }

    window.addEventListener("pointerdown", onGesture, true);
    window.addEventListener("keydown", onGesture, true);
    window.addEventListener("touchstart", onGesture, true);

    return () => {
      cancelled = true;
      remove();
    };
  }, []);

  return null;
}

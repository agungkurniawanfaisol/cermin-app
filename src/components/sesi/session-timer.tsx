"use client";

import { useEffect, useState } from "react";

function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function SessionTimer({ startedAt }: { startedAt: string | Date }) {
  const startMs = new Date(startedAt).getTime();
  // SSR + first client paint must match — tick only after mount.
  const [elapsed, setElapsed] = useState<number | null>(null);

  useEffect(() => {
    const tick = () =>
      setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [startMs]);

  const label = elapsed == null ? "--:--" : formatElapsed(elapsed);

  return (
    <time
      dateTime={elapsed == null ? undefined : `PT${elapsed}S`}
      className="tabular-nums text-sm font-medium text-[var(--cermin-muted,#5c6b73)]"
      aria-label={
        elapsed == null ? "Durasi sesi" : `Durasi sesi ${formatElapsed(elapsed)}`
      }
    >
      {label}
    </time>
  );
}

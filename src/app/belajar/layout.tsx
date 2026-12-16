import type { ReactNode } from "react";
import { CalmSenseBackdrop } from "@/components/calm/calm-sense-backdrop";
import { SessionEnterFullscreen } from "@/components/sesi/session-enter-fullscreen";

export default function BelajarLayout({ children }: { children: ReactNode }) {
  return (
    <div className="belajar-root relative font-sans">
      <SessionEnterFullscreen />
      <CalmSenseBackdrop variant="belajar" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

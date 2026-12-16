"use client";

import { useEffect, useId, useState, useTransition } from "react";
import type { TextSize, UiSkin } from "@prisma/client";
import { Monitor } from "lucide-react";
import { updateMyPreference } from "@/server/actions/preferences";
import { UI_SKIN_LABELS } from "@/server/validations/preference";
import { applyUiSkinDom } from "@/lib/ui-skin-client";
import { cn } from "cn";

const SKINS = ["CERMIN", "XP"] as const;

type PreferenceSnapshot = {
  textSize: TextSize;
  audioEnabled: boolean;
  uiSkin: UiSkin;
};

type ThemeSwitcherProps = {
  preference: PreferenceSnapshot;
  compact?: boolean;
  className?: string;
};

export function ThemeSwitcher({
  preference,
  compact = false,
  className,
}: ThemeSwitcherProps) {
  const groupId = useId();
  const [uiSkin, setUiSkin] = useState<UiSkin>(preference.uiSkin);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setUiSkin(preference.uiSkin);
    applyUiSkinDom(preference.uiSkin);
  }, [preference.uiSkin]);

  function selectSkin(next: UiSkin) {
    if (next === uiSkin || pending) return;
    setError(null);
    const prev = uiSkin;
    setUiSkin(next);
    applyUiSkinDom(next);
    startTransition(async () => {
      const result = await updateMyPreference({
        textSize: preference.textSize,
        audioEnabled: preference.audioEnabled,
        uiSkin: next,
      });
      if (!result.ok) {
        setUiSkin(prev);
        applyUiSkinDom(prev);
        setError(result.error);
        return;
      }
      setUiSkin(result.data.uiSkin);
      applyUiSkinDom(result.data.uiSkin);
    });
  }

  if (compact) {
    const isXp = uiSkin === "XP";
    const label = isXp
      ? "Aktifkan tema CERMIN"
      : "Aktifkan tema Klasik XP";
    return (
      <div className={cn("theme-switcher shrink-0", className)}>
        <button
          type="button"
          aria-label={label}
          aria-pressed={isXp}
          title={label}
          disabled={pending}
          onClick={() => selectSkin(isXp ? "CERMIN" : "XP")}
          className={cn(
            "inline-flex size-11 cursor-pointer items-center justify-center rounded-lg",
            "text-[var(--text)] transition-colors duration-150",
            "hover:bg-[var(--accent-soft)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-1",
            "disabled:cursor-wait disabled:opacity-70",
            isXp && "bg-[var(--accent-soft)]",
          )}
        >
          <Monitor className="size-5" aria-hidden />
        </button>
        {error ? (
          <p className="sr-only" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", className)}>
      <div
        role="radiogroup"
        aria-labelledby={`${groupId}-heading`}
        className="theme-switcher grid w-full grid-cols-2 gap-2"
      >
        <span id={`${groupId}-heading`} className="sr-only">
          Tema tampilan
        </span>
        {SKINS.map((skin) => {
          const selected = uiSkin === skin;
          return (
            <button
              key={skin}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={pending}
              onClick={() => selectSkin(skin)}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-1",
                "disabled:cursor-wait disabled:opacity-70",
                selected
                  ? "border-[var(--cermin-accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                  : "border-[var(--cermin-border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--bg)]",
              )}
            >
              {UI_SKIN_LABELS[skin]}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="mt-1 text-xs text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

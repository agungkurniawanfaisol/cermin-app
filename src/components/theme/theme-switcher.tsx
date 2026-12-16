"use client";

import { useEffect, useId, useState, useTransition } from "react";
import type { TextSize, UiSkin } from "@prisma/client";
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

  return (
    <div className={cn("min-w-0", className)}>
      <div
        role="radiogroup"
        aria-labelledby={compact ? undefined : `${groupId}-heading`}
        aria-label={compact ? "Tema tampilan" : undefined}
        className={cn(
          "theme-switcher inline-flex max-w-full",
          compact
            ? "rounded border border-[var(--cermin-border)] bg-[var(--surface)] p-0.5 shadow-sm"
            : "grid w-full grid-cols-2 gap-2",
        )}
      >
        {!compact ? (
          <span id={`${groupId}-heading`} className="sr-only">
            Tema tampilan
          </span>
        ) : null}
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
                "inline-flex min-h-11 cursor-pointer items-center justify-center px-3 text-sm font-medium transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-1",
                "disabled:cursor-wait disabled:opacity-70",
                compact
                  ? cn(
                      "rounded px-2.5 text-xs sm:text-sm",
                      selected
                        ? "bg-[var(--cermin-accent)] text-white"
                        : "bg-transparent text-[var(--text)] hover:bg-[var(--accent-soft)]",
                    )
                  : cn(
                      "rounded-lg border",
                      selected
                        ? "border-[var(--cermin-accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                        : "border-[var(--cermin-border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--bg)]",
                    ),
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

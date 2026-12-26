"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { Palette, Volume2, VolumeX, Type } from "lucide-react";
import type { UiSkin } from "@prisma/client";
import { updateMyPreference } from "@/server/actions/preferences";
import {
  TEXT_SIZE_LABELS,
  UI_SKIN_LABELS,
} from "@/server/validations/preference";
import { applyUiSkinDom } from "@/lib/ui-skin-client";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { SettingsSection } from "./settings-section";

const SIZES = ["SM", "MD", "LG", "XL"] as const;
const SKINS = ["CERMIN", "XP"] as const;

/** Skala preview di dasbor (lebih kecil dari child mode agar muat di kartu). */
const PREVIEW_CLASS: Record<(typeof SIZES)[number], string> = {
  SM: "text-lg leading-relaxed sm:text-xl",
  MD: "text-xl leading-relaxed sm:text-2xl",
  LG: "text-2xl leading-relaxed sm:text-3xl",
  XL: "text-3xl leading-relaxed sm:text-4xl",
};

const SAMPLE_STORY =
  "Saya menunggu giliran. Saya bernapas pelan. Giliran saya sudah dekat.";

type PreferenceFormProps = {
  initialTextSize: (typeof SIZES)[number];
  initialAudioEnabled: boolean;
  initialUiSkin: UiSkin;
  /** Hanya ukuran font (tanpa audio). Skin tetap bisa diubah. */
  fontOnly?: boolean;
};

export function PreferenceForm({
  initialTextSize,
  initialAudioEnabled,
  initialUiSkin,
  fontOnly = false,
}: PreferenceFormProps) {
  const textGroupId = useId();
  const skinGroupId = useId();
  const audioId = useId();
  const [textSize, setTextSize] = useState<(typeof SIZES)[number]>(
    initialTextSize,
  );
  const [audioEnabled, setAudioEnabled] = useState(initialAudioEnabled);
  const [uiSkin, setUiSkin] = useState<UiSkin>(initialUiSkin);
  const [savedTextSize, setSavedTextSize] =
    useState<(typeof SIZES)[number]>(initialTextSize);
  const [savedAudioEnabled, setSavedAudioEnabled] =
    useState(initialAudioEnabled);
  const [savedUiSkin, setSavedUiSkin] = useState<UiSkin>(initialUiSkin);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const dirty = fontOnly
    ? textSize !== savedTextSize || uiSkin !== savedUiSkin
    : textSize !== savedTextSize ||
      audioEnabled !== savedAudioEnabled ||
      uiSkin !== savedUiSkin;

  useEffect(() => {
    if (!saved) return;
    const id = window.setTimeout(() => setSaved(false), 4000);
    return () => window.clearTimeout(id);
  }, [saved]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dirty) return;
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateMyPreference({
        textSize,
        audioEnabled,
        uiSkin,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSavedTextSize(textSize);
      setSavedAudioEnabled(audioEnabled);
      setSavedUiSkin(uiSkin);
      applyUiSkinDom(result.data.uiSkin);
      setSaved(true);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <SettingsSection
        id={`${skinGroupId}-heading`}
        title="Tema tampilan"
        icon={<Palette className="size-5" />}
      >
        <p className="text-sm text-[var(--cermin-muted)]">
          Pilih skin CERMIN (tenang) atau Klasik XP. Berlaku di dasbor, sesi, dan
          mode belajar.
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`${skinGroupId}-heading`}
          className="mt-4 grid grid-cols-2 gap-2"
        >
          {SKINS.map((skin) => {
            const selected = uiSkin === skin;
            return (
              <button
                key={skin}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setUiSkin(skin);
                  setSaved(false);
                  setError(null);
                }}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-3 py-3 text-sm font-medium",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2",
                  selected
                    ? "border-[var(--cermin-accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--cermin-border)] bg-[var(--surface)] hover:bg-[var(--bg)]",
                )}
              >
                {UI_SKIN_LABELS[skin]}
              </button>
            );
          })}
        </div>
      </SettingsSection>

      <SettingsSection
        id={`${textGroupId}-heading`}
        title="Ukuran teks mode belajar"
        icon={<Type className="size-5" />}
      >
        <p className="text-sm text-[var(--cermin-muted)]">
          Dipakai saat Anda membuka sesi di child mode bersama anak. Tidak
          mengubah teks dasbor.
        </p>

        <div
          role="radiogroup"
          aria-labelledby={`${textGroupId}-heading`}
          className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {SIZES.map((size) => {
            const selected = textSize === size;
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setTextSize(size);
                  setSaved(false);
                  setError(null);
                }}
                className={cn(
                  "flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-3 py-3 text-center transition-colors duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2",
                  selected
                    ? "border-[var(--cermin-accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--cermin-border)] bg-white hover:bg-[var(--bg)]",
                )}
              >
                <span
                  className={cn(
                    "font-semibold text-[var(--text)]",
                    size === "SM" && "text-base",
                    size === "MD" && "text-lg",
                    size === "LG" && "text-xl",
                    size === "XL" && "text-2xl",
                  )}
                  aria-hidden
                >
                  Aa
                </span>
                <span className="text-xs font-medium text-[var(--cermin-muted)] sm:text-sm">
                  {TEXT_SIZE_LABELS[size]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-lg border border-dashed border-[var(--cermin-border)] bg-[var(--bg)] p-4 sm:p-5">
          <p className="text-xs font-medium tracking-wide text-[var(--cermin-muted)] uppercase">
            Pratinjau teks cerita
          </p>
          <p
            className={cn(
              "mt-3 font-normal text-[var(--text)] transition-[font-size] duration-200 motion-reduce:transition-none",
              PREVIEW_CLASS[textSize],
            )}
          >
            {SAMPLE_STORY}
          </p>
          <p className="mt-3 text-xs text-[var(--cermin-muted)]">
            Di perangkat besar, teks child mode bisa sedikit lebih besar dari
            pratinjau ini.
          </p>
        </div>
      </SettingsSection>

      {fontOnly ? null : (
        <SettingsSection
          id={`${audioId}-heading`}
          title="Audio di mode belajar"
          icon={
            audioEnabled ? (
              <Volume2 className="size-5" />
            ) : (
              <VolumeX className="size-5" />
            )
          }
        >
          <p className="text-sm text-[var(--cermin-muted)]">
            Audio tidak pernah diputar otomatis. Anak atau pendamping menekan
            tombol putar bila dibutuhkan.
          </p>

            <button
              type="button"
              role="switch"
              aria-checked={audioEnabled}
              aria-labelledby={`${audioId}-heading`}
              onClick={() => {
                setAudioEnabled((v) => !v);
                setSaved(false);
                setError(null);
              }}
              className={cn(
                "mt-4 flex w-full min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2",
                audioEnabled
                  ? "border-[var(--cermin-accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--cermin-border)] bg-white hover:bg-[var(--bg)]",
              )}
            >
              <span className="text-sm font-medium text-[var(--text)]">
                {audioEnabled
                  ? "Tombol putar audio ditampilkan"
                  : "Tombol putar audio disembunyikan"}
              </span>
              <span
                className={cn(
                  "relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none",
                  audioEnabled
                    ? "bg-[var(--cermin-accent)]"
                    : "bg-[var(--cermin-border)]",
                )}
                aria-hidden
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform duration-200 motion-reduce:transition-none",
                    audioEnabled && "translate-x-5",
                  )}
                />
              </span>
            </button>
        </SettingsSection>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-5" aria-live="polite">
          {error ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {error}
            </p>
          ) : null}
          {saved && !error ? (
            <p className="text-sm text-[var(--success)]" role="status">
              Preferensi disimpan. Siap dipakai di sesi berikutnya.
            </p>
          ) : null}
          {!saved && !error && dirty ? (
            <p className="text-sm text-[var(--cermin-muted)]">
              Ada perubahan yang belum disimpan.
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          disabled={pending || !dirty}
          className="min-h-11 w-full cursor-pointer bg-[var(--cermin-accent)] text-white hover:bg-[var(--focus)] disabled:cursor-not-allowed sm:w-auto"
        >
          {pending ? "Menyimpan…" : "Simpan preferensi"}
        </Button>
      </div>
    </form>
  );
}

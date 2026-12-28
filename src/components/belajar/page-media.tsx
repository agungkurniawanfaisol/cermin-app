"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { STORY_IMAGE_DISPLAY } from "@/lib/story-image";
import {
  loadMediaUrl,
  peekMediaUrl,
  rememberMediaUrl,
} from "@/lib/media-url-client";

type MediaRef = {
  id: string;
  altText: string | null;
  url?: string | null;
};

type ImageVariant = "portrait" | "story";

const IMAGE_SIZE: Record<ImageVariant, string> = {
  /* Kiri: isi kontainer setinggi mungkin */
  portrait:
    "mx-auto h-full max-h-full w-full object-contain landscape:h-full landscape:max-h-full landscape:w-full",
  story:
    "mx-auto max-h-[min(36dvh,16rem)] w-full object-contain sm:max-h-[min(42dvh,18rem)] landscape:max-h-[min(28dvh,12rem)]",
};

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

/** Perkiraan durasi TTS (karakter / kecepatan bicara). */
function estimateSpeechSeconds(text: string, rate: number): number {
  const charsPerSec = 14 * Math.max(0.5, rate);
  return Math.max(1, Math.round(text.length / charsPerSec));
}

export function PageImage({
  image,
  variant = "story",
  priority = false,
}: {
  image: MediaRef;
  variant?: ImageVariant;
  priority?: boolean;
}) {
  const [url, setUrl] = useState<string | null>(
    () => image.url ?? peekMediaUrl(image.id),
  );
  const [error, setError] = useState<string | null>(null);
  const [shownId, setShownId] = useState(image.id);

  if (shownId !== image.id) {
    setShownId(image.id);
    setUrl(image.url ?? peekMediaUrl(image.id));
    setError(null);
  }

  useEffect(() => {
    if (image.url) {
      rememberMediaUrl(image.id, image.url);
      setUrl(image.url);
      setError(null);
      return;
    }

    setUrl(null);
    let cancelled = false;

    void (async () => {
      try {
        const signed = await loadMediaUrl(image.id, {
          width: STORY_IMAGE_DISPLAY.width,
        });
        if (!cancelled) setUrl(signed);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat gambar",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [image.id, image.url]);
  if (error) {
    return (
      <p className="text-center text-base text-[#5c6b73]" role="status">
        {error}
      </p>
    );
  }

  if (!url) {
    return (
      <p className="text-center text-base text-[#5c6b73]" role="status">
        Memuat gambar…
      </p>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- signed URL from private bucket
    <img
      src={url}
      alt={image.altText ?? "Gambar cerita"}
      className={IMAGE_SIZE[variant]}
      loading="eager"
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={() => {
        void loadMediaUrl(image.id, { fresh: true })
          .then((newUrl) => setUrl(newUrl))
          .catch(() => setError("Gagal memuat gambar"));
      }}
    />
  );
}

export function PageAudioButton({ audio }: { audio: MediaRef }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [url, setUrl] = useState<string | null>(audio.url ?? null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (audio.url) {
      setUrl(audio.url);
    }
  }, [audio.url]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const el = audioRef.current;
      if (!el) return;
      setElapsed(el.currentTime || 0);
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [playing]);

  async function onPlayClick() {
    setError(null);
    setLoading(true);
    try {
      let signed = url;
      if (!signed) {
        signed = await loadMediaUrl(audio.id);
        setUrl(signed);
      }

      if (!audioRef.current || audioRef.current.src !== signed) {
        audioRef.current?.pause();
        const el = new Audio(signed);
        el.preload = "metadata";
        el.addEventListener("ended", () => {
          setPlaying(false);
          setElapsed(el.duration || 0);
        });
        el.addEventListener("pause", () => setPlaying(false));
        el.addEventListener("loadedmetadata", () => {
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
          }
        });
        audioRef.current = el;
      }

      await audioRef.current.play();
      setPlaying(true);
    } catch (err) {
      if (url) {
        try {
          const fresh = await loadMediaUrl(audio.id, { fresh: true });
          setUrl(fresh);
          if (audioRef.current) {
            audioRef.current.src = fresh;
            await audioRef.current.play();
            setPlaying(true);
            return;
          }
        } catch {
          // ignore retry error
        }
      }
      setError(err instanceof Error ? err.message : "Gagal memutar suara");
      setPlaying(false);
    } finally {
      setLoading(false);
    }
  }

  function onPauseClick() {
    audioRef.current?.pause();
    setPlaying(false);
  }

  const label = playing
    ? "Jeda suara"
    : loading
      ? "Memuat suara…"
      : "Putar suara";

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        type="button"
        onClick={() => {
          if (playing) onPauseClick();
          else void onPlayClick();
        }}
        disabled={loading}
        aria-pressed={playing}
        aria-label={label}
        className={
          playing
            ? "inline-flex size-11 items-center justify-center rounded-xl border border-[var(--belajar-accent,#3d7c6b)] bg-[var(--belajar-accent-soft,#e6f2ee)] text-[var(--belajar-accent,#3d7c6b)] transition-colors hover:bg-[color-mix(in_srgb,var(--belajar-accent-soft,#e6f2ee)_85%,white)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus,#0b6e4f)] disabled:opacity-60"
            : "inline-flex size-11 items-center justify-center rounded-xl border border-[var(--belajar-accent,#3d7c6b)] bg-[var(--belajar-accent,#3d7c6b)] text-white transition-colors hover:bg-[#34695b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus,#0b6e4f)] disabled:opacity-60"
        }
      >
        {playing ? (
          <Pause className="size-5 fill-current" aria-hidden />
        ) : (
          <Play className="size-5 fill-current" aria-hidden />
        )}
        <span className="sr-only" role="status" aria-live="polite">
          {label}
        </span>
      </button>
      <p
        className="text-[11px] font-medium tabular-nums text-[var(--belajar-quiet,#5c6b73)]"
        aria-live="polite"
      >
        {formatClock(elapsed)}
        {duration > 0 ? ` / ${formatClock(duration)}` : null}
      </p>
      {error ? (
        <p className="text-center text-sm text-[#9b1c1c]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function PageSpeechButton({
  title,
  bodyText,
  iconOnly = false,
}: {
  title?: string | null;
  bodyText: string;
  iconOnly?: boolean;
}) {
  const SPEECH_RATE = 0.9;
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const startedAtRef = useRef<number | null>(null);

  const cleanTitle = (title ?? "").trim();
  const cleanBody = (bodyText ?? "").trim();
  const textToSpeak = cleanTitle ? `${cleanTitle}. ${cleanBody}` : cleanBody;
  const totalEst = estimateSpeechSeconds(textToSpeak, SPEECH_RATE);

  // Hentikan suara jika berpindah halaman atau komponen di-unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [cleanTitle, cleanBody]);

  useEffect(() => {
    if (!playing) {
      startedAtRef.current = null;
      return;
    }
    startedAtRef.current = Date.now();
    setElapsed(0);
    const id = window.setInterval(() => {
      if (!startedAtRef.current) return;
      setElapsed((Date.now() - startedAtRef.current) / 1000);
    }, 200);
    return () => window.clearInterval(id);
  }, [playing, textToSpeak]);

  function stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }

  function startSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("Fitur suara tidak didukung browser ini");
      return;
    }
    if (!textToSpeak) {
      return;
    }

    setError(null);
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "id-ID";
    utterance.rate = SPEECH_RATE;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) =>
      v.lang.replace("_", "-").toLowerCase().startsWith("id"),
    );
    if (idVoice) {
      utterance.voice = idVoice;
    }

    utterance.onstart = () => {
      setPlaying(true);
    };

    utterance.onend = () => {
      setPlaying(false);
      setElapsed(totalEst);
    };

    utterance.onerror = (e) => {
      if (e.error !== "canceled" && e.error !== "interrupted") {
        setError("Gagal memutar suara");
      }
      setPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
    setPlaying(true);
  }

  const label = playing ? "Jeda suara" : "Putar suara";
  const shownElapsed = Math.min(elapsed, totalEst);
  const btnClass = playing
    ? iconOnly
      ? "inline-flex size-11 items-center justify-center rounded-xl border border-[var(--belajar-accent,#3d7c6b)] bg-[var(--belajar-accent-soft,#e6f2ee)] text-[var(--belajar-accent,#3d7c6b)] transition-colors hover:bg-[color-mix(in_srgb,var(--belajar-accent-soft,#e6f2ee)_85%,white)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus,#0b6e4f)]"
      : "group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--belajar-accent,#3d7c6b)] bg-[var(--belajar-accent-soft,#e6f2ee)] px-3 py-2 text-[var(--belajar-accent,#3d7c6b)] transition-colors hover:bg-[color-mix(in_srgb,var(--belajar-accent-soft,#e6f2ee)_85%,white)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus,#0b6e4f)]"
    : iconOnly
      ? "inline-flex size-11 items-center justify-center rounded-xl border border-[var(--belajar-accent,#3d7c6b)] bg-[var(--belajar-accent,#3d7c6b)] text-white transition-colors hover:bg-[#34695b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus,#0b6e4f)]"
      : "group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--belajar-accent,#3d7c6b)] bg-[var(--belajar-accent,#3d7c6b)] px-3 py-2 text-white transition-colors hover:bg-[#34695b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus,#0b6e4f)]";

  return (
    <div
      className={
        iconOnly
          ? "flex flex-col items-center gap-0.5"
          : "mx-auto flex w-full max-w-[14rem] flex-col items-center gap-1.5"
      }
    >
      <button
        type="button"
        onClick={() => {
          if (playing) stopSpeech();
          else startSpeech();
        }}
        aria-pressed={playing}
        aria-label={label}
        className={btnClass}
      >
        {playing ? (
          <Pause className="size-5 fill-current" aria-hidden />
        ) : (
          <Play className="size-5 fill-current" aria-hidden />
        )}
        {iconOnly ? (
          <span className="sr-only" role="status" aria-live="polite">
            {label}
          </span>
        ) : (
          <span
            className={
              playing
                ? "text-sm font-medium text-[var(--belajar-ink,#1f2933)]"
                : "text-sm font-medium text-white"
            }
            role="status"
            aria-live="polite"
          >
            {label}
          </span>
        )}
      </button>
      <p
        className="text-[11px] font-medium tabular-nums text-[var(--belajar-quiet,#5c6b73)]"
        aria-live="polite"
      >
        {formatClock(shownElapsed)} / {formatClock(totalEst)}
      </p>
      {error ? (
        <p className="text-center text-sm text-[#9b1c1c]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Dock audio di bawah tengah halaman (preview + sesi). */
export function PageAudioDock({
  title,
  bodyText,
  audios,
  iconOnly = false,
}: {
  title?: string | null;
  bodyText?: string;
  audios?: MediaRef[];
  iconOnly?: boolean;
}) {
  if (title || bodyText) {
    return (
      <div
        className={
          iconOnly
            ? "flex items-center justify-center"
            : "mx-auto flex w-full max-w-sm flex-col items-center gap-2 px-2 pt-1.5 pb-0.5"
        }
        role="group"
        aria-label="Suara cerita"
      >
        <PageSpeechButton
          title={title}
          bodyText={bodyText ?? ""}
          iconOnly={iconOnly}
        />
      </div>
    );
  }

  if (audios && audios.length > 0) {
    return (
      <div
        className={
          iconOnly
            ? "flex items-center justify-center gap-2"
            : "mx-auto flex w-full max-w-sm flex-col items-center gap-2 px-2 pt-1.5 pb-0.5"
        }
        role="group"
        aria-label="Suara cerita"
      >
        {audios.map((audio) => (
          <PageAudioButton key={audio.id} audio={audio} />
        ))}
      </div>
    );
  }

  return null;
}

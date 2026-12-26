"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { createStory } from "@/server/actions/stories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROADMAP = [
  {
    title: "Buat draf identitas",
    body: "Isi judul cerita — langkah ini.",
  },
  {
    title: "Susun halaman & media",
    body: "Tulis teks tenang, unggah gambar (umum atau khusus murid) dan audio.",
  },
  {
    title: "Evaluasi & terbitkan",
    body: "Tambah pertanyaan observasi, lalu ajukan review atau publikasikan.",
  },
] as const;

export function CreateStoryForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createStory({ title });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/dashboard/cerita/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
      <div className="space-y-4 rounded-xl border border-[var(--border,#d9e2ec)] bg-white p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
            Langkah 1 — Identitas draf
          </h2>
          <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Setelah disimpan, Anda langsung masuk ke editor langkah demi langkah
            untuk halaman, media, soal pilihan, dan status.
          </p>
        </div>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="story-title">Judul</Label>
            <Input
              id="story-title"
              name="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={pending}
              placeholder="Contoh: Antri di kantin"
            />
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="submit"
              className="min-h-11 w-full sm:w-auto"
              disabled={pending}
            >
              {pending ? "Menyimpan…" : "Buat draf & lanjut ke editor"}
            </Button>
          </div>
        </form>
        {error ? (
          <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <aside className="rounded-xl border border-[var(--border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-4 sm:p-5">
        <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
          Alur pembuatan
        </h2>
        <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Cerita sosial CERMIN dibuat bertahap agar mudah ditinjau dan aman
          sebelum dipakai bersama anak.
        </p>
        <ol className="mt-4 space-y-4">
          {ROADMAP.map((item, index) => (
            <li key={item.title} className="flex gap-3">
              <span
                className={
                  index === 0
                    ? "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--cermin-accent,#3d7c6b)] text-xs font-semibold text-white"
                    : "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-[var(--cermin-muted,#5c6b73)] ring-1 ring-[var(--border,#d9e2ec)]"
                }
                aria-hidden
              >
                {index === 0 ? (
                  <Check className="size-3.5" strokeWidth={2.5} />
                ) : (
                  index + 1
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text,#1f2933)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-sm text-[var(--cermin-muted,#5c6b73)]">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

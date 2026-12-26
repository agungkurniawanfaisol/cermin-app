"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateStory } from "@/server/actions/stories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function StoryMetaForm({
  storyId,
  initial,
  readOnly,
}: {
  storyId: string;
  initial: {
    title: string;
  };
  readOnly: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (readOnly) return;
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await updateStory({
        id: storyId,
        title,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage("Identitas cerita tersimpan.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4 rounded-xl border border-[var(--border,#d9e2ec)] bg-white p-4 sm:p-5">
      <div>
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          Identitas cerita
        </h2>
        <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Judul yang dilihat di daftar cerita — bukan teks yang dibaca anak.
        </p>
      </div>
      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="meta-title">Judul</Label>
          <Input
            id="meta-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={pending || readOnly}
            required
            placeholder="Contoh: Menunggu giliran bermain"
          />
        </div>
        {!readOnly ? (
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="submit"
              className="min-h-11 w-full sm:w-auto"
              disabled={pending}
            >
              {pending ? "Menyimpan…" : "Simpan identitas"}
            </Button>
          </div>
        ) : null}
      </form>
      {error ? (
        <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-[var(--success,#2f6f4e)]" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createStudent } from "@/server/actions/students";
import { dateOfBirthFromAgeYears } from "@/lib/format-date";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateStudentForm() {
  const router = useRouter();
  const [initials, setInitials] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [ageYears, setAgeYears] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function resetForm() {
    setInitials("");
    setDisplayName("");
    setAgeYears("");
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const trimmed = ageYears.trim();
      let dateOfBirth: string | undefined;
      if (trimmed !== "") {
        const n = Number(trimmed);
        if (!Number.isInteger(n) || n < 0 || n > 30) {
          setError("Usia harus angka 0–30 tahun");
          return;
        }
        dateOfBirth = dateOfBirthFromAgeYears(n);
      }
      const result = await createStudent({
        initials,
        displayName,
        dateOfBirth,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      resetForm();
      router.push(`/dashboard/murid/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 shadow-sm sm:p-5">
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="student-initials">Nama inisial</Label>
          <Input
            id="student-initials"
            required
            value={initials}
            onChange={(e) => setInitials(e.target.value.toUpperCase())}
            placeholder="Contoh: AS atau M-01"
            disabled={pending}
            maxLength={12}
            autoComplete="off"
            className="max-w-xs font-semibold tracking-wide"
          />
          <p className="text-xs text-[var(--cermin-muted,#5c6b73)]">
            Kode unik yang tampil di daftar dan sesi — bukan nama asli.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="student-name">Nama panggilan</Label>
          <Input
            id="student-name"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nama panggilan"
            disabled={pending}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="student-age">Usia (tahun)</Label>
          <Input
            id="student-age"
            type="number"
            inputMode="numeric"
            min={0}
            max={30}
            step={1}
            value={ageYears}
            onChange={(e) => setAgeYears(e.target.value)}
            disabled={pending}
            placeholder="mis. 7"
            className="max-w-[8rem]"
          />
        </div>

        <div className="flex w-full flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
          <Button
            type="submit"
            className="min-h-11 w-full cursor-pointer sm:w-auto"
            disabled={pending}
          >
            {pending ? "Menyimpan…" : "Tambah murid"}
          </Button>
        </div>
      </form>
      {error ? (
        <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

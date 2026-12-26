"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateStudent } from "@/server/actions/students";
import {
  ageYearsFromDob,
  dateOfBirthFromAgeYears,
} from "@/lib/format-date";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditStudentProfileFormProps = {
  student: {
    id: string;
    initials: string;
    displayName: string;
    dateOfBirth: Date | null;
  };
};

export function EditStudentProfileForm({ student }: EditStudentProfileFormProps) {
  const router = useRouter();
  const initialAge = ageYearsFromDob(student.dateOfBirth);
  const [initials, setInitials] = useState(student.initials);
  const [displayName, setDisplayName] = useState(student.displayName);
  const [ageYears, setAgeYears] = useState(
    initialAge == null ? "" : String(initialAge),
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMessage(null);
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
      const result = await updateStudent({
        id: student.id,
        initials,
        displayName,
        dateOfBirth,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage("Profil disimpan.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="edit-initials">Nama inisial</Label>
        <Input
          id="edit-initials"
          required
          value={initials}
          onChange={(e) => setInitials(e.target.value.toUpperCase())}
          disabled={pending}
          maxLength={12}
          autoComplete="off"
          className="max-w-xs font-semibold tracking-wide"
        />
        <p className="text-xs text-[var(--cermin-muted,#5c6b73)]">
          Kode unik yang tampil di daftar dan sesi.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-display-name">Nama panggilan</Label>
        <Input
          id="edit-display-name"
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={pending}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-age">Usia (tahun)</Label>
        <Input
          id="edit-age"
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

      <div className="flex w-full flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-5" aria-live="polite">
          {message ? (
            <p className="text-sm text-[var(--success,#2f6f4e)]" role="status">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          className="min-h-11 w-full cursor-pointer sm:w-auto"
          disabled={pending}
        >
          {pending ? "Menyimpan…" : "Simpan profil"}
        </Button>
      </div>
    </form>
  );
}

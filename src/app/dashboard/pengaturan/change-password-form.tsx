"use client";

import { useId, useState, useTransition } from "react";
import { KeyRound } from "lucide-react";
import { changeMyPassword } from "@/server/actions/password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ChangePasswordForm() {
  const formId = useId();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await changeMyPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-4 sm:p-6"
      aria-labelledby={`${formId}-heading`}
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]"
          aria-hidden
        >
          <KeyRound className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={`${formId}-heading`}
            className="text-lg font-semibold text-[var(--text,#1f2933)]"
          >
            Ganti kata sandi
          </h2>
          <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Minimal 8 karakter, harus ada huruf dan angka.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4">
        <div className="space-y-2">
          <Label htmlFor={`${formId}-current`}>Kata sandi saat ini</Label>
          <Input
            id={`${formId}-current`}
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              setSaved(false);
              setError(null);
            }}
            disabled={pending}
            className="min-h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${formId}-new`}>Kata sandi baru</Label>
          <Input
            id={`${formId}-new`}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setSaved(false);
              setError(null);
            }}
            disabled={pending}
            className="min-h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${formId}-confirm`}>Konfirmasi kata sandi baru</Label>
          <Input
            id={`${formId}-confirm`}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setSaved(false);
              setError(null);
            }}
            disabled={pending}
            className="min-h-11"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-5" aria-live="polite">
          {error ? (
            <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
              {error}
            </p>
          ) : null}
          {saved && !error ? (
            <p className="text-sm text-[var(--success,#2f6f4e)]" role="status">
              Kata sandi berhasil diubah.
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          disabled={
            pending ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword
          }
          className="min-h-11 w-full cursor-pointer bg-[var(--cermin-accent,#3d7c6b)] text-white hover:bg-[var(--focus,#0b6e4f)] disabled:cursor-not-allowed sm:w-auto"
        >
          {pending ? "Menyimpan…" : "Simpan kata sandi"}
        </Button>
      </div>
    </form>
  );
}

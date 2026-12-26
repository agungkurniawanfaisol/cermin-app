import Link from "next/link";
import { APP_VERSION, appVersionLabel } from "@/lib/app-version";
import { requireSession } from "@/server/policies/access";
import { getMyPreference } from "@/server/actions/preferences";
import { ChangePasswordForm } from "./change-password-form";
import { PreferenceForm } from "./preference-form";
import { DbBlip, loadOrNull } from "@/components/dashboard/db-blip";

async function PengaturanContent() {
  const user = await requireSession();
  const isTherapist = user.role === "TERAPIS";
  const pref = await loadOrNull(() => getMyPreference());
  if (!pref) return <DbBlip />;

  return (
    <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <p className="text-sm font-medium tracking-wide text-[var(--cermin-accent)] uppercase">
        CERMIN
      </p>
      <div className="mt-2 w-full">
        <h1 className="text-3xl font-semibold text-[var(--text)]">
          Pengaturan
        </h1>
        <p className="mt-2 text-sm text-[var(--cermin-muted)] sm:text-base">
          {isTherapist
            ? "Ganti kata sandi dan ukuran teks mode belajar."
            : "Sesuaikan ukuran teks dan audio untuk sesi belajar yang Anda pandu. Preferensi ini mengikuti akun Anda, bukan profil murid."}
        </p>
      </div>

      <div className="mt-8 w-full space-y-3">
        <ChangePasswordForm />

        <PreferenceForm
          initialTextSize={pref.textSize}
          initialAudioEnabled={pref.audioEnabled}
          initialUiSkin={pref.uiSkin}
          fontOnly={isTherapist}
        />
      </div>

      {!isTherapist ? (
        <p className="mt-10 w-full text-sm text-[var(--cermin-muted)]">
          Siap mencoba?{" "}
          <Link
            href="/dashboard/sesi"
            className="font-medium text-[var(--cermin-accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2"
          >
            Mulai sesi di halaman Sesi
          </Link>
          .
        </p>
      ) : null}

      <p
        className="mt-8 text-xs text-[var(--cermin-muted)]"
        data-app-version={APP_VERSION}
      >
        {appVersionLabel()} · PWA
      </p>
    </main>
  );
}

export default async function PengaturanPage() {
  return <PengaturanContent />;
}

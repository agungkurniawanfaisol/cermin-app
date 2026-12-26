import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { requireSession } from "@/server/policies/access";

const CARDS = [
  {
    initials: "MK",
    label: "Belum mulai",
    hint: "Murid ini belum pernah dibuka. Ketuk kartu untuk mulai dari Pretest.",
    shell: "border-[var(--cermin-border,#d9e2ec)] bg-white",
    avatar: "bg-[var(--bg,#f7f4ef)] text-[var(--cermin-muted,#5c6b73)]",
    pill: "bg-[var(--bg,#f7f4ef)] text-[var(--cermin-muted,#5c6b73)]",
  },
  {
    initials: "AL",
    label: "Pretest",
    hint: "Sesi baru atau baru diulang. Soal awal belum selesai.",
    shell: "border-[#c4b48a] bg-[#fbf6ea]",
    avatar: "bg-[#f3e6c4] text-[#6b5420]",
    pill: "bg-white text-[#6b5420]",
  },
  {
    initials: "GE",
    label: "Berjalan",
    hint: "Murid sedang di cerita. Ketuk kartu untuk melanjutkan sesi yang sama.",
    shell: "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]",
    avatar: "bg-white/80 text-[var(--cermin-accent,#3d7c6b)]",
    pill: "bg-white/80 text-[var(--focus,#0b6e4f)]",
  },
  {
    initials: "FF",
    label: "Selesai",
    hint: "Sesi terakhir sudah ditutup. Ikon putar memulai lagi dari Pretest.",
    shell:
      "border-[var(--success,#2f6f4e)]/35 bg-[color-mix(in_srgb,var(--success,#2f6f4e)_8%,white)]",
    avatar:
      "bg-[color-mix(in_srgb,var(--success,#2f6f4e)_16%,white)] text-[var(--success,#2f6f4e)]",
    pill: "bg-[color-mix(in_srgb,var(--success,#2f6f4e)_16%,white)] text-[var(--success,#2f6f4e)]",
  },
] as const;

const PHASES = [
  {
    title: "Pretest",
    body: "Soal sebelum cerita. Anak menjawab bersama pemandu. Belum ada skor di layar.",
  },
  {
    title: "Cerita",
    body: "Buka cerita yang sudah terbit, baca halaman satu per satu. Setelah satu cerita ada soal singkat, lalu cerita berikutnya.",
  },
  {
    title: "Posttest",
    body: "Soal lagi setelah semua cerita selesai, untuk melihat pemahaman sesudah cerita.",
  },
  {
    title: "Catatan",
    body: "Pemandu menulis observasi singkat. Bagian ini bukan untuk anak.",
  },
  {
    title: "Selesai",
    body: "Sesi ditutup. Kartu murid jadi hijau tua dan sesi masuk tab Riwayat.",
  },
] as const;

export default async function BantuanPage() {
  await requireSession();

  return (
    <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text,#1f2933)] sm:text-3xl">
            Bantuan
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[var(--cermin-muted,#5c6b73)]">
            Pilih murid, ikuti urutan di dalam sesi, lalu lihat hasilnya di Riwayat.
          </p>
        </div>
        <Link
          href="/dashboard/sesi"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--cermin-accent,#3d7c6b)] px-4 text-sm font-medium text-white hover:bg-[var(--focus,#0b6e4f)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 sm:w-auto"
        >
          Buka sesi
        </Link>
      </div>

      <section className="mt-6 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
          Tab Mulai
        </h2>
        <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Warna kartu menunjukkan posisi murid. Ketuk kartu untuk mulai atau lanjut.
        </p>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((card) => (
            <li key={card.label} className="flex flex-col gap-2">
              <div
                className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-4 text-center ${card.shell}`}
              >
                <span
                  className={`inline-flex size-12 items-center justify-center rounded-xl text-lg font-bold ${card.avatar}`}
                >
                  {card.initials}
                </span>
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${card.pill}`}>
                  {card.label}
                </span>
              </div>
              <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">{card.hint}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
          Di dalam sesi
        </h2>
        <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Urutan ini tetap. Langkah berikutnya terbuka setelah yang sekarang selesai.
        </p>
        <ol className="mt-4">
          {PHASES.map((phase, index) => (
            <li key={phase.title} className="relative flex gap-3 pb-4 last:pb-0">
              {index < PHASES.length - 1 ? (
                <span
                  className="absolute top-8 bottom-0 left-3.5 w-px bg-[var(--cermin-border,#d9e2ec)]"
                  aria-hidden
                />
              ) : null}
              <span className="relative z-10 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft,#e6f2ee)] text-xs font-semibold text-[var(--focus,#0b6e4f)]">
                {index + 1}
              </span>
              <div className="min-w-0 pt-0.5">
                <h3 className="text-sm font-semibold text-[var(--text,#1f2933)]">
                  {phase.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
                  {phase.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <span
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-[var(--cermin-border,#d9e2ec)] bg-white text-[var(--cermin-accent,#3d7c6b)]"
              aria-hidden
            >
              <RotateCcw className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
                Ikon putar
              </h2>
              <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
                Ada di pojok kartu. Setelah konfirmasi, waktu kembali ke nol dan
                jawaban sesi itu hilang. Kartu berubah krem, Pretest.
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-6">
          <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
            Tab Riwayat
          </h2>
          <div className="mt-3 flex gap-4 border-b border-[var(--cermin-border,#d9e2ec)] text-sm">
            <span className="pb-2 text-[var(--cermin-muted,#5c6b73)]">Mulai</span>
            <span className="border-b-2 border-[var(--cermin-accent,#3d7c6b)] pb-2 font-medium text-[var(--focus,#0b6e4f)]">
              Riwayat
            </span>
          </div>
          <p className="mt-3 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Daftar sesi yang sudah ada. Yang masih terbuka bisa dilanjutkan.
            Yang selesai tetap tersimpan.
          </p>
        </div>
      </section>
    </main>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Ear,
  Eye,
  Hand,
  Lightbulb,
  ListChecks,
  Sparkles,
  UserCog,
  Users,
  Volume2,
} from "lucide-react";

const TOC = [
  { id: "ringkas", label: "Ringkas" },
  { id: "peran", label: "Peran" },
  { id: "persiapan", label: "Persiapan" },
  { id: "sesi", label: "Alur sesi" },
  { id: "child-mode", label: "Child mode" },
  { id: "tips", label: "Tips" },
] as const;

const PHASES = [
  {
    key: "PRETEST",
    title: "Pretest",
    body: "Soal STANDARD sebelum cerita. Anak menjawab A–D tanpa skor yang ditampilkan.",
  },
  {
    key: "DOMAIN",
    title: "Domain",
    body: "Pilih domain (kategori), buka cerita published, baca halaman demi halaman di child mode.",
  },
  {
    key: "QUIZ",
    title: "Kuis",
    body: "Soal QUIZ singkat setelah domain. Selesai otomatis lanjut ke posttest.",
  },
  {
    key: "POSTTEST",
    title: "Posttest",
    body: "Soal STANDARD lagi untuk membandingkan pemahaman setelah cerita.",
  },
  {
    key: "NOTES",
    title: "Catatan",
    body: "Adult menulis observasi singkat. Bukan untuk anak.",
  },
  {
    key: "DONE",
    title: "Selesai",
    body: "Sesi ditutup. Riwayat tetap di daftar sesi.",
  },
] as const;

const PREP_STEPS: {
  n: string;
  title: string;
  href: string;
  body: string;
  icon: LucideIcon;
}[] = [
  {
    n: "1",
    title: "Murid",
    href: "/dashboard/murid",
    body: "Pastikan murid ada dan Anda punya akses (assignment terapis atau tautan ortu).",
    icon: Users,
  },
  {
    n: "2",
    title: "Cerita",
    href: "/dashboard/cerita",
    body: "Buat atau edit cerita: teks + gambar per halaman, lalu publish. Filter kategori = domain sesi.",
    icon: BookOpen,
  },
  {
    n: "3",
    title: "Asesmen",
    href: "/dashboard/asesmen",
    body: "Menu Admin: kelola bank soal STANDARD (pretest/posttest) dan QUIZ. Soal boleh punya gambar.",
    icon: ListChecks,
  },
  {
    n: "4",
    title: "Mulai sesi",
    href: "/dashboard/sesi",
    body: "Pilih murid, masuk hub sesi, ikuti fase berurutan sampai selesai.",
    icon: ClipboardList,
  },
];

const ROLES: {
  role: string;
  icon: LucideIcon;
  items: string[];
}[] = [
  {
    role: "Admin",
    icon: UserCog,
    items: [
      "Kelola pengguna, murid, cerita, asesmen",
      "Jalankan sesi seperti terapis",
      "Unggah FAQ dan petunjuk PDF",
    ],
  },
  {
    role: "Terapis",
    icon: Hand,
    items: [
      "Lihat murid dengan assignment aktif",
      "Edit cerita (sesuai izin) dan jalankan sesi",
      "Catat observasi di fase catatan",
    ],
  },
  {
    role: "Orang tua",
    icon: Users,
    items: [
      "Lihat anak yang ditautkan",
      "Mulai atau lanjutkan sesi anak",
      "Baca FAQ dan alur ini",
    ],
  },
];

const RINGKAS: {
  t: string;
  d: string;
  icon: LucideIcon;
}[] = [
  {
    t: "Persiapan",
    d: "Siapkan murid, cerita published, dan soal asesmen.",
    icon: ListChecks,
  },
  {
    t: "Sesi dipandu",
    d: "Pretest → domain cerita → kuis → posttest → catatan.",
    icon: ClipboardList,
  },
  {
    t: "Child mode",
    d: "Tampilan tenang untuk anak; adult tetap memandu.",
    icon: Eye,
  },
];

const CHILD_TIPS: { text: string; icon: LucideIcon }[] = [
  {
    text: "Tidak ada autoplay audio atau video — anak/adult menekan putar sendiri.",
    icon: Volume2,
  },
  {
    text: "Tampilan terang, tipografi besar, tanpa skor, confetti, atau flash.",
    icon: Eye,
  },
  {
    text: "Navigasi halaman cerita satu per satu; media dimuat seperlunya.",
    icon: BookOpen,
  },
  {
    text: "Observasi dan catatan ditulis adult di fase Catatan, bukan di layar anak.",
    icon: Ear,
  },
];

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--cermin-accent,#3d7c6b)] text-white">
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="text-xl font-semibold tracking-tight text-[var(--text,#1f2933)] sm:text-2xl">
        {children}
      </h3>
    </div>
  );
}

export function AlurPenggunaan() {
  return (
    <article className="space-y-8 md:space-y-12">
      <header className="relative overflow-hidden rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)]">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--accent-soft,#e6f2ee)_0%,transparent_55%),linear-gradient(135deg,var(--accent-soft,#e6f2ee)_0%,transparent_42%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-[color-mix(in_srgb,var(--cermin-accent,#3d7c6b)_12%,transparent)] sm:size-56"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-10 left-1/3 size-32 rounded-full bg-[color-mix(in_srgb,var(--cermin-accent,#3d7c6b)_8%,transparent)]"
          aria-hidden
        />

        <div className="relative grid gap-6 p-5 sm:p-8 md:grid-cols-[1fr_auto] md:items-end md:gap-10 md:p-10">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-[var(--cermin-accent,#3d7c6b)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              <Sparkles className="size-3.5" aria-hidden />
              Panduan cepat
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-[var(--text,#1f2933)] sm:text-4xl md:text-[2.75rem]">
              Dari persiapan
              <span className="block text-[var(--cermin-accent,#3d7c6b)]">
                sampai sesi selesai
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--cermin-muted,#5c6b73)] sm:text-lg">
              CERMIN memandu social story untuk anak autistik. Anak tidak punya
              akun — Anda membuka child mode{" "}
              <code className="rounded-md bg-white/80 px-1.5 py-0.5 text-[0.9em] font-medium text-[var(--cermin-accent,#3d7c6b)] ring-1 ring-[var(--cermin-border,#d9e2ec)]">
                /belajar
              </code>{" "}
              dari sesi yang berjalan.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/dashboard/sesi"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--cermin-accent,#3d7c6b)] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--focus,#0b6e4f)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
              >
                Mulai dari Sesi
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href="#sesi"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white/90 px-5 text-sm font-semibold text-[var(--text,#1f2933)] transition-colors duration-150 hover:bg-[var(--accent-soft,#e6f2ee)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
              >
                Lihat 6 fase
              </a>
            </div>
          </div>

          <aside className="grid w-full grid-cols-3 gap-2 sm:max-w-xs md:w-56">
            {[
              { n: "4", l: "langkah siap" },
              { n: "6", l: "fase sesi" },
              { n: "3", l: "peran" },
            ].map((stat) => (
              <div
                key={stat.l}
                className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white/90 px-2 py-3 text-center sm:px-3 sm:py-4"
              >
                <p className="text-2xl font-semibold text-[var(--cermin-accent,#3d7c6b)] sm:text-3xl">
                  {stat.n}
                </p>
                <p className="mt-1 text-[0.65rem] font-medium leading-tight text-[var(--cermin-muted,#5c6b73)] sm:text-xs">
                  {stat.l}
                </p>
              </div>
            ))}
          </aside>
        </div>

        <nav
          aria-label="Daftar isi alur"
          className="relative flex flex-wrap gap-2 border-t border-[var(--cermin-border,#d9e2ec)] bg-[color-mix(in_srgb,var(--accent-soft,#e6f2ee)_55%,white)] px-4 py-3 sm:px-8"
        >
          {TOC.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-transparent bg-white px-3.5 text-sm font-medium text-[var(--text,#1f2933)] shadow-[0_1px_0_rgba(31,41,51,0.04)] transition-colors duration-150 hover:border-[var(--cermin-accent,#3d7c6b)] hover:text-[var(--cermin-accent,#3d7c6b)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
            >
              <span className="text-[0.7rem] font-semibold text-[var(--cermin-accent,#3d7c6b)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section id="ringkas" className="scroll-mt-24 space-y-5">
        <SectionTitle icon={Sparkles}>Ringkas dalam 3 gambar</SectionTitle>
        <ul className="grid gap-4 sm:grid-cols-3">
          {RINGKAS.map((card, i) => {
            const Icon = card.icon;
            return (
              <li
                key={card.t}
                className="group relative overflow-hidden rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5"
              >
                <span
                  className="absolute -right-2 -top-2 text-6xl font-semibold leading-none text-[var(--accent-soft,#e6f2ee)] transition-colors duration-150 group-hover:text-[color-mix(in_srgb,var(--cermin-accent,#3d7c6b)_18%,white)]"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className="relative flex size-12 items-center justify-center rounded-2xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
                  <Icon className="size-6" aria-hidden />
                </span>
                <p className="relative mt-4 text-lg font-semibold text-[var(--text,#1f2933)]">
                  {card.t}
                </p>
                <p className="relative mt-2 text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)]">
                  {card.d}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="peran" className="scroll-mt-24 space-y-5">
        <SectionTitle icon={UserCog}>Siapa mengerjakan apa</SectionTitle>
        <p className="max-w-2xl text-sm text-[var(--cermin-muted,#5c6b73)] sm:text-base">
          Menu sidebar menyesuaikan peran Anda. Ringkasan tanggung jawab utama:
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {ROLES.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.role}
                className="flex flex-col rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <p className="text-lg font-semibold text-[var(--text,#1f2933)]">
                    {r.role}
                  </p>
                </div>
                <ul className="mt-4 flex-1 space-y-3 border-t border-[var(--cermin-border,#d9e2ec)] pt-4 text-sm leading-relaxed text-[var(--text,#1f2933)]">
                  {r.items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-[var(--cermin-accent,#3d7c6b)]"
                        aria-hidden
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section id="persiapan" className="scroll-mt-24 space-y-5">
        <SectionTitle icon={ListChecks}>Persiapan sebelum sesi</SectionTitle>
        <ol className="relative space-y-0">
          {PREP_STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <li key={step.n} className="relative flex gap-4 pb-5 last:pb-0 sm:gap-5">
                {i < PREP_STEPS.length - 1 ? (
                  <span
                    className="absolute left-[1.375rem] top-12 bottom-0 w-0.5 bg-[var(--accent-soft,#e6f2ee)] sm:left-[1.625rem]"
                    aria-hidden
                  />
                ) : null}
                <span className="relative z-[1] flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--cermin-accent,#3d7c6b)] text-sm font-bold text-white sm:size-12 sm:text-base">
                  {step.n}
                </span>
                <div className="min-w-0 flex-1 rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-lg font-semibold text-[var(--text,#1f2933)]">
                          {step.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)]">
                          {step.body}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={step.href}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-soft,#e6f2ee)] px-4 text-sm font-semibold text-[var(--cermin-accent,#3d7c6b)] transition-colors duration-150 hover:bg-[var(--cermin-accent,#3d7c6b)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)] sm:min-h-10"
                    >
                      Buka
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section
        id="sesi"
        className="scroll-mt-24 space-y-5 rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5 sm:p-8"
      >
        <SectionTitle icon={ClipboardList}>Alur sesi — 6 fase</SectionTitle>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)] sm:text-base">
          Dari{" "}
          <Link
            href="/dashboard/sesi"
            className="font-semibold text-[var(--cermin-accent,#3d7c6b)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
          >
            Sesi
          </Link>
          , pilih murid lalu masuk hub. Fase maju berurutan — tidak bisa loncat
          acak.
        </p>

        <ol
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
          aria-label="Urutan fase sesi"
        >
          {PHASES.map((phase, i) => (
            <li
              key={phase.key}
              className="relative flex flex-col items-center rounded-2xl bg-[var(--accent-soft,#e6f2ee)] px-2 py-4 text-center"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-[var(--cermin-accent,#3d7c6b)] text-sm font-bold text-white">
                {i + 1}
              </span>
              <p className="mt-2 text-sm font-semibold text-[var(--text,#1f2933)]">
                {phase.title}
              </p>
              <p className="mt-0.5 text-[0.65rem] font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
                {phase.key}
              </p>
              {i < PHASES.length - 1 ? (
                <ArrowRight
                  className="absolute -right-2 top-1/2 z-[1] hidden size-4 -translate-y-1/2 text-[var(--cermin-accent,#3d7c6b)] lg:block"
                  aria-hidden
                />
              ) : null}
            </li>
          ))}
        </ol>

        <ol className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PHASES.map((phase, i) => (
            <li
              key={`${phase.key}-detail`}
              className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-4"
            >
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-[var(--cermin-accent,#3d7c6b)] text-xs font-bold text-white">
                  {i + 1}
                </span>
                <h4 className="font-semibold text-[var(--text,#1f2933)]">
                  {phase.title}
                </h4>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)]">
                {phase.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section id="child-mode" className="scroll-mt-24 space-y-5">
        <SectionTitle icon={Eye}>Di dalam child mode</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2">
          {CHILD_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <li
                key={tip.text}
                className="flex gap-3 rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-4 sm:p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <p className="text-sm leading-relaxed text-[var(--text,#1f2933)] sm:text-[0.95rem]">
                  {tip.text}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        id="tips"
        className="scroll-mt-24 space-y-4 rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-[linear-gradient(160deg,var(--accent-soft,#e6f2ee)_0%,var(--surface,#ffffff)_48%)] p-5 sm:p-8"
      >
        <SectionTitle icon={Lightbulb}>Tips praktis</SectionTitle>
        <ul className="space-y-3">
          {[
            "Filter kategori di Cerita sama dengan domain di hub sesi — satu cerita per domain di data seed.",
            "Setelah data seed atau hapus massal, refresh halaman daftar agar filter dan kartu terbarui.",
            "Tab FAQ untuk pertanyaan singkat; tab Petunjuk untuk unduh PDF yang diunggah admin.",
          ].map((tip) => (
            <li
              key={tip}
              className="flex gap-3 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white/90 p-4 text-sm leading-relaxed text-[var(--text,#1f2933)] sm:text-base"
            >
              <Lightbulb
                className="mt-0.5 size-5 shrink-0 text-[var(--cermin-accent,#3d7c6b)]"
                aria-hidden
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

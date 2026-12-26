export default function BantuanLoading() {
  return (
    <main
      className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10"
      aria-busy="true"
      aria-label="Memuat bantuan"
    >
      <div className="space-y-2">
        <div
          className="h-8 w-36 animate-pulse rounded-lg bg-[var(--accent-soft,#e6f2ee)]"
          aria-hidden
        />
        <div
          className="h-4 w-60 max-w-full animate-pulse rounded bg-[var(--accent-soft,#e6f2ee)]"
          aria-hidden
        />
      </div>

      <div className="mt-6 space-y-4" aria-hidden>
        <div className="h-40 w-full animate-pulse rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white" />
        <div className="h-24 w-full animate-pulse rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white" />
      </div>
      <span className="sr-only">Memuat konten bantuan...</span>
    </main>
  );
}

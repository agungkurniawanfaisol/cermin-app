import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function SettingsSection({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)]">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
        {icon ? (
          <span
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]"
            aria-hidden
          >
            {icon}
          </span>
        ) : null}
        <h2
          id={id}
          className="min-w-0 flex-1 text-base font-semibold text-[var(--text,#1f2933)] sm:text-lg"
        >
          {title}
        </h2>
        <ChevronDown
          className="size-5 shrink-0 text-[var(--cermin-muted,#5c6b73)] transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </summary>
      <div className="border-t border-[var(--cermin-border,#d9e2ec)] px-4 py-4 sm:px-6 sm:py-5">
        {children}
      </div>
    </details>
  );
}

import { requireSession } from "@/server/policies/access";
import { listFaqsForViewer } from "@/server/actions/faqs";
import { listGuidesForViewer } from "@/server/actions/guides";
import { AlurPenggunaan } from "./alur-penggunaan";
import { BantuanTabs } from "./bantuan-tabs";

function parseInitialTab(
  raw: string | undefined,
): "alur" | "faq" | "petunjuk" {
  if (raw === "faq" || raw === "petunjuk" || raw === "alur") return raw;
  return "alur";
}

async function BantuanContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireSession();
  const sp = await searchParams;
  const tabRaw = typeof sp.tab === "string" ? sp.tab : undefined;
  const tab = parseInitialTab(tabRaw);

  const [faqs, guides] = await Promise.all([
    listFaqsForViewer(),
    listGuidesForViewer(),
  ]);

  return (
    <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <h1 className="text-3xl font-semibold text-[var(--text,#1f2933)]">
        Bantuan
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--cermin-muted,#5c6b73)]">
        Alur penggunaan aplikasi, FAQ, dan petunjuk PDF. Mulai dari tab Alur
        untuk langkah lengkap dari persiapan sampai sesi selesai.
      </p>
      <div className="mt-6">
        <BantuanTabs
          initialTab={tab}
          faqs={faqs}
          guides={guides}
          isAdmin={user.role === "ADMIN"}
          alur={<AlurPenggunaan />}
        />
      </div>
    </main>
  );
}

export default async function BantuanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <BantuanContent searchParams={searchParams} />;
}

import { redirect } from "next/navigation";
import { AssessmentAdminClient } from "@/app/dashboard/asesmen/assessment-admin-client";
import { listAssessmentQuestionsAdmin } from "@/server/actions/assessments";
import { AuthzError, requireRole } from "@/server/policies/access";

export default async function AsesmenPage() {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    if (error instanceof AuthzError) redirect("/dashboard");
    throw error;
  }

  const questions = await listAssessmentQuestionsAdmin();

  return (
    <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <p className="text-sm font-medium tracking-wide text-[var(--cermin-accent,#3d7c6b)] uppercase">
        CERMIN
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-[var(--text,#1f2933)]">
        Asesmen
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--cermin-muted,#5c6b73)]">
        Kelola bank Pretest/Posttest dan bank Tes setelah domain. Pilihan
        jawaban A–D dengan teks dan/atau foto. Hanya Admin.
      </p>
      <AssessmentAdminClient questions={questions} />
    </main>
  );
}

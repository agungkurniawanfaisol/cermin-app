import { redirect } from "next/navigation";
import { AssessmentAdminClient } from "@/app/dashboard/asesmen/assessment-admin-client";
import { listAssessmentQuestionsAdmin } from "@/server/actions/assessments";
import { AuthzError, requireRole } from "@/server/policies/access";
import { DbBlip, loadOrNull } from "@/components/dashboard/db-blip";

export default async function AsesmenPage() {
  try {
    await requireRole("ADMIN");
  } catch (error) {
    if (error instanceof AuthzError) redirect("/dashboard");
    throw error;
  }

  const questions = await loadOrNull(() =>
    listAssessmentQuestionsAdmin({ bank: "STANDARD" }),
  );
  if (!questions) return <DbBlip />;

  return (
    <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <h1 className="text-3xl font-semibold text-[var(--text,#1f2933)]">
        PreTest Posttest
      </h1>
      <AssessmentAdminClient questions={questions} />
    </main>
  );
}

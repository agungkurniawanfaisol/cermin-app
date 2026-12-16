import { redirect } from "next/navigation";

/** Wizard kategori lama diganti hub Pretest→Domain→Posttest. */
export default function MulaiSesiPage() {
  redirect("/dashboard/sesi");
}

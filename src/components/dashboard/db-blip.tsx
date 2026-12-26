import { redirect } from "next/navigation";
import { isTransientDbError } from "@/lib/db";
import { AuthzError } from "@/server/policies/access";

export function DbBlip() {
  return (
    <p className="px-4 py-6 text-sm text-[var(--cermin-muted,#5c6b73)]">
      Koneksi database terputus. Muat ulang halaman.
    </p>
  );
}

/** Null hanya saat jaringan DB putus. 401/403 tetap diarahkan ke login. */
export async function loadOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (
      error instanceof AuthzError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect("/login");
    }
    if (isTransientDbError(error)) return null;
    throw error;
  }
}

import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import {
  DashboardSidebar,
  DashboardSidebarFallback,
} from "@/components/dashboard/dashboard-sidebar";
import {
  DashboardTopBar,
  DashboardTopBarFallback,
} from "@/components/dashboard/dashboard-top-bar";
import { getDashboardShellData } from "@/server/queries/dashboard-shell";
import { AuthzError } from "@/server/policies/access";


/** Auth chrome reads cookies — stream behind Suspense; page stays outside. */


async function DashboardAside() {
  let data;
  try {
    data = await getDashboardShellData();
  } catch (error) {
    if (error instanceof AuthzError && (error.status === 401 || error.status === 403)) {
      redirect("/login");
    }
    throw error;
  }
  return (
    <DashboardSidebar
      navItems={data.navItems}
      role={data.user.role}
      branding={data.branding}
    />
  );
}

async function DashboardHeader() {
  let data;
  try {
    data = await getDashboardShellData();
  } catch (error) {
    if (error instanceof AuthzError && (error.status === 401 || error.status === 403)) {
      redirect("/login");
    }
    throw error;
  }
  return (
    <DashboardTopBar
      user={data.user}
      navItems={data.navItems}
      branding={data.branding}
      preference={data.preference}
    />
  );
}

/**
 * Children sit OUTSIDE auth Suspense so soft-nav tidak tunggu chrome auth
 * selesai sebelum menampilkan konten halaman (Cache Components).
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-[var(--bg)]">
      <Suspense fallback={<DashboardSidebarFallback />}>
        <DashboardAside />
      </Suspense>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Suspense fallback={<DashboardTopBarFallback />}>
          <DashboardHeader />
        </Suspense>
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

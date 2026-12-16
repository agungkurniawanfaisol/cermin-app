import { cache } from "react";
import type { TextSize, UiSkin } from "@prisma/client";
import { requireSession } from "@/server/policies/access";
import type { DashboardNavItem } from "@/components/dashboard/dashboard-nav";
import { prisma } from "@/lib/db";
import {
  getBrandingPublic,
  type BrandingPublic,
} from "@/server/queries/branding";

export type DashboardShellUser = {
  name: string;
  email: string;
  role: string;
  /** Client fetches `/api/avatar/me` — jangan query Prisma di tiap navigasi. */
  hasImage: boolean;
};

export type DashboardShellPreference = {
  textSize: TextSize;
  audioEnabled: boolean;
  uiSkin: UiSkin;
};

/** Pure nav for role — TERAPIS = Sesi + Bantuan + Pengaturan (sandi/font/PWA). */
export function navItemsForRole(role: string): DashboardNavItem[] {
  if (role === "TERAPIS") {
    return [
      { href: "/dashboard/sesi", label: "Sesi" },
      { href: "/dashboard/bantuan", label: "Bantuan" },
      { href: "/dashboard/pengaturan", label: "Pengaturan" },
    ];
  }
  return [
    { href: "/dashboard/murid", label: "Murid" },
    { href: "/dashboard/cerita", label: "Cerita" },
    { href: "/dashboard/sesi", label: "Sesi" },
    ...(role === "ADMIN"
      ? [
          { href: "/dashboard/asesmen", label: "Asesmen" },
          { href: "/dashboard/pengguna", label: "Pengguna" },
        ]
      : []),
    { href: "/dashboard/bantuan", label: "Bantuan" },
    { href: "/dashboard/pengaturan", label: "Pengaturan" },
  ];
}

/** Deduped per request — layout chrome shares one session (no avatar DB hit). */
export const getDashboardShellData = cache(async (): Promise<{
  user: DashboardShellUser;
  navItems: DashboardNavItem[];
  branding: BrandingPublic;
  preference: DashboardShellPreference;
}> => {
  const [user, branding] = await Promise.all([
    requireSession(),
    getBrandingPublic(),
  ]);

  const existing = await prisma.userPreference.findUnique({
    where: { userId: user.id },
    select: { textSize: true, audioEnabled: true, uiSkin: true },
  });
  const preference =
    existing ??
    (await prisma.userPreference.create({
      data: { userId: user.id },
      select: { textSize: true, audioEnabled: true, uiSkin: true },
    }));

  const navItems = navItemsForRole(user.role);

  return {
    user: {
      name: user.name,
      email: user.email,
      role: user.role,
      // Always attempt client fetch; API returns null when no avatar.
      hasImage: true,
    },
    navItems,
    branding,
    preference,
  };
});

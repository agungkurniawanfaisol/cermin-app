import { describe, expect, it } from "vitest";
import { navItemsForRole } from "@/server/queries/dashboard-shell";

describe("navItemsForRole", () => {
  it("TERAPIS Sesi Bantuan Pengaturan", () => {
    const items = navItemsForRole("TERAPIS");
    expect(items).toEqual([
      { href: "/dashboard/sesi", label: "Sesi" },
      { href: "/dashboard/bantuan", label: "Bantuan" },
      { href: "/dashboard/pengaturan", label: "Pengaturan" },
    ]);
  });

  it("ADMIN includes Murid Cerita Asesmen Pengguna Pengaturan", () => {
    const hrefs = navItemsForRole("ADMIN").map((i) => i.href);
    expect(hrefs).toEqual([
      "/dashboard/murid",
      "/dashboard/cerita",
      "/dashboard/sesi",
      "/dashboard/asesmen",
      "/dashboard/pengguna",
      "/dashboard/bantuan",
      "/dashboard/pengaturan",
    ]);
  });

  it("ORANG_TUA keeps murid cerita sesi tanpa pengguna", () => {
    const hrefs = navItemsForRole("ORANG_TUA").map((i) => i.href);
    expect(hrefs).toEqual([
      "/dashboard/murid",
      "/dashboard/cerita",
      "/dashboard/sesi",
      "/dashboard/bantuan",
      "/dashboard/pengaturan",
    ]);
  });
});

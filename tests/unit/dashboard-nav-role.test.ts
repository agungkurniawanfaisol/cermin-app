import { describe, expect, it } from "vitest";
import { navItemsForRole } from "@/server/queries/dashboard-shell";

describe("navItemsForRole", () => {
  it("TERAPIS only Sesi and Bantuan", () => {
    const items = navItemsForRole("TERAPIS");
    expect(items).toEqual([
      { href: "/dashboard/sesi", label: "Sesi" },
      { href: "/dashboard/bantuan", label: "Bantuan" },
    ]);
  });

  it("ADMIN includes Murid Cerita Pengguna Pengaturan", () => {
    const hrefs = navItemsForRole("ADMIN").map((i) => i.href);
    expect(hrefs).toEqual([
      "/dashboard/murid",
      "/dashboard/cerita",
      "/dashboard/sesi",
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

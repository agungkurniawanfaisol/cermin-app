import { expect, test } from "@playwright/test";
import {
  ensureChildModeFixture,
  hasDatabase,
  loginAs,
} from "./helpers";

test.describe("Sesi & Mulai Sesi landscape viewport (zero-scroll & legible typography)", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(!hasDatabase, "Requires DATABASE_URL (test DB)");

  test("HP Landscape (844x390) murid → kategori → preview inside 100dvh", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 844, height: 390 });

    const fixture = await ensureChildModeFixture();
    await loginAs(page, fixture.therapist.email, fixture.therapist.password);
    await expect(page).toHaveURL(/\/dashboard/);

    // Screen A: /dashboard/sesi — pilih murid dulu
    await page.goto("/dashboard/sesi");
    const studentSelect = page.getByLabel("Murid");
    await expect(studentSelect).toBeVisible();
    await studentSelect.selectOption({ index: 1 });

    const startBtn = page.getByRole("button", { name: /Mulai Sesi/i });
    await expect(startBtn).toBeEnabled();
    const startBtnBox = await startBtn.boundingBox();
    expect(startBtnBox).not.toBeNull();
    if (startBtnBox) {
      expect(startBtnBox.y + startBtnBox.height).toBeLessThanOrEqual(390);
    }

    // Screen B: /sesi/mulai?step=category&studentId=…
    await startBtn.click();
    await expect(page).toHaveURL(/\/sesi\/mulai\?step=category.*studentId=/);

    const categoryRegion = page.getByRole("region", { name: "Pilih kategori cerita" });
    await expect(categoryRegion).toBeVisible();

    const categoryBtn = page
      .getByRole("region", { name: "Pilih kategori cerita" })
      .locator("button")
      .first();
    await expect(categoryBtn).toBeVisible();

    const cancelBtn = page.getByRole("button", { name: "Batal" });
    await expect(cancelBtn).toBeVisible();
    const cancelBox = await cancelBtn.boundingBox();
    expect(cancelBox).not.toBeNull();
    if (cancelBox) {
      expect(cancelBox.y + cancelBox.height).toBeLessThanOrEqual(390);
    }

    const catOverflow = await page.evaluate(() => {
      return document.documentElement.scrollHeight > window.innerHeight + 2;
    });
    expect(catOverflow).toBe(false);

    // Screen C: klik kategori → langsung preview (skip story)
    await categoryBtn.click();
    await expect(page).toHaveURL(/step=preview/);
    await expect(page).toHaveURL(/studentId=/);
    await expect(page).toHaveURL(/storyId=/);

    const previewRegion = page.getByRole("region", { name: "Konfirmasi cerita" });
    await expect(previewRegion).toBeVisible();
    await expect(previewRegion.getByRole("heading", { level: 3 })).toBeVisible();

    const startStoryBtn = page.getByRole("button", { name: /Mulai Cerita/i });
    await expect(startStoryBtn).toBeVisible();
    const startStoryBox = await startStoryBtn.boundingBox();
    expect(startStoryBox).not.toBeNull();
    if (startStoryBox) {
      expect(startStoryBox.y + startStoryBox.height).toBeLessThanOrEqual(390);
    }

    const previewOverflow = await page.evaluate(() => {
      return document.documentElement.scrollHeight > window.innerHeight + 2;
    });
    expect(previewOverflow).toBe(false);
  });

  test("Tablet Landscape (1024x768) renders with studentId guard", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });

    const fixture = await ensureChildModeFixture();
    await loginAs(page, fixture.therapist.email, fixture.therapist.password);
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto("/dashboard/sesi");
    const studentSelect = page.getByLabel("Murid");
    await expect(studentSelect).toBeVisible();
    await studentSelect.selectOption({ index: 1 });
    const startBtn = page.getByRole("button", { name: /Mulai Sesi/i });
    await expect(startBtn).toBeEnabled();

    // Tanpa studentId → redirect balik dashboard/sesi
    await page.goto("/sesi/mulai?step=category");
    await expect(page).toHaveURL(/\/dashboard\/sesi/);

    // Dengan studentId + preview deep link
    const studentId = await studentSelect.inputValue();
    await page.goto(
      `/sesi/mulai?step=preview&studentId=${studentId}&categoryId=${fixture.story.categoryId}&storyId=${fixture.story.id}`,
    );
    const previewRegion = page.getByRole("region", { name: "Konfirmasi cerita" });
    await expect(previewRegion).toBeVisible();
    const startStoryBtn = page.getByRole("button", { name: /Mulai Cerita/i });
    await expect(startStoryBtn).toBeVisible();
  });

  test("Mobile Portrait (390x844) stacks cleanly with murid entry", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const fixture = await ensureChildModeFixture();
    await loginAs(page, fixture.therapist.email, fixture.therapist.password);
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto("/dashboard/sesi");
    const studentSelect = page.getByLabel("Murid");
    await expect(studentSelect).toBeVisible();
    await studentSelect.selectOption({ index: 1 });
    const studentId = await studentSelect.inputValue();

    await page.goto(
      `/sesi/mulai?step=category&studentId=${studentId}`,
    );
    const categoryRegion = page.getByRole("region", { name: "Pilih kategori cerita" });
    await expect(categoryRegion).toBeVisible();

    await page.goto(
      `/sesi/mulai?step=preview&studentId=${studentId}&categoryId=${fixture.story.categoryId}&storyId=${fixture.story.id}`,
    );
    const previewRegion = page.getByRole("region", { name: "Konfirmasi cerita" });
    await expect(previewRegion).toBeVisible();
    const startStoryBtn = page.getByRole("button", { name: /Mulai Cerita/i });
    await expect(startStoryBtn).toBeVisible();
  });
});

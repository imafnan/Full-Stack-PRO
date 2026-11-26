import { expect, test } from "@playwright/test";

test.describe("AFNAN ALAM ANAN Portfolio & Protected Routes E2E", () => {
  test("renders public homepage with brand identity, 3D hero, and primary navigation", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/AFNAN ALAM ANAN/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /View My Work/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Start a Project/i }).first()).toBeVisible();
  });

  test("navigates across Services, Projects, Start a Project wizard, and Book Meeting", async ({
    page,
  }) => {
    await page.goto("/services");
    await expect(page.getByRole("heading", { name: /Engineering Services/i })).toBeVisible();

    await page.goto("/projects");
    await expect(page.getByRole("heading", { name: /Projects & Case Studies/i })).toBeVisible();

    await page.goto("/start-project");
    await expect(page.getByText(/STEP 1 OF 6/i)).toBeVisible();

    await page.goto("/book-meeting");
    await expect(page.getByRole("heading", { name: /Book a Meeting/i })).toBeVisible();
  });

  test("redirects unauthenticated visitors away from /admin and /client to /login", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/client");
    await expect(page).toHaveURL(/\/login/);
  });

  test("supports reduced-motion preference cleanly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

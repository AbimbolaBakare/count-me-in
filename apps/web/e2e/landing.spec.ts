import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const demoFile = resolve(import.meta.dirname, ".demo.json");
type DemoFile = Partial<Record<"lagos" | "london" | "lisbon", { id: string }>>;
const saved: DemoFile = existsSync(demoFile) ? JSON.parse(readFileSync(demoFile, "utf8")) : {};
const demo = { lagos: saved.lagos?.id, london: saved.london?.id, lisbon: saved.lisbon?.id };
const NEEDS_SEED = "Run `pnpm db:seed --yes-this-db` first to create the demo plans.";

test("landing loads with one h1", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("theme toggle switches the html class and persists after reload", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/\bdark\b/);

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(html).toHaveClass(/\bdark\b/);

  await page.reload();
  await expect(html).toHaveClass(/\bdark\b/);
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
});

test("the plan page renders the register", async ({ page }) => {
  test.skip(!demo.lagos, NEEDS_SEED);
  await page.goto(`/plan/${demo.lagos}`);
  const register = page.getByRole("table").first();
  await expect(register).toBeVisible();
  await expect(register.getByRole("rowheader", { name: "Tolu" })).toBeVisible();
  await expect(register.getByRole("columnheader").nth(1)).toBeVisible();
});

test("no page scrolls sideways on a phone while animations run", async ({ page }) => {
  const plans = [demo.lagos, demo.lisbon].filter(Boolean).map((id) => `/plan/${id}`);
  for (const path of ["/", "/new", ...plans]) {
    await page.goto(path);
    for (let i = 0; i < 6; i++) {
      const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
      expect(scroll, `${path} is wider than the screen`).toBeLessThanOrEqual(width);
      await page.waitForTimeout(800);
    }
  }
});

test("the locked plan shows the cost split", async ({ page }) => {
  test.skip(!demo.lisbon, NEEDS_SEED);
  await page.goto(`/plan/${demo.lisbon}`);
  await expect(page.getByRole("heading", { name: "Who's paid" })).toBeVisible();
  await expect(page.getByRole("img", { name: /^\d of 6 paid$/ })).toBeVisible();
  await expect(page.getByText("not yet")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /I've paid|Mark paid/ })).toHaveCount(0);
});

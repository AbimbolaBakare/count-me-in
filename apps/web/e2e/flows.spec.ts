import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

type Demo = Record<"lagos" | "london" | "lisbon", { id: string; tokens: Record<string, string> }>;
const demoFile = resolve(import.meta.dirname, ".demo.json");
const raw = existsSync(demoFile) ? JSON.parse(readFileSync(demoFile, "utf8")) : {};
const demo: Demo | null = raw.lisbon?.tokens ? raw : null;

test.describe.configure({ mode: "serial" });
test.skip(!demo, "Run `pnpm db:seed --yes-this-db` first to create the demo plans.");

async function as(browser: Browser, plan: keyof Demo, name: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/me/${demo![plan].tokens[name]}`);
  await page.getByRole("button", { name: `I'm ${name}, remember me` }).click();
  await expect(page.getByText("private link. If that's you")).toBeHidden({ timeout: 15_000 });
  await page.goto(`/plan/${demo![plan].id}`);
  return page;
}

const paidTally = (page: Page, n: number) => page.getByRole("img", { name: `${n} of 6 paid` });

test("a friend sees their share and can only mark their own as paid", async ({ browser }) => {
  const dami = await as(browser, "lisbon", "Dami");
  await expect(dami.getByText(/€320 · pay Maya/)).toBeVisible();
  await expect(paidTally(dami, 4)).toBeVisible();
  await expect(dami.getByRole("button", { name: "Mark paid" })).toHaveCount(0);
  await expect(dami.getByRole("button", { name: "Undo" })).toHaveCount(0);

  await dami.getByRole("button", { name: "I've paid" }).click();
  await expect(paidTally(dami, 5)).toBeVisible();
  await expect(dami.getByText(/€320 · paid ✓/)).toBeVisible();

  await dami.getByRole("button", { name: "Undo" }).click();
  await expect(paidTally(dami, 4)).toBeVisible();
});

test("the organiser can mark anyone as paid and undo it", async ({ browser }) => {
  const jonas = await as(browser, "lisbon", "Jonas");
  await expect(jonas.getByRole("button", { name: "Mark paid" })).toHaveCount(2);
  const damiRow = jonas.getByRole("listitem").filter({ hasText: "Dami" });
  await damiRow.getByRole("button", { name: "Mark paid" }).click();
  await expect(paidTally(jonas, 5)).toBeVisible();
  await damiRow.getByRole("button", { name: "Undo" }).click();
  await expect(paidTally(jonas, 4)).toBeVisible();
});

test("only the organiser can change the answer deadline", async ({ browser }) => {
  const maya = await as(browser, "lagos", "Maya");
  await expect(maya.getByText(/^Answers close /)).toBeVisible();
  await expect(maya.getByRole("button", { name: "Change", exact: true })).toHaveCount(0);

  const tolu = await as(browser, "lagos", "Tolu");
  await expect(tolu.getByRole("button", { name: "Change", exact: true })).toBeVisible();
});

test("answers are refused once the deadline has passed", async ({ browser }) => {
  const tolu = await as(browser, "london", "Tolu");
  await expect(tolu.getByText(/^Answers closed /)).toBeVisible();
  await tolu.goto(`/me/${demo!.london.tokens.Tolu}`);
  await expect(tolu.getByText("Answers for this plan have closed.")).toBeVisible();
  await expect(tolu.getByRole("button", { name: /Save my answers|Count me in/ })).toHaveCount(0);
});

test("redoing the split with the same amounts keeps payments, after a review step", async ({ browser }) => {
  const jonas = await as(browser, "lisbon", "Jonas");
  await expect(paidTally(jonas, 4)).toBeVisible();
  await jonas.getByText("Redo the split").click();
  await jonas.getByText("Same amount each").click();
  await jonas.getByRole("textbox", { name: /Amount each/ }).fill("320");
  await jonas.getByRole("button", { name: "Review" }).click();
  await expect(jonas.getByText("€320 each × 6")).toBeVisible();
  await expect(jonas.getByText("Payments already made are kept.")).toBeVisible();
  await jonas.getByRole("button", { name: "Split it" }).click();
  await expect(paidTally(jonas, 4)).toBeVisible();
  await expect(jonas.getByText("Check before you split")).toBeHidden();
});

import { test, expect } from "@playwright/test";

test("debounced search returns results", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search content").fill("space");
  await expect(page.getByRole("article").first()).toBeVisible({ timeout: 15000 });
});
test("favorite appears under Favorites and persists after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /add to favorites/i }).first().click();
  await page.reload();
  await page.getByRole("button", { name: /^Favorites/ }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
});
test("keyboard reorder moves a card down", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Arrange cards" }).click();
  const first = await page.getByRole("article").first().getAttribute("aria-label");
  await page.getByRole("button", { name: /^Move .* down$/ }).first().click();
  await expect(page.getByRole("article").nth(1)).toHaveAttribute("aria-label", first!);
});
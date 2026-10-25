import { expect, type Page } from "@playwright/test";

import { openSection } from "../workOsPage.ts";

/**
 * Settings → Environments (D77): a host group expands inline where it is allowed, and policy tests pass or fail as the
 * rules change, before anything is saved.
 */
export const testNetworkRules = async (page: Page): Promise<void> => {
  await openSection(page, "Settings");
  await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: "Environments" }).click();
  await page.getByRole("tab", { name: "default" }).click();

  await page.getByRole("button", { name: "Allow group:node-registries" }).click();
  const allowed = page.getByRole("list", { name: "Allowed hosts" });
  await expect(allowed).toContainText("group:node-registries");
  await expect(allowed).toContainText("registry.yarnpkg.com");

  const tests = page.getByRole("region", { name: "Policy tests" });
  await expect(tests.getByRole("listitem").filter({ hasText: "example.com" })).toContainText("Passes");
  await tests.getByLabel("Host to test").fill("pypi.org");
  await tests.getByRole("button", { name: "Add test" }).click();
  await expect(tests.getByRole("listitem").filter({ hasText: "pypi.org" })).toContainText("Fails");
  await expect(tests).toContainText("1 failing");

  await page.getByRole("button", { name: "Allow group:python-registries" }).click();
  await expect(tests.getByRole("listitem").filter({ hasText: "pypi.org" })).toContainText("Passes");
  await page.getByRole("button", { name: "Save environment" }).click();
  await expect(page.getByText("Saved environments/default/devcontainer.json.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("region", { name: "Policy tests" })).toContainText("Every test passes");
  await expect(page.getByRole("region", { name: "Recent requests" })).toBeVisible();
};

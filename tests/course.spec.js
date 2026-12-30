import { test, expect } from "@playwright/test";
import catalog from "../json-bd/speak-01/catalog.json" with { type: "json" };

const draft = catalog.parts
  .flatMap((part) => part.categories)
  .flatMap((category) => category.topics)
  .find((topic) => topic.status === "draft");

test("read and save a lesson", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Start learning").click();
  await expect(
    page.getByRole("heading", { name: "Introducing Myself" }),
  ).toBeVisible();
  await expect(page.locator("aside nav a")).toHaveCount(200);
  await expect(page.locator("tbody tr")).toHaveCount(54);
  await expect(page.getByRole("heading", { name: /^Q\d/ })).toHaveCount(9);
  await page.getByRole("checkbox").first().check();
  await page
    .getByText("My Full Name and Identity", { exact: false })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "My Full Name and Identity" }),
  ).toBeVisible();
  await page.goBack();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.goto("/speak-01/091");
  await expect(page.locator("aside [aria-current]")).toContainText("091");
  await page.goto("/speak-01/999");
  await expect(page.getByText("Page not found")).toBeVisible();
});

test("mobile navigation and settings", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "How it works" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await page.getByText("Start learning").click();
  await expect(page.getByText("Topic Objective")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  const menu = page.getByRole("button", { name: "Lesson plan" });
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("link", { name: /My Full Name/ }).click();
  await expect(page).toHaveURL(/002$/);
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("retry after unavailable lesson", async ({ page }) => {
  await page.route("**/assets/001-*.js", (route) => route.abort(), {
    times: 1,
  });
  await page.goto("/speak-01/001");
  await page.getByRole("button", { name: "Retry" }).click({ timeout: 5000 });
  await expect(page.getByText("Topic Objective")).toBeVisible();
});

test("complete 001 and continue to 002", async ({ page }) => {
  await page.goto("/speak-01/001");
  await page.getByRole("button", { name: "Completed" }).click();
  await expect(page).toHaveURL(/speak-01\/002$/);
  await page.reload();
  await expect(
    page.locator('aside a[href="/speak-01/001"] [aria-label="Completed"]'),
  ).toBeVisible();
  await expect(page.locator("main h2")).toHaveCount(14);
  await expect(page.getByRole("heading", { name: /^Q\d/ })).toHaveCount(9);
  await expect(page.locator("tbody tr")).toHaveCount(54);
  await expect(page.getByText("পুরো নাম", { exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(6);
  await page.getByRole("checkbox").first().check();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.getByRole("button", { name: "Completed" }).click();
  await expect(page).toHaveURL(/speak-01\/003$/);
});

test("unpublished topics show Coming soon without a completion button", async ({
  page,
}) => {
  test.skip(!draft, "All lessons published");
  await page.goto("/speak-01/" + draft.id);
  await expect(
    page.getByRole("heading", { name: "Coming soon" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Completed" })).toHaveCount(0);
});

test("read and complete My Age and Birthday on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/speak-01/003");
  await expect(
    page.getByRole("heading", { name: "My Age and Birthday" }),
  ).toBeVisible();
  await expect(page.locator("main h2")).toHaveCount(14);
  await expect(page.getByRole("heading", { name: /^Q\d/ })).toHaveCount(9);
  await expect(page.locator("tbody tr")).toHaveCount(54);
  await expect(page.getByText("জন্মদিন", { exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(6);
  await page.getByRole("checkbox").last().check();
  await page.reload();
  await expect(page.getByRole("checkbox").last()).toBeChecked();
  await page.getByRole("button", { name: "Completed" }).click();
  await expect(page).toHaveURL(/speak-01\/004$/);
});

test("complete Part 01 in order and open Part 02", async ({ page }) => {
  await page.goto("/speak-01/001");
  const lessons = catalog.parts[0].categories.flatMap((c) => c.topics);
  expect(lessons).toHaveLength(6);
  for (const lesson of lessons) {
    await expect(page.locator("main h1")).toHaveText(lesson.title);
    await expect(page.locator("main h2")).toHaveCount(
      lesson.id === "006" ? 15 : 14,
    );
    await expect(page.locator(".example")).toHaveCount(30);
    await expect(page.locator(".turn")).toHaveCount(6);
    await expect(page.locator(".model")).toHaveCount(6);
    await expect(page.getByRole("heading", { name: /^Q\d/ })).toHaveCount(9);
    await expect(page.locator("tbody td[lang=bn]")).toHaveCount(44);
    await expect(page.locator("tbody td[lang=en]")).toHaveCount(10);
    await expect(page.locator("main h3 + p[lang=bn]")).toHaveCount(5);
    const checks = page.getByRole("checkbox");
    await expect(checks).toHaveCount(6);
    await expect(checks.first()).not.toBeChecked();
    await checks.first().check();
    await page.getByRole("button", { name: "Completed" }).click();
  }
  await expect(page).toHaveURL(/speak-01\/007$/);
  await page.goBack();
  await page.reload();
  await expect(page.locator('aside [aria-label="Completed"]')).toHaveCount(6);
  await expect(page.getByRole("checkbox").first()).toBeChecked();
});

test("answer choices and English playback controls", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [{ lang: "en-GB" }],
        speak: (u) => {
          window.spoken = u.text;
        },
        cancel: () => {
          window.spoken = null;
        },
      },
    });
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
  });
  await page.goto("/speak-01/001");
  const q = page.locator(".question").first();
  await expect(q.locator("p")).toContainText("Rafi Hasan");
  await q.getByText("Short", { exact: true }).click();
  await expect(q.locator("p")).toHaveText("I'm Rafi.");
  await q.locator("p button").click();
  expect(await page.evaluate(() => window.spoken)).toBe("I'm Rafi.");
  await q.getByRole("button", { name: /Stop:/ }).click();
  expect(await page.evaluate(() => window.spoken)).toBeNull();
  await q.getByText("Detailed", { exact: true }).click();
  await expect(q.locator("p")).toContainText("[Your Name]");
  await page.locator(".example button").first().click();
  expect(await page.evaluate(() => window.spoken)).toBe(
    "Let me introduce you to Rafi.",
  );
});

test("five-minute challenge and audio fallback", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: null }),
  );
  await page.clock.install();
  await page.goto("/speak-01/006");
  const play = page.locator(".listen").first();
  await page.evaluate(() => {
    const Original = window.Audio;
    window.Audio = function (src) {
      const audio = new Original(src);
      audio.addEventListener("playing", () => (window.playingSource = src));
      return audio;
    };
  });
  await play.click();
  await expect
    .poll(() => page.evaluate(() => window.playingSource))
    .toMatch(/speech\/.*mp3$/);
  await page.route("**/speech/*.mp3", (route) => route.abort());
  await page.locator(".question").nth(1).locator(".listen").first().click();
  await expect(page.getByRole("status")).toContainText("unavailable");
  const challenge = page.locator(".challenge");
  await challenge.getByText("Start", { exact: true }).click();
  await page.clock.fastForward(61000);
  await expect(challenge.locator("li.current")).toContainText("birthday");
  await challenge.getByText("Pause").click();
  const frozen = await challenge.getByRole("timer").innerText();
  await page.clock.fastForward(5000);
  await expect(challenge.getByRole("timer")).toHaveText(frozen);
  await challenge.getByText("Resume").click();
  await page.clock.fastForward(240000);
  await expect(challenge.getByRole("timer")).toHaveText("0:00");
  await challenge.getByText("Reset").click();
  await expect(challenge.getByRole("timer")).toHaveText("5:00");
});

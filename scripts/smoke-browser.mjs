import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = new URL(process.env.SMOKE_ORIGIN || "http://127.0.0.1:3101");
if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname))
  throw new Error("Browser smoke tests require a local production build.");
const questionUrl = new URL("/board-prep/questions/q1", origin).href;
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const errors = [];

async function open(width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.setDefaultTimeout(10_000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("crash", () => errors.push("Browser page crashed"));
  return page;
}

try {
  const search = await open(320);
  await search.goto(new URL("/search?q=" + "a".repeat(160), origin).href);
  await search.getByRole("heading", { level: 1 }).waitFor();
  assert.equal(
    await search.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
    "A long query must fit on a narrow screen.",
  );
  await search.close();

  const practice = await open(390);
  await practice.goto(questionUrl);
  await practice.getByRole("checkbox", { name: "Use a timer" }).check();
  await practice.evaluate(() => {
    // Advance the clock inside the click task, before the interval can run.
    const now = Date.now;
    try {
      Date.now = () => now() + 5 * 60 * 1000;
      document.querySelector(".practice-options input[type=radio]").click();
    } finally {
      Date.now = now;
    }
  });
  await practice
    .getByText("Time is up. Your answers are ready to review.")
    .waitFor();
  await practice.getByText("Not answered", { exact: true }).waitFor();
  await practice
    .getByRole("button", { name: "Retry 1 missed or unanswered" })
    .click();
  assert.equal(await practice.getByRole("radio").first().isChecked(), false);
  await practice.close();

  const savedPractice = await open(390);
  let submissions = 0;
  await savedPractice.route("**/api/features", (route) =>
    route.fulfill({ json: { accounts: true } }),
  );
  await savedPractice.route("**/api/study", (route) =>
    route.fulfill({ json: ++submissions === 1 ? {} : { ok: true } }),
  );
  const availability = savedPractice.waitForResponse("**/api/features");
  await savedPractice.goto(questionUrl);
  await availability;
  await savedPractice
    .getByRole("button", { name: "Finish & review", exact: true })
    .click();
  await savedPractice
    .getByText("Your results could not be saved. Please retry.")
    .waitFor();
  await savedPractice
    .getByRole("button", { name: "Retry saving results" })
    .click();
  await savedPractice.getByText(/Practice results saved/).waitFor();
  assert.equal(submissions, 2);
  await savedPractice.close();
  assert.deepEqual(errors, []);
  console.log("3 browser smoke workflows passed");
} finally {
  await browser.close();
}

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const origin = new URL(process.env.SMOKE_ORIGIN || "http://127.0.0.1:3101");
if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname))
  throw new Error("Browser smoke tests require a local production build.");
const questionUrl = new URL("/board-prep/questions/q1", origin).href;
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const errors = [];

async function open(width, { hasTouch = false } = {}) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch,
  });
  page.setDefaultTimeout(10_000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("crash", () => errors.push("Browser page crashed"));
  return page;
}

async function checkHomepageJourneys() {
  const page = await open(320);
  await page.goto(new URL("/", origin).href);
  const audiences = page.getByRole("navigation", {
    name: "Find your starting point",
  });
  for (const [label, href] of [
    [/^Students/, "/students"],
    [/^Professionals/, "/professionals"],
    [/^Patients & families/, "/patients"],
    [/^Educators/, "/educators"],
  ]) {
    assert.equal(
      await audiences.getByRole("link", { name: label }).getAttribute("href"),
      href,
    );
  }

  await page.getByRole("link", { name: "Choose a topic" }).click();
  await page.waitForURL((url) => url.hash === "#learning-paths");
  const topic = page.getByRole("button", { name: "Blood gases", exact: true });
  await topic.press("Enter");
  const preview = page.getByRole("region", {
    name: "Blood gases",
    exact: true,
  });
  const firstStep = preview.getByRole("link", { name: "Start learning" });
  assert.equal(await topic.getAttribute("aria-pressed"), "true");
  assert.equal(
    await firstStep.getAttribute("href"),
    "/academy/gases-and-ventilation/arterial-blood-gas-framework?topic=blood-gases",
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
    "The homepage and its active subject must fit at 320 px.",
  );
  await page.close();
}

async function checkSimulatorJourney() {
  const page = await open(320);
  const viewport = { width: 320, height: 720 };
  await page.setViewportSize(viewport);
  const writes = [];
  page.on("request", (request) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method()))
      writes.push(request.url());
  });
  await page.goto(new URL("/", origin).href);
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "Learning navigation" });
  await drawer.getByRole("link", { name: "Simulator", exact: true }).click();
  await page.getByRole("heading", { name: "Respiratory simulator" }).waitFor();
  const labs = page.getByRole("navigation", { name: "Simulator labs" });
  for (const [name, href] of [
    ["Open ventilator", "/simulator/ventilator"],
    ["Open blood gas lab", "/simulator/blood-gas"],
  ]) {
    const link = labs.getByRole("link", { name, exact: true });
    assert.equal(await link.getAttribute("href"), href);
    const bounds = await link.boundingBox();
    assert.ok(
      bounds && bounds.y >= 0 && bounds.y + bounds.height <= viewport.height,
      `${name} must fit in the first mobile viewport.`,
    );
  }
  await labs
    .getByRole("link", { name: "Open ventilator", exact: true })
    .click();
  const scenario = page.getByRole("combobox", {
    name: "Scenario",
    exact: true,
  });
  const start = page.getByRole("button", {
    name: "Start simulation",
    exact: true,
  });
  const load = page.getByRole("button", { name: "Load scenario", exact: true });
  await scenario.selectOption("high-resistance");
  await page
    .getByText(
      "Baseline mechanics is loaded. Choose Load scenario to switch.",
      {
        exact: true,
      },
    )
    .waitFor();
  assert.equal(await start.isDisabled(), true);
  await load.click();
  await page.waitForFunction(
    () => document.activeElement?.textContent?.trim() === "Start simulation",
  );
  assert.equal(await start.isEnabled(), true);
  await scenario.selectOption("baseline");
  await load.click();
  const sample = page.getByRole("button", { name: "Take a blood gas sample" });
  assert.equal(await sample.isDisabled(), true);
  await start.click();
  await sample.click();
  await page.getByText("Modeled pH", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Pin result for comparison" }).click();
  await page.getByText(/^Pinned result: Baseline mechanics/).waitFor();
  await page.getByText("Timing and trigger settings", { exact: true }).click();
  await page.getByLabel(/^Pressure limit/).fill("12");
  await page.getByRole("button", { name: "Apply ventilator settings" }).click();
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  const acknowledgment = page.getByRole("button", {
    name: "Acknowledge pressure-limited breath",
  });
  await acknowledgment.click();
  await page
    .getByText("Acknowledged · still active", { exact: true })
    .first()
    .waitFor();
  const save = page.getByRole("button", { name: "Save settings", exact: true });
  assert.equal(await save.isVisible(), false);
  await page.getByText("Save, replay and print", { exact: true }).click();
  await save.click();
  await page
    .getByText("Settings saved in this browser.", { exact: true })
    .waitFor();
  await scenario.selectOption("high-resistance");
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  assert.equal(await pause.isEnabled(), true);
  await pause.click();
  assert.equal(
    await page
      .getByRole("button", { name: "Resume", exact: true })
      .isDisabled(),
    true,
  );
  await load.click();
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  assert.deepEqual(writes, []);
  await page.close();
}

async function checkBloodGasSimulator() {
  const unhydrated = await browser.newPage({ javaScriptEnabled: false });
  try {
    await unhydrated.goto(new URL("/simulator/blood-gas", origin).href);
    await unhydrated
      .getByText("Create a fictional starting sample", { exact: true })
      .click();
    for (const label of [
      "Start selected case",
      "Start custom case",
      "Apply breath pattern",
    ]) {
      assert.equal(
        await unhydrated.getByRole("button", { name: label }).isDisabled(),
        true,
      );
    }
    await unhydrated.goto(new URL("/simulator/ventilator", origin).href);
    assert.equal(
      await unhydrated
        .getByRole("button", { name: "Apply ventilator settings" })
        .isDisabled(),
      true,
    );
  } finally {
    await unhydrated.close();
  }

  const page = await open(390);
  await page.goto(new URL("/simulator/blood-gas", origin).href);
  await page.getByRole("button", { name: "Start selected case" }).click();
  await page
    .getByRole("button", { name: "An increase in arterial CO₂" })
    .click();
  await page.getByRole("button", { name: "Apply breath pattern" }).click();
  await page.getByRole("button", { name: "+2 minutes", exact: true }).click();
  await page.getByRole("button", { name: "Draw a blood gas" }).click();
  await page.getByRole("button", { name: "Keep as sample B" }).last().click();
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.close();
}

async function checkAirwayLessonJourney() {
  const page = await open(320);
  let modelRequests = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/anatomy/adult-male-thoracic.glb")
      modelRequests++;
  });

  // A first visit on a narrow display can use the atlas without model bytes.
  await page.goto(new URL("/atlas", origin).href);
  await page.getByRole("searchbox", { name: "Search anatomy" }).waitFor();

  const lesson = "/academy/cardiopulmonary/airway-nose-to-alveolus";
  await page.goto(new URL(lesson, origin).href);
  await page.getByRole("link", { name: "Use the atlas", exact: true }).click();
  await page.getByRole("link", { name: "Start guided study" }).click();
  const study = page.getByRole("region", { name: "Guided anatomy study" });
  await study.getByRole("heading", { name: "Trachea", exact: true }).waitFor();
  const topic = study.getByRole("combobox", { name: "Study topic" });
  await topic.selectOption("breathing");
  await page.waitForURL((url) => url.searchParams.get("tour") === "breathing");
  await study
    .getByRole("heading", { name: "Diaphragm", exact: true })
    .waitFor();
  await topic.selectOption("airway");
  await study.getByRole("heading", { name: "Trachea", exact: true }).waitFor();
  await study.getByRole("button", { name: "Next structure" }).press("Enter");
  await study
    .getByRole("heading", { name: "Right main bronchus", exact: true })
    .waitFor();
  await study
    .getByRole("button", { name: "Previous structure" })
    .press("Enter");
  await study.getByRole("heading", { name: "Trachea", exact: true }).waitFor();
  const next = study.getByRole("button", { name: "Next structure" });
  await next.click();
  await next.click();
  await study
    .getByRole("heading", { name: "Left main bronchus", exact: true })
    .waitFor();
  const recall = study.getByRole("region", { name: "End of guided study" });
  const answer = recall.getByText("The right and left main bronchi.", {
    exact: true,
  });
  assert.equal(await answer.isVisible(), false);
  await recall.getByText("Reveal answer", { exact: true }).press("Enter");
  await answer.waitFor();
  assert.equal(modelRequests, 0);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );

  await page
    .getByRole("link", { name: "Return to The airway from nose to alveolus" })
    .click();
  await page.waitForURL(
    (url) => url.pathname === lesson && url.hash === "#knowledge-check",
  );
  await page.getByRole("heading", { name: "Check yourself" }).waitFor();
  await page.close();
}

async function checkAtlasDirectoryJourney() {
  const page = await open(320);
  const viewport = { width: 320, height: 720 };
  await page.setViewportSize(viewport);
  const lesson = "/academy/cardiopulmonary/airway-nose-to-alveolus";
  const atlas = new URL("/atlas", origin);
  atlas.searchParams.set("topic", "airway-anatomy");
  atlas.searchParams.set("from", `${lesson}#knowledge-check`);
  let modelRequests = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/anatomy/adult-male-thoracic.glb")
      modelRequests++;
  });
  await page.goto(atlas.href);
  const directory = page.getByRole("region", { name: "Find a structure" });
  const search = directory.getByRole("searchbox", { name: "Search anatomy" });
  const group = directory.getByRole("combobox", { name: "Structure group" });
  await search.waitFor();
  const bounds = await search.boundingBox();
  assert.ok(
    bounds && bounds.y >= 0 && bounds.y + bounds.height <= viewport.height,
    "Anatomy search must be visible in the first 320 px viewport.",
  );
  await search.focus();
  await page.keyboard.type("alveoli");
  await group.selectOption("text");
  const alveoli = directory.getByRole("link", { name: /^Pulmonary alveoli/ });
  await alveoli.press("Enter");
  await page
    .getByRole("heading", { level: 1, name: "Pulmonary alveoli" })
    .waitFor();
  assert.equal(
    await page.getByRole("link", { name: /open .* in 3D/i }).count(),
    0,
    "A text-only structure must not offer a geometry link.",
  );
  const source = page.getByRole("link", {
    name: "Return to The airway from nose to alveolus",
  });
  const sourceUrl = new URL(await source.getAttribute("href"), origin);
  assert.equal(sourceUrl.pathname, lesson);
  assert.equal(sourceUrl.hash, "#knowledge-check");
  await page.goBack();
  await search.waitFor();
  assert.equal(await search.inputValue(), "alveoli");
  assert.equal(await group.inputValue(), "text");
  await alveoli.press("Enter");
  await page
    .getByRole("link", { name: "Structure directory", exact: true })
    .click();
  await search.waitFor();
  assert.equal(await search.inputValue(), "alveoli");
  assert.equal(await group.inputValue(), "text");

  await search.fill("windpipe");
  await group.selectOption("respiratory");
  const model = directory.getByRole("link", { name: "Open in 3D: Trachea" });
  const modelUrl = new URL(await model.getAttribute("href"), origin);
  assert.equal(modelUrl.pathname, "/atlas");
  assert.equal(modelUrl.searchParams.get("view"), "3d");
  assert.equal(modelUrl.searchParams.get("structure"), "fma-7394");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
    "The structure directory must fit at 320 px.",
  );

  await page.goto(new URL("/atlas?view=text#gas-exchange", origin).href);
  await page
    .locator("#gas-exchange")
    .getByRole("heading", { name: "Where air meets blood" })
    .waitFor();
  await page.waitForFunction(() => {
    const target = document.getElementById("gas-exchange");
    if (!target) return false;
    const rectangle = target.getBoundingClientRect();
    return rectangle.top < innerHeight && rectangle.bottom > 0;
  });
  assert.equal(modelRequests, 0, "Text browsing must not fetch the geometry.");
  await page.close();
}

async function checkAcidBaseCalculator() {
  const page = await open(320);
  const features = page.waitForResponse("**/api/features");
  await page.goto(new URL("/calculators/acid-base", origin).href);
  await features;
  const form = page.locator("form").filter({
    has: page.getByRole("button", { name: "Calculate", exact: true }),
  });
  const source = form.getByRole("combobox", { name: /Bicarbonate source/ });
  const calculate = form.getByRole("button", {
    name: "Calculate",
    exact: true,
  });
  const result = form.getByRole("status");

  await form.getByLabel("pH", { exact: true }).fill("7.26");
  await form.getByLabel("PaCO2 (mm Hg)", { exact: true }).fill("60");
  await form.getByLabel("Bicarbonate (mEq/L)", { exact: true }).fill("26");
  await source.selectOption("chemistry");
  await calculate.click();
  await result
    .getByText("Reconcile these inputs before assigning an acid-base pattern.")
    .waitFor();
  await source.selectOption("blood-gas");
  await result.getByRole("heading").waitFor({ state: "detached" });
  await calculate.click();
  await result
    .getByText(/fits a respiratory acidosis teaching pattern/)
    .waitFor();
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
    "The acid-base source selector and results must fit at 320 px.",
  );
  await page.close();
}

async function checkAbgReplay() {
  const page = await open(390);
  const workspace = page.getByRole("region", {
    name: "ABG practice workspace",
  });
  const summary = workspace.getByRole("region", { name: "Practice summary" });
  const button = (name) => workspace.getByRole("button", { name, exact: true });
  const answers = [
    "Acidemia",
    "High PaCO2: a respiratory acidosis pattern",
    "26–28 mEq/L",
    "These values are insufficient to assess it",
  ];
  async function completeSample(choices) {
    for (const [index, choice] of choices.entries()) {
      await workspace.getByRole("radio", { name: choice, exact: true }).check();
      await button("Check reasoning").click();
      await button(
        index === choices.length - 1
          ? "Review this sample"
          : "Continue reasoning →",
      ).click();
    }
    await workspace
      .getByRole("heading", { name: "Your reasoning review" })
      .waitFor();
  }

  await page.goto(new URL("/practice/abg", origin).href);
  const wrongChoice = workspace.getByRole("radio", {
    name: "Alkalemia",
    exact: true,
  });
  await wrongChoice.check();
  await button("Restart sample").click();
  await button("Keep working").click();
  assert.equal(await wrongChoice.isChecked(), true);
  await button("Restart sample").click();
  await button("Clear answers and continue").click();
  await workspace.getByText("0 answered", { exact: true }).waitFor();
  assert.equal(await wrongChoice.isChecked(), false);

  await completeSample(["Alkalemia", ...answers.slice(1)]);
  await workspace.getByText("3 of 4 choices fit the reasoning.").waitFor();
  const revisit = button("Revisit Start with direction");
  await revisit.click();
  await workspace.getByText("0 answered", { exact: true }).waitFor();
  await completeSample(answers);
  await workspace.getByText("4 of 4 choices fit the reasoning.").waitFor();
  await summary
    .getByText("You finished 1 of 4 samples in this mode.")
    .waitFor();
  await revisit.waitFor({ state: "detached" });

  await page.reload();
  await workspace.getByText("0 answered", { exact: true }).waitFor();
  assert.equal(await summary.count(), 0);
  await page.close();
}

async function checkVentilationReset() {
  const page = await open(390);
  await page.goto(new URL("/practice/ventilation", origin).href);
  const lab = page.getByRole("region", {
    name: "Ventilation learning workspace",
  });
  const volume = lab.getByRole("spinbutton", { name: /Tidal volume/i });
  const metrics = lab.getByRole("region", {
    name: "Current model calculated values",
  });
  const waveforms = lab.getByRole("region", {
    name: "Calculated model waveforms",
  });
  const pressure = (value) =>
    metrics.getByText(`${value} cm H₂O`, { exact: true });

  // The examples use 5 cm H₂O PEEP, compliance 50, resistance 10 and
  // one second of inspiration. Peak pressure is PEEP + volume/C + flow × R.
  await pressure("20.0").waitFor();
  await volume.fill("600");
  await pressure("23.0").waitFor();
  await waveforms.waitFor();
  await volume.fill("");
  await lab.getByRole("alert").getByText("Check the model inputs").waitFor();
  assert.equal(await volume.getAttribute("aria-invalid"), "true");
  await metrics.waitFor({ state: "detached" });
  await waveforms.waitFor({ state: "detached" });
  await lab.getByRole("button", { name: "Reset model" }).click();
  await pressure("20.0").waitFor();
  await waveforms.waitFor();
  assert.equal(await volume.inputValue(), "500");
  await page.close();
}

async function checkAtlasRecovery() {
  const page = await open(390, { hasTouch: true });
  const modelAsset = "**/anatomy/adult-male-thoracic.glb";
  let modelRequests = 0;
  let permitModelDownload = false;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/anatomy/adult-male-thoracic.glb")
      modelRequests++;
  });
  await page.route(modelAsset, (route) =>
    permitModelDownload ? route.continue() : route.fulfill({ status: 503 }),
  );
  await page.goto(new URL("/atlas?view=text&structure=fma-8612", origin).href);
  await page.getByRole("searchbox", { name: "Search anatomy" }).waitFor();
  await page
    .getByRole("heading", { name: "Pulmonary trunk", exact: true })
    .waitFor();
  const loadModel = page.getByRole("button", { name: /Load 3D model/ });
  await loadModel.waitFor();
  assert.equal(modelRequests, 0, "Text mode must not download the 3D model.");

  await loadModel.press("Enter");
  const stage = page.locator(".atlas-stage");
  const readyStage = page.locator('.atlas-stage[data-ready="true"]');
  const canvas = stage.locator(".viewport canvas");
  const retry = stage.getByRole("button", { name: "Retry 3D" });
  const picker = page.getByRole("combobox", { name: "Choose by name" });
  await stage
    .getByRole("status")
    .filter({ hasText: /The model could not be displayed/ })
    .waitFor();
  await canvas.waitFor({ state: "detached" });
  const failedRequests = modelRequests;
  assert.ok(failedRequests > 0, "Opening 3D must request the geometry.");
  permitModelDownload = true;
  await retry.click();
  await readyStage.waitFor({ timeout: 60_000 });
  assert.equal(await picker.inputValue(), "FMA8612");
  assert.ok(
    modelRequests > failedRequests,
    "Retry must make a new request for the real model asset.",
  );

  const orientation = stage.getByRole("combobox", { name: "Orientation" });
  await orientation.selectOption("posterior");
  assert.equal(await orientation.inputValue(), "posterior");
  const turn = stage.getByRole("button", { name: "Rotate with touch" });
  await turn.press("Enter");
  await stage.locator('.viewport[data-touch-rotation="true"]').waitFor();
  await stage.getByRole("button", { name: "Done rotating" }).press("Escape");
  await stage.locator('.viewport[data-touch-rotation="false"]').waitFor();
  await stage.getByRole("button", { name: "Reset camera" }).click();
  assert.equal(await orientation.inputValue(), "anterior");
  assert.equal(
    await picker.inputValue(),
    "FMA8612",
    "Resetting the camera must preserve the studied structure.",
  );

  await picker.selectOption("FMA7396");
  await page.waitForURL(
    (url) => url.searchParams.get("structure") === "fma-7396",
  );
  await canvas.evaluate((element) => {
    const loss = element
      .getContext("webgl2")
      ?.getExtension("WEBGL_lose_context");
    if (!loss) throw new Error("Software WebGL context loss is unavailable.");
    loss.loseContext();
  });
  await stage
    .getByRole("status")
    .filter({ hasText: /The 3D display was interrupted/ })
    .waitFor();
  await canvas.waitFor({ state: "detached" });
  await retry.click();
  await readyStage.waitFor({ timeout: 60_000 });
  assert.equal(await picker.inputValue(), "FMA7396");
  const readyCanvas = await canvas.elementHandle();
  await page.getByRole("button", { name: "Use text study" }).click();
  await page.getByRole("searchbox", { name: "Search anatomy" }).waitFor();
  await page
    .getByRole("heading", { name: "Left main bronchus", exact: true })
    .waitFor();
  assert.equal(
    await readyCanvas.evaluate(
      (element) =>
        !element.isConnected && element.getContext("webgl2").isContextLost(),
    ),
    true,
    "Leaving 3D mode must release its WebGL context.",
  );
  await readyCanvas.dispose();
  await page.close();
}

async function checkGuestLearning() {
  const page = await open(390);
  const learn = new URL("/learn", origin).href;
  const lesson = "/academy/foundations/what-respiratory-therapy-studies";
  const nextLesson = "/academy/foundations/cardiopulmonary-terminology";
  const storageKey = "lunglearn.learning.v1";
  const resume = page.getByRole("link", {
    name: /Continue reading\s*What respiratory therapy studies/,
  });
  const save = page.getByRole("button", {
    name: "Save learning in this browser",
  });
  await page.goto(learn);
  await page
    .getByText("Save your place on this device", { exact: true })
    .click();
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
    null,
  );
  await save.click();
  await page.goto(new URL(lesson, origin).href);
  await page
    .getByRole("button", { name: "Mark complete in this browser", exact: true })
    .waitFor();

  await page.goto(learn);
  await resume.waitFor();
  assert.equal(await resume.getAttribute("href"), lesson);
  await resume.click();
  await page
    .getByRole("button", { name: "Mark complete in this browser", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Marked complete in this browser" })
    .waitFor();
  await page.goto(learn);
  await page.reload();
  const next = page.getByRole("link", {
    name: /Next lesson\s*Cardiopulmonary terminology/,
  });
  await next.waitFor();
  assert.equal(await next.getAttribute("href"), nextLesson);
  await page.getByText("Browser saving and privacy", { exact: true }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download learning history" }).click(),
  ]);
  assert.equal(download.suggestedFilename(), "lunglearn-learning-history.json");
  const history = JSON.parse(await readFile(await download.path(), "utf8"));
  assert.equal(history.version, 1);
  assert.deepEqual(
    history.lessons.map(({ course, slug, completed }) => ({
      course,
      slug,
      completed,
    })),
    [
      {
        course: "foundations",
        slug: "what-respiratory-therapy-studies",
        completed: true,
      },
    ],
  );
  assert.equal(Object.hasOwn(history, "anatomyCheckpoint"), false);
  await page
    .getByRole("button", { name: "Clear browser learning and stop saving" })
    .click();
  await next.waitFor({ state: "detached" });
  await page.reload();
  await page
    .getByText("Save your place on this device", { exact: true })
    .waitFor();
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
    null,
  );
  await page.close();

  const blocked = await open(390);
  await blocked.route("**/api/features", (route) =>
    route.fulfill({ json: { accounts: true } }),
  );
  await blocked.addInitScript((key) => {
    const put = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key)
        throw new DOMException("Storage blocked", "SecurityError");
      return put.call(this, name, value);
    };
  }, storageKey);
  await blocked.goto(new URL(lesson, origin).href);
  await blocked
    .getByRole("button", { name: "Mark complete in my account", exact: true })
    .waitFor();
  await blocked
    .getByRole("button", { name: "Save completion in this browser" })
    .click();
  await blocked
    .getByText(/Could not save.*Your lesson remains available/)
    .waitFor();
  await blocked
    .getByRole("heading", {
      name: "What respiratory therapy studies",
      level: 1,
    })
    .waitFor();
  assert.equal(
    await blocked.evaluate((key) => localStorage.getItem(key), storageKey),
    null,
  );
  await blocked.close();
}

async function checkGuestPracticeContinuation() {
  const page = await open(390);
  const learn = new URL("/learn", origin).href;
  const storageKey = "lunglearn.learning.v1";
  const textPractice = "/atlas?mode=practice&view=text#atlas-model-workspace";
  const region = page.getByRole("region", { name: "Anatomy practice" });
  const start = page.getByRole("link", { name: "Start anatomy practice" });
  const resume = page.getByRole("link", {
    name: "Resume saved anatomy practice",
  });
  const review = page.getByRole("link", {
    name: "Review saved anatomy practice",
  });
  let modelRequests = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/anatomy/adult-male-thoracic.glb")
      modelRequests++;
  });

  await page.goto(learn);
  assert.equal(await start.getAttribute("href"), textPractice);
  await page
    .getByText("Save your place on this device", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Save learning in this browser" })
    .click();
  await start.click();
  await region
    .getByRole("combobox", { name: "Focus", exact: true })
    .selectOption("breathing");
  await region
    .getByRole("button", { name: "Start 3-question practice" })
    .click();
  await region.getByText("Question 1 of 3", { exact: true }).waitFor();
  const firstPrompt = await region
    .getByRole("heading", { level: 2 })
    .textContent();
  assert.ok(firstPrompt);
  await page.waitForFunction((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return Boolean(saved.anatomyCheckpoint);
  }, storageKey);

  await page.goto(learn);
  await resume.waitFor();
  assert.equal(await resume.getAttribute("href"), textPractice);
  await resume.click();
  await region.getByRole("button", { name: "Resume saved session" }).click();
  await region.getByRole("heading", { level: 2, name: firstPrompt }).waitFor();
  for (const label of ["Next question", "Next question", "Finish and review"]) {
    await region.getByRole("radio").first().check();
    await region.getByRole("button", { name: "Check answer" }).click();
    await region.getByRole("button", { name: label }).click();
  }
  await page.waitForFunction((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return JSON.parse(saved.anatomyCheckpoint ?? "{}").phase === "summary";
  }, storageKey);

  await page.goto(learn);
  await review.waitFor();
  assert.equal(await review.getAttribute("href"), textPractice);
  await review.click();
  await region.getByRole("button", { name: "Review saved session" }).click();
  await region.getByRole("heading", { name: "Review your answers" }).waitFor();

  // Reject an unsupported checkpoint without rewriting the rest of its history.
  await page.goto(learn);
  await review.waitFor();
  const invalidHistory = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key));
    saved.anatomyCheckpoint = JSON.stringify({ schemaVersion: 999 });
    const invalid = JSON.stringify(saved);
    localStorage.setItem(key, invalid);
    window.dispatchEvent(new Event("lunglearn:learning-changed"));
    return invalid;
  }, storageKey);
  await start.waitFor();
  assert.equal(await start.getAttribute("href"), textPractice);
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
    invalidHistory,
  );
  assert.equal(modelRequests, 0);
  await page.close();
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
  await checkHomepageJourneys();
  await checkAirwayLessonJourney();
  await checkAtlasDirectoryJourney();
  await checkAcidBaseCalculator();
  await checkAbgReplay();
  await checkVentilationReset();
  await checkAtlasRecovery();
  await checkGuestLearning();
  await checkGuestPracticeContinuation();
  await checkSimulatorJourney();
  await checkBloodGasSimulator();
  assert.deepEqual(errors, []);
  console.log("13 browser smoke workflows passed");
} finally {
  await browser.close();
}

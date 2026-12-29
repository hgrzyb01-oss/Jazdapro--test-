import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium } from "playwright";

const root = new URL("../", import.meta.url);
const questions = JSON.parse(await readFile(new URL("questions.json", root), "utf8"));
assert.equal(questions.length, 320);
assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
const abc = questions.filter((q) => q.options.length === 3);
assert.equal(abc.length, 156);
for (const q of questions) {
  assert.equal(q.tier, "free");
  assert.ok(q.options[q.correct]);
  assert.equal(new Set(q.options).size, q.options.length);
}
const extreme = (fn) =>
  abc.filter((q) => q.options[q.correct].length === fn(...q.options.map((x) => x.length))).length;
assert.ok(extreme(Math.max) <= 60);
assert.ok(extreme(Math.min) <= 60);

const source = await readFile(new URL("app.js", root), "utf8");
const marker = "  theme();\n  examTick(false);\n  render();";
assert.ok(source.includes(marker));
const testSource = source.replace(
  marker,
  `  window.__test = {
    get: () => state, set: (s) => {state=s;}, defaults, generateExam, newExam,
    changeExamPhase, advanceExam, examTick, record, sanitize, dayKey, save, Q,
    localAccountKey, readLocalAccount, recovery, persistProfile, cloudProjection,
    async blockedCloudTest(uid) {
      account={uid,epoch:accountEpoch,busy:false,dirty:true,rev:0,payload:cloudProjection(state),
        remoteKnown:false,trial:{status:"checking"},user:{uid,emailVerified:true}};
      let writes=0;
      cloudClient={readProgress:async()=>null,writeProgress:async()=>{writes++;throw Error("unexpected write")}};
      await syncAccount(account);
      const status=account.status;
      account=null;cloudClient=null;
      return {writes,status};
    }
  };\n` + marker,
);
const mime = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".png": "image/png",
};
const allowed = new Set([
  "index.html",
  "app.js",
  "styles.css",
  "questions.json",
  "sw.js",
  "manifest.json",
  "firebase-config.js",
  "firebase-client.mjs",
  "icons/icon-192.png",
  "icons/icon-512.png",
]);
let instrument = true;
let failQuestions = false;
const server = createServer(async (req, res) => {
  const name = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  if (!allowed.has(name)) {
    res.writeHead(404).end();
    return;
  }
  if (name === "questions.json" && failQuestions) {
    res.writeHead(503).end();
    return;
  }
  try {
    const data =
      name === "firebase-config.js"
        ? "window.JAZDAPRO_FIREBASE_CONFIG=null;"
        : name === "app.js" && instrument
          ? testSource
          : await readFile(new URL(name, root));
    res.writeHead(200, { "Content-Type": mime[name.slice(name.lastIndexOf("."))] });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox"],
});
const K = "jazdapro-preview-b-v1";
const faults = [];
async function tab(options = {}) {
  const context = await browser.newContext({ serviceWorkers: "block", ...options });
  const page = await context.newPage();
  page.on("pageerror", (error) => faults.push(error.message));
  return { context, page };
}
try {
  const { context, page } = await tab();
  await page.goto(base);
  await page.waitForFunction(() => window.__test);
  const result = await page.evaluate(() => {
    const t = window.__test;
    for (let i = 0; i < 1000; i++) {
      const ids = t.generateExam(),
        exam = ids.map((id) => t.Q.find((q) => q.id === id));
      if (
        ids.length !== 32 ||
        new Set(ids).size !== 32 ||
        exam.filter((q) => q.type === "basic").length !== 20 ||
        exam.reduce((n, q) => n + q.points, 0) !== 74
      )
        throw Error("Invalid exam");
    }
    t.newExam();
    const s = t.get(),
      qid = s.exam.ids[0];
    s.premium.plan = { date: t.dayKey(), ids: [qid], done: [] };
    // Simulate an inactive/background tab and a fully expired exam.
    s.exam.deadline = Date.now() - 1_500_000;
    t.examTick(false);
    const empty = {
      attempts: Object.keys(s.records).length,
      days: Object.keys(s.days).length,
      plan: s.premium.plan.done.length,
      score: s.history[0].score,
      answers: s.history[0].answers.length,
      valid: s.history[0].answers.every((a) => a.answer === null),
    };
    t.newExam();
    for (let i = 0; i < 32; i++) {
      const e = s.exam;
      if (e.phase === "read") t.changeExamPhase();
      e.selected = t.Q.find((q) => q.id === e.ids[e.index]).correct;
      t.advanceExam();
    }
    const full = {
      score: s.history[0].score,
      attempts: Object.values(s.records).reduce((n, r) => n + r.attempts, 0),
      activity: s.days[t.dayKey()],
    };
    const h = s.history[0];
    const raw = {
      ...s,
      history: Array.from({ length: 80 }, (_, i) => ({
        ...h,
        id: "exam-" + i,
        started: i,
        finished: i + 1,
      })),
    };
    const clean = t.sanitize(raw);
    t.set(clean);
    t.newExam();
    for (let i = 0; i < 32; i++) {
      if (clean.exam.phase === "read") t.changeExamPhase();
      t.advanceExam();
    }
    return {
      empty,
      full,
      history: clean.history.length,
      oldest: clean.history.at(-1).id,
      bytes: t.cloudProjection(clean).length,
    };
  });
  assert.deepEqual(result.empty, {
    attempts: 0,
    days: 0,
    plan: 0,
    score: 0,
    answers: 32,
    valid: true,
  });
  assert.deepEqual(result.full, { score: 74, attempts: 32, activity: 32 });
  assert.equal(result.history, 50);
  assert.equal(result.oldest, "exam-31");
  assert.ok(result.bytes < 200000);
  console.log(
    "PASS: 1000 exam draws, blank answers excluded from progress/plan/activity, 74/74, 50 history cap, payload",
    result.bytes,
  );
  await context.close();

  for (const blocked of [false, true]) {
    const { context, page } = await tab();
    await context.addInitScript(
      ({ key, blocked }) => {
        localStorage.setItem(key, "{unreadable original");
        if (blocked) {
          const original = Storage.prototype.setItem;
          Storage.prototype.setItem = function (k, v) {
            if (k.includes("-recovery-"))
              throw new DOMException("Quota exceeded", "QuotaExceededError");
            return original.call(this, k, v);
          };
        }
      },
      { key: K, blocked },
    );
    await page.goto(base);
    await page.waitForFunction(() => window.__test);
    const result = await page.evaluate(
      async ({ key, blocked }) => {
        const t = window.__test;
        t.record(t.Q[0], t.Q[0].correct);
        const guest = {
          raw: localStorage.getItem(key),
          info: t.recovery.get(key),
          backup: t.recovery.get(key)?.backup
            ? localStorage.getItem(t.recovery.get(key).backup)
            : null,
        };
        const accountKey = t.localAccountKey("audit-test");
        localStorage.setItem(accountKey, '{"broken":true}');
        t.readLocalAccount("audit-test");
        t.persistProfile(accountKey, { state: t.defaults(), rev: 0, dirty: true });
        const account = {
          raw: localStorage.getItem(accountKey),
          info: t.recovery.get(accountKey),
          backup: t.recovery.get(accountKey)?.backup
            ? localStorage.getItem(t.recovery.get(accountKey).backup)
            : null,
        };
        const cloud = blocked ? await t.blockedCloudTest("audit-test") : null;
        return { guest, account, cloud };
      },
      { key: K, blocked },
    );
    if (blocked) {
      assert.equal(result.guest.raw, "{unreadable original");
      assert.equal(result.account.raw, '{"broken":true}');
      assert.equal(result.guest.info.blocked, true);
      assert.equal(result.account.info.blocked, true);
      assert.equal(result.cloud.writes, 0);
    } else {
      assert.equal(result.guest.backup, "{unreadable original");
      assert.equal(result.account.backup, '{"broken":true}');
      assert.equal(JSON.parse(result.guest.raw).records[questions[0].id].attempts, 1);
      const downloadPromise = page.waitForEvent("download");
      await page.getByRole("button", { name: "Pobierz oryginalny zapis" }).click();
      const download = await downloadPromise;
      assert.equal(await readFile(await download.path(), "utf8"), "{unreadable original");
    }
    console.log(
      "PASS: guest/account recovery, download and write protection; simulated quota blocked =",
      blocked,
    );
    await context.close();
  }

  instrument = false;
  const { context: mobileContext, page: mobilePage } = await tab({
    serviceWorkers: "allow",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await mobilePage.goto(base);
  await mobilePage.waitForSelector("#view .page");
  await mobilePage.waitForFunction(() => navigator.serviceWorker.controller);
  assert.equal(await mobilePage.locator("#view").isVisible(), true);
  const assets = await mobilePage.evaluate(async () => {
    const keys = await caches.keys();
    const cache = await caches.open(keys.find((k) => k.endsWith("dev.15")));
    return (await cache.keys()).map((x) => x.url);
  });
  for (const name of ["styles.css?v=15", "questions.json?v=15", "app.js?v=15"])
    assert.ok(
      assets.some((x) => x.endsWith(name)),
      name,
    );
  await mobileContext.setOffline(true);
  await mobilePage.reload();
  await mobilePage.waitForSelector("#view .page");
  await mobilePage.locator('[data-nav="learn"]').first().click();
  assert.ok(await mobilePage.locator("#view").innerText());
  console.log("PASS: mobile layout loads and offline navigation works with versioned assets.");
  await mobileContext.close();

  failQuestions = true;
  const failed = await tab();
  await failed.context.addInitScript((key) => localStorage.setItem(key, "original"), K);
  await failed.page.goto(base);
  await failed.page.getByRole("button", { name: "Spróbuj ponownie" }).waitFor();
  assert.equal(await failed.page.evaluate((key) => localStorage.getItem(key), K), "original");
  await failed.context.close();
  assert.deepEqual(faults, []);
  console.log("PASS: failure to load questions leaves existing storage untouched.");
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

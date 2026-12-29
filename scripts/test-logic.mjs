import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const base = new URL("../", import.meta.url);
const questions = JSON.parse(readFileSync(new URL("questions.json", base), "utf8"));
const source = readFileSync(new URL("app.js", base), "utf8");
const K = "jazdapro-preview-b-v1";
const abc = questions.filter((q) => q.options.length === 3);
assert.equal(questions.length, 320);
assert.equal(new Set(questions.map((q) => q.id)).size, 320);
assert.equal(abc.length, 156);
for (const q of questions) {
  assert.equal(q.tier, "free");
  assert.ok(q.options[q.correct]);
  assert.equal(new Set(q.options).size, q.options.length);
}
const metric = (fn) =>
  abc.filter((q) => q.options[q.correct].length === fn(...q.options.map((x) => x.length))).length;
assert.ok(metric(Math.max) <= 60);
assert.ok(metric(Math.min) <= 60);
const marker = "  theme();\n  examTick(false);\n  render();";
assert.ok(source.includes(marker));
const code = source.replace(
  marker,
  `  window.t={get:()=>state,set:s=>state=s,defaults,generateExam,newExam,changeExamPhase,advanceExam,examTick,record,sanitize,dayKey,save,Q,localAccountKey,readLocalAccount,recovery,persistProfile,cloudProjection,render,navigate,startLearning,learnAnswer,reviewIds,
    async blockedCloudTest(uid) {
      account={uid,epoch:accountEpoch,busy:false,dirty:true,rev:0,payload:cloudProjection(state),
        remoteKnown:false,trial:{status:"checking"},user:{uid,emailVerified:true}};
      let writes=0;
      cloudClient={readProgress:async()=>null,writeProgress:async()=>{writes++;throw Error("unexpected write")}};
      await syncAccount(account);
      account=null;cloudClient=null;return writes;
    }
  };\n` + marker,
);
async function boot({ initial = null, blocked = false, fail = false } = {}) {
  const storage = new Map(initial === null ? [] : [[K, initial]]);
  const els = new Map();
  function el(sel) {
    if (!els.has(sel))
      els.set(sel, {
        innerHTML: "",
        textContent: "",
        hidden: true,
        dataset: {},
        style: {},
        setAttribute() {},
        addEventListener() {},
        focus() {},
        append() {},
        click() {},
        remove() {},
      });
    return els.get(sel);
  }
  const document = {
    querySelector: el,
    getElementById: (id) => el("#" + id),
    createElement: () => el("created"),
    documentElement: { dataset: {} },
    body: { style: {}, appendChild() {} },
    addEventListener() {},
    activeElement: null,
  };
  const matchMedia = () => ({ matches: false, addEventListener() {} });
  const localStorage = {
    get length() {
      return storage.size;
    },
    key: (i) => [...storage.keys()][i] ?? null,
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => {
      if (blocked && k.includes("-recovery-")) throw Error("quota");
      storage.set(k, String(v));
    },
  };
  const ctx = vm.createContext({
    document,
    window: { scrollTo() {}, matchMedia, addEventListener() {}, isSecureContext: false },
    matchMedia,
    navigator: {},
    location: { protocol: "http:" },
    localStorage,
    fetch: async () => ({ ok: !fail, json: async () => questions }),
    setTimeout() {},
    clearTimeout() {},
    setInterval() {},
    clearInterval() {},
    console: { error() {}, warn() {} },
  });
  await vm.runInContext(code, ctx);
  return { t: ctx.window.t, storage, el };
}
{
  const { t, storage, el } = await boot();
  assert.ok(t);
  assert.match(el("#view").innerHTML, /JazdaPRO|Premium/);
  for (let i = 0; i < 1000; i++) {
    const ids = t.generateExam(),
      exam = ids.map((id) => questions.find((q) => q.id === id));
    assert.equal(ids.length, 32);
    assert.equal(new Set(ids).size, 32);
    assert.equal(exam.filter((q) => q.type === "basic").length, 20);
    assert.equal(
      exam.reduce((n, q) => n + q.points, 0),
      74,
    );
  }
  t.newExam();
  const s = t.get(),
    qid = s.exam.ids[0];
  s.premium.plan = { date: t.dayKey(), ids: [qid], done: [] };
  s.exam.deadline = Date.now() - 1_500_000;
  t.examTick(false);
  assert.equal(Object.keys(s.records).length, 0);
  assert.equal(Object.keys(s.days).length, 0);
  assert.equal(s.premium.plan.done.length, 0);
  assert.equal(s.history[0].score, 0);
  assert.equal(s.history[0].answers.length, 32);
  assert.ok(s.history[0].answers.every((a) => a.answer === null));
  t.newExam();
  for (let i = 0; i < 32; i++) {
    const e = s.exam;
    if (e.phase === "read") t.changeExamPhase();
    e.selected = questions.find((q) => q.id === e.ids[e.index]).correct;
    t.advanceExam();
  }
  assert.equal(s.history[0].score, 74);
  assert.equal(
    Object.values(s.records).reduce((n, r) => n + r.attempts, 0),
    32,
  );
  assert.equal(s.days[t.dayKey()], 32);
  const h = s.history[0],
    raw = {
      ...s,
      history: Array.from({ length: 80 }, (_, i) => ({
        ...h,
        id: "exam-" + i,
        started: i,
        finished: i + 1,
      })),
    };
  const clean = t.sanitize(raw);
  assert.equal(clean.history.length, 50);
  assert.equal(clean.history.at(-1).id, "exam-30");
  t.set(clean);
  t.newExam();
  for (let i = 0; i < 32; i++) {
    if (clean.exam.phase === "read") t.changeExamPhase();
    t.advanceExam();
  }
  assert.equal(clean.history.length, 50);
  assert.equal(clean.history.at(-1).id, "exam-31");
  assert.ok(t.cloudProjection(clean).length < 200000);
  assert.equal(JSON.parse(storage.get(K)).history.length, 50);
  t.navigate("signs");
  assert.match(el("#view").innerHTML, /Katalog/);
  t.startLearning("all");
  assert.match(el("#view").innerHTML, /Pytanie|z 320/);
  console.log(
    "PASS: 1000 exam draws, blank exam, 74/74, activity/plan, history 50, payload",
    t.cloudProjection(clean).length,
    "chars, signs and learning rendered (simulated DOM).",
  );
}
for (const blocked of [false, true]) {
  const { t, storage } = await boot({ initial: "{broken", blocked });
  assert.ok(t);
  t.record(questions[0], questions[0].correct);
  const info = t.recovery.get(K);
  assert.equal(info.blocked, blocked);
  if (blocked) assert.equal(storage.get(K), "{broken");
  else {
    assert.equal(storage.get(info.backup), "{broken");
    assert.equal(JSON.parse(storage.get(K)).records[questions[0].id].attempts, 1);
  }
  const key = t.localAccountKey("audit-test");
  storage.set(key, '{"broken":true}');
  assert.equal(t.readLocalAccount("audit-test"), null);
  t.persistProfile(key, { state: t.defaults(), rev: 0, dirty: true });
  if (blocked) {
    assert.equal(storage.get(key), '{"broken":true}');
    assert.equal(await t.blockedCloudTest("audit-test"), 0);
  } else assert.equal(storage.get(t.recovery.get(key).backup), '{"broken":true}');
  console.log("PASS: isolated guest/account backup; simulated quota blocked =", blocked);
}
{
  const { storage, t } = await boot({ initial: "old", fail: true });
  assert.equal(t, undefined);
  assert.equal(storage.get(K), "old");
  console.log("PASS: failed dataset fetch preserves storage.");
}

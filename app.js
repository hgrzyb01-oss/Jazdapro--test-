"use strict";
async function startJazdaPRO() {
  const response = await fetch("./questions.json?v=15");
  if (!response.ok) throw Error("Nie udało się pobrać bazy pytań");
  const questions = await response.json();
  if (
    !Array.isArray(questions) ||
    !questions.length ||
    new Set(questions.map((q) => q.id)).size !== questions.length ||
    questions.some(
      (q) =>
        !q.id ||
        !Array.isArray(q.options) ||
        !Number.isInteger(q.correct) ||
        q.correct < 0 ||
        q.correct >= q.options.length,
    )
  )
    throw Error("Nieprawidłowa baza pytań");

  const $ = (s) => document.querySelector(s),
    view = $("#view");
  const I = {
    road: '<path d="M5 22 9 2h6l4 20M12 3v4m0 4v3m0 4v4"/>',
    home: '<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3z"/>',
    book: '<path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2zM12 6v15"/>',
    exam: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 10h6m-6 4h6m-6 4h4"/>',
    sign: '<path d="m12 2 10 18H2zM12 9v4m0 3h.01"/>',
    chart: '<path d="M3 3v18h18M7 17v-6m5 6V7m5 10V4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="m9 2-.7 3.2-2 .9-2.9-1.6L1 8.6l2.8 1.8v3.2L1 15.4l2.4 4.1 2.9-1.6 2 .9L9 22h6l.7-3.2 2-.9 2.9 1.6 2.4-4.1-2.8-1.8v-3.2L23 8.6l-2.4-4.1-2.9 1.6-2-.9L15 2z"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    target:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    flame: '<path d="M12 2c1 5 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5 4-7 0 3 2 4 2 4 2-2 2-5 0-8z"/>',
    repeat: '<path d="M4 9a8 8 0 0 1 14-4l2 3M20 4v4h-4M20 15a8 8 0 0 1-14 4l-2-3m0 4v-4h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    trophy:
      '<path d="M7 3h10v7a5 5 0 0 1-10 0V3zM7 5H3v3a5 5 0 0 0 4 5m10-8h4v3a5 5 0 0 1-4 5m-5 2v5m-5 1h10"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    shield: '<path d="m12 2 9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6zM8 12l3 3 5-6"/>',
    cross: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
    car: '<path d="M4 17v-5l2-6h12l2 6v5H4zm0 0v3m16-3v3M4 12h16M7 15h1m8 0h1"/>',
    speed: '<path d="M3 18a9 9 0 1 1 18 0H3zm9-4 4-5"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/>',
  };
  const icon = (name, size = 24) =>
    '<svg class="icon" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (I[name] || I.info) +
    "</svg>";
  $("#brandIcon").innerHTML = icon("road");
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const percent = (n, d) => (d ? Math.round((n / d) * 100) : 0);
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const Q = questions;
  const byId = Object.fromEntries(Q.map((q) => [q.id, q]));
  const cats = [...new Set(Q.map((q) => q.category))];
  const catIcons = ["road", "sign", "speed", "cross", "car", "shield"];
  const navs = [
    ["start", "Start", "home"],
    ["learn", "Nauka", "book"],
    ["exam", "Egzamin", "exam"],
    ["signs", "Znaki", "sign"],
    ["stats", "Statystyki", "chart"],
  ];
  const quotas = { basic: { 3: 10, 2: 6, 1: 4 }, special: { 3: 6, 2: 4, 1: 2 } };
  const K = "jazdapro-preview-b-v1";
  // Publiczny prototyp Premium. To NIE jest kontrola uprawnień, trial ani płatność.
  const SCENE_IDS = Object.freeze(
    Array.from({ length: 13 }, (_, i) => "X" + String(i + 1).padStart(2, "0")),
  );
  let SCENES = [],
    sceneById = Object.create(null),
    sceneLoadStatus = "idle",
    sceneLoadEpoch = 0;
  function clearPremiumScenes() {
    SCENES = [];
    sceneById = Object.create(null);
    sceneSession = null;
    sceneLoadStatus = "idle";
    sceneLoadEpoch++;
  }
  function validateScenePack(raw) {
    if (typeof raw !== "string" || raw.length > 100000)
      throw Error("Nieprawidłowy pakiet skrzyżowań");
    const pack = JSON.parse(raw);
    if (
      pack?.version !== 1 ||
      !Array.isArray(pack.scenes) ||
      pack.scenes.length !== SCENE_IDS.length
    )
      throw Error("Nieprawidłowa wersja pakietu");
    const seen = new Set(),
      side = ["N", "S", "E", "W"],
      text = (v, max) => typeof v === "string" && v.trim() && v.length <= max;
    const result = pack.scenes.map((x) => {
      if (
        !x ||
        !SCENE_IDS.includes(x.id) ||
        seen.has(x.id) ||
        !["order", "first"].includes(x.kind) ||
        !text(x.title, 120) ||
        !text(x.intro, 2000) ||
        !text(x.explanation, 2200) ||
        !text(x.source, 200) ||
        !Array.isArray(x.cars) ||
        x.cars.length < 2 ||
        x.cars.length > 3 ||
        !Array.isArray(x.answer)
      )
        throw Error("Nieprawidłowy scenariusz");
      seen.add(x.id);
      const round = x.layout === "roundabout",
        ids = new Set(),
        newCars = x.cars.map((v) => {
          if (
            !Array.isArray(v) ||
            v.length < 3 ||
            v.length > 4 ||
            !["A", "B", "C"].includes(v[0]) ||
            ids.has(v[0]) ||
            !(round
              ? (v[1] === "S" && v[2] === "enter") || (v[1] === "R" && v[2] === "circulate")
              : side.includes(v[1]) && ["straight", "left", "right"].includes(v[2])) ||
            (v.length === 4 && v[3] !== "tram")
          )
            throw Error("Nieprawidłowy pojazd");
          ids.add(v[0]);
          return [...v];
        });
      if (
        x.answer.length !== (x.kind === "first" ? 1 : ids.size) ||
        new Set(x.answer).size !== x.answer.length ||
        !x.answer.every((id) => ids.has(id))
      )
        throw Error("Nieprawidłowa odpowiedź");
      const out = {
        id: x.id,
        title: x.title,
        kind: x.kind,
        intro: x.intro,
        cars: newCars,
        answer: [...x.answer],
        explanation: x.explanation,
        source: x.source,
      };
      if (round) {
        out.layout = "roundabout";
        out.roundYield = x.roundYield === true;
      }
      for (const [key, allowed] of [
        ["signs", ["A-7", "B-20", "D-1"]],
        ["lights", ["red", "green"]],
      ])
        if (x[key] !== undefined) {
          if (
            !Array.isArray(x[key]) ||
            x[key].length > 4 ||
            x[key].some(
              (v) =>
                !Array.isArray(v) ||
                v.length !== 2 ||
                !side.includes(v[0]) ||
                !allowed.includes(v[1]),
            )
          )
            throw Error("Nieprawidłowy znak lub sygnał");
          out[key] = x[key].map((v) => [...v]);
        }
      if (x.priority !== undefined) {
        if (
          !Array.isArray(x.priority) ||
          x.priority.length !== 2 ||
          new Set(x.priority).size !== 2 ||
          !x.priority.every((v) => side.includes(v))
        )
          throw Error("Nieprawidłowy przebieg drogi");
        out.priority = [...x.priority];
      }
      if (x.rails === true) out.rails = true;
      if (x.stop === "E") out.stop = "E";
      return out;
    });
    return result.sort((a, b) => a.id.localeCompare(b.id));
  }
  function setPremiumScenes(payload) {
    const pack = validateScenePack(payload);
    SCENES = pack;
    sceneById = Object.fromEntries(pack.map((x) => [x.id, x]));
    sceneLoadStatus = "ready";
  }
  async function loadPremiumScenes() {
    const a = account;
    if (!premiumHasAccess() || !a || sceneLoadStatus === "loading" || sceneLoadStatus === "ready")
      return;
    const epoch = ++sceneLoadEpoch;
    sceneLoadStatus = "loading";
    if (active === "premium") render();
    try {
      const payload = await cloudClient.readPremiumScenes(a.uid);
      if (!accountCurrent(a) || epoch !== sceneLoadEpoch || !premiumHasAccess()) return;
      if (payload === null) {
        sceneLoadStatus = "missing";
        return;
      }
      setPremiumScenes(payload);
    } catch (e) {
      if (accountCurrent(a) && epoch === sceneLoadEpoch) {
        sceneLoadStatus = "error";
        if (e?.code === "permission-denied") {
          a.premiumUntil = 0;
          refreshTrial(a);
        }
      }
    } finally {
      if (accountCurrent(a) && epoch === sceneLoadEpoch && active === "premium") render();
    }
  }
  const premiumDefaults = () => ({ goal: 10, targetDate: "", plan: null, scenes: {} });
  let premiumTab = "plan",
    sceneSession = null;
  function validCalendarDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split("-").map(Number),
      date = new Date(y, m - 1, d);
    return dayKey(date) === s;
  }
  function sanitizePremium(raw) {
    const p = premiumDefaults();
    if (!raw || typeof raw !== "object") return p;
    p.goal = [10, 20, 30].includes(raw.goal) ? raw.goal : 10;
    p.targetDate = validCalendarDate(raw.targetDate) ? raw.targetDate : "";
    const plan = raw.plan;
    if (plan && plan.date === dayKey() && Array.isArray(plan.ids) && Array.isArray(plan.done)) {
      const ids = [
        ...new Set(plan.ids.filter((id) => typeof id === "string" && Object.hasOwn(byId, id))),
      ].slice(0, 30);
      const done = [...new Set(plan.done.filter((id) => ids.includes(id)))];
      if (ids.length === Math.max(p.goal, done.length)) p.plan = { date: plan.date, ids, done };
    }
    if (raw.scenes && typeof raw.scenes === "object")
      for (const id of SCENE_IDS) {
        const r = raw.scenes[id];
        if (!r || typeof r !== "object") continue;
        let attempts = int(r.attempts),
          correct = int(r.correct, attempts);
        if (attempts) p.scenes[id] = { attempts, correct, lastCorrect: r.lastCorrect === true };
      }
    return p;
  }
  function categoryAnalysis() {
    return cats
      .map((category) => {
        const questions = Q.filter((q) => q.category === category),
          records = questions.map((q) => state.records[q.id]).filter(Boolean);
        const attempts = records.reduce((a, r) => a + r.attempts, 0),
          correct = records.reduce((a, r) => a + r.correct, 0);
        const seen = records.length,
          mastered = records.filter((r) => r.lastCorrect && !r.review).length,
          errors = records.filter((r) => r.review).length,
          total = questions.length;
        // Wygładzona ocena priorytetu: uwzględnia brak danych, błędy i pokrycie działu, nie przewiduje wyniku WORD.
        const risk =
          0.45 * (1 - (correct + 2) / (attempts + 4)) +
          0.35 * (1 - mastered / total) +
          (0.2 * errors) / total;
        return {
          category,
          total,
          seen,
          mastered,
          errors,
          attempts,
          correct,
          accuracy: attempts ? percent(correct, attempts) : null,
          risk,
        };
      })
      .sort((a, b) => b.risk - a.risk || cats.indexOf(a.category) - cats.indexOf(b.category));
  }
  function makePlan(goal, preserve = []) {
    const priorities = categoryAnalysis(),
      risk = Object.fromEntries(priorities.map((a) => [a.category, a.risk]));
    const done = [...new Set(preserve.filter((id) => Object.hasOwn(byId, id)))].slice(0, 30),
      ids = [...done],
      limit = Math.max(goal, done.length),
      have = new Set(ids);
    const add = (q) => {
      if (ids.length < limit && !have.has(q.id)) {
        ids.push(q.id);
        have.add(q.id);
      }
    };
    const reviewed = Q.filter((q) => state.records[q.id]?.review && !have.has(q.id)).sort(
      (a, b) =>
        b.points - a.points ||
        state.records[a.id].consecutive - state.records[b.id].consecutive ||
        risk[b.category] - risk[a.category] ||
        a.id.localeCompare(b.id),
    );
    // Najpierw aktywne błędy, reszta z działów wymagających uwagi.
    reviewed.forEach(add);
    while (ids.length < limit) {
      const pool = Q.filter((q) => !have.has(q.id));
      if (!pool.length) break;
      const counts = Object.fromEntries(
        cats.map((c) => [c, ids.filter((id) => byId[id].category === c).length]),
      );
      const weight = (q) => {
        const r = state.records[q.id];
        return (
          (r ? (!r.lastCorrect ? 2 : 0) : 3) +
          risk[q.category] * 4 +
          q.points * 0.2 -
          counts[q.category] * 0.6
        );
      };
      pool.sort((a, b) => weight(b) - weight(a) || a.id.localeCompare(b.id));
      add(pool[0]);
    }
    return { date: dayKey(), ids, done };
  }
  function ensurePlan() {
    const p = state.premium;
    if (!p.plan || p.plan.date !== dayKey()) {
      p.plan = makePlan(p.goal);
      save();
    }
    return p.plan;
  }
  function notePlanAnswer(id) {
    const p = state.premium.plan;
    if (p && p.date === dayKey() && p.ids.includes(id) && !p.done.includes(id)) p.done.push(id);
  }
  function savePlanSettings(goal, target) {
    if (![10, 20, 30].includes(goal) || !(target === "" || validCalendarDate(target))) return false;
    const p = state.premium,
      old = ensurePlan();
    if (goal !== p.goal) {
      p.goal = goal;
      p.plan = makePlan(goal, old.done);
    }
    p.targetDate = target;
    save();
    return true;
  }
  function daysToTarget(date) {
    if (!validCalendarDate(date)) return null;
    const t = Date.parse(date + "T00:00:00Z"),
      now = Date.parse(dayKey() + "T00:00:00Z");
    return Math.round((t - now) / 86400000);
  }
  function startPlanLearning() {
    if (!premiumHasAccess()) {
      openPremium("plan");
      return;
    }
    const plan = ensurePlan(),
      ids = plan.ids.filter((id) => !plan.done.includes(id));
    if (!ids.length) {
      openPremium("plan");
      return;
    }
    learnSession = {
      mode: "premium-plan",
      title: "Twój plan na dziś",
      ids,
      index: 0,
      answer: null,
      corr: 0,
      done: false,
    };
    active = "learn";
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function openPremium(tab) {
    if (!["plan", "scenes", "analytics"].includes(tab)) return;
    if (active === "exam" && state.exam) toast("Egzamin trwa dalej — czas nie jest zatrzymywany.");
    learnSession = null;
    flash = null;
    resultId = null;
    active = "premium";
    premiumTab = tab;
    sceneSession = null;
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
    if (account && !premiumHasAccess() && !account.trialBusy) refreshTrial();
    if (tab === "scenes" && premiumHasAccess()) loadPremiumScenes();
  }
  function premiumEntry() {
    const on = premiumHasAccess(),
      used = account?.trial?.status === "inactive";
    return (
      '<section class="premium-banner card"><div class="column"><div class="row"><span class="pill">' +
      (on ? "PREMIUM AKTYWNE" : used ? "FREE" : "7 DNI GRATIS") +
      "</span></div><h2>Twój plan, skrzyżowania i analiza</h2><p>" +
      (on
        ? "Wykorzystaj swój dostęp Premium."
        : used
          ? "Okres próbny zakończony. Możesz nadal korzystać z darmowej nauki."
          : "Dodatkowe narzędzia nauki, bez karty i automatycznych opłat.") +
      "</p></div>" +
      btn(on ? "Otwórz Premium" : "Poznaj Premium", "premium-open:plan", "primary", "target") +
      "</section>"
    );
  }
  function premiumHeader() {
    return (
      btn("Wróć do Startu", "premium-back", "ghost", "back") +
      '<div class="heading"><div><h1>JazdaPRO Premium</h1><p>Dostęp próbny · potwierdzony przez serwer.</p></div><span class="pill good">AKTYWNE</span></div><div class="premium-nav" aria-label="Moduły Premium">' +
      [
        ["plan", "Plan nauki", "calendar"],
        ["scenes", "Skrzyżowania", "road"],
        ["analytics", "Analiza", "chart"],
      ]
        .map(([id, label, ic]) =>
          btn(
            label,
            "premium-open:" + id,
            premiumTab === id ? "outline active" : "outline",
            ic,
            'aria-pressed="' + (premiumTab === id) + '"',
          ),
        )
        .join("") +
      "</div>"
    );
  }
  function planView() {
    const p = state.premium,
      plan = ensurePlan(),
      analysis = categoryAnalysis(),
      done = plan.done.length,
      total = plan.ids.length,
      weak = analysis[0],
      hasAnswers = analysis.some((a) => a.attempts),
      days = daysToTarget(p.targetDate),
      unmastered = Q.length - metrics().mastered;
    let suggestion =
      days === null
        ? "Dodaj termin egzaminu, aby zobaczyć orientacyjne tempo nauki."
        : days < 0
          ? "Termin już minął. Wybierz nową datę, jeżeli planujesz kolejną próbę."
          : days === 0
            ? "Dziś jest dzień egzaminu. Powtórz błędy i zarezerwuj czas na odpoczynek."
            : "Do egzaminu: " +
              days +
              " dni. Orientacyjnie " +
              Math.ceil(unmastered / Math.max(days, 1)) +
              " nieopanowanych pytań dziennie (bez dodatkowych powtórek).";
    const review = plan.ids.filter(
      (id) => state.records[id]?.review && !plan.done.includes(id),
    ).length;
    const rows = analysis
      .slice(0, 3)
      .map(
        (a) =>
          '<div class="premium-stat"><div class="row spread"><strong>' +
          esc(a.category) +
          '</strong><span class="pill ' +
          (a.errors ? "warn" : "") +
          '">' +
          (a.errors ? a.errors + " do powtórki" : a.seen + "/" + a.total + " przerobionych") +
          "</span></div>" +
          progress(percent(a.mastered, a.total)) +
          '<span class="small">' +
          a.mastered +
          " opanowanych · " +
          (a.accuracy === null ? "brak odpowiedzi" : a.accuracy + "% poprawnych odpowiedzi") +
          "</span></div>",
      )
      .join("");
    return (
      '<section class="card column"><div class="row spread"><div><h2>Plan na dziś</h2><p class="small">Pytania dobrane z Twoich wyników</p></div><span class="pill ' +
      (done === total ? "good" : "accent") +
      '">' +
      done +
      " / " +
      total +
      "</span></div>" +
      progress(percent(done, total)) +
      "<strong>" +
      (done === total ? "Dzisiejszy plan wykonany!" : total - done + " pytań do końca") +
      '</strong><p class="small">' +
      (review ? review + " aktywnych błędów w pozostałej części planu. " : "") +
      (hasAnswers
        ? "Priorytet: " + esc(weak.category) + "."
        : "Zaczynamy od przekrojowej nauki 6 działów.") +
      "</p>" +
      btn(
        done === total ? "Plan ukończony" : "Rozpocznij / kontynuuj plan",
        "premium-plan-start",
        "primary",
        "arrow",
        done === total ? "disabled" : "",
      ) +
      '<p class="small">Każde pytanie zalicza postęp planu raz dziennie, również gdy odpowiesz na nie poza planem. Błędy nadal trafiają do powtórek.</p></section>' +
      '<div class="premium-panel two"><section class="card column"><h2>Ustaw swój cel</h2><div class="premium-form"><label>Pytań dziennie<select id="premiumGoal" class="premium-input">' +
      [10, 20, 30]
        .map(
          (n) =>
            '<option value="' +
            n +
            '" ' +
            (n === p.goal ? "selected" : "") +
            ">" +
            n +
            " pytań</option>",
        )
        .join("") +
      '</select></label><label>Termin egzaminu (opcjonalnie)<input type="date" id="premiumTarget" class="premium-input" value="' +
      esc(p.targetDate) +
      '"></label>' +
      btn("Zapisz", "premium-plan-save", "outline", "check") +
      '</div><p class="small">' +
      esc(suggestion) +
      '</p><p class="premium-disclaimer">Rekomendacja regułowa na podstawie zapisanych odpowiedzi, nie prognoza zdania egzaminu. Zmiana celu zachowuje pytania ukończone dzisiaj.</p></section><section class="card column"><h2>' +
      (hasAnswers ? "Działy do wzmocnienia" : "Gdzie warto zacząć") +
      "</h2>" +
      rows +
      "</section></div>" +
      '<section class="card column"><h2>Lista dzisiejszych pytań</h2><div class="premium-plan-list">' +
      plan.ids
        .map((id) => {
          const q = byId[id],
            completed = plan.done.includes(id);
          return (
            '<div class="premium-plan-item ' +
            (completed ? "done" : "") +
            '">' +
            icon(completed ? "check" : "book", 18) +
            "<span>" +
            esc(q.question) +
            '</span><span class="small">' +
            (completed ? "Gotowe" : state.records[id]?.review ? "Błąd" : q.points + " pkt") +
            "</span></div>"
          );
        })
        .join("") +
      "</div></section>"
    );
  }
  const sceneSides = { S: "od dołu", N: "od góry", E: "z prawej", W: "z lewej", R: "na rondzie" };
  const sceneDirections = {
    straight: "prosto",
    left: "w lewo",
    right: "w prawo",
    enter: "wjeżdża na rondo",
    circulate: "kontynuuje jazdę po rondzie",
  };
  const scenePos = { S: [202, 236, 0], N: [158, 44, 180], W: [45, 160, 90], E: [315, 120, -90] };
  const scenePath = {
    S: {
      straight: "M202 205V12",
      left: "M202 205V162Q202 120 160 120H8",
      right: "M202 205V185Q202 160 230 160H350",
    },
    N: {
      straight: "M158 75V268",
      left: "M158 75V118Q158 160 202 160H350",
      right: "M158 75V92Q158 120 130 120H8",
    },
    W: {
      straight: "M78 160H350",
      left: "M78 160H158Q202 160 202 116V12",
      right: "M78 160H132Q158 160 158 186V268",
    },
    E: {
      straight: "M282 120H8",
      left: "M282 120H202Q158 120 158 162V268",
      right: "M282 120H228Q202 120 202 94V12",
    },
  };
  const sceneColor = { A: "#94ccff", B: "#ffe09c", C: "#e5b3fc" };
  function sceneVehicleLabel(v) {
    const [id, side, dir, type] = v;
    return (
      (type === "tram" ? "Tramwaj " : "Pojazd ") +
      id +
      " · " +
      sceneSides[side] +
      ", " +
      sceneDirections[dir]
    );
  }
  function sceneSign(code) {
    if (code === "A-7")
      return '<path d="M-13 -10H13L0 14Z" fill="#ffe329" stroke="#d8272b" stroke-width="3"/>';
    if (code === "D-1")
      return '<path d="M0 -14 14 0 0 14 -14 0Z" fill="#ffdf36" stroke="white" stroke-width="3"/>';
    return '<path d="M-7 -13H7L13 -7V7L7 13H-7L-13 7V-7Z" fill="#cc2529" stroke="#fff" stroke-width="2"/><text y="3" text-anchor="middle" fill="#fff" font-size="7" font-weight="800">STOP</text>';
  }
  function priorityInset(s) {
    if (!s.priority) return "";
    const p = { N: "M0 0V-18", S: "M0 0V18", E: "M0 0H18", W: "M0 0H-18" };
    return (
      '<g transform="translate(308 39)"><rect x="-32" y="-32" width="64" height="64" rx="4" fill="white" stroke="#1b2c38" stroke-width="1.5"/><path d="M0 -18V18M-18 0H18" stroke="#1b2c38" stroke-width="2.5"/><path d="' +
      s.priority.map((x) => p[x]).join(" ") +
      '" stroke="#1b2c38" stroke-width="7" stroke-linecap="square" fill="none"/></g>'
    );
  }
  function roundSceneGraphic(s) {
    const arrow = (id, d) =>
      '<path d="' +
      d +
      '" stroke="#132b3a" stroke-width="8" fill="none"/><path d="' +
      d +
      '" stroke="' +
      sceneColor[id] +
      '" stroke-width="4" stroke-dasharray="14 5" fill="none" marker-end="url(#roundarrow' +
      id +
      ')"/>';
    const car = (id, x, y, rotate) =>
      '<g transform="translate(' +
      x +
      " " +
      y +
      ')"><g transform="rotate(' +
      rotate +
      ')"><rect x="-13" y="-22" width="26" height="44" rx="6" fill="' +
      sceneColor[id] +
      '" stroke="#172c3c" stroke-width="2"/><path d="M-9 -16H9V-10H-9Z" fill="#365465"/></g><circle r="10" fill="white" stroke="#172c3c"/><text y="4" text-anchor="middle" fill="#172c3c" font-size="12" font-weight="900">' +
      id +
      "</text></g>";
    return (
      '<svg viewBox="0 0 360 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(s.cars.map(sceneVehicleLabel).join("; ")) +
      '"><defs>' +
      ["A", "B"]
        .map(
          (id) =>
            '<marker id="roundarrow' +
            id +
            '" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0L6 3L0 6Z" fill="' +
            sceneColor[id] +
            '"/></marker>',
        )
        .join("") +
      '</defs><rect width="360" height="280" rx="10" fill="#bfd6be"/><path d="M146 0H214V280H146ZM0 96H360V164H0Z" fill="#536575"/><circle cx="180" cy="130" r="77" fill="none" stroke="#536575" stroke-width="48"/><circle cx="180" cy="130" r="51" fill="#bfd6be" stroke="#f4e9cf" stroke-width="2"/><path d="M180 0V29M0 130H80M280 130H360M180 231V280" stroke="#f4e9cf" stroke-width="2" stroke-dasharray="10 8"/>' +
      arrow("A", "M198 236Q198 208 216 199Q244 184 254 163") +
      arrow("B", "M127 188Q171 228 219 197Q245 184 254 163") +
      car("A", 198, 253, 0) +
      car("B", 113, 168, 140) +
      '<g transform="translate(245 245)"><circle r="13" fill="#1357a4" stroke="white" stroke-width="2"/><path d="M10 0A10 10 0 0 0 0 -10M-5 -8A10 10 0 0 0 -8 6M-3 10A10 10 0 0 0 10 3" fill="none" stroke="white" stroke-width="2"/><path d="M-4 -11L2 -7 2 -13ZM-10 8L-11 2 -5 5ZM11 0L7 6 13 6Z" fill="white"/></g>' +
      (s.roundYield ? '<g transform="translate(245 215)">' + sceneSign("A-7") + "</g>" : "") +
      "</svg>"
    );
  }
  function sceneGraphic(s) {
    if (s.layout === "roundabout") return roundSceneGraphic(s);
    const signPos = { S: [238, 207], N: [122, 73], W: [105, 196], E: [255, 84] };
    const defs = s.cars
      .map(
        (v) =>
          '<marker id="arrow' +
          v[0] +
          '" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0L6 3L0 6Z" fill="' +
          sceneColor[v[0]] +
          '"/></marker>',
      )
      .join("");
    const vehicles = s.cars
      .map((v) => {
        const [id, side, dir, type] = v,
          [x, y, r] = scenePos[side],
          tram = type === "tram";
        return (
          '<path d="' +
          scenePath[side][dir] +
          '" fill="none" stroke="#1b2c38" stroke-width="8" opacity=".8"/><path d="' +
          scenePath[side][dir] +
          '" fill="none" stroke="' +
          sceneColor[id] +
          '" stroke-width="4" stroke-dasharray="14 5" marker-end="url(#arrow' +
          id +
          ')"/><g transform="translate(' +
          x +
          " " +
          y +
          ')"><g transform="rotate(' +
          r +
          ')"><rect x="-15" y="' +
          (tram ? -30 : -24) +
          '" width="30" height="' +
          (tram ? 60 : 48) +
          '" rx="6" stroke="#172c3c" stroke-width="2" fill="' +
          sceneColor[id] +
          '"/><path d="M-10 -19H10V-13H-10Z" fill="#365465"/><path d="M-10 15H10" stroke="#365465" stroke-width="4"/></g><circle r="12" fill="#fff" stroke="#172c3c" stroke-width="1"/><text y="5" text-anchor="middle" font-family="system-ui,sans-serif" fill="#172c3c" font-weight="900" font-size="14">' +
          id +
          "</text></g>"
        );
      })
      .join("");
    const signs = (s.signs || [])
      .map(([side, code]) => {
        const [x, y] = signPos[side];
        return '<g transform="translate(' + x + " " + y + ')">' + sceneSign(code) + "</g>";
      })
      .join("");
    const lights = (s.lights || [])
      .map(([side, color]) => {
        const [x, y] = signPos[side];
        return (
          '<g transform="translate(' +
          x +
          " " +
          y +
          ')"><rect x="-10" y="-25" width="20" height="50" rx="5" fill="#172b39"/><circle cy="-16" r="6" fill="' +
          (color === "red" ? "#ff4f50" : "#593a37") +
          '"/><circle cy="0" r="6" fill="#6f5c2f"/><circle cy="16" r="6" fill="' +
          (color === "green" ? "#5af194" : "#2d5746") +
          '"/></g>'
        );
      })
      .join("");
    const rails = s.rails
      ? '<path d="M0 152H360M0 168H360" stroke="#d5dde2" stroke-width="2.5"/><path d="M0 160H360" stroke="#27343f" stroke-width="16" stroke-dasharray="2 13" opacity=".3"/>'
      : "";
    const stop = s.stop === "E" ? '<path d="M244 98V140" stroke="white" stroke-width="4"/>' : "";
    return (
      '<svg viewBox="0 0 360 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(s.cars.map(sceneVehicleLabel).join("; ")) +
      '"><defs>' +
      defs +
      '</defs><rect width="360" height="280" rx="10" fill="#bfd6be"/><path d="M136 0H224V280H136ZM0 96H360V184H0Z" fill="#536575"/><path d="M180 0V96m0 88v96M0 140H136m88 0h136" stroke="#f4e9cf" stroke-width="2" stroke-dasharray="10 8"/>' +
      rails +
      stop +
      vehicles +
      signs +
      lights +
      priorityInset(s) +
      "</svg>"
    );
  }
  function sceneStats() {
    const records = Object.values(state.premium.scenes);
    return {
      attempts: records.reduce((n, r) => n + r.attempts, 0),
      correct: records.reduce((n, r) => n + r.correct, 0),
      mastered: records.filter((r) => r.lastCorrect).length,
    };
  }
  function beginScene(id) {
    if (!premiumHasAccess() || !Object.hasOwn(sceneById, id)) return;
    sceneSession = { id, selected: [], checked: false, ok: false };
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function selectSceneVehicle(id) {
    if (!premiumHasAccess()) return;
    const session = sceneSession;
    if (!session || session.checked) return;
    const s = sceneById[session.id];
    if (!s.cars.some((v) => v[0] === id)) return;
    if (s.kind === "first") {
      session.selected = session.selected[0] === id ? [] : [id];
    } else if (session.selected.includes(id)) {
      session.selected = session.selected.filter((v) => v !== id);
    } else if (session.selected.length < s.answer.length) session.selected.push(id);
    render();
  }
  function checkScene() {
    if (!premiumHasAccess()) return false;
    const session = sceneSession;
    if (!session || session.checked) return false;
    const s = sceneById[session.id];
    if (session.selected.length !== s.answer.length) return false;
    session.ok = s.answer.every((id, i) => session.selected[i] === id);
    session.checked = true;
    const r = state.premium.scenes[s.id] || { attempts: 0, correct: 0, lastCorrect: false };
    r.attempts++;
    if (session.ok) r.correct++;
    r.lastCorrect = session.ok;
    state.premium.scenes[s.id] = r;
    save();
    render();
    return true;
  }
  function recommendedScene() {
    return [...SCENES].sort((a, b) => {
      const aR = state.premium.scenes[a.id],
        bR = state.premium.scenes[b.id];
      return (
        Number(!!aR?.lastCorrect) - Number(!!bR?.lastCorrect) ||
        (aR?.attempts || 0) - (bR?.attempts || 0) ||
        a.id.localeCompare(b.id)
      );
    })[0].id;
  }
  function sceneList() {
    const st = sceneStats();
    return (
      '<section class="card column"><div class="row spread"><div><h2>Trenażer skrzyżowań</h2><p class="small">Interaktywne schematy oraz wyjaśnienia</p></div><span class="pill accent">' +
      st.mastered +
      "/" +
      SCENES.length +
      " poprawnie</span></div>" +
      progress(percent(st.mastered, SCENES.length)) +
      '<p class="small">Wybierz pojazdy w prawidłowej kolejności. W zadaniach z jedną odpowiedzią wskaż pojazd mający pierwszeństwo lub zgodę na wjazd.</p>' +
      btn(
        "Ćwicz zalecane skrzyżowanie",
        "premium-scene:" + recommendedScene(),
        "primary",
        "arrow",
      ) +
      '</section><div class="scene-list">' +
      SCENES.map((s, i) => {
        const r = state.premium.scenes[s.id];
        return (
          '<button class="action-card card" data-action="premium-scene:' +
          s.id +
          '"><span class="tile-icon">' +
          icon("road") +
          '</span><span class="tile-info"><h3>' +
          esc(s.title) +
          '</h3><span class="premium-scene-status">' +
          (r
            ? r.attempts + " prób · " + (r.lastCorrect ? "ostatnio poprawnie" : "do poprawy")
            : "Jeszcze nie ćwiczono") +
          "</span></span>" +
          icon(r?.lastCorrect ? "check" : "chevron", 18) +
          "</button>"
        );
      }).join("") +
      '</div><p class="premium-disclaimer">Schematy edukacyjne, nie sytuacje z oficjalnej bazy WORD. Przed produkcją wymagają kontroli instruktora.</p>'
    );
  }
  function sceneView() {
    if (!SCENES.length)
      return (
        '<section class="card column"><h2>Trenażer skrzyżowań</h2><p role="status">' +
        (sceneLoadStatus === "loading"
          ? "Pobieranie chronionych ćwiczeń…"
          : sceneLoadStatus === "missing"
            ? "Pakiet skrzyżowań nie został jeszcze udostępniony przez organizatora pilotażu."
            : "Nie udało się potwierdzić pakietu. Sprawdź połączenie.") +
        "</p>" +
        btn(
          "Spróbuj ponownie",
          "premium-scenes-retry",
          "outline",
          "repeat",
          sceneLoadStatus === "loading" ? "disabled" : "",
        ) +
        "</section>"
      );
    if (!sceneSession) return sceneList();
    const session = sceneSession,
      s = sceneById[session.id],
      complete = session.selected.length === s.answer.length;
    const slots = Array.from(
      { length: s.answer.length },
      (_, i) =>
        '<span class="scene-slot ' +
        (session.selected[i] ? "filled" : "") +
        '">' +
        esc(session.selected[i] || "–") +
        "</span>",
    ).join('<span aria-hidden="true">→</span>');
    return (
      btn("Wszystkie skrzyżowania", "premium-scenes-list", "ghost", "back") +
      '<section class="card quiz-card"><div class="row spread"><h2>' +
      esc(s.title) +
      '</h2><span class="pill accent">' +
      (s.kind === "order" ? "Ustal kolejność" : "Jedna odpowiedź") +
      "</span></div><p>" +
      esc(s.intro) +
      '</p><div class="scene-map">' +
      sceneGraphic(s) +
      "</div>" +
      (s.priority
        ? '<p class="small">W prawym górnym rogu: gruba linia oznacza przebieg drogi z pierwszeństwem (schemat poglądowy).</p>'
        : "") +
      '<div class="scene-sequence" aria-label="Wybrana kolejność">' +
      slots +
      '</div><div class="scene-choice-grid">' +
      s.cars
        .map((v) => {
          const id = v[0],
            pos = session.selected.indexOf(id);
          return (
            '<button class="scene-choice scene-' +
            id.toLowerCase() +
            '" data-action="premium-pick:' +
            id +
            '" aria-pressed="' +
            (pos >= 0) +
            '" ' +
            (session.checked ? "disabled" : "") +
            '><span class="scene-key">' +
            id +
            '</span><span class="scene-text">' +
            esc(sceneVehicleLabel(v)) +
            "</span>" +
            (pos >= 0 ? '<span class="scene-order">' + (pos + 1) + ".</span>" : "") +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      (session.checked
        ? '<div class="feedback ' +
          (session.ok ? "good" : "bad") +
          '" role="status"><strong>' +
          icon(session.ok ? "check" : "x") +
          " " +
          (session.ok ? "Poprawna odpowiedź" : "Niepoprawna odpowiedź") +
          "</strong><p>Rozwiązanie: <strong>" +
          s.answer.join(" → ") +
          "</strong></p><p>" +
          esc(s.explanation) +
          '</p><span class="source">Podstawa: ' +
          esc(s.source) +
          '</span></div><div class="quiz-actions">' +
          btn("Spróbuj ponownie", "premium-scene:" + s.id, "outline", "repeat") +
          btn("Następne zalecane", "premium-scene:" + recommendedScene(), "primary", "arrow") +
          "</div>"
        : '<div class="quiz-actions">' +
          btn(
            "Wyczyść",
            "premium-scene-clear",
            "outline",
            "x",
            session.selected.length ? "" : "disabled",
          ) +
          btn("Sprawdź", "premium-scene-check", "primary", "check", complete ? "" : "disabled") +
          "</div>") +
      "</section>"
    );
  }
  function analyticsView() {
    const a = categoryAnalysis(),
      m = metrics(),
      hist = state.history,
      recent = hist.slice(0, 5),
      mean = recent.length
        ? Math.round((recent.reduce((n, h) => n + h.score, 0) / recent.length) * 10) / 10
        : null,
      passes = recent.filter((h) => h.score >= 68).length,
      st = sceneStats(),
      activity = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - 6 + i);
        return {
          label: d.toLocaleDateString("pl-PL", { weekday: "short" }).replace(".", ""),
          date: dayKey(d),
          count: state.days[dayKey(d)] || 0,
        };
      }),
      max = Math.max(1, ...activity.map((d) => d.count));
    const weak = a.filter((c) => c.attempts > 0).sort((x, y) => y.risk - x.risk)[0];
    return (
      '<div class="stats-strip">' +
      metricCard("book", m.seen + "/" + Q.length, "Pokrycie bazy") +
      metricCard("target", m.attempts ? m.accuracy + "%" : "—", "Skuteczność odpowiedzi") +
      metricCard("trophy", mean === null ? "—" : mean + "/74", "Średnia ostatnich 5 egzaminów") +
      metricCard("road", st.mastered + "/" + SCENE_IDS.length, "Skrzyżowania poprawnie") +
      "</div>" +
      '<section class="card column"><h2>Co teraz ćwiczyć?</h2><p>' +
      (weak
        ? "Najwyższy priorytet wśród ćwiczonych działów: " +
          esc(weak.category) +
          ". " +
          weak.errors +
          " pytań do powtórki."
        : "Zacznij odpowiadać na pytania, aby analiza pokazała obszary do wzmocnienia.") +
      "</p>" +
      btn("Otwórz mój plan", "premium-open:plan", "primary", "arrow") +
      '<span class="small">Priorytet uwzględnia błędy, opanowanie i liczbę odpowiedzi; nie jest prognozą wyniku WORD.</span></section>' +
      '<section class="card column"><h2>Szczegółowe wyniki działów</h2>' +
      a
        .map(
          (c) =>
            '<div class="premium-stat"><div class="row spread"><strong>' +
            esc(c.category) +
            '</strong><span class="pill ' +
            (c.errors ? "warn" : "") +
            '">' +
            c.errors +
            ' do powtórki</span></div><div class="row spread stats-label"><span>Opanowane</span><strong>' +
            c.mastered +
            "/" +
            c.total +
            "</strong></div>" +
            progress(percent(c.mastered, c.total)) +
            '<div class="row spread stats-label"><span>Poprawne odpowiedzi / wszystkie próby</span><strong>' +
            (c.accuracy === null ? "—" : c.correct + "/" + c.attempts + " · " + c.accuracy + "%") +
            "</strong></div>" +
            progress(c.accuracy ?? 0) +
            '<span class="small">Przerobione: ' +
            c.seen +
            "/" +
            c.total +
            "</span></div>",
        )
        .join("") +
      "</section>" +
      '<div class="premium-panel two"><section class="card column"><h2>Aktywność z 7 dni</h2><p class="small">Liczba udzielonych odpowiedzi (nauka i egzamin)</p><div class="premium-activity">' +
      activity
        .map(
          (d) =>
            '<div class="premium-day" aria-label="' +
            esc(d.date) +
            ": " +
            d.count +
            ' odpowiedzi"><strong>' +
            d.count +
            '</strong><div class="premium-day-track"><div class="premium-day-fill" style="height:' +
            percent(d.count, max) +
            '%"></div></div><small>' +
            esc(d.label) +
            "</small></div>",
        )
        .join("") +
      '</div><div class="row spread"><span>Łącznie</span><strong>' +
      activity.reduce((sum, d) => sum + d.count, 0) +
      '</strong></div></section><section class="card column"><h2>Trend egzaminów</h2><p class="small">Ostatnie maksymalnie 10 prób · zaliczenie od 68/74</p>' +
      (hist.length
        ? hist
            .slice(0, 10)
            .reverse()
            .map(
              (h) =>
                '<div class="premium-exam-row"><div class="row spread"><span>' +
                niceDate(h.finished) +
                "</span><strong>" +
                h.score +
                '/74</strong></div><div class="progress-track"><div class="progress-fill ' +
                (h.score >= 68 ? "pass" : "fail") +
                '" style="width:' +
                percent(h.score, 74) +
                '%"></div></div></div>',
            )
            .join("") +
          '<span class="small">Zdane w ostatnich ' +
          recent.length +
          " próbach: " +
          passes +
          "/" +
          recent.length +
          "</span>"
        : '<p class="muted">Brak zakończonych egzaminów.</p>' +
          btn("Rozpocznij egzamin", "open-exam", "outline", "arrow")) +
      '</section></div><section class="card column"><h2>Skuteczność skrzyżowań</h2><p>' +
      (st.attempts
        ? st.correct +
          "/" +
          st.attempts +
          " poprawnych prób (" +
          percent(st.correct, st.attempts) +
          "%)."
        : "Brak prób. Zacznij ćwiczyć sytuacje drogowe.") +
      "</p>" +
      btn("Trenuj skrzyżowania", "premium-open:scenes", "outline", "road") +
      "</section>"
    );
  }
  function premiumLockedView() {
    const a = account,
      t = a?.trial?.status,
      online = navigator.onLine !== false;
    const cta = !online
      ? "Połącz się z internetem, aby sprawdzić dostęp."
      : !a
        ? "Zaloguj się do swojego konta, by rozpocząć 7 dni gratis."
        : t === "available"
          ? "Okres próbny zaczyna się dopiero po Twojej zgodzie."
          : t === "inactive"
            ? "Twój okres próbny się zakończył. Nadal korzystasz z funkcji Free i zachowujesz wszystkie wyniki."
            : "Sprawdzamy uprawnienia. Jeśli trwa to dłużej, odśwież dostęp.";
    return (
      '<div class="page">' +
      btn("Wróć do Startu", "premium-back", "ghost", "back") +
      '<section class="premium-banner card"><div class="column"><span class="pill">PREMIUM</span><h1>Ucz się według własnego planu</h1><p>Wypróbuj przez 7 dni. Nie potrzebujesz karty; nie uruchamiamy opłat.</p></div></section><section class="card column"><h2>Co zyskujesz?</h2>' +
      [
        ["calendar", "Indywidualny plan", "10–30 pytań dziennie z priorytetem błędów."],
        ["road", "Interaktywne skrzyżowania", "13 ćwiczeń z wyborem kolejności przejazdu."],
        ["chart", "Szczegółowa analiza", "Wyniki działów i priorytety powtórek."],
      ]
        .map(
          ([ic, title, desc]) =>
            '<div class="row"><span class="tile-icon">' +
            icon(ic) +
            "</span><div><h3>" +
            esc(title) +
            '</h3><p class="small">' +
            esc(desc) +
            "</p></div></div>",
        )
        .join("") +
      '</section><section class="card column" id="premiumAccess"><h2>Twój dostęp</h2><p>' +
      esc(cta) +
      "</p>" +
      (!online
        ? ""
        : !a
          ? btn(
              "Zaloguj przez Google",
              "account-login",
              "primary",
              "",
              authBusy || cloudPhase === "connecting" ? "disabled" : "",
            )
          : t === "available"
            ? btn(
                "Aktywuj 7 dni gratis",
                "account-trial",
                "primary",
                "",
                a.trialBusy || !a.user.emailVerified ? "disabled" : "",
              )
            : t === "inactive"
              ? btn("Wróć do darmowej nauki", "open-learn", "primary")
              : btn(
                  "Sprawdź dostęp",
                  "account-trial-check",
                  "outline",
                  "repeat",
                  a.trialBusy ? "disabled" : "",
                )) +
      '<p class="small">To bezpłatny pilotaż. Zakupy i subskrypcje nie są jeszcze dostępne.</p>' +
      pilotPrivacyButton() +
      "</section></div>"
    );
  }
  function premiumView() {
    if (!premiumHasAccess()) return premiumLockedView();
    return (
      '<div class="page">' +
      premiumHeader() +
      (premiumTab === "plan"
        ? planView()
        : premiumTab === "scenes"
          ? sceneView()
          : analyticsView()) +
      '<p class="premium-disclaimer">Dodatkowe ćwiczenia są dostępne online przez czas aktywnego okresu próbnego. Postępy pozostają po jego zakończeniu.</p></div>'
    );
  }

  const HISTORY_LIMIT = 50;
  const defaults = () => ({
    version: 1,
    theme: "auto",
    records: {},
    days: {},
    history: [],
    exam: null,
    lastCategory: "all",
    premium: premiumDefaults(),
  });
  let state = defaults(),
    storageError = false,
    toastTimer,
    active = "start",
    learnSession = null,
    resultId = null,
    signFilter = "all",
    signQuery = "",
    flash = null,
    returnFocus = null,
    tickHandle = null;
  function dayKey(date = new Date()) {
    const y = date.getFullYear(),
      m = String(date.getMonth() + 1).padStart(2, "0"),
      d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }
  function pastDay(n) {
    let d = new Date();
    d.setDate(d.getDate() - n);
    return dayKey(d);
  }
  function niceDate(s) {
    let d = new Date(s);
    return Number.isNaN(d.getTime())
      ? "—"
      : d.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
  }
  function duration(ms) {
    let n = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(n / 60) + " min " + String(n % 60).padStart(2, "0") + " s";
  }
  function validAnswer(q, a) {
    return Number.isInteger(a) && a >= 0 && a < q.options.length;
  }
  function int(v, max = 1000000) {
    return Number.isFinite(v) ? clamp(Math.trunc(v), 0, max) : 0;
  }
  function sanitize(raw) {
    if (
      !raw ||
      typeof raw !== "object" ||
      raw.version !== 1 ||
      !raw.records ||
      typeof raw.records !== "object" ||
      Array.isArray(raw.records) ||
      !raw.days ||
      typeof raw.days !== "object" ||
      Array.isArray(raw.days) ||
      !Array.isArray(raw.history)
    )
      throw new Error("Nieprawidłowy format kopii JazdaPRO (wersja 1).");
    const s = defaults();
    s.theme = ["auto", "light", "dark"].includes(raw.theme) ? raw.theme : "auto";
    s.lastCategory = ["all", "errors", "hard", ...cats].includes(raw.lastCategory)
      ? raw.lastCategory
      : "all";
    for (const [id, r] of Object.entries(raw.records)) {
      if (!Object.hasOwn(byId, id) || !r || typeof r !== "object") continue;
      let attempts = int(r.attempts),
        correct = int(r.correct, attempts);
      if (!attempts) continue;
      let consecutive = int(r.consecutive, correct);
      s.records[id] = {
        attempts,
        correct,
        consecutive,
        lastCorrect: r.lastCorrect === true,
        review: r.review === true && consecutive < 2,
      };
    }
    for (const [d, n] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= dayKey() && int(n) > 0) s.days[d] = int(n);
    }
    for (const h of raw.history) {
      if (
        !h ||
        typeof h.id !== "string" ||
        !Array.isArray(h.answers) ||
        h.answers.length !== 32 ||
        !Number.isFinite(h.started) ||
        !Number.isFinite(h.finished) ||
        h.finished < h.started
      )
        continue;
      let ids = new Set(),
        answers = [];
      for (const a of h.answers) {
        const q = byId[a?.qid];
        if (!q || ids.has(q.id) || !(a.answer === null || validAnswer(q, a.answer))) break;
        ids.add(q.id);
        answers.push({ qid: q.id, answer: a.answer });
      }
      if (answers.length !== 32 || !validExamIds(answers.map((a) => a.qid))) continue;
      let score = answers.reduce(
        (v, a) => v + (byId[a.qid].correct === a.answer ? byId[a.qid].points : 0),
        0,
      );
      s.history.push({
        id: h.id.slice(0, 100),
        started: h.started,
        finished: h.finished,
        score,
        answers,
      });
    }
    s.history.sort((a, b) => b.finished - a.finished);
    s.history = s.history.slice(0, HISTORY_LIMIT);
    const e = raw.exam;
    if (
      e &&
      validExamIds(e.ids) &&
      Number.isFinite(e.started) &&
      Number.isFinite(e.deadline) &&
      Number.isInteger(e.index) &&
      e.index >= 0 &&
      e.index < 32 &&
      Array.isArray(e.answers) &&
      e.answers.length === e.index &&
      ["read", "answer"].includes(e.phase)
    ) {
      const q = byId[e.ids[e.index]];
      if (
        (q.type === "basic" || e.phase === "answer") &&
        e.answers.every(
          (a, i) =>
            a?.qid === e.ids[i] && (a.answer === null || validAnswer(byId[a.qid], a.answer)),
        ) &&
        (e.selected === null || validAnswer(q, e.selected))
      ) {
        s.exam = {
          ids: [...e.ids],
          index: e.index,
          answers: e.answers.map((a) => ({ qid: a.qid, answer: a.answer })),
          phase: e.phase,
          deadline: e.deadline,
          started: e.started,
          selected: e.selected,
        };
      }
    }
    s.premium = sanitizePremium(raw.premium);
    return s;
  }

  // Firebase: gość i każdy UID mają niezależne lokalne zapisy. Aktywacja po konfiguracji projektu.
  const firebaseConfig = window.JAZDAPRO_FIREBASE_CONFIG || null;
  const cloudConfigured = !!(
    firebaseConfig?.apiKey &&
    firebaseConfig?.projectId &&
    firebaseConfig?.authDomain &&
    firebaseConfig?.appId
  );
  const CLOUD_MAX = 200000,
    TRIAL_MS = 7 * 24 * 60 * 60 * 1000,
    PREMIUM_LEASE_MS = 60000;
  const leaseNow = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  function premiumHasAccess() {
    return !!(
      account &&
      account.trial?.status === "active" &&
      navigator.onLine !== false &&
      account.premiumUntil > leaseNow() &&
      Date.now() < account.trial.expires
    );
  }
  function revokePremium() {
    if (account) account.premiumUntil = 0;
    clearPremiumScenes();
    if (learnSession?.mode === "premium-plan") {
      learnSession = null;
      active = "premium";
      premiumTab = "plan";
    }
    if (active === "premium" || active === "start") render();
  }
  function refreshPremiumUI(previous) {
    const current = premiumHasAccess();
    if (!current) {
      if (previous || SCENES.length || learnSession?.mode === "premium-plan") revokePremium();
      else if (active === "premium" || active === "start") render();
    } else {
      if (!previous && (active === "premium" || active === "start")) render();
      if (active === "premium" && premiumTab === "scenes" && sceneLoadStatus === "idle")
        loadPremiumScenes();
    }
  }
  let cloudClient = null,
    cloudPhase = cloudConfigured ? "connecting" : "disabled",
    cloudMessage = "",
    account = null,
    accountEpoch = 0,
    cloudTimer = null,
    trialTimer = null,
    cloudStarting = false,
    authBusy = false;
  function localAccountKey(uid) {
    return (
      K +
      "-account-" +
      encodeURIComponent(firebaseConfig?.projectId || "test") +
      "-" +
      encodeURIComponent(uid)
    );
  }
  // Zachowaj uszkodzony oryginał przed jakimkolwiek nadpisaniem, osobno dla każdego profilu.
  const recovery = new Map();
  function existingRecovery(key) {
    if (recovery.has(key)) return recovery.get(key);
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith(key + "-recovery-")) keys.push(k);
      }
      keys.sort().reverse();
      if (keys.length) {
        const info = { backup: keys[0], blocked: false };
        recovery.set(key, info);
        return info;
      }
    } catch (_) {}
    return null;
  }
  function readStored(key, decode, fallback) {
    let raw;
    try {
      raw = localStorage.getItem(key);
    } catch (_) {
      recovery.set(key, { blocked: true });
      return fallback();
    }
    if (raw === null) {
      existingRecovery(key);
      return fallback();
    }
    try {
      const item = decode(JSON.parse(raw));
      existingRecovery(key);
      return item;
    } catch (_) {
      const previous = recovery.get(key);
      if (previous?.blocked) return fallback();
      try {
        const backup = key + "-recovery-" + Date.now() + "-" + Math.random().toString(36).slice(2);
        localStorage.setItem(backup, raw);
        if (localStorage.getItem(backup) !== raw) throw Error("Nie udało się potwierdzić kopii");
        recovery.set(key, { backup, blocked: false });
      } catch (_) {
        recovery.set(key, { blocked: true });
      }
      return fallback();
    }
  }
  function persistProfile(key, value) {
    if (recovery.get(key)?.blocked) {
      storageError = true;
      return false;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
      storageError = false;
      return true;
    } catch (_) {
      storageError = true;
      return false;
    }
  }
  function activeStorageKey() {
    return account ? localAccountKey(account.uid) : K;
  }
  function guestProgress() {
    return readStored(K, sanitize, defaults);
  }
  function cloudProjection(s) {
    return JSON.stringify({ ...s, exam: null });
  }
  function readLocalAccount(uid) {
    return readStored(
      localAccountKey(uid),
      (item) => {
        if (
          !item ||
          !Number.isSafeInteger(item.rev) ||
          item.rev < 0 ||
          typeof item.dirty !== "boolean"
        )
          throw Error("Nieprawidłowy zapis konta.");
        return { state: sanitize(item.state), rev: item.rev, dirty: item.dirty };
      },
      () => null,
    );
  }
  function accountCurrent(a) {
    return account === a && a.epoch === accountEpoch;
  }
  function persistAccount(a) {
    if (!accountCurrent(a)) return;
    persistProfile(localAccountKey(a.uid), { state, rev: a.rev, dirty: a.dirty });
    updateStorage();
  }
  function accountSave() {
    const a = account;
    if (!a) return;
    const payload = cloudProjection(state);
    if (payload !== a.payload) {
      a.payload = payload;
      a.dirty = true;
      if (!a.conflict) queueCloudSync();
    }
    persistAccount(a);
  }
  function queueCloudSync() {
    clearTimeout(cloudTimer);
    if (!account || account.conflict || !cloudClient) return;
    const a = account;
    cloudTimer = setTimeout(() => {
      if (accountCurrent(a)) syncAccount(a);
    }, 1200);
  }
  function safeCloudError(err) {
    return err?.code === "permission-denied"
      ? "Brak dostępu. Sprawdź reguły Firestore."
      : err?.code === "auth/popup-blocked"
        ? "Przeglądarka zablokowała okno logowania. Otwórz aplikację w Safari/Chrome."
        : err?.code === "auth/unauthorized-domain"
          ? "Domena aplikacji nie została autoryzowana w Firebase."
          : err?.code === "auth/popup-closed-by-user"
            ? "Logowanie anulowane."
            : err?.code === "auth/operation-not-allowed"
              ? "Logowanie Google nie jest jeszcze włączone."
              : "Brak połączenia lub problem z Firebase. Dane pozostają na urządzeniu.";
  }
  function clearAccountView() {
    learnSession = null;
    sceneSession = null;
    flash = null;
    resultId = null;
    active = "start";
    closeModal();
    theme();
    render();
  }
  function cloudAttach(client) {
    cloudClient = client;
    cloudPhase = "ready";
    cloudMessage = "";
    client.onAuth(
      (user) => cloudOnAuth(user),
      () => {
        cloudPhase = "error";
        cloudMessage = "Nie udało się potwierdzić sesji.";
        cloudOnAuth(null);
      },
    );
  }
  async function cloudInit() {
    if (!cloudConfigured || cloudStarting || cloudClient) return;
    cloudStarting = true;
    cloudPhase = "connecting";
    cloudMessage = "";
    refreshAccountCard();
    try {
      const mod = await import("./firebase-client.mjs");
      cloudAttach(mod.createFirebaseClient(firebaseConfig));
    } catch (err) {
      cloudPhase = "error";
      cloudMessage = safeCloudError(err);
    } finally {
      cloudStarting = false;
      refreshAccountCard();
    }
  }
  function cloudOnAuth(user) {
    if (!user?.uid && !account) {
      authBusy = false;
      refreshAccountCard();
      return;
    }
    if (user?.uid && account?.uid === user.uid) {
      account.user = user;
      refreshAccountCard();
      return;
    }
    clearTimeout(cloudTimer);
    clearTimeout(trialTimer);
    clearPremiumScenes();
    accountEpoch++;
    account = null;
    authBusy = false;
    if (!user?.uid) {
      storageError = false;
      state = guestProgress();
      clearAccountView();
      refreshAccountCard();
      return;
    }
    const local = readLocalAccount(user.uid);
    storageError = false;
    state = local?.state || defaults();
    const a = {
      uid: user.uid,
      user,
      epoch: accountEpoch,
      rev: local?.rev || 0,
      dirty: local?.dirty || false,
      payload: cloudProjection(state),
      busy: false,
      conflict: null,
      remoteKnown: false,
      status: "Łączenie z chmurą…",
      trial: { status: "checking" },
      trialBusy: false,
    };
    account = a;
    clearAccountView();
    persistAccount(a);
    syncAccount(a);
    refreshTrial(a);
  }
  function decodeCloud(remote) {
    if (
      !remote ||
      !Number.isSafeInteger(remote.revision) ||
      remote.revision < 1 ||
      typeof remote.payload !== "string" ||
      remote.payload.length > CLOUD_MAX
    )
      throw Error("Nieprawidłowy zapis w chmurze.");
    const s = sanitize(JSON.parse(remote.payload));
    s.exam = null;
    return s;
  }
  function applyCloud(a, remote, discardExam = false) {
    if (!accountCurrent(a)) return;
    const s = remote ? decodeCloud(remote) : defaults();
    // Bieżący egzamin jest lokalny; nie przenosimy sesji i timerów pomiędzy urządzeniami.
    s.exam = discardExam ? null : state.exam;
    state = s;
    a.rev = remote?.revision || 0;
    a.dirty = false;
    a.payload = cloudProjection(state);
    a.conflict = null;
    a.remoteKnown = true;
    a.status = "Synchronizacja zakończona.";
    persistAccount(a);
    learnSession = null;
    sceneSession = null;
    flash = null;
    resultId = null;
    if (active === "learn" || active === "premium") active = "start";
    theme();
    render();
  }
  function markConflict(a, remote) {
    a.conflict = { remote };
    a.status = "Konflikt zapisów – wybierz, który zachować.";
    persistAccount(a);
    refreshAccountCard();
  }
  async function syncAccount(a = account, { resolve = null } = {}) {
    if (!a || !accountCurrent(a) || !cloudClient || a.busy || (!resolve && a.conflict))
      return false;
    a.busy = true;
    a.status = "Synchronizacja…";
    refreshAccountCard();
    try {
      const remote = await cloudClient.readProgress(a.uid);
      if (!accountCurrent(a)) return false;
      if (remote) decodeCloud(remote);
      a.remoteKnown = true;
      const remoteRev = remote?.revision || 0;
      if (resolve === "cloud") {
        if (a.conflict?.remote?.revision !== remote?.revision) {
          markConflict(a, remote);
          return false;
        }
        applyCloud(a, remote, true);
        return true;
      }
      if (resolve === "local") {
        if (a.conflict?.remote?.revision !== remote?.revision) {
          markConflict(a, remote);
          return false;
        }
      } else if (!a.dirty) {
        if (remoteRev !== a.rev) {
          if (!remote && a.rev) {
            markConflict(a, remote);
            return false;
          }
          applyCloud(a, remote);
        } else {
          a.status = remote
            ? "Postępy zsynchronizowane."
            : "Brak zapisu w chmurze – rozpocznij naukę lub przenieś postępy gościa.";
        }
        return true;
      } else if (remoteRev !== a.rev) {
        // Jeśli serwer zapisał dokładnie tę samą wersję po utracie odpowiedzi, nie powielaj zapisu.
        if (remote?.payload === a.payload) {
          a.rev = remoteRev;
          a.dirty = false;
          a.conflict = null;
          a.status = "Postępy zsynchronizowane.";
          persistAccount(a);
          return true;
        }
        markConflict(a, remote);
        return false;
      }
      if (recovery.get(localAccountKey(a.uid))?.blocked) {
        a.status =
          "Nie zabezpieczono oryginalnego zapisu. Pobierz jego kopię; wysyłanie zmian wstrzymano.";
        return false;
      }
      const payload = a.payload;
      if (payload.length > CLOUD_MAX) {
        a.status = "Zapis zbyt duży do chmury. Wyeksportuj kopię JSON. Dane lokalne zachowano.";
        return false;
      }
      const result = await cloudClient.writeProgress(a.uid, remoteRev, payload);
      if (!accountCurrent(a)) return false;
      if (!result.ok) {
        if (result.remote) decodeCloud(result.remote);
        markConflict(a, result.remote || null);
        return false;
      }
      a.rev = result.revision;
      a.dirty = a.payload !== payload;
      a.conflict = null;
      a.status = a.dirty ? "Oczekujące zmiany zapisane lokalnie." : "Postępy zsynchronizowane.";
      persistAccount(a);
      if (a.dirty) queueCloudSync();
      return true;
    } catch (err) {
      if (accountCurrent(a)) {
        a.status = safeCloudError(err);
        persistAccount(a);
      }
      return false;
    } finally {
      if (accountCurrent(a)) {
        a.busy = false;
        refreshAccountCard();
      }
    }
  }
  function importGuestToAccount() {
    const a = account;
    if (!a || a.busy || a.conflict || !a.remoteKnown) return;
    const guest = guestProgress();
    if (
      !Object.keys(guest.records).length &&
      !Object.keys(guest.premium.scenes).length &&
      !guest.history.length
    ) {
      toast("Brak wyników gościa do przeniesienia.");
      return;
    }
    if (
      !confirm(
        "Skopiować postępy gościa na bieżące konto? Zastąpi to zapis tego konta. Kopia gościa pozostanie na urządzeniu.",
      )
    )
      return;
    guest.exam = null;
    state = guest;
    save();
    clearAccountView();
    toast("Skopiowano postępy gościa. Trwa synchronizacja.");
  }
  async function loginCloud() {
    if (!cloudClient) {
      cloudInit();
      return;
    }
    if (authBusy || account) return;
    authBusy = true;
    cloudMessage = "";
    refreshAccountCard();
    try {
      await cloudClient.signIn();
    } catch (err) {
      cloudMessage = safeCloudError(err);
    } finally {
      authBusy = false;
      refreshAccountCard();
    }
  }
  async function logoutCloud() {
    const a = account;
    if (!a || authBusy) return;
    if (
      (a.dirty || a.conflict || a.busy) &&
      !confirm(
        "Nie wszystkie zmiany są w chmurze. Zostaną na urządzeniu dla tego konta. Wylogować?",
      )
    )
      return;
    authBusy = true;
    refreshAccountCard();
    try {
      await cloudClient.signOut();
    } catch (err) {
      if (accountCurrent(a)) a.status = safeCloudError(err);
    } finally {
      authBusy = false;
      refreshAccountCard();
    }
  }
  async function refreshTrial(a = account) {
    if (!a || !accountCurrent(a) || !cloudClient || a.trialBusy) return;
    clearTimeout(trialTimer);
    const previously = premiumHasAccess();
    a.trialBusy = true;
    refreshAccountCard();
    if (active === "premium" && !previously) render();
    try {
      const trial = await cloudClient.readTrial(a.uid);
      if (!accountCurrent(a)) return;
      a.trial = trial
        ? {
            status: trial.active ? "active" : "inactive",
            started: trial.startedAt,
            expires: trial.startedAt + TRIAL_MS,
          }
        : { status: "available" };
      a.premiumUntil = trial?.active
        ? leaseNow() +
          Math.min(PREMIUM_LEASE_MS, Math.max(0, trial.startedAt + TRIAL_MS - Date.now()))
        : 0;
    } catch (err) {
      if (accountCurrent(a)) {
        a.trial = { status: "unknown" };
        a.premiumUntil = 0;
      }
    } finally {
      if (accountCurrent(a)) {
        a.trialBusy = false;
        refreshAccountCard();
        refreshPremiumUI(previously);
        trialTimer = setTimeout(
          () => {
            if (accountCurrent(a) && !document.hidden) refreshTrial(a);
          },
          active === "premium" || learnSession?.mode === "premium-plan" ? 30000 : 60000,
        );
      }
    }
  }
  async function activateTrial() {
    const a = account;
    if (!a || a.trialBusy || a.trial.status !== "available" || !a.user.emailVerified) return;
    if (
      !confirm(
        "Aktywować 7 dni Premium gratis, jednorazowo na to konto? Nie podajesz karty i nie zostanie pobrana automatyczna opłata.",
      )
    )
      return;
    a.trialBusy = true;
    refreshAccountCard();
    try {
      await cloudClient.startTrial(a.uid);
    } catch (err) {
      if (accountCurrent(a)) toast(safeCloudError(err));
    } finally {
      if (accountCurrent(a)) {
        a.trialBusy = false;
        await refreshTrial(a);
      }
    }
  }
  function accountBody() {
    if (!cloudConfigured && !cloudClient)
      return '<div class="row spread"><div><h3>Konto i synchronizacja</h3><p class="small">Konto jest chwilowo niedostępne. Nadal możesz uczyć się lokalnie.</p></div><span class="pill">OFFLINE</span></div>';
    if (!account) {
      const disabled = authBusy || cloudPhase === "connecting";
      return (
        '<div class="row spread"><div><h3>Konto JazdaPRO</h3><p class="small">Konto jest opcjonalne. Zaloguj się, aby zapisywać postępy w chmurze i wypróbować Premium.</p></div><span class="pill">GOŚĆ</span></div>' +
        btn(
          cloudPhase === "connecting"
            ? "Łączenie…"
            : cloudClient
              ? "Zaloguj przez Google"
              : "Połącz z Firebase",
          "account-login",
          "outline",
          "",
          disabled ? "disabled" : "",
        ) +
        '<p class="small">Po zalogowaniu Firebase przechowuje identyfikator konta, postępy i datę rozpoczęcia okresu próbnego. Możesz korzystać bez konta.</p>' +
        pilotPrivacyButton() +
        (cloudMessage ? '<p class="small" role="status">' + esc(cloudMessage) + "</p>" : "")
      );
    }
    const a = account,
      t = a.trial,
      locked = a.busy || authBusy,
      trialText =
        t.status === "active"
          ? (premiumHasAccess()
              ? "Okres próbny aktywny (potwierdzony przez serwer). Koniec: "
              : "Ostatni potwierdzony okres próbny; sprawdź dostęp online. Koniec: ") +
            new Date(t.expires).toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" })
          : t.status === "inactive"
            ? "Okres próbny nieaktywny. Funkcje Free pozostają dostępne."
            : t.status === "available"
              ? "7 dni gratis, bez karty i automatycznych opłat."
              : t.status === "checking"
                ? "Sprawdzanie okresu próbnego…"
                : "Nie można potwierdzić dostępu. Połącz się z internetem i sprawdź ponownie.";
    return (
      '<div class="row spread"><div><h3>' +
      esc(a.user.displayName || "Konto Google") +
      '</h3><p class="small">' +
      esc(a.user.email || "") +
      '</p></div><span class="pill accent">KONTO</span></div><p class="small" role="status">' +
      esc(a.status) +
      (a.dirty ? " · oczekuje zapis lokalny" : "") +
      '</p><div class="account-actions">' +
      btn(
        "Synchronizuj",
        "account-sync",
        "outline",
        "repeat",
        locked || a.conflict ? "disabled" : "",
      ) +
      btn("Wyloguj", "account-logout", "ghost", "", authBusy ? "disabled" : "") +
      "</div>" +
      (a.conflict
        ? '<div class="notice"><strong>Różne zapisy na urządzeniach</strong><p>Nie łączymy automatycznie, żeby uniknąć utraty danych i podwójnego naliczenia wyników. Najpierw zapisz kopię lokalną (JSON).</p><div class="account-actions">' +
          btn("Eksportuj kopię", "export", "outline") +
          btn("Wczytaj chmurę", "account-use-cloud", "outline", "", locked ? "disabled" : "") +
          btn(
            "Zapisz lokalną wersję w chmurze",
            "account-use-local",
            "outline",
            "",
            locked ? "disabled" : "",
          ) +
          "</div></div>"
        : btn(
            "Przenieś postępy gościa",
            "account-guest",
            "ghost",
            "",
            locked || !a.remoteKnown ? "disabled" : "",
          )) +
      '<div class="notice"><strong>Premium · okres próbny</strong><p>' +
      esc(trialText) +
      '</p><p class="small">Dostęp online. Bez automatycznych opłat; po zakończeniu okresu próbnego zachowasz wszystkie postępy.</p><div class="account-actions">' +
      (t.status === "available"
        ? btn(
            "Aktywuj 7 dni gratis",
            "account-trial",
            "primary",
            "",
            a.trialBusy || !a.user.emailVerified ? "disabled" : "",
          )
        : "") +
      btn("Sprawdź dostęp", "account-trial-check", "outline", "", a.trialBusy ? "disabled" : "") +
      "</div></div>"
    );
  }
  // Only publish confirmed public business/contact information. Empty values are a draft release blocker.
  const PILOT_CONTACT = Object.freeze({
    organizer: "Bartosz Szkopiak",
    email: "jazdapro7@gmail.com",
    retention:
      "Dane konta, postępy i zapis triala są przechowywane przez czas pilotażu i usuwane w ciągu 30 dni od jego zakończenia, jeśli nie zdecydujesz się korzystać dalej z konta na nowych warunkach. Możesz wcześniej złożyć prośbę o usunięcie konta. Korespondencję dotyczącą zgłoszeń przechowujemy przez czas potrzebny do rozpatrzenia sprawy, a dłużej tylko w zakresie niezbędnym do realizacji obowiązków prawnych lub ochrony przed roszczeniami. Dane lokalne pozostają w przeglądarce do ich usunięcia przez użytkownika.",
    approved: true,
  });
  const pilotContactReady = () =>
    PILOT_CONTACT.approved &&
    !!PILOT_CONTACT.organizer &&
    /^[-+.\w]+@[-.\w]+\.[a-z]+$/i.test(PILOT_CONTACT.email) &&
    !!PILOT_CONTACT.retention;
  function pilotEmailLink(subject, body, label) {
    if (!pilotContactReady()) return "";
    const mail =
      "mailto:" +
      PILOT_CONTACT.email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    return '<a class="btn btn-outline pilot-mail" href="' + esc(mail) + '">' + esc(label) + "</a>";
  }
  function pilotPrivacyButton() {
    return btn("Informacja o prywatności", "pilot-privacy", "ghost", "info");
  }
  function pilotHelp() {
    const version = "2.0.0-dev.15";
    const feedback = pilotEmailLink(
      "JazdaPRO – opinia testera",
      "Urządzenie i przeglądarka:\nWersja aplikacji: " +
        version +
        "\nFunkcja lub numer pytania:\nCo się wydarzyło?\nCo powinno się wydarzyć?\nSugestie:\n",
      "Zgłoś błąd lub opinię",
    );
    openModal(
      "Pomoc i pilotaż",
      '<div class="pilot-info"><section><h3>Witaj w bezpłatnym pilotażu!</h3><p>JazdaPRO pomaga przygotować się do teorii kat. B. To niezależny materiał treningowy, nie oficjalna baza WORD. Pytania i schematy są w trakcie recenzji instruktorskiej. Nie gwarantujemy zdania egzaminu. Pilotaż jest dobrowolny i bezpłatny; możesz zrezygnować w dowolnym momencie, a ewentualne przyszłe zakupy będą wymagać odrębnej decyzji.</p><p class="small">Wersja ' +
        version +
        "</p></section>" +
        '<section><h3>Co jest dostępne?</h3><div class="pilot-compare"><div><strong>Free</strong><ul><li>320 pytań i powtórki błędów</li><li>Egzamin próbny</li><li>29 znaków i fiszki</li><li>Podstawowe statystyki</li></ul></div><div><strong>Premium · 7 dni</strong><ul><li>Plan nauki</li><li>13 ćwiczeń skrzyżowań</li><li>Szczegółowa analiza</li></ul></div></div><p>Premium wymaga konta Google, aktywacji i połączenia z internetem. Trial trwa 7 dni od aktywacji, raz na konto. Nie ma karty, płatności ani automatycznego przedłużenia; po wygaśnięciu pozostajesz w Free.</p></section>' +
        "<section><h3>Jak testować?</h3><ol><li>Rozpocznij naukę i odpowiedz na kilka pytań. Sprawdź wyjaśnienia i Moje błędy.</li><li>Przejdź do znaków i fiszek, a następnie wykonaj pełny egzamin próbny.</li><li>Jeżeli chcesz, zaloguj się, przenieś wyniki gościa i aktywuj Premium. Sprawdź plan, skrzyżowania i analizę.</li><li>Odśwież aplikację i sprawdź, czy wyniki zostały zachowane. Synchronizację możesz też sprawdzić na drugim urządzeniu z tym samym kontem.</li><li>Zgłoś niezrozumiałe pytania, błędy, problemy z nawigacją lub sugestie. Nie przesyłaj haseł, tokenów ani cudzych danych.</li></ol></section>" +
        "<section><h3>Instalacja i praca offline</h3><p>Android/Chrome: menu przeglądarki → Zainstaluj aplikację lub Dodaj do ekranu głównego. iPhone/iPad/Safari: Udostępnij → Do ekranu początkowego. Najpierw uruchom online, aby przygotować pamięć offline. Nauka Free działa także bez sieci po udanym zapisaniu aplikacji; Premium i synchronizacja wymagają internetu.</p></section>" +
        "<section><h3>Twoje dane i wyniki</h3><p>Bez konta wyniki są na urządzeniu. W Ustawieniach znajdziesz eksport, import i reset. Reset nie usuwa konta ani daty rozpoczęcia Premium.</p>" +
        pilotPrivacyButton() +
        "</section>" +
        (feedback
          ? "<section><h3>Kontakt i zgłoszenia</h3><p>Organizator: " +
            esc(PILOT_CONTACT.organizer) +
            '</p><p class="pilot-mail">' +
            esc(PILOT_CONTACT.email) +
            "</p>" +
            feedback +
            "</section>"
          : "") +
        "</div>",
    );
  }
  function pilotPrivacy() {
    const ready = pilotContactReady();
    const contact = pilotEmailLink(
      "JazdaPRO – sprawa dotycząca prywatności",
      "Opis sprawy (nie podawaj hasła):\n",
      "Skontaktuj się w sprawie danych",
    );
    const deleteLink = pilotEmailLink(
      "JazdaPRO – prośba o usunięcie konta",
      "Proszę o usunięcie mojego konta, postępów i danych okresu próbnego. Adres konta Google (nie podawaj hasła):\n",
      "Poproś o usunięcie konta",
    );
    openModal(
      "Prywatność i dane",
      '<div class="pilot-info">' +
        (ready
          ? "<section><h3>Administrator danych</h3><p>" +
            esc(PILOT_CONTACT.organizer) +
            '</p><p class="pilot-mail">' +
            esc(PILOT_CONTACT.email) +
            "</p></section>"
          : '<section class="notice"><strong>Informacja techniczna – pilotaż wewnętrzny</strong><p>Kontakt do administratora i pełna informacja o przetwarzaniu danych wymagają uzupełnienia przed zaproszeniem testerów.</p></section>') +
        "<section><h3>Bez konta</h3><p>Postępy, ustawienia, historia egzaminów i lista błędów są zapisywane w pamięci przeglądarki. Aplikacja korzysta z pamięci technicznej do pracy offline. Usunięcie danych witryny może skasować lokalne zapisy. Dostawca hostingu i połączenia może przetwarzać dane techniczne niezależnie od logowania.</p></section>" +
        "<section><h3>Po zalogowaniu Google</h3><p>Firebase Authentication obsługuje konto, identyfikator UID, adres e-mail, nazwę profilu i informacje o logowaniu. Firestore zapisuje postępy, historię egzaminów, ustawienia i datę aktywacji triala. Własne wyniki są powiązane z UID. Nie zapisujemy haseł ani danych płatniczych. Aplikacja nie uruchamia Google Analytics, reklam ani pikseli marketingowych.</p></section>" +
        "<section><h3>Po co?</h3><p>Konto służy do logowania, synchronizacji postępów i sprawdzenia prawa do jednorazowego Premium. Plan i analiza dopasowują powtórki do wyników treningu; nie wpływają na wynik egzaminu państwowego. Podanie danych do konta jest dobrowolne, ale niezbędne do synchronizacji i Premium.</p>" +
        (ready
          ? "<p>Podstawa przetwarzania danych niezbędnych do realizacji zamówionych funkcji konta: art. 6 ust. 1 lit. b RODO. Bezpieczeństwo oraz obsługa zgłoszeń i zapobieganie nadużyciom: prawnie uzasadniony interes administratora, art. 6 ust. 1 lit. f RODO. Obowiązki prawne, jeśli mają zastosowanie: art. 6 ust. 1 lit. c RODO.</p>"
          : "") +
        "</section>" +
        '<section><h3>Dostawcy i przechowywanie</h3><p>Do logowania oraz bazy danych używamy Google Firebase. Hosting strony: GitHub Pages. Firebase Authentication przetwarza dane w USA, a Firestore zgodnie z konfiguracją lokalizacji i warunkami dostawcy. Dane mogą być przetwarzane poza EOG. Dostawca udostępnia warunki przetwarzania i standardowe klauzule umowne dotyczące transferów danych; o informacje o zabezpieczeniach i ich kopię można poprosić administratora. Szczegóły: <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer">Firebase – prywatność</a> oraz <a href="https://firebase.google.com/terms/data-processing-terms" target="_blank" rel="noopener noreferrer">warunki przetwarzania</a> oraz <a href="https://firebase.google.com/terms/firebase-sccs" target="_blank" rel="noopener noreferrer">klauzule umowne</a>. <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Prywatność GitHub</a>.</p>' +
        (ready ? "<p>" + esc(PILOT_CONTACT.retention) + "</p>" : "") +
        "</section>" +
        '<section><h3>Zarządzaj swoimi danymi</h3><p>Możesz wyeksportować i zresetować postępy w Ustawieniach. Reset nie usuwa konta ani historii aktywacji triala. Dane lokalne na tym urządzeniu można usunąć przez ustawienia pamięci witryny w przeglądarce. Wylogowanie nie kasuje zapisów lokalnych.</p><p>Masz prawo do dostępu, sprostowania, usunięcia, ograniczenia i – w odpowiednich przypadkach – przenoszenia danych i sprzeciwu, a także złożenia skargi do <a href="https://uodo.gov.pl/" target="_blank" rel="noopener noreferrer">Prezesa UODO</a>.</p>' +
        contact +
        deleteLink +
        "</section></div>",
    );
  }
  function accountCard() {
    return '<section class="card column" id="accountCard">' + accountBody() + "</section>";
  }
  function refreshAccountCard() {
    const el = $("#accountCard");
    if (el) el.innerHTML = accountBody();
    const se = $("#settingsAccount");
    if (se) se.innerHTML = accountBody();
  }
  function resolveAccount(choice) {
    const a = account;
    if (!a || !a.conflict || a.busy) return;
    if (
      confirm(
        choice === "cloud"
          ? "Wczytać zapis z chmury i zastąpić lokalne postępy tego konta?"
          : "Nadpisać zapis w chmurze aktualną wersją lokalną?",
      )
    )
      syncAccount(a, { resolve: choice });
  }

  function save() {
    if (account) {
      accountSave();
      return;
    }
    persistProfile(K, state);
    updateStorage();
  }
  function updateStorage() {
    const el = $("#storageWarning"),
      r = recovery.get(activeStorageKey());
    el.hidden = !storageError && !r;
    el.textContent = "";
    if (storageError || r?.blocked)
      el.append(
        "Nie można bezpiecznie zapisać postępów na tym urządzeniu. Wyeksportuj nowe postępy przed zamknięciem aplikacji. ",
      );
    if (r) {
      el.append(
        r.blocked
          ? "Oryginalny zapis nie został nadpisany. "
          : "Odnaleziono kopię wcześniejszego uszkodzonego zapisu. ",
      );
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-outline btn-small";
      b.dataset.action = "export-recovery";
      b.textContent = "Pobierz oryginalny zapis";
      el.append(b);
    }
  }
  function exportRecovery() {
    const key = activeStorageKey(),
      r = recovery.get(key);
    if (!r) return;
    try {
      const raw = localStorage.getItem(r.blocked ? key : r.backup);
      if (raw === null) throw Error("Brak kopii");
      const url = URL.createObjectURL(new Blob([raw], { type: "text/plain;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "JazdaPRO-odzyskiwanie-" + dayKey() + ".txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast("Pobrano oryginalny zapis. Może zawierać dane osobiste — nie publikuj go.");
    } catch (_) {
      toast("Nie udało się pobrać oryginału. Nie czyść pamięci przeglądarki.");
    }
  }
  state = guestProgress();
  function record(q, answer, persist = true) {
    if (!validAnswer(q, answer)) return;
    const r = state.records[q.id] || {
        attempts: 0,
        correct: 0,
        consecutive: 0,
        lastCorrect: false,
        review: false,
      },
      ok = answer === q.correct;
    r.attempts++;
    if (ok) {
      r.correct++;
      r.consecutive++;
      if (r.consecutive >= 2) r.review = false;
    } else {
      r.consecutive = 0;
      r.review = true;
    }
    r.lastCorrect = ok;
    state.records[q.id] = r;
    const d = dayKey();
    state.days[d] = (state.days[d] || 0) + 1;
    notePlanAnswer(q.id);
    if (persist) save();
  }
  function reviewIds() {
    return Q.filter((q) => state.records[q.id]?.review).map((q) => q.id);
  }
  function metrics() {
    const rec = Object.values(state.records),
      attempts = rec.reduce((a, r) => a + r.attempts, 0),
      correct = rec.reduce((a, r) => a + r.correct, 0),
      seen = rec.length,
      mastered = rec.filter((r) => r.lastCorrect && !r.review).length;
    let streak = 0,
      i = state.days[dayKey()] ? 0 : 1;
    for (; state.days[pastDay(i)]; i++) streak++;
    return {
      attempts,
      correct,
      seen,
      mastered,
      streak,
      accuracy: percent(correct, attempts),
      ready: Math.round((mastered / Q.length) * 100),
      errors: reviewIds().length,
    };
  }
  function categoryMetrics(c) {
    const list = Q.filter((q) => q.category === c);
    return {
      total: list.length,
      seen: list.filter((q) => state.records[q.id]).length,
      mastered: list.filter((q) => state.records[q.id]?.lastCorrect && !state.records[q.id]?.review)
        .length,
    };
  }
  function theme() {
    const dark =
      state.theme === "dark" ||
      (state.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#0d1523" : "#f5f7fb";
    $("#themeBtn").innerHTML = icon(dark ? "sun" : "moon");
    $("#themeBtn").setAttribute("aria-label", dark ? "Włącz jasny motyw" : "Włącz ciemny motyw");
  }
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", theme);
  $("#themeBtn").onclick = () => {
    state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    save();
    theme();
  };
  $("#settingsBtn").innerHTML = icon("settings");
  async function shareApp() {
    if (!location.href || location.protocol === "file:") {
      toast("Otwórz wersję online, aby ją udostępnić.");
      return;
    }
    const url = new URL("./", location.href).href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "JazdaPRO – bezpłatny pilotaż",
          text: "Trener prawa jazdy kat. B: nauka, egzamin, znaki i statystyki.",
          url,
        });
        return;
      }
    } catch (e) {
      if (e?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Skopiowano link do aplikacji.");
    } catch (_) {
      openModal(
        "Udostępnij aplikację",
        '<p>Skopiuj adres:</p><input class="premium-input" aria-label="Adres aplikacji" readonly value="' +
          esc(url) +
          '">',
      );
    }
  }
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 3200);
  }
  const btn = (label, action, style = "primary", ic = "", extra = "") =>
    '<button class="btn btn-' +
    style +
    '" data-action="' +
    action +
    '" ' +
    extra +
    ">" +
    (ic ? icon(ic) : "") +
    esc(label) +
    "</button>";
  const progress = (p) =>
    '<div class="progress-track" role="progressbar" aria-valuenow="' +
    clamp(p, 0, 100) +
    '" aria-valuemin="0" aria-valuemax="100" aria-label="Postęp"><div class="progress-fill" style="width:' +
    clamp(p, 0, 100) +
    '%"></div></div>';
  const heading = (title, sub = "") =>
    '<div class="heading"><div><h1>' +
    esc(title) +
    "</h1>" +
    (sub ? "<p>" + esc(sub) + "</p>" : "") +
    "</div></div>";
  const empty = (ic, title, p, action = "") =>
    '<div class="card empty">' +
    icon(ic) +
    "<h2>" +
    esc(title) +
    "</h2><p>" +
    esc(p) +
    "</p>" +
    action +
    "</div>";
  function navRender() {
    $("#nav").innerHTML = navs
      .map(
        ([id, label, ic]) =>
          '<button data-nav="' +
          id +
          '" class="' +
          (id === active ? "active" : "") +
          '" ' +
          (id === active ? 'aria-current="page"' : "") +
          ">" +
          icon(ic) +
          "<span>" +
          label +
          "</span></button>",
      )
      .join("");
  }
  function navigate(id, { keep = false } = {}) {
    if (!navs.some((n) => n[0] === id)) return;
    if (active === "exam" && state.exam && id !== "exam") {
      toast("Egzamin trwa dalej — czas nie jest zatrzymywany.");
    }
    active = id;
    if (!keep) {
      if (id !== "learn") learnSession = null;
      if (id !== "signs") flash = null;
      if (id !== "exam") resultId = null;
      sceneSession = null;
    }
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function actionCard(title, desc, ic, act) {
    return (
      '<button class="card action-card" data-action="' +
      act +
      '"><span class="tile-icon">' +
      icon(ic) +
      '</span><span class="tile-info"><h3>' +
      esc(title) +
      "</h3><p>" +
      esc(desc) +
      "</p></span>" +
      icon("chevron") +
      "</button>"
    );
  }
  function metricCard(ic, value, label) {
    return (
      '<article class="card metric"><span class="metric-icon">' +
      icon(ic) +
      "</span><strong>" +
      esc(value) +
      '</strong><span class="metric-label">' +
      esc(label) +
      "</span></article>"
    );
  }
  function ring(p) {
    const c = 2 * Math.PI * 47;
    return (
      '<div class="ring" aria-label="Gotowość ' +
      p +
      ' procent"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="47" fill="none" stroke="#ffffff22" stroke-width="9"/><circle cx="55" cy="55" r="47" fill="none" stroke="#69e8bb" stroke-width="9" stroke-linecap="round" stroke-dasharray="' +
      c +
      '" stroke-dashoffset="' +
      c * (1 - p / 100) +
      '"/></svg><div><strong>' +
      p +
      "%</strong><small>GOTOWOŚĆ</small></div></div>"
    );
  }
  function dashboard() {
    const m = metrics(),
      goal = 10,
      today = state.days[dayKey()] || 0,
      last = state.history[0];
    return (
      '<div class="page">' +
      '<section class="hero"><div><div class="kicker">Prawo jazdy · kat. B</div><h1>Przygotuj się do egzaminu</h1><p>320 pytań treningowych, znaki i symulator. Ucz się we własnym tempie.</p>' +
      btn(m.seen ? "Kontynuuj naukę" : "Rozpocznij naukę", "continue", "primary", "arrow") +
      '</div><div class="readiness">' +
      ring(m.ready) +
      '<div class="ring-copy"><h3>' +
      (m.ready >= 90
        ? "Blisko celu!"
        : m.ready >= 50
          ? "Jesteś na dobrej drodze"
          : "Zacznij od podstaw") +
      "</h3><p>" +
      m.mastered +
      " z " +
      Q.length +
      " pytań opanowanych. Gotowość to udział pytań opanowanych w bazie, nie prognoza wyniku WORD.</p></div></div></section>" +
      '<div class="stats-strip">' +
      metricCard("book", m.seen + "/" + Q.length, "Przerobione pytania") +
      metricCard("flame", m.streak + (m.streak === 1 ? " dzień" : " dni"), "Seria nauki") +
      metricCard("target", m.accuracy + "%", "Skuteczność") +
      metricCard("repeat", m.errors, "Do powtórki") +
      "</div>" +
      premiumEntry() +
      '<div class="row pilot-links" style="justify-content:flex-end">' +
      btn("Pomoc dla testerów", "pilot-help", "ghost", "info") +
      "</div>" +
      '<div class="dashboard-bottom"><section class="column"><div class="section-title"><h2>Wybierz tryb nauki</h2></div>' +
      actionCard("Nauka działami", "Ćwicz w swoim tempie, z wyjaśnieniami", "book", "open-learn") +
      actionCard("Symulator egzaminu", "32 pytania · 74 pkt · limit czasu", "exam", "open-exam") +
      actionCard("Znaki drogowe", "Katalog i interaktywne fiszki", "sign", "open-signs") +
      actionCard(
        "Moje błędy",
        m.errors
          ? m.errors + " pyt. czeka na powtórkę"
          : "Tutaj pojawią się pytania do powtórzenia",
        "repeat",
        "learn-errors",
      ) +
      '</section><section class="column"><h2>Dzienna aktywność</h2><div class="card column"><div class="row spread"><span class="tile-icon">' +
      icon("target") +
      '</span><span class="pill accent">Cel podstawowy</span></div><h3>' +
      today +
      " / " +
      goal +
      " odpowiedzi</h3>" +
      progress(percent(Math.min(today, goal), goal)) +
      '<p class="small">' +
      (today >= goal
        ? "Cel osiągnięty! Świetna robota."
        : "Jeszcze " + (goal - today) + " odpowiedzi do osiągnięcia celu.") +
      "</p>" +
      btn("Ucz się teraz", "continue", "outline", "arrow") +
      '</div><div class="card column"><div class="row"><span class="tile-icon">' +
      icon("trophy") +
      "</span><h3>Ostatni egzamin</h3></div>" +
      (last
        ? '<div class="row spread"><strong style="font-size:1.6rem">' +
          last.score +
          ' / 74</strong><span class="pill ' +
          (last.score >= 68 ? "good" : "bad") +
          '">' +
          (last.score >= 68 ? "ZDANY" : "NIEZDANY") +
          '</span></div><p class="small">' +
          niceDate(last.finished) +
          "</p>" +
          btn("Zobacz wynik", "history:" + esc(last.id), "outline", "chevron")
        : '<p class="muted small">Nie masz jeszcze ukończonego egzaminu.</p>' +
          btn("Rozpocznij próbny egzamin", "open-exam", "outline", "arrow")) +
      "</div></section></div>" +
      accountCard() +
      "</div>"
    );
  }
  /* Katalog znaków: kod, grupa, nazwa, opis, paragraf, grafika (rysowana z SVG). */
  const SIGNS = [
    [
      "A-5",
      "Ostrzegawcze",
      "Skrzyżowanie dróg",
      "Ostrzega o skrzyżowaniu bez znaków ustalających pierwszeństwo. Stosuj zasady ogólne.",
      "§ 5 ust. 1",
    ],
    [
      "A-8",
      "Ostrzegawcze",
      "Skrzyżowanie o ruchu okrężnym",
      "Ostrzega o skrzyżowaniu o ruchu okrężnym. Sam znak nie ustala pierwszeństwa.",
      "§ 5",
    ],
    [
      "A-11a",
      "Ostrzegawcze",
      "Próg zwalniający",
      "Ostrzega o progu zastosowanym w celu spowolnienia ruchu. Dostosuj prędkość z wyprzedzeniem.",
      "§ 7 ust. 2",
    ],
    [
      "B-34",
      "Zakazu",
      "Koniec ograniczenia prędkości",
      "Odwołuje ograniczenie wprowadzone B-33; nie znosi limitów wynikających z innych przepisów.",
      "§ 27 ust. 4",
    ],
    [
      "A-7",
      "Ostrzegawcze",
      "Ustąp pierwszeństwa",
      "Ostrzega o skrzyżowaniu z drogą z pierwszeństwem; ustąp pierwszeństwa.",
      "§ 5",
    ],
    [
      "A-1",
      "Ostrzegawcze",
      "Niebezpieczny zakręt w prawo",
      "Ostrzega o niebezpiecznym zakręcie w prawo.",
      "§ 4",
    ],
    ["A-16", "Ostrzegawcze", "Przejście dla pieszych", "Ostrzega o przejściu dla pieszych.", "§ 8"],
    [
      "A-17",
      "Ostrzegawcze",
      "Dzieci",
      "Ostrzega o miejscu szczególnie uczęszczanym przez dzieci.",
      "§ 8",
    ],
    [
      "A-30",
      "Ostrzegawcze",
      "Inne niebezpieczeństwo",
      "Ostrzega o niebezpieczeństwie innym niż określone pozostałymi znakami ostrzegawczymi. Może być uzupełniony tabliczką.",
      "§ 11",
    ],
    [
      "B-1",
      "Zakazu",
      "Zakaz ruchu w obu kierunkach",
      "Zakazuje ruchu na drodze pojazdów i innych wskazanych uczestników, z uwzględnieniem wyjątków oraz tabliczek.",
      "§ 16",
    ],
    ["B-2", "Zakazu", "Zakaz wjazdu", "Zakazuje wjazdu od strony ustawienia znaku.", "§ 17"],
    [
      "B-20",
      "Zakazu",
      "STOP",
      "Nakazuje zatrzymać pojazd przed wjazdem na drogę z pierwszeństwem i ustąpić pierwszeństwa.",
      "§ 21",
    ],
    [
      "B-21",
      "Zakazu",
      "Zakaz skręcania w lewo",
      "Zakazuje skrętu w lewo i zawracania na najbliższym skrzyżowaniu, z uwzględnieniem wyjątków oraz tabliczek.",
      "§ 22",
    ],
    [
      "B-22",
      "Zakazu",
      "Zakaz skręcania w prawo",
      "Zakazuje skrętu w prawo na najbliższym skrzyżowaniu, z uwzględnieniem wyjątków oraz tabliczek.",
      "§ 22",
    ],
    [
      "B-23",
      "Zakazu",
      "Zakaz zawracania",
      "Zakazuje zawracania do najbliższego skrzyżowania włącznie.",
      "§ 22",
    ],
    [
      "B-33",
      "Zakazu",
      "Ograniczenie prędkości",
      "Zakazuje przekraczania prędkości wskazanej na znaku (tu: 50 km/h).",
      "§ 27",
    ],
    [
      "B-35",
      "Zakazu",
      "Zakaz postoju",
      "Zakazuje postoju pojazdu; z uwzględnieniem ewentualnych informacji na znaku lub tabliczce.",
      "§ 28",
    ],
    [
      "B-36",
      "Zakazu",
      "Zakaz zatrzymywania się",
      "Zakazuje zatrzymywania pojazdu, jeżeli nie wynika ono z warunków lub przepisów ruchu.",
      "§ 28",
    ],
    [
      "C-2",
      "Nakazu",
      "Nakaz jazdy w prawo za znakiem",
      "Nakazuje ruch w prawo za znakiem.",
      "§ 35",
    ],
    ["C-4", "Nakazu", "Nakaz jazdy w lewo za znakiem", "Nakazuje ruch w lewo za znakiem.", "§ 35"],
    ["C-5", "Nakazu", "Nakaz jazdy prosto", "Nakazuje jazdę na wprost.", "§ 35"],
    [
      "C-9",
      "Nakazu",
      "Nakaz jazdy z prawej strony znaku",
      "Nakazuje przejechać z prawej strony znaku.",
      "§ 35",
    ],
    [
      "C-10",
      "Nakazu",
      "Nakaz jazdy z lewej strony znaku",
      "Nakazuje przejechać z lewej strony znaku.",
      "§ 35",
    ],
    [
      "C-12",
      "Nakazu",
      "Ruch okrężny",
      "Ruch odbywa się wokół wyspy lub placu w kierunku strzałek. Gdy znak występuje z A-7, pierwszeństwo ma ruch na skrzyżowaniu.",
      "§ 36",
    ],
    [
      "D-1",
      "Informacyjne",
      "Droga z pierwszeństwem",
      "Oznacza początek lub kontynuację drogi z pierwszeństwem.",
      "§ 43",
    ],
    [
      "D-3",
      "Informacyjne",
      "Droga jednokierunkowa",
      "Oznacza początek lub kontynuację drogi lub jezdni, na której ruch odbywa się w jednym kierunku.",
      "§ 44",
    ],
    [
      "D-6",
      "Informacyjne",
      "Przejście dla pieszych",
      "Oznacza miejsce przeznaczone do przechodzenia pieszych w poprzek drogi.",
      "§ 47",
    ],
    [
      "D-18",
      "Informacyjne",
      "Parking",
      "Miejsce postoju pojazdów lub zespołów pojazdów, co do zasady z wyłączeniem przyczep kempingowych (T-23e dopuszcza ich postój). Zwróć uwagę na tabliczki.",
      "§ 52",
    ],
    [
      "D-40",
      "Informacyjne",
      "Strefa zamieszkania",
      "Oznacza wjazd do strefy, w której piesi mają pierwszeństwo, a limit to 20 km/h. Postój tylko w miejscach wyznaczonych.",
      "§ 58; PoRD art. 11, 20, 49",
    ],
  ].map(([code, group, name, desc, source]) => ({ code, group, name, desc, source }));
  const signByCode = Object.fromEntries(SIGNS.map((s) => [s.code, s]));
  function signSvg(code) {
    let p = "",
      tri =
        '<path d="M50 8 96 87Q98 91 92 92H8Q2 91 4 87Z" fill="#db282c"/><path d="M50 24 83 82H17Z" fill="#ffe329"/>';
    const red = '<circle cx="50" cy="50" r="44" fill="#fff" stroke="#d8272b" stroke-width="10"/>';
    const blue = '<circle cx="50" cy="50" r="46" fill="#1357a4" stroke="#fff" stroke-width="2"/>';
    const square =
      '<rect x="4" y="4" width="92" height="92" rx="3" fill="#1658a3" stroke="#fff" stroke-width="2"/>';
    const up = '<path d="M50 17 26 45h15v38h18V45h15z" fill="#fff"/>';
    const walk =
      '<circle cx="52" cy="35" r="6"/><path d="m51 43-8 15 13 10 5 15m-18-25-10 23m18-38 15 11m-21-9-10 10" fill="none" stroke="#101b25" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
    switch (code) {
      case "A-5":
        p = tri + '<path d="M33 44L67 77M67 44L33 77" stroke="#17202a" stroke-width="8"/>';
        break;
      case "A-8":
        p =
          tri +
          '<g stroke="#17202a" stroke-width="5.6" fill="none"><path d="M69 62A19 19 0 0 0 51 43M43 45A19 19 0 0 0 33 67M38 74A19 19 0 0 0 67 70"/></g><path d="M41 43 54 36 54 50ZM35 78 28 64 42 65ZM70 62 61 72 75 78Z" fill="#17202a"/>';
        break;
      case "A-11a":
        p = tri + '<path d="M22 76H31Q38 55 50 55T69 76H78V82H22Z" fill="#17202a"/>';
        break;
      case "B-34":
        p =
          '<circle cx="50" cy="50" r="45" fill="white" stroke="#777" stroke-width="4"/><text x="50" y="65" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="44" fill="#777">50</text><g stroke="#323232" stroke-width="4"><path d="M15 70L70 15M20 80L80 20M30 85L85 30"/></g>';
        break;
      case "A-7":
        p =
          '<path d="M5 11H95Q98 11 96 16L54 94Q50 100 46 94L4 16Q2 11 5 11Z" fill="#d9272b"/><path d="M18 22H82L50 81Z" fill="#ffe329"/>';
        break;
      case "A-1":
        p = tri + '<path d="M43 80V59q0-24 26-24h8v13h-8q-13 0-13 12v20Z" fill="#17202a"/>';
        break;
      case "A-16":
        p = tri + walk + '<path d="M24 86h52m-44-5h36" stroke="#101b25" stroke-width="2"/>';
        break;
      case "A-17":
        p =
          tri +
          '<g fill="#111" stroke="#111" stroke-width="4" stroke-linecap="round"><circle cx="40" cy="43" r="4"/><path d="m40 49-5 14 9 10m-9-10-9 12m14-25 12 9m-15-9-9 5"/><circle cx="65" cy="50" r="3.5"/><path d="m65 56-4 12 8 9m-8-9-7 11m11-22 8 5m-11-6-10 3"/></g>';
        break;
      case "A-30":
        p = tri + '<path d="M46 34h8l-1.6 30h-4.8z" fill="#111"/><circle cx="50" cy="72" r="4.5"/>';
        break;
      case "B-1":
        p = red;
        break;
      case "B-2":
        p =
          '<circle cx="50" cy="50" r="47" fill="#d8272b" stroke="white" stroke-width="2"/><rect x="14" y="41" width="72" height="18" rx="1" fill="#fff"/>';
        break;
      case "B-20":
        p =
          '<path d="M32 3H68L97 32V68L68 97H32L3 68V32Z" fill="#d8272b" stroke="#fff" stroke-width="3"/><text x="50" y="60" font-size="27" font-family="Arial,sans-serif" font-weight="800" text-anchor="middle" fill="#fff">STOP</text>';
        break;
      case "B-21":
      case "B-22":
        p =
          red +
          '<g transform="' +
          (code === "B-22" ? "translate(100 0) scale(-1 1)" : "translate(0 0)") +
          '"><path d="M58 76V46q0-12-12-12H38V20L16 43l22 21V51h4v25z" fill="#171717"/></g><path d="M19 19l62 62" stroke="#d8272b" stroke-width="9"/>';
        break;
      case "B-23":
        p =
          red +
          '<path d="M64 77V45a15 15 0 0 0-30 0v9H23l19 23 19-23H49v-9a1 1 0 0 1 2 0v32z" fill="#171717"/><path d="M19 19l62 62" stroke="#d8272b" stroke-width="9"/>';
        break;
      case "B-33":
        p =
          red +
          '<text x="50" y="65" font-size="43" font-family="Arial,sans-serif" font-weight="700" fill="#15171b" text-anchor="middle">50</text>';
        break;
      case "B-35":
      case "B-36":
        p =
          '<circle cx="50" cy="50" r="44" fill="#1457a0" stroke="#d8272b" stroke-width="10"/><path d="m19 19 62 62" stroke="#d8272b" stroke-width="10"/>' +
          (code === "B-36" ? '<path d="m81 19-62 62" stroke="#d8272b" stroke-width="10"/>' : "");
        break;
      case "C-2":
        p = blue + '<path d="M32 82V43q0-12 12-12h14V18l24 23-24 23V50H51v32z" fill="#fff"/>';
        break;
      case "C-4":
        p =
          blue +
          '<g transform="translate(100 0) scale(-1 1)"><path d="M32 82V43q0-12 12-12h14V18l24 23-24 23V50H51v32z" fill="#fff"/></g>';
        break;
      case "C-5":
        p = blue + up;
        break;
      case "C-9":
        p = blue + '<path d="m25 18 42 39 1-17 19 39-41-14 16-2L18 27z" fill="#fff"/>';
        break;
      case "C-10":
        p =
          blue +
          '<g transform="translate(100 0) scale(-1 1)"><path d="m25 18 42 39 1-17 19 39-41-14 16-2L18 27z" fill="#fff"/></g>';
        break;
      case "C-12":
        p =
          blue +
          [0, 120, 240]
            .map(
              (a) =>
                '<g transform="rotate(' +
                a +
                ' 50 50)"><path d="M78 50A28 28 0 0 0 54 22" fill="none" stroke="white" stroke-width="8"/><path d="M40 22 58 11 58 33Z" fill="white"/></g>',
            )
            .join("");
        break;
      case "D-1":
        p =
          '<path d="m50 3 47 47-47 47L3 50Z" fill="#fff" stroke="#171717" stroke-width="2"/><path d="m50 14 36 36-36 36-36-36z" fill="#ffdd22" stroke="#171717" stroke-width="1"/>';
        break;
      case "D-3":
        p = square + up;
        break;
      case "D-6":
        p =
          square +
          '<path d="M50 12 89 83H11z" fill="white"/><g transform="translate(6 -5) scale(.9)">' +
          walk +
          '</g><g fill="#111"><path d="m17 84 8-8h8l-5 8zm17 0 5-8h8l-2 8zm19 0v-8h8l3 8zm19 0-5-8h8l8 8z"/></g>';
        break;
      case "D-18":
        p =
          square +
          '<text x="50" y="79" font-family="Arial,sans-serif" font-weight="700" font-size="79" text-anchor="middle" fill="white">P</text>';
        break;
      case "D-40":
        p =
          '<rect x="2" y="13" width="96" height="74" rx="2" fill="#1658a3" stroke="#fff" stroke-width="2"/><g stroke="white" fill="none" stroke-width="3"><path d="M8 50 22 38 36 50v25H8zM15 75V61h10v14"/><path d="m55 68 4-9h22l6 9v9H55zM59 77v4m24-4v4"/><circle cx="51" cy="35" r="4" fill="white"/><path d="m51 42-5 11-2 12m2-12 10 10m-5-21 7 11m-7-10-8 8"/><circle cx="38" cy="69" r="3.5" fill="white"/></g>';
        break;
      default:
        p =
          square +
          '<text x="50" y="60" text-anchor="middle" fill="#fff" font-size="15">' +
          esc(code) +
          "</text>";
    }
    return (
      '<svg class="sign-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="Grafika znaku ' +
      esc(code) +
      '" role="img">' +
      p +
      "</svg>"
    );
  }
  function diagram(code) {
    if (signByCode[code]) return signSvg(code);
    const car = (x, y, r, fill) =>
      '<g transform="translate(' +
      x +
      " " +
      y +
      ") rotate(" +
      r +
      ')"><rect x="-13" y="-25" width="26" height="50" rx="8" fill="' +
      fill +
      '" stroke="#123140" stroke-width="1.5"/><path d="M-9-12H9L7-5H-7ZM-8 7H8v8H-8z" fill="#d9e7ee"/><path d="M-10-21h5m10 0h5" stroke="#fff6ad" stroke-width="3"/></g>';
    const arrow = (x, y, r, fill) =>
      '<g transform="translate(' +
      x +
      " " +
      y +
      ") rotate(" +
      r +
      ')"><path d="M0 13V-15m-8 8 8-8 8 8" stroke="' +
      fill +
      '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>';
    let content = "";
    if (code === "cross" || code === "jam") {
      content =
        '<rect width="360" height="200" fill="#b9d5bc"/><path d="M142 0h76v200h-76zM0 62h360v76H0z" fill="#5b6872"/><path d="M180 0v62m0 76v62M0 100h142m76 0h142" stroke="#f5f2d5" stroke-width="2" stroke-dasharray="11 9"/>' +
        car(198, 166, 0, "#3d9fe8") +
        arrow(198, 125, 0, "#a4d5ff") +
        (code === "cross"
          ? car(296, 84, -90, "#efb33d") + arrow(252, 84, -90, "#ffe6ad")
          : car(198, 25, 0, "#e97260") + car(198, 75, 0, "#efb33d") + car(198, 125, 0, "#d4d7db"));
    } else if (code === "zebra") {
      content =
        '<rect width="360" height="200" fill="#b9d5bc"/><rect x="0" y="42" width="360" height="116" fill="#596772"/><path d="M0 100H360" stroke="#f4efda" stroke-width="2" stroke-dasharray="12 10"/><g fill="#fff"><path d="M155 45h39v10h-39zm0 20h39v10h-39zm0 20h39v10h-39zm0 20h39v10h-39zm0 20h39v10h-39zm0 20h39v10h-39z"/></g>' +
        car(85, 127, 90, "#3d9fe8") +
        '<circle cx="175" cy="26" r="9" fill="#334455"/><path d="M175 36v20m-10-9 10 4 9-5m-9 10-7 12m7-12 8 12" stroke="#17243a" stroke-width="4" stroke-linecap="round"/>';
    } else if (code === "highway") {
      content =
        '<rect width="360" height="200" fill="#bad4bd"/><rect x="0" y="35" width="360" height="130" fill="#5b6872"/><path d="M0 100h360" stroke="#f1eedb" stroke-width="2" stroke-dasharray="14 12"/>' +
        car(85, 131, 90, "#3d9fe8") +
        car(286, 131, 90, "#e7b14d") +
        '<path d="M120 133h130m-130-9v18m130-18v18" stroke="#fff" stroke-width="2"/><text x="185" y="119" font-size="14" font-weight="700" text-anchor="middle" fill="white">odstęp</text>' +
        arrow(178, 72, 90, "#e8e8d8");
    } else if (code === "redlight" || code === "arrowlight") {
      content =
        '<rect width="360" height="200" fill="#dce8ee"/><rect x="174" y="120" width="12" height="74" fill="#778694"/><rect x="132" y="10" width="96" height="152" rx="15" fill="#273740"/><circle cx="180" cy="37" r="18" fill="#f3413e"/><circle cx="180" cy="84" r="18" fill="#5b4c29"/><circle cx="180" cy="131" r="18" fill="#244c37"/>' +
        (code === "arrowlight"
          ? '<rect x="237" y="101" width="56" height="56" rx="9" fill="#23343b"/><path d="M249 129h31m-12-10 12 10-12 10" stroke="#5bf197" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
          : "");
    } else if (code === "roundabout") {
      content =
        '<rect width="360" height="200" fill="#b9d5bc"/><path d="M145 0h70v200h-70zM0 65h360v70H0z" fill="#5b6872"/><circle cx="180" cy="100" r="76" fill="#5b6872"/><circle cx="180" cy="100" r="43" fill="#83b78a"/>' +
        car(202, 177, 0, "#3d9fe8") +
        car(119, 100, 180, "#e9b23e") +
        '<path d="M230 35 248 35 239 52Z" fill="#ffe329" stroke="#d8272b" stroke-width="3"/><path d="M238 63v-11" stroke="#7b858d" stroke-width="2"/>';
    } else if (
      ["P-2", "P-3", "P-4", "P-21", "P-12", "P-13", "P-10", "P-11", "P-8"].includes(code)
    ) {
      const solid = (x) => '<path d="M' + x + ' 12V188" stroke="white" stroke-width="5"/>';
      const dashed = (x) =>
        '<path d="M' + x + ' 12V188" stroke="white" stroke-width="5" stroke-dasharray="24 17"/>';
      content =
        '<rect width="360" height="200" fill="#5b6872"/><path d="M60 0v200m240-200v200" stroke="#dce2e5" stroke-width="2"/>';
      if (code === "P-2") content += solid(180);
      if (code === "P-3") content += solid(172) + dashed(188);
      if (code === "P-4") content += solid(172) + solid(188);
      if (code === "P-21")
        content +=
          '<path d="M180 16 243 186H117Z" fill="none" stroke="white" stroke-width="4"/><clipPath id="markArea"><path d="M180 21 239 182H121Z"/></clipPath><g clip-path="url(#markArea)" stroke="white" stroke-width="6">' +
          Array.from(
            { length: 10 },
            (_, i) => '<path d="M100 ' + (i * 28 - 80) + 'l160 160"/>',
          ).join("") +
          "</g>";
      if (code === "P-12")
        content += '<path d="M60 100H180" stroke="white" stroke-width="10"/>' + dashed(180);
      if (code === "P-13")
        content +=
          Array.from(
            { length: 4 },
            (_, i) => '<path d="M' + (65 + i * 29) + ' 88h24l-12 26Z" fill="white"/>',
          ).join("") + dashed(180);
      if (code === "P-10")
        content += Array.from(
          { length: 11 },
          (_, i) => '<rect x="' + (65 + i * 22) + '" y="72" width="12" height="58" fill="white"/>',
        ).join("");
      if (code === "P-11")
        content += Array.from(
          { length: 10 },
          (_, i) =>
            '<rect x="' +
            (66 + i * 24) +
            '" y="65" width="13" height="13" fill="white"/><rect x="' +
            (66 + i * 24) +
            '" y="123" width="13" height="13" fill="white"/>',
        ).join("");
      if (code === "P-8")
        content += dashed(180) + '<path d="M120 43 90 83h20v73h20V83h20Z" fill="white"/>';
    } else return "";
    return (
      '<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schemat sytuacji drogowej">' +
      content +
      "</svg>"
    );
  }
  function visual(q) {
    return q.visual ? '<div class="question-visual">' + diagram(q.visual) + "</div>" : "";
  }
  function options(q, selection = null, feedback = false, disabled = false) {
    return (
      '<div class="column">' +
      q.options
        .map((o, i) => {
          const cl = feedback
            ? i === q.correct
              ? "correct"
              : i === selection
                ? "incorrect"
                : ""
            : i === selection
              ? "selected"
              : "";
          return (
            '<button class="choice ' +
            cl +
            '" data-action="answer:' +
            i +
            '" ' +
            (feedback || disabled ? "disabled" : "") +
            ' aria-pressed="' +
            (selection === i) +
            '"><span class="letter">' +
            (q.type === "basic" ? (i === 0 ? "T" : "N") : "ABC"[i]) +
            '</span><span class="text">' +
            esc(o) +
            "</span>" +
            (feedback && i === q.correct
              ? icon("check")
              : feedback && i === selection
                ? icon("x")
                : "") +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }
  function legal(q) {
    const link =
      typeof q.sourceUrl === "string" && /^https:\/\//.test(q.sourceUrl)
        ? ' · <a href="' +
          esc(q.sourceUrl) +
          '" target="_blank" rel="noopener noreferrer">Źródło</a>'
        : "";
    return '<span class="source">Podstawa: ' + esc(q.source) + link + "</span>";
  }
  function learnHome() {
    const m = metrics();
    return (
      '<div class="page">' +
      heading("Nauka", "Wybierz dział i ucz się bez presji czasu.") +
      '<div class="review-banner">' +
      icon("repeat") +
      '<div class="review-info"><h3>Moje błędy · ' +
      m.errors +
      "</h3><p>Odpowiedz poprawnie 2 razy z rzędu, aby usunąć pytanie z powtórek.</p></div>" +
      btn("Powtórz", "learn-errors", "outline", "", m.errors ? "" : "disabled") +
      '</div><div class="grid grid-fluent">' +
      actionCard(
        "Wszystkie pytania",
        Q.length + " pytań · losowa kolejność",
        "layers",
        "learn-all",
      ) +
      actionCard(
        "Trudne pytania",
        "Pytania za 3 punkty i wymagające powtórki",
        "target",
        "learn-hard",
      ) +
      '</div><div class="section-title"><h2>Działy tematyczne</h2></div><div class="grid grid-fluent">' +
      cats
        .map((c) => {
          let i = [
              "Pierwszeństwo przejazdu",
              "Znaki i sygnały",
              "Prędkość i hamowanie",
              "Pierwsza pomoc",
              "Budowa i obsługa pojazdu",
              "Bezpieczna jazda",
            ].indexOf(c),
            m = categoryMetrics(c);
          return (
            '<button class="card category" data-action="learn-cat:' +
            cats.indexOf(c) +
            '"><div class="row"><span class="tile-icon">' +
            icon(catIcons[i] || "book") +
            "</span><div><h3>" +
            esc(c) +
            "</h3><small>" +
            m.total +
            " pytań</small></div>" +
            icon("chevron", 17) +
            "</div>" +
            progress(percent(m.mastered, m.total)) +
            '<span class="count">' +
            m.mastered +
            " / " +
            m.total +
            " opanowanych</span></button>"
          );
        })
        .join("") +
      "</div></div>"
    );
  }
  function startLearning(mode) {
    let ids, title;
    if (mode === "errors") {
      ids = shuffle(reviewIds());
      title = "Moje błędy";
    } else if (mode === "hard") {
      ids = shuffle(
        Q.filter((q) => q.points === 3 || state.records[q.id]?.review).map((q) => q.id),
      );
      title = "Trudne pytania";
    } else if (mode === "all") {
      ids = shuffle(Q.map((q) => q.id));
      title = "Wszystkie pytania";
    } else {
      ids = shuffle(Q.filter((q) => q.category === mode).map((q) => q.id));
      title = mode;
    }
    // Nieprzerobione pytania najpierw, a w powtórkach nie sortuj po przerobieniu.
    if (mode !== "errors")
      ids.sort((a, b) => Number(!!state.records[a]) - Number(!!state.records[b]));
    state.lastCategory = mode;
    save();
    learnSession = { mode, title, ids, index: 0, answer: null, corr: 0, done: false };
    active = "learn";
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function learnView() {
    const s = learnSession;
    if (!s) return learnHome();
    const planned = s.mode === "premium-plan",
      backLabel = planned ? "Wróć do planu" : "Wróć do nauki",
      backAction = planned ? "premium-open:plan" : "end-learn";
    if (!s.ids.length)
      return (
        '<div class="page">' +
        btn("Wróć do nauki", "end-learn", "ghost", "back") +
        empty(
          "check",
          "Brak pytań do powtórki",
          "Nie masz aktualnie żadnych błędów do utrwalenia. Wybierz inny tryb.",
          btn("Wybierz dział", "end-learn", "primary"),
        ) +
        "</div>"
      );
    if (s.done)
      return (
        '<div class="page">' +
        empty(
          "trophy",
          planned ? "Plan zakończony" : "Sesja zakończona",
          s.corr +
            " z " +
            s.ids.length +
            " odpowiedzi poprawnych (" +
            percent(s.corr, s.ids.length) +
            "%). Do powtórki: " +
            reviewIds().length +
            ".",
          '<div class="quiz-actions">' +
            (planned
              ? btn("Wróć do planu", "premium-open:plan", "primary", "back")
              : btn("Powtórz sesję", "restart-learn", "primary", "repeat") +
                btn("Wybierz dział", "end-learn", "outline", "back")) +
            "</div>",
        ) +
        "</div>"
      );
    const q = byId[s.ids[s.index]],
      answered = s.answer !== null,
      ok = s.answer === q.correct,
      r = state.records[q.id];
    return (
      '<div class="page"><div class="heading">' +
      btn(backLabel, backAction, "ghost", "back") +
      '<strong class="small">' +
      esc(s.title) +
      '</strong></div><section class="card quiz-card"><div class="quiz-top"><strong>Pytanie ' +
      (s.index + 1) +
      " z " +
      s.ids.length +
      '</strong><span class="pill accent">' +
      q.points +
      " pkt</span></div>" +
      progress(percent(s.index + (answered ? 1 : 0), s.ids.length)) +
      '<div class="q-info"><span class="pill">' +
      esc(q.category) +
      "</span>" +
      (r?.review ? '<span class="pill warn">Do powtórki ' + r.consecutive + "/2</span>" : "") +
      "</div><h2>" +
      esc(q.question) +
      "</h2>" +
      visual(q) +
      options(q, s.answer, answered, false) +
      (answered
        ? '<div class="feedback ' +
          (ok ? "good" : "bad") +
          '" role="status"><strong>' +
          icon(ok ? "check" : "x") +
          " " +
          (ok ? "Poprawna odpowiedź" : "Niepoprawna odpowiedź") +
          "</strong><div><strong>Dlaczego?</strong><p>" +
          esc(q.explanation) +
          "</p></div>" +
          legal(q) +
          (r?.review
            ? '<p class="small">Do usunięcia z błędów: ' +
              (2 - r.consecutive) +
              " kolejne poprawne odpowiedzi.</p>"
            : "") +
          "</div>" +
          btn(
            s.index === s.ids.length - 1 ? "Zakończ sesję" : "Następne pytanie",
            "next-learn",
            "primary",
            "arrow",
          )
        : '<p class="small">Wybierz jedną odpowiedź.</p>') +
      "</section></div>"
    );
  }
  function learnAnswer(i) {
    const s = learnSession;
    if (!s || s.done || s.answer !== null) return;
    const q = byId[s.ids[s.index]];
    if (!validAnswer(q, i)) return;
    s.answer = i;
    if (i === q.correct) s.corr++;
    record(q, i);
    render();
  }
  function nextLearn() {
    if (!learnSession || learnSession.answer === null) return;
    const s = learnSession;
    if (s.index + 1 === s.ids.length) s.done = true;
    else {
      s.index++;
      s.answer = null;
    }
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  /* Egzamin: rozkład wg § 19 rozporządzenia (20 podstawowych + 12 specjalistycznych). */

  function validExamIds(ids) {
    if (
      !Array.isArray(ids) ||
      ids.length !== 32 ||
      new Set(ids).size !== 32 ||
      ids.some((id) => !byId[id])
    )
      return false;
    return ["basic", "special"].every((type) =>
      [1, 2, 3].every(
        (p) =>
          ids.filter(
            (id, i) =>
              byId[id].type === type &&
              byId[id].points === p &&
              (type === "basic" ? i < 20 : i >= 20),
          ).length === quotas[type][p],
      ),
    );
  }
  function generateExam() {
    let ids = [];
    for (const type of ["basic", "special"]) {
      let group = [];
      for (const points of [3, 2, 1]) {
        const pool = Q.filter((q) => q.type === type && q.points === points);
        if (pool.length < quotas[type][points])
          throw new Error("Za mało pytań w grupie " + type + " / " + points + " pkt.");
        group.push(
          ...shuffle(pool)
            .slice(0, quotas[type][points])
            .map((q) => q.id),
        );
      }
      ids.push(...shuffle(group));
    }
    return ids;
  }
  function newExam() {
    try {
      const ids = generateExam(),
        now = Date.now();
      state.exam = {
        ids,
        index: 0,
        answers: [],
        phase: "read",
        selected: null,
        started: now,
        deadline: now + 20000,
      };
      resultId = null;
      save();
      active = "exam";
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (e) {
      toast(e.message);
    }
  }
  function changeExamPhase(anchor = Date.now()) {
    if (!state.exam || state.exam.phase !== "read") return;
    state.exam.phase = "answer";
    state.exam.deadline = anchor + 15000;
    save();
  }
  function advanceExam(anchor = Date.now()) {
    const e = state.exam;
    if (!e || e.phase !== "answer") return;
    const q = byId[e.ids[e.index]],
      a = e.selected;
    e.answers.push({ qid: q.id, answer: a });
    if (a !== null) record(q, a, false);
    e.index++;
    if (e.index === e.ids.length) {
      const score = e.answers.reduce(
          (n, a) => n + (byId[a.qid].correct === a.answer ? byId[a.qid].points : 0),
          0,
        ),
        h = {
          id: "e-" + e.started + "-" + Math.random().toString(36).slice(2, 7),
          started: e.started,
          finished: Math.max(e.started, anchor),
          score,
          answers: e.answers,
        };
      state.history.unshift(h);
      state.history = state.history.slice(0, HISTORY_LIMIT);
      state.exam = null;
      resultId = h.id;
      save();
      if (active !== "exam") toast("Egzamin zakończony. Wynik znajdziesz w statystykach.");
      return;
    }
    const next = byId[e.ids[e.index]];
    e.selected = null;
    e.phase = next.type === "basic" ? "read" : "answer";
    e.deadline = anchor + (next.type === "basic" ? 20000 : 50000);
    save();
  }
  function examTick(draw = true) {
    let change = false,
      now = Date.now();
    while (state.exam && now >= state.exam.deadline) {
      const e = state.exam,
        anchor = e.deadline;
      if (e.phase === "read") changeExamPhase(anchor);
      else advanceExam(anchor);
      change = true;
    }
    if (change && draw && active === "exam") {
      render();
      return;
    }
    if (change && draw && active === "start") {
      render();
      return;
    }
    if (state.exam && active === "exam") {
      const e = state.exam,
        n = Math.max(0, Math.ceil((e.deadline - now) / 1000)),
        limit = e.phase === "read" ? 20 : byId[e.ids[e.index]].type === "basic" ? 15 : 50;
      const t = $("#timerNum"),
        bar = $("#timerBar"),
        wrap = $("#timerWrap");
      if (t) t.textContent = String(n).padStart(2, "0") + " s";
      if (bar) bar.style.width = clamp((100 * (e.deadline - now)) / (limit * 1000), 0, 100) + "%";
      if (wrap) wrap.classList.toggle("urgent", n <= 5);
      if (bar?.parentElement) bar.parentElement.classList.toggle("urgent", n <= 5);
    }
  }
  function examHome() {
    return (
      '<div class="page">' +
      heading("Egzamin teoretyczny", "Symulacja zasad egzaminu państwowego WORD.") +
      '<div class="exam-overview"><div class="card column"><div class="row"><span class="tile-icon">' +
      icon("exam") +
      '</span><span class="pill accent">Kategoria B</span></div><h2>Sprawdź, czy jesteś gotowy</h2><p class="muted">Losowany zestaw z autorskiej bazy. Odpowiedzi nie są oceniane w trakcie egzaminu — zobaczysz je dopiero na końcu.</p><div class="grid grid-2">' +
      metricCard("layers", 32, "Pytania") +
      metricCard("trophy", "68/74", "Próg zaliczenia") +
      "</div>" +
      btn("Rozpocznij egzamin", "start-exam", "primary", "arrow") +
      '</div><div class="card column"><h2>Zasady egzaminu</h2><div class="exam-rules"><div class="rule"><span class="tile-icon">' +
      icon("clock") +
      '</span><div><strong>20 pytań TAK/NIE</strong><p>20 s na zapoznanie się + 15 s na odpowiedź</p></div></div><div class="rule"><span class="tile-icon">' +
      icon("clock") +
      '</span><div><strong>12 pytań A/B/C</strong><p>50 s na przeczytanie i wybór odpowiedzi</p></div></div><div class="rule"><span class="tile-icon">' +
      icon("target") +
      '</span><div><strong>1, 2 lub 3 punkty</strong><p>Wysoka, średnia i niska waga. Zawsze 74 pkt maks.</p></div></div><div class="rule"><span class="tile-icon">' +
      icon("shield") +
      '</span><div><strong>Bez cofania pytań</strong><p>Po przejściu dalej odpowiedź jest ostateczna. Brak odpowiedzi = 0 pkt.</p></div></div></div><p class="small">Limit ustawowy egzaminu wynosi 25 minut. W tej symulacji czas wyznaczają limity poszczególnych pytań. Czas biegnie także po zmianie zakładki lub uśpieniu urządzenia.</p></div></div></div>'
    );
  }
  function examView() {
    const e = state.exam;
    if (!e) {
      const h = resultId && state.history.find((x) => x.id === resultId);
      return h ? resultView(h) : examHome();
    }
    const q = byId[e.ids[e.index]],
      reading = e.phase === "read",
      n = Math.max(0, Math.ceil((e.deadline - Date.now()) / 1000)),
      limit = reading ? 20 : q.type === "basic" ? 15 : 50;
    return (
      '<div class="page"><div class="heading"><div><h1>Egzamin w toku</h1><p>Nie można wrócić do poprzedniego pytania.</p></div>' +
      btn("Przerwij", "cancel-exam", "outline", "x") +
      '</div><section class="card quiz-card"><div class="quiz-top"><strong>Pytanie ' +
      (e.index + 1) +
      ' z 32</strong><div class="timer ' +
      (n <= 5 ? "urgent" : "") +
      '" id="timerWrap">' +
      icon("clock") +
      '<span id="timerNum">' +
      String(n).padStart(2, "0") +
      " s</span></div></div>" +
      progress(percent(e.index, 32)) +
      '<div class="timer-track ' +
      (n <= 5 ? "urgent" : "") +
      '"><div id="timerBar" style="width:' +
      clamp((n / limit) * 100, 0, 100) +
      '%"></div></div><div class="q-info"><span class="pill accent">' +
      (q.type === "basic" ? "Podstawowe · TAK/NIE" : "Specjalistyczne · A/B/C") +
      '</span><span class="pill">' +
      q.points +
      ' pkt</span><span class="pill ' +
      (reading ? "warn" : "good") +
      '">' +
      (reading ? "Zapoznaj się z pytaniem" : "Czas na odpowiedź") +
      "</span></div><h2>" +
      esc(q.question) +
      "</h2>" +
      visual(q) +
      options(q, e.selected, false, reading) +
      (reading
        ? '<p class="small">Odpowiedzi odblokują się po zakończeniu czytania. Możesz przejść do odpowiedzi wcześniej.</p>' +
          btn("Przejdź do odpowiedzi", "exam-read", "primary", "arrow")
        : '<p class="small">Wybór możesz zmienić przed zatwierdzeniem lub upływem czasu.</p>' +
          btn(
            e.index === 31 ? "Zakończ egzamin" : "Zatwierdź i przejdź dalej",
            "exam-next",
            "primary",
            "arrow",
          )) +
      "</section></div>"
    );
  }
  function resultView(h) {
    const pass = h.score >= 68,
      wrong = h.answers.filter((a) => a.answer !== byId[a.qid].correct),
      correct = h.answers.length - wrong.length;
    return (
      '<div class="page">' +
      heading("Wynik egzaminu") +
      '<section class="card result-hero ' +
      (pass ? "pass" : "fail") +
      '"><span class="result-icon">' +
      icon(pass ? "trophy" : "target") +
      '</span><span class="pill ' +
      (pass ? "good" : "bad") +
      '">' +
      (pass ? "ZDANY" : "NIEZDANY") +
      '</span><div class="result-score">' +
      h.score +
      ' <small>/ 74 pkt</small></div><p class="muted">' +
      (pass
        ? "Gratulacje! Próg zaliczenia osiągnięty."
        : "Do zaliczenia zabrakło " + (68 - h.score) + " pkt.") +
      '</p><div style="width:min(100%,400px)">' +
      progress(percent(h.score, 74)) +
      '</div><p class="small">Próg 68 pkt · czas ' +
      duration(h.finished - h.started) +
      '</p><div class="quiz-actions">' +
      btn("Nowy egzamin", "start-exam", "primary", "repeat") +
      btn("Moje błędy", "learn-errors", "outline", "book") +
      '</div></section><div class="grid grid-2">' +
      metricCard("check", correct + "/32", "Poprawne odpowiedzi") +
      metricCard("x", wrong.length + "/32", "Błędne lub bez odpowiedzi") +
      '</div><section class="card column"><div class="card-head"><div><h2>Analiza błędów</h2><p>' +
      wrong.length +
      " pytań do przejrzenia</p></div></div>" +
      (wrong.length
        ? wrong
            .map((a) => {
              const q = byId[a.qid];
              return (
                '<article class="error-item"><div class="row spread"><span class="pill bad">−' +
                q.points +
                ' pkt</span><span class="small">' +
                esc(q.category) +
                "</span></div><h3>" +
                esc(q.question) +
                "</h3>" +
                visual(q) +
                '<p class="answer-wrong"><strong>Twoja odpowiedź:</strong> ' +
                esc(a.answer === null ? "Brak odpowiedzi" : q.options[a.answer]) +
                '</p><p class="answer-good"><strong>Poprawna:</strong> ' +
                esc(q.options[q.correct]) +
                "</p><p><strong>Dlaczego?</strong> " +
                esc(q.explanation) +
                '</p><p class="small">' +
                esc(q.source) +
                "</p></article>"
              );
            })
            .join("")
        : '<p class="muted">Wszystkie odpowiedzi poprawne — świetna robota!</p>') +
      "</section>" +
      btn("Wróć do statystyk", "open-stats", "outline", "chart") +
      "</div>"
    );
  }
  function filteredSigns() {
    let q = signQuery.trim().toLocaleLowerCase("pl");
    return SIGNS.filter(
      (s) =>
        (signFilter === "all" || s.group === signFilter) &&
        (!q || [s.code, s.name, s.desc].some((t) => t.toLocaleLowerCase("pl").includes(q))),
    );
  }
  function signTiles() {
    let list = filteredSigns();
    return list.length
      ? list
          .map(
            (s) =>
              '<button class="sign-card" data-action="sign:' +
              s.code +
              '">' +
              signSvg(s.code) +
              "<small>" +
              s.code +
              "</small><h3>" +
              esc(s.name) +
              "</h3></button>",
          )
          .join("")
      : '<div class="card empty" style="grid-column:1/-1"><h3>Nie znaleziono znaków</h3><p>Zmień wyszukiwane hasło lub kategorię.</p></div>';
  }
  function signsView() {
    if (flash) return flashView();
    return (
      '<div class="page">' +
      heading("Znaki drogowe", "Poznaj nazwy, znaczenie i kształty znaków.") +
      '<div class="card column"><div class="row spread"><div><h2>Fiszki znaków</h2><p class="small">Sprawdź się: rozpoznaj znak, potem odkryj odpowiedź.</p></div><span class="tile-icon">' +
      icon("layers") +
      "</span></div>" +
      btn("Rozpocznij fiszki", "start-flash", "primary", "arrow") +
      '</div><div class="search">' +
      icon("search") +
      '<input type="search" id="signSearch" placeholder="Szukaj po nazwie lub kodzie…" aria-label="Wyszukaj znak drogowy" value="' +
      esc(signQuery) +
      '"></div><div class="filters" aria-label="Kategorie znaków">' +
      ["all", "Ostrzegawcze", "Zakazu", "Nakazu", "Informacyjne"]
        .map(
          (f, i) =>
            '<button class="filter ' +
            (signFilter === f ? "active" : "") +
            '" data-action="filter:' +
            i +
            '" aria-pressed="' +
            (signFilter === f) +
            '">' +
            esc(f === "all" ? "Wszystkie" : f) +
            "</button>",
        )
        .join("") +
      '</div><div class="section-title"><h2>Katalog</h2><span class="small" id="signCount">' +
      filteredSigns().length +
      ' znaków</span></div><div class="sign-grid" id="signGrid">' +
      signTiles() +
      '</div><p class="small">Grafiki SVG są uproszczonymi ilustracjami edukacyjnymi znaków, nie wzorami do druku ani oznakowania dróg.</p></div>'
    );
  }
  function flashView() {
    const s = signByCode[flash.ids[flash.index]];
    return (
      '<div class="page">' +
      btn("Wróć do katalogu", "end-flash", "ghost", "back") +
      '<div class="card quiz-card"><div class="quiz-top"><strong>Fiszka ' +
      (flash.index + 1) +
      " z " +
      flash.ids.length +
      '</strong><span class="pill accent">' +
      (flash.flipped ? "Odpowiedź" : "Rozpoznaj znak") +
      "</span></div>" +
      progress(percent(flash.index + 1, flash.ids.length)) +
      '<button class="flip-card" data-action="flip" aria-label="' +
      (flash.flipped ? "Pokaż grafikę znaku" : "Odkryj odpowiedź") +
      '">' +
      (flash.flipped
        ? '<span class="pill">' +
          esc(s.code) +
          "</span><h2>" +
          esc(s.name) +
          "</h2><p>" +
          esc(s.desc) +
          '</p><span class="small">' +
          esc(s.source) +
          '</span><p class="muted small">Dotknij, aby wrócić do znaku.</p>'
        : signSvg(s.code) +
          '<h3>Co oznacza ten znak?</h3><p class="small">Dotknij, aby odwrócić fiszkę.</p>') +
      '</button><div class="flash-control">' +
      btn("Poprzednia", "prev-flash", "outline", "back", flash.index === 0 ? "disabled" : "") +
      btn(
        flash.index === flash.ids.length - 1 ? "Zakończ" : "Następna",
        "next-flash",
        "primary",
        "arrow",
      ) +
      "</div></div></div>"
    );
  }
  function statsView() {
    const m = metrics(),
      hist = state.history,
      passed = hist.filter((h) => h.score >= 68).length,
      best = hist.length ? Math.max(...hist.map((h) => h.score)) : "—";
    return (
      '<div class="page">' +
      heading("Statystyki", "Monitoruj postępy i wyniki egzaminów.") +
      btn("Zaawansowana analiza · Premium", "premium-open:analytics", "outline", "chart") +
      '<div class="stats-strip">' +
      metricCard("book", m.attempts, "Udzielone odpowiedzi") +
      metricCard("target", m.accuracy + "%", "Skuteczność") +
      metricCard("trophy", hist.length, "Zapisane egzaminy") +
      metricCard("check", m.mastered + "/" + Q.length, "Opanowane pytania") +
      '</div><div class="stats-page-grid grid"><section class="card column"><div class="card-head"><div><h2>Postępy w działach</h2><p>Opanowane = ostatnia odpowiedź poprawna i brak aktywnej powtórki.</p></div></div><div class="stats-bars">' +
      cats
        .map((c) => {
          let m = categoryMetrics(c);
          return (
            '<div><div class="row spread"><strong>' +
            esc(c) +
            '</strong><span class="small">' +
            m.mastered +
            "/" +
            m.total +
            "</span></div>" +
            progress(percent(m.mastered, m.total)) +
            "</div>"
          );
        })
        .join("") +
      '</div></section><section class="card column"><div class="card-head"><div><h2>Aktywność</h2><p>Ostatnie 7 dni · ' +
      m.streak +
      ' dni serii</p></div><span class="tile-icon">' +
      icon("flame") +
      '</span></div><div class="day-grid">' +
      Array.from({ length: 7 }, (_, i) => {
        let n = 6 - i,
          d = new Date();
        d.setDate(d.getDate() - n);
        let count = state.days[dayKey(d)] || 0;
        return (
          '<div class="day ' +
          (count ? "active" : "") +
          '"><strong>' +
          d.toLocaleDateString("pl-PL", { weekday: "short" }).replace(".", "") +
          '</strong><span title="' +
          count +
          ' odpowiedzi">' +
          (count ? icon("check", 18) : "–") +
          "</span><small>" +
          count +
          "</small></div>"
        );
      }).join("") +
      '</div><p class="small">Seria obejmuje kolejne dni z przynajmniej jedną odpowiedzią. Nauka i egzaminy są liczone razem.</p><div class="row spread"><span>Najlepszy wynik (ostatnie 50)</span><strong>' +
      best +
      (hist.length ? " / 74" : "") +
      '</strong></div><div class="row spread"><span>Zdane egzaminy (ostatnie 50)</span><strong>' +
      passed +
      " / " +
      hist.length +
      '</strong></div></section></div><section class="card column"><div class="card-head"><div><h2>Historia egzaminów</h2><p>Zapisano ' +
      hist.length +
      " ukończonych prób (maks. 50)</p></div></div>" +
      (hist.length
        ? hist
            .map(
              (h) =>
                '<button class="history-item" data-action="history:' +
                esc(h.id) +
                '" style="border-top:0;border-left:0;border-right:0;background:transparent;color:var(--ink);text-align:left;width:100%"><div class="meta"><strong>' +
                h.score +
                " / 74 pkt</strong><span>" +
                niceDate(h.finished) +
                " · " +
                duration(h.finished - h.started) +
                '</span></div><span class="pill ' +
                (h.score >= 68 ? "good" : "bad") +
                '">' +
                (h.score >= 68 ? "ZDANY" : "NIEZDANY") +
                "</span>" +
                icon("chevron", 17) +
                "</button>",
            )
            .join("")
        : '<p class="muted">Po pierwszym egzaminie pojawi się tutaj Twój wynik i analiza błędów.</p>' +
          btn("Przejdź do egzaminu", "open-exam", "outline", "arrow")) +
      "</section>" +
      btn("Zarządzaj danymi", "settings", "outline", "settings") +
      "</div>"
    );
  }
  function openModal(title, content) {
    if ($("#modal").hidden) returnFocus = document.activeElement;
    $("#modalPanel").innerHTML =
      '<div class="row spread"><h2 id="modalTitle">' +
      esc(title) +
      '</h2><button class="icon-btn" data-action="close-modal" aria-label="Zamknij okno">' +
      icon("x") +
      "</button></div>" +
      content;
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
    $("#modalPanel").querySelector("button")?.focus();
  }
  function closeModal() {
    if ($("#modal").hidden) return;
    $("#modal").hidden = true;
    document.body.style.overflow = "";
    returnFocus?.focus?.();
    returnFocus = null;
  }
  function settings() {
    openModal(
      "Ustawienia",
      '<div class="card column" id="settingsAccount">' +
        accountBody() +
        "</div>" +
        '<div class="settings-item"><span class="tile-icon">' +
        icon("moon") +
        '</span><div><h3>Motyw</h3><p>Jasny, ciemny lub systemowy.</p></div><select id="themeSelect" aria-label="Motyw" class="btn btn-outline btn-small"><option value="auto" ' +
        (state.theme === "auto" ? "selected" : "") +
        '>Auto</option><option value="light" ' +
        (state.theme === "light" ? "selected" : "") +
        '>Jasny</option><option value="dark" ' +
        (state.theme === "dark" ? "selected" : "") +
        '>Ciemny</option></select></div><div class="settings-item"><span class="tile-icon">' +
        icon("download") +
        "</span><div><h3>Eksport postępów</h3><p>Zapisz kopię do pliku JSON.</p></div>" +
        btn("Eksportuj", "export", "outline") +
        '</div><div class="settings-item"><span class="tile-icon">' +
        icon("upload") +
        "</span><div><h3>Import postępów</h3><p>Przywróć dane z kopii. Zastąpi obecne postępy.</p></div>" +
        btn("Importuj", "import", "outline") +
        '</div><div class="settings-item"><span class="tile-icon">' +
        icon("trash") +
        "</span><div><h3>Reset statystyk</h3><p>Usuń postępy, błędy, serię i historię.</p></div>" +
        btn("Resetuj", "reset", "danger") +
        '</div><div class="settings-item"><span class="tile-icon">' +
        icon("download") +
        '</span><div><h3>Instalacja aplikacji</h3><p id="pwaStatus">Sprawdzanie trybu offline…</p></div>' +
        btn("Zainstaluj", "install-pwa", "outline") +
        '</div><div class="pilot-links">' +
        btn("Pomoc i pilotaż", "pilot-help", "outline", "info") +
        pilotPrivacyButton() +
        '</div><div class="notice"><strong>Wesprzyj rozwój JazdaPRO</strong><p>Jeśli aplikacja Ci pomaga, możesz dobrowolnie postawić twórcy kawę. Nie jest to zakup Premium ani warunek udziału w pilotażu.</p><div style="margin-top:8px"><a class="btn btn-outline btn-small" href="https://buycoffee.to/allinny" target="_blank" rel="noopener noreferrer" aria-label="Postaw twórcy kawę, otwiera nową kartę">☕ Postaw twórcy kawę</a></div><p class="small">Link otwiera zewnętrzny serwis BuyCoffee.to.</p></div><div class="notice"><strong>O aplikacji</strong><p>JazdaPRO 2.0 – aplikacja PWA. Po pierwszym udanym uruchomieniu online podstawowe funkcje działają także bez internetu. W trybie gościa dane są lokalne; po dobrowolnym zalogowaniu Google Firebase przechowuje identyfikator konta, postępy, historię egzaminów i datę rozpoczęcia okresu próbnego. Nie zapisujemy haseł ani danych płatniczych. Zresetuj lub wyeksportuj postępy w Ustawieniach. Reset nie usuwa konta ani daty triala. Przez wyczyszczenie pamięci przeglądarki możesz utracić niesynchronizowane dane. Aplikacja nie jest oficjalnym systemem WORD.</p><p style="margin-top:8px"><strong>Źródła i podstawy prawne:</strong></p><p>• <a href="https://eli.gov.pl/api/acts/DU/2023/2659/text.html" target="_blank" rel="noopener noreferrer">Rozporządzenie dotyczące egzaminowania — § 19</a><br>• <a href="https://eli.gov.pl/api/acts/DU/2024/1251/text.html" target="_blank" rel="noopener noreferrer">Prawo o ruchu drogowym (PoRD)</a><br>• <a href="https://eli.gov.pl/eli/DU/2019/2310/ogl" target="_blank" rel="noopener noreferrer">Znaki i sygnały drogowe</a><br>• <a href="https://www.gov.pl/web/poradnikbezpieczenstwa/pierwsza-pomoc" target="_blank" rel="noopener noreferrer">Gov.pl: pierwsza pomoc</a></p><p style="margin-top:8px">Materiał treningowy jest autorski, a schematy znaków uproszczone. Aktualizuj bazę przy zmianach prawa. Linki do źródeł wymagają internetu.</p></div>',
    );
    $("#themeSelect").onchange = (e) => {
      state.theme = e.target.value;
      save();
      theme();
    };
    updatePwaStatus();
  }
  $("#settingsBtn").onclick = settings;
  $("#modal").addEventListener("click", (e) => {
    if (e.target === $("#modal")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#modal").hidden) {
      closeModal();
      return;
    }
    if (e.key === "Tab" && !$("#modal").hidden) {
      let els = [
          ...$("#modalPanel").querySelectorAll("button:not(:disabled),input,select,a[href]"),
        ],
        first = els[0],
        last = els.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  });
  function exportState() {
    save();
    let blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "JazdaPRO-postepy-" + dayKey() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Kopia postępów została przygotowana.");
  }
  $("#importFile").addEventListener("change", async (e) => {
    let file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const importEpoch = accountEpoch;
    try {
      if (file.size > 5_000_000) throw new Error("Plik jest zbyt duży.");
      let imported = sanitize(JSON.parse(await file.text()));
      if (importEpoch !== accountEpoch) throw Error("Konto zmieniło się w trakcie importu.");
      if (!confirm("Import zastąpi wszystkie obecne postępy. Kontynuować?")) return;
      state = imported;
      learnSession = null;
      sceneSession = null;
      resultId = null;
      save();
      theme();
      closeModal();
      examTick(false);
      navigate("start");
      toast("Postępy zaimportowane.");
    } catch (err) {
      toast("Nie udało się zaimportować: " + err.message);
    }
  });
  function signDetail(code) {
    const s = signByCode[code];
    if (s)
      openModal(
        s.code + " · " + s.name,
        '<div class="sign-detail-visual">' +
          signSvg(code) +
          '</div><span class="pill accent">' +
          esc(s.group) +
          "</span><h3>Znaczenie</h3><p>" +
          esc(s.desc) +
          '</p><p class="small">Rozporządzenie w sprawie znaków i sygnałów drogowych, ' +
          esc(s.source) +
          "</p>" +
          btn("Zamknij", "close-modal", "outline"),
      );
  }
  function render() {
    if (learnSession?.mode === "premium-plan" && !premiumHasAccess()) {
      learnSession = null;
      active = "premium";
      premiumTab = "plan";
    }
    if (!premiumHasAccess() && SCENES.length) clearPremiumScenes();
    navRender();
    view.innerHTML =
      active === "start"
        ? dashboard()
        : active === "learn"
          ? learnView()
          : active === "exam"
            ? examView()
            : active === "signs"
              ? signsView()
              : active === "premium"
                ? premiumView()
                : statsView();
    updateStorage();
    if (active === "signs" && !flash) {
      $("#signSearch")?.addEventListener("input", (e) => {
        signQuery = e.target.value;
        $("#signGrid").innerHTML = signTiles();
        $("#signCount").textContent = filteredSigns().length + " znaków";
      });
    }
  }
  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      navigate(nav.dataset.nav);
      return;
    }
    const el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    let action = el.dataset.action,
      [cmd, ...parts] = action.split(":"),
      arg = parts.join(":");
    if (cmd === "pilot-help") {
      pilotHelp();
      return;
    }
    if (cmd === "pilot-privacy") {
      pilotPrivacy();
      return;
    }
    if (cmd === "share-app") {
      shareApp();
      return;
    }
    if (cmd === "account-login") {
      loginCloud();
      return;
    }
    if (cmd === "account-logout") {
      logoutCloud();
      return;
    }
    if (cmd === "account-sync") {
      syncAccount();
      return;
    }
    if (cmd === "account-guest") {
      importGuestToAccount();
      return;
    }
    if (cmd === "account-use-cloud") {
      resolveAccount("cloud");
      return;
    }
    if (cmd === "account-use-local") {
      resolveAccount("local");
      return;
    }
    if (cmd === "account-trial") {
      activateTrial();
      return;
    }
    if (cmd === "account-trial-check") {
      refreshTrial();
      return;
    }
    if (cmd === "premium-open") {
      openPremium(arg);
      return;
    }
    if (
      (cmd.startsWith("premium-") && cmd !== "premium-back") ||
      (learnSession?.mode === "premium-plan" &&
        ["answer", "next-learn", "restart-learn"].includes(cmd))
    ) {
      if (!premiumHasAccess()) {
        revokePremium();
        openPremium(premiumTab);
        return;
      }
    }
    if (cmd === "premium-scenes-retry") {
      if (premiumHasAccess()) {
        sceneLoadStatus = "idle";
        loadPremiumScenes();
      }
      return;
    }
    if (cmd === "premium-back") {
      navigate("start");
      return;
    }
    if (cmd === "premium-plan-start") {
      startPlanLearning();
      return;
    }
    if (cmd === "premium-plan-save") {
      const goal = Number($("#premiumGoal").value),
        target = $("#premiumTarget").value;
      if (savePlanSettings(goal, target)) {
        render();
        toast("Cel zapisany.");
      } else toast("Sprawdź cel i datę.");
      return;
    }
    if (cmd === "premium-scene") {
      if (active === "premium" && premiumTab === "scenes") beginScene(arg);
      return;
    }
    if (cmd === "premium-pick") {
      selectSceneVehicle(arg);
      return;
    }
    if (cmd === "premium-scene-check") {
      checkScene();
      return;
    }
    if (cmd === "premium-scene-clear") {
      if (sceneSession && !sceneSession.checked) {
        sceneSession.selected = [];
        render();
      }
      return;
    }
    if (cmd === "premium-scenes-list") {
      sceneSession = null;
      render();
      return;
    }
    if (cmd === "answer") {
      let i = Number(arg);
      if (active === "learn") learnAnswer(i);
      else if (active === "exam") {
        const before = state.exam?.index,
          wasAnswer = state.exam?.phase === "answer";
        examTick(false);
        const ex = state.exam;
        if (
          ex &&
          ex.index === before &&
          wasAnswer &&
          ex.phase === "answer" &&
          validAnswer(byId[ex.ids[ex.index]], i)
        ) {
          ex.selected = i;
          save();
        }
        render();
      }
      return;
    }
    if (cmd === "open-learn") {
      learnSession = null;
      navigate("learn");
      return;
    }
    if (cmd === "open-exam") {
      resultId = null;
      navigate("exam");
      return;
    }
    if (cmd === "open-signs") {
      flash = null;
      navigate("signs");
      return;
    }
    if (cmd === "open-stats") {
      navigate("stats");
      return;
    }
    if (cmd === "continue") {
      startLearning(
        state.lastCategory === "errors" && !reviewIds().length ? "all" : state.lastCategory,
      );
      return;
    }
    if (cmd === "learn-all") {
      startLearning("all");
      return;
    }
    if (cmd === "learn-hard") {
      startLearning("hard");
      return;
    }
    if (cmd === "learn-errors") {
      startLearning("errors");
      return;
    }
    if (cmd === "learn-cat") {
      startLearning(cats[Number(arg)] || "all");
      return;
    }
    if (cmd === "end-learn") {
      learnSession = null;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === "restart-learn") {
      if (learnSession?.mode === "premium-plan") startPlanLearning();
      else startLearning(learnSession?.mode || "all");
      return;
    }
    if (cmd === "next-learn") {
      nextLearn();
      return;
    }
    if (cmd === "start-exam") {
      if (state.exam && !confirm("Rozpoczęcie nowej próby przerwie trwający egzamin. Kontynuować?"))
        return;
      newExam();
      return;
    }
    if (cmd === "exam-read") {
      const before = state.exam?.index;
      examTick(false);
      if (state.exam?.index === before && state.exam.phase === "read") changeExamPhase();
      render();
      return;
    }
    if (cmd === "exam-next") {
      const before = state.exam?.index;
      examTick(false);
      if (state.exam?.index === before && state.exam.phase === "answer") advanceExam();
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === "cancel-exam") {
      if (
        confirm(
          "Przerwać egzamin? Nie zostanie zapisany w historii. Już udzielone odpowiedzi pozostaną w statystykach.",
        )
      ) {
        state.exam = null;
        resultId = null;
        save();
        render();
        toast("Egzamin przerwany.");
      }
      return;
    }
    if (cmd === "history") {
      if (state.exam) {
        toast("Najpierw zakończ trwający egzamin.");
        return;
      }
      resultId = arg;
      active = "exam";
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === "filter") {
      signFilter =
        ["all", "Ostrzegawcze", "Zakazu", "Nakazu", "Informacyjne"][Number(arg)] || "all";
      render();
      return;
    }
    if (cmd === "sign") {
      signDetail(arg);
      return;
    }
    if (cmd === "start-flash") {
      const list = filteredSigns();
      if (!list.length) {
        toast("Brak znaków w wybranym filtrze.");
        return;
      }
      flash = { ids: shuffle(list.map((s) => s.code)), index: 0, flipped: false };
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === "flip") {
      flash.flipped = !flash.flipped;
      render();
      return;
    }
    if (cmd === "prev-flash") {
      flash.index = Math.max(0, flash.index - 1);
      flash.flipped = false;
      render();
      return;
    }
    if (cmd === "next-flash") {
      if (flash.index + 1 >= flash.ids.length) {
        flash = null;
        toast("Fiszki ukończone!");
      } else {
        flash.index++;
        flash.flipped = false;
      }
      render();
      return;
    }
    if (cmd === "end-flash") {
      flash = null;
      render();
      return;
    }
    if (cmd === "settings") {
      settings();
      return;
    }
    if (cmd === "install-pwa") {
      installPwa();
      return;
    }
    if (cmd === "close-modal") {
      closeModal();
      return;
    }
    if (cmd === "export") {
      exportState();
      return;
    }
    if (cmd === "export-recovery") {
      exportRecovery();
      return;
    }
    if (cmd === "import") {
      $("#importFile").click();
      return;
    }
    if (cmd === "reset") {
      if (
        confirm(
          "Usunąć wszystkie postępy, historię egzaminów, serię i listę błędów bieżącego profilu? Po synchronizacji reset obejmie też chmurę. Okres próbny nie zostanie odnowiony.",
        )
      ) {
        const t = state.theme;
        state = defaults();
        state.theme = t;
        learnSession = null;
        sceneSession = null;
        resultId = null;
        save();
        closeModal();
        navigate("start");
        toast("Statystyki wyzerowane.");
      }
      return;
    }
  });
  /* Dostępność: automatyczne odliczanie nie odświeża całego widoku co sekundę. */
  // PWA – statyczny manifest i Service Worker, również w podkatalogu GitHub Pages.
  let installPrompt = null;
  let offlineReady = false;
  let pwaStatusText = "Przygotowywanie pamięci offline…";
  const isPwaInstalled = () =>
    window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  function updatePwaStatus() {
    const status = document.getElementById("pwaStatus");
    if (status) {
      status.textContent = isPwaInstalled()
        ? offlineReady
          ? "Zainstalowana · tryb offline gotowy."
          : "Aplikacja zainstalowana."
        : pwaStatusText;
    }
    const installButton = document.querySelector('[data-action="install-pwa"]');
    if (installButton) {
      installButton.disabled = isPwaInstalled();
      installButton.textContent = isPwaInstalled() ? "Zainstalowana" : "Zainstaluj";
    }
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    updatePwaStatus();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    updatePwaStatus();
    toast("JazdaPRO została zainstalowana.");
  });
  async function installPwa() {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === "accepted") toast("Wybrano instalację.");
      } catch (_) {
        toast("Skorzystaj z menu przeglądarki, aby dodać aplikację.");
      }
      updatePwaStatus();
    } else if (location.protocol === "file:") {
      toast("Aby zainstalować PWA, otwórz JazdaPRO na hostingu HTTPS.");
    } else {
      toast(
        "Android: menu przeglądarki → Zainstaluj aplikację lub Dodaj do ekranu głównego. iOS: Safari → Udostępnij → Do ekranu początkowego.",
      );
    }
  }
  if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./", updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        offlineReady = true;
        pwaStatusText = "Tryb offline gotowy. Możesz dodać aplikację do ekranu głównego.";
        updatePwaStatus();
      })
      .catch((error) => {
        console.warn("JazdaPRO: Service Worker nie został uruchomiony.", error);
        pwaStatusText =
          "Nie udało się przygotować trybu offline. Sprawdź hosting i komplet plików.";
        updatePwaStatus();
      });
  } else {
    pwaStatusText =
      location.protocol === "file:"
        ? "Tryb pliku lokalnego. Instalacja PWA wymaga bezpiecznego hostingu."
        : "Ta przeglądarka lub połączenie nie obsługuje instalacji offline.";
  }
  theme();
  examTick(false);
  render();
  tickHandle = setInterval(() => examTick(true), 200);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      examTick(false);
      render();
      if (account) {
        syncAccount();
        refreshTrial();
      }
    }
  });
  window.addEventListener("online", () => {
    if (account) {
      syncAccount();
      refreshTrial();
    } else if (cloudConfigured && !cloudClient) cloudInit();
  });
  window.addEventListener("offline", () => {
    if (account) revokePremium();
  });
  setInterval(() => {
    if (
      (active === "premium" || learnSession?.mode === "premium-plan") &&
      !premiumHasAccess() &&
      (SCENES.length ||
        learnSession?.mode === "premium-plan" ||
        (account?.trial?.status === "active" && account.premiumUntil))
    ) {
      revokePremium();
      if (account && !account.trialBusy && navigator.onLine !== false) refreshTrial();
    }
  }, 1000);
  if (cloudConfigured && location.protocol !== "file:") cloudInit();
}
startJazdaPRO().catch((error) => {
  console.error("JazdaPRO: błąd uruchomienia", error);
  const view = document.querySelector("#view");
  view.textContent = "";
  const p = document.createElement("p");
  p.textContent =
    "Nie udało się uruchomić JazdaPRO. Połącz się z internetem i odśwież stronę. Nie usuwaj danych aplikacji.";
  view.append(p);
  const retry = document.createElement("button");
  retry.className = "btn btn-primary";
  retry.textContent = "Spróbuj ponownie";
  retry.onclick = () => location.reload();
  view.append(retry);
});

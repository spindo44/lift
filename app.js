/* =====================================================================
   App logic. You shouldn't need to touch this — edit program.js instead.
   All data lives in localStorage on the phone. Nothing leaves the device.

   Screens:
     • menu      — home, pick a fixed workout or "Surprise me"
     • generate  — choose Upper/Lower + optional focus, then roll
     • workout   — the exercises for the chosen day, with per-set logging

   Logs are keyed by exercise NAME (global), so a lift recalls its last
   numbers in any session — fixed or generated.
   ===================================================================== */

const STORE_KEY = "liftgen.v2";
const app = document.getElementById("app");
const days = PROGRAM.days;
const OWNER = PROGRAM.owner || "";

// ---- persistence ------------------------------------------------------
function load() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch { return {}; }
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

let state = load();
// state = {
//   nextIndex: 0,               // rotation pointer -> suggested next fixed day
//   logs:     { [exName]: { sets:[{weight,reps}], ts } },   // global, by name
//   lastDone: { [dayId]: ts }   // when each fixed day was last finished
// }
if (typeof state.nextIndex !== "number") state.nextIndex = 0;
if (!state.logs) state.logs = {};
if (!state.lastDone) state.lastDone = {};

// transient view state (not persisted)
let view = "menu";                 // "menu" | "generate" | "workout"
let current = null;                // the day object currently shown
let isGen = false;                 // is `current` a generated session?
let genPick = { kind: "upper", focus: null };  // generate chooser selection

// ---- helpers ----------------------------------------------------------
function dayById(id) { return days.find(d => d.id === id); }
function lastLog(exName) { return state.logs[exName] || null; }
function fmtDate(ts) {
  if (!ts) return "";
  const d = new Date(ts), now = new Date();
  const n = Math.round((now - d) / 86400000);
  if (n <= 0) return "today";
  if (n === 1) return "yesterday";
  if (n < 7) return n + "d ago";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- generator --------------------------------------------------------
function generate(kind, focusCat) {
  const g = GEN[kind];
  const used = new Set();
  const out = [];
  // clone recipe so we can bump the focused group
  const slots = g.recipe.map(r => [r[0], r[1], r[2]]);
  if (focusCat) {
    const hit = slots.find(s => s[0] === focusCat);
    if (hit) hit[1] += 1;
    else slots.push([focusCat, 1, { sets: 3, reps: "12–15", rest: 75 }]);
  }
  slots.forEach(([cat, count, scheme]) => {
    const pool = shuffle((POOLS[kind][cat] || []).filter(x => !used.has(x)));
    for (let i = 0; i < count && i < pool.length; i++) {
      used.add(pool[i]);
      out.push({ name: pool[i], sets: scheme.sets, reps: scheme.reps, rest: scheme.rest, note: "" });
    }
  });
  return out;
}
function buildGenerated(kind, focus) {
  const g = GEN[kind];
  const focusCat = focus ? g.focuses[focus] : null;
  const label = (kind === "upper" ? "Upper" : "Lower") + (focus ? " · " + focus : "");
  return { id: "gen", label, accent: g.accent,
           focus: focus ? focus + " focus" : "Full session",
           exercises: generate(kind, focusCat) };
}

// ---- rest timer -------------------------------------------------------
let timer = { id: null, remaining: 0, total: 0 };
function startTimer(seconds) {
  clearInterval(timer.id);
  timer.remaining = seconds; timer.total = seconds;
  const el = document.getElementById("timer");
  if (!el) return;
  const draw = () => {
    const m = Math.floor(timer.remaining / 60), s = timer.remaining % 60;
    el.querySelector(".t-num").textContent = `${m}:${String(s).padStart(2, "0")}`;
    el.querySelector(".t-bar > span").style.width = (100 * timer.remaining / timer.total) + "%";
  };
  el.classList.add("live"); draw();
  timer.id = setInterval(() => {
    timer.remaining--;
    if (timer.remaining <= 0) {
      clearInterval(timer.id); el.classList.remove("live");
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    } else draw();
  }, 1000);
}
function stopTimer() {
  clearInterval(timer.id);
  const el = document.getElementById("timer");
  if (el) el.classList.remove("live");
}

// ---- router -----------------------------------------------------------
function render() {
  stopTimer();
  if (view === "workout" && current) renderWorkout(current);
  else if (view === "generate") renderGenerate();
  else renderMenu();
  window.scrollTo({ top: 0 });
}
function goMenu()     { view = "menu";     current = null; isGen = false; render(); }
function goGenerate() { view = "generate"; render(); }
function openFixed(id){ view = "workout";  current = dayById(id); isGen = false; render(); }
function rollNew() {
  current = buildGenerated(genPick.kind, genPick.focus);
  isGen = true; view = "workout"; render();
}

// ---- menu (home) ------------------------------------------------------
function renderMenu() {
  const nextId = days[state.nextIndex % days.length].id;
  app.innerHTML = `
    <header class="top"><div class="brand">LIFT</div></header>

    <section class="menu-hero">
      <h1 class="greet">Hi ${OWNER || "there"}</h1>
      <div class="menu-sub">Pick your session</div>
    </section>

    <button id="surprise" class="surprise">
      <span class="dice">🎲</span>
      <span><b>Surprise me</b><small>Generate a fresh session</small></span>
      <span class="mc-arrow">→</span>
    </button>

    <div class="section-label">YOUR PLAN</div>
    <ul class="menu-list">
      ${days.map(d => menuCard(d, d.id === nextId)).join("")}
    </ul>

    <footer class="foot"><button class="ghost danger" onclick="resetAll()">Reset all history</button></footer>
  `;
  document.getElementById("surprise").onclick = goGenerate;
  days.forEach(d => document.getElementById("card-" + d.id).onclick = () => openFixed(d.id));
}
function menuCard(d, isNext) {
  const done = state.lastDone[d.id];
  const meta = done ? "Last done " + fmtDate(done) : "Not started yet";
  return `
    <li>
      <button id="card-${d.id}" class="menu-card" style="--accent:${d.accent}">
        <div class="mc-left">
          <div class="mc-top">
            <span class="mc-label">${d.label}</span>
            ${isNext ? `<span class="mc-badge">NEXT UP</span>` : ``}
          </div>
          <div class="mc-focus">${d.focus}</div>
          <div class="mc-meta">${d.exercises.length} exercises · ${meta}</div>
        </div>
        <span class="mc-arrow">→</span>
      </button>
    </li>`;
}

// ---- generate chooser -------------------------------------------------
function renderGenerate() {
  const g = GEN[genPick.kind];
  const focusNames = Object.keys(g.focuses);
  app.innerHTML = `
    <header class="top"><button class="back" onclick="goMenu()">← Menu</button></header>

    <section class="menu-hero">
      <div class="eyebrow">SURPRISE ME</div>
      <h1>Roll a session</h1>
      <div class="focus">2× each body part + arms · picked fresh</div>
    </section>

    <div class="chooser">
      <div class="seg">
        <button class="seg-btn ${genPick.kind === "upper" ? "on" : ""}" data-kind="upper">Upper</button>
        <button class="seg-btn ${genPick.kind === "lower" ? "on" : ""}" data-kind="lower">Lower</button>
      </div>

      <div class="chip-label">Focus (optional)</div>
      <div class="chips">
        <button class="chip ${genPick.focus === null ? "on" : ""}" data-focus="">None</button>
        ${focusNames.map(f => `<button class="chip ${genPick.focus === f ? "on" : ""}" data-focus="${f}">${f}</button>`).join("")}
      </div>
    </div>

    <div class="finish-wrap">
      <button id="roll" class="finish" style="--accent:${g.accent}">🎲 Generate ${genPick.kind === "upper" ? "Upper" : "Lower"}${genPick.focus ? " · " + genPick.focus : ""}</button>
    </div>
  `;
  document.querySelectorAll(".seg-btn").forEach(b => b.onclick = () => {
    genPick.kind = b.dataset.kind; genPick.focus = null; renderGenerate();
  });
  document.querySelectorAll(".chip").forEach(b => b.onclick = () => {
    genPick.focus = b.dataset.focus || null; renderGenerate();
  });
  document.getElementById("roll").onclick = rollNew;
}

// ---- workout ----------------------------------------------------------
function renderWorkout(day) {
  const backLabel = isGen ? "← Regenerate" : "← All workouts";
  const backFn = isGen ? "goGenerate()" : "goMenu()";
  app.innerHTML = `
    <header class="top">
      <button class="back" onclick="${backFn}">${backLabel}</button>
      ${isGen ? `<button class="reroll" onclick="rollNew()">🎲 Reroll</button>` : ``}
    </header>

    <section class="day-hero" style="--accent:${day.accent}">
      <div class="eyebrow">${isGen ? "GENERATED" : (OWNER ? OWNER.toUpperCase() + "’S SESSION" : "SESSION")}</div>
      <h1>${day.label}</h1>
      <div class="focus">${day.focus} · ${day.exercises.length} exercises</div>
    </section>

    <ul class="ex-list">${day.exercises.map((ex, i) => exerciseCard(ex, i)).join("")}</ul>

    <div class="finish-wrap"><button id="finish" class="finish" style="--accent:${day.accent}">Finish &amp; log →</button></div>

    <div id="timer" class="timer">
      <div class="t-bar"><span></span></div>
      <div class="t-num">0:00</div>
      <button class="t-stop" onclick="stopTimer()">Stop</button>
    </div>

    <footer class="foot"><button class="ghost" onclick="goMenu()">Back to menu without saving</button></footer>
  `;
  document.getElementById("finish").onclick = () => finishSession(day);
  document.querySelectorAll(".rest-btn").forEach(b => b.onclick = () => startTimer(parseInt(b.dataset.rest, 10)));
}

function exerciseCard(ex, i) {
  const prev = lastLog(ex.name);                   // { sets:[{weight,reps}], ts } | null
  const prevSets = (prev && prev.sets) ? prev.sets : [];
  const lastTxt = prev ? `Last done ${fmtDate(prev.ts)}` : `First time — set your baseline`;
  let rows = "";
  for (let s = 0; s < ex.sets; s++) {
    const p = prevSets[s] || {};
    const wPlace = p.weight != null ? p.weight : "kg";
    const rPlace = p.reps != null ? p.reps : ex.reps;
    rows += `
      <div class="set-row" data-ex="${ex.name}" data-set="${s}">
        <span class="set-n">${s + 1}</span>
        <input inputmode="decimal" class="in-weight" placeholder="${wPlace}" />
        <span class="mult">×</span>
        <input inputmode="numeric" class="in-reps" placeholder="${rPlace}" />
      </div>`;
  }
  return `
    <li class="ex" style="--accent:${current.accent}">
      <div class="ex-head">
        <span class="ex-idx">${i + 1}</span>
        <div class="ex-title">
          <div class="ex-name">${ex.name}</div>
          <div class="ex-scheme">${ex.sets} × ${ex.reps}</div>
        </div>
        <button class="rest-btn" data-rest="${ex.rest}" title="Start ${ex.rest}s rest">${ex.rest}s</button>
      </div>
      ${ex.note ? `<div class="ex-note">${ex.note}</div>` : ""}
      <div class="prev">${lastTxt}</div>
      <div class="set-head"><span>set</span><span>weight</span><span></span><span>reps</span></div>
      ${rows}
    </li>`;
}

// ---- actions ----------------------------------------------------------
function finishSession(day) {
  const byEx = {};
  document.querySelectorAll(".set-row").forEach(row => {
    const name = row.dataset.ex, idx = +row.dataset.set;
    const wEl = row.querySelector(".in-weight"), rEl = row.querySelector(".in-reps");
    const w = wEl.value.trim() || (isNum(wEl.placeholder) ? wEl.placeholder : "");
    const r = rEl.value.trim() || (isNum(rEl.placeholder) ? rEl.placeholder : "");
    if (!byEx[name]) byEx[name] = [];
    byEx[name][idx] = { weight: w || null, reps: r || null };
  });
  Object.keys(byEx).forEach(name => {
    const sets = byEx[name];
    if (sets.some(s => s && (s.weight != null || s.reps != null)))
      state.logs[name] = { sets, ts: Date.now() };
  });
  if (!isGen) {                        // fixed day: advance rotation + stamp
    state.lastDone[day.id] = Date.now();
    const idx = days.findIndex(d => d.id === day.id);
    state.nextIndex = (idx + 1) % days.length;
  }
  save();
  goMenu();
  toast(isGen ? `${day.label} logged` : `${day.label} logged · next up ${days[state.nextIndex].label}`);
}

function resetAll() {
  if (!confirm("Wipe all logged history and start over?")) return;
  localStorage.removeItem(STORE_KEY);
  state = { nextIndex: 0, logs: {}, lastDone: {} };
  goMenu();
}

// ---- misc -------------------------------------------------------------
function isNum(v) { return v !== "" && !isNaN(parseFloat(v)); }
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2400);
}

render();

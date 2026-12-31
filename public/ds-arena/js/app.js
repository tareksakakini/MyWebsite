/* The pages: the problem list (#chapter-1) and the workspace for one problem (#toll-road). */
{
const NAME = "DS Arena"; // the site's name, everywhere it appears except <title> in index.html
const LEVEL = { easy: "Easy", medium: "Medium", hard: "Hard" };
const VERDICT = { ok: "Accepted", wrong: "Wrong Answer", slow: "Time Limit Exceeded", error: "Runtime Error", compile: "Compile Error", rule: "Not Allowed Here", output: "Output Limit Exceeded", broken: "Something Went Wrong" };
const CLASS = { 1: "O(1)", log: "O(log n)", sqrt: "O(√n)", n: "O(n)", nlog: "O(n log n)", n2: "O(n²)", n3: "O(n³)", "2n": "O(2ⁿ)" }, ORDER = ["1", "log", "sqrt", "n", "nlog", "n2", "n3", "2n"];
const MAC = /Mac|iPhone|iPad/.test(navigator.platform), KEEP = 20;

const app = document.getElementById("app");
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = Growth.num, plural = (n, w) => `${num(n)} ${w}${n === 1 ? "" : "s"}`;
const TICK = '<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg>';

/* ---------------- what this browser remembers ---------------- */
const KEY = "ds-arena-v1";
const S = { code: {}, cases: {}, subs: {}, ui: {} };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* private window: nothing is remembered */ }
const save = () => { if (Account.stopped) return; Account.stamp(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* full or blocked */ } };
const subs = (id) => S.subs[id] || [];
// what a submission is worth on this site's tests: 20, 10 if it's right but slower than the goal, or 0 (the grader's rules)
function worth(p, r) {
  if (!r.total || r.marks.some((m) => m !== "ok" && m !== "slow")) return 0;
  const g = r.growth, good = r.marks.filter((m) => m === "ok").length;
  if (good === r.total) return !g || !g.fit || ORDER.indexOf(g.fit) <= ORDER.indexOf(p.growth.fast) ? 20 : 10;
  return good >= r.total * 0.4 || (g && g.rows.filter((x) => x.steps !== null).length >= 3) ? 10 : 0;
}
const FULL = 20, best = (id) => subs(id).reduce((t, s) => Math.max(t, s.result.points || 0), 0), chapterBest = (c) => c.problems.reduce((t, p) => t + best(p.id), 0);
const solved = (id) => subs(id).some((s) => s.result.verdict === "ok");

/* ---------------- the problems ---------------- */
const V = "?v=" + window.ARENA_VERSION, chapters = OUTLINE.chapters.map((c, i) => ({ ...c, n: i + 1, problems: [] }));
const loadChapter = (c) => new Promise((ok) => { const s = document.createElement("script"); s.src = c.file + V; s.onload = () => { c.problems = window.PROBLEMS[c.n] || []; ok(); }; s.onerror = ok; document.head.appendChild(s); });
const all = () => chapters.flatMap((c) => c.problems.map((p) => ({ p, c })));

/* ---------------- routes ---------------- */
let leave = null, arrived = null; // arrived: how the open problem takes in progress from the account
function route() {
  if (leave) { leave(); leave = null; }
  arrived = null;
  const h = location.hash.slice(1), hit = all().find((x) => x.p.id === h), m = /^chapter-(\d+)$/.exec(h);
  if (hit) return problemPage(hit.p, hit.c);
  if (h === "grades") return gradesPage();
  const c = m && chapters[m[1] - 1];
  return listPage(c && c.problems.length ? c : chapters.find((x) => x.problems.length));
}

/* ---------------- the problem list ---------------- */
function listPage(c) {
  document.title = NAME;
  document.body.className = "listing";
  const open = all(), done = open.filter((x) => solved(x.p.id)).length;
  const map = [0, 1, 2, 3, 4].map((row) => chapters.map((ch) => {
    const p = ch.problems[row];
    return p ? `<a class="cell ${solved(p.id) ? "done" : ""}" href="#${p.id}" title="${p.n}. ${esc(p.title)}${solved(p.id) ? " (solved)" : ""}" aria-label="${p.n}. ${esc(p.title)}${solved(p.id) ? ", solved" : ""}"></a>` : '<span class="cell shut"></span>';
  }).join("")).join("");
  const rows = c.problems.map((p) => {
    const tried = subs(p.id).length, ok = solved(p.id);
    return `<li><a href="#${p.id}"><span class="state ${ok ? "ok" : tried ? "tried" : ""}">${ok ? TICK : ""}</span>
      <span class="what"><b>${p.n}. ${esc(p.title)}</b><small>${esc(p.uses)}</small></span>
      <span class="status">${tried ? `${best(p.id)}/${FULL}<span class="vh"> points predicted</span>` : ""}</span><span class="level ${p.level}">${LEVEL[p.level]}</span></a></li>`;
  }).join("");
  const left = c.problems.filter((p) => !solved(p.id)).length;
  app.innerHTML = `
  <header class="cover"><div class="coverin">
    <div><h1>${NAME}</h1><p>Every chapter has five problems: two easy, two medium and one hard. Write your solution in Java, try it on the examples, then submit it to the full set of tests.</p>${Account.button() ? `<p>${Account.button()}</p>` : ""}</div>
    <figure class="map"><div class="cells">${map}</div><div class="nums" aria-hidden="true">${chapters.map((x) => `<span>${x.n}</span>`).join("")}</div>
      <figcaption>${done} of ${open.length} problems solved</figcaption></figure>
  </div></header>
  ${pages("problems")}
  <div class="shell">
    <nav class="rail" aria-label="Chapters"><h2>Chapters</h2><ol>${chapters.map((x) => { const d = x.problems.filter((p) => solved(p.id)).length; return x.problems.length ? `<li><a href="#chapter-${x.n}" ${x === c ? 'aria-current="page"' : ""}><span>${x.n}</span><b>${esc(x.title)}</b><small>${d}/${x.problems.length}</small></a></li>` : `<li class="shut"><div><span>${x.n}</span><b>${esc(x.title)}</b></div></li>`; }).join("")}</ol>${chapters.some((x) => !x.problems.length) ? '<p class="fine">The gray chapters aren\'t open yet.</p>' : ""}</nav>
    <main><h2 class="ct">Chapter ${c.n}: ${esc(c.title)}</h2><p class="about">${esc(c.about || "")}</p>
      <p class="tally"><b>Predicted score: ${chapterBest(c)} of ${c.problems.length * FULL}</b>${dueText(c.n) ? `<span>${dueText(c.n)}</span>` : ""}</p>
      <details class="how"><summary>How it's graded</summary>${howGraded()}</details>
      <ol class="problems">${rows}</ol>
      <p class="fine">${left ? "" : "You've solved every problem in this chapter. "}${Account.note("Your code and submissions are")}</p></main>
  </div>`;
}

/* ---------------- the grades ---------------- */
const pages = (on) => `<nav class="pages" aria-label="Pages"><div><a href="#chapter-1" ${on === "problems" ? 'aria-current="page"' : ""}>Problems</a><a href="#grades" ${on === "grades" ? 'aria-current="page"' : ""}>Grades</a></div></nav>`;
const day = (t) => new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: Account.grades.rules.zone });
// a chapter's dates: due, cut (on time until then) and end (late until then)
const dates = (n) => { const r = Account.grades && Account.grades.rules, d = r && r.chapters[n]; return d ? { due: new Date(d.due), cut: new Date(d.cut), end: new Date(d.end), done: d.done, cap: r.cap } : null; };
function dueText(n) {
  const d = dates(n), now = Date.now(); if (!d) return "";
  return now < d.cut ? `Due ${day(d.due)}` : now < d.end ? `Was due ${day(d.due)}. Late work counts until ${day(d.end - 864e5 / 2)}, for at most ${Math.round(d.cap * 100)}%.` : `Was due ${day(d.due)}`;
}
function howGraded() {
  const r = Account.grades && Account.grades.rules;
  return `<p>Every problem is worth ${FULL} points, and your best submission counts.</p>
    <ul class="scale"><li><b>${FULL}</b> correct, and as fast as the problem's goal</li><li><b>10</b> correct, but slower than the goal</li><li><b>0</b> wrong</li></ul>
    <p>The predicted score comes from the tests on this site. For your grade, your code runs again with additional tests, so the two can differ. Only work submitted while you are signed in is graded.</p>
    ${r ? `<p>Work counts as on time until ${r.morning || 6} AM the morning after the due date. For ${plural(r.lateDays || 3, "day")} after that you can still submit, and then at most ${Math.round(r.cap * 100)}% counts.</p>` : ""}`;
}
// Only the instructor's grades come with a report about the last grading run.
function reportNote(r) {
  const at = new Date(r.at), old = Date.now() - at > 26 * 36e5;
  return `<div class="report ${r.failed || old || r.look.length ? "warn" : ""}"><b>${r.failed ? "The last grading run failed" : old ? "Grading hasn't run in more than a day" : "Grading is running"}</b><p>Last run: ${at.toLocaleString()}.${r.failed ? " " + esc(r.failed) : ` ${r.changed ? `Grades changed for ${plural(r.changed, "student")}.` : "No grades changed."}`}</p>${r.look.length ? `<p>These need a look:</p><ul>${r.look.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}</div>`;
}
function gradesPage() {
  document.title = `Grades · ${NAME}`;
  document.body.className = "listing";
  Account.loadGrades();
  const book = Account.grades, mine = (book && book.chapters) || {}, drop = (book && book.rules && book.rules.drop) || 0;
  const row = (c) => {
    const d = dates(c.n), now = Date.now(), held = mine[c.n] && mine[c.n].held, g = held ? null : mine[c.n] || (d && d.done ? { total: 0, none: true, final: true } : null), tried = c.problems.some((p) => subs(p.id).length);
    const state = held ? "Your instructor is checking this one" : g ? (g.none ? "Nothing was turned in" : (g.late ? "Graded, with late work" : "Graded") + (g.final || !d || g.total >= d.cap * 100 ? "" : `. Late work can still raise it until ${day(d.end - 864e5 / 2)}`)) : d ? (now < d.cut ? `Due ${day(d.due)}` : now < d.end && !tried ? dueText(c.n) : "Waiting to be graded") : "";
    const inside = g && (g.parts || g.note) ? `<ul>${(g.parts || []).map(([points, why], i) => `<li><a href="#${c.problems[i].id}">${esc(c.problems[i].title)}</a><b>${+points}/${FULL}</b><span>${esc(why)}</span></li>`).join("")}</ul>${g.late ? `<p class="fine">Late work is included, so at most ${Math.round((d ? d.cap : 0.75) * 100)}% counts.</p>` : ""}${g.note ? `<p class="fine">${esc(g.note)}</p>` : ""}` : "";
    const line = `<span class="n">${c.n}</span><span class="what"><b>${esc(c.title)}</b><small>${state}</small></span><span class="pre">${tried ? chapterBest(c) : "–"}</span><span class="got ${g ? "" : "none"}">${g ? +g.total : "–"}</span>`;
    return { g, html: `<li>${inside ? `<details><summary>${line}</summary><div class="inside">${inside}</div></details>` : `<div class="line">${line}</div>`}</li>` };
  };
  const rows = chapters.filter((c) => c.problems.length).map(row), got = rows.filter((r) => r.g).map((r) => +r.g.total).sort((a, b) => a - b), kept = got.length > drop ? got.slice(drop) : got;
  const mean = kept.length ? Math.round((kept.reduce((t, x) => t + x, 0) / kept.length) * 10) / 10 : null;
  app.innerHTML = `
  <header class="cover small"><div class="coverin"><div><h1>${NAME}</h1></div>${Account.button() ? `<div class="end">${Account.button()}</div>` : ""}</div></header>
  ${pages("grades")}
  <main class="gradebook"><h2 class="ct">Your grades</h2>
    ${book && book.report ? reportNote(book.report) : ""}
    ${!Account.signedIn ? `<p class="about">${Account.enabled ? "Sign in to see your grades. The predicted scores below come from the work in this browser." : "The predicted scores below come from the work in this browser."}</p>` : mean === null ? '<p class="about">Nothing has been graded yet. Grades show up here the morning after an assignment is due.</p>'
    : `<div class="sum"><p class="big">${mean}<small> / 100</small></p><p>Your average over ${plural(got.length, "graded assignment")}${drop && got.length > drop ? `, without your ${drop === 1 ? "lowest one" : `lowest ${drop}`}` : ""}.${drop && got.length <= drop ? ` Your lowest ${drop} grades will be dropped once there are more than ${drop}.` : ""}</p></div>`}
    <div class="heads" aria-hidden="true"><span>Predicted</span><span>Grade</span></div>
    <ol class="book">${rows.map((r) => r.html).join("")}</ol>
    <section class="how"><h2>How it's graded</h2>${howGraded()}</section>
  </main>`;
}

/* ---------------- one problem ---------------- */
function problemPage(p, c) {
  document.title = `${p.n}. ${p.title} · ${NAME}`;
  document.body.className = "working";
  const list = all().map((x) => x.p), at = list.indexOf(p), prev = list[at - 1], next = list[at + 1];
  const start = p.examples.map((e) => [...e.input]);
  let cases = S.cases[p.id] || start.map((x) => [...x]), shown = 0, ran = null, ranAt = 0, open = 0, busy = false;
  const key = MAC ? "⌘" : "Ctrl+";

  app.innerHTML = `<div class="work">
  <header class="bar">
    <a class="brand" href="#chapter-${c.n}">${NAME}</a>
    <a class="where" href="#chapter-${c.n}">Chapter ${c.n}: ${esc(c.title)}</a>
    <span class="steps"><a class="ico" ${prev ? `href="#${prev.id}" title="${esc(prev.title)}"` : 'aria-disabled="true"'} aria-label="Previous problem"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></a><a class="ico" ${next ? `href="#${next.id}" title="${esc(next.title)}"` : 'aria-disabled="true"'} aria-label="Next problem"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></a></span>
    ${Account.button()}
    <span class="go"><button id="run" type="button" title="Run your code on the test cases (${key}')">Run</button><button id="submit" type="button" class="main" title="Submit to every test (${key}Enter)">Submit</button></span>
  </header>
  <div class="panes">
    <section class="pane left" aria-label="Problem">
      <div class="tabs" role="tablist"><button role="tab" id="t-desc" aria-controls="p-desc">Description</button><button role="tab" id="t-subs" aria-controls="p-subs">Submissions<span class="count"></span></button></div>
      <div class="body" id="p-desc" role="tabpanel" aria-labelledby="t-desc" tabindex="0">${description(p)}</div>
      <div class="body" id="p-subs" role="tabpanel" aria-labelledby="t-subs" tabindex="0" hidden></div>
    </section>
    <div class="grip v" role="separator" aria-orientation="vertical" aria-label="Resize the problem and the editor" tabindex="0"></div>
    <div class="right">
      <section class="pane code" aria-label="Your solution">
        <div class="tabs"><span class="lang">Java</span><span class="sp"></span><span class="saved" role="status"></span><button class="quiet" id="copy" type="button">Copy</button><button class="quiet" id="reset" type="button">Reset</button></div>
        <div class="host"></div>
      </section>
      <div class="grip h" role="separator" aria-orientation="horizontal" aria-label="Resize the editor and the test cases" tabindex="0"></div>
      <section class="pane tests" aria-label="Test cases">
        <div class="tabs" role="tablist"><button role="tab" id="t-case" aria-controls="p-case">Test cases</button><button role="tab" id="t-res" aria-controls="p-res">Result</button></div>
        <div class="body" id="p-case" role="tabpanel" aria-labelledby="t-case"></div>
        <div class="body" id="p-res" role="tabpanel" aria-labelledby="t-res" aria-live="polite" hidden></div>
      </section>
    </div>
  </div></div>`;

  /* ---------- tabs and splitters ---------- */
  const tab = (id) => { const me = $("#t-" + id); $$("[role=tab]", me.parentNode).forEach((b) => { const on = b === me; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = !on; }); if (id === "subs") drawChart(); };
  $$("[role=tab]").forEach((b) => {
    b.addEventListener("click", () => tab(b.id.slice(2)));
    b.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const o = $$("[role=tab]", b.parentNode).find((x) => x !== b); o.focus(); o.click(); } });
  });
  tab("desc"); tab("case");
  const work = $(".work");
  const split = (grip, box, axis, name) => {
    const set = (v) => { v = Math.min(78, Math.max(22, v)); S.ui[name] = v; work.style.setProperty("--" + name, v + "%"); grip.setAttribute("aria-valuenow", Math.round(v)); if (cm) cm.refresh(); };
    const from = (e) => { const r = box.getBoundingClientRect(); return axis === "x" ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100; };
    grip.addEventListener("pointerdown", (e) => { grip.setPointerCapture(e.pointerId); e.preventDefault(); grip.classList.add("on"); });
    grip.addEventListener("pointermove", (e) => { if (grip.hasPointerCapture(e.pointerId)) set(from(e)); });
    grip.addEventListener("lostpointercapture", () => { grip.classList.remove("on"); save(); drawChart(); });
    grip.addEventListener("keydown", (e) => { const d = { ArrowLeft: -3, ArrowUp: -3, ArrowRight: 3, ArrowDown: 3 }[e.key]; if (d) { e.preventDefault(); set(S.ui[name] + d); save(); drawChart(); } });
    set(S.ui[name] || (name === "wide" ? 44 : 58));
  };

  /* ---------- the editor ---------- */
  let cm = null;
  cm = CodeMirror($(".host"), {
    value: S.code[p.id] ?? p.starter, mode: "text/x-java", theme: "arena", lineNumbers: true, indentUnit: 4, tabSize: 4, matchBrackets: true, autoCloseBrackets: true, inputStyle: "contenteditable",
    screenReaderLabel: "Your Java solution",
    extraKeys: {
      Tab: (e) => (e.somethingSelected() ? e.indentSelection("add") : e.replaceSelection("    ", "end")), "Shift-Tab": (e) => e.indentSelection("subtract"), Esc: () => $("#run").focus(),
      "Cmd-Enter": () => submit(), "Ctrl-Enter": () => submit(), "Cmd-'": () => run(), "Ctrl-'": () => run(), "Cmd-/": "toggleComment", "Ctrl-/": "toggleComment",
    },
  });
  split($(".grip.v"), $(".panes"), "x", "wide");
  split($(".grip.h"), $(".right"), "y", "tall");
  let wait = 0, bad = null;
  const keepCode = () => { clearTimeout(wait); if (cm.getValue() === p.starter) delete S.code[p.id]; else S.code[p.id] = cm.getValue(); save(); };
  const mark = (line) => { if (bad !== null) cm.removeLineClass(bad, "background", "badline"); bad = line && line <= cm.lineCount() ? line - 1 : null; if (bad !== null) cm.addLineClass(bad, "background", "badline"); };
  cm.on("change", () => { mark(null); clearTimeout(wait); wait = setTimeout(keepCode, 250); });
  const say = (t) => { const s = $(".saved"); s.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { s.textContent = ""; }, 4000); };
  $("#copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(cm.getValue()); say("Copied"); } catch (e) { cm.focus(); cm.execCommand("selectAll"); say(`Press ${key}C to copy`); } });
  $("#reset").addEventListener("click", () => { cm.setValue(p.starter); mark(null); cm.focus(); say(`Back to the starting code. ${key}Z brings yours back.`); });
  $$("pre.java").forEach((pre) => { const src = pre.textContent; pre.textContent = ""; pre.classList.add("cm-s-arena"); CodeMirror.runMode(src, "text/x-java", pre); });

  /* ---------- test cases ---------- */
  function drawCases(focus) {
    const cur = cases[shown];
    $("#p-case").innerHTML = `<div class="chips">${cases.map((_, i) => `<button type="button" data-case="${i}" aria-pressed="${i === shown}">Case ${i + 1}</button>`).join("")}${cases.length < 8 ? '<button type="button" class="add" aria-label="Add a case" title="Add a copy of this case">+</button>' : ""}</div>
      ${p.params.map((q, i) => `<div class="field"><label for="in-${i}">${esc(q.name)} <small>${esc(TYPE[q.type] || q.type)}</small></label><textarea id="in-${i}" rows="1" spellcheck="false" autocomplete="off">${esc(cur[i])}</textarea></div>`).join("")}
      <p class="problem" role="alert"></p>
      <div class="under">${cases.length > 1 ? '<button type="button" class="quiet" id="drop">Remove this case</button>' : ""}${JSON.stringify(cases) !== JSON.stringify(start) ? '<button type="button" class="quiet" id="back">Bring back the examples</button>' : ""}</div>`;
    const grow = (t) => { t.style.height = "auto"; t.style.height = Math.min(160, t.scrollHeight + 2) + "px"; };
    $$("#p-case textarea").forEach((t, i) => { grow(t); t.addEventListener("input", () => { cases[shown][i] = t.value; keepCases(); grow(t); $("#p-case .problem").textContent = ""; }); });
    $$("#p-case [data-case]").forEach((b) => b.addEventListener("click", () => { shown = +b.dataset.case; drawCases(); $(`#p-case [data-case="${shown}"]`).focus(); }));
    const click = (s, f) => { const b = $("#p-case " + s); if (b) b.addEventListener("click", () => { f(); keepCases(); drawCases(true); }); };
    click(".add", () => { cases.push([...cases[shown]]); shown = cases.length - 1; });
    click("#drop", () => { cases.splice(shown, 1); shown = Math.min(shown, cases.length - 1); });
    click("#back", () => { cases = start.map((x) => [...x]); shown = 0; });
    if (focus) $("#in-0").focus();
  }
  const keepCases = () => { if (JSON.stringify(cases) === JSON.stringify(start)) delete S.cases[p.id]; else S.cases[p.id] = cases; save(); };
  drawCases();

  /* ---------- Run ---------- */
  const working = (on, what) => { busy = on; $("#run").disabled = $("#submit").disabled = on; $("#run").textContent = on && what === "run" ? "Running…" : "Run"; $("#submit").textContent = on && what === "submit" ? "Judging…" : "Submit"; };
  async function run() {
    if (busy) return;
    keepCode(); working(true, "run"); mark(null);
    await Runner.loadHere(); // the page checks the inputs itself, before any Java runs
    for (let i = 0; i < cases.length; i++) {
      let why = null, field = 0;
      try { const args = cases[i].map((s, k) => { field = k; return Judge.read(s, p.params[k].type); }); field = -1; why = Judge.valid(p, args); } catch (e) { why = `${p.params[field].name}: ${e.message}`; }
      if (why) { working(false); if (!work.isConnected) return; shown = i; tab("case"); drawCases(); $("#p-case .problem").textContent = why; const t = $(`#in-${Math.max(0, field)}`); t.setAttribute("aria-invalid", "true"); t.focus(); return; }
    }
    tab("res");
    $("#p-res").innerHTML = '<p class="hush">Running your code…</p>';
    const sent = cases.map((x) => [...x]), res = await Runner.send({ kind: "run", chapter: c.n, file: c.file, problem: p.id, code: cm.getValue(), cases: sent });
    if (!work.isConnected) return;
    working(false);
    ran = res; ranAt = Math.max(0, res.results ? res.results.findIndex((r) => r.status !== "ok") : 0);
    drawRun();
    if (!wideEnough()) $(".tests").scrollIntoView({ block: "start" });
  }
  function drawRun() {
    const box = $("#p-res"), r = ran;
    if (!r) { box.innerHTML = `<p class="hush">Press Run to try your code on the test cases.</p>`; return; }
    if (!r.results) { box.innerHTML = `<h3 class="verdict no">${VERDICT[r.verdict]}</h3><pre class="err">${esc(r.text)}</pre>`; mark(r.line); return; }
    const x = r.results[ranAt], good = r.results.filter((q) => q.status === "ok" && q.want).length, blind = r.results.filter((q) => q.status === "ok" && !q.want).length;
    mark(x.status === "error" || x.status === "slow" ? x.line : null);
    box.innerHTML = `<h3 class="verdict ${r.verdict !== "ok" ? "no" : blind ? "" : "yes"}">${r.verdict === "ok" ? (blind ? `${good ? `${good} passed, ` : ""}${blind} ran without a check` : "All cases passed") : r.results.length === 1 ? VERDICT[x.status] : `${good} of ${r.results.length} cases passed`}</h3>
      ${r.rule ? `<p class="warn">${esc(r.rule.why)} (Line ${r.rule.line} uses <code>${esc(r.rule.word)}</code>.) Submit won't accept this.</p>` : ""}
      <div class="chips">${r.results.map((q, i) => `<button type="button" data-res="${i}" aria-pressed="${i === ranAt}" class="${q.status !== "ok" ? "fail" : q.want ? "pass" : "ran"}">Case ${i + 1}<span class="vh">${q.status === "ok" ? (q.want ? ", passed" : ", ran, not checked") : ", " + VERDICT[q.status]}</span></button>`).join("")}</div>
      ${x.status !== "ok" ? `<p class="kind">${VERDICT[x.status]}</p>` : ""}${detail(x, p)}
      <p class="fine">${x.status === "slow" ? "" : `This case took ${plural(x.steps, "step")}.`}</p>`;
    $$("[data-res]", box).forEach((b) => b.addEventListener("click", () => { ranAt = +b.dataset.res; drawRun(); $(`[data-res="${ranAt}"]`, box).focus(); }));
  }
  drawRun();

  /* ---------- Submit ---------- */
  async function submit() {
    if (busy) return;
    keepCode(); working(true, "submit"); mark(null); tab("subs");
    const code = cm.getValue(), box = $("#p-subs");
    box.innerHTML = '<h2 class="verdict">Judging…</h2><p class="hush" id="where">Compiling</p><div class="marks" id="live"></div>';
    if (!wideEnough()) $(".left").scrollIntoView({ block: "start" });
    const result = await Runner.send({ kind: "submit", chapter: c.n, file: c.file, problem: p.id, code }, (done, total, status) => {
      if (!work.isConnected) return;
      const live = $("#live"), w = $("#where");
      if (!live || !w) return;
      w.textContent = done < total ? `Test ${done} of ${total}` : "Measuring how the steps grow";
      live.insertAdjacentHTML("beforeend", `<i class="${status === "ok" ? "ok" : "no"}"></i>`);
    });
    if (result.verdict !== "broken") { result.points = worth(p, result); S.subs[p.id] = remember({ at: Date.now(), code, result }, subs(p.id)); save(); }
    if (!work.isConnected) return;
    working(false);
    if (result.verdict === "broken") { box.innerHTML = `<h2 class="verdict no">${VERDICT.broken}</h2><p>The tests couldn't run, and this isn't your code's fault. Reload the page and submit again.</p><pre class="err">${esc(result.text)}</pre>`; return; }
    open = 0; drawSubs();
    $("#p-subs").scrollTop = 0;
  }
  function drawSubs() {
    const mine = subs(p.id), box = $("#p-subs");
    $("#t-subs .count").textContent = mine.length ? ` (${mine.length})` : "";
    if (!mine.length) { box.innerHTML = '<p class="hush">Nothing submitted yet. Submit runs your code on every test and measures how its steps grow.</p>'; return; }
    const s = mine[open], r = s.result;
    box.innerHTML = `${report(s, p, next)}
      <div class="under"><button type="button" class="quiet" id="view">${open || s.code !== cm.getValue() ? "Put this code in the editor" : ""}</button></div>
      <h3>All submissions</h3><ol class="history">${mine.map((q, i) => `<li><button type="button" data-sub="${i}" aria-pressed="${i === open}"><b class="${q.result.verdict === "ok" ? "yes" : "no"}">${VERDICT[q.result.verdict]}</b><span>${q.result.total ? `${q.result.passed}/${q.result.total} tests` : ""}</span><span>${q.result.growth && q.result.growth.fit ? CLASS[q.result.growth.fit] : ""}</span><time>${when(q.at)}</time></button></li>`).join("")}</ol>`;
    const view = $("#view");
    if (!view.textContent) view.remove(); else view.addEventListener("click", () => { cm.setValue(s.code); cm.focus(); say(`Loaded. ${key}Z brings yours back.`); if (!wideEnough()) $(".code").scrollIntoView({ block: "start" }); });
    $$("[data-sub]", box).forEach((b) => b.addEventListener("click", () => { open = +b.dataset.sub; drawSubs(); box.scrollTop = 0; }));
    if (!open && s.code === cm.getValue()) mark(r.line || (r.first && r.first.line));
    drawChart();
  }
  function drawChart() { const g = $("#growth"); if (g && g.clientWidth) { const r = subs(p.id)[open].result; Growth.draw(g, r.growth.rows, p.growth.ref); } }
  drawSubs();

  $("#run").addEventListener("click", run);
  $("#submit").addEventListener("click", submit);
  const keys = (e) => { if (!(e.metaKey || e.ctrlKey) || e.defaultPrevented) return; if (e.key === "Enter") { e.preventDefault(); submit(); } else if (e.key === "'") { e.preventDefault(); run(); } };
  let t = 0;
  const size = () => { clearTimeout(t); t = setTimeout(() => { cm.refresh(); drawChart(); }, 120); };
  addEventListener("keydown", keys); addEventListener("resize", size); addEventListener("pagehide", keepCode);
  leave = () => { keepCode(); removeEventListener("keydown", keys); removeEventListener("resize", size); removeEventListener("pagehide", keepCode); };
  arrived = (old) => {
    const id = "code." + p.id, now = S.code[p.id] ?? p.starter;
    if (!old) { cm.setValue(now); return; } // the whole page is about to be drawn again
    if (id in old && cm.getValue() === (old[id] ?? p.starter) && cm.getValue() !== now) cm.setValue(now); // leave it alone if they're typing
    if ("cases." + p.id in old && !$("#p-case").contains(document.activeElement)) { cases = S.cases[p.id] || start.map((x) => [...x]); shown = 0; drawCases(); }
    if ("subs." + p.id in old && !busy) { open = 0; drawSubs(); }
  };
  Runner.start();
  scrollTo(0, 0);
}
// the newest submissions, and always the best one
const remember = (now, before) => Account.trim([now, ...before], KEEP);
const wideEnough = () => matchMedia("(min-width: 900px)").matches;
const when = (t) => new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function description(p) {
  const names = p.params.map((q) => q.name);
  return `<h1>${p.n}. ${esc(p.title)}</h1>
  <p class="tags"><span class="level ${p.level}">${LEVEL[p.level]}</span>${solved(p.id) ? `<span class="solved">${TICK}Solved</span>` : ""}</p>
  <dl class="spec"><div><dt>Solve it with</dt><dd>${esc(p.uses)}</dd></div><div><dt>Time to aim for</dt><dd>${esc(p.goal)}</dd></div></dl>
  <div class="prose">${p.html}</div>
  ${(p.given || []).length ? `<section class="given"><h2>Provided for you</h2>${p.given.map((g) => `<pre class="java">${esc(g.code)}</pre>`).join("")}<p class="fine">This code is already there when your solution runs, so you don't have to copy it.</p></section>` : ""}
  ${p.examples.map((e, i) => `<section class="example"><h2>Example ${i + 1}</h2><dl><dt>Input</dt><dd><code>${names.map((n, k) => `${n} = ${esc(e.input[k])}`).join(", ")}</code></dd><dt>Output</dt><dd><code>${esc(e.want.text)}</code></dd></dl>${e.note}</section>`).join("")}
  <section class="limits"><h2>Constraints</h2>${p.constraints}${p.rules.map((r) => `<p>${esc(r.why)}</p>`).join("")}</section>
  ${p.followUp ? `<section><h2>Follow-up</h2>${p.followUp}</section>` : ""}
  <div class="more">${p.hints.map((h, i) => `<details><summary>Hint ${i + 1}</summary>${h}</details>`).join("")}
  <details><summary>Topics</summary><p>${p.topics.map((t) => `<span class="topic">${esc(t)}</span>`).join(" ")}</p></details>
  <details><summary>In the textbook</summary><ul>${p.sections.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></details></div>`;
}

// what the case editor calls the types that aren't plain Java
const TYPE = { list: "linked list", tree: "tree, level by level", calls: "one after the other", "list[]": "linked lists" };
// input, printed text, output and expected output of one run
function detail(x, p) {
  const part = (h, body, cls = "") => `<div class="io ${cls}"><h4>${h}</h4><pre>${body}</pre></div>`;
  return part("Input", p.params.map((q, i) => `${esc(q.name)} = ${esc(x.input[i])}`).join("\n"))
    + (x.stdout ? part("Printed", esc(x.stdout)) : "")
    + (x.message ? part("Error", esc(x.message), "bad") : "")
    + (x.status === "slow" ? part("Stopped", `Still running after ${p.limit ? num(p.limit) : "30 million"} steps${x.line ? `, in the loop or call on line ${x.line}` : ""}.`, "bad") : "")
    + (x.status === "output" ? part("Stopped", "Your code printed too much text. Is there a loop that never ends?", "bad") : "")
    + (x.out !== null ? part("Output", esc(x.out), x.status === "wrong" ? "bad" : "") : "")
    + (x.status === "slow" || x.status === "output" ? "" : x.want ? part("Expected", esc(x.want)) : '<p class="fine">This input is too large to check here, so compare the output with your own answer.</p>');
}

// everything about one submission
function report(s, p, next) {
  const r = s.result, ok = r.verdict === "ok", g = r.growth;
  let html = `<h2 class="verdict ${ok ? "yes" : "no"}">${VERDICT[r.verdict]}</h2>`;
  if (!r.total) {
    if (r.verdict === "rule") return html + `<p>${esc(r.text)} Line ${r.line} uses <code>${esc(r.word)}</code>.</p>`;
    return html + `<pre class="err">${esc(r.text)}</pre>`;
  }
  const sent = Account.turnedIn(p.id, s);
  html += `<p class="score"><b>${r.passed}</b> of ${r.total} tests passed</p><p class="points"><b>Predicted score: ${+r.points || 0} of ${FULL}</b>${best(p.id) > (r.points || 0) ? ` Your best so far is ${best(p.id)}, and that is the one that counts.` : ""}</p>${sent ? `<p class="fine sent">${sent}</p>` : ""}
    <div class="marks" role="img" aria-label="${r.passed} of ${r.total} tests passed">${r.marks.map((m, i) => `<i class="${m === "ok" ? "ok" : "no"}" title="Test ${i + 1}: ${m === "ok" ? "passed" : VERDICT[m]}"></i>`).join("")}</div>`;
  if (ok) html += `<p class="fine">The heaviest test took ${plural(r.most.steps, "step")}. All ${r.total} tests together ran in ${r.ms < 1 ? "under 1" : num(Math.round(r.ms))} ms on this computer.</p>`;
  if (r.first) html += `<section class="failed"><h3>First test that failed: test ${r.first.n}</h3><p class="fine">${esc(r.first.name)}</p>${detail(r.first, p)}</section>`;
  if (g) {
    const label = g.fit ? CLASS[g.fit] : null, fast = g.fit && ORDER.indexOf(g.fit) <= ORDER.indexOf(p.growth.fast);
    const end = g.rows[g.rows.length - 1], cut = end.steps === null;
    html += `<section class="grown"><h3>${label ? `Your steps grow like ${label}` : "Your steps don't follow one of the usual growth rates"}</h3>
      <p>${!label ? `The goal is ${esc(p.goal)}.` : fast ? `That meets the goal of ${esc(p.goal)}.` : `The goal is ${esc(p.goal)}${ok ? ". Your code passed, but there is a faster way" : ", so larger inputs take too long"}.`} ${esc(p.growth.note)}</p>
      ${g.rows.filter((x) => x.steps !== null).length > 1 ? '<div class="legend"><span><i class="key"></i>Your code</span><span><i class="key ref"></i>A fast solution</span></div><div class="plot" id="growth"></div>' : ""}
      ${cut ? `<p class="fine">At n = ${num(end.n)} your code passed 30 million steps and was stopped.</p>` : ""}
      ${Growth.table(g.rows, p.growth.ref)}
      <details class="what"><summary>What counts as a step?</summary><p>One pass of a loop is a step, and so is one method call. Library methods cost what they do inside: sorting n values is about n log n steps, and creating an array of n values is n steps. Unlike seconds, steps are the same on every computer.</p></details></section>`;
  }
  if (ok && next) html += `<p><a class="nextp" href="#${next.id}">Next: ${next.n}. ${esc(next.title)}</a></p>`;
  return html;
}

Promise.all(chapters.filter((c) => c.file).map(loadChapter)).then(() => {
  if (!all().length) { app.innerHTML = '<p class="boot">The problems didn\'t load. Check your connection and reload the page.</p>'; return; }
  for (const { p } of all()) for (const s of subs(p.id)) if (s.result.points === undefined) s.result.points = worth(p, s.result); // submissions from before there were scores
  // Progress arrived from the student's account. `old` holds the earlier values, or null if everything may have changed.
  Account.attach("ds-arena", S, save, (old) => {
    for (const { p } of all()) for (const s of subs(p.id)) s.result.points = worth(p, s.result); if (arrived) arrived(old); if (!old || !arrived) route(); });
  addEventListener("hashchange", route);
  route();
});
}

/* DS Gym: the single-page app (home → chapter → exercise workspace). */
(() => {
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = $("#app");

  /* ---------------- saved progress (in this browser; account.js also keeps it online) ---------------- */
  const KEY = "ds-gym-v1", OLD_KEY = "csc130-learn-java-v1"; // the old key keeps progress saved before the rename
  const S = Object.assign({ done: {}, code: {}, quiz: {}, last: "" }, JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || "{}"));
  const save = () => { if (Account.stopped) return; Account.stamp(); localStorage.setItem(KEY, JSON.stringify(S)); };
  // Code is only worth saving once it differs from the starting code.
  const keepCode = (ex, code) => { if (code === ex.starter) delete S.code[ex.id]; else S.code[ex.id] = code; save(); };
  let here = null; // the exercise on screen

  /* ---------------- course data ---------------- */
  let OUTLINE = null;
  const CHAPTERS = {}; // n -> parsed chapter
  async function loadOutline() {
    if (!OUTLINE) OUTLINE = await (await fetch("content/course.json", { cache: "no-cache" })).json();
    return OUTLINE;
  }
  async function loadChapter(n) {
    if (CHAPTERS[n]) return CHAPTERS[n];
    const meta = OUTLINE.chapters.find((w) => w.n === n);
    if (!meta || !meta.file) return null;
    const text = await (await fetch(meta.file, { cache: "no-cache" })).text();
    CHAPTERS[n] = Parse.parseChapter(text);
    return CHAPTERS[n];
  }
  const allEx = (chapter) => chapter.lessons.flatMap((l) => l.exercises);
  const doneCount = (exs) => exs.filter((e) => S.done[e.id]).length;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  /* ---------------- routing ---------------- */
  window.addEventListener("hashchange", route);
  async function route() {
    const h = location.hash.replace(/^#\/?/, "");
    const parts = h.split("/").filter(Boolean);
    here = null;
    await loadOutline();
    try {
      if (parts[0] === "chapter" && parts.length >= 4) return await viewExercise(+parts[1], +parts[2], +parts[3]);
      if (parts[0] === "chapter" && parts[1]) return await viewChapter(+parts[1]);
      return await viewHome();
    } catch (err) {
      console.error(err);
      app.innerHTML = `<div class="page"><div class="wrap"><h1>Something went wrong</h1><p class="lede">${esc(err.message)}</p><p><a class="btn" href="#/">Back to all chapters</a></p></div></div>`;
    }
  }

  function topbar(extra = "") {
    return `<header class="top">
      <a class="brand" href="#/"><span class="logo" aria-hidden="true">{ }</span><span>DS <b>Gym</b></span></a>
      ${extra}
      <span class="sp"></span>
      ${Account.button()}<span class="pill">Java</span>
    </header>`;
  }

  /* ---------------- home ---------------- */
  async function viewHome() {
    document.title = "DS Gym";
    const open = OUTLINE.chapters.filter((w) => w.file);
    await Promise.all(open.map((w) => loadChapter(w.n)));
    const cont = await continueTarget();
    const rows = OUTLINE.chapters.map((w) => {
      const wk = CHAPTERS[w.n];
      if (!wk) {
        return `<li class="wk locked"><span class="wk-n">${w.n}</span><div class="wk-main"><div class="wk-t">${esc(w.title)}</div><div class="wk-s">Opens later</div></div></li>`;
      }
      const exs = allEx(wk), d = doneCount(exs);
      return `<li class="wk"><a href="#/chapter/${w.n}"><span class="wk-n">${w.n}</span><div class="wk-main"><div class="wk-t">${esc(w.title)}</div>
        <div class="wk-s">${wk.lessons.length} lessons · ${exs.length} exercises</div>
        <div class="bar"><i style="width:${pct(d, exs.length)}%"></i></div></div>
        <span class="wk-go">${d === 0 ? "Start" : d === exs.length ? "Review" : "Continue"} ›</span></a></li>`;
    }).join("");
    app.innerHTML = `${topbar()}
    <main class="page">
      <section class="hero"><div class="wrap">
        <p class="eyebrow">Data Structures and Algorithms</p>
        <h1>Learn it, then write it, one small step at a time.</h1>
        <p class="lede">Each chapter goes with the same chapter of the textbook. Read a short explanation, then write the Java for that idea right away. Your code runs in the browser and is checked as you go, with pictures of your linked lists, charts of how fast things grow, and hints when you're stuck.</p>
        ${cont ? `<p><a class="btn pri big" href="${cont.href}">${esc(cont.label)}</a></p>` : ""}
      </div></section>
      <section class="wrap">
        <h2 class="sec">16 chapters</h2>
        <ol class="weeks">${rows}</ol>
        <p class="fine">${Account.note("Progress is")} Nothing you type here is graded.</p>
      </section>
    </main>`;
  }

  async function continueTarget() {
    if (S.last) {
      const p = S.last.split("/");
      const wk = await loadChapter(+p[0]);
      const ex = wk?.lessons[+p[1] - 1]?.exercises[+p[2] - 1];
      if (ex) {
        // Continue from the first unfinished exercise at or after the last one visited.
        const flat = [];
        wk.lessons.forEach((l, li) => l.exercises.forEach((e, ei) => flat.push({ e, li, ei })));
        const k = flat.findIndex((f) => f.e === ex);
        const next = flat.slice(k).find((f) => !S.done[f.e.id]) || flat[k];
        return { href: `#/chapter/${p[0]}/${next.li + 1}/${next.ei + 1}`, label: `Continue: ${next.e.title}` };
      }
    }
    return { href: "#/chapter/1/1/1", label: "Start Chapter 1" };
  }

  /* ---------------- chapter page ---------------- */
  async function viewChapter(n) {
    const meta = OUTLINE.chapters.find((w) => w.n === n);
    const wk = await loadChapter(n);
    if (!wk) { location.hash = "#/"; return; }
    document.title = `Chapter ${n}: ${meta.title} · DS Gym`;
    const exs = allEx(wk), d = doneCount(exs);
    const lessons = wk.lessons.map((l, li) => {
      const ld = doneCount(l.exercises);
      const first = l.exercises.findIndex((e) => !S.done[e.id]);
      const go = first < 0 ? 1 : first + 1;
      return `<li class="lesson-card">
        <div class="lc-head"><span class="lc-n">Lesson ${li + 1}</span><span class="lc-p">${ld}/${l.exercises.length} done</span></div>
        <h3>${esc(l.title)}</h3>
        <div class="lc-intro">${l.introHtml}</div>
        <ol class="lc-ex">${l.exercises.map((e, ei) => `<li class="${S.done[e.id] ? "done" : ""}"><a href="#/chapter/${n}/${li + 1}/${ei + 1}"><span class="tick" aria-hidden="true"></span>${esc(e.title)}${e.kind === "quiz" ? ' <span class="tag">quiz</span>' : ""}</a></li>`).join("")}</ol>
        <a class="btn ${ld < l.exercises.length ? "pri" : ""}" href="#/chapter/${n}/${li + 1}/${go}">${ld === 0 ? "Start lesson" : ld === l.exercises.length ? "Review" : "Continue"}</a>
      </li>`;
    }).join("");
    app.innerHTML = `${topbar(`<nav class="crumbs"><a href="#/">All chapters</a></nav>`)}
    <main class="page">
      <section class="hero week"><div class="wrap">
        <p class="eyebrow">Chapter ${n}</p>
        <h1>${esc(meta.title)}</h1>
        <div class="lede">${wk.introHtml}</div>
        <div class="bar big"><i style="width:${pct(d, exs.length)}%"></i></div>
        <p class="fine">${d} of ${exs.length} exercises done</p>
      </div></section>
      <section class="wrap"><ol class="lessons">${lessons}</ol></section>
    </main>`;
  }

  /* ---------------- exercise workspace ---------------- */
  let cm = null;
  let unsub = null;

  async function viewExercise(wn, ln, en) {
    const meta = OUTLINE.chapters.find((w) => w.n === wn);
    const wk = await loadChapter(wn);
    const lesson = wk?.lessons[ln - 1];
    const ex = lesson?.exercises[en - 1];
    if (!ex) { location.hash = `#/chapter/${wn}`; return; }
    here = ex;
    S.last = `${wn}/${ln}/${en}`;
    save();
    document.title = `${ex.title} · Chapter ${wn} · DS Gym`;
    if (unsub) unsub();

    // neighbors across lessons
    const flat = [];
    wk.lessons.forEach((l, li) => l.exercises.forEach((e, ei) => flat.push({ href: `#/chapter/${wn}/${li + 1}/${ei + 1}`, e })));
    const k = flat.findIndex((f) => f.e === ex);
    const prev = flat[k - 1], next = flat[k + 1];
    const nextHref = next ? next.href : `#/chapter/${wn}`;
    const nextLabel = next ? (en === lesson.exercises.length ? "Next lesson ›" : "Next ›") : "Finish chapter ›";

    const dots = lesson.exercises.map((e, ei) =>
      `<a href="#/chapter/${wn}/${ln}/${ei + 1}" class="dot ${S.done[e.id] ? "done" : ""} ${ei + 1 === en ? "on" : ""}" title="${esc(e.title)}" aria-label="Exercise ${ei + 1}: ${esc(e.title)}${S.done[e.id] ? " (done)" : ""}"></a>`).join("");

    const learn = `<section class="pane learn" aria-label="Lesson">
      <div class="scroll">
        <p class="kicker">Lesson ${ln}: ${esc(lesson.title)} · ${en} of ${lesson.exercises.length}</p>
        <h1>${esc(ex.title)}</h1>
        <div class="prose">${ex.bodyHtml}</div>
        ${ex.kind === "code" ? `<div class="instr"><h2>Instructions</h2><ol class="steps">${ex.steps.map((s, i) => `
          <li class="step" data-i="${i}"><span class="mark" aria-hidden="true">${i + 1}</span>
            <div class="sbody"><div class="stext">${s.html}</div>
              <div class="sfb" role="status"></div>
              ${s.hint ? `<button class="hint-btn" type="button">Stuck? Get a hint</button><div class="hint" hidden>${s.hint}</div>` : ""}
            </div></li>`).join("")}</ol>
          <div class="win" hidden role="status"><b>All steps done.</b> <span>Nice work. Move on when you're ready.</span></div></div>` : ""}
      </div>
    </section>`;

    const work = ex.kind === "quiz" ? quizPane(ex) : `
      <section class="pane editor" aria-label="Code editor">
        <div class="phead"><span class="ftab">Main.java</span><span class="sp"></span><span class="jstat" id="jstat"></span></div>
        <div class="cmhost" id="cmhost"></div>
        <div class="efoot">
          <button class="btn run" id="run" type="button"><span class="ico" aria-hidden="true">▶</span> Run</button>
          <span class="kbd">${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"} + Enter</span>
          <span class="sp"></span>
          <button class="btn ghost" id="reset" type="button">Reset code</button>
          <button class="btn ghost" id="sol" type="button">View solution</button>
        </div>
      </section>
      <section class="pane out" aria-label="Output">
        <div class="phead"><span>Output</span><span class="sp"></span><button class="link" id="clear" type="button">Clear</button></div>
        <div class="term" id="term" aria-live="polite"><span class="muted">Click Run to see what your code prints.</span></div>
        ${ex.viz || ex.chart ? `<div class="phead vhead"><span>${vizTitle(ex)}</span></div><div class="vizbox" id="viz"><p class="vz-empty">${vizEmpty(ex)}</p></div>` : ""}
      </section>`;

    app.innerHTML = `<div class="ws ${ex.kind === "quiz" ? "is-quiz" : ""} ${ex.viz || ex.chart ? "has-viz" : ""}">
      ${topbar(`<nav class="crumbs"><a href="#/">All chapters</a><span>›</span><a href="#/chapter/${wn}">Chapter ${wn}: ${esc(meta.title)}</a></nav>`)}
      <div class="grid">${learn}${work}</div>
      <footer class="foot">
        ${prev ? `<a class="btn" href="${prev.href}">‹ Back</a>` : `<a class="btn" href="#/chapter/${wn}">‹ Chapter ${wn}</a>`}
        <div class="dots" aria-label="Exercises in this lesson">${dots}</div>
        <a class="btn next ${S.done[ex.id] ? "pri" : ""}" id="next" href="${nextHref}">${nextLabel}</a>
      </footer>
    </div>`;

    decorate($(".learn"));
    $$(".hint-btn").forEach((b) => b.addEventListener("click", () => {
      const h = b.nextElementSibling;
      h.hidden = !h.hidden;
      b.textContent = h.hidden ? "Stuck? Get a hint" : "Hide hint";
    }));
    if (ex.kind === "quiz") mountQuiz(ex);
    else mountCode(ex);
    if (S.done[ex.id]) markWon(false);
  }

  const vizTitle = (ex) => ({ ll: "Diagram", array: "Diagram", tree: "Tree", heap: "Heap", forest: "Forest", graph: "Graph", hanoi: "Animation", calls: "Call stack" })[ex.viz] || "Chart";
  const vizEmpty = (ex) => ({
    hanoi: "Run your code to watch the discs move.",
    calls: "Run your code to watch each call get its own frame on the call stack.",
  })[ex.viz] || (ex.viz ? "Run your code to see a picture of your variables." : "Run your code to draw the chart.");

  function markWon(fresh) {
    const n = $("#next");
    n.classList.add("pri");
    if (fresh) n.classList.add("pulse");
    const w = $(".win");
    if (w) w.hidden = false;
    $$(".dots .dot.on").forEach((d) => d.classList.add("done"));
  }

  function complete(ex) {
    const fresh = !S.done[ex.id];
    S.done[ex.id] = true;
    save();
    markWon(fresh);
  }

  /* ---------- code exercises ---------- */
  function mountCode(ex) {
    const host = $("#cmhost");
    cm = CodeMirror(host, {
      value: S.code[ex.id] ?? ex.starter,
      mode: "text/x-java",
      theme: "learn",
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      matchBrackets: true,
      autoCloseBrackets: true,
      viewportMargin: Infinity,
      extraKeys: {
        Tab: (c) => (c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end")),
        "Shift-Tab": (c) => c.indentSelection("subtract"),
        Backspace: smartBackspace,
        "Cmd-Enter": () => run(ex),
        "Ctrl-Enter": () => run(ex),
        "Cmd-/": "toggleComment",
        "Ctrl-/": "toggleComment",
      },
    });
    let t = null;
    cm.on("change", () => {
      clearTimeout(t);
      t = setTimeout(() => keepCode(ex, cm.getValue()), 300);
      clearErrorLine();
    });
    $("#run").addEventListener("click", () => run(ex));
    $("#reset").addEventListener("click", () => {
      if (!confirm("Replace your code with the starting code for this exercise?")) return;
      cm.setValue(ex.starter);
      delete S.code[ex.id];
      save();
    });
    $("#sol").addEventListener("click", () => showSolution(ex));
    $("#clear").addEventListener("click", () => { $("#term").innerHTML = ""; });

    const stat = $("#jstat");
    unsub = Runner.onState((s, detail) => {
      if (!stat.isConnected) return;
      stat.className = "jstat " + s;
      stat.textContent = s === "ready" ? "Java ready" : s === "failed" ? "Java didn't load" : "Loading Java…";
      if (s === "failed") stat.title = detail || "";
    });
    Runner.start();
  }

  function smartBackspace(c) {
    if (c.somethingSelected()) return CodeMirror.Pass;
    const cur = c.getCursor();
    const before = c.getLine(cur.line).slice(0, cur.ch);
    if (before.length && /^ +$/.test(before)) {
      const n = before.length % 4 || 4;
      c.replaceRange("", { line: cur.line, ch: cur.ch - n }, cur);
      return;
    }
    return CodeMirror.Pass;
  }

  let errLine = null;
  function clearErrorLine() {
    if (errLine != null && cm) cm.removeLineClass(errLine, "background", "cm-errline");
    errLine = null;
  }

  let running = false;
  async function run(ex) {
    if (running) return;
    running = true;
    const btn = $("#run");
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" aria-hidden="true"></span> ${Runner.state === "ready" ? "Running…" : "Loading Java…"}`;
    const term = $("#term");
    if (Runner.state !== "ready") term.innerHTML = `<span class="muted">Loading…</span>`;
    keepCode(ex, cm.getValue());
    clearErrorLine();
    const res = await Runner.run({ code: cm.getValue(), checks: ex.steps.map((s) => s.test), viz: ex.viz, chart: ex.chart, trace: ex.trace });
    running = false;
    if (!btn.isConnected) return;
    btn.disabled = false;
    btn.innerHTML = `<span class="ico" aria-hidden="true">▶</span> Run`;
    if (res.cancelled) return;
    showResult(ex, res);
  }

  function showResult(ex, res) {
    const term = $("#term");
    const steps = $$(".step");
    steps.forEach((s) => { s.classList.remove("ok", "bad"); $(".sfb", s).innerHTML = ""; });
    if (res.timeout || res.fatal) {
      term.innerHTML = res.timeout
        ? `<div class="err"><b>Stopped after ${res.seconds} seconds.</b> Your code was still running, so it was stopped. Is there a loop whose condition never becomes false? (Check that something changes each time around the loop.)</div>`
        : `<div class="err">${esc(res.fatal)}</div>`;
      if (steps[0]) { steps[0].classList.add("bad"); $(".sfb", steps[0]).innerHTML = res.timeout ? "Your code didn't finish running. Fix the endless loop, then run again." : "Couldn't run your code."; }
      return;
    }
    let html = res.stdout ? `<pre class="stdout">${esc(res.stdout)}</pre>` : "";
    if (res.error && res.error.type === "OutputLimit") {
      // Put the explanation first; nobody should scroll past 10,000 lines to find it.
      const lines = res.stdout.split("\n");
      const shown = lines.slice(0, 40).join("\n");
      html = `<pre class="err">${esc(res.error.text)}</pre><pre class="stdout">${esc(shown)}${lines.length > 40 ? `\n<span class="muted">… ${(lines.length - 40).toLocaleString()} more lines not shown</span>` : ""}</pre>`;
    } else if (res.error) {
      html += `<pre class="err">${esc(res.error.text)}</pre>`;
      if (res.error.line && res.error.line <= cm.lineCount()) {
        errLine = res.error.line - 1;
        cm.addLineClass(errLine, "background", "cm-errline");
      }
    }
    if (!html) html = `<span class="muted">Your code ran. It didn't print anything.</span>`;
    term.innerHTML = html;
    term.scrollTop = res.error && res.error.type !== "OutputLimit" ? term.scrollHeight : 0;

    res.checks.forEach((c, i) => {
      const s = steps[i];
      if (!s) return;
      s.classList.add(c.ok ? "ok" : "bad");
      if (!c.ok) $(".sfb", s).innerHTML = fmtMsg(c.msg);
    });
    const allOk = res.checks.length === ex.steps.length && res.checks.every((c) => c.ok);
    if (allOk) complete(ex);
    const firstBad = steps.find((s) => s.classList.contains("bad"));
    if (firstBad) firstBad.scrollIntoView({ block: "nearest", behavior: "smooth" });

    const viz = $("#viz");
    if (viz) {
      if (["ll", "array", "tree", "heap", "forest", "graph"].includes(ex.viz)) Viz.linked(viz, res.draws || []);
      else if (ex.viz === "hanoi") Viz.hanoi(viz, res.stdout);
      else if (ex.viz === "calls") Viz.calls(viz, res.calls);
      if (ex.chart) {
        const holder = ex.viz ? viz.appendChild(document.createElement("div")) : viz;
        if (res.chart) Viz.chart(holder, res.chart);
        else if (res.error) holder.innerHTML = `<p class="vz-empty">Fix the error to see the chart.</p>`;
      }
    }
  }

  const fmtMsg = (m) => esc(m).replace(/`([^`]+)`/g, "<code>$1</code>");

  function showSolution(ex) {
    const d = document.createElement("dialog");
    d.className = "modal";
    d.innerHTML = `<h2>Solution</h2>
      <p class="muted">Try a hint first if you haven't. Reading a solution helps most after you've made a real try at it.</p>
      <pre class="code java" data-code="${esc(ex.solution)}">${esc(ex.solution)}</pre>
      <div class="row"><button class="btn" value="close" type="button" data-a="close">Close</button><span class="sp"></span><button class="btn pri" type="button" data-a="use">Replace my code with this</button></div>`;
    document.body.appendChild(d);
    decorate(d);
    d.addEventListener("click", (ev) => {
      const a = ev.target.closest("button")?.dataset.a;
      if (ev.target === d || a === "close") d.close();
      if (a === "use") { cm.setValue(ex.solution); d.close(); }
    });
    d.addEventListener("close", () => d.remove());
    d.showModal();
  }

  /* ---------- quizzes ---------- */
  function quizPane(ex) {
    return `<section class="pane quiz" aria-label="Quiz"><div class="scroll"><form id="quiz">
      ${ex.questions.map((q, qi) => `<div class="q" data-q="${qi}" role="radiogroup" aria-labelledby="qh${qi}">
        <div class="qhead" id="qh${qi}"><span class="qn">${qi + 1}</span><div>${q.html}</div></div>
        ${q.options.map((o, oi) => `<label class="opt"><input type="radio" name="q${qi}" value="${oi}"><span>${o.html}</span></label>`).join("")}
        <div class="qfb" role="status"></div>
      </div>`).join("")}
      <div class="row"><button class="btn pri" type="submit">Check answers</button><span class="qsum" role="status"></span></div>
    </form></div></section>`;
  }

  function mountQuiz(ex) {
    const form = $("#quiz");
    const saved = S.quiz[ex.id] || {};
    Object.entries(saved).forEach(([qi, oi]) => { const r = form.querySelector(`input[name="q${qi}"][value="${oi}"]`); if (r) r.checked = true; });
    decorate(form);
    form.addEventListener("change", () => $$(".q", form).forEach((f) => f.classList.remove("ok", "bad")));
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      let right = 0;
      const answers = {};
      ex.questions.forEach((q, qi) => {
        const f = form.querySelector(`[data-q="${qi}"]`);
        const pick = form.querySelector(`input[name="q${qi}"]:checked`);
        const fb = $(".qfb", f);
        f.classList.remove("ok", "bad");
        if (!pick) { fb.innerHTML = `<span class="muted">Pick an answer.</span>`; return; }
        answers[qi] = pick.value;
        const ok = q.options[+pick.value].correct;
        if (ok) right++;
        f.classList.add(ok ? "ok" : "bad");
        fb.innerHTML = ok ? `<b>Correct.</b> ${q.explain}` : `<b>Not quite.</b> Take another look and try again.`;
      });
      S.quiz[ex.id] = answers;
      save();
      $(".qsum", form).textContent = `${right} of ${ex.questions.length} correct`;
      if (right === ex.questions.length) complete(ex);
    });
  }

  /* ---------- prettify prose: syntax colors for code blocks ---------- */
  function decorate(root) {
    $$("pre.code.java", root).forEach((pre) => {
      if (pre.dataset.done) return;
      pre.dataset.done = "1";
      pre.classList.add("cm-s-learn");
      const src = pre.dataset.code ?? pre.textContent;
      pre.textContent = "";
      CodeMirror.runMode(src, "text/x-java", pre);
    });
  }

  // Progress arrived from the student's account. `old` holds the earlier values, or null if everything may have changed.
  Account.attach("ds-gym", S, save, (old) => {
    if (!here) { if (OUTLINE) route(); return; }
    const id = "code." + here.id;
    if (here.kind === "code" && old && id in old) {
      const now = S.code[here.id] ?? here.starter;
      if (cm.getValue() === (old[id] ?? here.starter) && cm.getValue() !== now) cm.setValue(now); // leave it alone if they're typing
    } else if (!old || "quiz." + here.id in old) { route(); return; }
    if (S.done[here.id]) markWon(false);
  });
  route();
})();

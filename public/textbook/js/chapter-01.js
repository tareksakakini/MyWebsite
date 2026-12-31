/* Chapter 1: Algorithm Analysis. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, supText, button, slider, choice, codeView, editor, drawArray, drawVars, stepper, plot, lab, store} = Book;
const lg = Math.log2;

/* the growth functions, always in this order and always in these colours */
const GROWTH = [
  {key: "1", name: "1", f: () => 1, color: "var(--s1)"},
  {key: "log", name: "log n", f: lg, color: "var(--s2)"},
  {key: "n", name: "n", f: n => n, color: "var(--s3)"},
  {key: "nlog", name: "n log n", f: n => n * lg(n), color: "var(--s4)"},
  {key: "n2", name: "n^2", f: n => n * n, color: "var(--s5)"},
  {key: "n3", name: "n^3", f: n => n ** 3, color: "var(--s6)"},
  {key: "2n", name: "2^n", f: n => 2 ** n, color: "var(--s7)"},
];
const G = Object.fromEntries(GROWTH.map(g => [g.key, g]));

const YEAR = 365.25 * 86400;
/* seconds as something a person can feel; lg10 is used when the number is too big to store */
function duration(sec, lg10 = Math.log10(sec)) {
  if (lg10 > 21) return `10^${Math.round(lg10 - Math.log10(YEAR))} years`;
  const y = sec / YEAR;
  if (y >= 1e9) return `${fmt(Number((y / 1e9).toPrecision(3)))} billion years`;
  if (y >= 1e6) return `${fmt(Number((y / 1e6).toPrecision(3)))} million years`;
  if (y >= 1) return `${fmt(Number(y.toPrecision(3)))} ${y < 1.005 ? "year" : "years"}`;
  for (const [size, name] of [[86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"], [1e-3, "ms"], [1e-6, "µs"]]) if (sec >= size * .9995) { const v = Number((sec / size).toPrecision(3)); return `${fmt(v)} ${v === 1 ? name.replace(/s$/, name.length > 2 ? "" : "s") : name}`; }
  return `${fmt(Number((sec * 1e9).toPrecision(3)))} ns`;
}
const parseInts = t => { const a = t.split(/[\s,;{}\[\]]+/).filter(Boolean).map(Number); return a.length && a.every(v => Number.isInteger(v) && Math.abs(v) < 2 ** 31) ? a : null; };

/* ---------- chapter opener ---------- */
{
  const box = $("opener"), W = 520, H = 330, L = 6, B = 26, R = 70, x1 = 16, y1 = 100;
  const X = n => L + n / x1 * (W - L - R), Y = v => H - B - v / y1 * (H - B - 10), g = svg("svg", {viewBox: `0 0 ${W} ${H}`});
  g.append(svg("line", {x1: L, x2: W - R, y1: H - B, y2: H - B, class: "base"}), svg("text", {x: W - R, y: H - 6, "text-anchor": "end"}, "n"));
  for (const key of ["1", "log", "n", "nlog", "n2", "2n"]) {
    const {f, name} = G[key], pts = []; let end = null;
    for (let n = key === "1" || key === "n" || key === "2n" || key === "n2" ? 0 : 1; n <= x1; n += .05) { const v = f(n); if (v > y1) break; pts.push([X(n), Y(v)]); end = pts[pts.length - 1]; }
    const out = end[0] < X(x1) - 2;
    g.append(svg("path", {d: "M" + pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L"), pathLength: 1}),
      svg("text", {x: out ? end[0] + 8 : end[0] + 8, y: out ? end[1] + 12 : end[1] + (key === "1" ? 9 : key === "log" ? -1 : 5)}, supText(name)));
  }
  box.append(g);
}

/* ---------- 1.1 Break it with one input ---------- */
{
  const box = lab("lab-break");
  const SRC = `static int max(int[] a) {
    int largest = 0;
    for (int i = 0; i < a.length; i++) {
        if (a[i] > largest) {
            largest = a[i];
        }
    }
    return largest;
}`;
  const prog = MiniJava.compile(SRC), code = codeView(SRC), out = el("div", {class: "stage"});
  const input = el("input", {type: "text", id: "break-in", value: "3, 7, 5", inputmode: "text", autocomplete: "off", spellcheck: "false", oninput: run});
  function run() {
    const a = parseInts(input.value);
    if (!a || a.length > 12) { out.replaceChildren(el("p", {class: "says"}, "Type 1 to 12 whole numbers, separated by commas.")); return; }
    const got = prog.run("max", [a]).value, want = Math.max(...a), broken = got !== want;
    out.replaceChildren(drawArray(a, {found: a.indexOf(want)}),
      el("div", {class: "stats"}, el("div", {}, el("b", {}, String(got)), "the method returns"), el("div", {}, el("b", {}, String(want)), "the right answer")),
      el("p", {class: "verdict " + (broken ? "win" : "")}, broken ? "That’s a counterexample. One input was enough to prove the method incorrect." : "Correct on this instance. That proves nothing yet, so keep trying."),
      ...broken ? [el("p", {}, "The bug is on line 2. Starting at 0 assumes that some element is at least 0. When every element is negative, the method returns a number that isn’t even in the array. Starting at ", el("code", {}, "a[0]"), " fixes it.")] : []);
  }
  box.append(el("div", {class: "split"}, code.box, el("div", {}, el("div", {class: "field"}, el("label", {for: "break-in"}, "Your array"), input),
    el("div", {class: "bar"}, button("Random array", () => { input.value = Array.from({length: 5}, () => Math.floor(Math.random() * 50)).join(", "); run(); })), out)));
  run();
}

/* ---------- 1.2 Step through a linear search ---------- */
{
  const box = lab("lab-step"), A = [31, 8, 42, 16, 23, 4, 15, 50];
  const SRC = `static boolean contains(int[] a, int target) {
    for (int i = 0; i < a.length; i++) {
        if (a[i] == target) {
            return true;
        }
    }
    return false;
}`;
  let target = 16;
  const options = [[31, "31 (first)"], [16, "16"], [50, "50 (last)"], [99, "99 (missing)"]];
  const controls = choice({id: "step-target", label: "Search for", options, value: target, onchange(v) { target = v; player.restart(); }});
  const player = stepper(box, {
    id: "step", source: SRC, method: "contains", args: () => [A, target], controls,
    draw(stage, {end, snap, run, hits}) {
      const f = snap.frames[0], i = f.vars.find(v => v.name === "i"), on = i ? i.value : -1, C = hits(3);
      stage.replaceChildren(drawArray(A, {pointers: !end && i ? {i: on} : {}, hot: !end && snap.line === 3 ? [on] : [], done: A.map((_, k) => k).slice(0, C), found: run.value && (end || snap.line === 4) ? A.indexOf(target) : -1}),
        el("div", {class: "stats"}, el("div", {}, el("b", {}, String(C)), C === 1 ? "comparison" : "comparisons"), el("div", {}, el("b", {}, end ? String(run.value) : "…"), "returned")), drawVars(end ? {vars: f.vars.filter(v => v.name !== "i")} : f));
    },
    say: ({snap, hits}) => ({2: hits(2) === 1 ? "Start the loop: set i to 0 and check that it is inside the array." : "Move i to the next index and check that it is still inside the array.", 3: "The basic operation: is this element the target?", 4: "Found it. Stop right away.", 7: "The loop ran out of elements, so the target isn’t here."}[snap.line]),
    summary: ({run}) => run.value ? `Done. It took ${run.hits[3]} ${run.hits[3] === 1 ? "comparison" : "comparisons"} to find ${target} in ${A.length} elements.` : `Done. It took ${run.hits[3]} comparisons to be sure that ${target} isn’t in the array. Every element had to be checked.`,
  });
}

/* ---------- 1.3 Measure your own computer ---------- */
{
  const box = lab("lab-measure"), sizes = [100000, 200000, 400000, 800000];
  const prog = MiniJava.compile(`static boolean contains(int[] a, int target) {
    for (int i = 0; i < a.length; i++) {
        if (a[i] == target) {
            return true;
        }
    }
    return false;
}`);
  const rows = el("tbody"), note = el("p", {class: "says", role: "status"}, "Runs the linear search above on arrays of up to 800,000 elements, looking for a value that isn’t there.");
  const cells = sizes.map(n => { const c = [fmt(n), "–", "–", "–"].map(t => el("td", {}, t)); rows.append(el("tr", {}, c)); return c; });
  const go = button("Run the experiment", () => {
    go.disabled = true; cells.forEach(c => c.slice(1).forEach(x => { x.textContent = "–"; }));
    const ratios = []; let k = 0;
    prog.run("contains", [new Int32Array(200000), 1], {maxSteps: 1e8}); // warm-up, so the first row isn't slowed by the browser getting ready
    (function row() {
      const a = new Int32Array(sizes[k]); let best = Infinity, r;
      for (let t = 0; t < 4; t++) { const t0 = performance.now(); r = prog.run("contains", [a, 1], {maxSteps: 1e8}); best = Math.min(best, performance.now() - t0); }
      const C = r.hits[3], c = best / C * 1e6; ratios.push(c);
      cells[k][1].textContent = fmt(C); cells[k][2].textContent = best.toFixed(1) + " ms"; cells[k][3].textContent = c.toFixed(0) + " ns";
      if (++k < sizes.length) { note.textContent = `Measuring n = ${fmt(sizes[k])}…`; setTimeout(row, 60); return; }
      go.disabled = false; go.textContent = "Run it again";
      const avg = ratios.reduce((s, v) => s + v) / ratios.length;
      note.textContent = `On this computer, one comparison costs about ${avg.toFixed(0)} ns. That includes the loop around it and the cost of running Java inside a web page; the same program in a real Java installation has a much smaller cost per operation and exactly the same counts. Run it again: the times wobble, and the counts don’t.`;
    })();
  }, {class: "main"});
  box.append(el("div", {class: "scroll"}, el("table", {class: "num"}, el("thead", {}, el("tr", {}, ["n", "C(n), counted", "T(n), timed", "T(n) / C(n)"].map(t => el("th", {}, t)))), rows)), el("div", {class: "bar"}, go), note);
}

/* ---------- 1.4 Best, worst and average ---------- */
{
  const box = lab("lab-cases"), A = [31, 8, 42, 16, 23, 4, 15, 50, 27, 12], n = A.length;
  let pick = 3, p = 100;
  const stage = el("div"), bars = el("div", {class: "bars", role: "img"}), stats = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"});
  const miss = button("Search for a missing value", () => { pick = n; draw(); });
  function draw() {
    const cost = pick === n ? n : pick + 1, avg = p / 100 * (n + 1) / 2 + (1 - p / 100) * n, mid = (1 + n) / 2;
    stage.replaceChildren(drawArray(A, {done: A.map((_, i) => i).slice(0, cost), found: pick < n ? pick : -1, onpick(i) { pick = i; draw(); stage.querySelectorAll("button")[i].focus(); }, label: "Click an element to search for it"}));
    bars.setAttribute("aria-label", `Comparisons needed for each target. Average ${avg.toFixed(2)}.`);
    bars.replaceChildren(...[...A, "none"].map((v, i) => el("div", {class: i === pick ? "on" : null}, el("em", {}, String(i === n ? n : i + 1)), el("span", {style: `height:${(i === n ? n : i + 1) / n * 100}%`}), el("small", {}, String(v)))),
      el("div", {class: "avgline", style: `bottom:calc(24px + ${avg / n} * 130px)`}, el("span", {}, `average ${avg.toFixed(1)}`)));
    stats.replaceChildren(...[["1", "best case"], [avg.toFixed(2).replace(/\.?0+$/, ""), "average case"], [String(n), "worst case"], [String(mid), "midpoint of best and worst"]].map(([b, t]) => el("div", {}, el("b", {}, b), t)));
    says.textContent = pick === n ? `A missing value costs ${n} comparisons: every element has to be checked.` : `Finding ${A[pick]} at index ${pick} costs ${cost} ${cost === 1 ? "comparison" : "comparisons"}.` + (p < 100 ? ` With ${100 - p}% of searches failing, the average has moved away from the midpoint.` : "");
  }
  box.append(el("p", {}, "Click any element to search for it."), stage, el("div", {class: "bar"}, miss), says, bars,
    slider({id: "cases-p", label: "Searches where the value is in the array:", min: 0, max: 100, step: 5, value: 100, show: v => v + "%", oninput(v) { p = v; draw(); }}), stats);
  draw();
}

/* ---------- 1.5 Growth curves ---------- */
{
  const box = lab("lab-growth"), on = new Set(["log", "n", "nlog", "n2"]), SIZES = [4, 6, 8, 10, 16, 25, 40, 60, 100, 160, 250, 400, 600, 1000];
  let top = 10, log = false;
  const readout = el("div", {class: "readout"}), chartBox = el("div");
  const show = v => !Number.isFinite(v) || v >= 1e15 ? null : v < 100 ? Number(v.toFixed(1)).toLocaleString("en-US") : fmt(Math.round(v));
  function read(n) {
    readout.replaceChildren(el("div", {class: "at"}, "n = " + fmt(n)), ...GROWTH.filter(g => on.has(g.key)).map(g => el("div", {}, el("i", {style: `background:${g.color}`}), el("span", {}, supText(g.name)), el("b", {}, g.key === "2n" && n > 49 ? supText("about 10^" + Math.round(n * Math.log10(2))) : show(g.f(n))))));
  }
  function spec() {
    const shown = GROWTH.filter(g => on.has(g.key)), tame = shown.filter(g => g.key !== "2n" && g.key !== "n3"), lead = (tame.length ? tame : shown).at(-1);
    const max = lead ? Math.max(4, Math.min(1e300, lead.f(top))) : 10;
    return {x: [1, top], y: log ? [1, Math.max(10, Math.min(1e12, max * (tame.length < shown.length ? 1e3 : 1)))] : [0, max], log, ylabel: log ? "operations (each gridline multiplies)" : "operations", lines: shown, label: `Growth of ${shown.map(g => supText(g.name)).join(", ")} for n up to ${top}`, hover: read, leave: () => read(top)};
  }
  const chart = plot(chartBox, spec()), redraw = () => { chart.update(spec()); read(top); };
  const picks = el("fieldset", {class: "choice"}, el("legend", {}, "Show"), GROWTH.map(g => el("label", {}, el("input", {type: "checkbox", id: "grow-show-" + g.key, checked: on.has(g.key), onchange(e) { if (e.target.checked) on.add(g.key); else on.delete(g.key); redraw(); }}), el("span", {}, el("i", {style: `background:${g.color}`}), supText(g.name)))));
  box.append(picks, slider({id: "grow-n", label: "Largest n:", min: 0, max: SIZES.length - 1, value: 3, show: i => fmt(SIZES[i]), oninput(i) { top = SIZES[i]; redraw(); }}), chartBox, readout,
    el("label", {class: "tick"}, el("input", {type: "checkbox", id: "grow-log", onchange(e) { log = e.target.checked; redraw(); }}), " Use a logarithmic scale, to see the small curves again"),
    el("p", {class: "says"}, "Move across the chart to read exact values. By n = 1,000, n log n is already squashed against the floor by n². Add 2ⁿ and it leaves through the ceiling almost immediately."));
  read(top);
}

/* ---------- 1.6 How long would you wait? ---------- */
{
  const box = lab("lab-time"), rows = ["log", "n", "nlog", "n2", "2n"].map(k => G[k]);
  const lg10 = {log: L => Math.log10(Math.max(1, L * lg(10))), n: L => L, nlog: L => L + Math.log10(Math.max(1, L * lg(10))), n2: L => 2 * L, "2n": L => 10 ** L * Math.log10(2)};
  let mode = "wait", e = 4, op = -6, budget = 60, speed = 2;
  const body = el("div"), says = el("p", {class: "says", role: "status"});
  const LO = -9, HI = 18; // the bar runs from a nanosecond to about 30 billion years, on a log scale
  const marks = [[-9, "1 ns"], [-6, "1 µs"], [-3, "1 ms"], [0, "1 s"], [Math.log10(86400), "1 day"], [Math.log10(YEAR * 100), "a century"], [Math.log10(4.35e17), "age of the universe"]];
  const color = s => s < 0 ? "good" : s < 3.6 ? "ok" : "bad";
  function wait() {
    body.replaceChildren(el("div", {class: "waits"}, rows.map(g => {
      const s = lg10[g.key](e) + op, w = Math.max(1.5, Math.min(100, (s - LO) / (HI - LO) * 100));
      return el("div", {}, el("span", {class: "nm"}, supText(g.name)), el("div", {class: "track"}, el("div", {class: color(s), style: `width:${w}%`})), el("b", {}, supText(duration(10 ** s, s))));
    }), el("div", {class: "scale", "aria-hidden": "true"}, el("span"), el("div", {}, marks.map(([v, t]) => el("small", {style: `left:${(v - LO) / (HI - LO) * 100}%`}, t))), el("span"))));
    const n = 10 ** e;
    says.textContent = `For n = ${fmt(n)}: n log n takes ${duration(10 ** (lg10.nlog(e) + op))}, and n² takes ${duration(10 ** (lg10.n2(e) + op))}.` + (e === 1 ? " With ten items, it hardly matters which algorithm you choose." : "");
  }
  /* largest n whose work fits in `ops` operations */
  const largest = (key, ops) => { if (key === "log") return Infinity; if (key === "2n") return Math.floor(lg(ops)); const f = G[key].f; let a = 1, b = ops; while (b - a > .5) { const m = (a + b) / 2; if (f(m) <= ops) a = m; else b = m; } return Math.floor(f(Math.ceil(a)) <= ops ? Math.ceil(a) : a); };
  function buy() {
    const ops = budget / 10 ** op;
    body.replaceChildren(el("div", {class: "scroll"}, el("table", {class: "num"}, el("thead", {}, el("tr", {}, ["Growth", "Largest n today", `Largest n, ${fmt(speed)}× faster`, "Gain"].map((t, i) => el("th", {class: i ? null : "name"}, t)))),
      el("tbody", {}, rows.slice(1).map(g => { const a = largest(g.key, ops), b = largest(g.key, ops * speed); return el("tr", {}, el("td", {class: "name"}, supText(g.name)), el("td", {}, fmt(a)), el("td", {}, fmt(b)), el("td", {}, g.key === "2n" ? `+${b - a} items` : `× ${Number((b / a).toPrecision(3))}`)); })))));
    says.textContent = `The table shows how much data each algorithm can finish in ${budget === 1 ? "one second" : budget === 60 ? "one minute" : "one hour"}. (log n is left out: it handles more data than you could ever store.)`;
  }
  const opPick = choice({id: "time-op", label: "One operation takes", options: [[-6, "1 microsecond"], [-9, "1 nanosecond"]], value: op, onchange(v) { op = v; draw(); }});
  const waitBox = el("div", {}, slider({id: "time-n", label: "Number of items, n:", min: 1, max: 9, value: 4, show: v => fmt(10 ** v), oninput(v) { e = v; draw(); }}));
  const buyBox = el("div", {class: "pair"}, choice({id: "time-budget", label: "Time available", options: [[1, "1 second"], [60, "1 minute"], [3600, "1 hour"]], value: 60, onchange(v) { budget = v; draw(); }}),
    choice({id: "time-speed", label: "New computer", options: [[2, "2× faster"], [10, "10×"], [1000, "1,000×"]], value: 2, onchange(v) { speed = v; draw(); }}));
  function draw() { waitBox.hidden = mode !== "wait"; buyBox.hidden = mode === "wait"; if (mode === "wait") wait(); else buy(); }
  box.append(choice({id: "time-mode", label: "Question", options: [["wait", "How long does it take?"], ["buy", "What does a faster computer buy?"]], value: mode, onchange(v) { mode = v; draw(); }}), opPick, waitBox, buyBox, body, says);
  draw();
}

/* ---------- 1.7 Find c and n0 ---------- */
{
  const box = lab("lab-bound");
  const F = [{name: "12n − 1", f: n => 12 * n - 1, rank: 2}, {name: "2n + 40", f: n => 2 * n + 40, rank: 2}, {name: "½n^2 + 3n", f: n => n * n / 2 + 3 * n, rank: 4}, {name: "3n log n + 5n", f: n => 3 * n * lg(n) + 5 * n, rank: 3}];
  const K = [{name: "n", key: "n", rank: 2}, {name: "n log n", key: "nlog", rank: 3}, {name: "n^2", key: "n2", rank: 4}];
  const CS = [.5, 1, 2, 3, 4, 5, 6, 8, 10, 11, 12, 13, 15, 20, 30, 50];
  let f = 0, k = 0, c = 5, n0 = 5;
  const chartBox = el("div"), says = el("p", {class: "verdict", role: "status"});
  /* first n >= n0 where f(n) > c·g(n), or 0 if there is none: exact for small n, then doubling */
  function breaks() {
    const g = G[K[k].key].f, bad = n => F[f].f(n) > c * g(n) * (1 + 1e-12);
    for (let n = n0; n <= 5000; n++) if (bad(n)) return n;
    if (F[f].rank > K[k].rank) { let b = 5000; while (!bad(b)) b *= 2; let a = b / 2; while (b - a > 1) { const m = Math.floor((a + b) / 2); if (bad(m)) b = m; else a = m; } return b; }
    return 0;
  }
  function spec() {
    const g = G[K[k].key].f, top = 40, ymax = Math.max(F[f].f(top), Math.min(c * g(top), F[f].f(top) * 1.6));
    return {x: [1, top], y: [0, ymax], height: 320, right: 110, label: "f(n) compared with c times g(n)", lines: [{name: "f(n)", f: F[f].f, color: "var(--s7)"}, {name: "c · g(n)", f: n => c * g(n), color: "var(--s2)", dash: "7 5"}],
      under(area, {X, Y, T, H, B}) {
        for (let n = n0; n < top; n += .25) { const a = F[f].f(n), b = c * g(n); if (a > b) area.append(svg("rect", {x: X(n), width: X(n + .25) - X(n) + .4, y: Y(a), height: Math.max(0, Y(b) - Y(a)), class: "badzone"})); }
        area.append(svg("rect", {x: X(1), width: X(n0) - X(1), y: T, height: H - T - B, class: "ignored"}), svg("line", {x1: X(n0), x2: X(n0), y1: T, y2: H - B, class: "n0"}), svg("text", {x: X(n0) + 6, y: T + 14}, "n₀"));
      }};
  }
  const chart = plot(chartBox, spec());
  function draw() {
    chart.update(spec());
    const at = breaks(), fn = supText(F[f].name), gn = supText(K[k].name), never = F[f].rank > K[k].rank;
    says.className = "verdict " + (at ? "" : "win");
    says.textContent = !at ? `It works. ${fn} ≤ ${c} · ${gn} for every n ≥ ${n0}, so f(n) is O(${gn}).` + (F[f].rank < K[k].rank ? " This bound is loose, though: a smaller g(n) would do." : "")
      : never ? `f(n) gets above c · g(n) at n = ${fmt(at)}` + (at > 40 ? ", past the edge of this chart." : ".") + ` Try any c you like: ${fn} grows faster than ${gn}, so it always gets above in the end. It is not O(${gn}).`
      : `Not yet. At n = ${fmt(at)}, f(n) = ${fmt(F[f].f(at))} is above c · g(n) = ${fmt(c * G[K[k].key].f(at))}. Raise c, or start later with a larger n₀.`;
  }
  box.append(el("div", {class: "pair"}, choice({id: "bound-f", label: "f(n) =", options: F.map((x, i) => [i, supText(x.name)]), value: 0, onchange(v) { f = v; draw(); }}), choice({id: "bound-g", label: "g(n) =", options: K.map((x, i) => [i, supText(x.name)]), value: 0, onchange(v) { k = v; draw(); }})),
    el("div", {class: "pair"}, slider({id: "bound-c", label: "c =", min: 0, max: CS.length - 1, value: 5, show: i => String(CS[i]), oninput(i) { c = CS[i]; draw(); }}), slider({id: "bound-n0", label: "n₀ =", min: 1, max: 30, value: 5, oninput(v) { n0 = v; draw(); }})), chartBox, says);
  draw();
}

/* ---------- 1.8 Which term does the work? ---------- */
{
  const box = lab("lab-terms");
  const T = [{name: "n^2 + 100n + 5000", terms: [["n^2", n => n * n], ["100n", n => 100 * n], ["5000", () => 5000]]}, {name: "3000n + 7", terms: [["3000n", n => 3000 * n], ["7", () => 7]]}, {name: "2n^5 + 3n^3 + 5", terms: [["2n^5", n => 2 * n ** 5], ["3n^3", n => 3 * n ** 3], ["5", () => 5]]}];
  const N = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 100000, 1000000];
  let t = 0, i = 3;
  const bar = el("div", {class: "share"}), list = el("div", {class: "readout"}), says = el("p", {class: "says", role: "status"});
  function draw() {
    const n = N[i], v = T[t].terms.map(([name, f]) => [name, f(n)]), sum = v.reduce((s, x) => s + x[1], 0), pc = x => x / sum * 100, tint = ["var(--s7)", "var(--s2)", "var(--s3)"];
    const pct = x => pc(x) > 99.99 && pc(x) < 100 ? "over 99.99%" : pc(x) < .01 ? "under 0.01%" : Number(pc(x).toFixed(pc(x) < 1 || pc(x) > 99 ? 2 : 1)) + "%";
    bar.replaceChildren(...v.map(([name, x], k) => el("div", {style: `flex-basis:${pc(x)}%;background:${tint[k]}`, title: `${supText(name)}: ${pct(x)}`})));
    list.replaceChildren(el("div", {class: "at"}, "n = " + fmt(n)), ...v.map(([name, x], k) => el("div", {}, el("i", {style: `background:${tint[k]}`}), el("span", {}, supText(name)), el("b", {}, pct(x)))));
    const lead = pc(v[0][1]), big = v.reduce((a, b) => b[1] > a[1] ? b : a);
    says.textContent = big[0] !== v[0][0] ? `At n = ${fmt(n)}, the term ${supText(big[0])} is still the largest. Keep going.` : lead < 99 ? `The fastest-growing term, ${supText(v[0][0])}, has taken the lead with ${pct(v[0][1])} of the work.` : `${supText(v[0][0])} is now practically the whole story. Dropping the rest changes almost nothing.`;
  }
  box.append(choice({id: "terms-f", label: "C(n) =", options: T.map((x, k) => [k, supText(x.name)]), value: 0, onchange(v) { t = v; draw(); }}), slider({id: "terms-n", label: "n =", min: 0, max: N.length - 1, value: 3, show: k => fmt(N[k]), oninput(v) { i = v; draw(); }}), bar, list, says);
  draw();
}

/* ---------- 1.9 The Big-O lab ---------- */
{
  const box = lab("lab-bigo");
  const P = [
    {name: "Program A", line: 4, why: "The loop always makes 100 passes. It never looks at n, so the count is constant. It doesn’t matter that 100 is a biggish number.", src: `static int run(int[] values) {
    int total = 0;
    for (int i = 0; i < 100; i++) {
        total += values[i];
    }
    return total;
}`},
    {name: "Program B", line: 0, why: "Two loops, one after the other. Each makes n passes, and n + n = 2n is still linear.", src: `static int run(int[] array) {
    int sum = 0;
    for (int x = 0; x < array.length; x++) {
        sum += array[x];
    }
    for (int x = 0; x < array.length; x++) {
        sum -= array[x];
    }
    return sum;
}`},
    {name: "Program C", line: 5, why: "The inner loop makes 0 + 1 + 2 + … + (n − 1) = n(n − 1)/2 passes. That is half of n², and constants don’t count.", src: `static int run(int[] array) {
    int sum = 0;
    for (int x = 0; x < array.length; x++) {
        for (int y = 0; y < x; y++) {
            sum += x - y;
        }
    }
    return sum;
}`},
    {name: "Program D", line: 4, why: "Each pass cuts n in half, so there are about log n passes. Even at n = 640 the loop barely gets started.", src: `static int run(int n) {
    int steps = 0;
    while (n > 1) {
        n = n / 2;
        steps++;
    }
    return steps;
}`},
    {name: "Program E", line: 5, why: "The outer loop makes n passes. The inner variable doubles each time, so the inner loop makes about log n passes. Nested loops multiply: n log n.", src: `static int run(int n) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 1; j < n; j = j * 2) {
            count++;
        }
    }
    return count;
}`},
    {name: "Program F", line: 5, why: "Each call makes two more calls with n − 1, so one more item doubles the work. You will meet this shape again in section 1.7.", src: `static int run(int n) {
    if (n == 0) {
        return 1;
    }
    return run(n - 1) + run(n - 1);
}`},
    {name: "Your own", line: 0, why: "", src: `// The lab calls the first method. Its parameter can be
// int n, or an array int[] a that the lab fills with n numbers.
static int run(int[] a) {
    int pairs = 0;
    for (int i = 0; i < a.length; i++) {
        for (int j = i + 1; j < a.length; j++) {
            if (a[i] + a[j] == 100) {
                pairs++;
            }
        }
    }
    return pairs;
}`},
  ];
  const saved = store.get("ch1-lab") || {}; // code the reader changed, kept in their own browser
  P.forEach((p, i) => { if (typeof saved[i] === "string") p.edited = saved[i]; });
  const keep = () => store.set("ch1-lab", Object.fromEntries(P.map((p, i) => [i, p.edited]).filter(x => x[1])));
  const CLASSES = ["1", "log", "n", "nlog", "n2", "2n"], label = k => `O(${supText(G[k].name)})`;
  let at = 0, guess = null, data = null;
  const says = el("p", {class: "says", role: "status"}), result = el("div", {class: "result"});
  const count = el("p", {class: "small"});
  const ed = editor({id: "bigo-code", value: P[0].src, onchange() { data = null; P[at].edited = ed.value; keep(); reset(); }, onpick() { if (data) run(); note(); }});
  const program = choice({id: "bigo-prog", label: "Program", options: P.map((p, i) => [i, p.name]), value: 0, onchange: load});
  const predict = choice({id: "bigo-guess", label: "Your prediction", options: CLASSES.map(k => [k, label(k)]), value: null, onchange(v) { guess = v; go.disabled = false; if (data) show(); else reset(); }});
  const go = button("Run it", run, {class: "main", disabled: true});
  const undo = button("Restore the original code", () => { delete P[at].edited; keep(); load(at); });

  function note() { count.textContent = ed.picked ? `Counting how many times line ${ed.picked} runs. Click the number again to count every line.` : "Counting every line that runs. Click a line number to count only that line."; }
  function reset() { result.replaceChildren(el("p", {class: "empty"}, guess ? "Prediction noted. Run the program to test it." : "Read the code and choose a prediction. The Run button unlocks after that.")); says.textContent = ""; undo.hidden = !P[at].edited; note(); }
  function load(i) { at = i; data = null; guess = null; predict.set(null); go.disabled = true; ed.set(P[i].edited || P[i].src, P[i].edited ? 0 : P[i].line); reset(); }

  /* measure: double n while it stays cheap; if the cost explodes, use small steps instead */
  function measure(prog) {
    const m = prog.methods[0], type = m.params[0] && m.params[0].type;
    if (m.params.length !== 1 || !["int", "int[]", "long"].includes(type)) throw new MiniJava.JavaError("The lab needs the first method to take exactly one parameter: int n, or int[] a", m.line);
    const input = n => type === "int[]" ? Array.from({length: n}, (_, i) => (i * 7919 + 13) % 1000) : n;
    const go = sizes => { const out = []; for (const n of sizes) { const r = prog.run(m.name, [input(n)], {maxSteps: 1.5e6}); if (r.error) { if (r.over && out.length) break; throw r.error; } out.push([n, ed.picked ? r.hits[ed.picked] || 0 : r.steps]); } return out; };
    const base = type === "int[]" && /\b100\b/.test(ed.value) && at === 0 ? [100, 200, 400, 800, 1600, 3200] : [10, 20, 40, 80, 160, 320, 640];
    const pts = go(base); if (pts.length >= 5) return pts;
    const small = go([2, 4, 6, 8, 10, 12, 14, 16]);
    return small.length >= 4 ? small : go([1, 2, 3, 4, 5, 6, 7, 8]);
  }
  /* the class whose curve, scaled by one constant, stays closest to the dots */
  function closest(pts) {
    const use = pts.filter(p => p[1] > 0).slice(-5); if (use.length < 3) return null;
    let best = null, low = Infinity;
    for (const k of [...CLASSES, "n3"]) { const r = use.map(([n, c]) => Math.log(c / G[k].f(n))), m = r.reduce((a, b) => a + b) / r.length, v = r.reduce((a, b) => a + (b - m) ** 2, 0); if (v < low) { low = v; best = k; } }
    return best;
  }
  function run() {
    ed.flag(0);
    try { data = measure(MiniJava.compile(ed.value)); show(); }
    catch (e) { if (!(e instanceof MiniJava.JavaError)) throw e; data = null; ed.flag(e.line); result.replaceChildren(el("p", {class: "verdict"}, `Line ${e.line}: ${e.message}.`.replace(/([.?!])\.$/, "$1"))); says.textContent = ""; }
  }
  function show() {
    const mine = guess, last = data[data.length - 1], best = closest(data), chartBox = el("div"), top = Math.max(...data.map(p => p[1]), 1), scale = last[1] / G[mine].f(last[0]);
    result.replaceChildren(chartBox, el("div", {class: "scroll"}, el("table", {class: "num compact"}, el("tbody", {}, [["n", p => fmt(p[0])], ["count", p => fmt(p[1])], ["× previous", (p, i) => i && data[i - 1][1] ? Number((p[1] / data[i - 1][1]).toFixed(2)) : "–"]].map(([h, f]) => el("tr", {}, el("th", {class: "name"}, h), data.map((p, i) => el("td", {}, String(f(p, i))))))))));
    plot(chartBox, {x: [0, last[0] * 1.02], y: [0, top * 1.12], height: 280, right: 118, ylabel: "times run", label: "Measured counts with your predicted curve", lines: [
      {name: label(mine), f: n => n < 1 ? (mine === "1" ? scale : NaN) : scale * G[mine].f(n), color: "var(--s2)", dash: "7 5"}, {name: "measured", pts: data, dotsOnly: true, noLabel: true, color: "var(--s7)"}]});
    const right = best === guess, why = !P[at].edited && P[at].why;
    says.className = "verdict " + (right ? "win" : "");
    says.textContent = best === null ? "The count is too small to judge. Click a line that runs more often." : best === "n3" ? "This grows faster than n². The closest match is O(n³)." : right ? `The dots sit on your curve: ${label(guess)}. ${why || ""}` : `The dots (measured) don’t follow your dashed curve. The count grows ${rankOf(best) > rankOf(guess) ? "faster" : "more slowly"} than ${label(guess)}. Choose another prediction and compare.`;
  }
  const rankOf = k => GROWTH.findIndex(g => g.key === k);
  box.append(program, el("div", {class: "split even"}, el("div", {}, ed.box, count, undo), el("div", {}, predict, el("div", {class: "bar"}, go), result, says)));
  load(0);
}

/* ---------- Towers of Hanoi: drawing shared by 1.10 and 1.11 ---------- */
const DISC = ["var(--s7)", "var(--s5)", "var(--s8)", "var(--s2)", "var(--s4)", "var(--s3)", "var(--s1)"];
const NAMES = ["A", "B", "C"];
function pegs(state, n, {lifted = -1, onpeg, moved} = {}) {
  return el("div", {class: "pegs", style: `--n:${n}`}, state.map((stack, p) => el(onpeg ? "button" : "div", {type: onpeg && "button", class: "peg" + (lifted === p ? " lifted" : ""), onclick: onpeg && (() => onpeg(p)), "aria-label": `Peg ${NAMES[p]}: ${stack.length ? "discs from the bottom " + stack.join(", ") : "empty"}`, role: onpeg ? null : "img"},
    el("div", {class: "pole"}, stack.map((d, i) => el("div", {class: "disc" + (i === stack.length - 1 ? " topdisc" : "") + (d === moved ? " moved" : ""), style: `width:${26 + 70 * d / n}%;background:${DISC[(d - 1) % 7]}`}, String(d)))), el("span", {}, NAMES[p]))));
}
const freshPegs = n => [Array.from({length: n}, (_, i) => n - i), [], []];

/* ---------- 1.10 Play the puzzle ---------- */
{
  const box = lab("lab-play"), stage = el("div"), says = el("p", {class: "says", role: "status"}), stats = el("div", {class: "stats"});
  let n = 3, state, from, log;
  const undo = button("Undo", () => { const m = log.pop(); if (m) { state[m[0]].push(state[m[1]].pop()); from = -1; draw("Move undone."); } });
  function reset() { state = freshPegs(n); from = -1; log = []; draw("Move the whole stack to peg C. Click a peg to pick up its top disc, then click the peg where it should go."); }
  function peg(p) {
    const focus = () => stage.querySelectorAll(".peg")[p].focus();
    if (state[2].length === n) return;
    if (from < 0) { if (!state[p].length) { draw("That peg is empty."); focus(); return; } from = p; draw(`Disc ${state[p].at(-1)} is picked up. Where should it go?`); focus(); return; }
    if (from === p) { from = -1; draw("Put back."); focus(); return; }
    const d = state[from].at(-1), under = state[p].at(-1);
    if (under && under < d) { draw(`Not allowed: disc ${d} can’t sit on the smaller disc ${under}. Choose another peg.`); focus(); return; }
    state[p].push(state[from].pop()); log.push([from, p]); from = -1;
    const min = 2 ** n - 1, won = state[2].length === n;
    draw(won ? log.length === min ? `Solved in ${min} moves, the fewest possible.${n < 7 ? " Now try one more disc and see what happens to the count." : ""}` : `Solved in ${log.length} moves. It can be done in ${min}.` : ""); focus();
  }
  function draw(msg) {
    stage.replaceChildren(pegs(state, n, {lifted: from, onpeg: peg})); undo.disabled = !log.length;
    stats.replaceChildren(el("div", {}, el("b", {}, String(log.length)), log.length === 1 ? "move so far" : "moves so far"), el("div", {}, el("b", {}, String(2 ** n - 1)), "fewest possible"));
    says.textContent = msg || "Good. Keep going.";
  }
  box.append(slider({id: "play-n", label: "Discs:", min: 1, max: 7, value: 3, oninput(v) { n = v; reset(); }}), stage, says, el("div", {class: "bar"}, undo, button("Start over", reset)), stats);
  reset();
}

/* ---------- 1.11 Watch the recursion ---------- */
{
  const box = lab("lab-recursion"); let n = 3;
  const SRC = `static void hanoi(int disc, char from, char temp, char dest) {
    if (disc == 1) {
        System.out.println(disc + ": " + from + " to " + dest);
    } else {
        hanoi(disc - 1, from, dest, temp);
        System.out.println(disc + ": " + from + " to " + dest);
        hanoi(disc - 1, temp, from, dest);
    }
}`;
  const player = stepper(box, {
    id: "rec", stacked: true, source: SRC, method: "hanoi", args: () => [n, "A", "B", "C"], speed: 700,
    controls: slider({id: "rec-n", label: "Discs:", min: 1, max: 5, value: 3, oninput(v) { n = v; player.restart(); }}),
    draw(stage, {end, snap, out}) {
      const moves = out.split("\n").filter(Boolean).map(l => l.match(/^(\d+): (\w) to (\w)$/)), state = freshPegs(n);
      for (const [, , a, b] of moves) state[NAMES.indexOf(b)].push(state[NAMES.indexOf(a)].pop());
      const calls = end ? [] : snap.frames.map(f => `hanoi(${f.vars.slice(0, 4).map(v => v.value).join(", ")})`);
      stage.replaceChildren(pegs(state, n, {moved: moves.length ? +moves.at(-1)[1] : 0}),
        el("div", {class: "two"}, el("div", {}, el("h4", {}, "Calls in progress"), el("ol", {class: "calls"}, calls.length ? calls.map((c, i) => el("li", {class: i === calls.length - 1 ? "on" : null}, c)) : el("li", {}, "none"))),
          el("div", {}, el("h4", {}, `Printed so far (${moves.length} ${moves.length === 1 ? "move" : "moves"})`), el("pre", {class: "printed", tabindex: "0"}, out || " "))));
      const pr = stage.querySelector(".printed"); pr.scrollTop = pr.scrollHeight;
    },
    say({snap}) { const v = Object.fromEntries(snap.frames.at(-1).vars.map(x => [x.name, x.value])), k = v.disc - 1, some = k === 1 ? "disc 1" : `the top ${k} discs`; return {2: `Can we move this directly? Only if there is a single disc. Here disc = ${v.disc}.`, 3: `Base case: move disc 1 from ${v.from} to ${v.dest}.`, 5: `First, get ${some} out of the way, from ${v.from} to ${v.temp}.`, 6: `The way is clear: move disc ${v.disc} from ${v.from} to ${v.dest}.`, 7: `Finally, bring ${some} from ${v.temp} to ${v.dest}.`}[snap.line]; },
    summary: ({run}) => `Done in ${run.out.trim().split("\n").length} ${n === 1 ? "move" : "moves"}, the fewest possible for ${n} ${n === 1 ? "disc" : "discs"}.`,
  });
}

/* ---------- 1.12 The end of the world ---------- */
{
  const box = lab("lab-world"); let n = 64, rate = 1;
  const big = el("p", {class: "huge"}), sub = el("p", {class: "says", role: "status"});
  function draw() {
    const moves = 2n ** BigInt(n) - 1n, sec = Number(moves) / rate, y = sec / YEAR;
    big.textContent = y >= 1 ? (y < 100 ? Number(y.toPrecision(3)).toLocaleString("en-US") : (rate === 1 ? moves * 100n / 3155760000n : moves * 100n / 3155760000n / BigInt(rate)).toLocaleString("en-US")) + " years" : duration(sec);
    sub.textContent = `${n} ${n === 1 ? "disc needs" : "discs need"} ${moves.toLocaleString("en-US")} ${n === 1 ? "move" : "moves"}.` + (y > 1.38e10 ? ` That is about ${fmt(Math.round(y / 1.38e10))} times the age of the universe.` : y > 1e4 ? " That is longer than all of recorded history." : "");
  }
  box.append(slider({id: "world-n", label: "Discs:", min: 1, max: 64, value: 64, oninput(v) { n = v; draw(); }}),
    choice({id: "world-rate", label: "Speed", options: [[1, "Priests: 1 move per second"], [1000000, "Supercomputer: 1 move per microsecond"]], value: 1, onchange(v) { rate = v; draw(); }}), big, sub);
  draw();
}

Book.start();
})();

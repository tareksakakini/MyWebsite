/* Larger interactives that chapters share, built from widgets.js and java.js:
     Book.programs   a code stepper that offers several programs
     Book.player     a stepper for prepared pictures
     Book.workshop   an editable class whose methods can be called and stepped through
     Book.practice   "write it yourself" tasks, checked by running them
     Book.bars       an array as bars, for sorting
     Book.sortLab    a stepper for sorting methods
     Book.callStack  the calls in progress, with their variables
   and small helpers: lane and pile (a queue and a stack of tokens), vars, object, stats, table, count, join, rand. */
(function () {
"use strict";
const {el, button, choice, stepper, editor, drawVars, fmt, store, calm} = Book;

const count = (n, one, many = one + "s") => `${fmt(n)} ${n === 1 ? one : many}`;
const join = list => list.length < 3 ? list.join(" and ") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sentence = t => `${t}.`.replace(/([.?!])\.$/, "$1");

/* stats([[12, "comparisons"], ...]) draws big numbers with labels; pass a box to redraw it */
function stats(list, box = el("div", {class: "stats"})) {
  box.replaceChildren(...list.map(([v, text]) => el("div", {}, el("b", {}, typeof v === "number" ? fmt(v) : v), text)));
  return box;
}
function table(head, rows, cls = "num compact") {
  const cell = (tag, v, i) => el(tag, {class: i ? null : "name"}, v instanceof Node ? v : typeof v === "number" ? fmt(v) : v);
  return el("div", {class: "scroll"}, el("table", {class: cls}, head && el("thead", {}, el("tr", {}, head.map((h, i) => cell("th", h, i)))), el("tbody", {}, rows.map(r => el("tr", {class: r.cls || null}, r.map((v, i) => cell(i ? "td" : "th", v, i)))))));
}
/* the variables of one call as {name: value}; arrays become plain arrays. depth 0 is the running call */
function vars(snap, depth = 0) {
  const f = snap.frames[snap.frames.length - 1 - depth], out = {};
  if (f) for (const v of f.vars) out[v.name] = v.value && v.value.array ? v.value.items : v.value;
  return out;
}
/* the fields of the newest live object of a class as {name: value}, or null */
function object(snap, cls) {
  const o = snap.heap.filter(x => x.cls === cls && x.live).pop(); if (!o) return null;
  return Object.fromEntries(o.fields.map(q => [q.name, q.value && q.value.array ? q.value.items : q.value]));
}
/* a tokens row (a queue) and a pile (a stack). items: texts; done: how many at the start are used up; hot: index */
function lane(name, items, {done = 0, hot = -1, empty = "empty", tail} = {}) {
  return el("div", {class: "lane"}, el("h4", {}, name), el("div", {class: "tokens", role: "img", "aria-label": `${name}: ${items.slice(done).join(" ") || empty}`}, items.length ? items.map((t, i) => el("b", {class: (i < done ? "past " : "") + (i === hot ? "hot" : "")}, String(t))) : el("i", {}, empty), tail));
}
function pile(name, items, {hot = -1, empty = "empty", height = 5} = {}) {
  return el("div", {class: "pile"}, el("h4", {}, name), el("div", {class: "tokens", style: `min-height:${height * 38 + 14}px`, role: "img", "aria-label": `${name}, from the top: ${[...items].reverse().join(" ") || empty}`}, items.length ? items.map((t, i) => el("b", {class: i === hot ? "hot" : i === items.length - 1 ? "upper" : null}, String(t))) : el("i", {}, empty)));
}
const plain = v => v.value === null ? "null" : v.value && v.value.array ? `[${v.value.items.map(x => x && x.array ? "…" : x && x.ref ? "·" : x).join(", ")}]` : v.value && v.value.ref ? v.value.cls : v.type === "String" ? `"${v.value}"` : v.type === "char" ? `'${v.value}'` : String(v.value);
/* the calls in progress, newest on top. skip: names of methods or variables to leave out; note(frame, i) adds text */
function callStack(snap, {skip = [], note, max = 9, args = false} = {}) {
  const frames = snap.frames.filter(f => !skip.includes(f.name)), hidden = Math.max(0, frames.length - max), shown = frames.slice(hidden);
  return el("ol", {class: "frames", "aria-label": `${frames.length} calls in progress`}, shown.map((f, i) => {
    const vs = f.vars.filter(v => !skip.includes(v.name) && !(args && f.vars.indexOf(v) >= f.args));
    return el("li", {class: i === shown.length - 1 ? "on" : null}, el("b", {}, `${f.name}()`), vs.map(v => el("span", {}, `${v.name} = ${plain(v)}`)), note && el("em", {}, note(f, i + hidden)));
  }).reverse(), hidden > 0 && el("li", {class: "more"}, `and ${hidden} more below`));
}

/* an array as bars. pointers {i: 3}; hot, done: indexes; tint(i) gives a colour; under(i) a note; null values leave a gap */
function bars(values, {pointers = {}, hot = [], done = [], tint, under, max, height = 130, label} = {}) {
  const top = max || Math.max(1, ...values.filter(v => v !== null));
  return el("div", {class: "columns", role: "img", "aria-label": label || `Array: ${values.map(v => v === null ? "empty" : v).join(", ")}`}, values.map((v, i) => {
    const names = Object.keys(pointers).filter(k => pointers[k] === i);
    return el("div", {class: (hot.includes(i) ? "hot " : "") + (done.includes(i) ? "done" : "")},
      el("b", {}, v === null ? "\u00a0" : String(v)), el("span", {style: `height:${v === null ? 0 : Math.max(4, v / top * height)}px${tint && !hot.includes(i) && !done.includes(i) && tint(i) ? ";background:" + tint(i) : ""}`}), el("small", {}, String(i)), el("i", {}, names.length ? names.join(" ") : under && under(i) || "\u00a0"));
  }));
}

/* arrays to sort */
const KINDS = {random: n => shuffled(n), nearly: n => { const a = shuffled(n).sort((x, y) => x - y); for (let k = 0; k < Math.max(1, n / 8); k++) { const i = rand(0, n - 2); [a[i], a[i + 1]] = [a[i + 1], a[i]]; } return a; }, reversed: n => shuffled(n).sort((x, y) => y - x), sorted: n => shuffled(n).sort((x, y) => x - y)};
function shuffled(n) { const all = Array.from({length: Math.max(95, n)}, (_, i) => i + 5), out = []; for (let i = 0; i < n; i++) out.push(all.splice(rand(0, all.length - 1), 1)[0]); return out; }

/* sortLab(box, opts): steps through a sorting method, drawing its array `a` as bars.
   opts: those of Book.stepper, and size, first (the first array), kinds, pointers(vars) -> {name: index}, done(vars, snap, info) -> indexes,
   tint(vars, snap, info) -> i => colour, hot(vars, snap, info), held (names of variables to show), tally [[lines, text]], after(vars, info) -> nodes,
   finish(run) and finishDone(run): tint and done at the end, when the method doesn't sort the whole array */
function sortLab(box, opts) {
  const size = opts.size || 7, NAMES = {random: "Random", nearly: "Nearly sorted", sorted: "Sorted", reversed: "Reversed"}; let kind = "random", data = opts.first || KINDS.random(size), top = 1;
  const fresh = () => { data = KINDS[kind](size); S.restart(); };
  const controls = el("div", {class: "pair sorthead"}, choice({id: opts.id + "-kind", label: "Starting order", options: (opts.kinds || ["random", "nearly", "sorted", "reversed"]).map(k => [k, NAMES[k]]), value: kind, onchange(v) { kind = v; fresh(); }}), el("div", {class: "bar tail"}, button("New numbers", () => fresh()), opts.more));
  const S = stepper(box, {method: "sort", speed: 350, args: () => [data, ...(opts.extra ? opts.extra(data) : [])], ...opts, controls, stacked: false,
    draw(stage, info) {
      const {snap, end} = info, v = vars(snap), a = end ? vars(info.run.final, info.run.final.frames.length - 1).a : opts.array ? opts.array(snap) : v.a; if (!info.at) top = Math.max(...data);
      const hot = end ? [] : opts.hot ? opts.hot(v, snap, info) : [...new Set((snap.touch || []).map(t => t.i))];
      stage.replaceChildren(bars(a, {max: top, pointers: end ? {} : opts.pointers(v, snap, info), hot, done: end ? opts.finishDone ? opts.finishDone(info.run) : a.map((_, i) => i) : opts.done ? opts.done(v, snap, info) : [], tint: end ? opts.finish && opts.finish(info.run) : opts.tint ? opts.tint(v, snap, info) : null}),
        ...(opts.held && !end ? [drawVars({vars: snap.frames[snap.frames.length - 1].vars.filter(x => opts.held.includes(x.name))})] : []), ...(opts.after ? opts.after(v, info) : []),
        stats((opts.tally || []).map(([lines, text]) => [[lines].flat().reduce((t, l) => t + info.hits(l), 0), text])));
    },
    summary: opts.summary || (() => "Sorted. Try another starting order and compare the counts.")});
  return S;
}

/* programs(box, {id, label, options: [[key, text]]}, key => options for Book.stepper) */
function programs(box, {id, label, options}, build) {
  const host = el("div"); let player = null, at = options[0][0];
  const load = k => { at = k; if (player) player.stop(); host.replaceChildren(); player = stepper(host, build(k)); };
  box.append(choice({id, label, options, value: at, onchange: load}), host); load(at);
  return {reload: () => load(at), get player() { return player; }, get key() { return at; }};
}

/* player(box, {id, draw(frame, index, count), speed}) shows prepared frames one after the other: {text, win, bad, ...anything draw needs}.
   Returns {load(frames, "play" | "end" | 0), get at}. */
function player(box, {id, draw, speed = 1100, extra = []}) {
  const says = el("p", {class: "verdict", role: "status"}); let frames = [], at = 0, timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; }, go = k => { at = Math.max(0, Math.min(frames.length - 1, k)); show(); };
  const back = button("Back", () => { stop(); go(at - 1); }), next = button("Next step", () => { stop(); go(at + 1); }, {class: "main"}), play = button("Play", () => { if (timer) return stop(); if (at >= frames.length - 1) at = 0; run(); });
  const range = el("input", {type: "range", id: id + "-pos", min: "0", "aria-label": "Step", oninput() { stop(); go(+range.value); }});
  const run = () => { play.textContent = "Pause"; show(); timer = setInterval(() => { if (at >= frames.length - 1 || !box.isConnected) stop(); else go(at + 1); }, speed); };
  function show() { const f = frames[at]; draw(f, at, frames.length); says.className = "verdict" + (f.win ? " win" : f.bad ? " bad" : ""); says.textContent = f.text; range.max = frames.length - 1; range.value = at; back.disabled = at === 0; next.disabled = at === frames.length - 1; play.disabled = frames.length < 2; }
  box.append(says, el("div", {class: "bar"}, back, next, play, range, ...extra));
  return {load(list, how = 0) { stop(); frames = list; at = how === "end" ? list.length - 1 : 0; if (how === "play" && !calm.matches && list.length > 1) run(); else show(); }, get at() { return at; }, get frames() { return frames; }};
}

/* ---------- workshop ----------
   opts: id, source (the class, editable), cls (its name), make (Java that creates one), prelude (Java that runs but isn't shown),
   view(mount) -> {show(snap, {hide}), reset()}, describe(snap) -> text, health(snap) -> text when something is broken,
   values (numbers or words to offer), two (a second number, for methods with two parameters), type ("int", "String" or "char": what a value is), quiet, start (calls made at first). */
function workshop(box, opts) {
  const {id, cls, prelude = "", quiet = ["Node"], type = "int"} = opts, make = opts.make || `new ${cls}()`, key = "code-" + id, VALUES = opts.values || [15, 23, 42, 8, 4, 16, 50, 31], START = opts.source;
  const pic = el("div"), calls = el("div", {class: "cards"}), says = el("p", {class: "verdict", role: "status"}), log = el("p", {class: "small"}), view = opts.view(pic);
  const first = () => (opts.start || []).map(c => ({...c}));
  let methods = [], history = first(), steps = [], at = 0, timer = 0, next = 0, run = null, dead = new Set(), wait = 0;
  const value = el("input", {type: "text", id: id + "-v", inputmode: type === "int" ? "numeric" : null, autocomplete: "off", value: String(VALUES[0]), oninput: offer});
  const ed = editor({id: id + "-code", value: store.get(key) || START, onchange() { stop(); clearTimeout(wait); wait = setTimeout(compile, 500); store.set(key, ed.value === START ? null : ed.value); }});
  /* the typed value as Java, or null when it isn't one */
  const typed = () => { const t = value.value.trim(); if (!t) return null; if (type === "int") return /^-?\d{1,5}$/.test(t) ? String(+t) : null; if (type === "char") return t.length === 1 && t !== "'" && t !== "\\" ? `'${t}'` : null; return /^[\w .,!-]{1,14}$/.test(t) ? `"${t}"` : null; };
  const stop = () => { clearInterval(timer); timer = 0; };
  const other = opts.two === undefined ? null : el("input", {type: "text", id: id + "-w", inputmode: "numeric", autocomplete: "off", value: String(opts.two), oninput: () => offer()}), typed2 = () => other && /^\d{1,5}$/.test(other.value.trim()) ? String(+other.value) : null;
  const text = (m, v) => `${m.name}(${m.params.map((q, i) => i ? typed2() === null ? "?" : typed2() : q.type === "Node" ? `new Node(${v})` : v).join(", ")})`;
  const back = button("Back", () => { stop(); at = Math.max(0, at - 1); show(); }), fore = button("Next step", () => { stop(); at = Math.min(steps.length, at + 1); show(); }, {class: "main"});
  const again = button("Replay", () => { at = 0; show(); play(); });
  function source(list) {
    const lines = list.map(c => `it.${c.text};`), shown = ed.value.split("\n").length, last = list[list.length - 1];
    if (last && last.returns !== "void") lines[lines.length - 1] = `${last.returns} returned = ${lines[lines.length - 1]}`;
    const head = `${ed.value}\n${prelude}\nstatic void main() {\n${cls} it = ${make};\n`;
    return {code: head + lines.join("\n") + "\n}", first: head.split("\n").length, shown};
  }
  function compile() {
    ed.flag(0); steps = []; at = 0;
    try {
      const k = MiniJava.compile(source([]).code).classes.find(c => c.name === cls);
      if (!k) { fail(`The class ${cls} is missing.`); return; }
      methods = k.methods.filter(m => !m.fixed && m.name !== "toString" && !(opts.hide || []).includes(m.name) && m.params.length < (other ? 3 : 2) && m.params.every(q => q.type === "Node" || q.type === type));
      if (!history.every(c => methods.some(m => m.name === c.name && m.returns === c.returns))) history = [];
    } catch (e) { if (!(e instanceof MiniJava.JavaError)) throw e; if (e.line <= ed.value.split("\n").length) ed.flag(e.line); fail(sentence(`Line ${e.line}: ${e.message}`)); return; }
    offer(); execute(true);
  }
  function fail(msg) { methods = []; offer(); steps = []; run = null; says.className = "verdict bad"; says.textContent = msg; log.textContent = ""; back.disabled = fore.disabled = again.disabled = true; }
  function offer() {
    const v = typed();
    calls.replaceChildren(...methods.map(m => button(el("code", {}, text(m, v === null ? "?" : v)), () => {
      if (run && run.error) history.pop(); // a call that failed is forgotten
      history.push({name: m.name, returns: m.returns, text: text(m, v)});
      if (m.params.length && !opts.keep && !other) { next = (next + 1) % VALUES.length; value.value = String(VALUES[next]); offer(); }
      execute(false); calls.querySelectorAll("button")[methods.indexOf(m)]?.focus();
    }, {disabled: (m.params.length && v === null) || (m.params.length > 1 && typed2() === null) || history.length >= 40})));
  }
  function execute(quick) {
    stop(); const s = source(history); run = MiniJava.compile(s.code).run("main", [], {trace: true, quiet, maxSteps: 40000, maxTrace: 3800});
    const callLine = s.first + history.length - 1, begin = history.length ? run.trace.findIndex(t => t.line === callLine && t.frames.length === 1) : -1;
    if (run.error && begin < 0) { history = []; offer(); execute(true); says.textContent = "The new code broke one of the earlier calls, so everything starts over empty."; return; }
    dead = new Set(begin < 0 ? [] : run.trace[begin].heap.filter(o => !o.live).map(o => o.id));
    steps = begin < 0 ? [] : run.trace.slice(begin + 1).filter(t => t.line <= s.shown);
    if (steps.length > 300) steps = steps.slice(0, 300);
    at = quick || calm.matches || steps.length > 150 ? steps.length : 0; show(); if (at < steps.length) play();
  }
  function play() { stop(); const pace = steps.length > 25 ? 300 : 600; timer = setInterval(() => { if (at >= steps.length || !box.isConnected) return stop(); at++; show(); if (at >= steps.length) stop(); }, pace); }
  function show() {
    const end = at >= steps.length, snap = !end ? steps[at] : run.error ? run.trace[run.trace.length - 1] : run.final, call = history[history.length - 1];
    ed.mark(end ? 0 : snap.line); view.show(snap, {hide: dead, end});
    back.disabled = at === 0; fore.disabled = end; again.disabled = !steps.length;
    const sick = end && !run.error && opts.health ? opts.health(snap) : "", got = end && !run.error && call && call.returns !== "void" ? snap.frames[0].vars.find(v => v.name === "returned") : null;
    says.className = "verdict" + (end && (run.error || sick) ? " bad" : "");
    says.textContent = !call ? `${opts.describe(snap)} Call a method.` : !end ? `${call.text}: line ${snap.line} is next (step ${at + 1} of ${steps.length}).` : run.error ? sentence(`${call.text} stopped with an error on line ${run.error.line}. ${run.error.message}`) : `${call.text} ${got ? "returned " + (got.value && got.value.ref ? "a node" : plain(got)) : "is done"}. ${sick || opts.describe(snap)}`;
    log.textContent = history.length ? "Calls so far: " + history.map(c => c.text).join(", ") : "";
  }
  const clear = () => { stop(); history = []; next = 0; value.value = String(VALUES[0]); view.reset(); offer(); if (run) execute(true); };
  box.append(el("div", {class: "split bench"}, ed.box, el("div", {class: "sticky"}, el("div", {class: "field short"}, el("label", {for: id + "-v"}, opts.label || "Value for the next call"), other ? el("span", {class: "twin"}, value, other) : value), el("h4", {class: "gap"}, "Call a method"), calls, el("div", {class: "gap"}, pic), says, el("div", {class: "bar"}, back, fore, again), log,
    el("div", {class: "bar"}, button("Start over empty", clear), button("Restore the original code", () => { ed.set(START); store.set(key, null); compile(); })))));
  Book.registry.push({kind: "workshop", id, source: START, prelude, cls});
  compile();
}

/* ---------- practice ----------
   tasks: [{key, name, ask, stub, answer, note, prelude, tests: [{show, code, want}]}]. A test's code is the body of a Java method
   that returns a String; its result has to equal want. picture(mount, final snapshot, test) can draw what came out. */
function practice(box, {id, tasks, prelude = "", picture, quiet = ["Node"]}) {
  const solved = new Set(store.get("solved-" + id) || []), ask = el("p", {class: "goal"}), rows = el("div", {class: "tests"}), pic = el("div", {class: "gap"}), says = el("p", {class: "verdict", role: "status"});
  let T, saved = "", showing = false;
  const slot = () => `write-${id}-${T.key}`;
  const ed = editor({id: id + "-code", value: "", onchange() { if (showing) { showing = false; sol.textContent = "Show a solution"; } store.set(slot(), ed.value); idle(); }});
  function idle() { ed.flag(0); rows.replaceChildren(); pic.replaceChildren(); says.className = "verdict"; says.textContent = `Press Check my code to run ${count(T.tests.length, "test")}.`; }
  function check() {
    ed.flag(0); pic.replaceChildren(); let prog; const own = ed.value.split("\n").length;
    try { prog = MiniJava.compile(ed.value + "\n" + (T.prelude === undefined ? prelude : T.prelude) + "\n" + T.tests.map((t, i) => `static String test${i}() { ${t.code} }`).join("\n")); }
    catch (e) { if (!(e instanceof MiniJava.JavaError)) throw e; const mine = e.line <= own; if (mine) ed.flag(e.line); rows.replaceChildren(); says.className = "verdict bad"; says.textContent = mine ? sentence(`Line ${e.line}: ${e.message}`) : sentence(`Keep the names and first lines as they were. ${e.message}`); return; }
    const out = T.tests.map((t, i) => { const r = prog.run("test" + i, [], {trace: !!picture, quiet, maxSteps: picture ? 20000 : 400000, maxTrace: 20000}); return {t, r, ok: !r.error && r.text === t.want, got: r.error ? (r.over || /too long|too many/i.test(r.error.message) ? "it never finished" : r.error.message) : `it gave ${r.text === "" ? "nothing" : r.text}`, line: r.error && r.error.line <= own ? r.error.line : 0}; });
    const wrong = out.findIndex(o => !o.ok), good = out.filter(o => o.ok).length;
    const pick = i => { const o = out[i]; [...rows.children].forEach((r, k) => r.setAttribute("aria-pressed", String(k === i))); pic.replaceChildren(); if (picture) picture(pic, o.r.error ? o.r.trace[o.r.trace.length - 1] : o.r.final, o.t); };
    rows.replaceChildren(...out.map((o, i) => el("button", {type: "button", class: o.ok ? "ok" : "no", onclick: () => pick(i)}, el("b", {}, o.ok ? "✓" : "✗"), el("span", {}, o.t.show, el("small", {}, "Expected: " + (o.t.want === "" ? "nothing" : o.t.want)), !o.ok && el("small", {class: "got"}, `But ${o.got}${o.line ? ` (line ${o.line})` : ""}`)))));
    pick(wrong < 0 ? out.length - 1 : wrong); if (wrong >= 0 && out[wrong].line) ed.flag(out[wrong].line);
    says.className = "verdict " + (wrong < 0 ? "win" : ""); says.textContent = wrong < 0 ? `All ${out.length} tests pass. ${T.note}` : `${good} of ${out.length} tests pass.${picture ? " The picture shows what the first failing test left behind." : ""}`;
    if (wrong < 0 && !showing && !solved.has(T.key)) { solved.add(T.key); store.set("solved-" + id, [...solved]); marks(); }
  }
  const sol = button("Show a solution", () => { showing = !showing; if (showing) { saved = ed.value; ed.set(T.answer); sol.textContent = "Back to my code"; check(); } else { ed.set(saved); sol.textContent = "Show a solution"; idle(); } });
  function open(key) { T = tasks.find(t => t.key === key); showing = false; sol.textContent = "Show a solution"; ask.replaceChildren(el("b", {}, "Your task: "), T.ask); ed.set(store.get(slot()) || T.stub); idle(); }
  const pickTask = choice({id: id + "-task", label: "Method to write", options: tasks.map(t => [t.key, t.name]), value: tasks[0].key, onchange: open});
  const marks = () => pickTask.querySelectorAll("span").forEach((s, i) => s.classList.toggle("solved", solved.has(tasks[i].key)));
  box.append(pickTask, ask, el("div", {class: "split even"}, el("div", {}, ed.box, el("div", {class: "bar"}, button("Check my code", check, {class: "main"}), sol, button("Start over", () => { showing = false; sol.textContent = "Show a solution"; store.set(slot(), null); ed.set(T.stub); idle(); }))), el("div", {}, says, rows, pic)));
  for (const t of tasks) Book.registry.push({kind: "practice", id: `${id}/${t.key}`, source: t.answer, prelude: t.prelude === undefined ? prelude : t.prelude, tests: t.tests});
  marks(); open(tasks[0].key);
}

Object.assign(Book, {count, join, rand, stats, table, vars, object, lane, pile, plain, callStack, bars, sortLab, KINDS, shuffled, programs, player, workshop, practice});
})();

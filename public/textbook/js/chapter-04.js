/* Chapter 4: Recursion. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, stepper, codeView, lab, memory, count, join, stats, vars, callStack, programs, workshop, practice, drawVars} = Book;

/* what every program in this chapter shows: the call stack, the shared variables and the printed text */
function scene(stage, {snap, out}, {note, skip} = {}) {
  stage.replaceChildren(el("h4", {}, "Call stack, newest call on top"), snap.frames.length ? callStack(snap, {note: note || ((f, i) => i < snap.frames.length - 1 ? `waiting at line ${f.line}` : ""), skip}) : el("p", {}, "Empty. The program is done."),
    ...(snap.globals.length ? [el("h4", {class: "gap"}, "Static variables"), drawVars({vars: snap.globals})] : []),
    ...(out ? [el("h4", {class: "gap"}, "Printed"), el("pre", {class: "printed small4"}, out)] : []));
}

/* ---------- chapter opener: boxes inside boxes ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}); let x = 60, y = 12, w = 400, h = 276;
  for (let i = 0; i < 7; i++) {
    g.append(svg("path", {d: `M${x + 10} ${y}H${x + w - 10}Q${x + w} ${y} ${x + w} ${y + 10}V${y + h - 10}Q${x + w} ${y + h} ${x + w - 10} ${y + h}H${x + 10}Q${x} ${y + h} ${x} ${y + h - 10}V${y + 10}Q${x} ${y} ${x + 10} ${y}Z`, pathLength: 1, style: `animation-delay:${i * .15}s` + (i === 6 ? ";fill:var(--pop)" : "")}));
    x += w * .19; y += h * .17; w *= .7; h *= .7;
  }
  $("opener").append(g);
}

/* ---------- 4.1 Whose variable is it? ---------- */
programs(lab("lab-scope"), {id: "scope-p", label: "Program", options: [["same", "Same name, two variables"], ["copy", "A parameter is a copy"], ["shared", "A shared variable"]]}, k => ({
  id: "scope", method: "main", speed: 900, source: {same: `static void hello() {
    double x = 2.5;
    System.out.println(x);
}

static void main() {
    int x = 10;
    hello();
    System.out.println(x);
}`, copy: `static void raise(int pay) {
    pay = pay + 100;
    System.out.println(pay);
}

static void main() {
    int pay = 900;
    raise(pay);
    System.out.println(pay);
}`, shared: `static int total;

static void add(int amount) {
    total = total + amount;
}

static void main() {
    total = 1000;
    add(50);
    add(7);
    System.out.println(total);
}`}[k], draw: (stage, info) => scene(stage, info),
  summary: () => ({same: "Each x belongs to its own call. They don't even have the same type, and neither can see the other.", copy: "raise changed its own copy. The pay in main is still 900.", shared: "Both methods used the same total. That is handy here, but any other method could have changed it too."})[k]}));

/* ---------- 4.2 Watch the stack grow and shrink ---------- */
stepper(lab("lab-frames"), {id: "frames", method: "main", speed: 900, source: `static void main() {
    int total = party(12);
    System.out.println(total);
}

static int party(int guests) {
    int food = pizza(guests);
    int room = rent(guests);
    return food + room;
}

static int pizza(int people) {
    int eaten = slices(people);
    int pies = eaten / 8 + 1;
    return pies * 15;
}

static int slices(int people) {
    int each = 3;
    return people * each;
}

static int rent(int people) {
    if (people > 20) return 200;
    return 80;
}`, draw: (stage, info) => scene(stage, info), say: ({snap, run, at}) => { const now = snap.frames, was = at ? run.trace[at - 1].frames : [], top = now[now.length - 1]; return now.length > was.length && at ? `${was[was.length - 1].name} called ${top.name}, so a new record was pushed.` : now.length < was.length ? `${was[was.length - 1].name} returned. Its record is gone, and ${top.name} carries on at line ${top.line}.` : `Line ${snap.line} of ${top.name} is next.`; },
  summary: () => "Every record that was pushed has been popped. pizza, slices and rent took turns using the same part of the stack."});

/* ---------- 4.3 Stack on the left, heap on the right ---------- */
let arrowIds = 0;
function stackHeap(snap) {
  const id = "sh" + ++arrowIds, W = 440, fw = 200, ox = 290, ow = 140, frames = [...snap.frames].reverse(), g = svg("g"), spots = new Map(); let y = 24;
  snap.heap.forEach((o, i) => {
    const oy = 24 + i * 78; spots.set(o.id, oy + 24); const t = svg("g", {class: o.live ? "" : "lost"}, svg("rect", {x: ox, y: oy, width: ow, height: 48, rx: 8, class: "obj"}), svg("text", {x: ox + 12, y: oy + 19, class: "cap"}, o.cls), svg("text", {x: ox + 12, y: oy + 38}, o.fields.map(f => `${f.name} = ${f.value}`).join(", ")));
    if (!o.live) t.append(svg("text", {x: ox, y: oy + 64, class: "bad"}, "unreachable")); g.append(t);
  });
  for (const [i, f] of frames.entries()) {
    const h = 28 + Math.max(1, f.vars.length) * 24; g.append(svg("rect", {x: 1, y, width: fw, height: h, rx: 8, class: i ? "fr" : "fr on"}), svg("text", {x: 12, y: y + 19, class: "cap"}, f.name + "()"));
    f.vars.forEach((v, k) => { const vy = y + 41 + k * 24, ref = v.value && v.value.ref; g.append(svg("text", {x: 12, y: vy}, `${v.name} =${ref ? "" : " " + (v.value === null ? "null" : v.value)}`)); if (ref) g.append(svg("circle", {cx: fw - 22, cy: vy - 5, r: 4.5, class: "dot"}), svg("path", {d: `M${fw - 22} ${vy - 5}C${fw + 45} ${vy - 5} ${ox - 60} ${spots.get(v.value.id)} ${ox - 4} ${spots.get(v.value.id)}`, class: "arrow", "marker-end": `url(#${id})`})); });
    y += h + 8;
  }
  const H = Math.max(y, 24 + snap.heap.length * 78, 200), words = `Stack: ${snap.frames.map(f => `${f.name} with ${f.vars.map(v => `${v.name} ${v.value && v.value.ref ? "referring to object " + v.value.id : "= " + v.value}`).join(", ") || "no variables yet"}`).join("; ")}. Heap: ${snap.heap.map(o => `${o.cls} ${o.id} ${o.fields.map(f => `${f.name} = ${f.value}`).join(", ")}${o.live ? "" : ", unreachable"}`).join("; ") || "empty"}.`;
  return el("div", {class: "canvas"}, svg("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": words, class: "sheap"}, svg("defs", {}, svg("marker", {id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto"}, svg("path", {d: "M0 0L10 5L0 10z", class: "tip"}))), svg("text", {x: 2, y: 14, class: "head"}, "Stack"), svg("text", {x: ox, y: 14, class: "head"}, "Heap"), g));
}
programs(lab("lab-heap"), {id: "heap-p", label: "Program", options: [["make", "An object outlives the call"], ["fill", "Two variables, one object"], ["swap", "Replacing the object"]]}, k => ({
  id: "heap", method: "main", speed: 900, stacked: true, source: {make: `class Box {
    int value;
}

static Box make(int v) {
    Box b = new Box();
    b.value = v;
    return b;
}

static void main() {
    Box mine = make(7);
    System.out.println(mine.value);
}`, fill: `class Box {
    int value;
}

static void fill(Box b) {
    b.value = 99;
}

static void main() {
    Box mine = new Box();
    fill(mine);
    System.out.println(mine.value);
}`, swap: `class Box {
    int value;
}

static void replace(Box b) {
    b = new Box();
    b.value = 99;
}

static void main() {
    Box mine = new Box();
    replace(mine);
    System.out.println(mine.value);
}`}[k], draw(stage, {snap, out}) { stage.replaceChildren(stackHeap(snap), ...(out ? [el("h4", {class: "gap"}, "Printed"), el("pre", {class: "printed small4"}, out)] : [])); },
  summary: () => ({make: "b is gone, but the box it referred to is still there, because its location was returned and stored in mine.", fill: "Only the reference was copied. b and mine led to the same box, so main sees the 99.", swap: "It prints 0. replace moved its own variable b to a new box, and mine still refers to the old one. The new box became garbage when replace returned."})[k]}));

/* ---------- 4.4 What can be thrown away? ---------- */
{
  const box = lab("lab-garbage"), pic = el("div", {class: "canvas"}), cuts = el("div", {class: "cards"}), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"});
  const AT = {list: [48, 50], user: [48, 150], temp: [48, 250], A: [180, 50], B: [310, 50], C: [440, 50], D: [180, 150], E: [310, 150], F: [440, 150], G: [310, 250]}, ALL = [["list", "A"], ["A", "B"], ["B", "C"], ["user", "D"], ["D", "E"], ["E", "F"], ["F", "D"], ["temp", "G"], ["G", "F"]], OBJ = [..."ABCDEFG"];
  let links = [];
  const reach = () => { const seen = new Set(["list", "user", "temp"]), go = [...seen]; while (go.length) { const v = go.pop(); for (const [a, b] of links) if (a === v && !seen.has(b)) { seen.add(b); go.push(b); } } return seen; };
  const counting = () => { let left = [...links]; const dead = new Set(); for (let again = true; again;) { again = false; for (const o of OBJ) if (!dead.has(o) && !left.some(l => l[1] === o)) { dead.add(o); left = left.filter(l => l[0] !== o); again = true; } } return dead; };
  function show(last) {
    const live = reach(), dead = counting(), gone = OBJ.filter(o => !live.has(o)), stuck = gone.filter(o => !dead.has(o));
    const g = svg("svg", {viewBox: "0 0 516 290", role: "img", class: "sheap graph4", "aria-label": `References: ${links.map(l => l.join(" to ")).join(", ")}. Unreachable: ${gone.join(", ") || "none"}.`}, svg("defs", {}, svg("marker", {id: "gc4", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto"}, svg("path", {d: "M0 0L10 5L0 10z", class: "tip"}))));
    for (const l of links) {
      const [a, b] = l, [x, y] = AT[a], [u, v] = AT[b], bend = a === "F", d = bend ? `M${x} ${y + 24}C${x - 30} ${y + 62} ${u + 30} ${v + 62} ${u + 6} ${v + 27}` : x === u || y !== v ? `M${x + 20} ${y - 16}L${u - 18} ${v + 24}` : `M${x + (AT[a][0] < 100 ? 34 : 25)} ${y}L${u - 27} ${v}`;
      g.append(svg("path", {d, class: "arrow" + (live.has(a) ? "" : " lost"), "marker-end": "url(#gc4)"})); const hit = svg("path", {d, class: "hit4"}); hit.addEventListener("click", () => cut(l)); g.append(hit);
    }
    for (const v of ["list", "user", "temp"]) g.append(svg("rect", {x: AT[v][0] - 34, y: AT[v][1] - 14, width: 68, height: 28, rx: 14, class: "pill4"}), svg("text", {x: AT[v][0], y: AT[v][1] + 5, class: "mid"}, v));
    for (const o of OBJ) { const [x, y] = AT[o], n = links.filter(l => l[1] === o).length; g.append(svg("circle", {cx: x, cy: y, r: 24, class: live.has(o) ? "obj" : dead.has(o) ? "obj lost" : "obj stuck"}), svg("text", {x, y: y + 5, class: "mid" + (live.has(o) ? "" : " lost")}, o), svg("text", {x: x + 20, y: o === "G" ? y + 28 : y - 22, class: "tiny"}, "count " + n)); }
    pic.replaceChildren(g); cuts.replaceChildren(...links.map(l => button(`${l[0]} → ${l[1]}`, () => cut(l), {"aria-label": `Cut the reference from ${l[0]} to ${l[1]}`})));
    stats([[OBJ.length - gone.length, "objects in use"], [gone.length, "garbage by reachability"], [dead.size, "garbage by counting"]], nums);
    says.className = "verdict" + (stuck.length ? " bad" : ""); says.textContent = !last ? "Every object can be reached from a variable. Click an arrow, or its button, to cut that reference." : stuck.length ? `${join(stuck)} can't be reached any more, but they refer to each other, so none of their counts is 0. Reference counting alone would keep them forever.` : `You cut ${last.join(" → ")}. ${gone.length ? `${join(gone)} ${gone.length > 1 ? "are" : "is"} garbage now, and both methods agree.` : "Nothing became garbage, because there is still another way to get there."}`;
  }
  const cut = l => { links = links.filter(x => x !== l); show(l); }, reset = () => { links = [...ALL]; show(); };
  box.append(pic, el("h4", {}, "Cut a reference"), cuts, says, nums, el("div", {class: "bar"}, button("Start over", reset))); reset();
}

/* ---------- 4.5 Remove the last one ---------- */
programs(lab("lab-loiter"), {id: "loiter-p", label: "removeLast", options: [["move", "only moves end"], ["clear", "also clears the slot"]]}, k => ({
  id: "loiter", method: "main", quiet: ["Photo", "Album"].slice(0, 1), speed: 900, source: `class Album {
    Photo[] items = new Photo[5];
    int end;

    void add(Photo p) {
        items[end] = p;
        end++;
    }

    void removeLast() {
        end--;${k === "clear" ? "\n        items[end] = null;" : ""}
    }
}

static void main() {
    Album album = fourPhotos();
    album.removeLast();
    album.removeLast();
    album.add(new Photo("Elm"));
}`, prelude: `class Photo { String name; Photo(String name) { this.name = name; } }
static Album fourPhotos() { Album a = new Album(); a.items[0] = new Photo("Ash"); a.items[1] = new Photo("Birch"); a.items[2] = new Photo("Cedar"); a.items[3] = new Photo("Dogwood"); a.end = 4; return a; }`,
  draw(stage, {snap}) {
    const a = snap.heap.find(o => o.cls === "Album"); if (!a || !a.live) { stage.replaceChildren(el("div", {class: "empty"}, "The album doesn't exist yet.")); return; }
    const f = Object.fromEntries(a.fields.map(q => [q.name, q.value])), items = f.items.items, by = new Map(snap.heap.map(o => [o.id, o])), photos = snap.heap.filter(o => o.cls === "Photo"), used = items.slice(0, f.end).filter(Boolean).map(i => i.id), held = items.filter(Boolean).map(i => i.id);
    stage.replaceChildren(el("div", {class: "scroll"}, el("div", {class: "slots pairs"}, items.map((v, i) => el("div", {class: v ? i < f.end ? "past" : "on" : null}, el("small", {}, `[${i}]`), el("b", {}, v ? "●" : "null"), el("small", {class: "tag"}, i === f.end ? "end" : "\u00a0"))))),
      el("h4", {class: "gap"}, "Photos on the heap"), el("ul", {class: "photos"}, photos.map(p => { const where = held.indexOf(p.id), s = used.includes(p.id) ? ["in the album", "ok"] : where >= 0 ? ["loiters: the array still refers to it", "warn"] : p.live ? ["in use by a method", "ok"] : ["garbage, can be reclaimed", "gone"]; return el("li", {class: s[1]}, el("b", {}, by.get(p.id).fields[0].value), s[0]); })));
  },
  summary: () => k === "move" ? "Dogwood is still loitering in slot 3. Cedar was let go only because Elm happened to overwrite its slot." : "Cedar and Dogwood became garbage the moment they were removed. Nothing loiters."}));

/* ---------- 4.6 A list with a recycling bin ---------- */
workshop(lab("lab-pool"), {id: "pool", cls: "List", prelude: "class Node { int data; Node next; }", values: [15, 23, 42, 8, 16, 4], source: `class List {
    Node head;
    Node pool;
    int made;     // how often new was called

    void addHead(int value) {
        Node add;
        if (pool == null) {
            add = new Node();
            made++;
        } else {
            add = pool;
            pool = pool.next;
        }
        add.data = value;
        add.next = head;
        head = add;
    }

    void removeHead() {
        if (head == null) return;
        Node old = head;
        head = head.next;
        old.data = 0;
        old.next = pool;
        pool = old;
    }
}`, start: [1, 2, 3].map(v => ({name: "addHead", returns: "void", text: `addHead(${v})`})).concat({name: "removeHead", returns: "void", text: "removeHead()"}),
  view: mount => { const v = memory(mount, {cols: 3}); return {show: (s, o) => v.show(s, {...o, vars: q => q.name !== "value"}), reset: () => v.reset()}; },
  describe: snap => { const o = Object.fromEntries(snap.heap.find(x => x.cls === "List").fields.map(f => [f.name, f.value])), by = new Map(snap.heap.map(x => [x.id, Object.fromEntries(x.fields.map(f => [f.name, f.value]))])), len = r => { let n = 0; for (let p = r; p && n < 50; p = by.get(p.id).next) n++; return n; }; return `${count(len(o.head), "node")} in the list, ${len(o.pool)} in the pool, and new was called ${count(o.made, "time")}.`; }});

/* ---------- 4.7 Factorial, call by call ---------- */
{
  const box = lab("lab-factorial"); let n = 5;
  const S = stepper(box, {id: "factorial", method: "factorial", args: () => [n], speed: 800, controls: slider({id: "factorial-n", label: "Compute the factorial of", min: 1, max: 8, value: n, oninput(v) { n = v; S.restart(); }}), source: `static int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    int smaller = factorial(n - 1);
    return n * smaller;
}`, draw(stage, info) { const f = info.snap.frames, top = f.length - 1; if (info.end) { stage.replaceChildren(el("p", {class: "huge"}, `${n}! = ${fmt(info.run.value)}`)); return; }
    scene(stage, info, {note: (q, i) => { const m = q.vars[0].value; return i < top ? `waiting for ${m - 1}!` : info.snap.line === 6 ? `returns ${m} × ${q.vars[1].value} = ${fmt(m * q.vars[1].value)}` : info.snap.line === 3 ? "base case, returns 1" : ""; }}); },
    say: ({snap}) => { const f = snap.frames[snap.frames.length - 1], m = f.vars[0].value; return {2: `factorial(${m}) has just been called. Is it the base case?`, 3: "Yes. The answer is 1, and no further call is needed.", 5: `No. Before it can do anything else, factorial(${m}) needs the answer for ${m - 1}.`, 6: `The answer for ${m - 1} came back: ${f.vars[1] ? fmt(f.vars[1].value) : ""}. Now factorial(${m}) can finish.`}[snap.line]; },
    summary: ({run}) => `${count(n, "call")}, all of them on the stack at the same time when the base case was reached. The result is ${fmt(run.value)}.`});
}

/* ---------- 4.8 Before the call or after it ---------- */
{
  const box = lab("lab-order"), says = el("p", {class: "verdict", role: "status"}), OPT = ["3 2 1", "1 2 3", "3 2 1 1 2 3"], RIGHT = {before: 0, after: 1, both: 2}; let S;
  const ask = el("div", {class: "bar"}, el("b", {}, "print(3) prints"), OPT.map((t, i) => button(el("code", {}, t), () => { const ok = RIGHT[S.key] === i; says.className = "verdict " + (ok ? "win" : "bad"); says.textContent = ok ? {before: "Right. Each call prints first and then calls the next one.", after: "Right. Every call has to wait for the inner ones, so the innermost call prints first.", both: "Right. The numbers go down on the way in and up on the way out."}[S.key] : "Not this version. Step through the program, and look at which line runs when."; })));
  S = programs(box, {id: "order-p", label: "The print statement is", options: [["before", "before the call"], ["after", "after the call"], ["both", "in both places"]]}, k => { says.className = "verdict"; says.textContent = "Make a guess before you run it."; return {id: "order", method: "print", args: () => [3], speed: 800, source: `static void print(int n) {
    if (n == 0) return;
${k !== "after" ? "    System.out.println(n);\n" : ""}    print(n - 1);
${k !== "before" ? "    System.out.println(n);\n" : ""}}`, draw: (stage, info) => scene(stage, info), summary: ({run}) => `It printed ${run.out.trim().split("\n").join(" ")}.`}; });
  box.querySelector(".choice").after(ask, says);
}

/* ---------- 4.9 Find out why it doesn't stop ---------- */
{
  const WHY = [["none", "There is no base case"], ["same", "The problem doesn't get smaller"], ["jump", "It jumps over the base case"], ["ring", "Other methods lead back to it"]];
  const P = {
    A: {call: "sum(4)", m: "sum", a: [4], why: "none", code: "static int sum(int n) {\n    return n + sum(n - 1);\n}", fix: "It passes 0 and goes on with negative numbers. Add if (n == 0) return 0; as the first line."},
    B: {call: "steps(5)", m: "steps", a: [5], why: "jump", code: "static int steps(int n) {\n    if (n == 0) return 0;\n    return 1 + steps(n - 2);\n}", fix: "From 5 it goes to 3, 1 and -1, and never hits 0 exactly. Write if (n <= 0) instead of if (n == 0)."},
    C: {call: "power(2, 3)", m: "power", a: [2, 3], why: "same", code: "static int power(int b, int n) {\n    if (n == 0) return 1;\n    return b * power(b, n);\n}", fix: "Every call has the same arguments as the one before it. The recursive call should be power(b, n - 1)."},
    D: {call: "save(7)", m: "save", a: [7], why: "ring", code: "static void save(int id) {\n    check(id);\n}\n\nstatic void check(int id) {\n    if (id < 0) return;\n    log(id);\n}\n\nstatic void log(int id) {\n    save(id);\n}", fix: "save calls check, check calls log, and log calls save again. Nobody meant this to be recursive. log should write to its file without calling save."}};
  const box = lab("lab-runaway"), code = el("div"), out = el("div"), says = el("p", {class: "verdict", role: "status"}); let k = "A", ran = false;
  const asks = el("div", {class: "cards"}, WHY.map(([v, t]) => button(t, () => { const ok = v === P[k].why; says.className = "verdict " + (ok ? "win" : "bad"); says.textContent = ok ? `Yes. ${P[k].fix}` : ran ? "Look at the arguments again. What happens to them from call to call?" : "That isn't it. Run it and look at the arguments of the calls."; })));
  function load() { ran = false; code.replaceChildren(codeView(P[k].code).box); out.replaceChildren(el("div", {class: "empty"}, `Press Run to call ${P[k].call}.`)); says.className = "verdict"; says.textContent = "What is wrong here?"; }
  function run() {
    ran = true; const prog = MiniJava.compile(P[k].code), t = prog.run(P[k].m, P[k].a, {trace: true, maxDepth: 9}).trace, seen = []; let deep = 0;
    for (const s of t) if (s.frames.length > deep) { deep = s.frames.length; const f = s.frames[deep - 1]; seen.push(`${f.name}(${f.vars.map(v => v.value).join(", ")})`); }
    const full = prog.run(P[k].m, P[k].a, {maxDepth: 1000});
    out.replaceChildren(el("ol", {class: "frames"}, el("li", {class: "more"}, "and so on, until the stack is full"), [...seen].reverse().map((c, i) => el("li", {class: i ? null : "on"}, c))), el("p", {class: "verdict bad"}, `${full.error.message.split(":")[0]}. This page stops at 1,000 calls. Java usually gets to some ten thousand.`));
  }
  box.append(choice({id: "runaway-p", label: "Method", options: Object.keys(P).map(q => [q, P[q].call]), value: k, onchange(v) { k = v; load(); }}), el("div", {class: "split even"}, el("div", {}, code, el("div", {class: "bar"}, button("Run", run, {class: "main"}))), out), says, asks); load();
}

/* ---------- 4.10 The tree of calls ---------- */
{
  const box = lab("lab-fib"), pic = el("div", {class: "canvas"}), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}); let n = 6, memo = false, pick = 3;
  function show() {
    const known = new Set(), nodes = []; let leaf = 0, calls = 0;
    const grow = (k, d) => { calls++; const v = {k, d, kids: [], look: false}; nodes.push(v); if (memo && known.has(k)) v.look = true; else if (k > 2) { v.kids = [grow(k - 1, d + 1), grow(k - 2, d + 1)]; known.add(k); } v.x = v.kids.length ? (v.kids[0].x + v.kids[1].x) / 2 : leaf++; return v; };
    grow(n, 0); const step = Math.max(32, Math.min(54, 640 / leaf)), W = Math.max(300, leaf * step + 16), dy = 50, H = (Math.max(...nodes.map(v => v.d)) + 1) * dy + 8, off = (W - (leaf - 1) * step) / 2, X = v => off + v.x * step, Y = v => 24 + v.d * dy, same = nodes.filter(v => v.k === pick).length;
    const g = svg("svg", {viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": `Calls made by fib(${n})`, class: "calltree", style: `max-width:${W}px;min-width:${Math.min(W, leaf * 27)}px`});
    for (const v of nodes) for (const c of v.kids) g.append(svg("path", {d: `M${X(v)} ${Y(v)}L${X(c)} ${Y(c)}`, class: "edge"}));
    for (const v of nodes) { const t = svg("g", {class: (v.k === pick ? "same " : "") + (v.look ? "look" : ""), tabindex: "0", role: "button", "aria-label": `fib(${v.k})${v.look ? ", looked up" : ""}`}, svg("circle", {cx: X(v), cy: Y(v), r: 15}), svg("text", {x: X(v), y: Y(v) + 5}, String(v.k))); const go = () => { pick = v.k; show(); }; t.addEventListener("click", go); t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); g.append(t); }
    pic.replaceChildren(g); stats([[calls, "calls"], [n, n > 1 ? "different questions" : "question"], [Math.max(...nodes.map(v => v.d)) + 1, "records on the stack at most"]], nums);
    says.textContent = pick > n ? "Click a call to see where else it happens." : `fib(${pick}) is called ${count(same, "time")}.${same > 1 ? memo ? ` Only the first one does the work. The dashed ones look up the answer.` : " Every one of them starts from scratch." : ""}`;
  }
  box.append(slider({id: "fib-n", label: "Compute fib of", min: 2, max: 9, value: n, oninput(v) { n = v; show(); }}), choice({id: "fib-memo", label: "Remember the answers?", options: [[false, "No"], [true, "Yes, with a memo array"]], value: memo, onchange(v) { memo = v; show(); }}), pic, says, nums); show();
}

/* ---------- 4.11 Tile the floor ---------- */
{
  const box = lab("lab-euclid"), pic = el("div", {class: "canvas"}), list = el("ol", {class: "ran"}), says = el("p", {class: "verdict", role: "status"}); let a = 60, b = 24, at = 0;
  const calls = () => { const out = [[a, b]]; while (out[out.length - 1][1]) { const [x, y] = out[out.length - 1]; out.push([y, x % y]); } return out; };
  const next = button("Next call", () => { at++; show(); }, {class: "main"}), prev = button("Back", () => { at--; show(); });
  function show() {
    const all = calls(), last = at === all.length - 1, S = 640 / Math.max(a, b), g = svg("svg", {viewBox: `-2 -2 ${a * S + 4} ${b * S + 4}`, role: "img", class: "floor", style: `aspect-ratio:${a}/${b};max-height:300px`, "aria-label": `A floor of ${a} by ${b}`});
    g.append(svg("rect", {x: 0, y: 0, width: a * S, height: b * S, class: "bare"}));
    let x = 0, y = 0, w = a, h = b;
    for (let i = 0; i < at; i++) { const [m, n] = all[i], q = Math.floor(m / n); for (let k = 0; k < q; k++) { const wide = w >= h; g.append(svg("rect", {x: x * S, y: y * S, width: n * S, height: n * S, style: `fill:var(--s${i % 8 + 1})`, class: "tile"})); if (n * S > 34) g.append(svg("text", {x: (x + n / 2) * S, y: (y + n / 2) * S + 7}, String(n))); if (wide) { x += n; w -= n; } else { y += n; h -= n; } } }
    pic.replaceChildren(g); prev.disabled = !at; next.disabled = last;
    list.replaceChildren(...all.slice(0, at + 1).map(([m, n], i) => el("li", {}, el("code", {}, `gcd(${m}, ${n})`), n ? i < at ? ` → ${count(Math.floor(m / n), "square")} of ${n}, remainder ${m % n}` : "" : ` = ${m}`)));
    const [m, n] = all[at], d = all[all.length - 1][0]; says.className = "verdict" + (last ? " win" : "");
    says.textContent = last ? `Nothing is left over. The smallest tiles measure ${d}, so gcd(${a}, ${b}) = ${d}. ${d === 1 ? "The two numbers have no common divisor other than 1." : `Tiles of ${d} by ${d} cover the whole floor: ${a / d} by ${b / d} of them.`}` : `The floor that is left measures ${m} by ${n}. How many squares of ${n} by ${n} fit?`;
  }
  const A = slider({id: "euclid-a", label: "Width:", min: 1, max: 120, value: a, oninput(v) { a = v; at = 0; fix(); }}), B = slider({id: "euclid-b", label: "Height:", min: 1, max: 120, value: b, oninput(v) { b = v; at = 0; fix(); }}), fix = () => { if (b > a) { b = a; B.set(b); } show(); };
  box.append(el("div", {class: "pair"}, A, B), el("div", {class: "cards"}, [[60, 24], [84, 20], [64, 40], [89, 55], [97, 30]].map(([x, y]) => button(`${x} and ${y}`, () => { a = x; b = y; A.set(x); B.set(y); at = 0; show(); }))), el("div", {class: "bar"}, prev, next), says, el("div", {class: "split even"}, pic, list)); show();
}

/* ---------- 4.12 Write it yourself ---------- */
{
  const t = (f, list, q = v => v) => list.map(([a, want]) => ({show: `${f}(${a})`, code: `return "" + ${f}(${a});`, want: String(want)}));
  const NODE = "class Node { int data; Node next; Node(int data, Node next) { this.data = data; this.next = next; } }\nstatic Node chain(int n) { return n == 0 ? null : new Node(n, chain(n - 1)); }";
  practice(lab("lab-write"), {id: "ch4", tasks: [
    {key: "power", name: "Power", ask: "Return b to the power n. n is never negative.", stub: "static int power(int b, int n) {\n    // base case\n\n    // recursive case\n    return 0;\n}", answer: "static int power(int b, int n) {\n    if (n == 0) return 1;\n    return b * power(b, n - 1);\n}", note: "Practice problem 6 shows how to do it with far fewer multiplications.", tests: t("power", [["2, 10", 1024], ["3, 4", 81], ["7, 1", 7], ["5, 0", 1]])},
    {key: "reverse", name: "Reverse a text", ask: "Return the text backward. s.charAt(0) is the first letter and s.substring(1) is everything after it.", stub: "static String reverse(String s) {\n    return s;\n}", answer: "static String reverse(String s) {\n    if (s.length() == 0) return \"\";\n    return reverse(s.substring(1)) + s.charAt(0);\n}", note: "Reverse the rest, then put the first letter at the end.", tests: t("reverse", [["\"stack\"", "kcats"], ["\"ab\"", "ba"], ["\"x\"", "x"], ["\"\"", ""]])},
    {key: "size", name: "Size of a list", ask: "Return the number of nodes in the chain that starts at n. An empty chain is null.", prelude: NODE, stub: "static int size(Node n) {\n    return 0;\n}", answer: "static int size(Node n) {\n    if (n == null) return 0;\n    return 1 + size(n.next);\n}", note: "A linked list is either empty, or a node followed by a smaller list. It is a recursive structure, so recursion fits it well.", tests: [0, 1, 2, 7].map(n => ({show: `a chain of ${count(n, "node")}`, code: `return "" + size(chain(${n}));`, want: String(n)}))},
    {key: "stairs", name: "Climbing stairs", ask: "You climb a staircase, taking 1 or 2 steps at a time. In how many different ways can you climb n steps? For 3 steps there are 3 ways: 1+1+1, 1+2 and 2+1.", stub: "static int ways(int n) {\n    return 0;\n}", answer: "static int ways(int n) {\n    if (n <= 1) return 1;\n    return ways(n - 1) + ways(n - 2);\n}", note: "Your first move is either 1 step or 2, and what remains is a smaller staircase. The answers are the Fibonacci numbers again.", tests: t("ways", [["1", 1], ["2", 2], ["3", 3], ["5", 8], ["12", 233]])},
  ]});
}

Book.start();
})();

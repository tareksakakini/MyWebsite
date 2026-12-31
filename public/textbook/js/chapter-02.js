/* Chapter 2: Linked Lists. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, slider, choice, codeView, editor, drawArray, stepper, plot, lab, store, memory, calm} = Book;

/* ---------- Java that runs behind the interactives but isn't shown in them ---------- */
const NODE = `class Node {
    int data;
    Node next;
    Node(int data) { this.data = data; }
    Node(int data, Node next) { this.data = data; this.next = next; }
}
static Node build() { return new Node(8, new Node(15, new Node(23, new Node(42)))); }`;
const NODE2 = "class Node { int data; Node prev; Node next; Node(int data) { this.data = data; } }";
const QUIET = ["Node"]; // constructors that shouldn't add steps to a recording

const join = list => list.length < 3 ? list.join(" and ") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
const stat = (v, text) => el("div", {}, el("b", {}, typeof v === "number" ? fmt(v) : v), text);
const count = (n, one, many = one + "s") => `${fmt(n)} ${n === 1 ? one : many}`;

/* ---------- reading a snapshot ---------- */
/* every node by id, and what each variable (or field of the list object) refers to */
function look(snap) {
  const nodes = new Map(), at = {};
  const add = v => { if (v.type === "Node") at[v.name] = v.value ? v.value.id : 0; };
  for (const o of snap.heap) if (o.cls === "Node") { const f = Object.fromEntries(o.fields.map(q => [q.name, q.value])); nodes.set(o.id, {id: o.id, live: o.live, data: f.data, next: f.next ? f.next.id : 0, prev: f.prev ? f.prev.id : 0}); }
  for (const o of snap.heap) if (o.cls === "LinkedList") o.fields.forEach(add);
  const top = snap.frames[snap.frames.length - 1]; if (top) top.vars.forEach(add);
  return {nodes, at};
}
/* follow links from a node: the nodes in order, and whether the walk went around in a circle */
function walk(nodes, id, way = "next") {
  const seen = [];
  while (id && !seen.includes(id)) { seen.push(id); id = nodes.get(id)[way]; }
  return {ids: seen, data: seen.map(i => nodes.get(i).data), circle: id !== 0};
}

/* ---------- a stepper that offers several programs ---------- */
function programs(box, {id, label, options}, build) {
  const host = el("div"); let player = null;
  const load = k => { if (player) player.stop(); host.replaceChildren(); player = stepper(host, build(k)); };
  box.append(choice({id, label, options, value: options[0][0], onchange: load}), host); load(options[0][0]);
}

/* ---------- chapter opener ---------- */
{
  const W = 520, H = 300, g = svg("svg", {viewBox: `0 0 ${W} ${H}`}), w = 104, h = 50, spots = [[8, 48, 8], [186, 150, 15], [296, 34, 23], [392, 206, 42]];
  const path = d => svg("path", {d, pathLength: 1});
  spots.forEach(([x, y, v], i) => {
    g.append(path(`M${x + 9} ${y}H${x + w - 9}Q${x + w} ${y} ${x + w} ${y + 9}V${y + h - 9}Q${x + w} ${y + h} ${x + w - 9} ${y + h}H${x + 9}Q${x} ${y + h} ${x} ${y + h - 9}V${y + 9}Q${x} ${y} ${x + 9} ${y}Z`), path(`M${x + 64} ${y}V${y + h}`),
      svg("text", {x: x + 32, y: y + 33, "text-anchor": "middle", class: "num"}, String(v)));
    const n = spots[i + 1];
    if (!n) { g.append(svg("text", {x: x + 84, y: y + 30, "text-anchor": "middle"}, "null")); return; }
    const sx = x + 84, sy = y + h / 2, down = n[1] > y, tx = n[0] + 28, ty = down ? n[1] - 5 : n[1] + h + 5, k = down ? 1 : -1;
    g.append(svg("circle", {cx: sx, cy: sy, r: 5}), path(down ? `M${sx} ${sy}C${sx + 70} ${sy} ${tx} ${ty - 70} ${tx} ${ty}` : `M${sx} ${sy}C${sx + 40} ${sy} ${tx} ${ty + 60} ${tx} ${ty}`), path(`M${tx - 8} ${ty - 10 * k}L${tx} ${ty}L${tx + 8} ${ty - 10 * k}`));
  });
  g.append(svg("text", {x: 60, y: 18, "text-anchor": "middle"}, "head"), path("M60 25V42"));
  $("opener").append(g);
}

/* ---------- 2.1 Where is element i? ---------- */
{
  const box = lab("lab-address"), strip = el("div", {class: "scroll"}), eq = el("p", {class: "eq address", role: "status"}), note = el("p", {class: "says"});
  const START = 2000, TYPES = {2: ["char", [..."STRUCTURES"]], 4: ["int", [31, 8, 42, 16, 23, 4, 15, 50, 27, 19]], 8: ["long", [31, 8, 42, 16, 23, 4, 15, 50, 27, 19]]};
  let size = 4, i = 3;
  const pick = slider({id: "address-i", label: "Index:", min: 0, max: 9, value: 3, oninput(v) { i = v; draw(); }});
  function draw() {
    const [type, values] = TYPES[size];
    strip.replaceChildren(el("div", {class: "slots"}, values.map((v, k) => el("button", {type: "button", class: k === i ? "on" : k < i ? "past" : null, "aria-label": `Index ${k}`, "aria-pressed": String(k === i), onclick() { i = k; pick.set(k); draw(); strip.querySelectorAll("button")[k].focus(); }},
      el("small", {}, String(START + k * size)), el("b", {}, String(v)), el("i", {class: "bytes"}, Array.from({length: size}, () => el("u"))), el("small", {}, `[${k}]`)))));
    const on = strip.querySelector(".on"), left = on.offsetLeft - strip.firstChild.offsetLeft; if (left < strip.scrollLeft || left + on.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = left - strip.clientWidth / 3;
    eq.replaceChildren(`${START} + (`, el("b", {}, String(i)), ` × ${size}) = `, el("b", {class: "hit1"}, String(START + i * size)));
    note.textContent = i ? `Skip ${count(i, `${type} value`)} of ${size} bytes each, which is ${i * size} bytes, and you are there. No other element was looked at.` : "Index 0 skips nothing. The first element is right at the start of the block.";
  }
  box.append(choice({id: "address-type", label: "Type of the elements", options: [[2, "char, 2 bytes"], [4, "int, 4 bytes"], [8, "long, 8 bytes"]], value: 4, onchange(v) { size = v; draw(); }}), pick, strip, eq, note);
  draw();
}

/* ---------- 2.2 The cost of growing ---------- */
{
  const box = lab("lab-grow"), stage = el("div", {class: "pair"}), says = el("p", {class: "says", role: "status"}); let n = 9;
  const MAX = 64;
  function simulate(grow) { let cap = 1, total = 0; const cost = []; for (let k = 0; k < n; k++) { let c = 0; if (k === cap) { c = k; cap = grow(cap); } total += c; cost.push(c); } return {cap, total, cost}; }
  function panel(title, r) {
    const W = 320, H = 74, across = Math.max(16, n), chart = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "costs", role: "img", "aria-label": `Elements copied by each addition. The last one copied ${r.cost[n - 1]}.`}, svg("line", {x1: 0, x2: W, y1: H - 1, y2: H - 1}));
    r.cost.forEach((c, k) => { if (c) chart.append(svg("rect", {x: k * W / across + .5, width: W / across - 1, y: H - 1 - c / across * (H - 6), height: c / across * (H - 6), rx: 1, class: k === n - 1 ? "last" : null})); });
    return el("div", {}, el("h4", {}, title), el("div", {class: "mini", role: "img", "aria-label": `${n} of ${r.cap} slots used`}, Array.from({length: r.cap}, (_, k) => el("i", {class: k < n ? "f" : null}))),
      el("div", {class: "stats"}, stat(r.total, "copied in total"), stat(Number((r.total / n).toFixed(1)).toString(), "copies per addition"), stat(r.cap - n, "empty slots")),
      el("p", {class: "small"}, "Copies made by each addition:"), chart);
  }
  function draw() {
    const a = simulate(c => c + 1), b = simulate(c => c * 2);
    stage.replaceChildren(panel("Grow by one slot", a), panel("Double when full", b)); more.disabled = n >= MAX;
    says.textContent = b.cost[n - 1] ? `Both arrays were full. Element number ${n} forced both of them to copy everything.` : n > 1 ? `Element number ${n} made the first array copy ${count(a.cost[n - 1], "element")} again. The second one had a free slot.` : "The first element fits in both arrays.";
  }
  const pick = slider({id: "grow-count", label: "Elements added:", min: 1, max: MAX, value: 9, oninput(v) { n = v; draw(); }});
  const more = button("Add one more", () => { n = Math.min(MAX, n + 1); pick.set(n); draw(); }, {class: "main"});
  box.append(el("div", {class: "bar"}, pick, more), stage, says); draw();
}

/* ---------- 2.3 An array that wraps ---------- */
{
  const box = lab("lab-ring"), CAP = 8, line = el("div"), slots = el("div"), eq = el("p", {class: "eq address", role: "status"}), says = el("p", {class: "says", role: "status"});
  let data = ["D", "E", null, null, null, "A", "B", "C"], start = 5, size = 5, pick = 3, letter = 5;
  const join1 = button("Someone joins", () => { const i = (start + size) % CAP, who = String.fromCharCode(65 + letter++ % 26); data[i] = who; size++; draw(`${who} joins at index ${i}${i === 0 ? ", because the end of the array was reached and the line wraps around" : ""}. Nobody else moved.`); }, {class: "main"});
  const leave = button("The first one leaves", () => { const who = data[start]; data[start] = null; start = (start + 1) % CAP; size--; pick = Math.max(0, Math.min(pick, size - 1)); draw(`${who} leaves, and start moves on to index ${start}. Nobody else moved.`); });
  function draw(msg) {
    const actual = (pick + start) % CAP, people = Array.from({length: size}, (_, k) => data[(k + start) % CAP]);
    line.replaceChildren(size ? drawArray(people, {hot: [pick], onpick(k) { pick = k; draw(); line.querySelectorAll("button")[k].focus(); }, label: "The line in order. Click someone to find their slot."}) : el("p", {class: "empty"}, "The line is empty."));
    slots.replaceChildren(drawArray(data.map(v => v || "\u00a0"), {pointers: {start, end: (start + size) % CAP}, hot: size ? [actual] : [], done: data.flatMap((v, k) => v ? [k] : [])}));
    eq.replaceChildren(...size ? ["(", el("b", {}, String(pick)), ` + ${start}) % ${CAP} = `, el("b", {class: "hit1"}, String(actual))] : ["\u00a0"]);
    join1.disabled = size === CAP; leave.disabled = !size;
    says.textContent = size === CAP ? `${msg} The array is full now, so the next person has to wait.` : msg || (size ? `${data[actual]} has logical index ${pick} and sits at index ${actual}.` : "");
  }
  box.append(el("h4", {}, "The line, by logical index (click someone)"), line, eq, el("h4", {}, "The array, by actual index"), slots, el("div", {class: "bar"}, join1, leave), says);
  draw("");
}

/* ---------- 2.4 Build a chain ---------- */
{
  const TEXT = `class Node { String data; Node next; Node(String data) { this.data = data; } Node(String data, Node next) { this.data = data; this.next = next; } }`;
  const VARIANT = {
    links: {src: `static void main() {
    Node list = new Node("Rat");
    list.next = new Node("Owl");
    list.next.next = new Node("Cat");
}`, say: {2: "Create a node for Rat, and let list refer to it.", 3: "Create a node for Owl. Its place in the chain is the next field of the first node.", 4: "Create a node for Cat. To reach the last node, follow one more link."}, end: "Three nodes and only one variable. Everything is reachable from list."},
    names: {src: `static void main() {
    Node a = new Node("Rat");
    Node b = new Node("Owl");
    Node c = new Node("Cat");
    a.next = b;
    b.next = c;
    Node list = a;
}`, say: {2: "Create the first node.", 3: "Create the second. The two know nothing about each other yet.", 4: "Create the third.", 5: "Link a to b. The arrow in the picture is the reference stored in a.next.", 6: "Link b to c.", 7: "This doesn’t copy anything. It makes list refer to the node that a refers to."}, end: "The same chain. The variables b and c are no longer needed, because the links lead to those nodes too."},
    back: {src: `static void main() {
    Node list = new Node("Cat");
    list = new Node("Owl", list);
    list = new Node("Rat", list);
}`, say: {2: "Start with the last node.", 3: "Create a node whose next is the current list. Then list moves to the new node.", 4: "The same again. Each new node goes in front."}, end: "Built from the back, with the second constructor. No links had to be followed."},
  };
  programs(lab("lab-build"), {id: "build-way", label: "Three ways to build Rat, Owl, Cat", options: [["links", "Follow the links"], ["names", "Name every node"], ["back", "Back to front"]]}, k => {
    let view; const V = VARIANT[k];
    return {id: "build", source: V.src, prelude: TEXT, quiet: QUIET, method: "main", speed: 1100, stacked: true,
      draw(stage, {snap}) { if (!view) { const pic = el("div"); stage.append(pic); view = memory(pic, {cols: 3, flat: true, rows: 1}); } view.show(snap); }, say: ({snap}) => "Next: " + V.say[snap.line].replace(/^./, c => c.toLowerCase()), summary: () => V.end};
  });
}

/* ---------- 2.5 Follow the links ---------- */
{
  const VARIANT = {
    current: {src: `static void main() {
    Node head = build();       // 8, 15, 23, 42
    Node current = head;
    while (current != null) {
        System.out.println(current.data);
        current = current.next;
    }
}`, say: {2: () => "Next: build the list.", 3: () => "Next: current starts at the same node as head.", 4: at => at.current ? "Is there a node to visit? Yes." : "current is null, so we have walked off the end. The loop stops.", 5: () => "Next: print the data in this node.", 6: () => "Next: hop. Copy the link stored in this node into current."}, end: "All four values were printed, and head still holds the whole list."},
    head: {src: `static void main() {
    Node head = build();       // 8, 15, 23, 42
    while (head != null) {
        System.out.println(head.data);
        head = head.next;
    }
}`, say: {2: () => "Next: build the list.", 3: at => at.head ? "Is there a node to visit? Yes." : "head is null, so the loop stops.", 4: () => "Next: print the data in this node.", 5: () => "Next: move head itself. Nothing else refers to the node it leaves behind."}, end: "The same four values were printed, but the list is gone. No variable leads to any of the nodes."},
  };
  programs(lab("lab-walk"), {id: "walk-way", label: "Which variable moves?", options: [["current", "A separate variable, current"], ["head", "head itself"]]}, k => {
    let view, printed; const V = VARIANT[k];
    return {id: "walk", source: V.src, prelude: NODE, quiet: QUIET, method: "main", speed: 800, stacked: true,
      draw(stage, {snap, out}) {
        if (!view) { const pic = el("div"); printed = el("p", {class: "says"}); stage.append(el("div", {}, pic, printed)); view = memory(pic, {cols: 4, flat: true, fixed: true, rows: 1}); }
        view.show(snap); printed.replaceChildren("Printed: ", el("b", {}, out.trim().split("\n").join("  ") || "nothing yet"));
      }, say: ({snap}) => V.say[snap.line](look(snap).at), summary: () => V.end};
  });
}

/* ---------- 2.6 and 2.8 Rewire the list ----------
   The reader clicks statements; the page runs them for real and compares what is in memory with what the answer leaves there. */
function rewire(box, {name, prev, tasks}) {
  const KEEP = ["head", "tail", "result"], host = el("div"), solved = new Set(store.get(name) || []);
  let T, ran, view, timer = 0, last;
  function execute(list) {
    const before = (prev ? NODE2 : NODE) + "\nstatic void main() {\n" + T.setup + "\n", first = before.split("\n").length;
    const r = MiniJava.compile(before + list.join("\n") + "\n}").run("main", [], {trace: true, quiet: QUIET});
    return {snap: r.error ? r.trace[r.trace.length - 1] : r.final, error: r.error, bad: r.error ? r.error.line - first : -1};
  }
  /* the part of memory that the variables lead to, as text, so two results can be compared */
  function shape(snap) {
    const {nodes, at} = look(snap), seen = new Set(), todo = KEEP.map(k => at[k]);
    while (todo.length) { const id = todo.pop(); if (id && !seen.has(id)) { seen.add(id); todo.push(nodes.get(id).next, nodes.get(id).prev); } }
    return JSON.stringify([KEEP.map(k => at[k] || 0), [...seen].sort((a, b) => a - b).map(id => [id, nodes.get(id).next, nodes.get(id).prev])]);
  }
  function judge({snap, error}) {
    const {nodes, at} = look(snap), run = walk(nodes, at.head), lost = [...nodes.values()].filter(n => !n.live).map(n => n.data).sort((a, b) => a - b);
    if (error) return ["bad", `${error.message}. Undo that statement and look for the variable that is null.`];
    if (shape(snap) === shape(execute(T.answer).snap)) return ["win", `That’s it, in ${count(ran.length, "statement")}. ${T.done}`];
    if (run.circle) return ["bad", `The list now goes around in a circle${lost.length ? `, and ${join(lost)} ${lost.length > 1 ? "are" : "is"} lost` : ""}. A loop that walks it would never end. Undo, and try the other order.`];
    if (lost.length) return ["bad", `Nothing refers to ${join(lost)} any more, so ${lost.length > 1 ? "those nodes are" : "that node is"} lost. Undo, and ask yourself what has to hold on to ${lost.length > 1 ? "them" : "it"} first.`];
    return ["", ran.length ? T.watch && T.watch(ran) || `Not finished yet. From the head, the list reads ${run.data.length ? join(run.data) : "nothing: it is empty"}.` : "Click a statement to run it."];
  }
  function open(key) {
    clearInterval(timer); T = tasks.find(t => t.key === key); ran = [];
    const pic = el("div"), cards = el("div", {class: "cards"}), log = el("ol", {class: "ran"}), says = el("p", {class: "verdict", role: "status"}), both = el("dl", {class: "ways"});
    view = memory(pic, {prev, park: T.park, cols: T.cols || 4});
    const undo = button("Undo", () => { clearInterval(timer); ran.pop(); show(); }), over = button("Start over", () => { clearInterval(timer); ran = []; view.reset(); show(); });
    const demo = button("Show me", () => { clearInterval(timer); ran = []; view.reset(); show(); let k = 0; timer = setInterval(() => { if (!box.isConnected || k >= T.answer.length) return clearInterval(timer); ran.push(T.answer[k++]); show(); }, 1100); });
    T.cards.forEach(s => cards.append(button(el("code", {}, s), () => { clearInterval(timer); ran.push(s); show(); })));
    function show() {
      last = execute(ran); const [mood, text] = judge(last), {nodes, at} = look(last.snap);
      view.show(last.snap); says.className = "verdict " + mood; says.textContent = text;
      cards.querySelectorAll("button").forEach(b => { b.disabled = mood === "win" || Boolean(last.error); });
      undo.disabled = over.disabled = !ran.length;
      log.replaceChildren(...ran.length ? ran.map((s, i) => el("li", {class: i === last.bad ? "bad" : null}, el("code", {}, s))) : [el("li", {class: "none"}, "nothing yet")]);
      if (prev) {
        const f = walk(nodes, at.head), b = walk(nodes, at.tail, "prev"), agree = !f.circle && !b.circle && f.data.join() === b.data.slice().reverse().join(), list = w => (w.data.join(", ") || "empty") + (w.circle ? ", and around again" : "");
        both.replaceChildren(el("div", {}, el("dt", {}, "Forward from head"), el("dd", {}, list(f))), el("div", {}, el("dt", {}, "Backward from tail"), el("dd", {}, list(b))), el("div", {class: agree ? "yes" : "no"}, el("dt", {}, "Do they agree?"), el("dd", {}, agree ? "✓ Yes" : "✗ No")));
      }
      if (mood === "win" && !solved.has(T.key)) { solved.add(T.key); store.set(name, [...solved]); marks(); }
    }
    host.replaceChildren(el("p", {class: "goal"}, el("b", {}, "Goal: "), T.goal), pic, ...prev ? [both] : [], el("div", {class: "split even"}, el("div", {}, el("h4", {}, "Statements you can run"), cards), el("div", {}, el("h4", {}, "What you have run"), log)), says, el("div", {class: "bar"}, undo, over, demo));
    [...host.children].forEach((c, i) => { if (i) c.classList.add("gap"); });
    show();
  }
  const pick = choice({id: name, label: "Choose a task", options: tasks.map(t => [t.key, t.name]), value: tasks[0].key, onchange: open});
  const marks = () => pick.querySelectorAll("span").forEach((s, i) => s.classList.toggle("solved", solved.has(tasks[i].key)));
  box.append(pick, host); marks(); open(tasks[0].key);
}

rewire(lab("lab-rewire"), {name: "rewire", tasks: [
  {key: "head", name: "Add at the head", goal: "put 8 in front of the list. head must refer to it.",
    setup: "Node head = new Node(15, new Node(23, new Node(42))); Node add = new Node(8);",
    cards: ["head = add;", "head.next = add;", "add.next = head;", "add = head;"], answer: ["add.next = head;", "head = add;"], done: "The new node took hold of the list first, and only then did head move."},
  {key: "middle", name: "Add in the middle", park: 1.5, goal: "put 23 between 15 and 42. prev already refers to the node before the gap.",
    setup: "Node head = new Node(8, new Node(15, new Node(42))); Node prev = head.next; Node add = new Node(23);",
    cards: ["prev.next = add;", "add.next = prev;", "add.next = prev.next;", "prev = add;"], answer: ["add.next = prev.next;", "prev.next = add;"], done: "The list before prev and after 42 was never touched. That is why it costs the same however long the list is."},
  {key: "tail", name: "Add at the tail", park: 2.5, goal: "put 42 at the end. tail must refer to the last node.",
    setup: "Node head = new Node(8, new Node(15, new Node(23))); Node tail = head.next.next; Node add = new Node(42);",
    cards: ["tail = add;", "add.next = tail;", "tail.next = add;", "tail = tail.next;"], answer: ["tail.next = add;", "tail = add;"], done: "The link had to be made while tail still referred to the old last node.",
    watch: ran => ran[ran.length - 1] === "tail = add;" && !ran.includes("tail.next = add;") ? "tail moved, but no link leads to 42, so walking from head never gets there. Undo, and link it first." : ran.length === 1 && ran[0] === "tail.next = add;" ? "42 is in the list now. But tail should refer to the last node, and it is one behind." : ""},
  {key: "remove", name: "Remove the head", goal: "take 8 out of the list. result must refer to it, and its next must be null.",
    setup: "Node head = new Node(8, new Node(15, new Node(23, new Node(42)))); Node result = null;",
    cards: ["head = head.next;", "result.next = null;", "result = head;", "head.next = null;"], answer: ["result = head;", "head = head.next;", "result.next = null;"], done: "Clearing result.next matters: otherwise whoever receives the removed node could still get into your list through it."},
]});

/* ---------- 2.7 Building a list, with and without a tail ---------- */
{
  const box = lab("lab-race"), A = `static void build(int n) {
    Node head = new Node(0);
    for (int i = 1; i < n; i++) {
        Node add = new Node(i);
        Node current = head;
        while (current.next != null) {
            current = current.next;
        }
        current.next = add;
    }
}`, B = `static void build(int n) {
    Node head = new Node(0);
    Node tail = head;
    for (int i = 1; i < n; i++) {
        Node add = new Node(i);
        tail.next = add;
        tail = add;
    }
}`;
  const make = (src, lines) => { const prog = MiniJava.compile(src + "\n" + NODE), code = codeView(src, {counts: true}); return {code, run(n) { const h = prog.run("build", [n], {quiet: QUIET}).hits; return {h: h.slice(0, src.split("\n").length + 1), work: lines.reduce((s, l) => s + h[l], 0)}; }}; };
  const one = make(A, [7, 9]), two = make(B, [6]), sa = el("div", {class: "stats"}), sb = el("div", {class: "stats"}), chart = el("div"), says = el("p", {class: "says", role: "status"});
  const MAX = 100, line = m => Array.from({length: 11}, (_, k) => Math.max(1, k * 10)).map(n => [n, m.run(n).work]), pa = line(one), pb = line(two);
  const spec = (n, a, b) => ({x: [0, MAX], y: [0, 5000], height: 250, right: 122, ylabel: "hops and links", xlabel: "nodes in the finished list", label: "Work needed to build a list of n nodes", lines: [{name: "without a tail", pts: pa, color: "var(--s2)"}, {name: "with a tail", pts: pb, color: "var(--s1)"},
    {name: "", pts: [[n, a]], dotsOnly: true, noLabel: true, color: "var(--s2)"}, {name: "", pts: [[n, b]], dotsOnly: true, noLabel: true, color: "var(--s1)"}]});
  let graph;
  function draw(n) {
    const a = one.run(n), b = two.run(n); one.code.hits(a.h); two.code.hits(b.h);
    sa.replaceChildren(stat(a.work, "hops and links")); sb.replaceChildren(stat(b.work, "hops and links"));
    if (graph) graph.update(spec(n, a.work, b.work)); else graph = plot(chart, spec(n, a.work, b.work));
    says.textContent = `For ${n} nodes, the version without a tail does ${fmt(Math.round(a.work / b.work))} times the work: ${n - 1} × ${n} / 2 = ${fmt(a.work)} against ${n - 1}. That is O(n²) against O(n).`;
  }
  box.append(slider({id: "race-n", label: "Nodes in the finished list:", min: 2, max: MAX, value: 20, oninput: draw}), el("div", {class: "pair"}, el("div", {}, el("h4", {}, "Only a head: find the end every time"), one.code.box, sa), el("div", {}, el("h4", {}, "Head and tail"), two.code.box, sb)), chart, says);
  draw(20);
}

/* ---------- 2.8 Rewire in both directions ---------- */
{
  const three = (a, b, c) => `Node head = new Node(${a}); head.next = new Node(${b}); head.next.prev = head; head.next.next = new Node(${c}); head.next.next.prev = head.next; Node tail = head.next.next;`;
  rewire(lab("lab-rewire2"), {name: "rewire2", prev: true, tasks: [
    {key: "head", name: "Add at the head", cols: 4, goal: "put 8 in front of the list.", setup: three(15, 23, 42) + " Node add = new Node(8);",
      cards: ["head = add;", "head.prev = add;", "add.prev = head;", "add.next = head;", "head.next = add;"], answer: ["add.next = head;", "head.prev = add;", "head = add;"], done: "Two links, one in each direction, and then head."},
    {key: "tail", name: "Add at the tail", cols: 4, park: 2.5, goal: "put 42 at the end of the list.", setup: three(8, 15, 23) + " Node add = new Node(42);",
      cards: ["tail = add;", "add.next = tail;", "tail.next = add;", "add.prev = tail;", "tail.prev = add;"], answer: ["add.prev = tail;", "tail.next = add;", "tail = add;"], done: "The mirror image of adding at the head."},
    {key: "rhead", name: "Remove the head", cols: 3, goal: "take 8 out. result must refer to it, with no links left in either direction.", setup: three(8, 15, 23) + " Node result = null;",
      cards: ["head.prev = null;", "result = head;", "result.next = null;", "head = head.next;", "head.next = null;"], answer: ["result = head;", "head = head.next;", "head.prev = null;", "result.next = null;"], done: "The removed node and the list no longer know about each other."},
    {key: "rtail", name: "Remove the tail", cols: 3, park: 2, goal: "take 23 out. result must refer to it, with no links left in either direction. No loop needed.", setup: three(8, 15, 23) + " Node result = null;",
      cards: ["tail = tail.prev;", "tail.next = null;", "result.prev = null;", "result = tail;", "tail.prev = null;"], answer: ["result = tail;", "tail = tail.prev;", "tail.next = null;", "result.prev = null;"], done: "No walking. This is the operation that a singly linked list can’t do in O(1)."},
    {key: "middle", name: "Challenge: the middle", cols: 4, park: 1.5, goal: "put 23 between 15 and 42. Four links have to change.", setup: three(8, 15, 42) + " Node prev = head.next; Node add = new Node(23);",
      cards: ["prev.next = add;", "add.prev = prev;", "add.next.prev = add;", "add.next = prev.next;", "prev.next.prev = add;"], answer: ["add.prev = prev;", "add.next = prev.next;", "add.next.prev = add;", "prev.next = add;"], done: "Changing prev.next last is the safe habit, because until then it is the way to 42."},
  ]});
}

/* ---------- 2.9 The list workshop ---------- */
{
  const START = `class LinkedList {
    Node head;
    Node tail;

    void addHead(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            add.next = head;
            head = add;
        }
    }

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
    }

    Node removeHead() {
        if (head == null) return null;
        Node result = head;
        head = head.next;
        if (head == null) tail = null;
        result.next = null;
        return result;
    }
}`;
  const box = lab("lab-workshop"), VALUES = [15, 23, 42, 8, 4, 16, 50, 31];
  const pic = el("div"), calls = el("div", {class: "cards"}), says = el("p", {class: "verdict", role: "status"}), log = el("p", {class: "small"}), view = memory(pic, {cols: 2});
  let methods = [], history = [], steps = [], at = 0, timer = 0, next = 0, run = null, dead = new Set(), wait = 0;
  const value = el("input", {type: "text", id: "workshop-v", inputmode: "numeric", autocomplete: "off", value: String(VALUES[0]), oninput: offer});
  const ed = editor({id: "workshop-code", value: store.get("ch2-workshop") || START, onchange() { stop(); clearTimeout(wait); wait = setTimeout(compile, 500); store.set("ch2-workshop", ed.value === START ? null : ed.value); }});
  const number = () => { const v = Number(value.value.trim()); return Number.isInteger(v) && value.value.trim() && Math.abs(v) < 1e5 ? v : null; };
  const stop = () => { clearInterval(timer); timer = 0; };
  const text = (m, v) => `${m.name}(${m.params.map(q => q.type === "Node" ? `new Node(${v})` : v).join(", ")})`;
  const back = button("Back", () => { stop(); at = Math.max(0, at - 1); show(); }), fore = button("Next step", () => { stop(); at = Math.min(steps.length, at + 1); show(); }, {class: "main"});
  const again = button("Replay", () => { at = 0; show(); play(); });

  function source(list) {
    const lines = list.map((c, i) => `list.${c.text};`), shown = ed.value.split("\n").length;
    if (list.length) { const c = list[list.length - 1]; if (c.returns !== "void") lines[lines.length - 1] = `${c.returns} returned = ${lines[lines.length - 1]}`; }
    const head = ed.value + "\n" + NODE + "\nstatic void main() {\nLinkedList list = new LinkedList();\n";
    return {code: head + lines.join("\n") + "\n}", first: head.split("\n").length, shown};
  }
  function compile() {
    ed.flag(0); steps = []; at = 0;
    try {
      const s = source([]), prog = MiniJava.compile(s.code), k = prog.classes.find(c => c.name === "LinkedList");
      if (!k) { fail("The class LinkedList is missing."); return; }
      methods = k.methods.filter(m => !m.fixed && m.name !== "toString" && m.params.every(q => q.type === "Node" || q.type === "int"));
      if (!history.every(c => methods.some(m => m.name === c.name && m.returns === c.returns && m.params.map(q => q.type).join() === c.types))) history = [];
    } catch (e) { if (!(e instanceof MiniJava.JavaError)) throw e; if (e.line <= ed.value.split("\n").length) ed.flag(e.line); fail(`Line ${e.line}: ${e.message}.`.replace(/([.?!])\.$/, "$1")); return; }
    offer(); execute(true);
  }
  function fail(msg) { methods = []; offer(); steps = []; run = null; says.className = "verdict bad"; says.textContent = msg; log.textContent = ""; back.disabled = fore.disabled = again.disabled = true; }
  function offer() {
    const v = number();
    calls.replaceChildren(...methods.map(m => button(el("code", {}, text(m, v === null ? "?" : v)), () => {
      history.push({name: m.name, returns: m.returns, types: m.params.map(q => q.type).join(), text: text(m, v)});
      if (m.params.length) { next = (next + 1) % VALUES.length; value.value = String(VALUES[next]); offer(); }
      execute(false); calls.querySelectorAll("button")[methods.indexOf(m)]?.focus();
    }, {disabled: (m.params.length && v === null) || history.length >= 40})));
  }
  function execute(quick) {
    stop(); const s = source(history); run = MiniJava.compile(s.code).run("main", [], {trace: true, quiet: QUIET, maxSteps: 20000, maxTrace: 3000});
    const callLine = s.first + history.length - 1, begin = history.length ? run.trace.findIndex(t => t.line === callLine && t.frames.length === 1) : -1;
    if (run.error && begin < 0) { history = []; offer(); execute(true); says.textContent = "The new code broke one of the earlier calls, so the list starts over empty."; return; }
    dead = new Set(begin < 0 ? [] : look(run.trace[begin]).nodes.values().filter(n => !n.live).map(n => n.id));
    steps = begin < 0 ? [] : run.trace.slice(begin + 1).filter(t => t.line <= s.shown);
    if (steps.length > 200) steps = steps.slice(0, 200);
    at = quick || calm.matches || steps.length > 120 ? steps.length : 0; show(); if (at < steps.length) play();
  }
  function play() { stop(); timer = setInterval(() => { if (at >= steps.length || !box.isConnected) return stop(); at++; show(); if (at >= steps.length) stop(); }, 650); }
  /* does the list hang together? */
  function health(snap) {
    const {nodes, at: v} = look(snap); if (!("head" in v) || !("tail" in v)) return "";
    const w = walk(nodes, v.head), d = id => nodes.get(id).data;
    if (w.circle) return "The links go around in a circle.";
    if (!v.head && v.tail) return `The list is broken: head is null, but tail still refers to ${d(v.tail)}.`;
    if (v.head && !v.tail) return "The list is broken: there are nodes, but tail is null.";
    if (v.head && w.ids[w.ids.length - 1] !== v.tail) return `The list is broken: tail refers to ${d(v.tail)}, but the last node is ${w.data[w.data.length - 1]}.`;
    return "";
  }
  function show() {
    const end = at >= steps.length, snap = !end ? steps[at] : run.error ? run.trace[run.trace.length - 1] : run.final, call = history[history.length - 1];
    ed.mark(end ? 0 : snap.line); view.show(snap, {hide: dead});
    back.disabled = at === 0; fore.disabled = end; again.disabled = !steps.length;
    const {nodes, at: v} = look(snap), items = walk(nodes, v.head || 0).data, sick = end && !run.error ? health(snap) : "";
    says.className = "verdict" + (end && (run.error || sick) ? " bad" : "");
    says.textContent = !call ? "The list is empty. Call a method." : !end ? `${call.text}: line ${snap.line} is next (step ${at + 1} of ${steps.length}).` : run.error ? `${call.text} crashed on line ${run.error.line}. ${run.error.message}.` : `${call.text} is done. ${sick || (items.length ? `The list holds ${join(items)}.` : "The list is empty.")}`;
    log.textContent = history.length ? "Calls so far: " + history.map(c => c.text).join(", ") : "";
  }
  const clear = () => { stop(); history = []; next = 0; value.value = String(VALUES[0]); view.reset(); offer(); if (run) execute(true); };
  box.append(el("div", {class: "split bench"}, ed.box, el("div", {class: "sticky"}, el("div", {class: "field short"}, el("label", {for: "workshop-v"}, "Value for the next node"), value), el("h4", {class: "gap"}, "Call a method on the list"), calls, el("div", {class: "gap"}, pic), says, el("div", {class: "bar"}, back, fore, again), log,
    el("div", {class: "bar"}, button("Empty the list", clear), button("Restore the original code", () => { ed.set(START); store.set("ch2-workshop", null); compile(); })))));
  compile();
}

/* ---------- 2.10 Two ways to add up a list ---------- */
{
  const MAKE = NODE + "\nstatic Node six() { return new Node(3, new Node(1, new Node(4, new Node(1, new Node(5, new Node(9)))))); }";
  const VARIANT = {
    get: {src: `static int sum() {
    Node head = six();
    int total = 0;
    for (int i = 0; i < 6; i++) {
        total += get(head, i);
    }
    return total;
}

static int get(Node head, int i) {
    Node current = head;
    for (int k = 0; k < i; k++) {
        current = current.next;
    }
    return current.data;
}`, hop: 13, say: {5: "Ask for the next item. get starts over at the head.", 13: "One hop.", 15: "There it is. Hand the value back, and forget where we were."}, end: h => `${h} hops to read 6 items: 0 + 1 + 2 + 3 + 4 + 5.`},
    keep: {src: `static int sum() {
    Node head = six();
    int total = 0;
    Node current = head;
    while (current != null) {
        total += current.data;
        current = current.next;
    }
    return total;
}`, hop: 7, say: {6: "Use the item we are standing on.", 7: "One hop. current remembers our place."}, end: h => `${h} hops to read 6 items: one per item, however long the list is.`},
  };
  const box = lab("lab-get");
  programs(box, {id: "get-way", label: "How do we get to the next item?", options: [["get", "Call get(i) every time"], ["keep", "Keep our place"]]}, k => {
    let view, stats; const V = VARIANT[k];
    return {id: "get", source: V.src, prelude: MAKE, quiet: QUIET, method: "sum", speed: 350, stacked: true,
      draw(stage, {snap, hits}) {
        if (!view) { const pic = el("div"); stats = el("div", {class: "stats"}); stage.append(el("div", {}, pic, stats)); view = memory(pic, {cols: 6, flat: true, fixed: true, rows: 1}); }
        const f = snap.frames[0].vars.find(v => v.name === "total"); view.show(snap); stats.replaceChildren(stat(hits(V.hop), "hops so far"), stat(f ? f.value : 0, "total so far"));
      }, say: ({snap, at, run}) => `Step ${at + 1} of ${run.trace.length}. ${V.say[snap.line] || ""}`, summary: ({hits}) => V.end(hits(V.hop))};
  });
  const rows = [10, 1000, 1e6];
  box.append(el("div", {class: "scroll"}, el("table", {class: "num compact"}, el("thead", {}, el("tr", {}, el("th", {class: "name"}, "Items in the list"), rows.map(n => el("th", {}, fmt(n))))), el("tbody", {}, el("tr", {}, el("th", {class: "name"}, "Hops with get(i)"), rows.map(n => el("td", {}, fmt(n * (n - 1) / 2)))), el("tr", {}, el("th", {class: "name"}, "Hops when keeping our place"), rows.map(n => el("td", {}, fmt(n))))))));
}

/* ---------- 2.11 Four methods to write ---------- */
{
  const wrap = body => `class LinkedList {\n    Node head;\n    Node tail;\n\n${body}\n}`, same = a => ({list: a});
  const SETS = [[], [7], [4, 9, 2], [5, 1, 8, 3, 6]];
  const TASKS = [
    {key: "size", name: "size", ask: "Return the number of nodes in the list, without changing it.", returns: "int",
      stub: "    int size() {\n        return 0;\n    }", tests: SETS.map(a => ({a, value: a.length, ...same(a)})),
      answer: "    int size() {\n        int count = 0;\n        Node current = head;\n        while (current != null) {\n            count++;\n            current = current.next;\n        }\n        return count;\n    }", note: "O(n). Many list classes keep a count field and update it on every add and remove, which makes size O(1)."},
    {key: "contains", name: "contains", ask: "Return true if some node holds x, and false if none does. Don’t change the list.", returns: "boolean",
      stub: "    boolean contains(int x) {\n        return false;\n    }", tests: [[[], 7], [[7], 7], [[4, 9, 2], 4], [[4, 9, 2], 2], [[4, 9, 2], 5]].map(([a, x]) => ({a, x, value: a.includes(x), ...same(a)})),
      answer: "    boolean contains(int x) {\n        Node current = head;\n        while (current != null) {\n            if (current.data == x) return true;\n            current = current.next;\n        }\n        return false;\n    }", note: "Linear search from Chapter 1, following links instead of counting up indexes. The worst case is O(n)."},
    {key: "removeTail", name: "removeTail", ask: "Remove the last node and return it. Return null if the list is empty. Keep tail correct.", returns: "Node",
      stub: "    Node removeTail() {\n        return null;\n    }", tests: SETS.map(a => ({a, value: a.length ? a[a.length - 1] : null, list: a.slice(0, -1)})),
      answer: "    Node removeTail() {\n        if (head == null) return null;\n        Node result = tail;\n        if (head == tail) {\n            head = null;\n            tail = null;\n            return result;\n        }\n        Node current = head;\n        while (current.next != tail) {\n            current = current.next;\n        }\n        current.next = null;\n        tail = current;\n        return result;\n    }", note: "Three cases: no nodes, one node, and the rest. The walk makes it O(n)."},
    {key: "reverse", name: "reverse", ask: "Turn all the links around, so that the list runs in the opposite order. Create no new nodes, and swap head and tail.", returns: "void",
      stub: "    void reverse() {\n        \n    }", tests: SETS.map(a => ({a, list: [...a].reverse(), ids: true})),
      answer: "    void reverse() {\n        Node before = null;\n        Node current = head;\n        tail = head;\n        while (current != null) {\n            // hold on to the rest\n            Node after = current.next;\n            // turn this link around\n            current.next = before;\n            before = current;\n            current = after;\n        }\n        head = before;\n    }", note: "O(n) time and O(1) extra space. The variable after holds on to the rest of the list before the link is changed."},
  ];
  const box = lab("lab-write"), solved = new Set(store.get("ch2-solved") || []), ask = el("p", {class: "goal"}), rows = el("div", {class: "tests"}), pic = el("div"), says = el("p", {class: "verdict", role: "status"}), view = memory(pic, {cols: 3});
  let T, saved = "", showing = false;
  const ed = editor({id: "write-code", value: "", onchange() { if (showing) { showing = false; sol.textContent = "Show a solution"; } store.set("ch2-write-" + T.key, ed.value); idle(); }});
  const HARNESS = "\nstatic LinkedList make(int[] a) { LinkedList s = new LinkedList(); for (int i = 0; i < a.length; i++) { Node n = new Node(a[i]); if (s.head == null) s.head = n; else s.tail.next = n; s.tail = n; } return s; }\nstatic void test(int[] a, int x) { LinkedList list = make(a); ";
  const brief = a => a.length ? a.join(", ") : "an empty list";
  function idle() { ed.flag(0); rows.replaceChildren(); pic.hidden = true; says.className = "verdict"; says.textContent = "Press Check my code to try it on " + (T.tests.length) + " lists."; }
  /* run one test and describe what came out */
  function test(prog, t) {
    const r = prog.run("test", [t.a, t.x || 0], {trace: true, quiet: QUIET, maxSteps: 5000, maxTrace: 5000});
    if (r.error) return {ok: false, got: r.over || /too many/i.test(r.error.message) ? "it never finished" : r.error.message, line: r.error.line, snap: r.trace[r.trace.length - 1]};
    const {nodes, at} = look(r.final), w = walk(nodes, at.head), last = w.ids[w.ids.length - 1] || 0, ret = r.final.frames[0].vars.find(v => v.name === "returned");
    const value = !ret ? undefined : T.returns === "Node" ? ret.value ? nodes.get(ret.value.id).data : null : ret.value;
    const order = [...nodes.keys()].sort((a, b) => a - b).slice(0, t.a.length).reverse(); // the nodes that were there before the call
    const got = w.circle ? "the links go around in a circle" : ret && value !== t.value ? `it returned ${value}` : w.data.join() !== t.list.join() ? `the list became ${brief(w.data)}` : t.ids && w.ids.join() !== order.join() ? "the values are right, but these aren’t the original nodes" : last !== at.tail ? `the list is right, but tail ${at.tail ? "refers to " + nodes.get(at.tail).data : "is null"}` : "";
    return {ok: !got, got, snap: r.final};
  }
  function check() {
    ed.flag(0); let prog;
    try { prog = MiniJava.compile(ed.value + "\n" + NODE + HARNESS + (T.returns === "void" ? "" : T.returns + " returned = ") + `list.${T.key}(${T.key === "contains" ? "x" : ""}); }`); }
    catch (e) { if (!(e instanceof MiniJava.JavaError)) throw e; const own = e.line <= ed.value.split("\n").length; if (own) ed.flag(e.line); rows.replaceChildren(); pic.hidden = true; says.className = "verdict bad"; says.textContent = own ? `Line ${e.line}: ${e.message}.`.replace(/([.?!])\.$/, "$1") : `Keep the class name and the method’s first line as they were. ${e.message}.`; return; }
    const out = T.tests.map(t => ({t, ...test(prog, t)})), wrong = out.findIndex(o => !o.ok), good = out.filter(o => o.ok).length;
    const want = t => [t.value === undefined ? null : `returns ${t.value}`, T.key === "removeTail" || T.key === "reverse" ? `the list becomes ${brief(t.list)}` : null].filter(Boolean).join(", ");
    const pick = i => { const o = out[i]; [...rows.children].forEach((r, k) => r.setAttribute("aria-pressed", String(k === i))); pic.hidden = false; view.reset(); view.show(o.snap, {vars: v => v.type === "Node" || v.name === "returned"}); };
    rows.replaceChildren(...out.map((o, i) => el("button", {type: "button", class: o.ok ? "ok" : "no", onclick: () => pick(i)}, el("b", {}, o.ok ? "✓" : "✗"), el("span", {}, `${T.key === "contains" ? `contains(${o.t.x})` : T.key + "()"} on ${brief(o.t.a)}`, el("small", {}, "Expected: " + want(o.t)), !o.ok && el("small", {class: "got"}, `But ${o.got}${o.line ? ` (line ${o.line})` : ""}`)))));
    pick(wrong < 0 ? out.length - 1 : wrong); if (wrong >= 0 && out[wrong].line) ed.flag(out[wrong].line);
    says.className = "verdict " + (wrong < 0 ? "win" : ""); says.textContent = wrong < 0 ? `All ${out.length} checks pass. ${T.note}` : `${good} of ${out.length} checks pass. The picture shows the memory after the first one that failed. Click another line to see it.`;
    if (wrong < 0 && !showing && !solved.has(T.key)) { solved.add(T.key); store.set("ch2-solved", [...solved]); marks(); }
  }
  const sol = button("Show a solution", () => { showing = !showing; if (showing) { saved = ed.value; ed.set(wrap(T.answer)); sol.textContent = "Back to my code"; check(); } else { ed.set(saved); sol.textContent = "Show a solution"; idle(); } });
  function open(key) { T = TASKS.find(t => t.key === key); showing = false; sol.textContent = "Show a solution"; ask.replaceChildren(el("b", {}, "Your task: "), T.ask); ed.set(store.get("ch2-write-" + key) || wrap(T.stub)); idle(); }
  const pickTask = choice({id: "write-task", label: "Method to write", options: TASKS.map(t => [t.key, t.name]), value: "size", onchange: open});
  const marks = () => pickTask.querySelectorAll("span").forEach((s, i) => s.classList.toggle("solved", solved.has(TASKS[i].key)));
  box.append(pickTask, ask, el("div", {class: "split even"}, el("div", {}, ed.box, el("div", {class: "bar"}, button("Check my code", check, {class: "main"}), sol, button("Start over", () => { showing = false; sol.textContent = "Show a solution"; store.set("ch2-write-" + T.key, null); ed.set(wrap(T.stub)); idle(); }))), el("div", {}, says, rows, el("div", {class: "gap"}, pic))));
  marks(); open("size");
}

Book.start();
})();

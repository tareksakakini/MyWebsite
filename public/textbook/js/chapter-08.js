/* Chapter 8: Trees. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, stepper, count, join, rand, stats, table, lane, pile, callStack, programs, practice, tree, treesIn, node, height, each} = Book;
const kidsOf = n => n.kids.filter(Boolean), all = root => { const out = []; each(root, n => out.push(n)); return out; }, size = n => all(n).length;
const T = (text, ...kids) => node(text, null, null, {kids});

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), P = [[260, 44], [140, 144], [380, 144], [80, 250], [200, 250], [320, 250], [440, 250]], on = [0, 2, 5];
  [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => g.append(svg("path", {d: `M${P[a]}L${P[b]}`, pathLength: 1, class: on.includes(b) ? "" : "base"})));
  P.forEach(([x, y], i) => g.append(svg("circle", {cx: x, cy: y, r: 25, style: `fill:${on.includes(i) ? "var(--pop)" : "var(--band)"};stroke:var(--pop);stroke-width:3`})));
  $("opener").append(g);
}

/* ---------- 8.1 What is what? ---------- */
const FIRST = () => T("A", T("B", T("D"), T("E")), T("C", T("F"), T("G", T("H"), T("I"), T("J"))));
{
  const box = lab("lab-words"), root = FIRST(), host = el("div"), says = el("p", {class: "verdict", role: "status"}), words = el("dl", {class: "facts"}); let at;
  const parent = new Map(); each(root, n => n.kids.forEach(k => parent.set(k.id, n)));
  const up = n => { const out = []; for (let p = parent.get(n.id); p; p = parent.get(p.id)) out.push(p); return out; }, names = l => l.length ? join(l.map(n => n.text)) : "none";
  const pic = tree(host, {onpick: n => { at = n; show(); }, gap: 44});
  function show() {
    const anc = up(at), desc = all(at).slice(1), sib = parent.has(at.id) ? parent.get(at.id).kids.filter(k => k !== at) : [], marks = new Map(anc.map(n => [n.id, "path"]));
    pic.show(root, {hot: [at.id], done: desc.map(n => n.id), marks});
    says.textContent = `${at.text} is ${at === root ? "the root and " : ""}${at.kids.length ? "an internal node" : "a leaf"}${at === root ? "" : ` at depth ${anc.length}`}. ${at.kids.length ? `The subtree below ${at.text}, with ${at.text} itself, has ${size(at)} nodes and height ${height(at)}.` : "Its subtree is just itself."}`;
    words.replaceChildren(...[["Parent", names(anc.slice(0, 1))], ["Children", names(at.kids)], ["Siblings", names(sib)], ["Ancestors", names(anc)], ["Descendants", names(desc)]].flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]));
  }
  at = root.kids[1]; box.append(host, el("p", {class: "small key5"}, el("i", {style: "background:var(--warm)"}), "chosen node ", el("i", {style: "background:var(--accent)"}), "ancestors ", el("i", {style: "background:var(--good)"}), "descendants"), says, words); show();
}

/* ---------- 8.2 Build a tree, 8.3 size and height ---------- */
let mine = T("A", T("B"), T("C", T("D"), T("E")));
let onMine = () => {};
/* Java statements that build a tree with children in arrays */
const javaKids = root => { let k = 0; const lines = [], make = n => { const v = `n${k++}`; lines.push(`Node ${v} = new Node(); ${v}.value = "${n.text}"; ${v}.children = new Node[${n.kids.length}];`); n.kids.forEach((c, i) => { const w = make(c); lines.push(`${v}.children[${i}] = ${w};`); }); return v; }; const r = make(root); return `static Node build() { ${lines.join(" ")} return ${r}; }`; };
{
  const box = lab("lab-build"), host = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}); let at = mine.kids[1];
  const parentOf = n => all(mine).find(p => p.kids.includes(n)), letter = () => { const used = all(mine).map(n => n.text); return "ABCDEFGHIJKLMNOPQRST".split("").find(c => !used.includes(c)); };
  const pic = tree(host, {onpick: n => { at = n; show(); }, minHeight: 240, gap: 34});
  const add = button("Add a child", () => { const c = T(letter()); at.kids.push(c); show(`${c.text} is a new child of ${at.text}.`); onMine(); }, {class: "main"}), cut = button("Cut it off", () => { const p = parentOf(at), n = size(at); p.kids = p.kids.filter(k => k !== at); const was = at; at = p; show(`${was.text} is gone${n > 1 ? `, and so is everything below it: ${count(n, "node")} in total` : ""}.`); onMine(); });
  function show(text) {
    pic.show(mine, {hot: [at.id]}); const list = all(mine); stats([[list.length, "size"], [height(mine), "height"], [list.filter(n => !n.kids.length).length, "leaves"], [Math.max(...list.map(n => n.kids.length)), "most children of a node"]], nums);
    add.disabled = list.length >= 16 || at.kids.length > 4; cut.disabled = at === mine; says.textContent = text || `${at.text} is chosen. Click another node to choose it.`; }
  box.append(host, el("div", {class: "bar"}, add, cut, button("Start over", () => { mine = T("A"); at = mine; show(); onMine(); })), says, nums); show();
}
/* values that finished calls have returned: the last value of `name` in each call of `method`, by the id of its object */
const finished = (run, at, method, valueOf) => { const seen = new Map(), stop = Math.min(at, run.trace.length - 1); for (let t = 0; t <= stop; t++) for (const f of run.trace[t].frames) if (f.name === method && f.self) seen.set(f.self.id || f.self, valueOf(f, run.trace[t])); if (at < run.trace.length) for (const f of run.trace[stop].frames) if (f.name === method && f.self) seen.delete(f.self.id || f.self); return seen; };
{
  const box = lab("lab-sizes");
  const P = programs(box, {id: "sizes-p", label: "Method", options: [["size", "size()"], ["height", "height()"]]}, k => {
    const local = k === "size" ? "total" : "tallest"; let pic;
    return {id: "sizes", method: "start", args: () => [], prelude: javaKids(mine) + `\nstatic int start() { return build().${k}(); }`, speed: 600, source: k === "size" ? `class Node {
    String value;
    Node[] children;

    int size() {
        int total = 1;    // this node
        for (Node child : children) {
            total = total + child.size();
        }
        return total;
    }
}` : `class Node {
    String value;
    Node[] children;

    int height() {
        int tallest = 0;
        for (Node child : children) {
            tallest = Math.max(tallest, 1 + child.height());
        }
        return tallest;
    }
}`, draw(stage, {snap, end, run, at}) {
        if (!pic) { stage.replaceChildren(el("div"), el("div")); pic = tree(stage.firstChild); }
        const got = finished(run, at, k, f => (f.vars.find(v => v.name === local) || {}).value), t = treesIn(end ? run.trace[run.trace.length - 1] : snap, {kids: f => f.children.items, more: (f, o) => ({note: got.has(o.id) ? got.get(o.id) : ""})}), top = snap.frames[snap.frames.length - 1];
        pic.show(t.roots, {hot: end || !top.self ? [] : [top.self.id || top.self], done: [...got.keys()], marks: new Map(snap.frames.filter(f => f.self).map(f => [f.self.id || f.self, "path"]))});
        const byId = new Map([...t.nodes].map(([id, n]) => [id, n.text])); stage.lastChild.replaceChildren(el("h4", {class: "gap"}, "Calls in progress"), end ? el("p", {class: "small"}, "none") : callStack(snap, {skip: ["start", "build", "child"], note: f => `for ${byId.get(f.self && (f.self.id || f.self))}`}));
      }, say: k === "size" ? {6: "Count this node.", 7: "Is there another child?", 8: "Ask the child for the size of its subtree.", 10: v => `Everything below is counted. Return ${v.total}.`} : {6: "Without children, the height is 0.", 7: "Is there another child?", 8: "Ask the child for its height, and add 1 for the link to it.", 10: v => `Return ${v.tallest}.`},
      summary: ({run}) => `${k}() returns ${run.value}. The small numbers show what each call returned.`};
  });
  onMine = () => P.reload(); box.append(el("p", {class: "small"}, "This runs on the tree that you built above."));
}

/* ---------- 8.4 Walk around the tree ---------- */
{
  const box = lab("lab-tour"), root = FIRST(), host = el("div"), out = el("div"), says = el("p", {class: "says", role: "status"}); let kind = "pre", at = 0; const steps = [];
  (function go(n) { steps.push({n, k: 0}); n.kids.forEach((c, i) => { go(c); steps.push({n, k: i + 1}); }); })(root);
  const pic = tree(host, {gap: 44}), visits = s => kind === "pre" ? s.k === 0 : s.k === s.n.kids.length;
  function show() {
    const done = steps.slice(0, at + 1).filter(visits).map(s => s.n), s = steps[at], v = visits(s); each(root, n => { const i = done.indexOf(n); if (i < 0) delete n.badge; else n.badge = i + 1; });
    pic.show(root, {pills: [{name: "here", id: s.n.id}], hot: v ? [s.n.id] : [], done: done.map(n => n.id), room: 1}); out.replaceChildren(lane("Visited", done.map(n => n.text), {empty: "nothing yet", hot: v ? done.length - 1 : -1}));
    says.textContent = `${s.k === 0 ? at ? `Down to ${s.n.text}, for the first time.` : `Start at the root, ${s.n.text}.` : `Back at ${s.n.text}, coming from ${s.n.kids[s.k - 1].text}.`} ${v ? kind === "pre" ? "Preorder visits it now, before its children." : s.n.kids.length ? "All its children are done, so postorder visits it now." : "It has no children, so postorder visits it right away." : kind === "pre" ? "It was visited already on the way down." : "Not yet. There are still children to do."}${at === steps.length - 1 ? " The walk is over." : ""}`;
    range.value = at; back.disabled = !at; next.disabled = at === steps.length - 1; }
  const move = k => { at = Math.max(0, Math.min(steps.length - 1, k)); show(); }, range = el("input", {type: "range", id: "tour-pos", min: "0", max: steps.length - 1, "aria-label": "Step", oninput() { move(+range.value); }}), back = button("Back", () => move(at - 1)), next = button("Next step", () => move(at + 1), {class: "main"});
  box.append(choice({id: "tour-kind", label: "Visit the nodes in", options: [["pre", "Preorder"], ["post", "Postorder"]], value: kind, onchange(v) { kind = v; show(); }}), host, out, says, el("div", {class: "bar"}, back, next, range)); show();
}

/* ---------- 8.5 Level by level ---------- */
{
  const box = lab("lab-levels"), root = FIRST(), WAIT = (cls, inn, out) => `class ${cls} { Node[] items = new Node[20]; int first = 0; int last = 0; void ${inn}(Node n) { items[last] = n; last++; } Node ${out}() { ${cls === "Queue" ? "first++; return items[first - 1];" : "last--; return items[last];"} } boolean isEmpty() { return first == last; } }`;
  programs(box, {id: "levels-p", label: "The nodes wait in", options: [["Queue", "A queue"], ["Stack", "A stack"]]}, k => {
    const q = k === "Queue", inn = q ? "enqueue" : "push", out = q ? "dequeue" : "pop"; let pic;
    return {id: "levels", method: "start", args: () => [], quiet: ["Queue", "Stack"], prelude: `class Node { String value; Node[] children; }\n${WAIT(k, inn, out)}\n${javaKids(root)}\nstatic void start() { walk(build()); }`, speed: 600, source: `static void walk(Node root) {
    ${k} waiting = new ${k}();
    waiting.${inn}(root);
    while (!waiting.isEmpty()) {
        Node node = waiting.${out}();
        System.out.print(node.value + " ");
        for (Node child : node.children) {
            waiting.${inn}(child);
        }
    }
}`, draw(stage, info) {
        const {snap, end, run} = info, s = end ? run.trace[run.trace.length - 1] : snap; if (!pic) { stage.replaceChildren(el("div"), el("div")); pic = tree(stage.firstChild); }
        const done = info.out.trim().split(" ").filter(Boolean), t = treesIn(s, {kids: f => f.children.items, more: f => { const i = done.indexOf(f.value); return i < 0 ? {} : {badge: i + 1}; }}), name = id => t.nodes.get(id).text, w = s.heap.find(o => o.cls === k), f = w && Object.fromEntries(w.fields.map(x => [x.name, x.value])), items = f ? f.items.items.slice(f.first, f.last).map(r => name(r.id)) : [], ids = new Map([...t.nodes].map(([id, n]) => [n.text, id]));
        const here = t.pills.find(p => p.name === "node"), child = t.pills.find(p => p.name === "child");
        pic.show(t.roots, {hot: here && !end ? [here.id] : [], done: done.map(x => ids.get(x)), marks: new Map(items.map(x => [ids.get(x), "path"])), pills: child && !end && snap.line === 8 ? [child] : [], room: 1});
        stage.lastChild.replaceChildren(q ? lane("Waiting (front on the left)", items) : lane("Waiting (top on the right)", items), lane("Visited", done, {empty: "nothing yet"}));
      }, say: {2: `Nobody is waiting yet.`, 3: "The root is the first to wait.", 4: "Is anybody still waiting?", 5: q ? "Take the one that has waited the longest." : "Take the one that came last.", 6: "Visit it.", 7: "Does it have another child?", 8: "The child has been seen, so it has to wait now."},
      summary: ({out}) => q ? `The order is ${out.trim()}: one level after the other.` : `The order is ${out.trim()}. That goes deep first, from right to left. (To go from left to right, push the children in reverse.)`};
  });
}

/* ---------- 8.6 Test yourself ---------- */
{
  const box = lab("lab-order"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), out = el("div"); let root, kind = "pre", want, got, slips;
  const pic = tree(host, {onpick: pick, minHeight: 230, gap: 44});
  const RIGHT = {pre: r => all(r), post: r => { const o = []; (function go(n) { n.kids.forEach(go); o.push(n); })(r); return o; }, breadth: r => { const o = [r]; for (let i = 0; i < o.length; i++) o.push(...o[i].kids); return o; }};
  function grow() { const letters = "ABCDEFGHIJ".split("").sort(() => Math.random() - .5), n = rand(8, 10); root = T(letters[0]); const list = [[root, 0]]; for (let i = 1; i < n; i++) { const free = list.filter(([p, d]) => p.kids.length < 3 && d < 3), [p, d] = free[rand(Math.max(0, free.length - 5), free.length - 1)], c = T(letters[i]); p.kids.push(c); list.push([c, d + 1]); } }
  const start = () => { want = RIGHT[kind](root); got = []; slips = 0; each(root, n => { delete n.badge; }); says.className = "verdict"; says.textContent = `Click the nodes in ${kind === "breadth" ? "breadth-first order" : kind + "order"}. Which one is first?`; show(); };
  function pick(n) {
    if (got.includes(n)) return; const ok = want[got.length] === n; says.className = "verdict" + (ok ? "" : " bad");
    if (ok) { got.push(n); n.badge = got.length; } else slips++;
    if (got.length === want.length) { says.className = "verdict win"; says.textContent = slips ? `Done, with ${count(slips, "slip")}. Try another tree.` : "All correct!"; }
    else says.textContent = ok ? `Yes, ${n.text}. Next?` : kind === "breadth" ? `Not ${n.text} yet. Finish the current level first, from left to right.` : kind === "pre" ? `Not ${n.text} yet. Go to the first child if there is one, and otherwise back up to the next one.` : `Not ${n.text} yet. A node is only visited when everything below it is done.`; show(); }
  function show() { pic.show(root, {done: got.map(n => n.id)}); out.replaceChildren(lane("Your order", got.map(n => n.text), {empty: "nothing yet"})); }
  root = T("A", T("B", T("E")), T("C", T("F", T("I"), T("J")), T("G"), T("H")), T("D"));
  box.append(choice({id: "order-k", label: "Order", options: [["pre", "Preorder"], ["post", "Postorder"], ["breadth", "Breadth-first"]], value: kind, onchange(v) { kind = v; start(); }}), host, out, says, el("div", {class: "bar"}, button("New tree", () => { grow(); start(); }), button("Start over", start))); start();
}

/* ---------- 8.7 Grow a binary tree ---------- */
{
  const box = lab("lab-shapes"), host = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"}), DEEP = 4; let root, k = 0;
  const N = (l, r) => node(String.fromCharCode(65 + k++ % 26), l, r), perfect = h => h < 0 ? null : N(perfect(h - 1), perfect(h - 1)), pic = tree(host, {binary: true, onpick: n => pick(n), unit: 38, minHeight: 330, empty: ""});
  const full = n => !n || !n.kids[0] === !n.kids[1] && n.kids.every(full), isPerfect = n => size(n) === 2 ** (height(n) + 1) - 1;
  let pick = function (n) { if (n.ghost) { n.set(); } else if (!n.kids.some(Boolean)) { if (n === root) root = null; else each(root, p => { p.kids = p.kids.map(c => c === n ? null : c); }); } else { says.className = "verdict"; says.textContent = "Only leaves can be removed. Remove what is below this node first."; return; } show(); };
  /* the tree with an empty place wherever a node could be added */
  const open = (n, d, set, key) => { if (!n) return d > DEEP ? null : {id: key, text: "+", cls: "ghost", ghost: true, label: "Add a node here", kids: [], set}; return {...n, kids: [0, 1].map(i => open(n.kids[i], d + 1, () => { n.kids[i] = N(); }, `${n.id}-${i}`))}; };
  const real = v => { const f = n => { if (n.id === v.id) return n; for (const c of n.kids) if (c) { const r = f(c); if (r) return r; } return null; }; return f(root); };
  function show() {
    const view = open(root, 0, () => { root = N(); }, "root"), n = size(root), v = all(root).filter(x => !x.kids.some(Boolean)).length, h = height(root); pic.show(view);
    stats([[n, "nodes"], [v, "leaves"], [n - v, "internal nodes"], [h < 0 ? "–" : h, "height"]], nums); says.className = "verdict" + (n > 2 && isPerfect(root) ? " win" : "");
    says.textContent = !n ? "Click the plus to add a root." : n === 1 ? "Just a root. Click a plus to add a child, or a leaf to remove it." : isPerfect(root) ? `Perfect: every level is filled, with 2^${h + 1} − 1 = ${n} nodes.`.replace(/\^(\d)/, (_, d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]) : full(root) ? `Full: every internal node has two children. So there is one more leaf than internal nodes: ${v} = ${n - v} + 1.` : v === 1 ? `Degenerate: a chain of ${n} nodes, with height ${h}. It is as good as a linked list.` : `Neither full nor perfect. With ${n} nodes, the height could be anything from ${Math.floor(Math.log2(n))} to ${n - 1}. Here it is ${h}.`; }
  const pickReal = pick; pick = n => pickReal(n.ghost ? n : real(n)); // the picture shows copies of the nodes
  const set = f => () => { k = 0; root = f(); show(); };
  box.append(host, says, nums, el("div", {class: "bar"}, button("Perfect", set(() => perfect(2))), button("Full", set(() => N(N(), N(N(N(), N()), N())))), button("Chain", set(() => N(null, N(N(null, N()), null)))), button("Clear", set(() => null))));
  root = N(N(N(), null), N(null, N())); show();
}

/* ---------- 8.8 How flat can a tree be? ---------- */
const big = n => n >= 1e9 ? `${fmt(+(n / 1e9).toPrecision(3))} billion` : n >= 1e6 ? `${fmt(+(n / 1e6).toPrecision(3))} million` : fmt(Math.round(n));
{
  const box = lab("lab-heights"), nums = el("div", {class: "stats"}), host = el("div"), says = el("p", {class: "says", role: "status"}); let e = 6; const flat = n => Math.floor(Math.log2(n) + 1e-9);
  const show = () => { const n = Math.round(10 ** e); stats([[flat(n), "smallest height"], [big(n - 1), "largest height"]], nums); says.textContent = `The levels of a tree with ${big(n)} nodes can hold 1, 2, 4, 8 and so on. After ${flat(n) + 1} levels, there is room for ${big(2 ** (flat(n) + 1) - 1)}, which is enough.`;
    host.replaceChildren(table(["Height", "Nodes in a perfect tree", "Leaves among them"], [2, 5, 9, 19, 29].map(h => [h, big(2 ** (h + 1) - 1), big(2 ** h)]))); };
  box.append(slider({id: "heights-n", label: "Nodes:", min: 0, max: 9, step: .1, value: e, show: v => big(10 ** v), oninput(v) { e = v; show(); }}), nums, says, host); show();
}

/* ---------- 8.9 The three orders as programs ---------- */
/* Java statements that build a binary tree; q puts a value into Java */
const javaTwo = (root, q = v => `"${v}"`) => { let k = 0; const lines = [], make = n => { const v = `n${k++}`; lines.push(`Node ${v} = new Node(); ${v}.value = ${q(n.text)};`); ["left", "right"].forEach((s, i) => { if (n.kids[i]) lines.push(`${v}.${s} = ${make(n.kids[i])};`); }); return v; }, r = make(root); return `static Node build() { ${lines.join(" ")} return ${r}; }`; };
{
  const box = lab("lab-three"), F = {pre: "preorder", in: "inorder", post: "postorder"}; let root = node("M", node("E", node("B"), node("H", node("F"))), node("T", node("P"), node("W")));
  const random = () => { const n = rand(6, 8); let r = null, k = 0; const shape = m => { if (!m) return null; const l = rand(Math.max(0, m - 1 - 5), Math.min(5, m - 1)); return node("", shape(l), shape(m - 1 - l)); }; do r = shape(n); while (height(r) > 4); each(r, x => { x.text = "ABCDEFGHIJ"[k++]; }); return r; };
  const P = programs(box, {id: "three-p", label: "Order", options: [["pre", "Preorder"], ["in", "Inorder"], ["post", "Postorder"]]}, k => {
    const f = F[k], show = `System.out.print(node.value + " ");`, L = `${f}(node.left);`, R = `${f}(node.right);`, body = {pre: [show, L, R], in: [L, show, R], post: [L, R, show]}[k], at = body.indexOf(show) + 3; let pic;
    return {id: "three", method: "start", args: () => [], prelude: `class Node { String value; Node left; Node right; }\n${javaTwo(root)}\nstatic void start() { ${f}(build()); }`, speed: 500, source: `static void ${f}(Node node) {\n    if (node == null) return;\n${body.map(b => "    " + b).join("\n")}\n}`,
      draw(stage, info) {
        const {snap, end, run} = info, s = end ? run.trace[run.trace.length - 1] : snap; if (!pic) { stage.replaceChildren(el("div"), el("div")); pic = tree(stage.firstChild, {binary: true}); }
        const done = info.out.trim().split(" ").filter(Boolean), t = treesIn(s, {more: x => { const i = done.indexOf(x.value); return i < 0 ? {} : {badge: i + 1}; }}), ids = new Map([...t.nodes].map(([id, n]) => [n.text, id])), calls = s.frames.filter(q => q.name === f), nm = q => { const v = q.vars[0].value; return v ? t.nodes.get(v.id).text : "null"; };
        pic.show(t.roots, {pills: end ? [] : t.pills, hot: !end && snap.line === at ? t.pills.filter(p => p.name === "node").map(p => p.id) : [], done: done.map(x => ids.get(x)), marks: new Map(calls.filter(q => q.vars[0].value && !end).map(q => [q.vars[0].value.id, "path"])), room: 1});
        stage.lastChild.replaceChildren(lane("Output", done, {empty: "nothing yet"}), el("h4", {class: "gap"}, "Calls in progress"), end ? el("p", {class: "small"}, "none") : el("p", {class: "chips8"}, calls.map(q => el("code", {}, `${f}(${nm(q)})`)))); },
      say: {2: v => v.node === null ? "There is nothing here, so return at once." : "There is a node.", [body.indexOf(L) + 3]: "Do the whole left side.", [body.indexOf(R) + 3]: "Do the whole right side.", [at]: "Visit this node."},
      summary: ({out}) => `${f[0].toUpperCase() + f.slice(1)}: ${out.trim()}. ${k === "in" ? "Read the tree from left to right, and you get the same order." : k === "pre" ? "The root comes first." : "The root comes last."}`};
  });
  box.append(el("div", {class: "bar"}, button("New tree", () => { root = random(); P.reload(); })));
}

/* ---------- 8.10 From formula to tree ---------- */
/* reads a formula with + - * / and parentheses; throws a text when it isn't one */
function parse(text) {
  const toks = text.match(/\d+|[a-zA-Z]|[-+*/()]|\S/g) || []; let i = 0; const RANK = {"+": 1, "-": 1, "*": 2, "/": 2};
  const atom = () => { const t = toks[i++]; if (t === undefined) throw "Something is missing at the end."; if (t === "(") { const r = sum(1); if (toks[i++] !== ")") throw "A closing parenthesis is missing."; return r; } if (/^(\d+|[a-zA-Z])$/.test(t)) return node(t); throw /[-+*/)]/.test(t) ? `There should be a number or a letter before ${t}.` : `The character ${t} doesn't belong here.`; };
  const sum = r => { let l = r > 2 ? atom() : sum(r + 1); if (r > 2) return l; while (RANK[toks[i]] === r) { const op = toks[i++]; l = node(op, l, sum(r + 1)); } return l; };
  const root = sum(1); if (i < toks.length) throw toks[i] === ")" ? "There is a closing parenthesis too many." : `An operator is missing before ${toks[i]}.`; return root;
}
const pre = n => n ? [n.text, ...pre(n.kids[0]), ...pre(n.kids[1])] : [], post = n => n ? [...post(n.kids[0]), ...post(n.kids[1]), n.text] : [], inf = n => n.kids[0] ? `(${inf(n.kids[0])} ${n.text} ${inf(n.kids[1])})` : n.text;
{
  const box = lab("lab-expression"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), forms = el("dl", {class: "expr"}), pic = tree(host, {binary: true, minHeight: 240, unit: 54});
  const input = el("input", {type: "text", id: "expression-f", value: "a * (b - 5) + 3 / c", autocomplete: "off", maxlength: 40, oninput: () => show()});
  function show() {
    let r; try { r = parse(input.value); if (size(r) > 19) throw "That is a little too long for the page."; } catch (e) { if (typeof e !== "string") throw e; says.className = "verdict bad"; says.textContent = e; return; }
    pic.show(r, {hot: [r.id]}); says.className = "verdict"; says.textContent = r.kids[0] ? `The operator at the root, ${r.text.replace("-", "−")}, is the one that is calculated last.` : "A single value is a tree with only a root.";
    forms.replaceChildren(...[["Preorder (prefix)", pre(r).join(" ")], ["Inorder, with parentheses", inf(r)], ["Postorder (postfix)", post(r).join(" ")]].flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)])); }
  box.append(el("div", {class: "field"}, el("label", {for: "expression-f"}, "Your formula, with + - * / and parentheses"), input), el("div", {class: "cards"}, ["a * (b - 5) + 3 / c", "a - b - c", "a - (b - c)", "(a + b) * (c - d) / e"].map(f => button(el("code", {}, f), () => { input.value = f; show(); }))), host, says, forms); show();
}

/* ---------- 8.11 Print and evaluate ---------- */
{
  const box = lab("lab-evaluate"), FORMS = ["7 * (9 - 4) + 6 / 2", "(1 + 2) * (3 + 4)", "20 - 5 - 3"]; let form = FORMS[0];
  const P = programs(box, {id: "evaluate-p", label: "Method", options: [["evaluate", "evaluate()"], ["print", "print()"]]}, k => {
    let pic; const ev = k === "evaluate";
    return {id: "evaluate", method: "start", args: () => [], prelude: javaTwo(parse(form)) + `\nstatic ${ev ? "int" : "void"} start() { ${ev ? "return " : ""}build().${k}(); }`, speed: 600, source: ev ? `class Node {
    String value;    // a number or an operator
    Node left;
    Node right;

    int evaluate() {
        if (left == null) {
            return Integer.parseInt(value);
        }
        int x = left.evaluate();
        int y = right.evaluate();
        if (value.equals("+")) return x + y;
        if (value.equals("-")) return x - y;
        if (value.equals("*")) return x * y;
        return x / y;
    }
}` : `class Node {
    String value;    // a number or an operator
    Node left;
    Node right;

    void print() {
        if (left == null) {
            System.out.print(value);
        } else {
            System.out.print("(");
            left.print();
            System.out.print(" " + value + " ");
            right.print();
            System.out.print(")");
        }
    }
}`, draw(stage, info) {
        const {snap, end, run, at} = info, s = end ? run.trace[run.trace.length - 1] : snap; if (!pic) { stage.replaceChildren(el("div"), el("div")); pic = tree(stage.firstChild, {binary: true, levels: 3}); }
        const heap = new Map(s.heap.map(o => [o.id, Object.fromEntries(o.fields.map(f => [f.name, f.value]))])), value = id => { const f = heap.get(id); if (!f.left) return +f.value; const x = value(f.left.id), y = value(f.right.id); return {"+": x + y, "-": x - y, "*": x * y, "/": Math.trunc(x / y)}[f.value]; };
        const got = finished(run, at, k, f => (f.self.id || f.self)), t = treesIn(s, {more: (f, o) => ev && f.left ? {note: got.has(o.id) ? "= " + value(o.id) : ""} : {}}), top = snap.frames[snap.frames.length - 1], nm = f => t.nodes.get(f.self.id || f.self).text;
        pic.show(t.roots, {hot: end || !top.self ? [] : [top.self.id || top.self], done: [...got.keys()], marks: new Map(end ? [] : snap.frames.filter(f => f.self).map(f => [f.self.id || f.self, "path"]))});
        stage.lastChild.replaceChildren(ev ? el("h4", {class: "gap"}, "Calls in progress") : el("h4", {}, "Output"), ev ? end ? el("p", {class: "small"}, "none") : callStack(snap, {skip: ["start", "build"], note: f => `for ${nm(f)}`}) : el("div", {class: "printed small4"}, info.out || "\u00a0")); },
      say: ev ? {7: "Is this a leaf?", 8: "Yes. Return its number.", 10: "Work out the left side first.", 11: v => `The left side gives ${v.x}. Now the right side.`, 12: v => `Both sides are known: ${v.x} and ${v.y}. Is it a plus?`, 13: "Is it a minus?", 14: "Is it a times?", 15: v => `Then it must be a division: ${v.x} / ${v.y}.`} : {7: "Is this a leaf?", 8: "Yes, so just print it.", 10: "No. Open a parenthesis.", 11: "Print the whole left side.", 12: "Print the operator.", 13: "Print the whole right side.", 14: "Close the parenthesis."},
      summary: ({run, out}) => ev ? `The result is ${run.value}. Every operator had to wait until both of its sides were calculated.` : `The output is ${out}. The parentheses keep the structure of the tree.`};
  });
  box.prepend(choice({id: "evaluate-f", label: "Formula", options: FORMS.map(f => [f, f]), value: form, onchange(v) { form = v; P.reload(); }}));
}

/* ---------- 8.12 Write it yourself ---------- */
{
  const PRE = `class Node { int value; Node left; Node right; Node(int v, Node l, Node r) { value = v; left = l; right = r; } }
static Node n(int v, Node l, Node r) { return new Node(v, l, r); }
static Node leaf(int v) { return new Node(v, null, null); }
static String show(Node t) { if (t == null) return "-"; if (t.left == null && t.right == null) return "" + t.value; return t.value + "(" + show(t.left) + " " + show(t.right) + ")"; }`;
  const TREES = {a: ["n(7, n(3, leaf(1), leaf(5)), leaf(20))", "7(3(1 5) 20)"], one: ["leaf(4)", "4"], chain: ["n(1, null, n(2, null, leaf(3)))", "1(- 2(- 3))"], left: ["n(9, n(6, leaf(2), null), null)", "9(6(2 -) -)"], none: ["null", "an empty tree"]};
  const make = (call, wants) => Object.entries(wants).map(([k, w]) => ({show: TREES[k][1], code: `Node root = ${TREES[k][0]}; return ${call};`, want: String(w)}));
  const picture = (mount, snap) => { if (!snap) return; const t = treesIn(snap); if (t.roots.length) tree(mount, {binary: true}).show(t.roots, {}); };
  practice(lab("lab-write"), {id: "ch8", prelude: PRE, picture, tasks: [
    {key: "leaves", name: "Count the leaves", ask: "Return the number of leaves of the tree. An empty tree (null) has none.", stub: "static int leaves(Node node) {\n\n    return 0;\n}", answer: "static int leaves(Node node) {\n    if (node == null) return 0;\n    if (node.left == null && node.right == null) return 1;\n    return leaves(node.left) + leaves(node.right);\n}", note: "Two base cases: nothing at all, and a leaf.", tests: make(`"" + leaves(root)`, {a: 3, one: 1, chain: 1, left: 1, none: 0})},
    {key: "height", name: "Height", ask: "Return the height of the tree, counted in links. An empty tree has the height -1.", stub: "static int height(Node node) {\n\n    return 0;\n}", answer: "static int height(Node node) {\n    if (node == null) return -1;\n    return 1 + Math.max(height(node.left), height(node.right));\n}", note: "With -1 for the empty tree, a leaf gets 1 + (-1) = 0 without a special case.", tests: make(`"" + height(root)`, {a: 2, one: 0, chain: 2, left: 2, none: -1})},
    {key: "sum", name: "Sum of a level", ask: "Return the sum of all values at the given depth. The root has depth 0.", stub: "static int sum(Node node, int depth) {\n\n    return 0;\n}", answer: "static int sum(Node node, int depth) {\n    if (node == null) return 0;\n    if (depth == 0) return node.value;\n    return sum(node.left, depth - 1) + sum(node.right, depth - 1);\n}", note: "What has depth 2 for the root has depth 1 for its children.", tests: [["a", 0, 7], ["a", 1, 23], ["a", 2, 6], ["chain", 2, 3], ["one", 5, 0]].map(([k, d, w]) => ({show: `${TREES[k][1]} at depth ${d}`, code: `Node root = ${TREES[k][0]}; return "" + sum(root, ${d});`, want: String(w)}))},
    {key: "mirror", name: "Mirror image", ask: "Swap left and right everywhere in the tree.", stub: "static void mirror(Node node) {\n\n}", answer: "static void mirror(Node node) {\n    if (node == null) return;\n    Node side = node.left;\n    node.left = node.right;\n    node.right = side;\n    mirror(node.left);\n    mirror(node.right);\n}", note: "It works in preorder and in postorder. Would it work in inorder as well?", tests: Object.entries({a: "7(20 3(5 1))", one: "4", chain: "1(2(3 -) -)", left: "9(- 6(- 2))", none: "-"}).map(([k, w]) => ({show: `mirror ${TREES[k][1]}`, code: `Node root = ${TREES[k][0]}; mirror(root); return show(root);`, want: w}))},
  ]});
}

Book.start();
})();

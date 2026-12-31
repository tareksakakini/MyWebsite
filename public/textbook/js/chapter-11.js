/* Chapter 11: Heaps and Priority Queues. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, table, lane, vars, object, shuffled, drawArray, player, sortLab, workshop, practice, tree, KINDS} = Book;
const SWAP = "static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }";
let serial = 0; const item = v => ({id: ++serial, v}), kidsOf = (i, n) => [2 * i + 1, 2 * i + 2].filter(k => k < n), up1 = i => Math.floor((i - 1) / 2);
/* a list of {id, v} in heap order as nodes for Book.tree; more(i) adds properties */
const asTree = (items, more = () => ({}), i = 0) => i < items.length ? {id: items[i].id, i, text: items[i].v, kids: [asTree(items, more, 2 * i + 1), asTree(items, more, 2 * i + 2)], ...more(i)} : null;
/* plain numbers get ids from their values, so that nodes glide when two of them are swapped */
const named = values => { const seen = {}; return values.map(v => { seen[v] = (seen[v] || 0) + 1; return {id: `v${v}-${seen[v]}`, v}; }); };
const swap = (h, i, j) => { [h[i], h[j]] = [h[j], h[i]]; };
const rise = (h, i, first = (a, b) => a < b) => { while (i > 0 && first(h[i].v, h[up1(i)].v)) { swap(h, i, up1(i)); i = up1(i); } return i; };
const makeHeap = (values, first) => { const h = []; for (const v of values) { h.push(item(v)); rise(h, h.length - 1, first); } return h; };
const broken = (vals, first = (a, b) => a < b) => vals.findIndex((v, i) => i && first(v, vals[up1(i)]));

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 320"}), P = [[260, 40], [140, 120], [380, 120], [80, 205], [200, 205], [320, 205], [440, 205], [48, 288], [112, 288], [168, 288]];
  P.slice(1).forEach((p, k) => g.append(svg("path", {d: `M${P[up1(k + 1)]}L${p}`, pathLength: 1, class: k > 5 ? "base" : ""}))); P.forEach(([x, y], i) => g.append(svg("circle", {cx: x, cy: y, r: i ? 22 : 28, style: `fill:${i ? "var(--band)" : "var(--pop)"};stroke:${i ? "#7d8be8" : "var(--pop)"};stroke-width:3`})));
  $("opener").append(g);
}

/* ---------- 11.1 Is it a heap? ---------- */
{
  const box = lab("lab-check"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), pic = tree(host, {binary: true, minHeight: 290}), KIND = {min: "A min-heap", max: "A max-heap", order: "No, the order is wrong", shape: "No, the shape is wrong"}; let kind, items, root, over, right = 0, asked = 0, last = "";
  const more = (a, b) => a > b, all = n => n ? [n, ...all(n.kids[0]), ...all(n.kids[1])] : [];
  function fresh() {
    let k; do k = ["min", "max", "order", "shape"][rand(0, 3)]; while (k === last); last = kind = k; const n = rand(7, 11), flipIt = kind === "max" || kind !== "min" && rand(0, 1);
    for (;;) { items = makeHeap(shuffled(n), flipIt ? more : undefined); if (kind !== "order") break; const i = rand(1, n - 1); swap(items, i, up1(i)); const v = items.map(x => x.v); if (broken(v) > 0 && broken(v, more) > 0) break; }
    root = asTree(items); if (kind === "shape") { const leaves = items.map((_, i) => i).filter(i => 2 * i + 1 >= n && i < n - 1), i = leaves[rand(0, leaves.length - 1)], dad = all(root).find(x => x.i === up1(i)); dad.kids[i % 2 ? 0 : 1] = null; }
    over = false; says.className = "verdict"; says.textContent = "What is it?"; pic.reset(); pic.show(root); }
  function answer(k) {
    if (over) return; asked++; const good = k === kind, up = flips(), v = items.map(x => x.v); if (good) right++; over = true; let hot = [], why;
    if (kind === "min") why = "It is a min-heap: complete, and no node is smaller than its parent."; else if (kind === "max") why = "It is a max-heap: complete, and no node is larger than its parent.";
    else if (kind === "shape") why = "The order is fine, but the tree isn't complete. There is a gap before the last node.";
    else { const list = v.map((x, i) => i).filter(i => i && (up ? v[i] > v[up1(i)] : v[i] < v[up1(i)])), i = list[0]; hot = [items[i].id, items[up1(i)].id]; why = `It looks like a ${up ? "max" : "min"}-heap, but ${v[i]} is ${up ? "larger" : "smaller"} than its parent, ${v[up1(i)]}.`; }
    pic.show(root, {hot}); says.className = "verdict " + (good ? "win" : "bad"); says.textContent = `${good ? "Right." : "Not quite."} ${why} (${right} of ${asked} so far.)`; }
  /* does a broken heap look more like a max-heap? */
  const flips = () => { const v = items.map(x => x.v), n = f => v.filter((x, i) => i && f(x, v[up1(i)])).length; return n((a, b) => a > b) < n((a, b) => a < b); };
  box.append(host, says, el("div", {class: "bar"}, Object.entries(KIND).map(([k, t]) => button(t, () => answer(k)))), el("div", {class: "bar"}, button("Another tree", fresh, {class: "main"}))); fresh();
}

/* ---------- 11.2 Add values to a min-heap ---------- */
{
  const box = lab("lab-up"), host = el("div"), nums = el("div", {class: "stats"}), pic = tree(host, {binary: true, minHeight: 290}), FIRST = [5, 25, 32, 56, 26, 51, 50, 76, 80, 78, 61, 62]; let heap = FIRST.map(item), P;
  const input = el("input", {type: "text", id: "up-v", inputmode: "numeric", autocomplete: "off", value: "13", onkeydown(e) { if (e.key === "Enter") go(); }});
  const go = () => { const v = input.value.trim(); if (!/^\d{1,3}$/.test(v)) { input.focus(); return; } add(+v); input.value = String(rand(1, 99)); };
  function add(v) {
    if (heap.length > 19) return P.load([{items: [...heap], text: "The page has no room for more values. Start over to get an empty heap."}]);
    const F = [], see = (text, o) => F.push({items: [...heap], text, ...o}), it = item(v); heap = [...heap, it]; let i = heap.length - 1, n = 0; see(`${v} goes to the next free place, so that the tree stays complete.`, {hot: [it.id]});
    while (i > 0) { const p = up1(i), dad = heap[p]; if (dad.v <= v) { see(`Its parent is ${dad.v}, and that isn't larger. So ${v} is in the right place, after ${count(n, "swap")}.`, {hot: [it.id], path: [dad.id], win: true}); return P.load(F, "play"); } see(`Its parent is ${dad.v}, and ${v} is smaller. So they have to change places.`, {hot: [it.id], path: [dad.id]}); swap(heap, i, p); i = p; n++; see(`${v} has moved up to level ${Math.floor(Math.log2(i + 1))}.`, {hot: [it.id]}); }
    F[F.length - 1].win = true; F[F.length - 1].text = n ? `${v} has reached the root after ${count(n, "swap")}. It is the smallest value now.` : `${v} is the root.`; P.load(F, "play"); }
  box.append(el("div", {class: "bar"}, el("label", {for: "up-v"}, "Value"), el("span", {class: "tiny10"}, input), button("Add", go, {class: "main"}), button("Random value", () => add(rand(1, 99))), button("Start over empty", () => { heap = []; pic.reset(); P.load([{items: [], text: "Add a value."}]); })), host, nums);
  P = player(box, {id: "up11", draw(f) { pic.show(asTree(f.items), {hot: f.hot || [], marks: new Map((f.path || []).map(i => [i, "path"]))}); stats([[f.items.length, "values"], [f.items.length ? Math.floor(Math.log2(f.items.length)) : "–", "height"]], nums); }}); P.load([{items: [...heap], text: "Add 13 and watch it rise. Then try 1, or 99."}]);
}

/* ---------- 11.3 Which child moves up? ---------- */
{
  const box = lab("lab-down"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), out = el("div"), pic = tree(host, {binary: true, minHeight: 290, onpick: n => pick(n.i)}); let heap, gone, at, slips;
  const kids = i => kidsOf(i, heap.length), fine = i => kids(i).every(k => heap[k].v >= heap[i].v);
  function show() { pic.show(asTree(heap), {hot: at < 0 ? [] : [heap[at].id]}); out.replaceChildren(lane("Removed so far", gone, {empty: "nothing yet"})); take.disabled = at >= 0 || !heap.length; stay.disabled = at < 0; }
  const tell = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; };
  const ask = () => { const v = heap[at].v; tell(`${v} is in the orange node. Click the child that should change places with it, or say that it can stay.`); };
  const take = button("Remove the smallest", () => { const min = heap[0].v, last = heap.pop(); gone.push(min); if (!heap.length) { at = -1; tell(`${min} was the last one. The heap is empty, and the values came out in order.`, "win"); return show(); } heap[0] = last; at = 0; tell(`${min} is out, and the last leaf, ${last.v}, has taken its place. Which child should move up?`); show(); }, {class: "main"});
  const stay = button("It can stay here", () => { if (fine(at)) return done(); const k = kids(at).find(k => heap[k].v < heap[at].v); slips++; tell(`No, ${heap[k].v} is below it and is smaller.`, "bad"); });
  const done = () => { const v = heap[at].v; tell(`Right. ${kids(at).length ? `Nothing below ${v} is smaller.` : `${v} is a leaf now.`} It is a heap again.`, "win"); at = -1; show(); };
  function pick(i) {
    if (at < 0) return tell("First press Remove the smallest."); const ks = kids(at); if (i === at) return tell("This is the value that has to sink. Click one of its children."); if (!ks.includes(i)) return tell("Only the two children of the orange node can change places with it.", "bad"); const v = heap[at].v, w = heap[i].v, o = ks.find(k => k !== i);
    if (w >= v) { slips++; return tell(`${w} isn't smaller than ${v}, so it can't be its parent.`, "bad"); } if (o !== undefined && heap[o].v < w) { slips++; return tell(`If ${w} moved up, it would be the parent of ${heap[o].v}, which is smaller. That breaks the order.`, "bad"); }
    swap(heap, at, i); at = i; if (!kids(at).length) { show(); return done(); } tell(`Good. ${w} is above ${v}${o !== undefined ? ` and ${heap[o].v}` : ""} now. Go on: does ${v} have to sink further?`); show(); }
  const start = vals => { heap = vals; gone = []; at = -1; slips = 0; pic.reset(); tell("Remove the smallest value to begin."); show(); };
  box.append(host, says, el("div", {class: "bar"}, take, stay, button("Another heap", () => start(makeHeap(shuffled(rand(10, 13)))))), out); start([5, 25, 32, 56, 26, 51, 50, 76, 80, 78, 61, 62].map(item));
}

/* ---------- 11.4 One heap, two pictures ---------- */
{
  const box = lab("lab-index"), host = el("div"), cells = el("div", {class: "green11"}), info = el("div"), items = [5, 25, 13, 56, 26, 32, 50, 76, 80, 78, 61, 62].map(item), n = items.length; let base = 0, at = 1;
  const pic = tree(host, {binary: true, minHeight: 300, onpick: x => { at = x.i; show(); }});
  function show() {
    const kids = kidsOf(at, n), p = at ? up1(at) : -1, B = base, I = at + B, tell = (t, f, k) => [el("dt", {}, t), el("dd", {}, el("code", {}, f), k === null ? "" : ` = ${k}`)];
    pic.show(asTree(items, i => ({note: i + B})), {hot: [items[at].id], done: kids.map(k => items[k].id), marks: new Map(p >= 0 ? [[items[p].id, "path"]] : [])});
    cells.replaceChildren(drawArray([...(B ? [""] : []), ...items.map(x => x.v)], {pointers: {node: I, ...(p >= 0 ? {parent: p + B} : {}), ...(kids[0] ? {left: kids[0] + B} : {}), ...(kids[1] ? {right: kids[1] + B} : {})}, hot: [I], done: kids.map(k => k + B), onpick: i => { if (i >= B) { at = i - B; show(); } }, label: "The heap as an array"}));
    const out = i => i - B < n ? `${i}, the value ${items[i - B].v}` : `${i}, but the heap ends before that`; const L = B ? 2 * I : 2 * I + 1;
    info.replaceChildren(el("dl", {class: "facts"}, ...tell("Node", `i = ${I}`, null), ...tell("Parent", B ? `${I} / 2` : `(${I} − 1) / 2`, at ? out(p + B) : "nothing, because this is the root"), ...tell("Left child", B ? `2 · ${I}` : `2 · ${I} + 1`, out(L)), ...tell("Right child", B ? `2 · ${I} + 1` : `2 · ${I} + 2`, out(L + 1)))); }
  box.append(choice({id: "index-base", label: "The root is at", options: [["0", "Index 0"], ["1", "Index 1"]], value: "0", onchange(v) { base = +v; show(); }}), host, cells, info, el("p", {class: "small"}, "Click a node or an element. The numbers below the nodes are the indexes.")); show();
}

/* ---------- 11.5 The heap as a class ---------- */
{
  const inside = s => { const f = object(s, "MinHeap"); return f && f.items ? f.items.slice(0, Math.max(0, f.size)) : []; };
  workshop(lab("lab-heap"), {id: "heap11", cls: "MinHeap", values: [4, 30, 11, 2, 25, 7, 19, 1], hide: ["upHeap", "downHeap", "swap", "grow"], start: [42, 16, 23, 8].map(v => ({name: "add", returns: "void", text: `add(${v})`})),
    view(mount) { const host = el("div"), cells = el("div"), nums = el("div"); mount.append(host, cells, nums); const pic = tree(host, {binary: true, unit: 40, minHeight: 230, empty: "The heap is empty"});
      return {reset: () => pic.reset(), show(s) { const f = object(s, "MinHeap"), top = s.frames[s.frames.length - 1], v = Object.fromEntries((top ? top.vars : []).map(x => [x.name, x.value])), here = {}; if (top && top.self) for (const k of ["i", "parent", "child"]) if (Number.isInteger(v[k]) && v[k] >= 0) here[k] = v[k];
        if (!f || !f.items) { pic.show(null); cells.replaceChildren(); nums.replaceChildren(); return; } const list = named(inside(s)); pic.show(asTree(list), {hot: Object.values(here).filter(i => i < list.length).map(i => list[i].id)});
        cells.replaceChildren(drawArray(f.items.map((x, i) => i < f.size ? x : ""), {pointers: here, hot: [...new Set((s.touch || []).map(t => t.i))], label: `Array: ${f.items.join(", ")}`})); nums.replaceChildren(stats([[f.size, "size"], [f.items.length, "places"]])); }}; },
    describe: s => { const l = inside(s); return l.length ? `${count(l.length, "value")}, and the smallest is ${l[0]}.` : "The heap is empty."; }, health: s => { const l = inside(s), i = broken(l); return i > 0 ? `But ${l[i]} is smaller than its parent, ${l[up1(i)]}.` : ""; }, source: `class MinHeap {
    int[] items = new int[4];
    int size = 0;

    void add(int value) {
        if (size == items.length) grow();
        items[size] = value;
        size++;
        upHeap(size - 1);
    }

    int removeMin() {
        int min = getMin();
        size--;
        items[0] = items[size];    // the last leaf
        downHeap(0);
        return min;
    }

    int getMin() {
        if (size == 0) {
            throw new RuntimeException("The heap is empty");
        }
        return items[0];
    }

    void upHeap(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (items[parent] <= items[i]) return;
            swap(i, parent);
            i = parent;
        }
    }

    void downHeap(int i) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size
                    && items[child + 1] < items[child]) {
                child++;    // the right one is smaller
            }
            if (items[i] <= items[child]) return;
            swap(i, child);
            i = child;
        }
    }

    void swap(int i, int j) {
        int old = items[i];
        items[i] = items[j];
        items[j] = old;
    }

    void grow() {
        int[] bigger = new int[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}`});
}

/* ---------- 11.6 Four ways to build a priority queue ---------- */
{
  const box = lab("lab-costs"), rows = el("div", {class: "waits work9"}), says = el("p", {class: "says", role: "status"}); let n = 1000, kind = "all";
  function show() {
    /* the plan: true = add, false = remove */
    const plan = [], half = Math.floor(n / 2); if (kind === "all") for (let i = 0; i < 2 * n; i++) plan.push(i < n); else { for (let i = 0; i < half; i++) plan.push(true); for (let i = half; i < n; i++) plan.push(true, false); for (let i = 0; i < half; i++) plan.push(false); }
    const S = {a: [0, 0], s: [0, 0], l: [0, 0], h: [0, 0]}, sorted = [], heap = [], find = v => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; S.s[0]++; if (sorted[m] > v) lo = m + 1; else hi = m; } return lo; };
    for (const add of plan) {
      if (add) { const v = Math.random(); S.a[0]++; const p = find(v); S.s[0] += sorted.length - p + 1; S.l[0] += sorted.length - p + 1; sorted.splice(p, 0, v); let i = heap.push(v) - 1; S.h[0]++; while (i && heap[up1(i)] > heap[i]) { swap(heap, i, up1(i)); i = up1(i); S.h[0]++; } }
      else { S.a[1] += sorted.length; S.s[1]++; S.l[1]++; sorted.pop(); const last = heap.pop(); S.h[1]++; if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1] < heap[c]) c++; S.h[1] += 2; if (heap[i] <= heap[c]) break; swap(heap, i, c); i = c; } } } }
    const list = [["Unsorted array", S.a], ["Sorted array", S.s], ["Sorted linked list", S.l], ["Heap", S.h]], top = Math.max(...list.map(x => x[1][0] + x[1][1]));
    rows.replaceChildren(...list.map(([t, [a, r]]) => el("div", {}, el("span", {class: "nm"}, t), el("div", {class: "track two5"}, el("div", {style: `width:${a / top * 100}%;background:var(--s1)`}), el("div", {style: `width:${r / top * 100}%;background:var(--s2)`})), el("b", {}, fmt(a + r))))); const slow = Math.min(...list.slice(0, 3).map(x => x[1][0] + x[1][1])), quick = S.h[0] + S.h[1];
    says.textContent = slow / quick > 1.5 ? `${fmt(n)} items are added and ${fmt(n)} are removed. The heap needs ${fmt(quick)} steps, and the best of the others about ${fmt(Math.round(slow / quick))} times as many.` : `With only ${fmt(n)} items, it doesn't matter much which one you take.`; }
  box.append(el("div", {class: "pair"}, slider({id: "costs-n", label: "Items:", min: 10, max: 5000, step: 10, value: n, show: fmt, oninput(v) { n = v; show(); }}), choice({id: "costs-k", label: "Order of the calls", options: [["all", "First add all, then remove all"], ["mixed", "Mixed"]], value: kind, onchange(v) { kind = v; show(); }})), el("h4", {}, "Steps (items looked at or moved)"), rows, el("p", {class: "small key5"}, el("i", {style: "background:var(--s1)"}), "for all calls of add", el("i", {style: "background:var(--s2)"}), "for all calls of removeLeast"), says); show();
}

/* ---------- 11.7 The emergency room ---------- */
{
  const box = lab("lab-triage"), host = el("div", {class: "rooms11"}), says = el("p", {class: "verdict", role: "status"}), RANKS = ["Immediate", "Delayed", "Minor"], NAMES = ["Ana", "Ben", "Chloe", "Dan", "Eva", "Finn", "Gina", "Hugo", "Iris", "Jon", "Kim", "Leo", "Mia", "Nils", "Olga", "Paul", "Rosa", "Sam", "Tara", "Uwe", "Vera", "Will", "Yara", "Zoe"]; let Q, seen, next;
  const tell = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; };
  const come = r => { const who = NAMES[next % NAMES.length]; next++; Q[r].push(who); show(); tell(`${who} arrives. Rank: ${RANKS[r].toLowerCase()}. ${Q[r].length > 1 ? `There ${Q[r].length === 2 ? "is one patient" : `are ${Q[r].length - 1} patients`} of the same rank in front.` : r && Q.slice(0, r).some(q => q.length) ? "Nobody of the same rank is waiting, but others are more urgent." : "This is the most urgent patient now."}`); };
  const treat = button("Treat the next patient", () => { const r = Q.findIndex(q => q.length), who = Q[r].shift(); seen.push(who); show(); tell(`${r ? `${join(RANKS.slice(0, r))}: nobody. ` : ""}${RANKS[r]}: ${who} is at the front, so ${who} is next.${Q.flat().length ? "" : " The waiting room is empty now."}`, "win"); }, {class: "main"});
  function show() { host.replaceChildren(...RANKS.map((t, r) => el("div", {class: "lane11 r" + r}, el("div", {}, el("code", {}, `queues[${r}]`), el("b", {}, t), button("Add", () => come(r), {"aria-label": `Add a patient: ${t.toLowerCase()}`})), lane("", Q[r], {empty: "nobody"}))), lane("Treated so far", seen, {empty: "nobody yet"})); treat.disabled = !Q.flat().length; }
  const start = () => { Q = [[], [], []]; seen = []; next = 0; [2, 1, 2, 1].forEach(come); show(); tell("Four patients are waiting. Who is next? Add an urgent case first and see what happens."); };
  box.append(host, says, el("div", {class: "bar"}, treat, button("Start over", start))); start();
}

/* ---------- 11.8 Heapify ---------- */
{
  const box = lab("lab-heapify"), host = el("div"), cells = el("div", {class: "green11"}), nums = el("div", {class: "stats"}), pic = tree(host, {binary: true, minHeight: 230}); let data = [42, 56, 18, 7, 30, 74], way = "top", P; const last = {};
  function frames(way) {
    const h = data.map(item), n = h.length, F = []; let moves = 0, looks = 0; const see = (text, o) => F.push({items: [...h], text, moves, looks, ...o}); see(way === "top" ? "The first element alone is a heap. Now add the others, one by one." : `The last node with a child is at index ${up1(n - 1)}. Everything after it is a leaf, and a leaf is a heap already.`, {done: way === "top" ? [0] : h.map((_, i) => i).slice(up1(n - 1) + 1)});
    if (way === "top") for (let k = 1; k < n; k++) { let i = k; const v = h[k].v, D = h.map((_, i) => i).slice(0, k + 1); for (;;) { if (!i) { see(`${v} has reached the root.`, {hot: [0], done: D}); break; } const p = up1(i); looks++; if (h[p].v >= v) { see(`${v} isn't larger than its parent, ${h[p].v}, so it stays.`, {hot: [i], path: [p], done: D}); break; } see(`${v} is larger than its parent, ${h[p].v}, so it rises.`, {hot: [i], path: [p], done: D.filter(x => x !== k)}); swap(h, i, p); moves++; i = p; } }
    else for (let k = up1(n - 1); k >= 0; k--) { let i = k; const v = h[k].v, D = h.map((_, i) => i).slice(k); for (;;) { const ks = kidsOf(i, n); if (!ks.length) { see(`${v} is a leaf now, so it can't sink any further.`, {hot: [i], done: D}); break; } const c = ks.length > 1 && h[ks[1]].v > h[ks[0]].v ? ks[1] : ks[0]; looks += ks.length; if (h[c].v <= v) { see(`${v} isn't smaller than ${ks.length > 1 ? `its children, ${h[ks[0]].v} and ${h[ks[1]].v}` : `its child, ${h[c].v}`}, so it stays.`, {hot: [i], path: ks, done: D}); break; } see(`${v} is smaller than ${h[c].v}${ks.length > 1 ? ", its larger child" : ""}, so it sinks.`, {hot: [i], path: [c], done: D.filter(x => x !== k)}); swap(h, i, c); moves++; i = c; } }
    see(`Now it is a max-heap. It took ${count(moves, "swap")}.`, {done: h.map((_, i) => i), win: true}); return F; }
  function go() { last.top = frames("top"); last.bottom = frames("bottom"); pic.reset(); const end = way => { const f = last[way]; return f[f.length - 1]; }; const f = last[way]; f[f.length - 1].text += ` From the ${way === "top" ? "bottom" : "top"}, it would be ${end(way === "top" ? "bottom" : "top").moves}.`; P.load(f); }
  box.append(el("div", {class: "pair sorthead"}, choice({id: "heapify-k", label: "Build the heap", options: [["top", "From the top"], ["bottom", "From the bottom"]], value: way, onchange(v) { way = v; go(); }}), el("div", {class: "bar tail"}, button("New numbers", () => { data = shuffled(12); go(); }), button("In ascending order", () => { data = shuffled(12).sort((a, b) => a - b); go(); }))), host, cells, nums);
  P = player(box, {id: "heapify11", speed: 1000, draw(f) { const D = f.done || [], ids = l => (l || []).map(i => f.items[i].id); pic.show(asTree(f.items), {hot: ids(f.hot), done: ids(D), marks: new Map(ids(f.path).map(i => [i, "path"]))}); cells.replaceChildren(drawArray(f.items.map(x => x.v), {hot: f.hot || [], done: D})); stats([[f.moves, "swaps"], [f.looks, "comparisons"]], nums); }}); go();
}

/* ---------- 11.9 Who has a long way to go? ---------- */
{
  const box = lab("lab-levels"), host = el("div", {class: "canvas"}), says = el("p", {class: "says", role: "status"});
  function show(h) {
    const n = 2 ** (h + 1) - 1, L = Array.from({length: h + 1}, (_, d) => ({d, m: 2 ** d, a: 2 ** d * d, b: 2 ** d * (h - d)})), A = L.reduce((t, x) => t + x.a, 0), B = L.reduce((t, x) => t + x.b, 0), top = Math.max(...L.map(x => Math.max(x.a, x.b)));
    const bar = (v, c) => el("div", {class: "way11"}, el("div", {class: "track"}, el("div", {style: `width:${v ? Math.max(1, v / top * 100) : 0}%;background:var(${c})`})), el("b", {}, fmt(v)));
    host.replaceChildren(el("div", {class: "ways11", role: "img", "aria-label": `Largest number of swaps: ${fmt(A)} from the top, ${fmt(B)} from the bottom`}, el("b", {}, "Level"), el("b", {}, "Nodes"), el("b", {}, "Rising from the top"), el("b", {}, "Sinking from the bottom"), ...L.flatMap(x => [el("span", {}, String(x.d)), el("span", {}, fmt(x.m)), bar(x.a, "--s1"), bar(x.b, "--s2")]), el("b", {}, "All"), el("b", {}, fmt(n)), el("b", {}, `${fmt(A)} swaps`), el("b", {}, `${fmt(B)} swaps`)));
    says.textContent = `${fmt(n)} nodes. In the worst case, rising takes ${fmt(A)} swaps, about ${fmt(+(A / n).toFixed(1))} per node. Sinking takes ${fmt(B)}, which is always less than one per node.`; }
  box.append(slider({id: "levels-h", label: "Height of the heap:", min: 2, max: 14, value: 4, show: String, oninput: show}), el("h4", {}, "Nodes on a level × levels they may have to go"), host, says); show(4);
}

/* ---------- 11.10 Heap sort ---------- */
{
  let pic;
  sortLab(lab("lab-heapsort"), {id: "heapsort", first: [42, 56, 18, 7, 30, 74], size: 9, prelude: SWAP, speed: 500, source: `static void sort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) {
        downHeap(a, i, n);         // phase 1
    }
    for (int last = n - 1; last > 0; last--) {
        swap(a, 0, last);          // phase 2
        downHeap(a, 0, last);
    }
}

static void downHeap(int[] a, int i, int size) {
    while (2 * i + 1 < size) {
        int child = 2 * i + 1;
        if (child + 1 < size && a[child + 1] > a[child]) {
            child++;               // the right one is larger
        }
        if (a[i] >= a[child]) return;
        swap(a, i, child);
        i = child;
    }
}`, pointers: v => v.child !== undefined ? {i: v.i, child: v.child} : v.i !== undefined ? {i: v.i} : v.last !== undefined ? {last: v.last} : {}, tally: [[[7, 19], "swaps"]],
    done: (v, snap) => { const n = v.a.length, k = sizeAt(snap); return Array.from({length: n - k}, (_, i) => k + i); },
    after(v, info) { const host = el("div"), snap = info.snap, k = sizeAt(snap); if (!pic || !info.at) pic = tree(host, {binary: true, minHeight: 230}); const items = named(v.a.slice(0, k)); pic.show(asTree(items), {hot: [v.i, v.child].filter(i => i !== undefined && i >= 0 && i < k && v.size !== undefined).map(i => items[i].id)}); return [el("h4", {}, phase(snap)), pic.box]; },
    say: {1: "Sort this array.", 3: v => v.i === undefined ? "Phase 1. Build a max-heap from the bottom, starting with the last node that has a child." : "Go on to the node before.", 4: v => `Let the element at index ${v.i} sink.`, 6: v => v.last === undefined ? "Now it is a max-heap. Phase 2 can begin." : `${v.a[0]} is the largest of the rest.`, 7: v => `The largest value, ${v.a[0]}, belongs to index ${v.last}. Swap it with ${v.a[v.last]}.`, 8: v => `The heap has only ${count(v.last, "element")} now. Let the new root sink.`, 13: v => 2 * v.i + 1 < v.size ? `${v.a[v.i]} has a child.` : `${v.a[v.i]} is a leaf, so it is in place.`, 14: "Start with the left child.", 15: v => v.child + 1 < v.size ? `Is the right child, ${v.a[v.child + 1]}, larger than the left one, ${v.a[v.child]}?` : "There is no right child.", 16: "Yes, so take the right one.", 18: v => v.a[v.i] >= v.a[v.child] ? `${v.a[v.i]} isn't smaller than ${v.a[v.child]}. It stays.` : `${v.a[v.i]} is smaller than ${v.a[v.child]}, so it has to sink.`, 19: v => `Swap ${v.a[v.i]} and ${v.a[v.child]}.`, 20: v => "Go on from the new place."},
    summary: () => "Sorted. Now try numbers that are sorted already. Heap sort doesn't get any faster, but it never gets much slower either."});
  /* how many elements belong to the heap at this moment */
  function sizeAt(snap) { const base = Object.fromEntries(snap.frames[0].vars.map(x => [x.name, x.value])), n = snap.frames[0].vars.find(x => x.name === "a").value.items.length; if (base.last === undefined) return n; return snap.frames.length > 1 || snap.line !== 7 ? base.last : base.last + 1; }
  function phase(snap) { return snap.frames[0].vars.some(x => x.name === "last") ? "The heap, getting smaller" : "The array as a tree"; }
}

/* ---------- 11.11 Merge sort, quick sort, heap sort ---------- */
{
  const COUNT = {
    "Merge sort": a => { let c = 0; const go = l => { if (l.length < 2) return l; const m = l.length >> 1, x = go(l.slice(0, m)), y = go(l.slice(m)), o = []; let i = 0, j = 0; while (i < x.length && j < y.length) { c++; o.push(x[i] <= y[j] ? x[i++] : y[j++]); } return o.concat(x.slice(i), y.slice(j)); }; go(a); return [c, a.length]; },
    "Quick sort": a => { let c = 0, deep = 0; const st = [[0, a.length - 1, 1]]; while (st.length) { let [lo, hi, d] = st.pop(); if (lo >= hi) continue; deep = Math.max(deep, d); const p = a[lo]; let k = lo; for (let i = lo + 1; i <= hi; i++) { c++; if (a[i] < p) { k++; [a[k], a[i]] = [a[i], a[k]]; } } [a[lo], a[k]] = [a[k], a[lo]]; st.push([lo, k - 1, d + 1], [k + 1, hi, d + 1]); } return [c, deep]; },
    "Heap sort": a => { let c = 0; const sink = (i, n) => { for (;;) { let k = 2 * i + 1; if (k >= n) return; if (k + 1 < n) { c++; if (a[k + 1] > a[k]) k++; } c++; if (a[i] >= a[k]) return; [a[i], a[k]] = [a[k], a[i]]; i = k; } }; const n = a.length; for (let i = (n >> 1) - 1; i >= 0; i--) sink(i, n); for (let e = n - 1; e > 0; e--) { [a[0], a[e]] = [a[e], a[0]]; sink(0, e); } return [c, 0]; }};
  const box = lab("lab-race"), one = el("div", {class: "waits work9"}), two = el("div", {class: "waits work9"}), says = el("p", {class: "says", role: "status"}); let n = 1000, kind = "random";
  function show() {
    const data = KINDS[kind](n), got = Object.keys(COUNT).map(k => [k, ...COUNT[k]([...data])]), draw = (host, i, unit) => { const top = Math.max(1, ...got.map(g => g[i])); host.replaceChildren(...got.map(g => el("div", {}, el("span", {class: "nm"}, g[0]), el("div", {class: "track"}, el("div", {class: g[i] === Math.min(...got.map(x => x[i])) ? "good" : null, style: `width:${g[i] ? Math.max(.5, g[i] / top * 100) : 0}%`})), el("b", {}, g[i] ? fmt(g[i]) : unit)))); }; draw(one, 1, "0"); draw(two, 2, "none"); const r = got[2][1] / got[0][1], bad = got[1][1] / got[2][1];
    says.textContent = {random: `Heap sort needs ${fmt(+r.toPrecision(2))} times as many comparisons as merge sort, but no extra memory.`, nearly: "Nearly sorted data is hard for this quick sort, because its pivot is always the first element. Heap sort doesn't care.", sorted: `This quick sort takes the first element as its pivot, so sorted data is its worst case. It needs ${fmt(+bad.toPrecision(2))} times as many comparisons as heap sort, and ${fmt(got[1][2])} open calls.`, reversed: "Reversed data is another worst case for this quick sort. For heap sort it is just another array."}[kind]; }
  box.append(el("div", {class: "pair"}, choice({id: "race-k", label: "The array is", options: [["random", "Random"], ["nearly", "Nearly sorted"], ["sorted", "Sorted"], ["reversed", "Reversed"]], value: kind, onchange(v) { kind = v; show(); }}), slider({id: "race-n", label: "Elements:", min: 10, max: 3000, step: 10, value: n, show: fmt, oninput(v) { n = v; show(); }})), el("h4", {}, "Comparisons"), one, el("h4", {}, "Extra memory: elements in a second array, or open recursive calls"), two, says); show();
}

/* ---------- 11.12 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, name = a => a.join(", ") || "an empty array", SHOW = SWAP + "\nstatic String show(int[] a) { String s = \"\"; for (int i = 0; i < a.length; i++) s = s + (i > 0 ? \" \" : \"\") + a[i]; return s; }";
  const HEAP = SHOW + `\nclass MinHeap { int[] items = new int[100]; int size = 0; int size() { return size; } int getMin() { return items[0]; }
void add(int v) { int i = size++; while (i > 0 && items[(i - 1) / 2] > v) { items[i] = items[(i - 1) / 2]; i = (i - 1) / 2; } items[i] = v; }
int removeMin() { if (size == 0) throw new RuntimeException("The heap is empty"); int min = items[0]; int v = items[--size]; int i = 0; while (2 * i + 1 < size) { int c = 2 * i + 1; if (c + 1 < size && items[c + 1] < items[c]) c++; if (v <= items[c]) break; items[i] = items[c]; i = c; } items[i] = v; return min; } }`;
  const up = (a, i) => { const h = a.map(item); rise(h, i); return h.map(x => x.v).join(" "); }, down = (a, n) => { a = [...a]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && a[c + 1] < a[c]) c++; if (a[i] <= a[c]) break; swap(a, i, c); i = c; } return a.join(" "); };
  practice(lab("lab-write"), {id: "ch11", prelude: SHOW, tasks: [
    {key: "is", name: "Is it a heap?", ask: "Return true if the array is a min-heap, with the root at index 0.", stub: "static boolean isHeap(int[] a) {\n\n    return true;\n}", answer: "static boolean isHeap(int[] a) {\n    for (int i = 1; i < a.length; i++) {\n        if (a[i] < a[(i - 1) / 2]) return false;\n    }\n    return true;\n}", note: "It is easier to look from each node up to its parent than down to the children, because every node except the root has exactly one parent.", tests: [[1, 4, 2, 9, 8, 7], [3, 5, 4, 8, 2], [5], [], [2, 2, 2], [1, 5, 9, 6, 7, 10, 8]].map(a => ({show: name(a), code: `return "" + isHeap(${arr(a)});`, want: String(broken(a) < 0)}))},
    {key: "up", name: "Up-heap", ask: "The array is a min-heap, except that the element at index i may be too small for its place. Let it rise. swap(a, i, j) is ready to use.", stub: "static void upHeap(int[] a, int i) {\n\n}", answer: "static void upHeap(int[] a, int i) {\n    while (i > 0 && a[i] < a[(i - 1) / 2]) {\n        swap(a, i, (i - 1) / 2);\n        i = (i - 1) / 2;\n    }\n}", note: "The test i > 0 has to come first. Otherwise the root would be compared with itself.", tests: [[[5, 25, 32, 56, 26, 51, 13], 6], [[4, 9, 7, 1], 3], [[2, 6, 3, 8], 3], [[7], 0], [[10, 20, 30, 40, 5, 60], 4]].map(([a, i]) => ({show: `${name(a)}, from index ${i}`, code: `int[] a = ${arr(a)}; upHeap(a, ${i}); return show(a);`, want: up(a, i)}))},
    {key: "down", name: "Down-heap", ask: "The first size elements are a min-heap, except that the root may be too large. Let it sink. Don't touch the elements after the heap.", stub: "static void downHeap(int[] a, int size) {\n    int i = 0;\n\n}", answer: "static void downHeap(int[] a, int size) {\n    int i = 0;\n    while (2 * i + 1 < size) {\n        int child = 2 * i + 1;\n        if (child + 1 < size && a[child + 1] < a[child]) child++;\n        if (a[i] <= a[child]) return;\n        swap(a, i, child);\n        i = child;\n    }\n}", note: "Three things are easy to miss: the smaller child, the missing right child, and the end of the heap.", tests: [[[62, 25, 32, 56, 26, 51, 50], 7], [[9, 4], 2], [[8, 3, 5, 1, 2], 3], [[1, 2, 3], 3], [[7, 5, 6, 9], 4], [[5], 1]].map(([a, n]) => ({show: `${name(a)}, size ${n}`, code: `int[] a = ${arr(a)}; downHeap(a, ${n}); return show(a);`, want: down(a, n)}))},
    {key: "kth", name: "The k largest", ask: "Return the k-th largest element of the array. (k = 1 is the largest.) Use a MinHeap that never holds more than k values. It has the methods add, removeMin, getMin and size.", prelude: HEAP, stub: "static int kthLargest(int[] a, int k) {\n    MinHeap heap = new MinHeap();\n\n    return -1;\n}", answer: "static int kthLargest(int[] a, int k) {\n    MinHeap heap = new MinHeap();\n    for (int value : a) {\n        heap.add(value);\n        if (heap.size() > k) heap.removeMin();\n    }\n    return heap.getMin();\n}", note: "The heap always holds the k largest values so far, and the smallest of them is at the root. This takes O(n log k) and works even if the values arrive one by one.", tests: [[[7, 2, 9, 4, 5], 1], [[7, 2, 9, 4, 5], 3], [[3, 1, 2], 3], [[8], 1], [[6, 6, 1, 6, 9], 2]].map(([a, k]) => ({show: `k = ${k} in ${name(a)}`, code: `return "" + kthLargest(${arr(a)}, ${k});`, want: String([...a].sort((x, y) => y - x)[k - 1])}))},
  ]});
}

Book.start();
})();

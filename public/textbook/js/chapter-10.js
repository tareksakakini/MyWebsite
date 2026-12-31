/* Chapter 10: Balanced Trees. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, lane, shuffled, player, workshop, practice, tree, treesIn, treeView, node, height, each} = Book;
const all = r => { const o = []; each(r, n => o.push(n)); return o; }, inorder = n => n ? [...inorder(n.kids[0]), n, ...inorder(n.kids[1])] : [], size = r => all(r).length;
let serial = 5e6; const uid = () => ++serial;
const copy = n => n && {...n, keys: n.keys && [...n.keys], kids: n.kids.map(copy)};
/* a number field with an Add button; add(v) gets a valid number */
function adder(id, add, more, {first = 25, next} = {}) {
  const input = el("input", {type: "text", id, inputmode: "numeric", autocomplete: "off", value: String(first), onkeydown(e) { if (e.key === "Enter") go(); }}), go = () => { const v = input.value.trim(); if (!/^\d{1,3}$/.test(v)) { input.focus(); return; } add(+v); if (next) input.value = String(next()); };
  return el("div", {class: "bar"}, el("label", {for: id}, "Value"), el("span", {class: "tiny10"}, input), button("Add", go, {class: "main"}), ...more);
}

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), dot = (x, y, pop) => svg("circle", {cx: x, cy: y, r: 20, style: `fill:${pop ? "var(--pop)" : "var(--band)"};stroke:${pop ? "var(--pop)" : "#7d8be8"};stroke-width:3`});
  const C = [[40, 40], [80, 92], [120, 144], [160, 196], [200, 248]], P = [[395, 84], [335, 158], [455, 158], [300, 232], [370, 232]];
  C.slice(1).forEach((p, i) => g.append(svg("path", {d: `M${C[i]}L${p}`, pathLength: 1, class: "base"}))); [[0, 1], [0, 2], [1, 3], [1, 4]].forEach(([a, b]) => g.append(svg("path", {d: `M${P[a]}L${P[b]}`, pathLength: 1})));
  C.forEach(p => g.append(dot(...p))); P.forEach(p => g.append(dot(...p, true))); g.append(svg("path", {d: "M222 110C250 84 268 84 292 100M280 88L294 101L276 108", pathLength: 1}));
  $("opener").append(g);
}

/* ---------- 2-3 trees: {id, keys, kids} ---------- */
const leaf23 = v => ({id: uid(), keys: [v], kids: []});
/* adds v to the 2-3 tree and reports each step to see(root, text, {hot, newKey, win}); returns the root */
function add23(root, v, see = () => {}) {
  if (!root) { root = leaf23(v); see(root, `The tree was empty. ${v} is the root.`, {win: true}); return root; }
  const path = []; let n = root;
  for (;;) {
    path.push(n); if (n.keys.includes(v)) { see(root, `${v} is in the tree already.`, {hot: [n.id]}); return root; }
    if (!n.kids.length) break; let i = 0; while (i < n.keys.length && v > n.keys[i]) i++;
    see(root, `${v} is ${i === 0 ? `smaller than ${n.keys[0]}, so go left` : i === n.keys.length ? `larger than ${n.keys[i - 1]}, so go right` : `between ${n.keys[0]} and ${n.keys[1]}, so go to the middle`}.`, {hot: [n.id]}); n = n.kids[i]; }
  n.keys.push(v); n.keys.sort((a, b) => a - b); n.newKey = v; see(root, `This is a leaf, so ${v} joins it. ${n.keys.length < 3 ? "It is a 3-node now, and there is nothing else to do." : "Now it has three values, and that is too many."}`, {hot: [n.id], win: n.keys.length < 3}); delete n.newKey;
  while (n.keys.length === 3) {
    path.pop(); const up = path[path.length - 1], mid = n.keys[1], right = {id: uid(), keys: [n.keys[2]], kids: n.kids.slice(2)}; n.keys = [n.keys[0]]; n.kids = n.kids.slice(0, 2);
    if (!up) { root = {id: uid(), keys: [mid], kids: [n, right], newKey: mid}; see(root, `Split the root. ${mid} becomes the new root, and the whole tree is one level taller.`, {hot: [root.id], win: true}); delete root.newKey; break; }
    const i = up.kids.indexOf(n); up.keys.splice(i, 0, mid); up.kids.splice(i + 1, 0, right); up.newKey = mid; see(root, `Split it. ${mid} moves up into the parent, between ${n.keys[0]} and ${right.keys[0]}. ${up.keys.length < 3 ? "The parent had a free place, so everything is fine." : "Now the parent has three values, so it must be split as well."}`, {hot: [up.id], win: up.keys.length < 3}); delete up.newKey; n = up; }
  return root;
}
const grow23 = l => l.reduce((r, v) => add23(r, v), null), height23 = n => n ? n.kids.length ? 1 + height23(n.kids[0]) : 0 : -1, keys23 = n => n ? n.kids.length ? n.kids.flatMap((k, i) => [...keys23(k), ...(i < n.keys.length ? [n.keys[i]] : [])]) : n.keys : [];

/* ---------- 10.1 Search a 2-3 tree ---------- */
{
  const box = lab("lab-search"), root = grow23([15, 30, 2, 21, 42, 12, 6, 10, 25, 36, 50, 60, 8]), host = el("div"), pic = tree(host, {}); let target = 8;
  const input = el("input", {type: "text", id: "search-t", inputmode: "numeric", autocomplete: "off", value: "8", oninput() { const v = input.value.trim(); if (/^\d{1,3}$/.test(v)) { target = +v; run(); } }});
  box.append(el("div", {class: "pair"}, el("div", {class: "field short"}, el("label", {for: "search-t"}, "Look for"), input), el("div", {}, el("h4", {}, "Or try one of these"), el("div", {class: "cards"}, [8, 25, 42, 13].map(v => button(String(v), () => { input.value = v; target = v; run(); }))))), host);
  const P = player(box, {id: "search10", draw: f => pic.show(root, {hot: f.hot ? [f.hot] : [], marks: new Map(f.path.map(id => [id, "path"])), done: f.done ? [f.done] : []})});
  function run() {
    const frames = [], path = []; let n = root, looks = 0;
    while (n) { looks++; const at = n.keys.includes(target); let i = 0; while (i < n.keys.length && target > n.keys[i]) i++;
      if (at) { frames.push({path: [...path], done: n.id, win: true, text: `Here it is. ${count(looks, "node")} looked at.`}); break; }
      frames.push({path: [...path], hot: n.id, text: n.keys.length === 1 ? `A 2-node: ${target} is ${i ? "larger" : "smaller"} than ${n.keys[0]}, so go ${i ? "right" : "left"}.` : `A 3-node: ${target} is ${i === 0 ? `smaller than ${n.keys[0]}, so go left` : i === 2 ? `larger than ${n.keys[1]}, so go right` : `between ${n.keys[0]} and ${n.keys[1]}, so go to the middle`}.`});
      path.push(n.id); if (!n.kids.length) { frames[frames.length - 1].text = `This is a leaf, and ${target} isn't in it. So it isn't in the tree.`; break; } n = n.kids[i]; }
    P.load(frames); }
  run();
}

/* ---------- 10.2 Add values to a 2-3 tree ---------- */
{
  const box = lab("lab-add"), host = el("div"), nums = el("div", {class: "stats"}), pic = tree(host, {minHeight: 240}), START = [15, 30, 21, 42, 6, 10, 2, 12]; let root;
  const P = {}, fresh = () => { let v; do v = rand(1, 99); while (keys23(root).includes(v)); return v; };
  const add = v => { if (keys23(root).length > 24) return P.p.load([{root, hot: [], text: "The page has no room for more values. Start over to get an empty tree."}]); const frames = []; root = add23(root, v, (r, text, o) => frames.push({root: copy(r), text, ...o})); P.p.load(frames, "play"); };
  const row = adder("add10-v", add, [button("Random value", () => add(fresh())), button("Start over empty", () => { root = null; P.p.load([{root: null, text: "Add a value."}]); })], {first: 25, next: () => fresh()});
  box.append(row, host, nums); P.p = player(box, {id: "add10", draw(f) { pic.show(f.root, {hot: f.hot || []}); stats([[keys23(f.root).length, "values"], [f.root ? height23(f.root) : "–", "height"]], nums); }});
  root = grow23(START); P.p.load([{root: copy(root), text: "Add 25, for example, and go through the steps. Then add more values and see how the tree grows."}]);
}

/* ---------- plain, AVL and left-leaning red-black trees on {id, text, kids, h, red} ---------- */
const h = n => n ? n.h : -1, fix = n => { n.h = 1 + Math.max(h(n.kids[0]), h(n.kids[1])); return n; };
let turns = 0;
/* lifts the child on side s above n and returns it */
const lift = (n, s) => { const c = n.kids[s]; n.kids[s] = c.kids[1 - s]; c.kids[1 - s] = n; fix(n); fix(c); turns++; return c; };
const fresh = v => ({id: uid(), text: v, kids: [null, null], h: 0, red: true});
const plainAdd = (n, v) => { if (!n) return fresh(v); if (v !== n.text) { const s = v < n.text ? 0 : 1; n.kids[s] = plainAdd(n.kids[s], v); } return fix(n); };
const avlFix = n => { fix(n); for (const s of [0, 1]) if (h(n.kids[s]) > h(n.kids[1 - s]) + 1) { const c = n.kids[s]; if (h(c.kids[1 - s]) > h(c.kids[s])) n.kids[s] = lift(c, 1 - s); return lift(n, s); } return n; };
const avlAdd = (n, v) => { if (!n) return fresh(v); if (v !== n.text) { const s = v < n.text ? 0 : 1; n.kids[s] = avlAdd(n.kids[s], v); } return avlFix(n); };
const isRed = n => !!n && n.red;
const turnRed = (n, s) => { const c = lift(n, s); c.red = n.red; n.red = true; return c; }, flip = n => { n.red = true; n.kids.forEach(k => { k.red = false; }); };
const redFix = n => { if (isRed(n.kids[1]) && !isRed(n.kids[0])) n = turnRed(n, 1); if (isRed(n.kids[0]) && isRed(n.kids[0].kids[0])) n = turnRed(n, 0); if (isRed(n.kids[0]) && isRed(n.kids[1])) flip(n); return fix(n); };
const redIn = (n, v) => { if (!n) return fresh(v); if (v !== n.text) { const s = v < n.text ? 0 : 1; n.kids[s] = redIn(n.kids[s], v); } return redFix(n); }, redAdd = (r, v) => { r = redIn(r, v); r.red = false; return r; };

/* ---------- 10.3 The worst case isn't one any more ---------- */
{
  const box = lab("lab-versus"), a = el("div"), b = el("div"), says = el("p", {class: "verdict", role: "status"}), pa = tree(a, {binary: true, minHeight: 330, unit: 24, level: 38, tight: true}), pb = tree(b, {minHeight: 330}); let bst, two, list, kind = "sorted", plan;
  const start = () => { bst = two = null; list = []; const p = Array.from({length: 15}, (_, i) => i + 1); plan = kind === "sorted" ? p : p.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(q => q[1]); show(); };
  const step = () => { const v = plan[list.length]; list.push(v); bst = plainAdd(bst, v); two = add23(two, v); show(v); };
  function show(v) {
    const mark = n => n && {...n, newKey: v, kids: n.kids.map(mark)}; pa.show(bst, {hot: bst && v ? all(bst).filter(n => n.text === v).map(n => n.id) : []}); pb.show(two && mark(two));
    says.className = "verdict"; says.textContent = !v ? "Both trees are empty. Add the numbers one by one." : `${v} was added. Heights: ${h(bst)} for the plain search tree, ${height23(two)} for the 2-3 tree.${kind === "sorted" && list.length > 4 ? " The plain tree is only a list, and the 2-3 tree is balanced." : ""}`; add.disabled = rest.disabled = list.length === 15; }
  const add = button("Add the next number", step, {class: "main"}), rest = button("Add all 15", () => { while (list.length < 15) step(); });
  box.append(choice({id: "versus-k", label: "The numbers 1 to 15 arrive", options: [["sorted", "In sorted order"], ["random", "In random order"]], value: kind, onchange(v) { kind = v; start(); }}), el("div", {class: "pair"}, el("div", {}, el("h4", {}, "Plain search tree"), a), el("div", {}, el("h4", {}, "2-3 tree"), b)), says, el("div", {class: "bar"}, add, rest, button("Start over", start))); start(); for (let i = 0; i < 5; i++) step();
}

/* ---------- 10.4 Turn a chain into a tree ---------- */
{
  const box = lab("lab-rotate"), host = el("div"), out = el("div"), says = el("p", {class: "verdict", role: "status"}), pic = tree(host, {binary: true, unit: 56, minHeight: 440, onpick: n => up(n)}); let root, moves;
  const parent = n => all(root).find(p => p.kids.includes(n));
  function up(n) {
    const p = parent(n); if (!p) { says.className = "verdict"; says.textContent = `${n.text} is the root already, so it can't go any higher.`; return; }
    const s = p.kids.indexOf(n), mid = n.kids[1 - s], g = parent(p), top = lift(p, s); if (g) g.kids[g.kids.indexOf(p)] = top; else root = top; moves++; const best = height(root) === 2;
    says.className = "verdict" + (best ? " win" : ""); says.textContent = `${s ? "Left" : "Right"} rotation: ${n.text} is above ${p.text} now.${mid ? ` The subtree of ${mid.text} has moved from ${n.text} to ${p.text}, because its values are between them.` : ""} ${best ? `The height is 2, the smallest possible, after ${count(moves, "rotation")}.${moves > 4 ? " It can be done with 4." : ""}` : `The height is ${height(root)}.`}`; show([n.id, p.id]); }
  const show = (hot = []) => { pic.show(root, {hot}); out.replaceChildren(lane("Inorder", inorder(root).map(n => n.text))); };
  const start = side => () => { root = null; const l = [1, 2, 3, 4, 5, 6, 7]; if (side) l.reverse(); l.forEach(v => { root = plainAdd(root, v); }); moves = 0; says.className = "verdict"; says.textContent = "Click any node to lift it above its parent. Can you get this tree down to height 2?"; pic.reset(); show(); };
  box.append(host, out, says, el("div", {class: "bar"}, button("Start over", start(0)), button("Mirrored chain", start(1)))); start(0)();
}

/* ---------- 10.5 Find the node that is out of balance ---------- */
const withHeights = (root, bad) => { const go = n => n && {...n, note: String(h(n)), noteCls: n.id === bad ? "bad" : "", kids: n.kids.map(go)}; return go(root); };
/* the lowest node that breaks the AVL rule on the way to v */
const lowest = (root, v) => { let bad = null; for (let n = root; n; n = v < n.text ? n.kids[0] : v > n.text ? n.kids[1] : null) if (Math.abs(h(n.kids[0]) - h(n.kids[1])) > 1) bad = n; return bad; };
{
  const box = lab("lab-unbalanced"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), pic = tree(host, {binary: true, unit: 36, tight: true, minHeight: 340, onpick: n => pick(n)}); let root, bad, v, over;
  function pick(n) {
    if (over) return; const l = h(n.kids[0]), r = h(n.kids[1]);
    if (n.id === bad.id) { over = true; const s = l > r ? 0 : 1, c = bad.kids[s], two = h(c.kids[1 - s]) > h(c.kids[s]), W = ["left", "right"]; says.className = "verdict win"; says.textContent = `Yes. ${n.text} has a left side of height ${l} and a right side of height ${r}. It is the ${W[s]}-${W[two ? 1 - s : s]} case, so ${two ? "it takes two rotations" : "one rotation is enough"}.`; show(n.id); }
    else { says.className = "verdict bad"; says.textContent = Math.abs(l - r) > 1 ? `${n.text} is out of balance as well, but there is a lower one. Start with the lowest.` : `${n.text} is fine: height ${l} on the left and ${r} on the right.`; } }
  const show = red => pic.show(withHeights(root, red), {done: all(root).filter(n => n.text === v).map(n => n.id), hot: red ? [red] : []});
  function fresh() { for (;;) { const l = shuffled(rand(8, 11)); root = l.reduce(avlAdd, null); let k = 0; for (; k < 60; k++) { v = rand(1, 99); if (l.includes(v)) continue; const t = plainAdd(copy(root), v); bad = lowest(t, v); if (bad && h(t) < 5) { root = t; break; } } if (k < 60) break; } over = false; says.className = "verdict"; says.textContent = `${v}, in green, has just been added. The small numbers are the heights. Click the lowest node that breaks the rule.`; pic.reset(); show(); }
  box.append(host, says, el("div", {class: "bar"}, button("Another tree", fresh))); fresh();
}

/* ---------- 10.6 Add to an AVL tree, step by step ---------- */
function avlFrames(root, v) {
  const F = [], see = (r, text, o = {}) => F.push({root: withHeights(copy(r), o.red), text, ...o}); if (!root) { root = fresh(v); see(root, `${v} is the root.`, {win: true}); return [root, F]; }
  if (all(root).some(n => n.text === v)) { see(root, `${v} is in the tree already.`); return [root, F]; }
  const path = []; for (let n = root; n; n = n.kids[v < n.text ? 0 : 1]) path.push(n); const dad = path[path.length - 1], leaf = fresh(v); dad.kids[v < dad.text ? 0 : 1] = leaf;
  see(root, `${v} goes ${v < dad.text ? "left" : "right"} of ${dad.text}, as in any search tree. The heights on the way back up are not up to date yet.`, {hot: [leaf.id], marks: path.map(n => n.id)});
  let repaired = false;
  for (let i = path.length - 1; i >= 0; i--) {
    const n = path[i], was = n.h; fix(n); const [l, r] = n.kids.map(h);
    if (Math.abs(l - r) < 2) { if (n.h === was) { see(root, `The height of ${n.text} hasn't changed. So nothing changes further up, and the job is done.`, {hot: [n.id], win: true}); return [root, F]; } see(root, `${n.text} has height ${n.h} now. Its sides have the heights ${l} and ${r}. That is fine${i ? "" : ", and this is the root. Done"}.`, {hot: [n.id], win: !i}); continue; }
    const s = l > r ? 0 : 1, W = ["left", "right"], c = n.kids[s], two = h(c.kids[1 - s]) > h(c.kids[s]), g = path[i - 1], hang = t => { if (g) g.kids[g.kids.indexOf(n)] = t; else root = t; }, up = path.slice(0, i).map(p => p.id);
    see(root, `${n.text} is out of balance: ${l} on the left, ${r} on the right. The new value went ${W[s]}, then ${W[two ? 1 - s : s]}, so it is the ${W[s]}-${W[two ? 1 - s : s]} case.`, {hot: [n.id], red: n.id, bad: true});
    if (two) { n.kids[s] = lift(c, 1 - s); see(root, `First rotate ${c.text} to the ${W[s]}. ${n.kids[s].text} is above it now, and both are on the ${W[s]} of ${n.text}.`, {hot: [c.id, n.kids[s].id], red: n.id}); }
    const top = lift(n, s); hang(top); repaired = true; for (const p of path.slice(0, i).reverse()) fix(p); see(root, `Rotate ${n.text} to the ${W[1 - s]}. ${top.text} is the root of this part now. Its height is ${top.h}, the same as before ${v} came. Done.`, {hot: [n.id, top.id], win: true}); return [root, F]; }
  return [root, F];
}
{
  const box = lab("lab-avladd"), host = el("div"), nums = el("div", {class: "stats"}), pic = tree(host, {binary: true, unit: 48, minHeight: 330}); let root, P;
  const free = () => { let v; const used = all(root).map(n => n.text); do v = rand(1, 99); while (used.includes(v)); return v; };
  const add = v => { if (size(root) > 19) return P.load([{root: withHeights(root), text: "The page has no room for more values. Start over to get an empty tree."}]); const [r, F] = avlFrames(root, v); root = r; P.load(F, "play"); };
  const row = adder("avladd-v", add, [button("Random value", () => add(free())), button("Start over empty", () => { root = null; P.load([{root: null, text: "Add a value."}]); })], {first: 9, next: () => free()});
  box.append(row, host, nums); P = player(box, {id: "avladd", draw(f) { pic.show(f.root, {hot: f.hot || [], marks: new Map((f.marks || []).map(id => [id, "path"]))}); stats([[size(f.root), "values"], [f.root ? height(f.root) : "–", "height"]], nums); }});
  root = [36, 30, 40, 16, 33, 38, 72, 10, 18].reduce(avlAdd, null); P.load([{root: withHeights(copy(root)), text: "The small numbers are the heights. Add 9 and follow the way back up."}]);
}

/* ---------- 10.7 The AVL tree as a class ---------- */
const viewOf = more => m => treeView(m, {empty: "The tree is empty", unit: 40, room: 1, minHeight: 230, more});
const rootOf = snap => { const t = treesIn(snap, {lost: false}), r = t.pills.find(p => p.name === "root"); return r && t.nodes.get(r.id); };
const unordered = r => { const list = inorder(r), i = list.findIndex((n, k) => k && list[k - 1].text >= n.text); return i > 0 ? `But ${list[i - 1].text} and ${list[i].text} are out of order.` : ""; };
workshop(lab("lab-avl"), {id: "avl10", cls: "AvlTree", prelude: "class Node { int value; int height; Node left; Node right; Node(int v) { value = v; } }", values: [60, 70, 25, 5, 65, 80, 35, 45], hide: ["balance", "rotateLeft", "rotateRight", "update", "height"], view: viewOf(f => ({note: f.height})),
  describe: snap => { const r = rootOf(snap); return r ? `${count(size(r), "node")}, height ${height(r)}.` : "The tree is empty."; }, health: snap => { const r = rootOf(snap); if (!r) return ""; const bad = all(r).find(n => Math.abs(height(n.kids[0]) - height(n.kids[1])) > 1); return unordered(r) || (bad ? `But ${bad.text} is out of balance.` : ""); },
  start: [10, 20, 30, 40, 50].map(v => ({name: "add", returns: "void", text: `add(${v})`})), source: `class AvlTree {
    Node root;

    void add(int value) {
        root = add(root, value);
    }

    Node add(Node node, int value) {
        if (node == null) return new Node(value);
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return balance(node);
    }

    Node balance(Node x) {
        update(x);
        if (height(x.left) > height(x.right) + 1) {
            Node y = x.left;
            if (height(y.right) > height(y.left)) {
                x.left = rotateLeft(y);
            }
            return rotateRight(x);
        }
        if (height(x.right) > height(x.left) + 1) {
            Node y = x.right;
            if (height(y.left) > height(y.right)) {
                x.right = rotateRight(y);
            }
            return rotateLeft(x);
        }
        return x;
    }

    Node rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        y.right = x;
        update(x);
        update(y);
        return y;
    }

    Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        update(x);
        update(y);
        return y;
    }

    int height(Node node) {
        if (node == null) return -1;
        return node.height;
    }

    void update(Node node) {
        node.height = 1 + Math.max(height(node.left),
                                   height(node.right));
    }
}`});

/* ---------- 10.8 One tree, two pictures ---------- */
const colors = r => { const go = n => n && {...n, cls: n.red ? "red" : "black", edge: n.red ? "together" : "", kids: n.kids.map(go)}; return go(r); };
/* which 2-3 node holds a value */
const holder = (r, v) => { let n = r; while (n && !n.keys.includes(v)) { let i = 0; while (i < n.keys.length && v > n.keys[i]) i++; n = n.kids[i]; } return n; };
{
  const box = lab("lab-same"), a = el("div"), b = el("div"), says = el("p", {class: "verdict", role: "status"}); let two, red, keys = null;
  const pa = tree(a, {minHeight: 250, onpick: n => { keys = n.keys; show(); }}), pb = tree(b, {binary: true, minHeight: 250, unit: 38, onpick: n => { keys = holder(two, n.text).keys; show(); }});
  function show() { pa.show(two, {hot: keys ? [holder(two, keys[0]).id] : []}); pb.show(colors(red), {hot: keys ? all(red).filter(n => keys.includes(n.text)).map(n => n.id) : []}); if (keys) says.textContent = keys.length === 1 ? `${keys[0]} is a 2-node, so it is a single black node.` : `${keys[0]} and ${keys[1]} share a 3-node. In the red-black tree, ${keys[0]} is the red child of ${keys[1]}.`; }
  const set = l => { two = grow23(l); red = l.reduce(redAdd, null); keys = null; says.textContent = "Click a node in one of the trees to find it in the other."; pa.reset(); pb.reset(); show(); };
  box.append(el("div", {class: "pair"}, el("div", {}, el("h4", {}, "As a 2-3 tree"), a), el("div", {}, el("h4", {}, "As a red-black tree"), b)), says, el("div", {class: "bar"}, button("Other values", () => set(shuffled(rand(9, 13)))))); set([15, 30, 2, 12, 42, 6, 10, 21, 25, 50]);
}

/* ---------- 10.9 Add values and watch both trees ---------- */
function redFrames(root, two, v) {
  const F = []; let t = two; const see = (text, o = {}) => F.push({root: colors(copy(root)), two: o.after ? copy(o.after) : F.length ? F[F.length - 1].two : copy(two), text, ...o});
  if (root && all(root).some(n => n.text === v)) { see(`${v} is in the tree already.`); return [root, two, F]; } t = add23(copy(two), v);
  if (!root) { root = fresh(v); root.red = false; see(`${v} is the root, so it is black.`, {after: t, win: true}); return [root, t, F]; }
  const path = []; for (let n = root; n; n = n.kids[v < n.text ? 0 : 1]) path.push(n); const dad = path[path.length - 1], leaf = fresh(v); dad.kids[v < dad.text ? 0 : 1] = leaf; see(`${v} is a new red node. It belongs together with ${dad.text}.`, {hot: [leaf.id]});
  for (let i = path.length - 1; i >= 0; i--) {
    let n = path[i]; const hang = q => { const g = path[i - 1]; if (g) g.kids[g.kids.indexOf(n)] = q; else root = q; n = q; };
    if (isRed(n.kids[1]) && !isRed(n.kids[0])) { const r = n.kids[1], old = n; hang(turnRed(n, 1)); see(`${r.text} was red and on the right. Rotate ${old.text} to the left, so that the red one is on the left.`, {hot: [old.id, r.id]}); }
    if (isRed(n.kids[0]) && isRed(n.kids[0].kids[0])) { const c = n.kids[0], old = n; hang(turnRed(n, 0)); see(`Two red ones in a row: ${c.kids[0].text} and ${c.text}. Rotate ${old.text} to the right, so that ${c.text} is on top.`, {hot: [old.id, c.id, c.kids[0].id]}); }
    if (isRed(n.kids[0]) && isRed(n.kids[1])) { flip(n); see(`${n.kids[0].text}, ${n.text} and ${n.kids[1].text} are a 4-node. Split it by flipping the colors. ${n.text} is red now, so it ${path[i - 1] ? `joins its parent, ${path[i - 1].text}` : "has moved up"}.`, {hot: [n.id, n.kids[0].id, n.kids[1].id]}); }
  }
  if (root.red) { root.red = false; see(`The root is painted black. The tree has become one level taller.`, {hot: [root.id]}); }
  all(root).slice().reverse().forEach(fix); see(F.length === 1 ? "Nothing has to be repaired." : "Done. Both trees match again.", {after: t, win: true}); return [root, t, F];
}
{
  const box = lab("lab-redblack"), a = el("div"), b = el("div"), pa = tree(a, {minHeight: 250}), pb = tree(b, {binary: true, minHeight: 290, unit: 38}); let two, red, P;
  const free = () => { let v; do v = rand(1, 99); while (keys23(two).includes(v)); return v; };
  const add = v => { if (keys23(two).length > 17) return P.load([{root: colors(red), two, text: "The page has no room for more values. Start over to get an empty tree."}]); const [r, t, F] = redFrames(red, two, v); red = r; two = t; P.load(F, "play"); };
  const SEQ = [74, 36, 10, 5, 20, 42, 90, 80, 85, 60]; const nextOf = () => SEQ.find(v => !keys23(two).includes(v)) || free();
  const row = adder("redblack-v", add, [button("Random value", () => add(free())), button("Start over empty", () => { two = red = null; row.querySelector("input").value = "74"; P.load([{root: null, two: null, text: "Add a value."}]); })], {first: 20, next: nextOf});
  box.append(row, el("div", {class: "pair"}, el("div", {}, el("h4", {}, "Red-black tree"), b), el("div", {}, el("h4", {}, "The same as a 2-3 tree"), a))); P = player(box, {id: "redblack", speed: 1600, draw(f) { pb.show(f.root, {hot: f.hot || []}); pa.show(f.two); }});
  two = red = null; for (const v of [74, 36, 10, 5]) { red = redAdd(red, v); two = add23(two, v); } P.load([{root: colors(copy(red)), two: copy(two), text: "74, 36, 10 and 5 are in the tree. Add 20 next, and watch a 4-node come and go."}]);
}

/* ---------- 10.10 The red-black tree as a class ---------- */
workshop(lab("lab-rbcode"), {id: "red10", cls: "RedBlackTree", prelude: "class Node { int value; boolean red = true; Node left; Node right; Node(int v) { value = v; } }", values: [42, 90, 80, 85, 60, 25, 15, 50], hide: ["isRed", "rotateLeft", "rotateRight", "flipColors"], view: viewOf(f => ({cls: f.red ? "red" : "black"})),
  describe: snap => { const r = rootOf(snap); return r ? `${count(size(r), "node")}, height ${height(r)}.` : "The tree is empty."; }, health: snap => { const r = rootOf(snap); if (!r) return ""; const red = n => n && n.fields.red, bh = n => { if (!n) return 0; const a = bh(n.kids[0]), b = bh(n.kids[1]); return a < 0 || a !== b ? -1 : a + (red(n) ? 0 : 1); }, two = all(r).find(n => red(n) && n.kids.some(red)); return unordered(r) || (red(r) ? "But the root is red." : two ? `But ${two.text} is red and has a red child.` : bh(r) < 0 ? "But the paths don't have the same number of black nodes." : ""); },
  start: [74, 36, 10, 5, 20].map(v => ({name: "add", returns: "void", text: `add(${v})`})), source: `class RedBlackTree {
    Node root;

    void add(int value) {
        root = add(root, value);
        root.red = false;
    }

    Node add(Node node, int value) {
        if (node == null) return new Node(value);    // red
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }

        if (isRed(node.right) && !isRed(node.left)) {
            node = rotateLeft(node);
        }
        if (isRed(node.left) && isRed(node.left.left)) {
            node = rotateRight(node);
        }
        if (isRed(node.left) && isRed(node.right)) {
            flipColors(node);
        }
        return node;
    }

    boolean isRed(Node node) {
        return node != null && node.red;
    }

    Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        y.red = x.red;
        x.red = true;
        return y;
    }

    Node rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        y.right = x;
        y.red = x.red;
        x.red = true;
        return y;
    }

    void flipColors(Node node) {
        node.red = true;
        node.left.red = false;
        node.right.red = false;
    }
}`});

/* ---------- 10.11 Heights and rotations ---------- */
{
  const box = lab("lab-race"), rows = el("div", {class: "waits work9"}), rot = el("div", {class: "waits work9"}), says = el("p", {class: "says", role: "status"}); let n = 1000, kind = "random";
  function show() {
    const keys = Array.from({length: n}, (_, i) => i); if (kind === "random") for (let i = n - 1; i > 0; i--) { const j = rand(0, i); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    let avl = null, red = null; turns = 0; for (const k of keys) avl = avlAdd(avl, k); const ta = turns; turns = 0; for (const k of keys) red = redAdd(red, k); const tr = turns; let plain = n - 1;
    if (kind === "random") { plain = 0; const L = new Int32Array(n).fill(-1), R = new Int32Array(n).fill(-1); keys.slice(1).forEach(v => { let x = keys[0], d = 1; for (;;) { const S = v < x ? L : R; if (S[x] < 0) { S[x] = v; break; } x = S[x]; d++; } plain = Math.max(plain, d); }); }
    const low = Math.floor(Math.log2(n) + 1e-9), ha = height(avl), hr = height(red), bar = (t, v, top, c) => el("div", {}, el("span", {class: "nm"}, t), el("div", {class: "track"}, el("div", {class: c || null, style: `width:${Math.max(.5, v / top * 100)}%`})), el("b", {}, fmt(v))), top = kind === "random" ? plain : Math.max(hr, ha) * 1.6;
    rows.replaceChildren(bar("Best possible", low, top, "good"), bar("AVL tree", ha, top), bar("Red-black tree", hr, top), kind === "random" ? bar("Plain search tree", plain, top) : el("div", {}, el("span", {class: "nm"}, "Plain search tree"), el("span", {class: "small"}, "much too long for this chart"), el("b", {}, fmt(plain)))); const most = Math.max(1, ta, tr); rot.replaceChildren(bar("AVL tree", ta, most), bar("Red-black tree", tr, most));
    says.textContent = `${fmt(n)} values, ${kind === "random" ? "in random order" : "in sorted order"}. ${kind === "random" ? "Even the plain tree isn't bad here, but the balanced ones are flatter." : "The balanced trees don't mind the order at all."} The left-leaning red-black tree rotates more often than needed, because it keeps every red node on the left. In exchange, its code is short.`; }
  box.append(el("div", {class: "pair"}, slider({id: "race-n", label: "Values:", min: 100, max: 10000, step: 100, value: n, show: fmt, oninput(v) { n = v; show(); }}), choice({id: "race-k", label: "They arrive", options: [["random", "In random order"], ["sorted", "In sorted order"]], value: kind, onchange(v) { kind = v; show(); }})), el("h4", {}, "Height"), rows, el("h4", {}, "Rotations in total"), rot, says); show();
}

/* ---------- 10.12 Write it yourself ---------- */
{
  const PRE = `class Node { int value; boolean red; Node left; Node right; Node(int v, Node l, Node r) { value = v; left = l; right = r; } }
static Node n(int v, Node l, Node r) { return new Node(v, l, r); }
static Node leaf(int v) { return new Node(v, null, null); }
static Node red(Node t) { t.red = true; return t; }
static String show(Node t) { if (t == null) return "-"; if (t.left == null && t.right == null) return "" + t.value; return t.value + "(" + show(t.left) + " " + show(t.right) + ")"; }`;
  const picture = (m, snap) => { if (!snap) return; const t = treesIn(snap, {more: f => ({cls: f.red ? "red" : ""})}); if (t.roots.length) tree(m, {binary: true}).show(t.roots, {}); }, T = (text, call, want, name) => ({show: name || text[1], code: `Node root = ${text[0]}; return ${call};`, want});
  const CHAIN = ["n(1, null, n(2, null, leaf(3)))", "1(- 2(- 3))"], FLAT = ["n(4, n(2, leaf(1), leaf(3)), leaf(6))", "4(2(1 3) 6)"], ONE = ["leaf(5)", "5"], NONE = ["null", "an empty tree"], DEEP = ["n(8, n(4, n(2, leaf(1), null), leaf(6)), n(12, null, leaf(14)))", "8(4(2(1 -) 6) 12(- 14))"], LOW = ["n(9, n(5, n(3, leaf(1), null), null), n(12, leaf(11), n(20, null, leaf(30))))", "9(5(3(1 -) -) 12(11 20(- 30)))"];
  practice(lab("lab-write"), {id: "ch10", prelude: PRE, picture, tasks: [
    {key: "rotate", name: "Rotate left", ask: "Rotate x to the left and return the new root of this subtree. The right child of x is not null.", stub: "static Node rotateLeft(Node x) {\n\n    return x;\n}", answer: "static Node rotateLeft(Node x) {\n    Node y = x.right;\n    x.right = y.left;\n    y.left = x;\n    return y;\n}", note: "The order of the lines matters. Save y first, then move its left subtree, then link x.", tests: [T(CHAIN, "show(rotateLeft(root))", "2(1 3)"), T(["n(2, leaf(1), n(6, leaf(4), leaf(8)))", "2(1 6(4 8))"], "show(rotateLeft(root))", "6(2(1 4) 8)"), T(["n(1, null, leaf(2))", "1(- 2)"], "show(rotateLeft(root))", "2(1 -)")]},
    {key: "balanced", name: "Is it balanced?", ask: "Return true if the heights of the two sides differ by at most 1 in every node. height(node) is ready to use, and gives -1 for null.", prelude: PRE + "\nstatic int height(Node t) { if (t == null) return -1; return 1 + Math.max(height(t.left), height(t.right)); }", stub: "static boolean isBalanced(Node node) {\n\n    return true;\n}", answer: "static boolean isBalanced(Node node) {\n    if (node == null) return true;\n    int left = height(node.left);\n    int right = height(node.right);\n    if (left > right + 1 || right > left + 1) return false;\n    return isBalanced(node.left) && isBalanced(node.right);\n}", note: "Don't forget the subtrees! The last test has a balanced root, but not everything below it is.", tests: [T(FLAT, `"" + isBalanced(root)`, "true"), T(CHAIN, `"" + isBalanced(root)`, "false"), T(NONE, `"" + isBalanced(root)`, "true"), T(DEEP, `"" + isBalanced(root)`, "true"), T(LOW, `"" + isBalanced(root)`, "false")]},
    {key: "build", name: "Build a flat tree", ask: "The array is sorted. Build a search tree of the smallest possible height from the elements from index low to index high, and return its root. n(value, left, right) creates a node.", stub: "static Node build(int[] a, int low, int high) {\n\n    return null;\n}", answer: "static Node build(int[] a, int low, int high) {\n    if (low > high) return null;\n    int mid = low + (high - low) / 2;\n    return n(a[mid], build(a, low, mid - 1), build(a, mid + 1, high));\n}", note: "This is binary search turned into a tree. It takes O(n).", prelude: PRE + `\nstatic int height(Node t) { if (t == null) return -1; return 1 + Math.max(height(t.left), height(t.right)); }\nstatic String order(Node t) { if (t == null) return ""; return order(t.left) + t.value + " " + order(t.right); }\nstatic String verdict(int[] a) { Node t = build(a, 0, a.length - 1); String s = ""; for (int i = 0; i < a.length; i++) s = s + a[i] + " "; if (!order(t).equals(s)) return "the inorder " + order(t); return "height " + height(t); }`, tests: [[1, 2, 3, 4, 5, 6, 7], [3, 8], [5], [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], []].map(a => ({show: a.join(", ") || "an empty array", code: `return verdict(new int[]{${a.join(", ")}});`, want: `height ${a.length ? Math.floor(Math.log2(a.length)) : -1}`}))},
    {key: "black", name: "Black height", ask: "Return the number of black nodes on the way from this node down to an empty place, including the node itself. Use the leftmost path. A node has the field red.", stub: "static int blackHeight(Node node) {\n\n    return 0;\n}", answer: "static int blackHeight(Node node) {\n    int count = 0;\n    while (node != null) {\n        if (!node.red) count++;\n        node = node.left;\n    }\n    return count;\n}", note: "In a correct red-black tree, any path gives the same number.", tests: [T(["n(20, red(n(10, leaf(5), leaf(15))), n(30, red(leaf(25)), null))", ""], `"" + blackHeight(root)`, "2", "20 with a red child 10, and so on"), T(["leaf(7)", ""], `"" + blackHeight(root)`, "1", "a single black node"), T(NONE, `"" + blackHeight(root)`, "0"), T(["n(8, red(leaf(3)), null)", ""], `"" + blackHeight(root)`, "1", "8 with a red child 3")]},
  ]});
}

Book.start();
})();

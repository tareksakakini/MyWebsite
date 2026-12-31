/* Chapter 9: Binary Search Trees. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, lane, vars, shuffled, programs, stepper, workshop, practice, tree, treesIn, treeView, node, height, each} = Book;
const all = r => { const o = []; each(r, n => o.push(n)); return o; }, inorder = n => n ? [...inorder(n.kids[0]), n, ...inorder(n.kids[1])] : [], size = r => all(r).length;
/* plain search trees {id, text, kids}: put adds a value and returns the root */
const put = (n, v) => { if (!n) return node(v); if (v < n.text) n.kids[0] = put(n.kids[0], v); else if (v > n.text) n.kids[1] = put(n.kids[1], v); return n; }, grow = list => list.reduce(put, null);
const pathTo = (r, v) => { const p = []; for (let n = r; n; n = v < n.text ? n.kids[0] : n.kids[1]) { p.push(n); if (n.text === v) break; } return p; };
const FIRST = [7, 3, 20, 1, 5, 12, 42, 4, 9, 15];
/* random values that make a tree of a pleasant height */
const pleasant = (n, h) => { let t; do t = grow(shuffled(n)); while (height(t) > h); return t; };
const NODE = "class Node { int value; Node left; Node right; Node(int v) { value = v; } }";
const javaTree = r => { let k = 0; const lines = [], make = n => { const v = `n${k++}`; lines.push(`Node ${v} = new Node(${n.text});`); ["left", "right"].forEach((s, i) => { if (n.kids[i]) lines.push(`${v}.${s} = ${make(n.kids[i])};`); }); return v; }, x = r ? make(r) : "null"; return `static Node build() { ${lines.join(" ")} return ${x}; }`; };

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 320"}), P = [[270, 40], [150, 120], [400, 120], [80, 205], [220, 205], [340, 205], [460, 205], [170, 288], [270, 288]], on = [0, 1, 4, 7];
  [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 7], [4, 8]].forEach(([a, b]) => g.append(svg("path", {d: `M${P[a]}L${P[b]}`, pathLength: 1, class: on.includes(a) && on.includes(b) ? "" : "base"})));
  P.forEach(([x, y], i) => g.append(svg("circle", {cx: x, cy: y, r: 22, style: `fill:${i === 7 ? "var(--pop)" : "var(--band)"};stroke:${on.includes(i) ? "var(--pop)" : "#7d8be8"};stroke-width:3`})));
  $("opener").append(g);
}

/* ---------- 9.1 Which leaf is in the wrong place? ---------- */
{
  const box = lab("lab-spot"), host = el("div"), says = el("p", {class: "verdict", role: "status"}); let root, bad, was, over;
  const pic = tree(host, {binary: true, unit: 50, onpick: n => { if (n.kids.some(Boolean) || over) return; pick(n); }, minHeight: 260});
  const okay = (n, lo = -1e9, hi = 1e9) => !n || n.text > lo && n.text < hi && okay(n.kids[0], lo, n.text) && okay(n.kids[1], n.text, hi);
  function pick(n) {
    if (n !== bad) { says.className = "verdict"; const p = pathTo(root, n.text); says.textContent = p[p.length - 1] === n ? `${n.text} is fine. A search for it ends up here: ${p.map(x => x.text).join(", ")}.` : "Look again."; return; }
    over = true; const p = pathTo(root, bad.text), last = p.find(x => !isAbove(x, bad)) || p[p.length - 1], marks = new Map(p.map(x => [x.id, "path"])); pic.show(root, {hot: [bad.id], marks}); says.className = "verdict win";
    says.textContent = `Right! ${bad.text} fits its parent, but it breaks the rule for a node further up. A search for ${bad.text} goes ${p.map(x => x.text).join(", ")} and never gets here.`; }
  const isAbove = (a, b) => all(a).includes(b);
  function fresh() {
    for (;;) { root = pleasant(rand(8, 10), 3); const leaves = all(root).filter(n => !n.kids.some(Boolean)); const deep = leaves.filter(n => pathTo(root, n.text).length > 2); if (!deep.length) continue;
      const n = deep[rand(0, deep.length - 1)], p = pathTo(root, n.text), dad = p[p.length - 2], used = all(root).map(x => x.text), left = dad.kids[0] === n, old = n.text; let options = [];
      for (let v = 1; v < 100; v++) if (!used.includes(v) && (left ? v < dad.text : v > dad.text)) { n.text = v; if (!okay(root)) options.push(v); } n.text = old; if (!options.length) continue;
      n.text = options[rand(0, options.length - 1)];
      const others = leaves.filter(x => x !== n); if (others.some(x => { const q = all(root).find(y => y.kids.includes(x)), i = q.kids.indexOf(x); q.kids[i] = null; const fine = okay(root); q.kids[i] = x; return fine; })) continue; bad = n; break; }
    over = false; says.className = "verdict"; says.textContent = "Every child fits its parent here. Still, one leaf breaks the rule. Click it."; pic.reset(); pic.show(root); }
  box.append(host, says, el("div", {class: "bar"}, button("Another tree", fresh))); fresh();
}

/* ---------- 9.2 Search, step by step ---------- */
{
  const box = lab("lab-search"), root = grow(FIRST); let target = 9, pic;
  const input = el("input", {type: "text", id: "search-t", inputmode: "numeric", value: "9", autocomplete: "off", oninput() { const v = input.value.trim(); if (/^-?\d{1,4}$/.test(v)) { target = +v; P.restart(); } }});
  const controls = el("div", {class: "pair"}, el("div", {class: "field short"}, el("label", {for: "search-t"}, "Look for"), input), el("div", {}, el("h4", {}, "Or try one of these"), el("div", {class: "cards"}, [9, 4, 42, 13, 7].map(v => button(String(v), () => { target = v; input.value = v; P.restart(); })))));
  const P = stepper(box, {id: "search", method: "start", args: () => [target], controls, prelude: `${NODE}\n${javaTree(root)}\nstatic boolean start(int target) { return contains(build(), target); }`, speed: 800, source: `static boolean contains(Node root, int target) {
    Node node = root;
    while (node != null) {
        if (target == node.value) {
            return true;
        } else if (target < node.value) {
            node = node.left;
        } else {
            node = node.right;
        }
    }
    return false;
}`, draw(stage, {snap, end, run, hits}) {
      if (!pic) { stage.replaceChildren(el("div"), el("div")); pic = tree(stage.firstChild, {binary: true}); }
      const s = end ? run.trace[run.trace.length - 1] : snap, v = vars(s), t = treesIn(s), cur = v.node === undefined ? undefined : v.node && t.nodes.get(v.node.id), steps = pathTo(t.roots[0], target), k = cur === undefined ? -1 : cur === null ? steps.length : steps.indexOf(cur), live = new Set(cur ? all(cur).map(n => n.id) : cur === null ? [] : [...t.nodes.keys()]);
      pic.show(t.roots, {pills: cur ? [{name: "node", id: cur.id}] : [], hot: cur && !end ? [cur.id] : [], done: end && run.value ? [cur.id] : [], marks: new Map([...t.nodes.keys()].map(id => [id, steps.slice(0, k).some(n => n.id === id) ? "path" : live.has(id) ? "" : "dim"])), room: 1});
      stage.lastChild.replaceChildren(stats([[Math.min(hits(4), steps.length), "nodes looked at"], [live.size, "still possible"]]));
    }, say: {2: "Start at the root.", 3: v => v.node ? "There is a node here." : "There is no node here, so the search is over.", 4: (v, i) => `Is ${target} equal to ${i.snap.heap.find(o => o.id === v.node.id).fields[0].value}?`, 5: "Yes. Found!", 6: (v, i) => `No. Is ${target} smaller than ${i.snap.heap.find(o => o.id === v.node.id).fields[0].value}?`, 7: "Yes, so go left. Everything on the right is ruled out.", 9: "No, so go right. Everything on the left is ruled out.", 12: `The place where it should be is empty.`},
    summary: ({run, hits}) => run.value ? `Found after looking at ${count(hits(4), "node")} of ${FIRST.length}.` : `${target} isn't in the tree. It took ${count(hits(4), "node")} to be sure. If it were there, it would be at the place where the search ended.`});
}

/* ---------- 9.3 Find the free place ---------- */
{
  const box = lab("lab-place"), host = el("div"), says = el("p", {class: "verdict", role: "status"}); let root, value, slips = 0, right = 0;
  const pic = tree(host, {binary: true, minHeight: 330, unit: 40, onpick: n => pick(n)});
  const open = n => ({...n, kids: [0, 1].map(i => n.kids[i] ? open(n.kids[i]) : {id: `${n.id}-${i}`, text: "?", cls: "ghost", ghost: true, label: `Empty place on the ${i ? "right" : "left"} of ${n.text}`, dad: n, side: i, kids: []})});
  const next = () => { do value = rand(1, 99); while (all(root).some(n => n.text === value)); }, ask = () => `Where does ${value} go? Click an empty place.`;
  function pick(n) {
    if (!n.ghost) return; const p = pathTo(root, value), dad = p[p.length - 1], side = value < dad.text ? 0 : 1;
    if (n.dad.id === dad.id && n.side === side) { right++; put(root, value); const was = value; if (size(root) >= 13) { says.className = "verdict win"; says.textContent = `Yes. The tree is full now, with ${count(slips, "slip")}. Start a new one if you like.`; value = 0; pic.show(root, {}); return; } next(); says.className = "verdict win"; says.textContent = `Yes, ${was} goes ${side ? "right" : "left"} of ${dad.text}. ${ask()}`; }
    else { slips++; const up = p.find((x, i) => { const q = x.id === n.dad.id ? n.side : [0, 1].find(s => x.kids[s] && all(x.kids[s]).some(y => y.id === n.dad.id)); return q !== (value < x.text ? 0 : 1); }); says.className = "verdict bad"; says.textContent = `Not there. At ${up.text}, you have to go ${value < up.text ? "left" : "right"}, because ${value} is ${value < up.text ? "smaller" : "larger"}. ${ask()}`; }
    show(); }
  const show = () => pic.show(open(root));
  const start = () => { root = pleasant(6, 2); slips = 0; next(); says.className = "verdict"; says.textContent = ask(); pic.reset(); show(); };
  box.append(host, says, el("div", {class: "bar"}, button("New tree", start))); start();
}

/* ---------- 9.4 Adding, in two versions ---------- */
{
  const box = lab("lab-add"), root = grow([50, 30, 70, 20, 40, 60]), root0 = new Set([50, 30, 70, 20, 40, 60]); let value = 35;
  const input = el("input", {type: "text", id: "add-v", inputmode: "numeric", value: "35", autocomplete: "off", oninput() { const v = input.value.trim(); if (/^\d{1,3}$/.test(v)) { value = +v; P.reload(); } }});
  box.append(el("div", {class: "field short"}, el("label", {for: "add-v"}, "Value to add"), input));
  const P = programs(box, {id: "add-p", label: "Version", options: [["rec", "Recursive"], ["loop", "With a loop"]]}, k => {
    let pic; const rec = k === "rec";
    return {id: "add", method: "start", args: () => [value], prelude: `${NODE}\n${javaTree(root)}\nstatic Node start(int value) { Node root = build(); ${rec ? "root = add(root, value);" : "add(root, value);"} return root; }`, speed: 700, source: rec ? `static Node add(Node node, int value) {
    if (node == null) return new Node(value);
    if (value < node.value) {
        node.left = add(node.left, value);
    } else if (value > node.value) {
        node.right = add(node.right, value);
    }
    return node;
}` : `static void add(Node root, int value) {
    Node parent = null;
    Node node = root;
    while (node != null) {
        parent = node;
        if (value == node.value) return;    // already there
        if (value < node.value) node = node.left;
        else node = node.right;
    }
    if (value < parent.value) {
        parent.left = new Node(value);
    } else {
        parent.right = new Node(value);
    }
}`, draw(stage, {snap, end, run}) {
        if (!pic) { stage.replaceChildren(el("div"), el("div")); pic = tree(stage.firstChild, {binary: true, levels: 3, unit: 44}); }
        const s = end ? run.final : snap, t = treesIn(s), fresh = [...t.nodes.values()].filter(n => n.text === value && !root0.has(n.text)).map(n => n.id), calls = snap.frames.filter(f => f.name === "add"), nm = f => { const v = f.vars[0].value; return v ? t.nodes.get(v.id).text : "null"; };
        const main = t.roots.find(r => r.text === 50); pic.show([main, ...t.roots.filter(r => r !== main)], {pills: end ? [{name: "root", id: main.id}] : t.pills.filter(p => p.name !== "root"), done: end ? fresh : [], hot: end ? [] : t.pills.filter(p => p.name === "node").map(p => p.id), marks: new Map(rec && !end ? calls.filter(f => f.vars[0].value).map(f => [f.vars[0].value.id, "path"]) : []), room: 1});
        stage.lastChild.replaceChildren(...(rec ? [el("h4", {class: "gap"}, "Calls in progress"), end ? el("p", {class: "small"}, "none") : el("p", {class: "chips8"}, calls.map(f => el("code", {}, `add(${nm(f)}, ${value})`)))] : [])); },
      say: rec ? {2: v => v.node ? "There is a node here, so go on." : `An empty place! Create the node for ${value} and return it.`, 3: "Smaller than this node?", 4: "Smaller. So the left side has to deal with it, and we store what comes back.", 5: "Not smaller. Larger?", 6: "Larger. So the right side has to deal with it, and we store what comes back.", 8: "Return this node to the caller. It is still the root of its subtree."} : {2: "The parent of the current node. The root has none.", 3: "Start at the root.", 4: v => v.node ? "There is a node here, so go on." : "An empty place! The parent has to get a new child.", 5: "Remember this node, before moving on.", 6: "Is the value here already?", 7: "Smaller? Then go left.", 8: "Otherwise go right.", 10: "On which side of the parent does it belong?", 11: "Link it on the left.", 13: "Link it on the right."},
      summary: () => root0.has(value) ? `${value} was in the tree already, so nothing has changed.` : `${value} is a new leaf. ${rec ? "Each call stored the link that its own call returned, and only the last one was new." : "One link of the parent has changed, and nothing else."}`};
  });

}

/* ---------- 9.5 Neighbors in order ---------- */
{
  const box = lab("lab-neighbors"), host = el("div"), line = el("div"), says = el("p", {class: "verdict", role: "status"}); let root = grow(FIRST), at = 7;
  const pic = tree(host, {binary: true, unit: 52, onpick: n => { at = n.text; show(); }});
  function show() {
    const list = inorder(root), i = list.findIndex(n => n.text === at), me = list[i], p = list[i - 1], s = list[i + 1], R = me.kids[1], marks = new Map([p, s].filter(Boolean).map(n => [n.id, "done"])); pic.show(root, {hot: [me.id], marks, pills: [p && {name: "before", id: p.id}, s && {name: "after", id: s.id}].filter(Boolean), room: 1});
    line.replaceChildren(lane("Inorder, read from left to right", list.map(n => n.text), {hot: i}));
    says.textContent = !s ? `${at} is the largest value: from the root, go right until there is no right child. Nothing comes after it.` : R ? `After ${at} comes ${s.text}: one step to the right${s === R ? ". It has no left child, so it is the smallest there" : ", then left as far as possible"}.${p ? "" : ` And nothing comes before ${at}, the smallest value.`}` : `After ${at} comes ${s.text}. ${at} has no right subtree, so go up until you come from a left side.${p ? "" : ` Nothing comes before ${at}, because it is the smallest value.`}`; }
  box.append(host, line, says, el("div", {class: "bar"}, button("Smallest", () => { at = inorder(root)[0].text; show(); }), button("Next in order", () => { const l = inorder(root), i = l.findIndex(n => n.text === at); at = l[(i + 1) % l.length].text; show(); }, {class: "main"}), button("New tree", () => { root = pleasant(11, 4); at = root.text; pic.reset(); show(); }))); show();
}

/* ---------- 9.6 Remove any node ---------- */
{
  const box = lab("lab-remove"), host = el("div"), says = el("p", {class: "verdict", role: "status"}); let root = grow([7, 3, 20, 1, 5, 12, 42, 4, 9, 15]), side = 0, at = null, path = [];
  const pic = tree(host, {binary: true, unit: 52, minHeight: 300, onpick: n => { at = n; plan(); }}), parent = n => all(root).find(p => p.kids.includes(n));
  const link = (dad, old, now) => { if (!dad) root = now; else dad.kids[dad.kids.indexOf(old)] = now; };
  function plan() {
    path = []; const [l, r] = at.kids; go.disabled = false; says.className = "verdict";
    if (l && r) { let n = at.kids[side]; path.push(n); while (n.kids[1 - side]) { n = n.kids[1 - side]; path.push(n); } says.textContent = `${at.text} has two children. The ${side ? "smallest value on its right" : "largest value on its left"} is ${n.text}. It can take this place, because it fits between both sides.`; }
    else if (l || r) says.textContent = `${at.text} has one child, ${(l || r).text}. That child can take its place, with everything below it.`;
    else says.textContent = `${at.text} is a leaf. It can simply be cut off.`; show(); }
  function cut() {
    const [l, r] = at.kids, gone = at.text;
    if (l && r) { const n = path[path.length - 1], dad = parent(n), child = n.kids[side]; link(dad, n, child); /* n keeps its id, so that the picture shows it moving */ n.kids = [...at.kids]; link(parent(at), at, n); says.textContent = `${n.text} now stands where ${gone} was. ${child ? `Its only child, ${child.text}, has moved up into its old place.` : "Its old place was a leaf, so it was simply cut off there."} Everything is still in order.`; }
    else { link(parent(at), at, l || r); says.textContent = l || r ? `${gone} is gone, and ${(l || r).text} has moved up.` : `${gone} is gone.`; }
    if (!root) says.textContent = "The tree is empty now. Start over to get a new one."; at = null; path = []; go.disabled = true; says.className = "verdict win"; show(); }
  function show() { pic.show(root, {hot: at ? [at.id] : [], marks: new Map(path.map((n, i) => [n.id, i === path.length - 1 ? "done" : "path"])), pills: path.length ? [{name: side ? "smallest" : "largest", id: path[path.length - 1].id}] : [], room: 1}); }
  const go = button("Remove it", cut, {class: "main", disabled: true}), start = t => { root = t; at = null; path = []; go.disabled = true; says.className = "verdict"; says.textContent = "Click a node to choose it. Try 1, 5 and 20 to see all three cases."; pic.reset(); show(); };
  box.append(choice({id: "remove-side", label: "With two children, take", options: [["0", "The largest on the left"], ["1", "The smallest on the right"]], value: "0", onchange(v) { side = +v; if (at) plan(); }}), host, says, el("div", {class: "bar"}, go, button("Start over", () => start(grow(FIRST))), button("New tree", () => { start(pleasant(11, 4)); says.textContent = "Click a node to choose it."; }))); start(grow(FIRST));
}

/* ---------- 9.7 A search tree to play with ---------- */
const broken = snap => { const t = treesIn(snap, {lost: false}), r = t.pills.find(p => p.name === "root"); if (!r) return ""; const list = inorder(t.nodes.get(r.id)), i = list.findIndex((n, k) => k && list[k - 1].text >= n.text); return i > 0 ? `But this is no search tree any more: ${list[i - 1].text} and ${list[i].text} are out of order.` : ""; };
workshop(lab("lab-tree"), {id: "tree9", cls: "Tree", prelude: NODE, values: [60, 80, 35, 50, 45, 65, 30, 70, 20, 40], hide: ["smallest"], label: "Value for the next call",
  view: m => treeView(m, {empty: "The tree is empty", unit: 40, room: 1, minHeight: 230}), health: broken, describe: snap => { const t = treesIn(snap, {lost: false}), r = t.pills.find(p => p.name === "root"); if (!r) return "The tree is empty."; const n = t.nodes.get(r.id); return `${count(size(n), "node")}, height ${height(n)}.`; },
  start: [50, 30, 70, 20, 40].map(v => ({name: "add", returns: "void", text: `add(${v})`})), source: `class Tree {
    Node root;

    boolean contains(int value) {
        Node node = root;
        while (node != null && node.value != value) {
            if (value < node.value) node = node.left;
            else node = node.right;
        }
        return node != null;
    }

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
        return node;
    }

    void remove(int value) {
        root = remove(root, value);
    }

    Node remove(Node node, int value) {
        if (node == null) return null;
        if (value < node.value) {
            node.left = remove(node.left, value);
        } else if (value > node.value) {
            node.right = remove(node.right, value);
        } else if (node.left == null) {
            return node.right;
        } else if (node.right == null) {
            return node.left;
        } else {
            node.value = smallest(node.right);
            node.right = remove(node.right, node.value);
        }
        return node;
    }

    int smallest(Node node) {
        while (node.left != null) node = node.left;
        return node.value;
    }
}`});

/* ---------- 9.8 The same values in a different order ---------- */
{
  const box = lab("lab-shape"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), nums = el("div", {class: "stats"}), pic = tree(host, {binary: true, unit: 44, minHeight: 200}); let list;
  const input = el("input", {type: "text", id: "shape-l", autocomplete: "off", value: "", oninput: () => read()});
  const read = () => { const p = input.value.split(/[\s,]+/).filter(Boolean); if (!p.length || p.some(x => !/^\d{1,3}$/.test(x))) { says.className = "verdict bad"; says.textContent = "Type numbers with commas between them."; return; } if (p.length > 15) { says.className = "verdict bad"; says.textContent = "The page has room for 15 values."; return; } list = p.map(Number); show(); };
  const set = l => { input.value = l.join(", "); list = l; show(); }, mix = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]), up = l => [...new Set(l)].sort((a, b) => a - b), best = l => { const s = up(l), out = [], q = [[0, s.length - 1]]; while (q.length) { const [a, b] = q.shift(); if (a > b) continue; const m = (a + b + 1) >> 1; out.push(s[m]); q.push([a, m - 1], [m + 1, b]); } return out; };
  function show() {
    const r = grow(list), n = size(r), h = height(r), low = Math.floor(Math.log2(n)); each(r, x => { x.id = x.text; }); pic.show(r); stats([[n, "values"], [h, "height"], [low, "smallest possible height"]], nums);
    says.className = "verdict" + (h === low ? " win" : n > 3 && h === n - 1 ? " bad" : ""); says.textContent = h === low ? "This is as flat as it can be." : h === n - 1 ? "Every node has one child at most. This tree is a linked list." : `${list[0]} came first, so it is the root. ${size(r.kids[0])} on its left, ${size(r.kids[1])} on its right.`; }
  box.append(el("div", {class: "field"}, el("label", {for: "shape-l"}, "Values, in the order in which they are added"), input), el("div", {class: "bar"}, button("Shuffle", () => set(mix(list)), {class: "main"}), button("Sorted", () => set(up(list))), button("Best order", () => set(best(list))), button("Other values", () => set(shuffled(11)))), host, says, nums); set([21, 7, 43, 8, 76, 3, 15, 50, 30]);
}

/* ---------- 9.9 How tall do random trees get? ---------- */
{
  const box = lab("lab-heights"), rows = el("div", {class: "waits work9"}), says = el("p", {class: "says", role: "status"}); let e = 3;
  function random(n) { const p = Uint32Array.from({length: n}, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rand(0, i), t = p[i]; p[i] = p[j]; p[j] = t; } const L = new Int32Array(n).fill(-1), R = new Int32Array(n).fill(-1); let deep = 0, total = 0; for (let i = 1; i < n; i++) { const v = p[i]; let x = p[0], d = 1; for (;;) { const S = v < x ? L : R; if (S[x] < 0) { S[x] = v; break; } x = S[x]; d++; } total += d; if (d > deep) deep = d; } return {deep, avg: total / n}; }
  function show() {
    const n = Math.round(10 ** e), low = Math.floor(Math.log2(n) + 1e-9), r = random(n), rows2 = [["Smallest height", low, "good"], ["This random tree", r.deep, ""], ["Average depth in it", +r.avg.toFixed(1), ""]], top = Math.max(...rows2.map(x => x[1]));
    rows.replaceChildren(...rows2.map(([t, v, c]) => el("div", {}, el("span", {class: "nm"}, t), el("div", {class: "track"}, el("div", {class: c || null, style: `width:${v / top * 100}%`})), el("b", {}, fmt(v))))); says.textContent = `${fmt(n)} values were just added in random order. Finding one of them takes about ${Math.round(r.avg + 1)} comparisons on average. In sorted order, the height would be ${fmt(n - 1)}, and this bar would be ${fmt(Math.round((n - 1) / top))} times as long as the longest one here.`; }
  box.append(slider({id: "heights-n", label: "Values:", min: 1, max: 5, step: .5, value: e, show: v => fmt(Math.round(10 ** v)), oninput(v) { e = v; show(); }}), rows, says, el("div", {class: "bar"}, button("Another random tree", show))); show();
}

/* ---------- 9.10 Adding and finding ---------- */
{
  const box = lab("lab-race"), rows = el("div", {class: "waits work9"}), says = el("p", {class: "says", role: "status"}); let n = 1000, kind = "random";
  const lg = m => Math.floor(Math.log2(Math.max(1, m))) + 1;
  /* counts for adding n keys (checking for duplicates) and then finding each of them once */
  function counts() {
    const keys = Array.from({length: n}, (_, i) => i); if (kind === "random") for (let i = n - 1; i > 0; i--) { const j = rand(0, i); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    let list = 0, arr = 0, bst = 0; const s = [], L = new Int32Array(n).fill(-1), R = new Int32Array(n).fill(-1), depth = new Int32Array(n);
    keys.forEach((v, i) => { list += i + 1; let lo = 0, hi = s.length; while (lo < hi) { const m = (lo + hi) >> 1; arr++; if (s[m] < v) lo = m + 1; else hi = m; } arr += s.length - lo + 1; s.splice(lo, 0, v); if (i) { if (kind === "sorted") { bst += i; R[v - 1] = v; depth[v] = i; } else { let x = keys[0], d = 1; bst++; for (;;) { const S = v < x ? L : R; if (S[x] < 0) { S[x] = v; break; } x = S[x]; d++; bst++; } depth[v] = d; } } });
    const add = [list, arr, bst + n], find = [n * (n + 1) / 2, n * (lg(n) - 1), keys.reduce((t, v) => t + depth[v] + 1, 0)]; return ["Linked list", "Sorted array", "Search tree"].map((t, i) => [t, add[i], find[i]]); }
  function show() {
    const got = counts(), top = Math.max(...got.map(g => g[1] + g[2])), best = got.reduce((a, b) => b[1] + b[2] < a[1] + a[2] ? b : a);
    rows.replaceChildren(...got.map(([t, a, f]) => el("div", {}, el("span", {class: "nm"}, t), el("div", {class: "track two5"}, el("div", {style: `width:${Math.max(.3, a / top * 100)}%;background:var(--s2)`}), el("div", {style: `width:${Math.max(.3, f / top * 100)}%;background:var(--s1)`})), el("b", {}, fmt(a + f)))));
    says.textContent = kind === "random" ? `The ${best[0].toLowerCase()} wins. ${n > 300 ? "In the sorted array, finding is quick, but the moves of the additions add up. The list is slow at everything, because it checks for duplicates before it adds." : "With so few keys, the difference is small. Take more of them."}` : "In sorted order, every new key goes to the end of the sorted array, so nothing moves. But the search tree has become a chain, and is as slow as the list."; }
  box.append(el("div", {class: "pair"}, slider({id: "race-n", label: "Keys:", min: 100, max: 4000, step: 100, value: n, show: fmt, oninput(v) { n = v; show(); }}), choice({id: "race-k", label: "The keys arrive", options: [["random", "In random order"], ["sorted", "In sorted order"]], value: kind, onchange(v) { kind = v; show(); }})), el("h4", {}, "Steps to add every key and then find each one once"), rows, el("p", {class: "small key5"}, el("i", {style: "background:var(--s2)"}), "adding ", el("i", {style: "background:var(--s1)"}), "finding"), says); show();
}

/* ---------- 9.11 Write it yourself ---------- */
{
  const PRE = `${NODE}
static Node put(Node n, int v) { if (n == null) return new Node(v); if (v < n.value) n.left = put(n.left, v); if (v > n.value) n.right = put(n.right, v); return n; }
static Node grow(int[] list) { Node r = null; for (int i = 0; i < list.length; i++) r = put(r, list[i]); return r; }
static String show(Node t) { if (t == null) return "-"; if (t.left == null && t.right == null) return "" + t.value; return t.value + "(" + show(t.left) + " " + show(t.right) + ")"; }`;
  const A = [50, 30, 70, 20, 40, 60, 80], B = [5, 9, 7], text = l => l.length ? "the tree of " + l.join(", ") : "an empty tree", J = l => `grow(new int[]{${l.join(", ")}})`, paint = r => r ? r.kids.some(Boolean) ? `${r.text}(${paint(r.kids[0])} ${paint(r.kids[1])})` : String(r.text) : "-";
  const picture = (m, snap) => { if (!snap) return; const t = treesIn(snap); if (t.roots.length) tree(m, {binary: true}).show(t.roots, {}); };
  practice(lab("lab-write"), {id: "ch9", prelude: PRE, picture, tasks: [
    {key: "contains", name: "contains", ask: "Return true if the value is in the search tree. Go down one path only.", stub: "static boolean contains(Node node, int value) {\n\n    return false;\n}", answer: "static boolean contains(Node node, int value) {\n    if (node == null) return false;\n    if (value == node.value) return true;\n    if (value < node.value) return contains(node.left, value);\n    return contains(node.right, value);\n}", note: "The recursive version is a little shorter than the loop. Both take O(h).", tests: [[A, 50], [A, 40], [A, 80], [A, 45], [B, 7], [[], 1]].map(([l, v]) => ({show: `look for ${v} in ${text(l)}`, code: `return "" + contains(${J(l)}, ${v});`, want: String(l.includes(v))}))},
    {key: "largest", name: "Largest value", ask: "Return the largest value of the tree. It has at least one node.", stub: "static int largest(Node node) {\n\n    return 0;\n}", answer: "static int largest(Node node) {\n    while (node.right != null) {\n        node = node.right;\n    }\n    return node.value;\n}", note: "You never have to look at a left subtree, or at any value on the way.", tests: [A, B, [9, 5, 7], [4]].map(l => ({show: text(l), code: `return "" + largest(${J(l)});`, want: String(Math.max(...l))}))},
    {key: "add", name: "add", ask: "Add the value to the search tree, and return the root. A value that is there already isn't added again.", stub: "static Node add(Node node, int value) {\n\n    return node;\n}", answer: "static Node add(Node node, int value) {\n    if (node == null) return new Node(value);\n    if (value < node.value) node.left = add(node.left, value);\n    if (value > node.value) node.right = add(node.right, value);\n    return node;\n}", note: "Equal values fall through both conditions, so nothing happens for them.", tests: [[A, 45], [A, 10], [A, 60], [B, 8], [[], 6]].map(([l, v]) => ({show: `add ${v} to ${text(l)}`, code: `return show(add(${J(l)}, ${v}));`, want: paint(grow([...l, v]))}))},
    {key: "range", name: "Count a range", ask: "Return how many values are between low and high, both included. Don't visit subtrees that can't contain any.", stub: "static int between(Node node, int low, int high) {\n\n    return 0;\n}", answer: "static int between(Node node, int low, int high) {\n    if (node == null) return 0;\n    if (node.value < low) return between(node.right, low, high);\n    if (node.value > high) return between(node.left, low, high);\n    return 1 + between(node.left, low, high) + between(node.right, low, high);\n}", note: "If a node is too small, its whole left side is too small as well.", tests: [[A, 35, 65], [A, 0, 99], [A, 41, 49], [B, 7, 7], [[], 1, 9]].map(([l, a, b]) => ({show: `from ${a} to ${b} in ${text(l)}`, code: `return "" + between(${J(l)}, ${a}, ${b});`, want: String(l.filter(v => v >= a && v <= b).length)}))},
  ]});
}

Book.start();
})();

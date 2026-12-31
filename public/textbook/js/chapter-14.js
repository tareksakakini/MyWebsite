/* Chapter 14: Minimum Spanning Trees. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, table, lane, vars, shuffled, player, stepper, programs, practice, graph, nextTo, parts, ring} = Book;
const TINT = i => `var(--s${i % 7 + 1})`, range = n => Array.from({length: n}, (_, i) => i);
const verdict = () => { const p = el("p", {class: "verdict", role: "status"}); p.tell = (t, c = "") => { p.className = "verdict " + c; p.textContent = t; }; return p; };
/* the example graph of this chapter and the next */
const POS = {A: [45, 145], B: [140, 40], C: [205, 148], D: [310, 42], E: [140, 255], F: [375, 150], G: [325, 258], H: [470, 235]}, EDGES = [["A", "B", 1], ["G", "H", 1], ["C", "F", 2], ["F", "G", 3], ["C", "D", 4], ["F", "H", 4], ["E", "G", 5], ["D", "F", 6], ["C", "E", 6], ["A", "E", 7], ["B", "D", 8], ["B", "C", 9]], MAP = {v: POS, e: EDGES}, SIZE = {w: 515, h: 300}, NEAR = {A: [28, 140], B: [90, 42], C: [135, 142], D: [205, 42], E: [90, 245], F: [242, 140], G: [205, 248], H: [312, 220]}, CLOSE = {w: 342, h: 290, max: 460};
const finder = names => { const p = Object.fromEntries(names.map(n => [n, n])), find = x => { while (p[x] !== x) x = p[x]; return x; }; return {find, join(a, b) { a = find(a); b = find(b); if (a === b) return false; p[a] = b; return true; }}; };
/* minimum spanning tree as edge indexes, by Kruskal's algorithm */
const kruskal = (G, ok = () => true) => { const u = finder(Object.keys(G.v)); return G.e.map((e, i) => [e[2], i]).filter(p => ok(p[1])).sort((a, b) => a[0] - b[0] || a[1] - b[1]).filter(([, i]) => u.join(G.e[i][0], G.e[i][1])).map(p => p[1]); }, weigh = (G, l) => l.reduce((t, i) => t + G.e[i][2], 0);
const colors = (G, on) => { const out = {}; parts(G, i => !on.includes(i)).forEach(p => { const k = Object.keys(G.v).indexOf(p[0]); p.forEach(v => { out[v] = p.length > 1 ? TINT(k) : "var(--soft)"; }); }); return out; };

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), P = [[60, 150], [180, 50], [200, 230], [320, 140], [430, 50], [450, 240]], on = ["01", "03", "23", "34", "35"]; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (!on.includes(`${a}${b}`)) g.append(svg("path", {d: `M${P[a]}L${P[b]}`, class: "base", pathLength: 1, style: "opacity:.45"}));
  on.forEach(e => g.append(svg("path", {d: `M${P[e[0]]}L${P[e[1]]}`, pathLength: 1}))); P.forEach(([x, y]) => g.append(svg("circle", {cx: x, cy: y, r: 20, style: "fill:var(--band);stroke:var(--pop);stroke-width:3"}))); $("opener").append(g);
}

/* ---------- 14.1 Find all spanning trees ---------- */
{
  const box = lab("lab-pick"), host = el("div"), says = verdict(), out = el("div", {class: "small14"}), G = {v: {A: [60, 50], C: [330, 50], D: [60, 230], E: [330, 230]}, e: [["A", "C", 2], ["A", "D", 1], ["C", "D", 6], ["C", "E", 4], ["D", "E", 7]]}; let on = [], found = [];
  const pic = graph(host, {w: 390, h: 280, max: 430, onedge(e, i) { on = on.includes(i) ? on.filter(x => x !== i) : [...on, i].sort((a, b) => a - b); look(); }}), key = l => l.join("");
  function look() {
    const n = parts(G, i => !on.includes(i)).length, k = on.length, w = weigh(G, on); if (n === 1 && k === 3) { const old = found.some(f => key(f) === key(on)); if (!old) found.push(on); const best = Math.min(...found.map(f => weigh(G, f))); says.tell(old ? `You have found this one already. Its weight is ${w}.` : found.length === 8 ? `That's the last one. There are 8 spanning trees, and the lightest has weight ${best}.` : `A spanning tree with weight ${w}. ${8 - found.length} more to find.`, "win"); }
    else says.tell(!k ? "Click edges to choose them." : k > 3 ? `${k} edges are too many for 4 vertices. There must be a cycle.` : n > 1 && 4 - k < n ? "There is a cycle in your choice, so it can't become a tree." : `${count(k, "edge")} so far, and ${n} separate parts. Go on.`, k > 3 || n > 1 && 4 - k < n ? "bad" : ""); show(); }
  function show() { const low = Math.min(...found.map(f => weigh(G, f))); pic.show(G, {e: Object.fromEntries(on.map(i => [i, "on"]))}); out.replaceChildren(...range(8).map(k => { const f = found[k], d = el("div", {class: "card14" + (f && weigh(G, f) === low ? " best" : "")}); if (f) { const s = svg("svg", {viewBox: "0 0 390 280", "aria-hidden": "true"}); G.e.forEach((e, i) => s.append(svg("path", {d: `M${G.v[e[0]]}L${G.v[e[1]]}`, class: f.includes(i) ? "on" : ""}))); Object.values(G.v).forEach(([x, y]) => s.append(svg("circle", {cx: x, cy: y, r: 20}))); d.append(s, el("b", {}, String(weigh(G, f)))); } else d.append(el("span", {}, "?")); return d; })); }
  box.append(host, says, el("h4", {}, "Found so far, with their weights"), out, el("div", {class: "bar"}, button("Clear the choice", () => { on = []; look(); }), button("Show all of them", () => { found = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) if (parts(G, i => ![a, b, c].includes(i)).length === 1) found.push([a, b, c]); on = kruskal(G).sort((a, b) => a - b); says.tell("These are all 8. The lightest one is marked and has weight 7.", "win"); show(); }))); look();
}

/* ---------- 14.2 How long would it take? ---------- */
{
  const box = lab("lab-count"), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"});
  const big = x => x < 1e15 ? fmt(Math.round(x)) : [(x / 10 ** Math.floor(Math.log10(x))).toFixed(1), " · 10", el("sup", {}, String(Math.floor(Math.log10(x))))];
  const span = s => { const Y = 31557600, L = [[1e-3, "less than a millisecond"], [1, () => `${fmt(Math.round(s * 1000))} milliseconds`], [120, () => `${fmt(+s.toPrecision(2))} seconds`], [7200, () => `${Math.round(s / 60)} minutes`], [172800, () => `${Math.round(s / 3600)} hours`], [2 * Y, () => `${Math.round(s / 86400)} days`], [1e6 * Y, () => `${fmt(+(s / Y).toPrecision(2))} years`], [1e9 * Y, () => `${fmt(+(s / Y / 1e6).toPrecision(2))} million years`], [13.8e9 * Y, () => `${(s / Y / 1e9).toFixed(1)} billion years`]]; const x = L.find(q => s < q[0]); return x ? typeof x[1] === "string" ? x[1] : x[1]() : "longer than the universe has existed"; };
  function show(n) { const t = n < 3 ? 1 : n ** (n - 2), s = t / 1e9; nums.replaceChildren(...[[n, "vertices"], [fmt(n * (n - 1) / 2), "edges"], [big(t), "spanning trees"]].map(([v, k]) => el("div", {class: "stat14"}, el("b", {}, v), el("span", {}, k)))); says.textContent = `A computer that checks a billion trees per second needs ${span(s)}. Kruskal's algorithm, which comes next, needs ${span(n * n * 3 / 1e9)}.`; }
  box.append(slider({id: "count-n", label: "Vertices of a complete graph:", min: 2, max: 40, value: 10, show: String, oninput: show}), nums, says); show(10);
}

/* ---------- 14.3 Build a light tree ---------- */
{
  const box = lab("lab-own"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}); let on = [];
  const pic = graph(host, {...SIZE, onedge(e, i) { if (on.includes(i)) { on = on.filter(x => x !== i); say(); return show(); } const p = parts(MAP, x => !on.includes(x)).find(l => l.includes(e[0])); if (p.includes(e[1])) { says.tell(`${e[0]} and ${e[1]} are connected already. This edge would close a cycle. Remove another edge first if you want to use it.`, "bad"); return; } on.push(i); say(); show(); }});
  const say = () => { const w = weigh(MAP, on), k = on.length; if (k < 7) return says.tell(`${count(k, "edge")} so far. A spanning tree of 8 vertices needs 7.`); says.tell(w === 23 ? "A spanning tree with weight 23. It can't be done with less. You have found the minimum spanning tree!" : `A spanning tree with weight ${w}. There is a lighter one. Try to exchange an edge.`, w === 23 ? "win" : ""); };
  const show = () => { pic.show(MAP, {tint: colors(MAP, on), e: Object.fromEntries(on.map(i => [i, "on"]))}); stats([[on.length, "edges"], [weigh(MAP, on), "total weight"]], nums); };
  box.append(host, says, nums, el("div", {class: "bar"}, button("Start over", () => { on = []; begin(); }))); const begin = () => { says.tell("Click edges to connect all vertices as cheaply as you can. Click a chosen edge to take it back."); show(); }; begin();
}

/* ---------- 14.4 Keep it or throw it away ---------- */
{
  const box = lab("lab-kruskal"), host = el("div"), list = el("div", {class: "edges14"}), says = verdict(), pic = graph(host, SIZE); let on, off, at, slips;
  const joined = () => parts(MAP, i => !on.includes(i)).find(p => p.includes(EDGES[at][0])).includes(EDGES[at][1]);
  function answer(keep) { const [a, b, w] = EDGES[at], cyc = joined(); if (keep === cyc) { slips++; says.tell(cyc ? `No. ${a} and ${b} are in the same part already, so ${a}-${b} would close a cycle.` : `No. ${a} and ${b} are in different parts, and there is no lighter edge left to connect them.`, "bad"); return show(); } (keep ? on : off).push(at); at++; const end = on.length === 7; says.tell(end ? `That was the last one. 7 edges with the total weight ${weigh(MAP, on)}. The other edges don't matter any more.${slips ? "" : " No mistakes!"}` : keep ? `Right. ${a} and ${b} are in the same part now. Next is ${EDGES[at][0]}-${EDGES[at][1]} with weight ${EDGES[at][2]}.` : `Right, away with it. Next is ${EDGES[at][0]}-${EDGES[at][1]} with weight ${EDGES[at][2]}.`, end ? "win" : ""); show(); }
  const yes = button("Keep it", () => answer(true), {class: "main"}), no = button("Throw it away", () => answer(false)), auto = button("Do this one for me", () => answer(!joined()));
  function show() { const end = on.length === 7; pic.show(MAP, {tint: colors(MAP, on), e: {...Object.fromEntries(range(12).filter(i => i > at || end).map(i => [i, "dim"])), ...Object.fromEntries(off.map(i => [i, "off"])), ...Object.fromEntries(on.map(i => [i, "done"])), ...(end ? {} : {[at]: "new"})}});
    list.replaceChildren(...EDGES.map(([a, b, w], i) => el("span", {class: on.includes(i) ? "good" : off.includes(i) ? "bad" : i === at && !end ? "now" : ""}, `${a}-${b}`, el("b", {}, String(w))))); yes.disabled = no.disabled = auto.disabled = end; }
  const start = () => { on = []; off = []; at = 0; slips = 0; says.tell("The edges are sorted. The first one is A-B with weight 1. Keep it?"); show(); };
  box.append(host, el("h4", {}, "All edges, from light to heavy"), list, says, el("div", {class: "bar"}, yes, no, auto, button("Start over", start))); start();
}

/* ---------- 14.5 Kruskal's algorithm in code ---------- */
const N = Object.keys(POS), num = v => N.indexOf(v), UF = "class UnionFind { int[] parent; int[] size; UnionFind(int n) { parent = new int[n]; size = new int[n]; for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; } } int find(int x) { while (parent[x] != x) x = parent[x]; return x; } void union(int a, int b) { a = find(a); b = find(b); if (a == b) return; if (size[a] < size[b]) { int t = a; a = b; b = t; } parent[b] = a; size[a] += size[b]; } }";
{
  const box = lab("lab-kcode"), CASES = {map: ["The map from above", EDGES], rev: ["Forget to sort", [...EDGES].reverse()]}; let k = "map"; const G = () => ({v: NEAR, e: CASES[k][1]});
  const S = stepper(box, {id: "kcode", method: "kruskal", args: () => { const e = G().e; return [8, e.map(x => num(x[0])), e.map(x => num(x[1])), e.map(x => x[2])]; }, speed: 600, prelude: UF, quiet: ["UnionFind"], controls: choice({id: "kcode-k", label: "The edges", options: [["map", "Sorted by weight"], ["rev", "In the wrong order"]], value: k, onchange(v) { k = v; S.restart(); }}), source: `static int kruskal(int n, int[] a, int[] b, int[] weight) {
    UnionFind sets = new UnionFind(n);
    int total = 0;
    for (int i = 0; i < weight.length; i++) {
        if (sets.find(a[i]) != sets.find(b[i])) {
            sets.union(a[i], b[i]);
            total += weight[i];
        }
    }
    return total;
}`, draw(stage, {snap, end, run, at}) {
      const g = G(), used = run.trace.slice(0, end ? undefined : at + 1).filter(t => t.line === 7).map(t => vars(t).i), v = end ? {} : vars(snap), host = el("div"), e = g.e; graph(host, CLOSE).show(g, {tint: colors(g, used), e: {...Object.fromEntries(range(12).map(i => [i, used.includes(i) ? "done" : end || v.i > i ? "off" : ""])), ...(v.i < 12 && !used.includes(v.i) ? {[v.i]: "new"} : {})}});
      stage.replaceChildren(host, el("div", {class: "edges14 gap"}, e.map(([a, b, w], i) => el("span", {class: used.includes(i) ? "good" : end || v.i > i ? "bad" : v.i === i ? "now" : ""}, `${a}-${b}`, el("b", {}, String(w))))), stats([[weigh(g, used), "total"], [used.length, "edges kept"]])); },
    say: {2: "At first, each vertex is a set of its own.", 3: "Nothing is built yet.", 4: "Go to the next edge.", 5: v => `Are ${N[v.a[v.i]]} and ${N[v.b[v.i]]} in different sets?`, 6: v => `Yes. Merge the set of ${N[v.a[v.i]]} and the set of ${N[v.b[v.i]]}.`, 7: v => `Add the weight ${v.weight[v.i]} to the total.`, 10: "All edges have been checked."},
    summary: ({run}) => run.text === "23" ? "The total is 23, the smallest possible." : `The total is ${run.text}. It is a spanning tree, but not a light one. The algorithm needs the sorted order.`});
}

/* ---------- 14.6 Cut the graph in two ---------- */
{
  const box = lab("lab-cut"), host = el("div"), says = verdict(), out = el("div"); let left = new Set(["A", "B", "E"]), more = false; const best = kruskal(MAP);
  const pic = graph(host, {...SIZE, onpick(v) { left.has(v) ? left.delete(v) : left.add(v); show(); }});
  function show() { const cross = range(12).filter(i => left.has(EDGES[i][0]) !== left.has(EDGES[i][1])), low = Math.min(...cross.map(i => EDGES[i][2])), light = cross.filter(i => EDGES[i][2] === low); pic.show(MAP, {tint: Object.fromEntries(N.map(v => [v, left.has(v) ? "var(--s1)" : "var(--s2)"])), e: Object.fromEntries(range(12).map(i => [i, light.includes(i) ? "new" : cross.includes(i) ? "on" : more && best.includes(i) ? "done" : "dim"]))}); const nm = i => `${EDGES[i][0]}-${EDGES[i][1]}`;
    says.tell(!cross.length ? "All vertices are in the same group, so there is no cut. Click some vertices." : `${count(cross.length, "edge crosses", "edges cross")} the cut. The lightest is ${light.map(nm).join(" and ")} with weight ${low}. ${light.length === 1 ? best.includes(light[0]) ? "It is in the minimum spanning tree." : "It belongs to one." : "Each of them belongs to a minimum spanning tree."}`, cross.length ? "win" : ""); }
  box.append(host, says, out, el("div", {class: "bar"}, button("Random cut", () => { do left = new Set(N.filter(() => Math.random() < .5)); while (!left.size || left.size === 8); show(); }), button("Show the minimum spanning tree", ev => { more = !more; ev.currentTarget.textContent = more ? "Hide the minimum spanning tree" : "Show the minimum spanning tree"; show(); })), el("p", {class: "small"}, "Click a vertex to move it to the other group. Try to find a cut whose lightest edge isn't in the minimum spanning tree. (You won't.)")); show();
}

/* ---------- 14.7 Grow the tree ---------- */
{
  const box = lab("lab-prim"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}); let tree, on;
  const seen = () => range(12).filter(i => tree.has(EDGES[i][0]) !== tree.has(EDGES[i][1])), pic = graph(host, {...SIZE, onpick(v) { if (!tree.size) { tree.add(v); say(`The tree begins with ${v}.`); } else says.tell("Click an edge. The vertex at its end comes along."); show(); }, onedge(e, i) { if (!tree.size) return says.tell("First click a vertex to start with."); take(i); }});
  const say = (t, c) => { const s = seen(); says.tell(`${t} ${s.length ? `The tree sees ${count(s.length, "edge")} to new vertices, in blue. Click the lightest.` : `All vertices are in the tree. The total weight is ${weigh(MAP, on)}.`}`, s.length ? c : "win"); };
  function take(i) { const [a, b, w] = EDGES[i], s = seen(); if (on.includes(i)) return says.tell(`${a}-${b} is in the tree already.`); if (!s.includes(i)) return says.tell(tree.has(a) ? `${a} and ${b} are both in the tree. This edge would close a cycle.` : `The tree can't see ${a}-${b} yet. Neither end is in the tree.`, "bad"); const low = Math.min(...s.map(x => EDGES[x][2])); if (w > low) return says.tell(`There is a lighter edge than ${a}-${b}. Look for weight ${low}.`, "bad"); const v = tree.has(a) ? b : a; tree.add(v); on.push(i); say(`${v} joins the tree over ${a}-${b}.`, ""); show(); }
  function show() { const s = seen(); pic.show(MAP, {v: Object.fromEntries([...tree].map(v => [v, "done"])), e: Object.fromEntries(range(12).map(i => [i, on.includes(i) ? "done" : s.includes(i) ? "on" : "dim"]))}); stats([[tree.size, "vertices in the tree"], [weigh(MAP, on), "total weight"]], nums); auto.disabled = !tree.size || !s.length; }
  const auto = button("Do the next step", () => { const s = seen(); take(s.reduce((x, y) => EDGES[y][2] < EDGES[x][2] ? y : x)); }), start = () => { tree = new Set(); on = []; says.tell("Click any vertex to start."); show(); };
  box.append(host, says, nums, el("div", {class: "bar"}, auto, button("Start over", start))); start(); tree.add("A"); say("The tree begins with A."); show();
}

/* ---------- 14.8 Prim's algorithm, in two versions ---------- */
{
  const box = lab("lab-pcode"), W = N.map(a => N.map(b => { const e = EDGES.find(x => x.includes(a) && x.includes(b)); return a !== b && e ? e[2] : 0; })); let start = 0; const edge = (a, b) => EDGES.findIndex(e => e.includes(N[a]) && e.includes(N[b]) && a !== b);
  const HEAP = "class Edge { int weight; int from; int to; Edge(int w, int f, int t) { weight = w; from = f; to = t; } }\nclass EdgeHeap { Edge[] items = new Edge[40]; int size = 0; boolean isEmpty() { return size == 0; } void add(int w, int f, int t) { Edge e = new Edge(w, f, t); int i = size++; while (i > 0 && items[(i - 1) / 2].weight > w) { items[i] = items[(i - 1) / 2]; i = (i - 1) / 2; } items[i] = e; } Edge removeMin() { Edge min = items[0]; Edge e = items[--size]; items[size] = null; if (size == 0) return min; int i = 0; while (2 * i + 1 < size) { int c = 2 * i + 1; if (c + 1 < size && items[c + 1].weight < items[c].weight) c++; if (e.weight <= items[c].weight) break; items[i] = items[c]; i = c; } items[i] = e; return min; } }";
  const SRC = {array: `static int prim(int[][] weight, int start) {
    int n = weight.length;
    boolean[] inTree = new boolean[n];
    int[] cost = manyOf(n, 999);    // lightest known edge
    int[] from = new int[n];        // where it comes from
    cost[start] = 0;
    int total = 0;
    for (int step = 0; step < n; step++) {
        int v = lightest(cost, inTree);
        inTree[v] = true;
        total += cost[v];
        for (int w = 0; w < n; w++) {
            int x = weight[v][w];
            if (x > 0 && !inTree[w] && x < cost[w]) {
                cost[w] = x;        // a better connection
                from[w] = v;
            }
        }
    }
    return total;
}`, heap: `static int prim(int[][] weight, int start) {
    boolean[] inTree = new boolean[weight.length];
    EdgeHeap heap = new EdgeHeap();
    heap.add(0, start, start);
    int total = 0;
    while (!heap.isEmpty()) {
        Edge edge = heap.removeMin();
        int v = edge.to;
        if (inTree[v]) continue;    // too late, ignore it
        inTree[v] = true;
        total += edge.weight;
        for (int w = 0; w < weight.length; w++) {
            if (weight[v][w] > 0 && !inTree[w]) {
                heap.add(weight[v][w], v, w);
            }
        }
    }
    return total;
}`};
  const P = programs(box, {id: "pcode", label: "To find the lightest edge, use", options: [["array", "An array"], ["heap", "A heap"]]}, k => ({id: "pcode-run", method: "prim", source: SRC[k], quiet: ["EdgeHeap", "Edge"], args: () => [W, start], speed: 350, prelude: k === "heap" ? HEAP : "static int[] manyOf(int n, int x) { int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = x; return a; }\nstatic int lightest(int[] cost, boolean[] inTree) { int best = -1; for (int i = 0; i < cost.length; i++) if (!inTree[i] && (best < 0 || cost[i] < cost[best])) best = i; return best; }",
    controls: choice({id: "pcode-s", label: "Start at", options: N.map((v, i) => [String(i), v]), value: String(start), onchange(v) { start = +v; P.reload(); }}),
    draw(stage, {snap, end, run, at}) {
      const v = end ? vars(run.trace[run.trace.length - 1]) : vars(snap), inT = v.inTree || Array(8).fill(false), host = el("div"), done = [], wait = [], id = r => { const o = snap.heap.find(q => q.id === r.id); return Object.fromEntries(o.fields.map(q => [q.name, q.value])); }; let items = [];
      if (k === "array") inT.forEach((x, i) => { if (i !== start && v.from) { const j = edge(v.from[i], i); if (x) done.push(j); else if (v.cost[i] < 999) wait.push(j); } });
      else { let was = Array(8).fill(false); for (const t of run.trace.slice(0, end ? undefined : at + 1)) { const x = vars(t); if (x.inTree && x.edge) x.inTree.forEach((y, i) => { if (y && !was[i] && i !== start) { const o = t.heap.find(q => q.id === x.edge.id), f = Object.fromEntries(o.fields.map(q => [q.name, q.value])); done.push(edge(f.from, f.to)); } }); if (x.inTree) was = x.inTree; }
        const h = snap.heap.find(o => o.cls === "EdgeHeap" && o.live); if (h && !end) { const f = Object.fromEntries(h.fields.map(q => [q.name, q.value])); items = f.items.items.slice(0, f.size).filter(Boolean).map(id).sort((a, b) => a.weight - b.weight); items.forEach(e => { if (e.from !== e.to) wait.push(edge(e.from, e.to)); }); } }
      graph(host, CLOSE).show({v: NEAR, e: EDGES}, {v: Object.fromEntries(N.map((n, i) => [n, !end && i === v.v ? "hot" : inT[i] ? "done" : ""])), e: Object.fromEntries(range(12).map(i => [i, done.includes(i) ? "done" : wait.includes(i) ? "on" : "dim"]))});
      stage.replaceChildren(host, k === "array" ? v.cost ? table(["", ...N], [["cost", ...v.cost.map((c, i) => inT[i] ? "✓" : c === 999 ? "–" : c)], ["from", ...(v.from || Array(8).fill(0)).map((f, i) => i !== start && v.cost[i] < 999 ? N[f] : "")]], "num compact") : el("div") : lane("In the heap, sorted for reading", items.map(e => e.from === e.to ? `${N[e.to]} 0` : `${N[e.from]}-${N[e.to]} ${e.weight}`)), stats([[v.total || 0, "total"]])); },
    say: k === "array" ? {4: "No vertex has a connection yet. 999 stands for infinity.", 6: v => `${N[v.start]} costs nothing. This is where we begin.`, 8: "Is there still a vertex outside?", 9: "Which vertex outside the tree has the smallest cost?", 10: v => `It is ${N[v.v]}. It joins the tree.`, 11: v => `Its edge has weight ${v.cost[v.v]}.`, 12: v => `Now look at the edges of ${N[v.v]}.`, 14: v => !v.x ? `There is no edge to ${N[v.w]}.` : v.inTree[v.w] ? `${N[v.w]} is in the tree already.` : v.x < v.cost[v.w] ? `The edge to ${N[v.w]} has weight ${v.x}. That is better than ${v.cost[v.w] === 999 ? "nothing" : v.cost[v.w]}.` : `The edge to ${N[v.w]} has weight ${v.x}. ${N[v.w]} already has one with weight ${v.cost[v.w]}.`, 15: v => `Remember the weight ${v.x} for ${N[v.w]}.`, 16: v => `And remember that it comes from ${N[v.v]}.`}
      : {4: v => `An edge of weight 0 brings us to ${N[v.start]}.`, 6: "Is there anything left in the heap?", 7: "Take out the lightest edge.", 8: "Where does it lead?", 9: v => v.inTree[v.v] ? `${N[v.v]} is in the tree already. Ignore this edge.` : `${N[v.v]} is new.`, 10: v => `${N[v.v]} joins the tree.`, 11: "Add the weight of this edge.", 12: v => `Look at the edges of ${N[v.v]}.`, 13: v => !v.weight[v.v][v.w] ? `There is no edge to ${N[v.w]}.` : v.inTree[v.w] ? `${N[v.w]} is in the tree already.` : `${N[v.w]} isn't in the tree yet.`, 14: v => `Put the edge to ${N[v.w]} into the heap.`},
    summary: ({run}) => `The total is ${run.text}, no matter where you start.`}));
}

/* ---------- 14.9 and 14.10 Points on a map ---------- */
const cloud = (n, W, H, make) => { const P = []; for (let k = 0; P.length < n && k < 4000; k++) { const p = make ? make(P.length) : [rand(14, W - 14), rand(14, H - 14)]; if (p[0] > 10 && p[0] < W - 10 && p[1] > 10 && p[1] < H - 10 && P.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 13)) P.push(p); } return P; }, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const byKruskal = P => { const u = finder(range(P.length)), all = []; P.forEach((p, i) => { for (let j = 0; j < i; j++) all.push([i, j, far(p, P[j])]); }); return all.sort((a, b) => a[2] - b[2]).filter(([a, b]) => u.join(a, b)); };
const byPrim = P => { const n = P.length, cost = Array(n).fill(Infinity), from = Array(n).fill(0), inT = Array(n).fill(false), out = []; cost[0] = 0; for (let s = 0; s < n; s++) { let v = -1; for (let i = 0; i < n; i++) if (!inT[i] && (v < 0 || cost[i] < cost[v])) v = i; inT[v] = true; if (s) out.push([from[v], v, cost[v]]); for (let w = 0; w < n; w++) if (!inT[w] && far(P[v], P[w]) < cost[w]) { cost[w] = far(P[v], P[w]); from[w] = v; } } return out; };
const drawCloud = (host, P, E, W, H, tint) => { const s = svg("svg", {viewBox: `0 0 ${W} ${H}`, class: "cloud14", role: "img", "aria-label": `${P.length} points and ${E.length} edges`}); E.forEach(([a, b], i) => s.append(svg("path", {d: `M${P[a]}L${P[b]}`, class: i === E.length - 1 && !tint ? "last" : ""}))); P.forEach((p, i) => s.append(svg("circle", {cx: p[0], cy: p[1], r: 5, style: tint ? `fill:${tint[i]};stroke:none` : null}))); host.replaceChildren(s); };
{
  const box = lab("lab-grow"), a = el("div", {class: "canvas"}), b = el("div", {class: "canvas"}), says = verdict(), W = 340, H = 280; let P, K, R, at = 0, timer = 0;
  const range1 = el("input", {type: "range", id: "grow-k", min: 0, "aria-label": "Edges", oninput() { stop(); at = +range1.value; show(); }}), stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; };
  function show() { drawCloud(a, P, K.slice(0, at), W, H); drawCloud(b, P, R.slice(0, at), W, H); range1.value = at; const len = E => fmt(Math.round(E.slice(0, at).reduce((t, e) => t + e[2], 0))); says.tell(at === K.length ? `Both have ${at} edges and the same total length, ${len(K)}. It is the same tree.` : at ? `${count(at, "edge")} each. Kruskal has ${count(P.length - at, "separate part")} and a total length of ${len(K)}. Prim has a single tree, and its length is ${len(R)}.` : "Press Play, or drag the slider.", at === K.length ? "win" : ""); }
  const play = button("Play", () => { if (timer) return stop(); if (at === K.length) at = 0; play.textContent = "Pause"; timer = setInterval(() => { if (!box.isConnected || at >= K.length) return stop(); at++; show(); }, 90); }, {class: "main"}), fresh = () => { stop(); P = cloud(60, W, H); K = byKruskal(P); R = byPrim(P); range1.max = K.length; at = 0; show(); };
  box.append(el("div", {class: "pair"}, el("div", {}, el("h4", {}, "Kruskal"), a), el("div", {}, el("h4", {}, "Prim"), b)), says, el("div", {class: "bar"}, play, button("New points", fresh), range1)); fresh(); at = 25; show();
}
{
  const box = lab("lab-clusters"), host = el("div", {class: "canvas"}), says = el("p", {class: "says", role: "status"}), W = 560, H = 290; let P, K, k = 3;
  function show() { const E = K.slice(0, P.length - k), u = finder(range(P.length)); E.forEach(([a, b]) => u.join(a, b)); const size = new Map(); P.forEach((_, i) => size.set(u.find(i), (size.get(u.find(i)) || 0) + 1)); const order = [...size.keys()].sort((a, b) => size.get(b) - size.get(a)); drawCloud(host, P, E, W, H, P.map((_, i) => { const r = order.indexOf(u.find(i)); return r < 7 ? TINT(r) : "var(--soft)"; })); const gap = K[P.length - k]; says.textContent = `${count(k, "group")} with ${join(order.slice(0, 7).map(r => String(size.get(r))))}${order.length > 7 ? " and more" : ""} points. ${gap && k > 1 ? `The next edge would be ${Math.round(gap[2])} long and would merge two groups.` : "Everything is connected."}`; }
  const fresh = () => { const C = []; while (C.length < 3) { const c = [rand(80, W - 80), rand(70, H - 70)]; if (C.every(q => far(c, q) > 165)) C.push(c); if (Math.random() < .02) C.length = 0; } P = cloud(66, W, H, i => { const c = C[i % 3], r = 62 * Math.sqrt(Math.random()), t = Math.random() * 6.3; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; }); K = byKruskal(P); show(); };
  box.append(slider({id: "clusters-k", label: "Stop when this many parts are left:", min: 1, max: 12, value: k, show: String, oninput(v) { k = v; show(); }}), host, says, el("div", {class: "bar"}, button("Other points", fresh))); fresh();
}

/* ---------- 14.11 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, FIND = "static int find(int[] parent, int x) { while (parent[x] != x) x = parent[x]; return x; }\nstatic int[] alone(int n) { int[] p = new int[n]; for (int i = 0; i < n; i++) p[i] = i; return p; }";
  const GR = {map: [8, EDGES.map(e => [num(e[0]), num(e[1]), e[2]])], tri: [3, [[0, 1, 2], [1, 2, 2], [0, 2, 3]]], chain: [4, [[2, 3, 1], [0, 1, 5], [1, 2, 7]]], five: [5, [[0, 1, 1], [1, 2, 2], [0, 2, 2], [2, 3, 4], [3, 4, 5], [2, 4, 6]]], one: [1, []]}, NAME = {map: "the map with 8 vertices", tri: "a triangle", chain: "a chain of 4", five: "5 vertices, 6 edges", one: "a single vertex"};
  const plain = g => ({v: g === "map" ? Object.fromEntries(N.map((n, i) => [i, POS[n].map(x => x * .62)])) : GR[g][0] === 1 ? {0: [150, 95]} : ring(range(GR[g][0]), 160, 98, 72), e: GR[g][1].map(e => [String(e[0]), String(e[1]), e[2]])}), low = g => { const G = plain(g); return weigh(G, kruskal(G)); }, call = g => `${GR[g][0]}, ${[0, 1, 2].map(k => arr(GR[g][1].map(e => e[k]))).join(", ")}`;
  const picture = (m, snap, t) => { if (t.g) graph(m, {w: 320, h: 195, max: 380}).show(plain(t.g), t.on ? {e: Object.fromEntries(t.on.map(i => [i, "on"]))} : t.v !== undefined ? {v: Object.fromEntries(t.v.map(i => [i, "done"]))} : {}); };
  practice(lab("lab-write"), {id: "ch14", prelude: FIND, picture, tasks: [
    {key: "kruskal", name: "Kruskal", ask: "Edge i connects a[i] and b[i] and weighs weight[i]. The edges are sorted by weight, and the n vertices are connected. Return the weight of the minimum spanning tree. alone(n) creates a parent array where everyone is a root, and find(parent, x) is ready to use.", stub: "static int kruskal(int n, int[] a, int[] b, int[] weight) {\n    int[] parent = alone(n);\n\n    return 0;\n}", answer: "static int kruskal(int n, int[] a, int[] b, int[] weight) {\n    int[] parent = alone(n);\n    int total = 0;\n    for (int i = 0; i < weight.length; i++) {\n        int ra = find(parent, a[i]);\n        int rb = find(parent, b[i]);\n        if (ra != rb) {\n            parent[ra] = rb;\n            total += weight[i];\n        }\n    }\n    return total;\n}", note: "You could also stop as soon as n - 1 edges have been kept.", tests: ["tri", "chain", "five", "map", "one"].map(g => ({g, show: NAME[g], code: `return "" + kruskal(${call(g)});`, want: String(low(g))}))},
    {key: "span", name: "Is it a spanning tree?", ask: "The chosen edges connect a[i] and b[i]. Return true if they form a spanning tree of the vertices 0 to n - 1.", stub: "static boolean isSpanningTree(int n, int[] a, int[] b) {\n\n    return false;\n}", answer: "static boolean isSpanningTree(int n, int[] a, int[] b) {\n    if (a.length != n - 1) return false;\n    int[] parent = alone(n);\n    for (int i = 0; i < a.length; i++) {\n        int ra = find(parent, a[i]);\n        int rb = find(parent, b[i]);\n        if (ra == rb) return false;    // a cycle\n        parent[ra] = rb;\n    }\n    return true;\n}", note: "With n - 1 edges and no cycle, everything has to be connected.", tests: [["five", [0, 1, 3, 4]], ["five", [0, 1, 2, 4]], ["five", [0, 1, 3]], ["tri", [0, 1, 2]], ["one", []]].map(([g, on]) => ({g, on, show: `edges ${on.map(i => GR[g][1][i].slice(0, 2).join("-")).join(", ") || "none"} in ${NAME[g]}`, code: `return "" + isSpanningTree(${GR[g][0]}, ${arr(on.map(i => GR[g][1][i][0]))}, ${arr(on.map(i => GR[g][1][i][1]))});`, want: String(on.length === GR[g][0] - 1 && parts(plain(g), i => !on.includes(i)).length === 1)}))},
    {key: "cross", name: "Lightest way out", ask: "Edge i connects a[i] and b[i]. Return the index of the lightest edge with exactly one end in the tree, or -1 if there is none. This is one step of Prim's algorithm.", stub: "static int lightest(boolean[] inTree, int[] a, int[] b, int[] weight) {\n\n    return -1;\n}", answer: "static int lightest(boolean[] inTree, int[] a, int[] b, int[] weight) {\n    int best = -1;\n    for (int i = 0; i < weight.length; i++) {\n        if (inTree[a[i]] != inTree[b[i]]) {\n            if (best < 0 || weight[i] < weight[best]) best = i;\n        }\n    }\n    return best;\n}", note: "On two booleans, != means: exactly one of them is true.", tests: [["five", [0]], ["five", [0, 1, 2]], ["tri", [2]], ["five", [0, 1, 2, 3, 4]], ["map", [0, 1]]].map(([g, v]) => { const E = GR[g][1], ok = E.map((e, i) => i).filter(i => v.includes(E[i][0]) !== v.includes(E[i][1])); return {g, v, show: `tree {${v.join(", ")}} in ${NAME[g]}`, code: `return "" + lightest(new boolean[]{${range(GR[g][0]).map(i => v.includes(i)).join(", ")}}, ${[0, 1, 2].map(k => arr(E.map(e => e[k]))).join(", ")});`, want: String(ok.length ? ok.reduce((x, y) => E[y][2] < E[x][2] ? y : x) : -1)}; })},
    {key: "budget", name: "Groups on a budget", ask: "The edges are sorted by weight. Run Kruskal's algorithm, but ignore all edges that weigh more than limit. Return how many separate parts are left.", stub: "static int partsLeft(int n, int[] a, int[] b, int[] weight, int limit) {\n    int[] parent = alone(n);\n\n    return n;\n}", answer: "static int partsLeft(int n, int[] a, int[] b, int[] weight, int limit) {\n    int[] parent = alone(n);\n    int count = n;\n    for (int i = 0; i < weight.length && weight[i] <= limit; i++) {\n        int ra = find(parent, a[i]);\n        int rb = find(parent, b[i]);\n        if (ra != rb) {\n            parent[ra] = rb;\n            count--;\n        }\n    }\n    return count;\n}", note: "This is clustering: everything that is linked by short steps ends up in the same group.", tests: [["map", 2], ["map", 4], ["five", 10], ["five", 0], ["chain", 5]].map(([g, l]) => ({g, show: `limit ${l} in ${NAME[g]}`, code: `return "" + partsLeft(${call(g)}, ${l});`, want: String(parts(plain(g), i => GR[g][1][i][2] > l).length)}))},
  ]});
}

Book.start();
})();

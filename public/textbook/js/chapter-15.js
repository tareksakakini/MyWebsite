/* Chapter 15: Shortest Path. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, table, lane, vars, calm, stepper, programs, practice, graph, nextTo, parts, ring} = Book;
const range = n => Array.from({length: n}, (_, i) => i), show8 = x => x === Infinity ? "∞" : String(x).replace("-", "−"), from2 = l => Object.fromEntries(l);
const verdict = () => { const p = el("p", {class: "verdict", role: "status"}); p.tell = (t, c = "") => { p.className = "verdict " + c; p.textContent = t; }; return p; };
/* the two example graphs: a small one, and the one of the last chapter */
const SMALL = {v: {A: [55, 150], B: [215, 54], C: [220, 160], D: [160, 282], E: [375, 175]}, e: [["A", "B", 4], ["A", "C", 1], ["A", "D", 4], ["B", "C", 2], ["C", "D", 6], ["C", "E", 1], ["D", "E", 1]]}, SMALLBOX = {w: 430, h: 330, max: 470, noteUp: ["B"]};
const LARGE = {v: {A: [45, 145], B: [140, 40], C: [205, 148], D: [310, 42], E: [140, 255], F: [375, 150], G: [325, 258], H: [470, 235]}, e: [["A", "B", 1], ["G", "H", 1], ["C", "F", 2], ["F", "G", 3], ["C", "D", 4], ["F", "H", 4], ["E", "G", 5], ["D", "F", 6], ["C", "E", 6], ["A", "E", 7], ["B", "D", 8], ["B", "C", 9]]}, LARGEBOX = {w: 515, h: 305};
const GRAPHS = {small: ["The small graph, from A", SMALL, SMALLBOX, "A"], large: ["The larger graph, from B", LARGE, LARGEBOX, "B"]};
/* Dijkstra on a drawn graph: distances, previous vertices, the edge used, and the order; a known vertex never changes */
function shortest(G, s, {directed = false, skip = () => false} = {}) {
  const N = Object.keys(G.v), dist = from2(N.map(n => [n, Infinity])), from = {}, via = {}, known = []; dist[s] = 0;
  for (;;) { const v = N.filter(n => !known.includes(n) && dist[n] < Infinity).reduce((a, b) => a === null || dist[b] < dist[a] ? b : a, null); if (v === null) break; known.push(v); for (const [w, i] of nextTo(G, v, directed)) if (!skip(i) && !known.includes(w) && dist[v] + G.e[i][2] < dist[w]) { dist[w] = dist[v] + G.e[i][2]; from[w] = v; via[w] = i; } }
  return {dist, from, via, known};
}
const pathTo = (from, v) => { const p = [v]; while (from[p[0]]) p.unshift(from[p[0]]); return p; }, edgesTo = (R, v) => { const out = []; while (R.from[v]) { out.push(R.via[v]); v = R.from[v]; } return out; };
/* the minimum spanning tree as edge indexes, and the same search on the tree alone */
const mst = G => { const p = from2(Object.keys(G.v).map(n => [n, n])), find = x => { while (p[x] !== x) x = p[x]; return x; }; return G.e.map((e, i) => [e[2], i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).filter(([, i]) => { const a = find(G.e[i][0]), b = find(G.e[i][1]); p[a] = b; return a !== b; }).map(q => q[1]); };
const TREE = mst(LARGE), sum = (G, l) => l.reduce((t, i) => t + G.e[i][2], 0), notes = d => from2(Object.entries(d).map(([k, x]) => [k, show8(x)]));

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), P = [[90, 150], [190, 70], [200, 220], [310, 140], [420, 60], [430, 230]], on = ["02", "23", "34"]; [60, 120, 180, 240].forEach(r => g.append(svg("circle", {cx: 90, cy: 150, r, style: "fill:none;stroke:#7d8be8;stroke-width:1.5;opacity:.45"})));
  ["01", "02", "12", "13", "23", "34", "35", "25"].forEach(e => g.append(svg("path", {d: `M${P[e[0]]}L${P[e[1]]}`, pathLength: 1, class: on.includes(e) ? "" : "base"}))); P.forEach(([x, y], i) => g.append(svg("circle", {cx: x, cy: y, r: 20, style: `fill:${i === 0 || i === 4 ? "var(--pop)" : "var(--band)"};stroke:${[0, 2, 3, 4].includes(i) ? "var(--pop)" : "#7d8be8"};stroke-width:3`}))); $("opener").append(g);
}

/* ---------- 15.1 The way along the tree ---------- */
{
  const box = lab("lab-ways"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}); let a = "B", b = "D";
  const pic = graph(host, {...LARGEBOX, onpick(v) { if (a && !b && v !== a) b = v; else { a = v; b = null; } draw(); }});
  function draw() {
    if (!b) { says.tell(`From ${a}. Now click where you want to go.`); pic.show(LARGE, {v: {[a]: "hot"}, e: from2(TREE.map(i => [i, "done"]))}); return nums.replaceChildren(); }
    const T = shortest(LARGE, a, {skip: i => !TREE.includes(i)}), S = shortest(LARGE, a), te = edgesTo(T, b), se = edgesTo(S, b), x = T.dist[b], y = S.dist[b];
    pic.show(LARGE, {v: {...from2(pathTo(S.from, b).map(v => [v, "path"])), [a]: "hot", [b]: "hot"}, e: from2(range(12).map(i => [i, se.includes(i) ? "new" : te.includes(i) ? "on" : TREE.includes(i) ? "done" : "dim"]))});
    stats([[x, "along the tree"], [y, "the shortest"]], nums); says.tell(x === y ? `From ${a} to ${b}, the way along the tree is as short as possible.` : `Along the tree (${pathTo(T.from, b).join(", ")}) it takes ${x}. The shortest way (${pathTo(S.from, b).join(", ")}) only takes ${y}.`, x === y ? "win" : ""); }
  box.append(host, says, nums, el("p", {class: "small"}, "Click two vertices. The shortest way is orange. The detour along the tree is blue.")); draw();
}

/* ---------- 15.2 Relax the edges ---------- */
{
  const box = lab("lab-relax"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}); let k = "small", dist, tries, good, on;
  const G = () => GRAPHS[k][1], gain = ([a, b, x]) => dist[a] + x < dist[b] ? [a, b, x] : dist[b] + x < dist[a] ? [b, a, x] : null; let pic;
  function relax(e, i) {
    if (!G().e.some(gain)) return says.tell("Nothing can improve anymore. All distances are final.", "win"); const g = gain(e), [a, b, x] = e; tries++; on = i;
    if (g) { const old = dist[g[1]]; dist[g[1]] = dist[g[0]] + x; good++; const end = !G().e.some(gain), least = Object.keys(dist).length - 1; says.tell(`${dist[g[0]]} + ${x} = ${dist[g[1]]} is better than ${show8(old)}, so ${g[1]} improves.${end ? ` Now nothing can improve anymore. You relaxed ${count(tries, "edge")}.${tries > least ? ` In the best order, ${least} would have been enough.` : " It can't be done with fewer!"}` : ""}`, end ? "win" : ""); }
    else says.tell(dist[a] === Infinity && dist[b] === Infinity ? `We don't know a way to ${a} or ${b} yet, so this edge doesn't help now.` : `No improvement. ${dist[a] <= dist[b] ? `Over ${a}, it would take ${dist[a] + x} to get to ${b}, and we have ${dist[b]}` : `Over ${b}, it would take ${dist[b] + x} to get to ${a}, and we have ${dist[a]}`} already.`); draw(); }
  function draw() { pic.show(G(), {v: from2(Object.keys(dist).map(v => [v, dist[v] === 0 ? "hot" : dist[v] < Infinity ? "path" : ""])), note: notes(dist), e: on === null ? {} : {[on]: "new"}}); stats([[tries, "edges relaxed"], [good, "improvements"]], nums); }
  function start() { dist = from2(Object.keys(G().v).map(v => [v, Infinity])); dist[GRAPHS[k][3]] = 0; tries = good = 0; on = null; host.replaceChildren(); pic = graph(host, {...GRAPHS[k][2], onedge: relax}); says.tell(`The numbers beside the vertices are the best distances from ${GRAPHS[k][3]} we know so far. Click an edge to relax it.`); draw(); }
  box.append(choice({id: "relax-k", label: "Graph", options: Object.entries(GRAPHS).map(([a, b]) => [a, b[0]]), value: k, onchange(v) { k = v; start(); }}), host, says, nums, el("div", {class: "bar"}, button("Start over", start))); start();
}

/* ---------- 15.3 Dijkstra's algorithm by hand ---------- */
{
  const box = lab("lab-dijkstra"), host = el("div"), says = verdict(), sums = el("ul", {class: "sums15"}), out = el("div"); let k = "small", dist, from, via, known, pic;
  const G = () => GRAPHS[k][1], N = () => Object.keys(G().v), open = () => N().filter(v => !known.includes(v)), best = () => Math.min(...open().map(v => dist[v]));
  function take(v) {
    if (known.includes(v)) return says.tell(`${v} is known already. Its distance ${dist[v]} is final.`); if (dist[v] > best()) return says.tell(dist[v] === Infinity ? `We don't know any way to ${v} yet. Look for the smallest distance.` : `${v} has the distance ${dist[v]}, but there is a vertex that isn't known with ${best()}.`, "bad");
    known.push(v); const lines = []; for (const [w, i] of nextTo(G(), v)) { const x = G().e[i][2], t = dist[v] + x; if (known.includes(w)) continue; const ok = t < dist[w]; lines.push([ok, `To ${w}: ${dist[v]} + ${x} = ${t}. ${ok ? dist[w] === Infinity ? "This is the first way to get there." : `That is better than ${dist[w]}.` : `That is not better than ${dist[w]}.`}`]); if (ok) { dist[w] = t; from[w] = v; via[w] = i; } }
    const end = !open().length; says.tell(end ? `${v} was the last one. All distances from ${GRAPHS[k][3]} are final.` : `${v} is known now, with the distance ${dist[v]}. ${lines.length ? "We relaxed its edges." : "It has no edges to new vertices."} Who is next?`, end ? "win" : ""); draw(v, lines); }
  function draw(v, lines = []) {
    const on = Object.values(via); pic.show(G(), {v: from2(N().map(n => [n, n === v ? "hot" : known.includes(n) ? "done" : ""])), note: notes(dist), noteCls: from2(known.map(n => [n, "good"])), e: from2(G().e.map((e, i) => [i, on.includes(i) ? known.includes(e[0]) && known.includes(e[1]) ? "done" : "on" : known.includes(e[0]) && known.includes(e[1]) ? "dim" : ""]))});
    sums.replaceChildren(...lines.map(([ok, t]) => el("li", {class: ok ? "good" : ""}, t))); out.replaceChildren(table(["", ...N()], [["distance", ...N().map(n => show8(dist[n]))], ["best path", ...N().map(n => dist[n] === Infinity ? "" : pathTo(from, n).join(" "))], ["known", ...N().map(n => known.includes(n) ? "✓" : "")]], "num compact")); step.disabled = !open().length; }
  const step = button("Do the next step", () => take(open().find(v => dist[v] === best())));
  function start() { dist = from2(N().map(v => [v, Infinity])); dist[GRAPHS[k][3]] = 0; from = {}; via = {}; known = []; host.replaceChildren(); pic = graph(host, {...GRAPHS[k][2], onpick: take}); says.tell("Click the vertex with the smallest distance that isn't known yet."); draw(); }
  box.append(choice({id: "dijkstra-k", label: "Graph", options: Object.entries(GRAPHS).map(([a, b]) => [a, b[0]]), value: k, onchange(v) { k = v; start(); }}), host, says, sums, out, el("div", {class: "bar"}, step, button("Start over", start))); start();
}

/* ---------- 15.4 Two trees for two jobs ---------- */
{
  const box = lab("lab-tree"), host = el("div"), says = el("p", {class: "says", role: "status"}), nums = el("div", {class: "stats"}); let s = "B", k = "path"; const pic = graph(host, {...LARGEBOX, onpick(v) { s = v; draw(); }});
  function draw() { const S = shortest(LARGE, s), T = shortest(LARGE, s, {skip: i => !TREE.includes(i)}), R = k === "path" ? S : T, on = Object.values(R.via), all = d => Object.values(d).reduce((a, b) => a + b, 0); pic.show(LARGE, {v: from2(Object.keys(LARGE.v).map(v => [v, v === s ? "hot" : ""])), note: notes(R.dist), e: from2(range(12).map(i => [i, on.includes(i) ? k === "path" ? "new" : "done" : "dim"]))});
    stats([[sum(LARGE, on), "to build this tree"], [all(R.dist), `for all ways from ${s} together`]], nums); says.textContent = k === "path" ? `This tree contains a shortest path from ${s} to every vertex. As a road network, it costs ${sum(LARGE, on)}. The minimum spanning tree costs 23.` : `This tree is the cheapest to build. But from ${s}, the ways to all others add up to ${all(T.dist)}. With the shortest path tree, it would be ${all(S.dist)}.`; }
  box.append(choice({id: "tree-k", label: "Show the", options: [["path", "Shortest path tree"], ["mst", "Minimum spanning tree"]], value: k, onchange(v) { k = v; draw(); }}), host, nums, says, el("p", {class: "small"}, "Click a vertex to start from there.")); draw();
}

/* ---------- 15.5 Dijkstra's algorithm, in two versions ---------- */
const FILL = "static int[] manyOf(int n, int x) { int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = x; return a; }", fields = o => from2(o.fields.map(q => [q.name, q.value])), inf = x => x === 999 ? "∞" : String(x).replace("-", "−");
{
  const box = lab("lab-code"), N = Object.keys(SMALL.v), W = N.map(a => N.map(b => { const e = SMALL.e.find(x => x.includes(a) && x.includes(b)); return a !== b && e ? e[2] : 0; })), edge = (a, b) => SMALL.e.findIndex(e => e.includes(N[a]) && e.includes(N[b]) && a !== b), NEAR = {v: {A: [40, 140], B: [165, 54], C: [170, 150], D: [118, 262], E: [300, 165]}, e: SMALL.e}; let start = 0;
  const HEAP = "class Entry { int dist; int vertex; Entry(int d, int v) { dist = d; vertex = v; } }\nclass MinHeap { Entry[] items = new Entry[40]; int size = 0; boolean isEmpty() { return size == 0; } void add(int d, int v) { Entry e = new Entry(d, v); int i = size++; while (i > 0 && items[(i - 1) / 2].dist > d) { items[i] = items[(i - 1) / 2]; i = (i - 1) / 2; } items[i] = e; } Entry removeMin() { Entry min = items[0]; Entry e = items[--size]; items[size] = null; if (size == 0) return min; int i = 0; while (2 * i + 1 < size) { int c = 2 * i + 1; if (c + 1 < size && items[c + 1].dist < items[c].dist) c++; if (e.dist <= items[c].dist) break; items[i] = items[c]; i = c; } items[i] = e; return min; } }";
  const SRC = {array: `static int[] dijkstra(int[][] weight, int start) {
    int n = weight.length;
    int[] dist = manyOf(n, 999);     // 999 is infinity
    int[] from = manyOf(n, -1);
    boolean[] known = new boolean[n];
    dist[start] = 0;
    for (int step = 0; step < n; step++) {
        int v = closest(dist, known);
        if (dist[v] == 999) break;   // can't be reached
        known[v] = true;
        for (int w = 0; w < n; w++) {
            int x = weight[v][w];
            if (x > 0 && dist[v] + x < dist[w]) {
                dist[w] = dist[v] + x;
                from[w] = v;
            }
        }
    }
    return dist;
}`, heap: `static int[] dijkstra(int[][] weight, int start) {
    int n = weight.length;
    int[] dist = manyOf(n, 999);     // 999 is infinity
    int[] from = manyOf(n, -1);
    boolean[] known = new boolean[n];
    dist[start] = 0;
    MinHeap heap = new MinHeap();
    heap.add(0, start);
    while (!heap.isEmpty()) {
        int v = heap.removeMin().vertex;
        if (known[v]) continue;      // an old entry
        known[v] = true;
        for (int w = 0; w < n; w++) {
            int x = weight[v][w];
            if (x > 0 && dist[v] + x < dist[w]) {
                dist[w] = dist[v] + x;
                from[w] = v;
                heap.add(dist[w], w);
            }
        }
    }
    return dist;
}`};
  const edges = v => !v.x ? `There is no edge from ${N[v.v]} to ${N[v.w]}.` : v.dist[v.v] + v.x < v.dist[v.w] ? `${v.dist[v.v]} + ${v.x} is less than ${inf(v.dist[v.w])}. A better way to ${N[v.w]}!` : `${v.dist[v.v]} + ${v.x} isn't less than ${v.dist[v.w]}. Nothing changes for ${N[v.w]}.`, better = v => `Now ${N[v.w]} has the distance ${v.dist[v.v] + v.x}.`;
  const P = programs(box, {id: "code", label: "To find the closest vertex, use", options: [["array", "An array"], ["heap", "A heap"]]}, k => ({id: "code-run", method: "dijkstra", source: SRC[k], quiet: ["MinHeap", "Entry"], args: () => [W, start], speed: 400, prelude: FILL + "\n" + (k === "heap" ? HEAP : "static int closest(int[] dist, boolean[] known) { int best = -1; for (int i = 0; i < dist.length; i++) if (!known[i] && (best < 0 || dist[i] < dist[best])) best = i; return best; }"),
    controls: choice({id: "code-s", label: "Start at", options: N.map((v, i) => [String(i), v]), value: String(start), onchange(v) { start = +v; P.reload(); }}),
    draw(stage, {snap, end, run}) {
      const v = end ? vars(run.trace[run.trace.length - 1]) : vars(snap), dist = v.dist || Array(5).fill(999), from = v.from || Array(5).fill(-1), known = v.known || Array(5).fill(false), host = el("div"), best = from.map((f, i) => f < 0 ? -1 : edge(f, i));
      graph(host, {w: 342, h: 308, max: 420, noteUp: ["B"]}).show(NEAR, {v: from2(N.map((n, i) => [n, !end && i === v.v ? "hot" : known[i] ? "done" : ""])), note: from2(N.map((n, i) => [n, inf(dist[i])])), noteCls: from2(N.map((n, i) => [n, known[i] ? "good" : ""])), e: from2(SMALL.e.map((e, i) => [i, !end && v.w !== undefined && v.v !== undefined && i === edge(v.v, v.w) ? "new" : best.includes(i) ? "done" : ""]))});
      const h = k === "heap" && !end && snap.heap.find(o => o.cls === "MinHeap" && o.live); let items = []; if (h) { const f = fields(h); items = f.items.items.slice(0, f.size).filter(Boolean).map(r => fields(snap.heap.find(q => q.id === r.id))).sort((a, b) => a.dist - b.dist); }
      stage.replaceChildren(host, table(["", ...N], [["dist", ...dist.map(inf)], ["from", ...from.map(f => f < 0 ? "" : N[f])], ["known", ...known.map(x => x ? "✓" : "")]], "num compact"), k === "heap" ? lane("In the heap, sorted for reading", items.map(e => `${N[e.vertex]} ${e.dist}`)) : ""); },
    say: k === "array" ? {3: "At first, we don't know any way.", 6: v => `${N[v.start]} is the start.`, 7: "Is there still a vertex to do?", 8: "Which vertex that isn't known has the smallest distance?", 9: v => `It is ${N[v.v]}, with ${inf(v.dist[v.v])}.`, 10: v => `${N[v.v]} is known now. ${v.dist[v.v]} is final.`, 11: v => `Look at the edges of ${N[v.v]}.`, 13: edges, 14: better, 15: v => `And the way there comes from ${N[v.v]}.`, 19: "All distances are final."}
      : {3: "At first, we don't know any way.", 8: v => `Begin with ${N[v.start]} and the distance 0.`, 9: "Is there anything left in the heap?", 10: "Take out the entry with the smallest distance.", 11: v => v.known[v.v] ? `${N[v.v]} is known already. This is an old entry, so ignore it.` : `${N[v.v]} isn't known yet.`, 12: v => `${N[v.v]} is known now. ${v.dist[v.v]} is final.`, 13: v => `Look at the edges of ${N[v.v]}.`, 15: edges, 16: better, 17: v => `And the way there comes from ${N[v.v]}.`, 18: v => `Put ${N[v.w]} into the heap with its new distance. An older entry may stay there.`, 22: "The heap is empty. All distances are final."},
    summary: () => { const R = shortest(SMALL, N[start]); return `The distances from ${N[start]}: ${join(N.map(n => `${n} ${R.dist[n]}`))}.`; }}));
}

/* ---------- 15.6 Array or heap? ---------- */
{
  const box = lab("lab-costs"), out = el("div", {class: "race15"}), says = el("p", {class: "says", role: "status"}), KIND = {road: ["A road map, 4 edges each", 4], friends: ["Friends, 200 each", 200], all: ["Everyone with everyone", Infinity]}; let k = "road", p = 4;
  const time = s => s < 1e-3 ? "less than a millisecond" : s < 1 ? `${fmt(Math.round(s * 1000))} ms` : s < 120 ? `${fmt(+s.toPrecision(2))} seconds` : s < 7200 ? `${Math.round(s / 60)} minutes` : s < 172800 ? `${Math.round(s / 3600)} hours` : `${fmt(Math.round(s / 86400))} days`;
  function draw() { const n = Math.round(10 ** p), d = Math.min(KIND[k][1], n - 1), E = n * d / 2, a = n * n, h = 2 * E * Math.log2(n), top = Math.max(a, h), q = a / h; out.replaceChildren(...[["Array, V²", a], ["Heap, E log V", h]].map(([t, x]) => el("div", {}, el("span", {}, t), el("i", {}, el("b", {style: `width:${Math.max(.4, x / top * 100)}%`})), el("span", {}, time(x / 1e9)))));
    says.textContent = `${fmt(n)} vertices and ${fmt(Math.round(E))} edges. ${q > 1 ? `The heap needs about ${q > 10 ? fmt(Math.round(q)) : q.toFixed(1)} times less work.` : `The array needs about ${(1 / q).toFixed(1)} times less work.`}`; }
  box.append(choice({id: "costs-k", label: "Graph", options: Object.entries(KIND).map(([a, b]) => [a, b[0]]), value: k, onchange(v) { k = v; draw(); }}), slider({id: "costs-n", label: "Vertices:", min: 2, max: 7, step: .25, value: p, show: v => fmt(Math.round(10 ** v)), oninput(v) { p = v; draw(); }}), out, says, el("p", {class: "small"}, "The times are estimates for a billion simple steps per second. A road map of Europe has roughly 20 million crossings.")); draw();
}

/* ---------- 15.7 A weight below zero ---------- */
{
  const box = lab("lab-negative"), host = el("div"), says = verdict(), out = el("div"); let w = -5, back = false; const V = {A: [60, 130], C: [225, 56], B: [225, 215], D: [390, 130]}, pic = graph(host, {w: 450, h: 285, max: 480, directed: true, noteUp: ["C"]});
  function draw() { const G = {v: V, e: [["A", "B", 2], ["A", "C", 5], ["C", "B", w], ["B", "D", 1], ...(back ? [["D", "C", 2]] : [])]}, R = shortest(G, "A", {directed: true}), t = {A: 0, B: Infinity, C: Infinity, D: Infinity}; let more = true; for (let r = 0; r < 5 && more; r++) { more = false; for (const [a, b, x] of G.e) if (t[a] + x < t[b]) { t[b] = t[a] + x; more = true; } } const cyc = more, ok = !cyc && "ABCD".split("").every(v => t[v] === R.dist[v]);
    pic.show(G, {v: {A: "hot"}, note: notes(R.dist), e: {2: w < 0 ? "new" : ""}}); out.replaceChildren(table(["", "A", "B", "C", "D"], [["Dijkstra says", ..."ABCD".split("").map(v => show8(R.dist[v]))], ["the truth", ..."ABCD".split("").map(v => cyc && v !== "A" ? "−∞" : show8(t[v]))]], "num compact"));
    says.tell(cyc ? `The cycle B, D, C has the weight 1 + 2 ${w < 0 ? "−" : "+"} ${Math.abs(w)} = ${show8(3 + w)}. Each time you go around, you win. There is no shortest path at all.` : ok ? w < 0 ? "Dijkstra's algorithm is right. It was lucky, because the edge from C to B isn't good enough to change anything." : "No weight is negative, and Dijkstra's algorithm is right." : `Dijkstra's algorithm made B known with 2, because C was farther away. But over C, it only takes 5 − ${-w} = ${show8(5 + w)}.`, ok ? "win" : "bad"); }
  box.append(slider({id: "negative-w", label: "Weight of the edge from C to B:", min: -7, max: 4, value: w, show: show8, oninput(v) { w = v; draw(); }}), choice({id: "negative-b", label: "An edge from D back to C", options: [["no", "Without"], ["yes", "With"]], value: "no", onchange(v) { back = v === "yes"; draw(); }}), host, out, says); draw();
}

/* ---------- 15.8 The Bellman-Ford algorithm ---------- */
{
  const box = lab("lab-bellman"), N = ["A", "B", "C", "D", "E"], V = {A: [40, 140], C: [130, 56], B: [130, 215], D: [225, 130], E: [305, 215]}, E = [["A", "B", 2], ["A", "C", 5], ["C", "B", -4], ["B", "D", 1], ["D", "E", 2]], ORDER = {good: [1, 0, 2, 3, 4], bad: [4, 3, 2, 1, 0]}; let k = "bad"; const L = () => ORDER[k].map(i => E[i]), num = v => N.indexOf(v);
  const S = stepper(box, {id: "bellman", method: "bellmanFord", prelude: FILL, speed: 450, args: () => [5, L().map(e => num(e[0])), L().map(e => num(e[1])), L().map(e => e[2]), 0], controls: choice({id: "bellman-k", label: "Order of the edges", options: [["bad", "Unlucky"], ["good", "Lucky"]], value: k, onchange(v) { k = v; S.restart(); }}), source: `static int[] bellmanFord(int n, int[] a, int[] b,
                         int[] weight, int start) {
    int[] dist = manyOf(n, 999);
    dist[start] = 0;
    for (int round = 1; round < n; round++) {
        for (int i = 0; i < a.length; i++) {
            if (dist[a[i]] == 999) continue;
            int d = dist[a[i]] + weight[i];
            if (d < dist[b[i]]) dist[b[i]] = d;
        }
    }
    return dist;
}`, draw(stage, {snap, end, run, at}) {
      const v = end ? vars(run.trace[run.trace.length - 1]) : vars(snap), dist = v.dist || Array(5).fill(999), host = el("div"), rows = [], g = {v: V, e: L()}; for (const t of run.trace.slice(0, end ? undefined : at + 1)) { const x = vars(t); if (x.round && x.round < 5) rows[x.round - 1] = [`round ${x.round}`, ...x.dist.map(inf)]; }
      graph(host, {w: 342, h: 275, max: 420, directed: true, noteUp: ["C"]}).show(g, {v: from2(N.map((n, i) => [n, dist[i] === 0 && i === 0 ? "hot" : dist[i] < 999 ? "path" : ""])), note: from2(N.map((n, i) => [n, inf(dist[i])])), e: !end && v.i < 5 ? {[v.i]: "new"} : {}});
      stage.replaceChildren(host, el("div", {class: "edges14 gap"}, L().map(([a, b, x], i) => el("span", {class: !end && v.i === i ? "now" : ""}, `${a}→${b}`, el("b", {}, show8(x))))), rows.length ? table(["", ...N], rows, "num compact") : ""); },
    say: {3: "At first, we don't know any way.", 4: "The start has the distance 0.", 5: v => v.round ? "Start the next round." : "Start the first round.", 6: "Go to the next edge.", 7: v => v.dist[v.a[v.i]] === 999 ? `We don't know a way to ${N[v.a[v.i]]} yet, so this edge can't help.` : `The edge from ${N[v.a[v.i]]} to ${N[v.b[v.i]]}.`, 8: v => `${inf(v.dist[v.a[v.i]])} ${v.weight[v.i] < 0 ? "−" : "+"} ${Math.abs(v.weight[v.i])}`, 9: v => v.d < v.dist[v.b[v.i]] ? `${v.d} is better than ${inf(v.dist[v.b[v.i]])}.` : `${v.d} isn't better than ${inf(v.dist[v.b[v.i]])}.`, 12: "Four rounds are enough for five vertices."},
    summary: () => k === "bad" ? "Every round got one more edge of the path A, C, B, D, E right. So all four rounds were needed." : "One round was enough this time, because each edge was relaxed after the one before it on the path. The other rounds changed nothing."});
}

/* ---------- 15.9 Find the way ---------- */
{
  const box = lab("lab-map"), host = el("div", {class: "map15"}), says = verdict(), nums = el("div", {class: "stats"}), W = 27, H = 15, COST = {g: 1, f: 4, m: 9, w: Infinity}, NAME = {g: "Grass, 1", f: "Forest, 4", m: "Mountain, 9", w: "Wall", s: "Move the start", t: "Move the goal"}, cells = []; let land, s, t, algo = "dijkstra", brush = "m", R, timer = 0, down = false;
  const at = (x, y) => y * W + x, LAND = {
    peaks() { s = at(3, 6); t = at(23, 6); return range(W * H).map(i => { const x = i % W, y = Math.floor(i / W), d = ((x - 13) / 4.6) ** 2 + ((y - 5) / 6.2) ** 2; return d < .5 ? "m" : d < 1 ? "f" : "g"; }); },
    river() { s = at(4, 12); t = at(22, 12); return range(W * H).map(i => { const x = i % W, y = Math.floor(i / W); return (x === 13 || x === 14) && y !== 2 ? "w" : x > 14 && x < 21 && y > 4 ? "f" : "g"; }); },
    maze() { const L = Array(W * H).fill("w"), go = (x, y) => { L[at(x, y)] = "g"; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => Math.random() - .5)) { const p = x + a, q = y + b; if (p > 0 && p < W - 1 && q > 0 && q < H - 1 && L[at(p, q)] === "w") { L[at(x + a / 2, y + b / 2)] = "g"; go(p, q); } } }; go(1, 1); for (let k = 0; k < 14; k++) L[at(rand(1, W - 2), rand(1, H - 2))] = "g"; s = at(1, 1); t = at(W - 2, H - 2); return L; },
    empty() { s = at(7, 7); t = at(21, 9); return Array(W * H).fill("g"); }};
  function search() { const dist = Array(W * H).fill(Infinity), steps = Array(W * H).fill(Infinity), from = Array(W * H).fill(-1), done = new Set(), open = new Set([s]), est = i => algo === "star" ? Math.abs(i % W - t % W) + Math.abs(Math.floor(i / W) - Math.floor(t / W)) : 0; dist[s] = steps[s] = 0; const key = i => algo === "bfs" ? steps[i] : dist[i] + est(i);
    while (open.size) { let v = -1; for (const i of open) if (v < 0 || key(i) < key(v) || key(i) === key(v) && est(i) < est(v)) v = i; open.delete(v); done.add(v); if (v === t) break; const x = v % W, y = Math.floor(v / W); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const p = x + a, q = y + b; if (p < 0 || q < 0 || p >= W || q >= H) continue; const w = at(p, q), c = COST[land[w]]; if (c === Infinity || done.has(w)) continue; if (algo === "bfs" ? steps[v] + 1 < steps[w] : dist[v] + c < dist[w]) { dist[w] = dist[v] + c; steps[w] = steps[v] + 1; from[w] = v; open.add(w); } } }
    const path = []; if (done.has(t)) for (let i = t; i >= 0; i = from[i]) path.push(i); return {order: [...done], path, cost: dist[t]}; }
  function paint(k) { const seen = new Set(R.order.slice(0, k)), end = k >= R.order.length, way = new Set(end ? R.path : []); cells.forEach((c, i) => { c.setAttribute("class", land[i] + (seen.has(i) ? " seen" : "") + (way.has(i) ? " way" : "") + (i === s ? " start" : i === t ? " goal" : "")); });
    if (end) { says.tell(R.path.length ? algo === "bfs" ? `The way with the fewest squares, but it costs ${R.cost}.` : `The best way costs ${R.cost}.` : "There is no way to the goal.", R.path.length ? algo === "bfs" ? "" : "win" : "bad"); stats([[R.path.length ? R.cost : "–", "cost"], [Math.max(0, R.path.length - 1), "squares on the way"], [R.order.length, "squares examined"]], nums); } else says.tell("Searching …"); }
  const stop = () => { clearInterval(timer); timer = 0; }, update = () => { stop(); R = search(); paint(Infinity); };
  const play = () => { stop(); R = search(); if (calm.matches) return paint(Infinity); let k = 0; const inc = Math.max(1, Math.round(R.order.length / 110)); timer = setInterval(() => { if (!box.isConnected) return stop(); k += inc; if (k >= R.order.length) stop(); paint(k); }, 28); };
  const pic = svg("svg", {viewBox: `0 0 ${W * 20} ${H * 20}`, role: "img", "aria-label": "A map of 27 by 15 squares with a start and a goal"}); land = LAND.peaks(); range(W * H).forEach(i => { const c = svg("rect", {x: i % W * 20 + .5, y: Math.floor(i / W) * 20 + .5, width: 19, height: 19, rx: 3}); cells.push(c); pic.append(c); }); host.append(pic);
  const put = ev => { const b = pic.getBoundingClientRect(), x = Math.floor((ev.clientX - b.left) / b.width * W), y = Math.floor((ev.clientY - b.top) / b.height * H); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = at(x, y); if (brush === "s" || brush === "t") { if (i === s || i === t) return; land[i] = land[i] === "w" ? "g" : land[i]; brush === "s" ? s = i : t = i; } else if (i === s || i === t || land[i] === brush) return; else land[i] = brush; update(); };
  pic.addEventListener("pointerdown", ev => { down = true; pic.setPointerCapture(ev.pointerId); put(ev); }); pic.addEventListener("pointermove", ev => { if (down) put(ev); }); ["pointerup", "pointercancel"].forEach(n => pic.addEventListener(n, () => { down = false; }));
  box.append(choice({id: "map-a", label: "Algorithm", options: [["dijkstra", "Dijkstra"], ["star", "A*, with a compass"], ["bfs", "BFS"]], value: algo, onchange(v) { algo = v; play(); }}), choice({id: "map-l", label: "Landscape", options: [["peaks", "Mountains"], ["river", "River with a bridge"], ["maze", "Maze"], ["empty", "Empty field"]], value: "peaks", onchange(v) { land = LAND[v](); play(); }}), host, says, nums, choice({id: "map-b", label: "Draw on the map with", options: Object.entries(NAME), value: brush, onchange(v) { brush = v; }}), el("div", {class: "bar"}, button("Play the search", play, {class: "main"}))); update();
}

/* ---------- 15.10 Cut a cable ---------- */
{
  const box = lab("lab-net"), host = el("div"), says = verdict(), out = el("div"), G = {v: {R1: [50, 150], R2: [170, 50], R3: [170, 240], R4: [290, 145], R5: [400, 50], R6: [400, 240], R7: [510, 145]}, e: [["R1", "R2", 5], ["R1", "R3", 8], ["R2", "R4", 6], ["R3", "R4", 3], ["R2", "R5", 14], ["R4", "R5", 4], ["R4", "R6", 7], ["R3", "R6", 15], ["R5", "R7", 6], ["R6", "R7", 5]]}; let me = "R1", goal = "R7", cut = [], before = null;
  const pic = graph(host, {w: 560, h: 290, onpick(v) { me = v; before = null; draw(); }, onedge(e, i) { before = route(); cut = cut.includes(i) ? cut.filter(x => x !== i) : [...cut, i]; draw(e, cut.includes(i)); }}), look = () => shortest(G, me, {skip: i => cut.includes(i)}), route = () => pathTo(look().from, goal).join(", ");
  function draw(e, gone) { const R = look(), p = pathTo(R.from, goal), on = edgesTo(R, goal), ok = R.dist[goal] < Infinity; pic.show(G, {v: {...(ok ? from2(p.map(v => [v, "path"])) : {}), [me]: "hot", [goal]: "hot"}, e: from2(G.e.map((x, i) => [i, cut.includes(i) ? "off" : on.includes(i) ? "new" : ""]))});
    const now = route(), first = e ? `The cable between ${e[0]} and ${e[1]} is ${gone ? "cut" : "repaired"}. ` : ""; says.tell(me === goal ? first + `${me} is the goal itself.` : !ok ? first + `There is no way from ${me} to ${goal} anymore.` : e && before === now ? first + `The packets from ${me} to ${goal} don't even notice.` : `${first}The packets ${e ? "now " : ""}take the way ${p.join(", ")}, in ${R.dist[goal]} ms.`, ok ? "" : "bad");
    out.replaceChildren(table(["Goal", "Send it to", "Delay"], Object.keys(G.v).filter(v => v !== me).map(v => R.dist[v] === Infinity ? [v, "–", "can't be reached"] : [v, pathTo(R.from, v)[1], `${R.dist[v]} ms`]), "compact")); title.textContent = `The table of router ${me}`; }
  const title = el("h4"); box.append(choice({id: "net-goal", label: "Send packets to", options: Object.keys(G.v).slice(1).map(v => [v, v]), value: goal, onchange(v) { goal = v; before = null; draw(); }}), host, says, title, out, el("div", {class: "bar"}, button("Repair everything", () => { cut = []; draw(); })), el("p", {class: "small"}, "Click a cable to cut it, and click it again to repair it. Click a router to see its table. The weights are delays in milliseconds.")); draw();
}

/* ---------- 15.11 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, bool = a => `new boolean[]{${a.join(", ")}}`;
  const G5 = [5, [[0, 1, 4], [0, 2, 1], [0, 3, 4], [1, 2, 2], [2, 3, 6], [2, 4, 1], [3, 4, 1]]], G8 = [8, LARGE.e.map(e => ["ABCDEFGH".indexOf(e[0]), "ABCDEFGH".indexOf(e[1]), e[2]])], G4 = [4, [[0, 1, 5], [2, 3, 1]]], G1 = [1, []], NAME = new Map([[G5, "the small graph"], [G8, "the larger graph"], [G4, "two separate pairs"], [G1, "a single vertex"]]);
  const drawn = g => ({v: g === G5 ? from2(Object.values(SMALL.v).map((p, i) => [i, [p[0] * .72, p[1] * .68 + 10]])) : g === G8 ? from2(Object.values(LARGE.v).map((p, i) => [i, p.map(x => x * .66 - 4)])) : g === G1 ? {0: [160, 100]} : ring(range(g[0]), 160, 105, 70), e: g[1].map(e => [String(e[0]), String(e[1]), e[2]])}), D = (g, s, t) => { const d = shortest(drawn(g), String(s)).dist[t]; return String(d === Infinity ? -1 : d); };
  const SETUP = (g, extra) => `int[][] m = new int[${g[0]}][${g[0]}]; ${g[1].map(([a, b, w]) => `m[${a}][${b}] = ${w}; m[${b}][${a}] = ${w};`).join(" ")} ${extra}`;
  const picture = (m, snap, t) => { if (t.g) graph(m, {w: 325, h: 252, max: 380, noteUp: t.g === G5 ? ["1"] : []}).show(drawn(t.g), {v: t.s !== undefined ? {[t.s]: "hot", [t.t]: "hot"} : {}, note: t.d ? from2(t.d.map((x, i) => [i, inf(x)])) : undefined, noteCls: t.k ? from2(t.k.map((x, i) => [i, x ? "good" : ""])) : undefined}); };
  const RELAX = [[[0, 4, 1, 4, 999], [-1, 0, 0, 0, -1], 2, 1, 2], [[0, 4, 1, 4, 999], [-1, 0, 0, 0, -1], 2, 4, 1], [[0, 3, 1, 4, 2], [-1, 2, 0, 0, 2], 2, 3, 6], [[0, 4, 1, 4, 999], [-1, 0, 0, 0, -1], 0, 1, 4]];
  practice(lab("lab-write"), {id: "ch15", prelude: FILL, picture, tasks: [
    {key: "relax", name: "Relax an edge", ask: "An edge of weight x leads from v to w. If the way over v is better, update dist[w], set from[w] to v, and return true. Otherwise change nothing and return false.", stub: "static boolean relax(int[] dist, int[] from, int v, int w, int x) {\n\n    return false;\n}", answer: "static boolean relax(int[] dist, int[] from, int v, int w, int x) {\n    if (dist[v] + x >= dist[w]) return false;\n    dist[w] = dist[v] + x;\n    from[w] = v;\n    return true;\n}", note: "An equally long way isn't an improvement, so nothing has to change.", tests: RELAX.map(([d, f, v, w, x]) => { const ok = d[v] + x < d[w]; return {g: G5, d, show: `from ${v} to ${w} with ${x}`, code: `int[] dist = ${arr(d)}; int[] from = ${arr(f)}; boolean b = relax(dist, from, ${v}, ${w}, ${x}); return b + ", dist " + dist[${w}] + ", from " + from[${w}];`, want: `${ok}, dist ${ok ? d[v] + x : d[w]}, from ${ok ? v : f[w]}`}; })},
    {key: "closest", name: "The closest one", ask: "Return the vertex with the smallest distance among those that aren't known. If there is none, or if it can't be reached (its distance is 999), return -1.", stub: "static int closest(int[] dist, boolean[] known) {\n\n    return -1;\n}", answer: "static int closest(int[] dist, boolean[] known) {\n    int best = -1;\n    for (int i = 0; i < dist.length; i++) {\n        if (known[i] || dist[i] == 999) continue;\n        if (best < 0 || dist[i] < dist[best]) best = i;\n    }\n    return best;\n}", note: "This loop runs once per vertex, and each run looks at all vertices. That is where the V² comes from.", tests: [[[0, 4, 1, 4, 999], [1, 0, 0, 0, 0], 2], [[0, 3, 1, 4, 2], [1, 0, 1, 0, 0], 4], [[0, 3, 1, 3, 2], [1, 1, 1, 1, 1], -1], [[0, 999, 999, 999, 999], [1, 0, 0, 0, 0], -1], [[0, 999, 999, 999, 999], [0, 0, 0, 0, 0], 0]].map(([d, k, w]) => ({g: G5, d, k, show: `dist [${d.map(inf).join(", ")}], ${k.some(Boolean) ? "known " + k.map((x, i) => x ? i : "").filter(x => x !== "").join(", ") : "none known"}`, code: `return "" + closest(${arr(d)}, ${bool(k.map(Boolean))});`, want: String(w)}))},
    {key: "path", name: "Show me the way", ask: "from[v] is the vertex before v on the shortest path, and it is -1 for the start. Return the path from the start to the goal as a string with spaces, such as \"0 2 4 3\".", stub: "static String path(int[] from, int goal) {\n\n    return \"\";\n}", answer: "static String path(int[] from, int goal) {\n    String result = \"\" + goal;\n    int v = goal;\n    while (from[v] != -1) {\n        v = from[v];\n        result = v + \" \" + result;\n    }\n    return result;\n}", note: "Each vertex is put in front, so nothing has to be turned around. A recursive method works well too.", tests: [[3, "0 2 4 3"], [1, "0 2 1"], [2, "0 2"], [0, "0"]].map(([t, w]) => ({g: G5, s: 0, t, show: `from [−1, 2, 0, 4, 2], goal ${t}`, code: `return path(new int[]{-1, 2, 0, 4, 2}, ${t});`, want: w}))},
    {key: "all", name: "Dijkstra", ask: "weight[v][w] is the weight of the edge, or 0 if there is none. Return the distance from start to goal, or -1 if the goal can't be reached. manyOf(n, 999) creates an array of n numbers 999. You may add your own helper method.", stub: "static int distance(int[][] weight, int start, int goal) {\n    int n = weight.length;\n    int[] dist = manyOf(n, 999);\n    boolean[] known = new boolean[n];\n    dist[start] = 0;\n\n    return -1;\n}", answer: "static int distance(int[][] weight, int start, int goal) {\n    int n = weight.length;\n    int[] dist = manyOf(n, 999);\n    boolean[] known = new boolean[n];\n    dist[start] = 0;\n    while (true) {\n        int v = -1;\n        for (int i = 0; i < n; i++) {\n            if (!known[i] && dist[i] < 999 && (v < 0 || dist[i] < dist[v])) v = i;\n        }\n        if (v < 0) return -1;            // nothing left to reach\n        if (v == goal) return dist[v];   // final\n        known[v] = true;\n        for (int w = 0; w < n; w++) {\n            int x = weight[v][w];\n            if (x > 0 && dist[v] + x < dist[w]) dist[w] = dist[v] + x;\n        }\n    }\n}", note: "It stops as soon as the goal is known. For a goal nearby, this saves a lot of work.", tests: [[G5, 0, 3], [G8, 1, 7], [G8, 7, 0], [G4, 0, 3], [G1, 0, 0]].map(([g, s, t]) => ({g, s, t, show: `${s} to ${t} in ${NAME.get(g)}`, code: SETUP(g, `return "" + distance(m, ${s}, ${t});`), want: D(g, s, t)}))},
  ]});
}

Book.start();
})();

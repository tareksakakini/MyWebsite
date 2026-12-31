/* Chapter 13: Graphs. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, table, lane, vars, callStack, drawArray, player, stepper, practice, tree, graph, nextTo, parts, ring} = Book;
const TINT = i => `var(--s${i % 7 + 1})`, range = n => Array.from({length: n}, (_, i) => i), pairKey = (a, b) => a < b ? a + b : b + a;
const verdict = () => { const p = el("p", {class: "verdict", role: "status"}); p.tell = (t, c = "") => { p.className = "verdict " + c; p.textContent = t; }; return p; };

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), P = [[80, 150], [200, 50], [230, 230], [360, 130], [450, 240], [420, 40]], on = ["01", "13", "34"];
  ["01", "02", "12", "23", "13", "34", "35", "24"].forEach(e => g.append(svg("path", {d: `M${P[e[0]]}L${P[e[1]]}`, pathLength: 1, class: on.includes(e) ? "" : "base"}))); P.forEach(([x, y], i) => g.append(svg("circle", {cx: x, cy: y, r: 22, style: `fill:${i === 4 ? "var(--pop)" : "var(--band)"};stroke:${[0, 1, 3, 4].includes(i) ? "var(--pop)" : "#7d8be8"};stroke-width:3`})));
  $("opener").append(g);
}

/* ---------- 13.1 Draw your own graph ---------- */
{
  const box = lab("lab-build"), host = el("div"), says = verdict(), out = el("div"); let G, sel = null, next;
  const pic = graph(host, {w: 560, h: 300, onpick: pick, onedge: (e, i) => { G.e.splice(i, 1); sel = null; says.tell(`The edge between ${e[0]} and ${e[1]} is gone.`); show(); }, onempty(x, y) { if (Object.keys(G.v).length > 11) return says.tell("Twelve vertices are enough for this picture."); const p = [Math.max(24, Math.min(536, x)), Math.max(24, Math.min(276, y))]; if (Object.values(G.v).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 46)) return says.tell("That is too close to another vertex."); const id = "abcdefghijklmnopqrstuvwxyz"[next++ % 26]; G.v[id] = p.map(Math.round); sel = null; says.tell(`${id} is a new vertex. It isn't adjacent to anything yet.`); show(); }});
  function pick(id) {
    if (sel === null) { sel = id; says.tell(`${id} is selected. Click another vertex to connect the two, or click ${id} again to remove it.`); }
    else if (sel === id) { delete G.v[id]; const gone = G.e.filter(e => e.includes(id)).length; G.e = G.e.filter(e => !e.includes(id)); sel = null; says.tell(`${id} is gone${gone ? `, and with it ${count(gone, "edge")}` : ""}.`); }
    else { const have = G.e.some(e => e.includes(sel) && e.includes(id)); if (have) says.tell(`${sel} and ${id} are adjacent already.`); else { G.e.push([sel, id]); says.tell(`${sel} and ${id} are adjacent now. The new edge is incident on both.`); } sel = null; }
    show(); }
  function show() {
    const deg = Object.fromEntries(Object.keys(G.v).map(v => [v, nextTo(G, v).length])), near = sel ? nextTo(G, sel) : []; pic.show(G, {v: {...Object.fromEntries(near.map(q => [q[0], "path"])), ...(sel ? {[sel]: "hot"} : {})}, e: Object.fromEntries(near.map(q => [q[1], "on"])), note: deg});
    const sum = Object.values(deg).reduce((a, b) => a + b, 0); out.replaceChildren(el("dl", {class: "facts"}, el("dt", {}, "V"), el("dd", {}, `{${Object.keys(G.v).join(", ")}}`), el("dt", {}, "E"), el("dd", {}, `{${G.e.map(e => `(${e[0]}, ${e[1]})`).join(", ")}}`), el("dt", {}, "Degrees"), el("dd", {}, sum ? `${Object.values(deg).join(" + ")} = ${sum} = 2 · ${G.e.length}` : "all are 0"))); }
  const start = full => () => { G = full ? {v: {a: [80, 150], b: [230, 60], c: [400, 60], d: [430, 220], e: [220, 240]}, e: [["a", "b"], ["a", "e"], ["b", "d"], ["c", "d"], ["d", "e"]]} : {v: {}, e: []}; next = full ? 5 : 0; sel = null; says.tell(full ? "The numbers are the degrees. Click two vertices to connect them, click an edge to remove it, or click an empty place to add a vertex." : "Click anywhere to add a vertex."); show(); };
  box.append(host, says, out, el("div", {class: "bar"}, button("Start over", start(true)), button("Empty page", start(false)))); start(true)();
}

/* ---------- 13.2 Connect everything ---------- */
{
  const box = lab("lab-complete"), host = el("div"), pic = graph(host, {w: 420, h: 330, max: 420}), out = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}); let n = 6, some = 100;
  function show() { const N = range(n).map(i => String.fromCharCode(97 + i)), all = N.flatMap((a, i) => N.slice(i + 1).map(b => [a, b])), full = all.length, k = Math.round(full * some / 100), pickd = all.map((e, i) => [(i * 7919 + 13) % 10007, e]).sort((x, y) => x[0] - y[0]).slice(0, k).map(p => p[1]);
    pic.show({v: ring(N, 210, 165, 138), e: pickd}); stats([[n, "vertices"], [k, "edges"], [full, "edges are possible"]], out); says.textContent = `${n} · ${n - 1} / 2 = ${full}. ${k === full ? "This graph is complete: every vertex has " + count(n - 1, "neighbor") + "." : k > full * .6 ? "This graph is dense." : k <= 1.5 * n ? "This graph is sparse." : `It has ${Math.round(k / full * 100)}% of all possible edges.`}`; }
  box.append(el("div", {class: "pair"}, slider({id: "complete-n", label: "Vertices:", min: 2, max: 16, value: n, show: String, oninput(v) { n = v; show(); }}), slider({id: "complete-k", label: "Edges:", min: 0, max: 100, step: 5, value: some, show: v => v + "% of all possible ones", oninput(v) { some = v; show(); }})), host, out, says); show();
}

/* ---------- 13.3 Find the lightest path ---------- */
const lightest = (G, from) => { const d = Object.fromEntries(Object.keys(G.v).map(v => [v, Infinity])), by = {}; d[from] = 0; for (let k = 0; k < Object.keys(G.v).length; k++) for (const [a, b, w] of G.e) { if (d[a] + w < d[b]) { d[b] = d[a] + w; by[b] = a; } if (d[b] + w < d[a]) { d[a] = d[b] + w; by[a] = b; } } return {d, way(to) { const p = [to]; while (by[p[0]] !== undefined && p[0] !== from) p.unshift(by[p[0]]); return p; }}; };
{
  const box = lab("lab-paths"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}), POS = {a: [50, 150], b: [160, 50], c: [170, 245], d: [285, 145], e: [390, 45], f: [395, 250], g: [505, 150]}; let G, walk, best;
  const pic = graph(host, {w: 560, h: 300, onpick: go}), wt = i => G.e[i][2], sum = () => walk.used.reduce((t, i) => t + wt(i), 0);
  function go(v) {
    const at = walk.v[walk.v.length - 1]; if (v === at) return says.tell(`You are at ${v} already.`); const q = nextTo(G, at).find(x => x[0] === v); if (!q) return says.tell(`${at} and ${v} aren't adjacent. A path can only follow the edges.`, "bad");
    walk.v.push(v); walk.used.push(q[1]); const twice = new Set(walk.used).size < walk.used.length, cyc = walk.v.indexOf(v) < walk.v.length - 1, s = sum();
    if (v === "g") { const opt = best.d.g; says.tell(s === opt ? `You found the lightest path. Its weight is ${s}.` : `${walk.v.join(", ")} is a path from a to g with weight ${s}. There is one with weight ${opt}.`, s === opt ? "win" : ""); }
    else says.tell(`${walk.v.join(", ")}. ${twice ? "You have used an edge twice, so this path isn't simple any more." : cyc ? `You have been at ${v} before, so there is a cycle in your path.` : `The length is ${count(walk.used.length, "edge")}, and the weight is ${s}.`}`); show(); }
  function show() { const at = walk.v[walk.v.length - 1]; pic.show(G, {v: {...Object.fromEntries(walk.v.map(v => [v, "path"])), [at]: "hot"}, e: Object.fromEntries(walk.used.map(i => [i, "on"]))}); stats([[walk.used.length, "edges"], [sum(), "total weight"]], nums); }
  const again = () => { walk = {v: ["a"], used: []}; says.tell("Start at a and click your way to g. The weights are the lengths of the roads, and you want the shortest way."); show(); };
  const fresh = W => { G = {v: POS, e: [["a", "b"], ["a", "c"], ["b", "c"], ["b", "d"], ["c", "d"], ["b", "e"], ["c", "f"], ["d", "e"], ["d", "f"], ["e", "g"], ["f", "g"], ["d", "g"]].map((e, i) => [...e, W ? W[i] : rand(1, 18)])}; best = lightest(G, "a"); again(); };
  box.append(host, says, nums, el("div", {class: "bar"}, button("Start again at a", again), button("Show the lightest path", () => { const p = best.way("g"); walk = {v: p, used: p.slice(1).map((v, i) => nextTo(G, p[i]).find(q => q[0] === v)[1])}; says.tell(`${p.join(", ")} has weight ${best.d.g}. No other path from a to g is lighter.`, "win"); show(); }), button("New weights", () => { do fresh(); while (best.way("g").length < 5); }))); fresh([18, 4, 5, 7, 14, 9, 12, 3, 6, 15, 5, 13]);
}

/* ---------- 13.4 Take it apart ---------- */
{
  const box = lab("lab-components"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}), G = {v: {a: [50, 70], b: [150, 40], c: [60, 190], d: [160, 160], e: [260, 100], f: [250, 240], g: [360, 60], h: [470, 40], i: [370, 180], j: [500, 150], k: [440, 255], l: [130, 265]}, e: [["a", "b"], ["a", "c"], ["b", "d"], ["c", "d"], ["d", "e"], ["c", "l"], ["l", "f"], ["e", "g"], ["g", "h"], ["g", "i"], ["i", "j"], ["h", "j"], ["i", "k"]]}; let off = new Set();
  const pic = graph(host, {w: 560, h: 300, onedge(e, i) { const was = parts(G, x => off.has(x)).length, back = off.has(i); back ? off.delete(i) : off.add(i); const now = parts(G, x => off.has(x)).length;
    says.tell(back ? now < was ? `The edge between ${e[0]} and ${e[1]} joins two components.` : `The edge between ${e[0]} and ${e[1]} is back. It closes a cycle, so nothing else changes.` : now > was ? `Without this edge, there is no path from ${e[0]} to ${e[1]} any more. An edge like this is called a bridge.` : `The edge was part of a cycle, so there is another way from ${e[0]} to ${e[1]}. The number of components stays the same.`, now > was ? "bad" : ""); show(); }});
  function show() { const P = parts(G, x => off.has(x)), tint = {}; P.forEach(p => { const f = Math.min(...p.map(v => Object.keys(G.v).indexOf(v))); p.forEach(v => { tint[v] = p.length > 1 ? TINT(f) : "var(--soft)"; }); }); const big = P.filter(p => p.length > 1).map(p => tint[p[0]]); if (new Set(big).size < big.length) P.filter(p => p.length > 1).forEach((p, i) => p.forEach(v => { tint[v] = TINT(i); })); pic.show(G, {tint, e: Object.fromEntries([...off].map(i => [i, "off"]))}); stats([[P.length, P.length === 1 ? "component" : "components"], [G.e.length - off.size, "edges"]], nums); }
  const start = () => { off = new Set(); says.tell("This graph is connected. Click edges to remove them. How many can you remove until it falls apart?"); show(); };
  box.append(host, says, nums, el("div", {class: "bar"}, button("Bring all edges back", start))); start();
}

/* ---------- 13.5 Turn the arrows around ---------- */
{
  const box = lab("lab-arrows"), host = el("div"), says = verdict(), out = el("div"), V = {a: [50, 150], b: [160, 50], c: [165, 235], d: [290, 200], e: [280, 60], f: [395, 40], g: [400, 230], h: [510, 140]}, E = [["a", "b"], ["b", "e"], ["e", "h"], ["a", "c"], ["c", "d"], ["d", "g"], ["g", "h"], ["c", "e"], ["f", "e"], ["f", "g"]]; let G;
  const pic = graph(host, {w: 560, h: 280, directed: true, onedge(e) { [e[0], e[1]] = [e[1], e[0]]; show(); }});
  function look() { const deg = Object.fromEntries(Object.keys(V).map(v => [v, 0])); G.e.forEach(e => { deg[e[1]]++; }); const order = [], left = new Set(Object.keys(V)); for (;;) { const v = [...left].find(x => !deg[x]); if (!v) break; left.delete(v); order.push(v); nextTo(G, v, true).forEach(([w]) => { deg[w]--; }); } if (!left.size) return {order};
    let at = [...left][0]; const seen = [], prev = v => G.e.findIndex(e => e[1] === v && left.has(e[0])); while (!seen.includes(at)) { seen.push(at); at = G.e[prev(at)][0]; } const cyc = seen.slice(seen.indexOf(at)); return {cycle: cyc.reverse(), edges: cyc.map(v => prev(v))}; }
  const ways = (v, seen = []) => v === "h" ? 1 : seen.includes(v) ? 0 : nextTo(G, v, true).reduce((t, [w]) => t + ways(w, [...seen, v]), 0);
  function show() { const r = look(), w = ways("a"); if (r.order) { pic.show(G); says.tell("No cycle: this is a DAG. The vertices can be put in a row so that every arrow points to the right.", "win"); } else { pic.show(G, {v: Object.fromEntries(r.cycle.map(v => [v, "hot"])), e: Object.fromEntries(r.edges.map(i => [i, "new"]))}); says.tell(`There is a cycle: ${[...r.cycle, r.cycle[0]].join(" → ")}. So it isn't a DAG, and none of these vertices can come first.`, "bad"); }
    out.replaceChildren(r.order ? lane("A topological order", r.order) : lane("A topological order", [], {empty: "does not exist"}), el("p", {class: "small"}, `Paths from a to h that visit no vertex twice: ${w}`)); }
  const start = () => { G = {v: V, e: E.map(e => [...e])}; show(); }; box.append(el("p", {class: "small"}, "Click an arrow to turn it around."), host, says, out, el("div", {class: "bar"}, button("Start over", start), button("Turn a random arrow", () => { const e = G.e[rand(0, G.e.length - 1)]; [e[0], e[1]] = [e[1], e[0]]; show(); }))); start();
}

/* ---------- 13.6 Hang it up anywhere ---------- */
{
  const box = lab("lab-root"), a = el("div"), b = el("div"), says = verdict(), G = {v: {a: [60, 60], b: [170, 110], c: [70, 200], d: [270, 60], e: [280, 180], f: [380, 230], g: [390, 110], h: [180, 240], i: [370, 30]}, e: [["a", "b"], ["b", "c"], ["b", "d"], ["d", "e"], ["e", "f"], ["e", "g"], ["e", "h"], ["d", "i"]]}; let root = "b";
  const pa = graph(a, {w: 440, h: 280, onpick: hang}), pb = tree(b, {minHeight: 300, onpick: n => hang(n.id)});
  function hang(v) { root = v; show(); }
  function show() { const make = (v, from) => ({id: v, text: v, kids: nextTo(G, v).filter(([w]) => w !== from).map(([w]) => make(w, v))}), t = make(root), h = n => 1 + Math.max(-1, ...n.kids.map(h)); pa.show(G, {v: {[root]: "hot"}}); pb.show(t, {hot: [root]}); says.tell(`${root} is the root. The tree has height ${h(t)}, and it is still the same graph: the same 9 vertices and the same 8 edges.`); }
  box.append(el("div", {class: "pair"}, el("div", {}, el("h4", {}, "A connected graph without cycles"), a), el("div", {}, el("h4", {}, "The same graph as a rooted tree"), b)), says, el("p", {class: "small"}, "Click any vertex to make it the root. Which one gives the lowest tree?")); show();
}

/* ---------- 13.7 One graph, three pictures ---------- */
{
  const box = lab("lab-matrix"), host = el("div"), grid = el("div", {class: "scroll"}), lists = el("div"), says = el("p", {class: "says", role: "status"}), V = {0: [60, 130], 1: [180, 40], 2: [330, 50], 3: [340, 200], 4: [170, 220]}, N = 5; let M, directed = false, sel = null, last = null;
  const pic = graph(host, {w: 400, h: 260, onpick: v => { sel = sel === v ? null : v; last = null; show(); }});
  function flip(a, b) { M[a][b] = 1 - M[a][b]; if (!directed) M[b][a] = M[a][b]; last = [a, b]; show(`${a}${b}`); }
  function show(focus) {
    const e = []; for (let a = 0; a < N; a++) for (let b = directed ? 0 : a + 1; b < N; b++) if (M[a][b]) e.push([a, b]); const G = {v: V, e}, near = sel === null ? [] : nextTo({v: V, e: e.map(x => x.map(String))}, String(sel), directed);
    pic.show(G, {directed, v: {...Object.fromEntries(near.map(q => [q[0], "path"])), ...(sel !== null ? {[sel]: "hot"} : {})}, e: Object.fromEntries([...near.map(q => [q[1], "on"]), ...e.map((x, i) => [i, x]).filter(([, x]) => last && (x[0] === last[0] && x[1] === last[1] || !directed && x[1] === last[0] && x[0] === last[1])).map(([i]) => [i, "new"])])});
    grid.replaceChildren(el("div", {class: "matrix13"}, el("i"), ...range(N).map(b => el("b", {}, String(b))), ...range(N).flatMap(a => [el("b", {}, String(a)), ...range(N).map(b => a === b ? el("span", {class: "diag"}, "0") : button(String(M[a][b]), () => flip(a, b), {class: "cell13" + (M[a][b] ? " one" : "") + (String(a) === sel ? " row" : ""), "data-c": `${a}${b}`, "aria-label": `Edge from ${a} to ${b}: ${M[a][b] ? "yes" : "no"}`}))]))); if (focus) grid.querySelector(`[data-c="${focus}"]`).focus({preventScroll: true});
    lists.replaceChildren(el("div", {class: "lists13"}, range(N).map(a => el("div", {class: String(a) === sel ? "row" : null}, el("code", {}, `next[${a}]`), el("span", {}, M[a].map((x, b) => x ? el("b", {}, String(b)) : null).filter(Boolean).concat(M[a].some(Boolean) ? [] : [el("i", {}, "empty")])))))); const ones = M.flat().reduce((t, x) => t + x, 0);
    const same = M.every((r, a) => r.every((x, b) => x === M[b][a])); says.textContent = `${count(e.length, directed ? "arrow" : "edge")}. The matrix has 25 entries, and the lists have ${ones} in all.${directed ? same ? " The matrix happens to be symmetric: every arrow has a partner in the other direction." : " The matrix isn't symmetric, because some arrows have no partner." : ""}`; }
  const start = () => { M = range(N).map(() => Array(N).fill(0)); [[0, 1], [0, 4], [1, 3], [2, 3], [3, 4]].forEach(([a, b]) => { M[a][b] = 1; if (!directed) M[b][a] = 1; }); sel = last = null; show(); };
  box.append(choice({id: "matrix-d", label: "The edges are", options: [["no", "Undirected"], ["yes", "Directed"]], value: "no", onchange(v) { directed = v === "yes"; start(); }}), el("div", {class: "trio13"}, el("div", {}, el("h4", {}, "Picture"), host), el("div", {}, el("h4", {}, "Matrix: from row to column"), grid), el("div", {}, el("h4", {}, "Lists"), lists)), says, el("p", {class: "small"}, "Click an entry of the matrix to add or remove an edge. Click a vertex to see its row and its list.")); start();
}

/* ---------- 13.8 and 13.9 Depth first and breadth first ---------- */
const WORLD = {v: {0: [30, 140], 1: [95, 50], 2: [100, 225], 3: [180, 70], 4: [185, 172], 5: [265, 35], 6: [270, 232], 7: [312, 132]}, e: [["0", "1"], ["0", "2"], ["1", "3"], ["1", "4"], ["2", "4"], ["3", "5"], ["4", "6"], ["5", "7"], ["6", "7"], ["3", "4"]]};
const listsOf = G => Object.keys(G.v).map(v => nextTo(G, v).map(q => +q[0]).sort((a, b) => a - b)), edgeAt = (G, a, b) => G.e.findIndex(e => +e[0] === a && +e[1] === b || +e[0] === b && +e[1] === a);
let from = 0;
{
  const box = lab("lab-dfs"), S = stepper(box, {id: "dfs", method: "visit", args: () => [listsOf(WORLD), Array(8).fill(false), from], speed: 500, controls: choice({id: "dfs-s", label: "Start at vertex", options: range(8).map(i => [String(i), String(i)]), value: "0", onchange(v) { from = +v; S.restart(); }}), source: `static void visit(int[][] next, boolean[] visited, int v) {
    visited[v] = true;
    for (int w : next[v]) {
        if (!visited[w]) {
            visit(next, visited, w);
        }
    }
}`, draw(stage, {snap, end, run, at}) {
      const f = snap.frames, path = end ? [] : f.map(x => x.vars.find(q => q.name === "v")?.value).filter(x => x !== undefined), v = vars(snap), seen = end ? vars(run.trace[run.trace.length - 1]).visited : v.visited, order = [], used = new Set(); for (const t of run.trace.slice(0, end ? undefined : at + 1)) { const p = t.frames.map(x => x.vars.find(q => q.name === "v")?.value).filter(x => x !== undefined), z = p[p.length - 1]; if (!order.includes(z)) { order.push(z); if (p.length > 1) used.add(edgeAt(WORLD, p[p.length - 2], z)); } }
      const host = el("div"), done = end ? range(8).map(() => true) : seen, last = path[path.length - 1], look = !end && v.w !== undefined && snap.line > 3 ? edgeAt(WORLD, last, v.w) : -1;
      graph(host, {w: 342, h: 262, max: 440}).show(WORLD, {v: Object.fromEntries(range(8).map(i => [i, i === last ? "hot" : path.includes(i) ? "path" : done[i] ? "done" : ""])), e: {...Object.fromEntries([...used].map(i => [i, "done"])), ...(look >= 0 ? {[look]: "new"} : {})}});
      stage.replaceChildren(host, lane("Visited, in this order", order.filter(i => done[i])), end ? el("p", {class: "small"}, "The green edges form a tree.") : callStack(snap, {skip: ["next", "visited"], max: 9})); },
    say: {1: v => `visit(${v.v}) begins.`, 2: v => `Mark ${v.v}, so that nobody comes here again.`, 3: v => v.w === undefined ? `Look at the neighbors of ${v.v}, one by one.` : `Is there another neighbor of ${v.v}?`, 4: v => v.visited[v.w] ? `${v.w} has a mark already. Don't go there.` : `${v.w} has no mark yet.`, 5: v => `Go to ${v.w} first. The other neighbors of ${v.v} have to wait.`},
    summary: () => "Every vertex was visited exactly once. Try another start: the order changes, but not the set of visited vertices."});
}
{
  const box = lab("lab-bfs"); let begin = 0; const S = stepper(box, {id: "bfs", method: "distances", args: () => [listsOf(WORLD), begin], speed: 450, controls: choice({id: "bfs-s", label: "Start at vertex", options: range(8).map(i => [String(i), String(i)]), value: "0", onchange(v) { begin = +v; S.restart(); }}), prelude: "static int[] unknown(int n) { int[] d = new int[n]; for (int i = 0; i < n; i++) d[i] = -1; return d; }", source: `static int[] distances(int[][] next, int start) {
    int[] distance = unknown(next.length);    // all are -1
    int[] queue = new int[next.length];
    int head = 0;
    int tail = 0;
    distance[start] = 0;
    queue[tail++] = start;
    while (head < tail) {
        int v = queue[head++];
        for (int w : next[v]) {
            if (distance[w] < 0) {            // no mark yet
                distance[w] = distance[v] + 1;
                queue[tail++] = w;
            }
        }
    }
    return distance;
}`, draw(stage, {snap, end, run, at}) {
      const v = end ? vars(run.trace[run.trace.length - 1]) : vars(snap), d = v.distance || Array(8).fill(-1), q = v.queue || [], used = new Set(); let was = null; for (const t of run.trace.slice(0, end ? undefined : at + 1)) { const x = vars(t); if (was && x.distance && was.distance) x.distance.forEach((y, i) => { if (y > 0 && was.distance[i] < 0) used.add(edgeAt(WORLD, x.v, i)); }); was = x; }
      const host = el("div"), wait = q.slice(v.head || 0, v.tail || 0), look = !end && v.w !== undefined && snap.line > 9 && snap.line < 14 ? edgeAt(WORLD, v.v, v.w) : -1; graph(host, {w: 342, h: 280, max: 440}).show(WORLD, {v: Object.fromEntries(range(8).map(i => [i, !end && i === v.v ? "hot" : wait.includes(i) ? "path" : d[i] >= 0 ? "done" : ""])), note: Object.fromEntries(d.map((x, i) => [i, x]).filter(p => p[1] >= 0)), e: {...Object.fromEntries([...used].map(i => [i, "done"])), ...(look >= 0 ? {[look]: "new"} : {})}});
      stage.replaceChildren(host, lane("Queue", q.slice(0, v.tail || 0), {done: v.head || 0}), el("p", {class: "small"}, "The number at a vertex is its distance. Blue vertices are waiting in the queue.")); },
    say: {2: "Nobody has a distance yet. -1 means: not found.", 6: v => `The start has distance 0.`, 7: v => `${v.start} is the first in the queue.`, 8: v => v.head < v.tail ? "Somebody is waiting in the queue." : "The queue is empty.", 9: v => `Take ${v.queue[v.head]} from the front of the queue.`, 10: v => `Look at the neighbors of ${v.v}.`, 11: v => v.distance[v.w] < 0 ? `${v.w} is new.` : `${v.w} was found before, with distance ${v.distance[v.w]}.`, 12: v => `${v.w} is one step farther than ${v.v}: ${v.distance[v.v]} + 1.`, 13: v => `${v.w} joins the end of the queue.`, 17: "Every vertex has its distance now."},
    summary: () => "Each vertex shows how many edges it is away from the start. No other path is shorter."});
}

/* ---------- 13.10 Two ways through the same maze ---------- */
{
  const box = lab("lab-grid"), host = el("div", {class: "canvas"}), says = verdict(), nums = el("div", {class: "stats"}), W = 17, H = 10, S = 30, A = 2 * W + 1, B = (H - 3) * W + W - 2; let walls, how = "bfs", order, by, at, timer = 0;
  const near = i => [[i % W + 1 < W, i + 1], [i + W < W * H, i + W], [i % W > 0, i - 1], [i >= W, i - W]].filter(p => p[0] && !walls.has(p[1])).map(p => p[1]);
  function solve() { by = new Map([[A, null]]); order = []; if (how === "bfs") { const q = [A]; for (const i of q) { order.push(i); if (i === B) break; for (const j of near(i)) if (!by.has(j)) { by.set(j, i); q.push(j); } } } else { const seen = new Set(), go = i => { seen.add(i); order.push(i); if (i === B) return true; for (const j of near(i)) if (!seen.has(j)) { by.set(j, i); if (go(j)) return true; } return false; }; go(A); } }
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Search"; };
  function show() {
    const g = svg("svg", {viewBox: `-1 -1 ${W * S + 2} ${H * S + 2}`, class: "grid13", role: "group", "aria-label": "Grid with walls"}), found = at >= order.length && order[order.length - 1] === B, way = new Set(); if (found) for (let i = B; i !== null; i = by.get(i)) way.add(i); const rank = new Map(order.slice(0, at).map((x, k) => [x, k]));
    for (let i = 0; i < W * H; i++) { const c = svg("rect", {x: i % W * S + 1, y: Math.floor(i / W) * S + 1, width: S - 2, height: S - 2, rx: 4, class: walls.has(i) ? "w" : way.has(i) ? "p" : rank.has(i) ? "s" : "", style: rank.has(i) && !way.has(i) ? `opacity:${(1 - .7 * rank.get(i) / order.length).toFixed(2)}` : null}); c.addEventListener("click", () => { if (i === A || i === B) return; stop(); walls.has(i) ? walls.delete(i) : walls.add(i); at = 0; solve(); show(); }); g.append(c); }
    for (const [i, t] of [[A, "A"], [B, "B"]]) g.append(svg("text", {x: (i % W + .5) * S, y: (Math.floor(i / W) + .5) * S + 6}, t)); host.replaceChildren(g); stats([[Math.min(at, order.length), "squares visited"], [found ? way.size - 1 : "–", "steps from A to B"]], nums);
    if (at >= order.length) says.tell(found ? how === "bfs" ? `BFS found B, and there is no shorter way than these ${way.size - 1} steps.` : `DFS found B, but it took a way of ${way.size - 1} steps. Compare it with BFS.` : "There is no way from A to B.", found ? "win" : "bad"); else says.tell(at ? how === "bfs" ? "BFS spreads out in rings around A." : "DFS runs in one direction for as long as it can." : "Press Search. Click squares to build or remove walls."); }
  const play = button("Search", () => { if (timer) return stop(); if (at >= order.length) at = 0; play.textContent = "Pause"; timer = setInterval(() => { if (!box.isConnected) return stop(); at++; show(); if (at >= order.length) stop(); }, 45); }, {class: "main"});
  const set = l => { stop(); walls = new Set(l); walls.delete(A); walls.delete(B); at = 0; solve(); show(); }, wall = () => [4, 11].flatMap((x, k) => range(H - 2).map(y => (y + (k ? 2 : 0)) * W + x)), mess = () => { let l; do { l = range(W * H).filter(() => Math.random() < .28 ); walls = new Set(l); walls.delete(A); walls.delete(B); solve(); } while (order[order.length - 1] !== B); return l; };
  box.append(choice({id: "grid-how", label: "Search with", options: [["bfs", "BFS"], ["dfs", "DFS"]], value: how, onchange(v) { how = v; stop(); at = 0; solve(); show(); }}), host, says, nums, el("div", {class: "bar"}, play, button("Show the result", () => { stop(); at = order.length; show(); }), button("No walls", () => set([])), button("Two walls", () => set(wall())), button("Random walls", () => set(mess())))); set(wall());
}

/* ---------- 13.11 Cross every bridge once ---------- */
{
  const TOWNS = {old: ["Königsberg, 1736", {v: {A: [210, 150], B: [240, 45], C: [240, 255], D: [420, 150]}, e: [["A", "B", undefined, -20], ["A", "B", undefined, 20], ["A", "C", undefined, -20], ["A", "C", undefined, 20], ["A", "D", undefined, 0], ["B", "D", undefined, 0], ["C", "D", undefined, 0]]}], five: ["Two bridges less", {v: {A: [210, 150], B: [240, 45], C: [240, 255], D: [420, 150]}, e: [["A", "B", undefined, 0], ["A", "C", undefined, 0], ["A", "D", undefined, 0], ["B", "D", undefined, 0], ["C", "D", undefined, 0]]}], house: ["A house", {v: {A: [180, 255], B: [380, 255], C: [380, 120], D: [180, 120], E: [280, 35]}, e: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"], ["B", "D"], ["D", "E"], ["C", "E"]]}], even: ["All degrees even", {v: {A: [100, 150], B: [210, 50], C: [210, 250], D: [350, 50], E: [350, 250], F: [460, 150]}, e: [["A", "B"], ["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"], ["D", "F"], ["E", "F"], ["B", "E"], ["C", "D"]]}]};
  const box = lab("lab-bridges"), host = el("div"), says = verdict(), nums = el("div", {class: "stats"}); let G, at, start, used; const deg = v => nextTo(G, v).length, left = v => nextTo(G, v).filter(q => !used.includes(q[1]));
  const pic = graph(host, {w: 560, h: 300, onpick(v) { if (!at) { at = start = v; says.tell(`You start at ${v}. Click a line to cross it.`); return show(); } const q = left(at).find(x => x[0] === v); if (q) cross(q[1]); else says.tell(v === at ? `You are at ${v}.` : `There is no unused line from ${at} to ${v}.`, "bad"); }, onedge(e, i) { if (!at) { at = start = e[0]; } if (used.includes(i)) return says.tell("You have crossed this one already.", "bad"); if (!e.slice(0, 2).includes(at)) return says.tell(`You are at ${at}, and this line doesn't start there.`, "bad"); cross(i); }});
  function cross(i) { const e = G.e[i], to = e[0] === at ? e[1] : e[0]; used.push(i); at = to; const rest = G.e.length - used.length; if (!rest) says.tell(at === start ? "Every line is crossed exactly once, and you are back where you started. This is an Eulerian circuit!" : `Every line is crossed exactly once. But you started at ${start} and ended at ${at}, so it isn't a round trip.`, "win"); else if (!left(at).length) says.tell(`Stuck at ${at}, with ${count(rest, "line")} left. ${at} has the odd degree ${deg(at)}: you came in, and there is no way out.`.replace(/ \w has the odd degree (\d+)([^.]*)\./, (m, d) => d % 2 ? m : ` All lines at ${at} are used up.`), "bad"); else says.tell(`You are at ${at}. ${count(rest, "line is", "lines are")} left.`); show(); }
  function show() { pic.show(G, {v: at ? {[at]: "hot"} : {}, e: Object.fromEntries(used.map(i => [i, "done"])), note: Object.fromEntries(Object.keys(G.v).map(v => [v, deg(v)])), noteCls: Object.fromEntries(Object.keys(G.v).map(v => [v, deg(v) % 2 ? "hot" : "good"]))}); const odd = Object.keys(G.v).filter(v => deg(v) % 2).length; stats([[used.length + " of " + G.e.length, "lines crossed"], [odd, odd === 1 ? "odd vertex" : "odd vertices"]], nums); }
  const again = () => { at = start = null; used = []; says.tell("Click the place where you want to start. The numbers are the degrees, and odd ones are orange."); show(); }, load = k => { G = TOWNS[k][1]; again(); };
  box.append(choice({id: "bridges-k", label: "Graph", options: Object.keys(TOWNS).map(k => [k, TOWNS[k][0]]), value: "old", onchange: load}), host, says, nums, el("div", {class: "bar"}, button("Start again", again), button("Step back", () => { if (!used.length) return again(); const e = G.e[used.pop()]; at = e[0] === at ? e[1] : e[0]; says.tell(`Back at ${at}.`); show(); }))); load("old");
}

/* ---------- 13.12 Write it yourself ---------- */
{
  const GR = {ring: ["a ring of 4", 4, [[0, 1], [1, 2], [2, 3], [3, 0]]], two: ["two parts, 0-1-2 and 3-4", 5, [[0, 1], [1, 2], [3, 4]]], none: ["3 vertices, no edges", 3, []], k4: ["complete, 4 vertices", 4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]], star: ["a star with 0 in the middle", 5, [[0, 1], [0, 2], [0, 3], [0, 4]]], path: ["a path 0-1-2-3-4", 5, [[0, 1], [1, 2], [2, 3], [3, 4]]], one: ["a single vertex", 1, []]};
  const M = (n, e) => { const m = range(n).map(() => Array(n).fill(false)); e.forEach(([a, b]) => { m[a][b] = m[b][a] = true; }); return m; }, L = (n, e) => range(n).map(v => e.filter(x => x.includes(v)).map(x => x[0] === v ? x[1] : x[0]).sort((a, b) => a - b));
  const jm = m => `new boolean[][]{${m.map(r => `{${r.join(", ")}}`).join(", ")}}`, jl = l => `new int[][]{${l.map(r => `{${r.join(", ")}}`).join(", ")}}`, comp = (n, e) => parts({v: Object.fromEntries(range(n).map(i => [i, [0, 0]])), e: e.map(x => x.map(String))}).length;
  const dist = (n, e, s, t) => { const l = L(n, e), d = Array(n).fill(-1), q = [s]; d[s] = 0; for (const v of q) for (const w of l[v]) if (d[w] < 0) { d[w] = d[v] + 1; q.push(w); } return d[t]; };
  const DFS = "static void visit(int[][] next, boolean[] visited, int v) { visited[v] = true; for (int w : next[v]) if (!visited[w]) visit(next, visited, w); }";
  const picture = (m, snap, t) => { if (!t.g) return; const [, n, e] = GR[t.g]; graph(m, {w: 260, h: 200, max: 280}).show({v: n === 1 ? {0: [130, 100]} : ring(range(n), 130, 100, 74), e: e.map(x => x.map(String))}); };
  practice(lab("lab-write"), {id: "ch13", prelude: "", picture, tasks: [
    {key: "degree", name: "Degree", ask: "edge is the adjacency matrix of an undirected graph. Return the degree of vertex v.", stub: "static int degree(boolean[][] edge, int v) {\n\n    return 0;\n}", answer: "static int degree(boolean[][] edge, int v) {\n    int count = 0;\n    for (int w = 0; w < edge.length; w++) {\n        if (edge[v][w]) count++;\n    }\n    return count;\n}", note: "With adjacency lists, it would just be next[v].length.", tests: [["ring", 2], ["two", 1], ["none", 0], ["star", 0], ["star", 3]].map(([g, v]) => ({g, show: `vertex ${v} in ${GR[g][0]}`, code: `return "" + degree(${jm(M(GR[g][1], GR[g][2]))}, ${v});`, want: String(GR[g][2].filter(x => x.includes(v)).length)}))},
    {key: "reach", name: "Is there a path?", ask: "next holds the adjacency lists. Return true if there is a path from a to b. The array visited is all false at first. (Every vertex has a path of length 0 to itself.)", stub: "static boolean hasPath(int[][] next, boolean[] visited, int a, int b) {\n\n    return false;\n}", answer: "static boolean hasPath(int[][] next, boolean[] visited, int a, int b) {\n    if (a == b) return true;\n    visited[a] = true;\n    for (int w : next[a]) {\n        if (!visited[w] && hasPath(next, visited, w, b)) {\n            return true;\n        }\n    }\n    return false;\n}", note: "This is DFS that stops as soon as it finds b.", tests: [["path", 0, 4], ["two", 0, 2], ["two", 2, 3], ["none", 1, 1], ["ring", 3, 1]].map(([g, a, b]) => ({g, show: `from ${a} to ${b} in ${GR[g][0]}`, code: `return "" + hasPath(${jl(L(GR[g][1], GR[g][2]))}, new boolean[${GR[g][1]}], ${a}, ${b});`, want: String(dist(GR[g][1], GR[g][2], a, b) >= 0)}))},
    {key: "parts", name: "Count the components", ask: "Return the number of connected components. visit(next, visited, v) is ready to use. It marks v and everything that can be reached from it.", prelude: DFS, stub: "static int components(int[][] next) {\n    boolean[] visited = new boolean[next.length];\n\n    return 0;\n}", answer: "static int components(int[][] next) {\n    boolean[] visited = new boolean[next.length];\n    int count = 0;\n    for (int v = 0; v < next.length; v++) {\n        if (!visited[v]) {\n            visit(next, visited, v);\n            count++;\n        }\n    }\n    return count;\n}", note: "Although visit is inside a loop, the total time is O(V + E), because every vertex is visited only once.", tests: ["two", "none", "ring", "one", "k4"].map(g => ({g, show: GR[g][0], code: `return "" + components(${jl(L(GR[g][1], GR[g][2]))});`, want: String(comp(GR[g][1], GR[g][2]))}))},
    {key: "euler", name: "Round trip", ask: "The graph is connected, and next holds its adjacency lists. Return true if it has an Eulerian circuit.", stub: "static boolean hasCircuit(int[][] next) {\n\n    return true;\n}", answer: "static boolean hasCircuit(int[][] next) {\n    for (int[] list : next) {\n        if (list.length % 2 != 0) return false;\n    }\n    return true;\n}", note: "Three centuries ago, this was an open problem. Now it is a loop.", tests: ["ring", "path", "k4", "star", "one"].map(g => ({g, show: GR[g][0], code: `return "" + hasCircuit(${jl(L(GR[g][1], GR[g][2]))});`, want: String(L(GR[g][1], GR[g][2]).every(l => l.length % 2 === 0))}))},
  ]});
}

Book.start();
})();

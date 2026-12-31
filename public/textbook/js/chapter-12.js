/* Chapter 12: Sets. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, table, lane, vars, object, shuffled, drawArray, programs, workshop, practice, tree} = Book;
const range = n => Array.from({length: n}, (_, i) => i), braces = l => l.length ? `{${l.join(", ")}}` : "∅, the empty set", mix = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
/* the forest in a parent array as nodes for Book.tree; more(i) adds properties */
const forest = (parent, more = () => ({})) => { const kids = parent.map(() => []); parent.forEach((p, i) => { if (p !== i) kids[p].push(i); }); const make = i => ({id: i, text: i, kids: kids[i].map(make), ...more(i)}); return parent.map((p, i) => p === i ? make(i) : null).filter(Boolean); };
const root = (parent, i) => { while (parent[i] !== i) i = parent[i]; return i; }, way = (parent, i) => { const p = [i]; while (parent[i] !== i) p.push(i = parent[i]); return p; };
const tall = parent => Math.max(...parent.map((_, i) => way(parent, i).length - 1)), groups = parent => { const m = new Map(); parent.forEach((_, i) => { const r = root(parent, i); m.set(r, [...(m.get(r) || []), i]); }); return [...m.values()]; };

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}); g.append(svg("path", {d: "M260 62A115 115 0 0 1 260 238A115 115 0 0 1 260 62Z", style: "fill:var(--pop)"}), svg("circle", {cx: 186, cy: 150, r: 115, pathLength: 1, class: "base"}), svg("circle", {cx: 334, cy: 150, r: 115, pathLength: 1}));
  [[110, 110], [96, 172], [150, 206], [150, 72], [410, 118], [396, 190], [352, 78]].forEach(([x, y]) => g.append(svg("circle", {cx: x, cy: y, r: 9, style: "fill:#7d8be8;stroke:none"}))); $("opener").append(g);
}

/* ---------- 12.1 Two sets ---------- */
{
  const box = lab("lab-venn"), host = el("div", {class: "canvas"}), out = el("div"), says = el("p", {class: "says", role: "status"}), REG = {A: "M260 48.8A115 115 0 1 0 260 231.2A115 115 0 0 1 260 48.8Z", B: "M260 48.8A115 115 0 1 1 260 231.2A115 115 0 0 0 260 48.8Z", AB: "M260 48.8A115 115 0 0 1 260 231.2A115 115 0 0 1 260 48.8Z"};
  const grid = (xs, ys) => ys.flatMap(y => xs.map(x => [x, y])), SLOT = {A: grid([112, 160], [92, 140, 188]).concat([[136, 60], [136, 220], [190, 60], [190, 220]]), B: grid([360, 408], [92, 140, 188]).concat([[384, 60], [384, 220], [330, 60], [330, 220]]), AB: grid([260], [140, 98, 182]).concat([[236, 119], [284, 119], [236, 161], [284, 161], [260, 205], [260, 75], [236, 190]]), out: [[30, 30], [490, 30], [30, 250], [490, 250], [30, 140], [490, 140], [30, 85], [490, 85], [30, 195], [490, 195]]};
  const OPS = {union: ["A ∪ B", ["A", "B", "AB"], "in A or in B, or in both"], inter: ["A ∩ B", ["AB"], "in A and in B"], ab: ["A − B", ["A"], "in A, but not in B"], ba: ["B − A", ["B"], "in B, but not in A"], comp: ["A′", ["B", "out"], "not in A"]}, NEXT = {out: "A", A: "AB", AB: "B", B: "out"}, NAME = {out: "in neither set", A: "only in A", B: "only in B", AB: "in both sets"};
  let at = {1: "out", 2: "AB", 3: "A", 4: "B", 5: "A", 6: "B", 7: "A", 8: "B", 9: "out", 10: "B"}, op = "union", moved = 0;
  function show() {
    const on = OPS[op][1], g = svg("svg", {viewBox: "0 0 520 280", class: "venn"}), used = {}; g.append(svg("rect", {x: 2, y: 2, width: 516, height: 276, rx: 10, class: on.includes("out") ? "on" : ""})); for (const k of ["A", "B", "AB"]) g.append(svg("path", {d: REG[k], class: on.includes(k) ? "on" : "off"})); g.append(svg("circle", {cx: 190, cy: 140, r: 115}), svg("circle", {cx: 330, cy: 140, r: 115}), svg("text", {x: 92, y: 34, class: "nm12"}, "A"), svg("text", {x: 428, y: 34, class: "nm12"}, "B"));
    for (const n of Object.keys(at)) { const r = at[n], k = used[r] || 0, [x, y] = SLOT[r][k]; used[r] = k + 1; const t = svg("g", {class: "num12" + (+n === moved ? " moved" : ""), tabindex: 0, role: "button", "aria-label": `${n}, ${NAME[r]}`, transform: `translate(${x} ${y})`, "data-n": n}, svg("circle", {r: 17}), svg("text", {y: 6}, n)); const go = () => { at[n] = NEXT[r]; moved = +n; show(); host.querySelector(`[data-n="${n}"]`).focus({preventScroll: true}); }; t.addEventListener("click", go); t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); g.append(t); }
    host.replaceChildren(g); const pick = rs => Object.keys(at).filter(n => rs.includes(at[n])).map(Number).sort((a, b) => a - b), res = pick(on);
    out.replaceChildren(el("dl", {class: "facts"}, el("dt", {}, "A"), el("dd", {}, braces(pick(["A", "AB"]))), el("dt", {}, "B"), el("dd", {}, braces(pick(["B", "AB"]))), el("dt", {}, OPS[op][0]), el("dd", {class: "result12"}, braces(res)))); says.textContent = `${OPS[op][0]} contains every x that is ${OPS[op][2]}. That is ${res.length ? count(res.length, "element") : "nothing at the moment"}.`; }
  box.append(choice({id: "venn-op", label: "Operation", options: Object.keys(OPS).map(k => [k, OPS[k][0]]), value: op, onchange(v) { op = v; show(); }}), host, el("p", {class: "small"}, "The universe is 1 to 10. Click a number to move it to another place."), out, says); show();
}

/* ---------- 12.2 Two fingers ---------- */
{
  const SRC = {inter: ["intersection", `static int intersection(int[] a, int[] b, int[] out) {
    int i = 0;    // finger in a
    int j = 0;    // finger in b
    int n = 0;    // size of the result
    while (i < a.length && j < b.length) {
        if (a[i] == b[j]) {
            out[n++] = a[i];    // in both sets
            i++;
            j++;
        } else if (a[i] < b[j]) {
            i++;                // only in a
        } else {
            j++;                // only in b
        }
    }
    return n;
}`], union: ["union", `static int union(int[] a, int[] b, int[] out) {
    int i = 0;    // finger in a
    int j = 0;    // finger in b
    int n = 0;    // size of the result
    while (i < a.length || j < b.length) {
        if (j == b.length || (i < a.length && a[i] < b[j])) {
            out[n++] = a[i++];    // only in a
        } else if (i == a.length || b[j] < a[i]) {
            out[n++] = b[j++];    // only in b
        } else {
            out[n++] = a[i++];    // in both sets,
            j++;                  // but taken once
        }
    }
    return n;
}`], diff: ["difference", `static int difference(int[] a, int[] b, int[] out) {
    int i = 0;    // finger in a
    int j = 0;    // finger in b
    int n = 0;    // size of the result
    while (i < a.length) {
        if (j == b.length || a[i] < b[j]) {
            out[n++] = a[i++];    // only in a
        } else if (a[i] == b[j]) {
            i++;                  // in both sets
            j++;
        } else {
            j++;                  // only in b
        }
    }
    return n;
}`]}; let A = [2, 3, 5, 7, 11, 13], B = [1, 3, 5, 7, 9, 11];
  const box = lab("lab-common"), P = programs(box, {id: "common", label: "Compute", options: [["inter", "A ∩ B"], ["union", "A ∪ B"], ["diff", "A − B"]]}, k => ({id: "common-run", method: SRC[k][0], source: SRC[k][1], args: () => [A, B, Array(12).fill(0)], speed: 700, say: ({snap}) => { const {a, b, i, j, n} = vars(snap); if (n === undefined) return "Both fingers start on the left."; const x = i < a.length ? a[i] : null, y = j < b.length ? b[j] : null; return x === null && y === null ? "Both sets are used up." : x === null ? "a is used up." : y === null ? "b is used up." : x === y ? `Both fingers point to ${x}, so it is in both sets.` : x < y ? `${x} is smaller than ${y}, so it can't come later in b. It is only in a.` : `${y} is smaller than ${x}, so it can't come later in a. It is only in b.`; },
    controls: el("div", {class: "bar"}, button("Other sets", () => { const some = () => shuffled(30).map(v => v % 20 + 1).filter((v, i, l) => l.indexOf(v) === i).slice(0, 6).sort((a, b) => a - b); A = some(); B = some(); P.reload(); })),
    draw(stage, {snap, end, run}) { const v = end ? vars(run.trace[run.trace.length - 1]) : vars(snap), n = v.n || 0, row = (t, l, name, i) => [el("h4", {}, t), drawArray(l, {pointers: !end && i !== undefined ? {[name]: i} : {}, hot: !end && i < l.length ? [i] : [], done: range(l.length).filter(k => k < (end ? l.length : i || 0))})]; stage.replaceChildren(...row("A", A, "i", v.i), ...row("B", B, "j", v.j), el("h4", {}, "Result"), n ? drawArray(v.out.slice(0, n)) : el("p", {class: "small"}, "nothing yet")); },
    summary: ({run}) => `${count(+run.text, "element")} in the result. The two fingers moved past ${A.length} and ${B.length} elements at most.`})); 
}

/* ---------- 12.3 Connect the computers ---------- */
const TINT = i => `var(--s${i % 7 + 1})`;
{
  const box = lab("lab-network"), host = el("div", {class: "canvas"}), says = el("p", {class: "verdict", role: "status"}), nums = el("div", {class: "stats"}), N = "ABCDEFGHIJ", P = [[60, 60], [190, 40], [330, 60], [460, 50], [110, 150], [250, 140], [400, 150], [50, 240], [190, 235], [340, 240]]; let parent, cables, sel, extra, quiz;
  const tell = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; }, set = i => groups(parent).find(g => g.includes(i)).map(k => N[k]);
  function link(a, b) { const ra = root(parent, a), rb = root(parent, b); cables.push([a, b, ra === rb]); if (ra === rb) { extra++; tell(`${N[a]} and ${N[b]} were in the same group already, so this cable changes nothing.`); } else { const s = set(a).length, t = set(b).length; if (s < t) parent[ra] = rb; else parent[rb] = ra; tell(`A group of ${s} and a group of ${t} have become one group: ${set(a).join(", ")}.`, groups(parent).length === 1 ? "win" : ""); } }
  function pick(i) { if (sel === null) { sel = i; tell(`${N[i]} is selected. Click another computer to connect the two.`); } else if (sel === i) { sel = null; tell("Click two computers to connect them."); } else { link(sel, i); sel = null; } show(); }
  function show() {
    const g = svg("svg", {viewBox: "0 0 520 285", class: "net12"}), G = groups(parent).filter(x => x.length > 1).map(x => Math.min(...x)).sort((a, b) => a - b), color = i => { const g = groups(parent).find(x => x.includes(i)); if (g.length < 2) return "var(--soft)"; const f = Math.min(...g); return TINT(f < 7 ? f : range(7).find(c => !G.includes(c))); }; for (const [a, b, dull] of cables) g.append(svg("path", {d: `M${P[a]}L${P[b]}`, class: dull ? "dull" : "", style: `stroke:${color(a)}`}));
    P.forEach(([x, y], i) => { const t = svg("g", {class: "pc12" + (sel === i ? " sel" : ""), tabindex: 0, role: "button", "data-i": i, "aria-label": `Computer ${N[i]}`, transform: `translate(${x} ${y})`}, svg("rect", {x: -23, y: -18, width: 46, height: 36, rx: 7, style: `fill:${color(i)}`}), svg("text", {y: 6}, N[i])), go = () => { pick(i); host.querySelector(`[data-i="${i}"]`).focus({preventScroll: true}); }; t.addEventListener("click", go); t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); g.append(t); });
    host.replaceChildren(g); stats([[groups(parent).length, "groups"], [cables.length, "cables"], [extra, "unnecessary"]], nums); any.disabled = cables.length > 30; }
  const any = button("Add a random cable", () => { let a, b; do { a = rand(0, 9); b = rand(0, 9); } while (a === b || cables.some(([x, y]) => x === a && y === b || x === b && y === a)); sel = null; link(a, b); show(); }, {class: "main"});
  const start = () => { parent = range(10); cables = []; sel = null; extra = 0; [[0, 4], [2, 3], [5, 8]].forEach(([a, b]) => link(a, b)); tell("Computers with the same color can reach each other. Click two of them to connect them."); show(); };
  box.append(host, says, nums, el("div", {class: "bar"}, any, button("Start over", start))); start();
}

/* ---------- 12.4 A forest of sets ---------- */
{
  const box = lab("lab-forest"), host = el("div"), cells = el("div"), says = el("p", {class: "verdict", role: "status"}), pic = tree(host, {up: true, minHeight: 240, gap: 10, onpick: n => pick(n.id)}); let parent, sel, marks, hot;
  const tell = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; }, chosen = () => sel.length === 2;
  function pick(i) { marks = new Map(); hot = []; if (sel.includes(i)) sel = sel.filter(x => x !== i); else sel = [...sel, i].slice(-2); tell(sel.length === 2 ? `${sel[0]} and ${sel[1]} are selected. Merge their sets, or ask if they are in the same one.` : sel.length ? `${sel[0]} is selected. Select a second node.` : "Select two nodes."); show(); }
  const both = () => { const [a, b] = sel, pa = way(parent, a), pb = way(parent, b); marks = new Map([...pa, ...pb].map(i => [i, "path"])); hot = [pa[pa.length - 1], pb[pb.length - 1]]; return [a, b, hot[0], hot[1], pa.length + pb.length - 2]; };
  const same = button("Same set?", () => { const [a, b, ra, rb, k] = both(); tell(`find(${a}) is ${ra}, and find(${b}) is ${rb}. ${ra === rb ? "They are in the same set." : "They are in different sets."} ${count(k, "link")} followed.`, ra === rb ? "win" : ""); show(); });
  const union = button("Union", () => { const [a, b, ra, rb] = both(); if (ra === rb) tell(`Both have the root ${ra}. They are in the same set already, so nothing changes.`); else { parent[ra] = rb; tell(`find(${a}) is ${ra}, and find(${b}) is ${rb}. The root ${ra} gets ${rb} as its parent. That is the only link that changes.`, "win"); } show(); }, {class: "main"});
  const make = button("makeSet", () => { parent.push(parent.length); marks = new Map(); hot = [parent.length - 1]; tell(`${parent.length - 1} is a new set of its own. It is its own representative.`); show(); });
  function show() { pic.show(forest(parent), {hot: [...new Set([...sel, ...hot])], marks}); cells.replaceChildren(drawArray(parent, {hot: sel, label: `parent: ${parent.join(", ")}`})); same.disabled = union.disabled = !chosen(); make.disabled = parent.length > 13; }
  const start = p => () => { parent = p(); sel = []; marks = new Map(); hot = []; pic.reset(); tell("Click two nodes to select them."); show(); };
  box.append(host, el("div", {class: "bar"}, union, same, make, button("All on their own", start(() => range(10))), button("Two sets", start(() => [6, 1, 3, 3, 2, 3, 1, 1, 2, 7, 3, 3, 1, 9].map((p, i) => i ? p : 6)))), says, el("h4", {}, "The same forest as an array: parent[x] is the parent of x"), cells); start(() => [6, 1, 3, 3, 2, 3, 1, 1, 2, 7])();
}

/* ---------- 12.5 Three rules, the same unions ---------- */
{
  const box = lab("lab-balance"), RULES = [["none", "No rule"], ["weight", "By weight"], ["height", "By height"]], host = el("div", {class: "three12"}), says = el("p", {class: "verdict", role: "status"}), n = 8, PLANS = {row: () => range(n - 1).map(i => [i, i + 1]), pairs: () => [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [4, 6], [1, 5]], random: () => { const p = range(n), out = []; while (out.length < n - 1) { const a = rand(0, n - 1), b = rand(0, n - 1); if (root(p, a) !== root(p, b)) { p[root(p, a)] = root(p, b); out.push([a, b]); } } return out; }}; let kind = "row", plan, at, F;
  const parts = RULES.map(([k, t]) => { const h = el("div"), s = el("div", {class: "stats"}); host.append(el("div", {}, el("h4", {}, t), h, s)); return {k, s, pic: tree(h, {up: true, minHeight: 250, level: 44, gap: 6})}; });
  function start() { plan = PLANS[kind](); at = 0; F = parts.map(() => ({p: range(n), w: Array(n).fill(1), h: Array(n).fill(0)})); parts.forEach(x => x.pic.reset()); show(); says.textContent = `First comes union(${plan[0].join(", ")}).`; }
  function step() { const [a, b] = plan[at++]; F.forEach((f, i) => { let x = root(f.p, a), y = root(f.p, b); const k = parts[i].k; if (k === "weight" && f.w[x] > f.w[y] || k === "height" && f.h[x] > f.h[y]) [x, y] = [y, x]; f.p[x] = y; f.w[y] += f.w[x]; f.h[y] = Math.max(f.h[y], f.h[x] + 1); f.hot = [x, y]; }); show(); const t = F.map(f => tall(f.p)); says.className = "verdict" + (at === plan.length ? " win" : ""); says.textContent = `union(${a}, ${b}) is done. Heights: ${t[0]} without a rule, ${t[1]} by weight, ${t[2]} by height.${at === plan.length ? kind === "row" ? " Without a rule, it is a chain." : kind === "pairs" ? " This is the worst case for the rules: 8 nodes, and the height is log₂ 8 = 3. It can't get worse." : "" : ` Next: union(${plan[at].join(", ")}).`}`; }
  function show() { parts.forEach((x, i) => { x.pic.show(forest(F[i].p), {hot: F[i].hot || []}); stats([[tall(F[i].p), "height"]], x.s); }); go.disabled = all.disabled = at === plan.length; }
  const go = button("Next union", step, {class: "main"}), all = button("Do them all", () => { while (at < plan.length) step(); });
  box.append(choice({id: "balance-k", label: "The unions come", options: [["row", "In a row: (0, 1), (1, 2), …"], ["pairs", "In equal pairs"], ["random", "At random"]], value: kind, onchange(v) { kind = v; says.className = "verdict"; start(); }}), host, says, el("div", {class: "bar"}, go, all, button("Start over", start))); start(); step(); step();
}

/* ---------- 12.6 Find, and flatten ---------- */
{
  const box = lab("lab-squash"), host = el("div"), says = el("p", {class: "verdict", role: "status"}), nums = el("div", {class: "stats"}), pic = tree(host, {up: true, minHeight: 330, onpick: n => find(n.id)}); let parent, on = true, calls, links;
  const FIRST = [9, 6, 9, 9, 8, 8, 9, 6, 2, 9, 3, 5, 5], tell = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; };
  function find(i) { const p = way(parent, i), r = p[p.length - 1], k = p.length - 1; calls++; links += k; const moved = on ? p.slice(0, -2) : []; moved.forEach(x => { parent[x] = r; }); pic.show(forest(parent), {hot: [i, r], marks: new Map(p.map(x => [x, "path"]))});
    tell(k ? `find(${i}): ${p.join(" → ")}. That is ${count(k, "link")}, and the representative is ${r}.${moved.length ? ` Now ${join(moved)} ${moved.length > 1 ? "link" : "links"} directly to ${r}.` : on ? " There is nothing to shorten." : ""}` : `find(${i}) returns ${i} itself, because it is the root.`, moved.length ? "win" : ""); nice(); }
  const nice = () => stats([[calls, "calls of find"], [links, "links followed"], [tall(parent), "height"]], nums);
  function start() { parent = [...FIRST]; calls = links = 0; pic.reset(); pic.show(forest(parent)); tell("Click a node to call find for it. Start with 11, at the bottom, and then click it again."); nice(); }
  box.append(choice({id: "squash-c", label: "Path compression", options: [["on", "On"], ["off", "Off"]], value: "on", onchange(v) { on = v === "on"; start(); }}), host, says, nums, el("div", {class: "bar"}, button("Call find for every node", () => { for (const i of range(parent.length)) find(i); tell(`${count(calls, "call")} of find so far, and ${count(links, "link")} followed. ${on ? "Everything is flat now." : "Without compression, the next round will cost the same again."}`); pic.show(forest(parent)); }), button("Start over", start))); start();
}

/* ---------- 12.7 Union-find as a class ---------- */
workshop(lab("lab-code"), {id: "find12", cls: "UnionFind", make: "new UnionFind(8)", two: 3, label: "Elements for the next call, from 0 to 7", values: [0], start: [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [4, 6]].map(([a, b]) => ({name: "union", returns: "void", text: `union(${a}, ${b})`})),
  view(mount) { const host = el("div"), cells = el("div"); mount.append(host, cells); const pic = tree(host, {up: true, minHeight: 230, gap: 10, level: 54});
    return {reset: () => pic.reset(), show(s) { const f = object(s, "UnionFind"), ok = f && f.parent && f.size && f.parent.every((p, i) => { for (let k = 0; k < 40; k++) { if (f.parent[i] === undefined) return false; if (f.parent[i] === i) return true; i = f.parent[i]; } return false; }), top = s.frames[s.frames.length - 1], v = Object.fromEntries((top ? top.vars : []).map(x => [x.name, x.value])), here = Object.entries(v).filter(([k, x]) => ["x", "root", "a", "b", "node"].includes(k) && Number.isInteger(x) && x >= 0 && x < 8);
      if (ok) pic.show(forest(f.parent), {hot: s.frames.length > 1 ? here.map(q => q[1]) : [], pills: []}); else pic.show(null); const ptr = {}; if (s.frames.length > 1) here.forEach(([k, i]) => { ptr[k] = i; }); const hot = n => [...new Set((s.touch || []).map(t => t.i))];
      cells.replaceChildren(...(f && f.parent ? [el("h4", {}, "parent"), drawArray(f.parent, {pointers: ptr, hot: hot()})] : []), ...(f && f.size ? [el("h4", {}, "size (only correct for the roots)"), drawArray(f.size)] : [])); }}; },
  describe: s => { const f = object(s, "UnionFind"); if (!f || !f.parent) return ""; const g = f.parent.every((p, i) => { for (let k = 0; k < 40; k++) { if (f.parent[i] === i) return true; i = f.parent[i]; } return false; }) ? groups(f.parent) : []; return g.length ? `${count(g.length, "set")}: ${g.map(braces).join(", ")}.` : ""; }, health: s => { const f = object(s, "UnionFind"); return f && f.parent && f.parent.every((p, i) => { for (let k = 0; k < 40; k++) { if (f.parent[i] === i) return true; i = f.parent[i]; } return false; }) ? "" : "But the links run in a circle, so find would never end."; }, source: `class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int x = 0; x < n; x++) {
            parent[x] = x;    // makeSet(x)
            size[x] = 1;
        }
    }

    int find(int x) {
        int root = x;
        while (parent[root] != root) {
            root = parent[root];
        }
        while (parent[x] != root) {    // compress
            int next = parent[x];
            parent[x] = root;
            x = next;
        }
        return root;
    }

    void union(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (size[a] < size[b]) {
            int old = a;    // a gets the larger one
            a = b;
            b = old;
        }
        parent[b] = a;
        size[a] += size[b];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}`});

/* ---------- 12.8 Count the steps ---------- */
{
  const box = lab("lab-cost"), rows = el("div", {class: "waits work9"}), says = el("p", {class: "says", role: "status"}); let n = 1000, kind = "row";
  function run(plan, asks, weight, squash) { const p = range(n), w = Array(n).fill(1); let c = 0; const find = x => { let r = x; while (p[r] !== r) { r = p[r]; c++; } c++; if (squash) while (p[x] !== r) { const y = p[x]; p[x] = r; x = y; } return r; }; plan.forEach(([a, b], i) => { let x = find(a), y = find(b); if (x !== y) { if (weight && w[x] > w[y]) [x, y] = [y, x]; p[x] = y; w[y] += w[x]; } find(asks[i]); }); return c; }
  function show() {
    const ids = kind === "row" ? range(n) : mix(range(n)), plan = kind === "row" ? ids.slice(1).map((x, i) => [ids[0], x]) : ids.slice(1).map((x, i) => [x, ids[rand(0, i)]]), asks = plan.map(() => ids[rand(0, n - 1)]), got = [["Names in an array", (n - 1) * (n + 3)], ["Forest, no rule", run(plan, asks, false, false)], ["Union by weight", run(plan, asks, true, false)], ["Compression only", run(plan, asks, false, true)], ["Weight and compression", run(plan, asks, true, true)]], top = Math.max(...got.map(g => g[1])), best = Math.min(...got.map(g => g[1]));
    rows.replaceChildren(...got.map(([t, c]) => el("div", {}, el("span", {class: "nm"}, t), el("div", {class: "track"}, el("div", {class: c === best ? "good" : null, style: `width:${Math.max(.5, c / top * 100)}%`})), el("b", {}, fmt(c))))); const calls = 3 * (n - 1);
    says.textContent = `${fmt(n - 1)} unions, with one question after each. With both tricks, that is ${fmt(+(got[4][1] / calls).toFixed(2))} steps for each call of find, on average.${kind === "row" ? " Without a rule, the forest becomes a chain here." : " For random unions, even the forest without a rule isn't bad."}`; }
  box.append(el("div", {class: "pair"}, slider({id: "cost-n", label: "Elements:", min: 100, max: 5000, step: 100, value: n, show: fmt, oninput(v) { n = v; show(); }}), choice({id: "cost-k", label: "The unions are", options: [["row", "An unlucky sequence"], ["random", "Random"]], value: kind, onchange(v) { kind = v; show(); }})), el("h4", {}, "Steps (elements looked at)"), rows, says); show();
}

/* ---------- 12.9 Build a maze ---------- */
{
  const box = lab("lab-maze"), host = el("div", {class: "canvas"}), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"}), W = 18, H = 10, S = 28; let parent, walls, open, tried, way1, timer = 0, last;
  const tell = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; }, sets = () => parent.filter((p, i) => p === i).length, stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; };
  function start() { stop(); parent = range(W * H); walls = mix(range(W * H).flatMap(i => [...((i + 1) % W ? [[i, i + 1]] : []), ...(i + W < W * H ? [[i, i + W]] : [])])); open = new Set(); tried = 0; way1 = null; last = null; tell(`${W * H} rooms, and each one is a set of its own.`); show(); }
  function step() { if (sets() === 1) return stop(); const [a, b] = last = walls[tried++], x = root(parent, a), y = root(parent, b); last.same = x === y; if (x !== y) { parent[x] = y; open.add(a + "," + b); } if (sets() === 1) { stop(); tell(`Done. All rooms are in one set, and ${open.size} walls are gone. ${tried - open.size} walls had to stay, because there was a way already.`, "win"); } else tell(last.same ? "The rooms on both sides are in the same set already. This wall stays." : "The rooms on both sides were in different sets. The wall is gone, and the sets are one."); }
  function solve() { const from = new Map([[0, null]]), q = [0]; for (const i of q) for (const [j, k] of [[i + 1, `${i},${i + 1}`], [i - 1, `${i - 1},${i}`], [i + W, `${i},${i + W}`], [i - W, `${i - W},${i}`]]) if (open.has(k) && !from.has(j)) { from.set(j, i); q.push(j); } const p = []; for (let i = W * H - 1; i !== null; i = from.get(i)) p.push(i); way1 = way1 ? null : p; if (way1) tell(`The only way from the top left to the bottom right goes through ${p.length} rooms.`, "win"); show(); }
  function show() {
    const g = svg("svg", {viewBox: `-3 -3 ${W * S + 6} ${H * S + 6}`, class: "maze12", role: "img", "aria-label": `A maze with ${sets()} separate parts`}), done = sets() === 1, size = new Map(); parent.forEach((_, i) => { const r = root(parent, i); size.set(r, (size.get(r) || 0) + 1); });
    parent.forEach((_, i) => { const r = root(parent, i); if (!done && size.get(r) > 1) g.append(svg("rect", {x: i % W * S, y: Math.floor(i / W) * S, width: S, height: S, style: `fill:${TINT(r * 5)};opacity:.45`})); });
    if (way1) g.append(svg("path", {d: "M" + way1.map(i => `${(i % W + .5) * S} ${(Math.floor(i / W) + .5) * S}`).join("L"), class: "way"})); let d = "", hot = ""; const line = (a, b) => b === a + 1 ? `M${(b % W) * S} ${Math.floor(a / W) * S}v${S}` : `M${(a % W) * S} ${Math.floor(b / W) * S}h${S}`;
    for (const [a, b] of walls) if (!open.has(a + "," + b)) d += line(a, b); if (last && !done) hot = line(...last); g.append(svg("path", {d: d + `M0 ${S}V${H * S}H${W * S}M${W * S} ${(H - 1) * S}V0H0`, class: "wall"})); if (hot) g.append(svg("path", {d: hot, class: last.same ? "stay" : "gone"})); host.replaceChildren(g);
    stats([[sets(), "sets"], [open.size, "walls removed"], [tried - open.size, "walls kept"]], nums); one.disabled = play.disabled = all.disabled = done; path.disabled = !done; path.textContent = way1 ? "Hide the way" : "Show the way"; }
  const one = button("Try one wall", () => { stop(); step(); show(); }, {class: "main"}), play = button("Play", () => { if (timer) return stop(); play.textContent = "Pause"; timer = setInterval(() => { if (!box.isConnected) return stop(); for (let k = 0; k < 2; k++) step(); show(); }, 120); }), all = button("Finish", () => { stop(); while (sets() > 1) step(); show(); }), path = button("Show the way", solve);
  box.append(host, says, nums, el("div", {class: "bar"}, one, play, all, path, button("Start over", start))); start();
}

/* ---------- 12.10 Set operations, bit by bit ---------- */
{
  const box = lab("lab-bits"), host = el("div", {class: "canvas"}), says = el("p", {class: "says", role: "status"}), U = [..."abcdefg"], OPS = {or: ["Union", "a | b", (x, y) => x | y, "or"], and: ["Intersection", "a & b", (x, y) => x & y, "and"], minus: ["Difference", "a & ~b", (x, y) => x & (1 - y), "and not"], not: ["Complement of a", "~a & u", x => 1 - x, "not"]}; let A = [0, 1, 1, 1, 0, 0, 0], B = [0, 0, 0, 1, 1, 1, 0], op = "or";
  const set = l => braces(U.filter((_, i) => l[i])), num = l => parseInt(l.join(""), 2);
  function show(focus) {
    const o = OPS[op], R = A.map((x, i) => o[2](x, B[i])), one = op === "not", row = (name, l, cls, flip) => [el("b", {class: "nm"}, name), ...l.map((v, i) => flip ? el("button", {type: "button", class: "bit12 " + (v ? "one " : "") + cls, "data-k": name + i, "aria-pressed": String(!!v), "aria-label": `${U[i]} in ${name}`, onclick: () => { l[i] = 1 - l[i]; show(name + i); }}, String(v)) : el("span", {class: "bit12 " + (v ? "one " : "") + cls}, String(v))), el("span", {class: "set12"}, set(l))];
    host.replaceChildren(el("div", {class: "bits12"}, el("b", {class: "nm"}), ...U.map(u => el("span", {class: "head12"}, u)), el("span"), ...row("a", A, "", true), ...(one ? [] : row("b", B, "", true)), ...(op === "minus" ? row("~b", B.map(x => 1 - x), "soft12") : []), el("b", {class: "nm"}, "=") , ...row("", R, "res12").slice(1))); if (focus) host.querySelector(`[data-k="${focus}"]`).focus();
    says.replaceChildren(el("code", {}, o[1]), ` = 0b${R.join("")}. As a decimal number, this is `, el("code", {}, one ? `~${num(A)} & 127` : op === "minus" ? `${num(A)} & ~${num(B)}` : `${num(A)} ${op === "or" ? "|" : "&"} ${num(B)}`), ` = ${num(R)}.`); }
  box.append(choice({id: "bits-op", label: "Operation", options: Object.keys(OPS).map(k => [k, OPS[k][0]]), value: op, onchange(v) { op = v; show(); }}), el("p", {class: "small"}, "Click the bits of a and b to change the sets."), host, says); show();
}

/* ---------- 12.11 A set in one int ---------- */
workshop(lab("lab-bitset"), {id: "bits12", cls: "BitSet", values: [3, 5, 0, 7, 11, 5, 14], label: "Element for the next call, from 0 to 31", start: [1, 6].map(v => ({name: "add", returns: "void", text: `add(${v})`})),
  view(mount) { const host = el("div", {class: "canvas"}), nums = el("div"); mount.append(host, nums); return {reset() {}, show(s) { const f = object(s, "BitSet"), bits = f ? f.bits : 0, l = range(16).reverse(), top = s.frames[s.frames.length - 1], v = Object.fromEntries((top ? top.vars : []).map(x => [x.name, x.value])), line = (name, b, hot) => el("div", {class: "word12"}, el("h4", {}, name), el("div", {}, l.map(i => el("span", {class: "bit12 " + (b >>> i & 1 ? "one" : "") + (hot === i ? " hot12" : "")}, String(b >>> i & 1), el("small", {}, String(i))))));
    host.replaceChildren(line(`bits = ${bits}`, bits, Number.isInteger(v.i) ? v.i : -1), ...(Number.isInteger(v.i) && v.i >= 0 && v.i < 32 ? [line(`1 << ${v.i}`, 1 << v.i, v.i)] : []), ...(Number.isInteger(v.rest) ? [line("rest", v.rest)] : [])); nums.replaceChildren(el("p", {class: "small"}, bits >>> 16 ? "Some elements above 15 aren't shown." : "Only the 16 bits on the right are shown.")); }}; },
  describe: s => { const f = object(s, "BitSet"), b = f ? f.bits : 0; return `The set is ${braces(range(32).filter(i => b >>> i & 1))}.`; }, source: `class BitSet {
    int bits = 0;    // the empty set

    void add(int i) {
        bits = bits | (1 << i);
    }

    void remove(int i) {
        bits = bits & ~(1 << i);
    }

    boolean contains(int i) {
        return (bits & (1 << i)) != 0;
    }

    int size() {
        int count = 0;
        int rest = bits;
        while (rest != 0) {
            rest = rest & (rest - 1);    // drop the last 1
            count++;
        }
        return count;
    }
}`});

/* ---------- 12.12 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, SHOW = "static String show(int[] a) { String s = \"\"; for (int i = 0; i < a.length; i++) s = s + (i > 0 ? \" \" : \"\") + a[i]; return s; }", FIND = SHOW + "\nstatic int find(int[] parent, int x) { while (parent[x] != x) x = parent[x]; return x; }", set = b => braces(range(12).filter(i => b >> i & 1)).replace("∅, t", "t");
  const picture = (m, snap, test) => { if (!snap || !test.forest) return; const p = snap.heap.filter(o => o.items && o.items.length).map(o => o.items.map(x => x && x.value !== undefined ? x.value : x)).find(l => l.length === test.forest.length); const t = p && p.every((x, i) => { for (let k = 0; k < 30; k++) { if (!(p[i] >= 0)) return false; if (p[i] === i) return true; i = p[i]; } return false; }) ? p : null; if (t) tree(m, {up: true}).show(forest(t)); };
  const P1 = [1, 2, 3, 3, 3, 4], P2 = [0, 0, 1, 2, 3, 4, 6, 6], P3 = [0], P4 = [2, 2, 2, 5, 5, 5, 0];
  const squash = (p, x) => { p = [...p]; const r = root(p, x); while (p[x] !== r) { const y = p[x]; p[x] = r; x = y; } return `${r}, parent ${p.join(" ")}`; };
  practice(lab("lab-write"), {id: "ch12", prelude: SHOW, picture, tasks: [
    {key: "find", name: "Find", ask: "Return the representative of x, and let every node on the way link directly to it. A root is its own parent.", stub: "static int find(int[] parent, int x) {\n\n    return x;\n}", answer: "static int find(int[] parent, int x) {\n    if (parent[x] != x) {\n        parent[x] = find(parent, parent[x]);\n    }\n    return parent[x];\n}", note: "The solution uses recursion, and is even shorter than the two loops. The links are changed on the way back.", tests: [[P1, 0], [P2, 5], [P2, 7], [P3, 0], [P4, 6]].map(([p, x]) => ({show: `parent ${p.join(" ")}, find(${x})`, code: `int[] p = ${arr(p)}; int r = find(p, ${x}); return r + ", parent " + show(p);`, want: squash(p, x), forest: p}))},
    {key: "count", name: "Count the sets", ask: "Return the number of different sets in the forest.", stub: "static int countSets(int[] parent) {\n\n    return 0;\n}", answer: "static int countSets(int[] parent) {\n    int count = 0;\n    for (int x = 0; x < parent.length; x++) {\n        if (parent[x] == x) count++;\n    }\n    return count;\n}", note: "Each set has exactly one root, so you only have to count the roots.", tests: [P1, P2, P4, [0, 1, 2, 3], P3].map(p => ({show: `parent ${p.join(" ")}`, code: `return "" + countSets(${arr(p)});`, want: String(p.filter((x, i) => x === i).length), forest: p}))},
    {key: "loop", name: "Useful cables", ask: "Cable number i connects the computers a[i] and b[i], out of n computers. Return how many cables were useful, which means that they connected two groups that weren't connected before. find(parent, x) is ready to use.", prelude: FIND, stub: "static int useful(int n, int[] a, int[] b) {\n    int[] parent = new int[n];\n    for (int x = 0; x < n; x++) parent[x] = x;\n\n    return 0;\n}", answer: "static int useful(int n, int[] a, int[] b) {\n    int[] parent = new int[n];\n    for (int x = 0; x < n; x++) parent[x] = x;\n    int count = 0;\n    for (int i = 0; i < a.length; i++) {\n        int ra = find(parent, a[i]);\n        int rb = find(parent, b[i]);\n        if (ra != rb) {\n            parent[ra] = rb;\n            count++;\n        }\n    }\n    return count;\n}", note: "Replace the count by a sum of prices and sort the cables first, and you have the algorithm for Chapter 14.", tests: [[4, [0, 1, 2], [1, 2, 3]], [4, [0, 1, 2], [1, 2, 0]], [5, [0, 0, 1, 3], [1, 1, 0, 4]], [3, [], []], [6, [0, 2, 4, 0, 1, 3], [1, 3, 5, 2, 3, 5]]].map(([n, a, b]) => ({show: `n = ${n}, cables ${a.map((x, i) => `${x}-${b[i]}`).join(", ") || "none"}`, code: `return "" + useful(${n}, ${arr(a)}, ${arr(b)});`, want: String(a.reduce(([p, c], x, i) => { const r = root(p, x), s = root(p, b[i]); if (r !== s) { p[r] = s; c++; } return [p, c]; }, [range(n), 0])[1])}))},
    {key: "subset", name: "Subset", ask: "a and b are bit vectors. Return true if every element of a is also in b.", stub: "static boolean isSubset(int a, int b) {\n\n    return false;\n}", answer: "static boolean isSubset(int a, int b) {\n    return (a & ~b) == 0;\n}", note: "The parentheses are necessary. In Java, == is computed before &.", tests: [[0b0110, 0b1110], [0b0110, 0b0100], [0, 0b101], [0b1011, 0b1011], [0b1000, 0b0111]].map(([a, b]) => ({show: `${set(a)} and ${set(b)}`, code: `return "" + isSubset(${a}, ${b});`, want: String((a & ~b) === 0)}))},
  ]});
}

Book.start();
})();

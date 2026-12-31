/* The live picture of linked objects: draws the nodes, links and variables found in a MiniJava snapshot.

   const view = Book.memory(mount, {prev: true, rows: 2});
   view.show(snapshot);

   Nodes reachable from `head` stand in the top row, in order. Other nodes wait in the second row, and a node
   that nothing leads to any more is faded. Nodes keep their identity between calls, so they glide to their new
   places, and links that changed since the last picture are highlighted.
   Options: cls (class of a node, "Node"), next, prev, data (its field names; prev is off unless given), text(fields) (what to write in a node), width,
   rows (1 or 2), flat (put every node in the top row), fixed (nodes keep their places when head moves; use it with flat), pills (height kept free for stacked variable names). */
(function () {
"use strict";
const {el, svg, calm, drawVars} = Book;
const TOP = new Set(["head", "tail", "list", "first", "last", "top", "front", "back"]); // names drawn in blue; every other variable is orange
const LEAD = ["head", "list", "first", "top", "front"]; // the picture starts at the first of these that exists
let serial = 0;

Book.memory = function (mount, opt = {}) {
  const cls = opt.cls || "Node", NEXT = opt.next || "next", PREV = opt.prev === true ? "prev" : opt.prev, DATA = opt.data || "data";
  const text = opt.text || (f => f[DATA]), NW = opt.width || (PREV ? 132 : 100), NH = 46, LINK = 40, GAP = 46, PAD = 14, PH = 25, stack = opt.pills || 2, rows = opt.rows || 2;
  const Y1 = 16 + stack * PH, Y2 = Y1 + NH + 70, H = rows === 1 ? Y1 + NH + 34 : Y2 + NH + 12 + 2 * PH;
  const uid = "m" + ++serial, box = el("div", {class: "memory", tabindex: "0", role: "region"}), chips = el("div");
  mount.append(box, chips);
  let places = new Map(), links = new Map(), frame = 0;

  /* pull nodes, and the variables that point at them, out of a snapshot */
  function read(snap, hide) {
    const nodes = new Map(), pills = [], rest = [], top = snap.frames[snap.frames.length - 1];
    for (const o of snap.heap) if (o.cls === cls && !hide.has(o.id)) {
      const f = Object.fromEntries(o.fields.map(q => [q.name, q.value]));
      nodes.set(o.id, {id: o.id, live: o.live, data: text(f), next: f[NEXT] ? f[NEXT].id : 0, prev: PREV && f[PREV] ? f[PREV].id : 0});
    }
    const add = v => { if (v.type === cls && v.value) pills.push({name: v.name, id: v.value.id}); else if (!(v.value && v.value.ref)) rest.push(v); };
    for (const o of snap.heap) if (o.cls !== cls && o.live) o.fields.forEach(add);
    if (top) top.vars.forEach(add);
    return {nodes, pills, rest};
  }
  /* decide a column and a row for every node */
  function arrange({nodes, pills}) {
    const spot = new Map(), first = [], follow = (id, into) => { while (id && nodes.has(id) && !into.includes(id) && !spot.has(id)) { into.push(id); spot.set(id, null); id = nodes.get(id).next; } return into; };
    const lead = !opt.fixed && LEAD.map(n => pills.find(p => p.name === n)).find(Boolean);
    if (lead) follow(lead.id, first);
    const pointed = new Set([...nodes.values()].map(n => n.next)), chains = [];
    for (const pass of [n => !pointed.has(n.id), () => true]) for (const n of nodes.values()) if (!spot.has(n.id) && pass(n)) chains.push(follow(n.id, []));
    if (opt.flat) { [first, ...chains].flat().forEach((id, i) => spot.set(id, {c: i, r: 0})); return spot; }
    first.forEach((id, i) => spot.set(id, {c: i, r: 0}));
    const wait = chains.map(ids => {
      const end = nodes.get(ids[ids.length - 1]), aim = first.indexOf(end.next), back = first.indexOf(nodes.get(ids[0]).prev), old = places.get(ids[0]);
      return {ids, c: aim >= 0 ? Math.max(0, aim - ids.length + .5) : back >= 0 ? back + .5 : old ? old.c : opt.park || 0};
    }).sort((a, b) => a.c - b.c);
    let free = 0;
    for (const w of wait) { w.c = Math.max(w.c, free); w.ids.forEach((id, i) => spot.set(id, {c: w.c + i, r: 1})); free = w.c + w.ids.length; }
    return spot;
  }
  const X = p => PAD + p.c * (NW + GAP), Y = p => Y1 + p.r * (Y2 - Y1);

  function paint(state, at, fresh, W) {
    const {nodes, pills} = state, g = svg("svg", {viewBox: `0 0 ${W} ${H}`, width: W, height: H, "aria-hidden": "true"});
    g.style.minWidth = Math.min(W, W * .74) + "px";
    g.append(svg("defs", {}, ["", "n", "p"].map(k => svg("marker", {id: uid + k, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse"}, svg("path", {d: "M0 0L10 5L0 10z", class: "tip" + k})))));
    const lines = svg("g"), dots = svg("g");
    for (const n of nodes.values()) {
      const p = at.get(n.id), x = X(p), y = Y(p), t = svg("g", {class: "node" + (n.live ? "" : " lost"), transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`});
      const left = PREV ? LINK : 0;
      t.append(svg("rect", {width: NW, height: NH, rx: 8, class: "body"}), svg("path", {d: `M${NW - LINK} 0V${NH}` + (PREV ? `M${LINK} 0V${NH}` : ""), class: "wall"}),
        svg("text", {x: left + (NW - LINK - left) / 2, y: NH / 2 + 6, class: "data"}, String(n.data)));
      if (!n.next) t.append(svg("text", {x: NW - LINK / 2, y: NH / 2 + 4.5, class: "nil"}, "null"));
      if (PREV && !n.prev) t.append(svg("text", {x: LINK / 2, y: NH / 2 + 4.5, class: "nil"}, "null"));
      if (!n.live) t.append(svg("text", {x: NW / 2, y: NH + 18, class: "gone"}, "unreachable"));
      g.append(t);
      for (const [to, way] of [[n.next, 1], [PREV ? n.prev : 0, -1]]) if (to && at.has(to)) {
        const q = at.get(to), sx = way > 0 ? x + NW - LINK / 2 : x + LINK / 2, sy = y + (PREV ? NH / 2 - way * 9 : NH / 2), tx = X(q), ty = Y(q), key = n.id + (way > 0 ? "n" : "p"), mine = fresh.has(key) ? "n" : way < 0 ? "p" : "";
        let d;
        if (Math.abs(ty - y) < 1 && way * (tx - x) > 1 && Math.abs(tx - x) < (NW + GAP) * 1.4) d = `M${sx} ${sy}L${way > 0 ? tx - 2 : tx + NW + 2} ${sy}`;
        else if (Math.abs(ty - y) < 1) { const e = tx + NW * (way > 0 ? .3 : .7), dip = 30 + 6 * way, below = way > 0 === p.r < .5; d = below ? `M${sx} ${sy}C${sx} ${y + NH + dip} ${e} ${y + NH + dip} ${e} ${ty + NH + 3}` : `M${sx} ${sy}C${sx} ${y - dip} ${e} ${y - dip} ${e} ${ty - 3}`; }
        else { const up = ty < y, e = tx + NW * (Math.abs(tx - x) < NW * .4 === way > 0 ? .72 : .28), f = up ? ty + NH + 3 : ty - 3, bend = Math.abs(f - sy) * .55; d = `M${sx} ${sy}C${sx} ${up ? sy - bend : sy + bend} ${e} ${up ? f + bend : f - bend} ${e} ${f}`; }
        lines.append(svg("path", {d, class: "link " + (mine === "n" ? "fresh" : mine === "p" ? "back" : "") + (n.live ? "" : " lost"), "marker-end": `url(#${uid}${mine})`}));
        dots.append(svg("circle", {cx: sx, cy: sy, r: 3.5, class: "root" + (n.live ? "" : " lost")}));
      }
    }
    if (!nodes.size) g.append(svg("text", {x: PAD, y: Y1 + NH / 2 + 5, class: "empty1"}, "No nodes yet"));
    g.append(lines, dots);
    const used = new Map();
    for (const {name, id} of pills) {
      const p = at.get(id); if (!p) continue;
      const k = used.get(id) || 0, w = name.length * 8 + 16, cx = X(p) + NW / 2 - (PREV ? 0 : LINK / 2), up = p.r < .5; used.set(id, k + 1);
      const y = up ? Y(p) - 12 - (k + 1) * PH + 3 : Y(p) + NH + 12 + k * PH;
      if (!k) g.append(svg("path", {d: up ? `M${cx} ${Y(p) - 10}V${Y(p) - 1}` : `M${cx} ${Y(p) + NH + 11}V${Y(p) + NH + 1}`, class: "stem"}));
      g.append(svg("g", {class: "pill" + (TOP.has(name) ? " fixed" : ""), transform: `translate(${cx - w / 2} ${y})`}, svg("rect", {width: w, height: PH - 3, rx: 11}), svg("text", {x: w / 2, y: 15.5}, name)));
    }
    box.replaceChildren(g);
  }
  function words({nodes, pills}) {
    const lead = LEAD.map(n => pills.find(p => p.name === n)).find(Boolean), seen = new Set(), out = [];
    for (let id = lead && lead.id; id && nodes.has(id) && !seen.has(id); id = nodes.get(id).next) { seen.add(id); out.push(nodes.get(id).data); }
    const loose = [...nodes.values()].filter(n => !seen.has(n.id));
    return `${out.length ? "List: " + out.join(", ") + "." : "The list is empty."}${loose.length ? " Other nodes: " + loose.map(n => n.data + (n.live ? "" : " (unreachable)")).join(", ") + "." : ""} ${pills.map(p => `${p.name} is at ${nodes.has(p.id) ? nodes.get(p.id).data : "?"}`).join(", ")}`;
  }

  return {
    show(snap, {hide = new Set(), vars = () => true} = {}) {
      cancelAnimationFrame(frame);
      const state = read(snap, hide), extra = state.rest.filter(vars), goal = arrange(state), from = places, now = new Map(), fresh = new Set();
      for (const n of state.nodes.values()) { now.set(n.id + "n", n.next); if (PREV) now.set(n.id + "p", n.prev); }
      if (links.size) for (const [k, v] of now) if (links.has(k) ? links.get(k) !== v : v) fresh.add(k);
      links = now; places = goal;
      const most = m => Math.max(0, ...[...m.values()].map(p => p.c + 1)), W = Math.max(PAD * 2 + NW, PAD * 2 + Math.max(opt.cols || 0, most(goal)) * (NW + GAP) - GAP);
      const begin = new Map([...goal].map(([id, p]) => [id, from.get(id) || p])), moves = [...goal].some(([id, p]) => { const q = begin.get(id); return q.c !== p.c || q.r !== p.r; });
      box.setAttribute("aria-label", words(state));
      chips.replaceChildren(...(extra.length ? [drawVars({vars: extra})] : []));
      /* on a narrow screen, keep the variable that moves in view */
      const busy = state.pills.filter(p => !TOP.has(p.name)).pop(), reveal = () => { const s = box.scrollWidth / W, x = busy && goal.has(busy.id) && box.scrollWidth > box.clientWidth + 2 ? X(goal.get(busy.id)) * s : -1; if (x >= 0 && (x < box.scrollLeft || x + NW * s > box.scrollLeft + box.clientWidth)) box.scrollLeft = x - box.clientWidth / 3; };
      if (!moves || calm.matches || document.hidden) { paint(state, goal, fresh, W); reveal(); return state; }
      const t0 = performance.now(), wide = Math.max(W, PAD * 2 + most(begin) * (NW + GAP) - GAP);
      const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / 320)), e = 1 - (1 - k) ** 3; paint(state, new Map([...goal].map(([id, p]) => { const q = begin.get(id); return [id, {c: q.c + (p.c - q.c) * e, r: q.r + (p.r - q.r) * e}]; })), fresh, k < 1 ? wide : W); if (k < 1) frame = requestAnimationFrame(tick); else reveal(); };
      paint(state, begin, fresh, wide); frame = requestAnimationFrame(tick);
      return state;
    },
    reset() { places = new Map(); links = new Map(); },
  };
};
})();

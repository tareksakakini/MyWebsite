/* Graphs, drawn from plain objects (chapters 13 to 15).

   const pic = Book.graph(mount, {w: 520, h: 300, directed: true, onpick(id), onedge(edge, index), onempty(x, y)});
   pic.show({v: {a: [60, 40], b: [200, 90]}, e: [["a", "b", 7]]}, {v: {a: "hot"}, e: {0: "on"}, note: {b: "12"}});

   v: name -> [x, y]. e: [from, to, weight or undefined, bend or undefined]; bend moves the middle of an edge sideways, for several edges between the
   same two vertices. The second argument gives classes: hot, path, done, dim for vertices; on, done, new, dim, off for edges.
   note puts a small text below a vertex, tint: name -> colour. In a directed graph, two opposite edges are bent apart by themselves. */
(function () {
"use strict";
const {el, svg} = Book, R = 19;

Book.graph = function (mount, opt = {}) {
  const box = el("div", {class: "memory graphbox"}); mount.append(box); let last = null;
  function show(G, o = {}) {
    last = [G, o]; const W = opt.w || 520, H = opt.h || 300, V = o.v || {}, E = o.e || {}, directed = o.directed === undefined ? opt.directed : o.directed;
    const s = svg("svg", {viewBox: `0 0 ${W} ${H}`, role: opt.onpick || opt.onedge ? "group" : "img", "aria-label": opt.label || say(G, directed)}); s.style.maxWidth = (opt.max || W * 1.15) + "px";
    if (opt.onempty) { const r = svg("rect", {x: 0, y: 0, width: W, height: H, class: "gempty"}); r.addEventListener("click", ev => { const b = s.getBoundingClientRect(); opt.onempty((ev.clientX - b.left) * W / b.width, (ev.clientY - b.top) * H / b.height); }); s.append(r); }
    const key = (n, k, f, name) => { n.setAttribute("tabindex", "0"); n.setAttribute("role", "button"); n.setAttribute("aria-label", name); n.setAttribute("data-k", k); const go = () => { f(); box.querySelector(`[data-k="${k}"]`)?.focus({preventScroll: true}); }; n.addEventListener("click", ev => { ev.stopPropagation(); go(); }); n.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } }); };
    const labels = svg("g");
    G.e.forEach((e, i) => {
      const [a, b, w] = e, [x1, y1] = G.v[a], [x2, y2] = G.v[b], len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      const bend = e[3] !== undefined ? e[3] : directed && G.e.some(q => q[0] === b && q[1] === a) ? 16 : 0, cx = (x1 + x2) / 2 + nx * bend * 2, cy = (y1 + y2) / 2 + ny * bend * 2, mx = (x1 + x2) / 2 + nx * bend, my = (y1 + y2) / 2 + ny * bend;
      const cls = E[i] || "", g = svg("g", {class: "gedge " + cls + (opt.onedge ? " pick" : "")});
      const t = Math.atan2(y2 - cy, x2 - cx), tip = R + 3, ex = x2 - tip * Math.cos(t), ey = y2 - tip * Math.sin(t), p = (r, q) => `${(ex - r * Math.cos(t) - q * Math.sin(t)).toFixed(1)} ${(ey - r * Math.sin(t) + q * Math.cos(t)).toFixed(1)}`;
      const d = directed ? `M${x1} ${y1}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p(9, 0)}` : `M${x1} ${y1}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
      if (opt.onedge) g.append(svg("path", {d, class: "ghit"})); g.append(svg("path", {d, class: "gline", style: o.etint && o.etint[i] ? `stroke:${o.etint[i]}` : null})); if (directed) g.append(svg("path", {d: `M${p(0, 0)}L${p(12, 6)}L${p(12, -6)}Z`, class: "gtip"}));
      if (opt.onedge) key(g, "e" + i, () => opt.onedge(e, i), `Edge from ${a} to ${b}${w !== undefined ? ", weight " + w : ""}`);
      if (w !== undefined) { const wd = String(w).length * 9 + 10, at = opt.at || .5, lx = directed ? mx : x1 + (x2 - x1) * at + nx * bend, ly = directed ? my : y1 + (y2 - y1) * at + ny * bend; g.append(svg("rect", {x: lx - wd / 2, y: ly - 11, width: wd, height: 22, rx: 6, class: "gw"}), svg("text", {x: lx, y: ly + 5, class: "gwt"}, String(w))); }
      labels.append(g); });
    s.append(labels);
    for (const id of Object.keys(G.v)) {
      const [x, y] = G.v[id], g = svg("g", {class: "gnode " + (V[id] || "") + (opt.onpick ? " pick" : ""), transform: `translate(${x} ${y})`}); const wide = Math.max(R, String(id).length * 4.6 + 9);
      g.append(svg("rect", {x: -wide, y: -R, width: 2 * wide, height: 2 * R, rx: R, style: o.tint && o.tint[id] ? `fill:${o.tint[id]}` : null, class: o.tint && o.tint[id] ? "tinted" : null}), svg("text", {y: 5.5, class: o.tint && o.tint[id] ? "onTint" : null}, String(id)));
      if (o.note && o.note[id] !== undefined) { const t = String(o.note[id]), w = t.length * 8 + 12, up = opt.noteUp && opt.noteUp.includes(id) ? -R - 13 : R + 13; g.append(svg("g", {class: "gnote " + (o.noteCls && o.noteCls[id] || "")}, svg("rect", {x: -w / 2, y: up - 10, width: w, height: 20, rx: 6}), svg("text", {y: up + 4.5}, t))); }
      if (opt.onpick) key(g, "v" + id, () => opt.onpick(id), `Vertex ${id}${o.note && o.note[id] !== undefined ? ", " + o.note[id] : ""}`); s.append(g); }
    box.replaceChildren(s); return s;
  }
  return {show, box, get last() { return last; }};
};
const say = (G, directed) => `Graph with the vertices ${Object.keys(G.v).join(", ")} and the edges ${G.e.map(e => `${e[0]} ${directed ? "to" : "and"} ${e[1]}${e[2] !== undefined ? " (" + e[2] + ")" : ""}`).join(", ") || "none"}`;

/* helpers: neighbors of a vertex as [name, edge index], and the connected components as lists of names */
Book.nextTo = (G, a, directed) => { const out = []; G.e.forEach((e, i) => { if (e[0] === a) out.push([e[1], i]); else if (!directed && e[1] === a) out.push([e[0], i]); }); return out; };
Book.parts = (G, skip = () => false) => { const seen = new Set(), out = []; for (const s of Object.keys(G.v)) { if (seen.has(s)) continue; const list = [s]; seen.add(s); for (const x of list) for (const [y, i] of Book.nextTo(G, x)) if (!skip(i) && !seen.has(y)) { seen.add(y); list.push(y); } out.push(list); } return out; };
Book.ring = (names, cx, cy, r, turn = -90) => Object.fromEntries(names.map((n, i) => { const a = (turn + i * 360 / names.length) * Math.PI / 180; return [n, [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]]; }));
})();

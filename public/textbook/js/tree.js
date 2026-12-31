/* Trees, drawn from plain objects or from a MiniJava snapshot (chapters 8 to 12).

   const pic = Book.tree(mount, {binary: true});
   pic.show(root, {hot: [ids], pills: [{name: "root", id: 3}]});

   A node is {id, text, kids: [node or null]}; optional: keys (several values in one box), cls (extra class: red, black, ghost, lost...),
   note (small text below), badge (a number at its corner), edge (class of the line to its parent).
   In a binary tree, a node stands between its left and its right side, and kids is [left or null, right or null]. In other trees, a node
   stands above the middle of its children. Nodes glide to their new places when the tree changes, as long as their ids stay the same.
   Options: binary, up (arrows from the children to their parent), unit (room for one node in a binary tree), level (height of a level), onpick(node), tight (nodes on different levels may overlap sideways), words(root) (a spoken description).
   show(roots, {hot, done, pills, marks: Map id -> class}); roots is a node, null or a list. */
(function () {
"use strict";
const {el, svg, calm} = Book;
const R = 19, PH = 24;

Book.tree = function (mount, opt = {}) {
  const unit = opt.unit || 42, level = opt.level || 62, gap = opt.gap || 14, box = el("div", {class: "memory treebox", tabindex: "0", role: opt.onpick ? "group" : "img"}); mount.append(box);
  let places = new Map(), frame = 0;
  const wide = n => n.keys ? Math.max(1, n.keys.length) * 34 : Math.max(2 * R, String(n.text).length * (String(n.text).length > 4 ? 7.8 : 9) + 18);

  function arrange(roots) {
    const spot = new Map(); let x = 0, deep = 0;
    if (opt.binary) {
      const walk = (n, d) => { if (!n || spot.has(n.id)) return; deep = Math.max(deep, d); spot.set(n.id, null); walk(n.kids && n.kids[0], d + 1); const w = Math.max(unit, wide(n) + (opt.tight ? -14 : 6)); spot.set(n.id, {x: x + w / 2, d}); x += w; walk(n.kids && n.kids[1], d + 1); };
      roots.forEach((r, i) => { if (i) x += unit * .7; walk(r, r.depth || 0); });
    } else {
      const shift = (n, by) => { spot.get(n.id).x += by; (n.kids || []).forEach(k => k && shift(k, by)); };
      const walk = (n, d) => {
        deep = Math.max(deep, d); const kids = (n.kids || []).filter(Boolean), w = wide(n), from = x;
        if (!kids.length) { spot.set(n.id, {x: x + w / 2, d}); x += w + gap; return; }
        kids.forEach(k => walk(k, d + 1)); let c = (spot.get(kids[0].id).x + spot.get(kids[kids.length - 1].id).x) / 2;
        spot.set(n.id, {x: c, d}); if (c - w / 2 < from) { shift(n, from - (c - w / 2)); c = spot.get(n.id).x; } x = Math.max(x + (c - w / 2 < from ? from - c + w / 2 : 0), c + w / 2 + gap, ...kids.map(k => spot.get(k.id).x + wide(k) / 2 + gap));
      };
      roots.forEach((r, i) => { if (i) x += 26; walk(r, 0); }); x -= gap;
    }
    return {spot, W: Math.max(x, 60) + 16, deep};
  }

  function paint(roots, at, W, H, top, o) {
    const g = svg("svg", {viewBox: `0 0 ${W.toFixed(0)} ${H}`, width: W, height: H, "aria-hidden": opt.onpick ? null : "true"}), lines = svg("g"), nodes = svg("g"), hot = new Set(o.hot || []), done = new Set(o.done || []), marks = o.marks || new Map();
    g.style.minWidth = Math.min(W, Math.max(W * .56, 250)) + "px"; g.append(lines, nodes);
    const P = id => { const p = at.get(id); return [8 + p.x, top + R + p.d * level]; };
    const draw = n => {
      const [x, y] = P(n.id), w = wide(n), cls = ["tnode", n.cls || "", marks.get(n.id) || "", hot.has(n.id) ? "hot" : "", done.has(n.id) ? "done" : ""].join(" ").trim();
      const t = svg("g", {class: cls, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`});
      t.append(svg("rect", {x: -w / 2, y: -R, width: w, height: 2 * R, rx: n.keys || String(n.text).length > 4 ? 9 : R, class: "body"}));
      if (n.keys) n.keys.forEach((k, i) => { const kx = -w / 2 + (i + .5) * w / n.keys.length; if (i) t.append(svg("path", {d: `M${-w / 2 + i * w / n.keys.length} ${-R}V${R}`, class: "wall"})); t.append(svg("text", {x: kx, y: 5.5, class: "data" + (n.newKey === k ? " fresh" : "")}, String(k))); });
      else t.append(svg("text", {x: 0, y: 5.5, class: String(n.text).length > 4 ? "data words" : "data"}, String(n.text)));
      if (n.note !== undefined && n.note !== null) t.append(svg("text", {x: 0, y: R + 15, class: "tnote" + (n.noteCls ? " " + n.noteCls : "")}, String(n.note)));
      if (n.badge !== undefined) t.append(svg("g", {class: "tbadge", transform: `translate(${w / 2 - 3} ${-R + 3})`}, svg("circle", {r: 9.5}), svg("text", {y: 4}, String(n.badge))));
      if (opt.onpick && !n.dead) { t.setAttribute("tabindex", "0"); t.setAttribute("role", "button"); t.setAttribute("aria-label", n.label || (n.keys ? n.keys.join(" ") : String(n.text))); t.classList.add("pick"); t.addEventListener("click", () => opt.onpick(n)); t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); opt.onpick(n); } }); }
      nodes.append(t);
      (n.kids || []).forEach((k, i) => { if (!k || !at.has(k.id)) return; const [kx, ky] = P(k.id), sx = n.keys ? x - w / 2 + 3 + i * (w - 6) / n.keys.length : x; lines.append(svg("path", {d: `M${sx.toFixed(1)} ${n.keys ? y + R : y}L${kx.toFixed(1)} ${ky - (k.keys ? R : 0)}`, class: "tedge " + (k.edge || "") + (k.cls && /ghost|lost/.test(k.cls) ? " faint" : "")})); if (opt.up) { const t = Math.atan2(ky - y, kx - x), a = R + 2, p = (r, s) => `${(x + r * Math.cos(t) - s * Math.sin(t)).toFixed(1)} ${(y + r * Math.sin(t) + s * Math.cos(t)).toFixed(1)}`; lines.append(svg("path", {d: `M${p(a, 0)}L${p(a + 10, 5)}L${p(a + 10, -5)}Z`, class: "ttip " + (k.edge || "")})); } draw(k); });
    };
    roots.forEach(draw);
    const used = new Map();
    for (const {name, id} of o.pills || []) { if (!at.has(id)) continue; const [x, y] = P(id), k = used.get(id) || 0, w = name.length * 8 + 14; used.set(id, k + 1); g.append(svg("g", {class: "pill" + (name === "root" ? " fixed" : ""), transform: `translate(${(x - w / 2).toFixed(1)} ${(y - R - 4 - (k + 1) * PH).toFixed(1)})`}, svg("rect", {width: w, height: PH - 3, rx: 11}), svg("text", {x: w / 2, y: 15.5}, name))); }
    if (!roots.length) g.append(svg("text", {x: 10, y: top + R + 5, class: "empty1"}, opt.empty || "The tree is empty"));
    const focus = opt.onpick && box.contains(document.activeElement) ? [...box.querySelectorAll(".pick")].indexOf(document.activeElement) : -1;
    box.replaceChildren(g); if (focus >= 0) box.querySelectorAll(".pick")[focus]?.focus({preventScroll: true});
  }

  return {
    box,
    show(root, o = {}) {
      cancelAnimationFrame(frame); const roots = [root].flat().filter(Boolean), {spot, W, deep} = arrange(roots), from = places, count = new Map(); places = spot;
      for (const p of o.pills || []) if (spot.has(p.id) && spot.get(p.id).d === 0) count.set(p.id, (count.get(p.id) || 0) + 1);
      const top = 10 + Math.max(o.room || 0, ...count.values()) * PH, tail = roots.some(function f(n) { return n && (n.note !== undefined || (n.kids || []).some(f)); }) ? 26 : 10, H = Math.max(opt.minHeight || 0, top + 2 * R + Math.max(deep, opt.levels || 0) * level + tail);
      if (!opt.onpick || opt.words) box.setAttribute("aria-label", opt.words ? opt.words(root) : roots.length ? "Tree: " + roots.map(say).join("; ") : "Empty tree"); else box.setAttribute("aria-label", "Tree. Choose a node.");
      const begin = new Map([...spot].map(([id, p]) => [id, from.get(id) || p])), moves = from.size && [...spot].some(([id, p]) => { const q = begin.get(id); return Math.abs(q.x - p.x) > .5 || q.d !== p.d; });
      if (!moves || calm.matches || document.hidden) return paint(roots, spot, W, H, top, o);
      const t0 = performance.now(), big = Math.max(W, ...[...begin.values()].map(p => p.x + 28));
      const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / 320)), e = 1 - (1 - k) ** 3; paint(roots, new Map([...spot].map(([id, p]) => { const q = begin.get(id); return [id, {x: q.x + (p.x - q.x) * e, d: q.d + (p.d - q.d) * e}]; })), k < 1 ? big : W, H, top, o); if (k < 1) frame = requestAnimationFrame(tick); };
      paint(roots, begin, big, H, top, o); frame = requestAnimationFrame(tick);
    },
    reset() { places = new Map(); },
  };
};
/* "7 (3 (1, 5), 20)" */
const say = n => { const kids = (n.kids || []).filter(Boolean); return (n.keys ? n.keys.join("|") : n.text) + (n.cls && /red/.test(n.cls) ? " red" : "") + (kids.length ? ` (${n.kids.map(k => k ? say(k) : "nothing").join(", ")})` : ""); };

/* the trees in a snapshot: {roots, pills, rest}. opt: cls ("Node"), kids(fields) -> list of links, text(fields), hide (ids), lost (draw unreachable nodes, true), more(fields, object) -> extra properties */
Book.treesIn = function (snap, opt = {}) {
  const cls = opt.cls || "Node", hide = opt.hide || new Set(), objs = new Map(), kidsOf = opt.kids || (f => [f.left, f.right]), text = opt.text || (f => f.value);
  for (const o of snap.heap) if (o.cls === cls && !hide.has(o.id) && (o.live || opt.lost !== false)) objs.set(o.id, {o, f: Object.fromEntries(o.fields.map(q => [q.name, q.value]))});
  const pointed = new Set(), nodes = new Map();
  for (const {o, f} of objs.values()) for (const k of kidsOf(f)) if (k && objs.has(k.id) && (o.live || !objs.get(k.id).o.live)) pointed.add(k.id);
  const build = id => { if (nodes.has(id)) return null; const {o, f} = objs.get(id), n = {id, fields: f, text: text(f), cls: o.live ? "" : "lost"}; nodes.set(id, n); if (opt.more) Object.assign(n, opt.more(f, o)); if (!o.live) n.cls = "lost"; n.kids = kidsOf(f).map(k => k && objs.has(k.id) && (o.live || !objs.get(k.id).o.live) ? build(k.id) : null); return n; };
  const roots = [...objs.keys()].filter(id => !pointed.has(id)).map(build).filter(Boolean); for (const id of objs.keys()) if (!nodes.has(id)) roots.push(build(id));
  const pills = [], rest = [], top = snap.frames[snap.frames.length - 1], add = v => { if (v.type === cls && v.value) { if (nodes.has(v.value.id)) pills.push({name: v.name, id: v.value.id}); } else if (!(v.value && v.value.ref)) rest.push(v); };
  for (const o of snap.heap) if (o.cls !== cls && o.live) o.fields.forEach(add); (snap.globals || []).forEach(add);
  if (top) { if (top.self && nodes.has(top.self.id || top.self)) pills.push({name: "this", id: top.self.id || top.self}); top.vars.forEach(add); }
  const main = pills.find(p => p.name === "root"), i = main ? roots.findIndex(r => r.id === main.id) : -1; if (i > 0) roots.unshift(...roots.splice(i, 1));
  return {roots, pills, rest, nodes};
};
/* a view for Book.workshop and for steppers: the trees of a snapshot, with its variables below */
Book.treeView = function (mount, opt = {}) {
  const pic = Book.tree(mount, {binary: true, ...opt}), chips = el("div"); mount.append(chips);
  return {
    show(snap, {hide, vars = () => true, hot, marks} = {}) { const t = Book.treesIn(snap, {...opt, hide}); if (opt.dress) opt.dress(t, snap); pic.show(t.roots, {pills: t.pills, hot, marks, room: opt.room}); const extra = t.rest.filter(vars); chips.replaceChildren(...(extra.length ? [Book.drawVars({vars: extra})] : [])); return t; },
    reset() { pic.reset(); }, tree: pic,
  };
};
/* helpers for plain binary trees {id, text, kids} */
let serial = 1e6;
Book.node = (text, left = null, right = null, more = {}) => ({id: ++serial, text, kids: [left, right], ...more});
Book.height = n => n ? 1 + Math.max(-1, ...n.kids.map(Book.height)) : -1;
Book.each = (n, f, d = 0) => { if (!n) return; f(n, d); n.kids.forEach(k => Book.each(k, f, d + 1)); };
})();

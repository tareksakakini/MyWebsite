/* Pictures for the output panel: linked lists, arrays, call stacks, growth charts, Towers of Hanoi. */
const Viz = (() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NS = "http://www.w3.org/2000/svg";

  /* ---------------- shared stepper (filmstrip of snapshots / moves) ---------------- */
  function stepper(host, count, render, opts = {}) {
    let i = opts.start ?? count - 1;
    host.innerHTML = `
      <div class="vz-bar">
        <button class="vz-b" data-a="first" aria-label="First">«</button>
        <button class="vz-b" data-a="prev" aria-label="Previous">‹ Back</button>
        ${opts.play ? `<button class="vz-b" data-a="play">Play</button>` : ""}
        <button class="vz-b" data-a="next" aria-label="Next">Next ›</button>
        <button class="vz-b" data-a="last" aria-label="Last">»</button>
        <span class="vz-label"></span>
      </div>
      <div class="vz-stage"></div>`;
    const stage = host.querySelector(".vz-stage");
    const label = host.querySelector(".vz-label");
    let timer = null;
    const show = () => {
      label.textContent = render(stage, i) || "";
      host.querySelector('[data-a="prev"]').disabled = i <= 0;
      host.querySelector('[data-a="first"]').disabled = i <= 0;
      host.querySelector('[data-a="next"]').disabled = i >= count - 1;
      host.querySelector('[data-a="last"]').disabled = i >= count - 1;
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
      const p = host.querySelector('[data-a="play"]');
      if (p) p.textContent = "Play";
    };
    host.querySelector(".vz-bar").addEventListener("click", (ev) => {
      const a = ev.target.closest("button")?.dataset.a;
      if (!a) return;
      if (a !== "play") stop();
      if (a === "first") i = 0;
      if (a === "prev") i = Math.max(0, i - 1);
      if (a === "next") i = Math.min(count - 1, i + 1);
      if (a === "last") i = count - 1;
      if (a === "play") {
        if (timer) { stop(); return; }
        if (i >= count - 1) i = 0;
        ev.target.closest("button").textContent = "Pause";
        timer = setInterval(() => {
          if (!host.isConnected || i >= count - 1) { stop(); return; }
          i++; show();
        }, opts.speed || 650);
      }
      show();
    });
    if (count <= 1) host.querySelector(".vz-bar").classList.add("single");
    show();
  }

  /* ---------------- linked lists + arrays ---------------- */
  function linked(host, draws) {
    // Drop an "End of program" picture that is identical to the Viz.draw() just before it.
    // Also drop an empty one after draw() pictures (the function's lists are gone by then).
    const sig = (d) => JSON.stringify({ n: d.nodes, p: d.pointers, a: d.arrays, t: d.tnodes, tp: d.tpointers, g: d.graphs });
    const empty = (d) => !d.nodes.length && !d.pointers.length && !d.arrays.length && !(d.tnodes || []).length && !(d.tpointers || []).length && !(d.graphs || []).length;
    const list = draws.filter((d, k) => !(k > 0 && k === draws.length - 1 && d.label === "End of program" && (empty(d) || sig(d) === sig(draws[k - 1]))));
    if (!list.length) { host.innerHTML = `<p class="vz-empty">Nothing to draw yet.</p>`; return; }
    stepper(host, list.length, (stage, i) => {
      const snap = list[i];
      stage.innerHTML = "";
      const hasNodes = snap.nodes.length || snap.pointers.some((p) => p.to === null);
      const hasTrees = (snap.tnodes || []).length || (snap.tpointers || []).length;
      const graphs = snap.graphs || [];
      graphs.forEach((g) => stage.appendChild(graphSvg(g)));
      if (hasTrees) trees(snap).forEach((t) => stage.appendChild(t));
      if (!hasNodes && !snap.arrays.length && !hasTrees && !graphs.length) {
        stage.innerHTML = `<p class="vz-empty">No nodes or arrays in your variables yet. Create some, or call <code>Viz.draw("...")</code> where you want a picture.</p>`;
      }
      if (hasNodes) stage.appendChild(nodeSvg(snap));
      // Each column is as wide as its widest label. Lists of the same length share column
      // widths, so parallel lists (a hash table's keys and values) stay lined up.
      const colsByLen = {};
      snap.arrays.forEach((a) => {
        if (!a.slots) return;
        const cols = colsByLen[a.slots.length] || (colsByLen[a.slots.length] = a.slots.map(() => 46));
        a.slots.forEach((v, k) => { cols[k] = Math.max(cols[k], slotWidth(v)); });
      });
      snap.arrays.forEach((a) => {
        if (typeof a.heap === "number" && a.heap > 0) stage.appendChild(heapSvg(a));
        stage.appendChild(arraySvg(a, a.slots && colsByLen[a.slots.length]));
      });
      // Shrink a slightly-too-wide picture to fit; scroll anything much wider so text stays readable.
      const avail = stage.clientWidth - 4;
      stage.querySelectorAll("svg").forEach((svg) => {
        const w = +svg.getAttribute("width"), h = +svg.getAttribute("height");
        if (avail > 0 && w > avail && avail / w >= 0.62) {
          svg.setAttribute("width", avail);
          svg.setAttribute("height", Math.round((h * avail) / w));
        }
      });
      return list.length > 1 ? `${i + 1} of ${list.length} · ${snap.label}` : snap.label;
    });
  }

  /* ---------------- graphs ---------------- */
  // Vertices sit on a circle in the order the graph lists them, unless an array pos places them.
  // Parallel edges (Königsberg's bridges, or a → b and b → a) curve apart so each one shows.
  let graphSeq = 0;
  function graphSvg(g) {
    const R = 18, n = g.vertices.length, seq = ++graphSeq;
    const P = {};
    if (n && g.vertices.every((v) => v.pos)) {
      const xs = g.vertices.map((v) => v.pos[0]), ys = g.vertices.map((v) => v.pos[1]);
      const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
      const unit = Math.max(56, Math.min(96, 400 / span));
      g.vertices.forEach((v) => { P[v.id] = { x: v.pos[0] * unit, y: v.pos[1] * unit }; });
    } else {
      const rad = n <= 1 ? 0 : Math.max(66, (n * 62) / (2 * Math.PI));
      g.vertices.forEach((v, k) => {
        const t = -Math.PI / 2 + (2 * Math.PI * k) / n;
        P[v.id] = { x: rad * Math.cos(t), y: rad * Math.sin(t) };
      });
    }
    const pts = Object.values(P);
    const minX = Math.min(...pts.map((q) => q.x)), maxX = Math.max(...pts.map((q) => q.x));
    const minY = Math.min(...pts.map((q) => q.y)), maxY = Math.max(...pts.map((q) => q.y));
    const MX = R + 34, MT = R + 40, MB = R + 26;
    const states = g.vertices.some((v) => v.visited) || g.vertices.some((v) => v.active);
    pts.forEach((q) => { q.x += MX - minX; q.y += MT - minY; });
    const W = Math.max(240, maxX - minX + 2 * MX);
    const H = maxY - minY + MT + MB + (states ? 20 : 0);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "vz-svg", role: "img", "aria-label": `Graph ${g.name}: ${n} vertices, ${g.edges.length} edges` });
    svg.appendChild(el("text", { x: 12, y: 16, class: "vz-var" }, g.name));
    if (g.directed) {
      const defs = el("defs", {});
      ["", "hl"].forEach((kind) => {
        const m = el("marker", { id: `vg${seq}${kind}`, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" });
        m.setAttribute("markerWidth", 11);
        m.setAttribute("markerHeight", 11);
        m.appendChild(el("path", { d: "M0,0 L10,5 L0,10 z", class: "vg-head" + (kind ? " hl" : "") }));
        defs.appendChild(m);
      });
      svg.appendChild(defs);
    }
    // Edges: parallel ones (same two ends) get spread-out curves.
    const groups = {};
    g.edges.forEach((e) => {
      const key = [e.a, e.b].sort().join("\u0000");
      (groups[key] = groups[key] || []).push(e);
    });
    const labels = [];
    Object.values(groups).forEach((list) => {
      list.forEach((e, k) => {
        const p0 = P[e.a], p2 = P[e.b];
        if (!p0 || !p2) return;
        const cls = "vg-edge" + (e.hl ? " hl" : "");
        if (e.a === e.b) {
          const d = `M ${p0.x - 8} ${p0.y - R + 2} C ${p0.x - 30} ${p0.y - R - 34}, ${p0.x + 30} ${p0.y - R - 34}, ${p0.x + 8} ${p0.y - R + 2}`;
          svg.appendChild(el("path", { d, class: cls }));
          if (e.w !== null) labels.push({ x: p0.x, y: p0.y - R - 26, w: e.w, hl: e.hl });
          return;
        }
        const [c0, c2] = e.a < e.b ? [p0, p2] : [p2, p0];
        const dx = c2.x - c0.x, dy = c2.y - c0.y, len = Math.hypot(dx, dy) || 1;
        // Weighted parallel edges get more room, so their labels don't collide.
        const weighted = list.length > 1 && list.some((x) => x.w !== null);
        const off = (k - (list.length - 1) / 2) * (weighted ? 40 : 26);
        const cx = (p0.x + p2.x) / 2 + (-dy / len) * off, cy = (p0.y + p2.y) / 2 + (dx / len) * off;
        const trim = (from, to, r) => {
          const ux = to.x - from.x, uy = to.y - from.y, l = Math.hypot(ux, uy) || 1;
          return { x: from.x + (ux / l) * r, y: from.y + (uy / l) * r };
        };
        const s0 = trim(p0, { x: cx, y: cy }, R), s2 = trim(p2, { x: cx, y: cy }, R + (g.directed ? 1 : 0));
        const attrs = { d: `M ${s0.x} ${s0.y} Q ${cx} ${cy} ${s2.x} ${s2.y}`, class: cls };
        if (g.directed) attrs["marker-end"] = `url(#vg${seq}${e.hl ? "hl" : ""})`;
        svg.appendChild(el("path", attrs));
        if (e.w !== null) {
          const push = weighted ? Math.sign(off) * 9 : 0;
          labels.push({ x: 0.25 * p0.x + 0.5 * cx + 0.25 * p2.x + (-dy / len) * push, y: 0.25 * p0.y + 0.5 * cy + 0.25 * p2.y + (dx / len) * push + 4, w: e.w, hl: e.hl });
        }
      });
    });
    labels.forEach((l) => svg.appendChild(el("text", { x: l.x, y: l.y, "text-anchor": "middle", class: "vg-w" + (l.hl ? " hl" : "") }, l.w)));
    // Vertices on top.
    g.vertices.forEach((v) => {
      const q = P[v.id];
      const cls = "vg-node" + (v.visited ? " visited" : "") + (v.active ? " active" : "") + (v.tags.length ? " tagged" : "");
      const grp = el("g", { class: cls });
      const wide = String(v.label).length > 3;
      const NW = String(v.label).length * 8 + 16;
      if (wide) grp.appendChild(el("rect", { x: q.x - NW / 2, y: q.y - R, width: NW, height: 2 * R, rx: R }));
      else grp.appendChild(el("circle", { cx: q.x, cy: q.y, r: R }));
      grp.appendChild(el("text", { x: q.x, y: q.y + 4.5, "text-anchor": "middle" }, v.label));
      svg.appendChild(grp);
      if (v.tags.length) svg.appendChild(el("text", { x: q.x, y: q.y - R - 7, "text-anchor": "middle", class: "vt-tag" }, `${v.tags.join(", ")} ▾`));
      // Notes (a distance, a degree) sit at the vertex's lower right, clear of most edges.
      const nx = wide ? q.x + NW / 2 - 4 : q.x + R - 3;
      if (v.note !== null && v.note !== undefined) svg.appendChild(el("text", { x: nx, y: q.y + R + 9, "text-anchor": "start", class: "vg-note" }, v.note));
    });
    if (states) {
      let x = 12;
      const y = H - 10;
      [["visited", "visited", g.vertices.some((v) => v.visited)], ["active", "on the current path", g.vertices.some((v) => v.active)]].forEach(([k, text, on]) => {
        if (!on) return;
        const grp = el("g", { class: `vg-node ${k}` });
        grp.appendChild(el("circle", { cx: x + 6, cy: y - 4, r: 6 }));
        svg.appendChild(grp);
        svg.appendChild(el("text", { x: x + 17, y, class: "vg-legend" }, text));
        x += 30 + text.length * 7;
      });
    }
    return svg;
  }

  /* ---------------- trees ---------------- */
  // Binary trees are laid out in order (left subtree, node, right subtree), so every node
  // gets its own column. General trees put each parent above the middle of its children.
  function trees(snap) {
    const byId = {};
    snap.tnodes.forEach((n) => { byId[n.id] = n; });
    const isKid = new Set();
    snap.tnodes.forEach((n) => n.kids.forEach((k) => k && isKid.add(k)));
    const roots = snap.tnodes.filter((n) => !isKid.has(n.id));
    const tags = {};
    snap.tpointers.forEach((p) => { if (p.to) (tags[p.to] = tags[p.to] || []).push(p.name); });
    // A union-find forest is drawn as one picture, its trees side by side.
    const out = snap.forest ? [treeOne(roots, byId, tags)] : roots.map((r) => treeOne([r], byId, tags));
    const nones = snap.tpointers.filter((p) => !p.to).map((p) => p.name);
    if (nones.length) {
      const note = document.createElement("p");
      note.className = "vz-tnone";
      note.textContent = nones.map((n) => `${n} → null`).join("   ");
      out.push(note);
    }
    return out;
  }

  function treeOne(rootList, byId, tags) {
    const root = rootList[0];
    const TOP = 30, PAD = 14;
    const w = (n) => (n.label.length <= 3 ? 34 : n.label.length * 7.6 + 16);
    const all = [];
    let col = 0;
    const seen = new Set();
    const place = (n, depth) => {
      if (!n || seen.has(n.id)) return null;
      seen.add(n.id);
      n.depth = depth;
      all.push(n);
      if (n.binary) {
        const [l, r] = n.kids.map((k) => (k ? byId[k] : null));
        place(l, depth + 1);
        n.x = col; col += Math.max(1, w(n) / 40);
        place(r, depth + 1);
      } else {
        const kids = n.kids.map((k) => byId[k]).filter(Boolean);
        const xs = kids.map((k) => place(k, depth + 1)).filter((x) => x !== null);
        if (!xs.length) {
          // A leaf takes as many 44px columns as its label needs, and sits in the middle of them.
          const span = Math.max(1, (w(n) + 12) / 44);
          n.x = col + (span - 1) / 2;
          col += span;
        }
        else n.x = (Math.min(...xs) + Math.max(...xs)) / 2;
      }
      return n.x;
    };
    rootList.forEach((r, k) => { if (k) col += 0.3; place(r, 0); });
    // Neighbouring columns of a binary tree are always at different depths, so wide trees
    // can be squeezed a lot before nodes touch. Deep trees get shorter levels.
    const DX = root.binary ? Math.max(24, Math.min(44, 540 / Math.max(1, col))) : 44;
    const DY = Math.max(...all.map((n) => n.depth)) > 6 ? 50 : 64;
    const cx = (n) => PAD + 20 + n.x * DX;
    const cy = (n) => TOP + n.depth * DY + 17;
    const W = Math.max(160, PAD * 2 + 40 + (col - 1) * DX + 40);
    const H = TOP + Math.max(...all.map((n) => n.depth)) * DY + 34 + 8;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "vz-svg vz-tree", role: "img", "aria-label": "Tree" });
    all.forEach((n) => n.kids.forEach((k) => {
      const c = k && byId[k];
      if (c && seen.has(c.id) && c.depth === n.depth + 1) svg.appendChild(el("line", { x1: cx(n), y1: cy(n), x2: cx(c), y2: cy(c), class: "vt-edge" }));
    }));
    all.forEach((n) => {
      const names = tags[n.id] || [];
      const hl = names.some((t) => !/(^|\.)root$/.test(t));
      const g = el("g", { class: "vt-node" + (hl ? " hl" : "") + (n.color ? " rb-" + n.color : "") });
      const ww = w(n);
      if (ww <= 34) g.appendChild(el("circle", { cx: cx(n), cy: cy(n), r: 17 }));
      else g.appendChild(el("rect", { x: cx(n) - ww / 2, y: cy(n) - 15, width: ww, height: 30, rx: 15 }));
      g.appendChild(el("text", { x: cx(n), y: cy(n) + 4.5, "text-anchor": "middle" }, n.label));
      svg.appendChild(g);
      // AVL trees: the height stored in the node, small, at its top right.
      if (n.note !== null && n.note !== undefined) svg.appendChild(el("text", { x: cx(n) + ww / 2 + 3, y: cy(n) - 10, class: "vt-note" }, n.note));
      if (names.length) svg.appendChild(el("text", { x: cx(n), y: cy(n) - 23, "text-anchor": "middle", class: "vt-tag" }, names.join(", ") + " ▾"));
    });
    return svg;
  }

  // A heap stored in an array, drawn as the complete binary tree it stands for:
  // index k's children are 2k+1 and 2k+2. Each level is spread evenly across the width.
  function heapSvg(a) {
    const n = a.heap, slots = a.slots.slice(0, n);
    const depthOf = (k) => Math.floor(Math.log2(k + 1));
    const D = depthOf(n - 1);
    const lw = Math.max(...slots.map((v) => String(v === null ? "null" : v).length));
    const NW = lw <= 3 ? 34 : lw * 7.6 + 16;
    const DX = Math.max(NW + 6, Math.min(48, 560 / 2 ** D));
    const PAD = 12, TOP = 32, DY = 62;
    const W = Math.max(160, PAD * 2 + 2 ** D * DX);
    const H = TOP + D * DY + 17 + 30;
    const cx = (k) => { const d = depthOf(k), p = k - (2 ** d - 1); return PAD + (p + 0.5) * ((W - 2 * PAD) / 2 ** d); };
    const cy = (k) => TOP + depthOf(k) * DY + 17;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "vz-svg vz-tree", role: "img", "aria-label": `${a.name} drawn as a tree` });
    for (let k = 1; k < n; k++) {
      const p = (k - 1) >> 1;
      svg.appendChild(el("line", { x1: cx(p), y1: cy(p), x2: cx(k), y2: cy(k), class: "vt-edge" }));
    }
    const tags = {};
    Object.entries(a.marks || {}).forEach(([name, k]) => { if (k < n) (tags[k] = tags[k] || []).push(name); });
    slots.forEach((v, k) => {
      const g = el("g", { class: "vt-node" + (tags[k] ? " hl" : "") });
      if (NW <= 34) g.appendChild(el("circle", { cx: cx(k), cy: cy(k), r: 17 }));
      else g.appendChild(el("rect", { x: cx(k) - NW / 2, y: cy(k) - 15, width: NW, height: 30, rx: 15 }));
      g.appendChild(el("text", { x: cx(k), y: cy(k) + 4.5, "text-anchor": "middle" }, v === null ? "null" : v));
      svg.appendChild(g);
      svg.appendChild(el("text", { x: cx(k), y: cy(k) + 29, "text-anchor": "middle", class: "vt-idx" }, k));
      if (tags[k]) svg.appendChild(el("text", { x: cx(k), y: cy(k) - 23, "text-anchor": "middle", class: "vt-tag" }, tags[k].join(", ") + " ▾"));
    });
    return svg;
  }

  function el(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  function nodeSvg(snap) {
    const byId = new Map(snap.nodes.map((n) => [n.id, n]));
    const doubly = snap.nodes.some((n) => n.prev !== "none");
    const incoming = new Map();
    snap.nodes.forEach((n) => { if (n.next) incoming.set(n.next, (incoming.get(n.next) || 0) + 1); });

    // Rows: start at nodes nothing points to (in the order variables point at them), then leftovers (cycles).
    const starts = [];
    const seenStart = new Set();
    const addStart = (id) => { if (id && byId.has(id) && !seenStart.has(id)) { seenStart.add(id); starts.push(id); } };
    snap.pointers.forEach((p) => { if (p.to && !incoming.get(p.to)) addStart(p.to); });
    snap.nodes.forEach((n) => { if (!incoming.get(n.id)) addStart(n.id); });
    const placed = new Map();
    const rows = [];
    const walk = (id) => {
      const row = [];
      while (id && byId.has(id) && !placed.has(id)) {
        placed.set(id, { row: rows.length, col: row.length });
        row.push(id);
        id = byId.get(id).next;
      }
      if (row.length) rows.push(row);
    };
    starts.forEach(walk);
    snap.nodes.forEach((n) => walk(n.id));

    const CELL = 22, H = 34, GAP = 38, LEFT = doubly ? 60 : 10;
    const dataW = (n) => Math.max(40, n.data.length * 7.6 + 16);
    const width = (n) => dataW(n) + CELL + (doubly ? CELL : 0);

    const labelsFor = new Map();
    snap.pointers.forEach((p) => { if (p.to && byId.has(p.to)) { if (!labelsFor.has(p.to)) labelsFor.set(p.to, []); labelsFor.get(p.to).push(p.name); } });

    let y = 8, maxX = 0;
    const pos = new Map();
    rows.forEach((row) => {
      const maxLabels = Math.max(0, ...row.map((id) => (labelsFor.get(id) || []).length));
      const top = y + (maxLabels ? maxLabels * 17 + 20 : 6);
      let x = LEFT;
      row.forEach((id) => {
        const n = byId.get(id);
        pos.set(id, { x, y: top, w: width(n) });
        x += width(n) + GAP;
      });
      maxX = Math.max(maxX, x);
      y = top + H + (doubly ? 34 : 22);
    });
    const nulls = snap.pointers.filter((p) => p.to === null).map((p) => p.name);
    const W = Math.max(maxX + 30, 240);
    const Ht = y + (nulls.length ? 26 : 0);
    const svg = el("svg", { viewBox: `0 0 ${W} ${Ht}`, width: W, height: Ht, class: "vz-svg", role: "img", "aria-label": "Diagram of your nodes" });
    svg.appendChild(el("defs", {})).innerHTML =
      `<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker>
       <marker id="ahp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="vz-head-prev"/></marker>
       <marker id="ahv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="vz-head-var"/></marker>`;

    snap.nodes.forEach((n) => {
      const p = pos.get(n.id);
      if (!p) return;
      const g = el("g", { class: "vz-node" });
      g.appendChild(el("rect", { x: p.x, y: p.y, width: p.w, height: H, rx: 6, class: "vz-box" }));
      let cx = p.x;
      if (doubly) {
        g.appendChild(el("line", { x1: p.x + CELL, y1: p.y, x2: p.x + CELL, y2: p.y + H, class: "vz-div" }));
        cx += CELL;
      }
      const dw = dataW(n);
      g.appendChild(el("text", { x: cx + dw / 2, y: p.y + H / 2 + 4.5, class: "vz-data", "text-anchor": "middle" }, n.data));
      g.appendChild(el("line", { x1: cx + dw, y1: p.y, x2: cx + dw, y2: p.y + H, class: "vz-div" }));
      svg.appendChild(g);

      // next pointer
      const sx = cx + dw + CELL / 2, sy = p.y + H / 2 - (doubly ? 6 : 0);
      svg.appendChild(el("circle", { cx: sx, cy: sy, r: 3, class: "vz-dot" }));
      if (n.next && pos.get(n.next)) {
        const t = pos.get(n.next);
        if (t.y === p.y && t.x > p.x && placed.get(n.next).col === placed.get(n.id).col + 1) {
          svg.appendChild(el("line", { x1: sx, y1: sy, x2: t.x - 1, y2: sy, class: "vz-arrow", "marker-end": "url(#ah)" }));
        } else {
          const tx = t.x + t.w / 2, ty = t.y - 1;
          const lift = Math.min(p.y, t.y) - 26;
          svg.appendChild(el("path", { d: `M${sx},${sy} C${sx + 30},${lift} ${tx},${lift} ${tx},${ty}`, class: "vz-arrow vz-curve", "marker-end": "url(#ah)" }));
        }
      } else {
        svg.appendChild(el("line", { x1: sx, y1: sy, x2: sx + 26, y2: sy, class: "vz-arrow vz-null" }));
        svg.appendChild(el("text", { x: sx + 30, y: sy + 4, class: "vz-none" }, "null"));
      }
      // prev pointer (doubly)
      if (doubly) {
        const px = p.x + CELL / 2, py = p.y + H / 2 + 7;
        svg.appendChild(el("circle", { cx: px, cy: py, r: 3, class: "vz-dot vz-dot-prev" }));
        if (n.prev && n.prev !== "none" && pos.get(n.prev)) {
          const t = pos.get(n.prev);
          if (t.y === p.y && t.x < p.x && placed.get(n.prev).col === placed.get(n.id).col - 1) {
            svg.appendChild(el("line", { x1: px, y1: py, x2: t.x + t.w + 1, y2: py, class: "vz-arrow vz-prev", "marker-end": "url(#ahp)" }));
          } else {
            const tx = t.x + t.w / 2, ty = t.y + H + 1;
            const drop = Math.max(p.y, t.y) + H + 30;
            svg.appendChild(el("path", { d: `M${px},${py} C${px - 30},${drop} ${tx},${drop} ${tx},${ty}`, class: "vz-arrow vz-prev vz-curve", "marker-end": "url(#ahp)" }));
          }
        } else if (n.prev !== "none") {
          svg.appendChild(el("line", { x1: px, y1: py, x2: px - 18, y2: py, class: "vz-arrow vz-null vz-prev" }));
          svg.appendChild(el("text", { x: px - 22, y: py + 4, class: "vz-none", "text-anchor": "end" }, "null"));
        }
      }
    });

    // variable labels with arrows down to their node
    labelsFor.forEach((names, id) => {
      const p = pos.get(id);
      if (!p) return;
      const mid = p.x + p.w / 2;
      names.forEach((name, k) => {
        const ty = p.y - 22 - (names.length - 1 - k) * 17;
        svg.appendChild(el("text", { x: mid, y: ty, class: "vz-var", "text-anchor": "middle" }, name));
      });
      svg.appendChild(el("line", { x1: mid, y1: p.y - 18, x2: mid, y2: p.y - 2, class: "vz-arrow vz-varline", "marker-end": "url(#ahv)" }));
    });
    if (nulls.length) {
      svg.appendChild(el("text", { x: 12, y: Ht - 8, class: "vz-nulls" }, nulls.map((n) => `${n} → null`).join(",  ")));
    }
    return svg;
  }

  // A list of lists: one row per inner list (buckets, hash-table chains, adjacency lists).
  function bucketsSvg(a) {
    const X = 12, TOP = 26, RH = 32, BH = 26, LW = 34;
    const cw = (t) => Math.max(30, String(t).length * 7.8 + 14);
    const widths = a.rows.map((r) => r.reduce((s, t) => s + cw(t), 0));
    // Many rows (26 letter buckets, a big hash table): leave the empty ones out.
    let shown = a.rows.map((row, r) => [row, r]);
    const hidden = a.rows.length > 12 ? shown.filter(([row]) => !row.length).length : 0;
    if (hidden) shown = shown.filter(([row]) => row.length);
    const W = Math.max(220, X + LW + Math.max(...widths, 30) + 16);
    const H = TOP + shown.length * RH + 4 + (hidden ? 18 : 0);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "vz-svg", role: "img", "aria-label": `${a.name}: ${a.rows.length} lists` });
    svg.appendChild(el("text", { x: X, y: 16, class: "vz-var" }, a.name + (hidden ? ` · ${a.rows.length} lists` : "")));
    if (hidden) svg.appendChild(el("text", { x: X, y: H - 6, class: "vz-idx" }, `${hidden} empty ${hidden === 1 ? "list" : "lists"} not shown`));
    shown.forEach(([row, r], at) => {
      const y = TOP + at * RH;
      svg.appendChild(el("text", { x: X + LW - 10, y: y + BH / 2 + 4.5, "text-anchor": "end", class: "vz-idx" }, r));
      let x = X + LW;
      if (!row.length) {
        svg.appendChild(el("rect", { x, y, width: 30, height: BH, rx: 4, class: "vz-slot empty" }));
        return;
      }
      row.forEach((t) => {
        const w = cw(t);
        svg.appendChild(el("rect", { x, y, width: w, height: BH, class: "vz-slot" }));
        svg.appendChild(el("text", { x: x + w / 2, y: y + BH / 2 + 4.5, "text-anchor": "middle", class: "vz-data" }, t));
        x += w;
      });
    });
    return svg;
  }

  function slotWidth(v) {
    return v === null ? 46 : Math.max(46, String(v).length * 7.8 + 14);
  }

  function arraySvg(a, cols) {
    if (a.rows) return bucketsSvg(a);
    const n = a.slots.length, CH = 38, X = 12;
    cols = cols || a.slots.map(slotWidth);
    const left = [X];
    cols.forEach((w, k) => left.push(left[k] + w));
    const marks = Object.entries(a.marks || {});
    // One row per distinct marker position, so neighbours (end right next to start) never collide.
    const at = {};
    marks.forEach(([name, idx]) => { (at[idx] = at[idx] || []).push(name); });
    const groups = Object.entries(at).sort((p, q) => +p[0] - +q[0]);
    const W = Math.max(left[n] + X + 40, 220);
    const H = 26 + CH + 22 + groups.length * 18 + 6;
    if (!n) {
      const svg = el("svg", { viewBox: `0 0 220 ${26 + CH}`, width: 220, height: 26 + CH, class: "vz-svg", role: "img", "aria-label": `${a.name} is empty` });
      svg.appendChild(el("text", { x: X, y: 16, class: "vz-var" }, a.name));
      svg.appendChild(el("rect", { x: X, y: 26, width: 92, height: CH - 8, rx: 6, class: "vz-slot empty" }));
      svg.appendChild(el("text", { x: X + 46, y: 26 + (CH - 8) / 2 + 4.5, "text-anchor": "middle", class: "vz-none" }, "empty"));
      return svg;
    }
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "vz-svg", role: "img", "aria-label": `Array ${a.name}` });
    const info = Object.entries(a.info || {}).map(([k, v]) => `${k} = ${v}`).join(" · ");
    svg.appendChild(el("text", { x: X, y: 16, class: "vz-var" }, a.name + (info ? ` · ${info}` : "")));
    // For binary search: slots outside lo..hi are greyed out (they've been ruled out).
    const act = a.active;
    const out = (i) => act && (i < act[0] || i > act[1]);
    a.slots.forEach((v, i) => {
      const x = left[i], y = 26, CW = cols[i];
      const dim = out(i) ? " out" : "";
      svg.appendChild(el("rect", { x, y, width: CW, height: CH, class: (v === null ? "vz-slot empty" : "vz-slot") + dim }));
      svg.appendChild(el("text", { x: x + CW / 2, y: y + CH / 2 + 4.5, "text-anchor": "middle", class: (v === null ? "vz-none" : "vz-data") + dim }, v === null ? "null" : v));
      svg.appendChild(el("text", { x: x + CW / 2, y: y + CH + 14, "text-anchor": "middle", class: "vz-idx" }, i));
    });
    groups.forEach(([idx, names], row) => {
      const i = +idx;
      const x = i >= n ? left[n] + 4 : left[Math.max(i, 0)] + cols[Math.max(i, 0)] / 2;
      const y = 26 + CH + 34 + row * 18;
      svg.appendChild(el("text", { x, y, "text-anchor": i >= n ? "start" : "middle", class: "vz-mark" }, "▲ " + names.join(", ")));
    });
    return svg;
  }


  /* ---------------- recursion: call stack + call tree ---------------- */
  function calls(host, trace) {
    const ev = (trace && trace.events) || [];
    if (!ev.length) {
      host.innerHTML = `<p class="vz-empty">No calls to your methods yet. Call one in <code>main</code>, for example <code>factorial(4)</code>.</p>`;
      return;
    }
    // Every call becomes a node of the call tree; returns fill in its value.
    const nodes = [], roots = [], open = [];
    ev.forEach((e, k) => {
      if (e.e === "call") {
        const parent = open[open.length - 1] || null;
        const n = { fn: e.fn, args: e.args, parent, kids: [], call: k, ret: Infinity, value: null, raised: false, depth: open.length };
        (parent ? parent.kids : roots).push(n);
        nodes.push(n);
        open.push(n);
      } else {
        const n = open.pop();
        if (n) { n.ret = k; n.value = e.value; n.raised = e.e === "raise"; }
      }
    });
    const named = (n) => `${n.fn}(${n.args.map(([a, v]) => `${a}=${v}`).join(", ")})`;
    const short = (n) => `${n.fn}(${n.args.map(([, v]) => v).join(", ")})`;
    let tree = nodes.length <= 120 ? layoutTree(roots, short) : null;
    // One function with long arguments (lists, say): the boxes show just the arguments,
    // so the tree fits. The call stack still shows the full calls.
    const oneFn = nodes.every((n) => n.fn === nodes[0].fn);
    if (tree && oneFn && tree.W > 560) tree = layoutTree(roots, (n) => n.args.map(([, v]) => v).join(", "));

    const wrap = document.createElement("div");
    host.innerHTML = "";
    host.appendChild(wrap);
    if (trace.full) {
      const msg = document.createElement("p");
      msg.className = "vz-warn";
      msg.textContent = `Stopped recording after ${ev.length} steps. ${open.length > 50 ? "The calls never stopped coming: that's runaway recursion." : "Try a smaller input to see every call."}`;
      host.appendChild(msg);
    }
    stepper(wrap, ev.length, (stage, i) => {
      const e = ev[i];
      // Frames on the stack at step i: called already, not yet returned (a returning frame stays for this one step).
      const live = nodes.filter((n) => n.call <= i && n.ret >= i);
      const cur = e.e === "call" ? nodes.find((n) => n.call === i) : nodes.find((n) => n.ret === i);
      stage.innerHTML = "";
      const row = document.createElement("div");
      row.className = "cs-wrap";
      row.appendChild(stackBox(live, cur, named, e.e !== "call"));
      if (tree) row.appendChild(treeSvg(tree, i, cur));
      else {
        const p = document.createElement("p");
        p.className = "vz-note";
        p.textContent = `${nodes.length} calls: too many to draw as a tree.`;
        row.appendChild(p);
      }
      stage.appendChild(row);
      if (e.e === "call") return `${i + 1} of ${ev.length} · call ${named(cur)}`;
      if (cur && cur.raised) return `${i + 1} of ${ev.length} · ${short(cur)} stops with an error`;
      return `${i + 1} of ${ev.length} · ${cur ? short(cur) : "it"} returns ${e.value}`;
    }, { start: trace.full ? ev.length - 1 : 0, play: true, speed: 700 });
  }

  function stackBox(live, cur, named, returning) {
    const box = document.createElement("div");
    box.className = "cs";
    const frames = live.slice().reverse(); // newest on top
    const row = (n) => {
      const div = document.createElement("div");
      div.className = "cs-frame" + (n === cur ? " cur" : "");
      div.innerHTML = `<span>${esc(named(n))}</span>`;
      if (n === cur && returning) {
        div.innerHTML += n.raised ? `<b class="cs-err">error</b>` : `<b>returns ${esc(n.value)}</b>`;
      }
      return div;
    };
    box.innerHTML = `<div class="cs-head">Call stack <span>· newest call on top</span></div>`;
    const MAX = 8;
    const shown = frames.length > MAX ? [...frames.slice(0, MAX - 2), null, frames[frames.length - 1]] : frames;
    shown.forEach((n) => {
      if (n) box.appendChild(row(n));
      else {
        const more = document.createElement("div");
        more.className = "cs-more";
        more.textContent = `⋮ ${frames.length - (MAX - 1)} more frames`;
        box.appendChild(more);
      }
    });
    const base = document.createElement("div");
    base.className = "cs-frame base";
    base.textContent = "main";
    box.appendChild(base);
    return box;
  }

  function layoutTree(roots, label) {
    const GAP = 12, DY = 62, all = [];
    const measure = (n) => {
      n.label = label(n);
      n.shown = n.raised ? "error" : "→ " + n.value;
      n.w = Math.max(44, n.label.length * 7.4 + 16, n.ret === Infinity ? 0 : n.shown.length * 7.2 + 16);
      n.kids.forEach(measure);
      const kidsW = n.kids.reduce((s, c) => s + c.span, 0) + GAP * Math.max(0, n.kids.length - 1);
      n.span = Math.max(n.w, kidsW);
      all.push(n);
    };
    const place = (n, left) => {
      n.y = 10 + n.depth * DY;
      if (!n.kids.length) { n.cx = left + n.span / 2; return; }
      const kidsW = n.kids.reduce((s, c) => s + c.span, 0) + GAP * (n.kids.length - 1);
      let x = left + (n.span - kidsW) / 2;
      n.kids.forEach((c) => { place(c, x); x += c.span + GAP; });
      n.cx = (n.kids[0].cx + n.kids[n.kids.length - 1].cx) / 2;
    };
    roots.forEach(measure);
    let x = 8;
    roots.forEach((r) => { place(r, x); x += r.span + GAP * 2; });
    const depth = Math.max(...all.map((n) => n.depth));
    return { all, W: x, H: 10 + depth * DY + 46 };
  }

  function treeSvg(tree, i, cur) {
    const BH = 40;
    const svg = el("svg", { viewBox: `0 0 ${tree.W} ${tree.H}`, width: tree.W, height: tree.H, class: "vz-svg cs-tree", role: "img", "aria-label": "Call tree" });
    const state = (n) => (n.call > i ? "future" : n === cur ? "cur" : n.ret < i ? "done" : "live");
    tree.all.forEach((n) => n.kids.forEach((c) => {
      svg.appendChild(el("line", { x1: n.cx, y1: n.y + BH, x2: c.cx, y2: c.y, class: "ct-edge " + state(c) }));
    }));
    tree.all.forEach((n) => {
      const st = state(n);
      const g = el("g", { class: "ct-node " + st });
      g.appendChild(el("rect", { x: n.cx - n.w / 2, y: n.y, width: n.w, height: BH, rx: 10 }));
      g.appendChild(el("text", { x: n.cx, y: n.y + 16, "text-anchor": "middle" }, n.label));
      if (n.ret <= i) {
        g.appendChild(el("text", { x: n.cx, y: n.y + 33, "text-anchor": "middle", class: "ct-val" + (n.raised ? " err" : "") }, n.shown));
      }
      svg.appendChild(g);
    });
    return svg;
  }

  /* ---------------- growth chart ---------------- */
  const COLORS = ["#2f6fe4", "#d6457a", "#1c9a6c", "#d98a00", "#7b55d6", "#0e9bb3"];
  // A line whose y is { step: n } waits for the student's step n (see "when" in harness.js).
  // Each line keeps its color. Clicking a name hides or shows that line, and the scale adapts.
  function chart(host, data) {
    host.innerHTML = "";
    if (!data) return;
    if (data.error) { host.innerHTML = `<p class="vz-empty">Couldn't draw the chart: <code>${esc(data.error)}</code></p>`; return; }
    const all = (data.series || []).map((s, k) => ({ ...s, color: s.color || COLORS[k % COLORS.length] }));
    const ready = all.filter((s) => Array.isArray(s.y)), waiting = all.filter((s) => s.y && s.y.step);
    if (!(data.x || []).length || !all.length) return;
    if (waiting.length && !ready.some((s) => !s.dashed)) {
      host.innerHTML = `<p class="vz-empty">The chart appears when step ${Math.min(...waiting.map((s) => s.y.step))} is done.</p>`;
      return;
    }
    const hidden = new Set(), add = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return parent.appendChild(e); };
    const box = add(host, "div"), redraw = () => { box.replaceChildren(plot(data, ready.filter((s) => !hidden.has(s)))); };
    redraw();
    const legend = add(host, "div", "vz-legend"), swatch = (e, s) => { const i = document.createElement("i"); i.style.background = s.color; e.prepend(i); };
    all.forEach((s) => {
      if (!ready.includes(s)) { swatch(add(legend, "span", "wait", `${s.name} (after step ${s.y.step})`), s); return; }
      if (ready.length < 2) { swatch(add(legend, "span", "", s.name), s); return; }
      const b = add(legend, "button", "", s.name);
      b.type = "button";
      b.setAttribute("aria-pressed", "true");
      swatch(b, s);
      b.addEventListener("click", () => {
        if (hidden.has(s)) hidden.delete(s); else if (hidden.size < ready.length - 1) hidden.add(s);
        b.setAttribute("aria-pressed", String(!hidden.has(s)));
        redraw();
      });
    });
    if (ready.length > 1) add(host, "p", "vz-tip", "Click a name to hide or show its line. The scale adjusts to the lines that are left.");
    if (data.note && !waiting.length) add(host, "p", "vz-note", data.note);
    if (data.shapes) {
      add(host, "p", "vz-shead", "The shape of each one, on its own scale");
      const grid = add(host, "div", "vz-shapes");
      [...ready].reverse().forEach((s) => {
        const f = add(grid, "figure"), c = add(f, "figcaption");
        add(c, "b", "", s.name);
        f.appendChild(plot(data, [s], true));
        if (s.shape) add(f, "p", "", s.shape);
      });
    }
  }

  function plot(data, shown, small) {
    const xs = data.x;
    const { W, H, B, minL } = small ? { W: 230, H: 150, B: 24, minL: 34 } : { W: 460, H: 280, B: 40, minL: 54 }, R = 14, T = small ? 12 : 34;
    const ys = shown.flatMap((s) => s.y.filter((v) => typeof v === "number" && isFinite(v)));
    const ymax = Math.max(1, ...ys), xmin = Math.min(...xs), xmax = Math.max(...xs);
    const nice = (m) => { const p = 10 ** Math.floor(Math.log10(m)); const f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
    const step = Math.max(nice(ymax / (small ? 3 : 4)), ys.every(Number.isInteger) ? 1 : 0);
    const nTicks = Math.max(1, Math.ceil(ymax / step - 1e-9));
    const top = step * nTicks;
    // Room on the left for the widest tick label (11px mono is about 6.6px a character), plus the y-axis title.
    let widest = 0;
    for (let k = 0; k <= nTicks; k++) widest = Math.max(widest, fmtNum(step * k).length);
    const L = Math.max(minL, Math.ceil(widest * 6.6 + (data.ylabel && !small ? 26 : 12)));
    const sx = (x) => L + ((x - xmin) / (xmax - xmin || 1)) * (W - L - R);
    const sy = (y) => H - B - (y / top) * (H - T - B);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "vz-svg vz-chart", role: "img", "aria-label": small ? shown[0].name : data.title || "Chart" });
    if (data.title && !small) svg.appendChild(el("text", { x: L, y: 16, class: "vz-ctitle" }, data.title));
    for (let k = 0; k <= nTicks; k++) {
      const v = step * k, y = sy(v);
      svg.appendChild(el("line", { x1: L, y1: y, x2: W - R, y2: y, class: "vz-grid" }));
      svg.appendChild(el("text", { x: L - 6, y: y + 4, "text-anchor": "end", class: "vz-tick" }, fmtNum(v)));
    }
    const xticks = small ? [0, 0.5, 1].map((f) => xs.reduce((p, x) => (Math.abs(x - xmin - f * (xmax - xmin)) < Math.abs(p - xmin - f * (xmax - xmin)) ? x : p))) : xs.length <= 8 ? xs : [0, 0.25, 0.5, 0.75, 1].map((f) => xs[Math.round(f * (xs.length - 1))]);
    let lastTick = Infinity; // from the right, skip labels that would overlap
    [...xticks].reverse().filter((x) => { const w = fmtNum(x).length * 6.6 + 6; if (sx(x) + w / 2 > lastTick) return false; lastTick = sx(x) - w / 2; return true; }).forEach((x) => svg.appendChild(el("text", { x: sx(x), y: H - B + 16, "text-anchor": "middle", class: "vz-tick" }, fmtNum(x))));
    if (!small) svg.appendChild(el("text", { x: (L + W - R) / 2, y: H - 6, "text-anchor": "middle", class: "vz-axis" }, data.xlabel || "n"));
    if (data.ylabel && !small) {
      const t = el("text", { x: 12, y: (T + H - B) / 2, "text-anchor": "middle", class: "vz-axis", transform: `rotate(-90 12 ${(T + H - B) / 2})` }, data.ylabel);
      svg.appendChild(t);
    }
    svg.appendChild(el("line", { x1: L, y1: H - B, x2: W - R, y2: H - B, class: "vz-axisline" }));
    shown.forEach((s) => {
      const c = s.color;
      const pts = xs.map((x, j) => [x, s.y[j]]).filter(([, y]) => typeof y === "number" && isFinite(y) && y <= top * 1.0001);
      const clipped = pts.length < xs.length;
      if (pts.length) {
        svg.appendChild(el("polyline", { points: pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(" "), fill: "none", stroke: c, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-dasharray": s.dashed ? "6 5" : "" }));
        pts.forEach(([x, y]) => {
          const dot = el("circle", { cx: sx(x), cy: sy(y), r: xs.length > 30 ? 0 : small ? 2 : 3, fill: c });
          dot.appendChild(el("title", {}, `${s.name}: n = ${x}, ${fmtNum(y)}`));
          svg.appendChild(dot);
        });
      }
      if (clipped && pts.length) {
        const [lx, ly] = pts[pts.length - 1];
        svg.appendChild(el("text", { x: sx(lx) + 4, y: sy(ly) - 4, class: "vz-tick", fill: c }, "↑ off the chart"));
      }
    });
    return svg;
  }
  function fmtNum(v) {
    if (Math.abs(v) >= 1e6) return v.toExponential(1).replace("+", "");
    if (Number.isInteger(v)) return v.toLocaleString();
    return (+v.toFixed(2)).toLocaleString();
  }

  /* ---------------- Towers of Hanoi ---------------- */
  function hanoi(host, stdout) {
    const moves = [];
    const re = /^\s*(\d+)\s*:\s*([A-Za-z])\s+to\s+([A-Za-z])\s*$/;
    (stdout || "").split("\n").forEach((line) => {
      const m = line.match(re);
      if (m) moves.push({ disc: +m[1], from: m[2].toUpperCase(), to: m[3].toUpperCase() });
    });
    if (!moves.length) {
      host.innerHTML = `<p class="vz-empty">Print moves like <code>1: A to C</code> and they'll be animated here.</p>`;
      return;
    }
    if (moves.length > 1023) moves.length = 1023;
    const n = Math.max(...moves.map((m) => m.disc));
    const pegNames = ["A", "B", "C"];
    // Every disc starts on the peg the biggest disc first leaves from.
    const big = moves.find((m) => m.disc === n);
    const startPeg = big ? big.from : moves[0].from;
    const states = [];
    let pegs = { A: [], B: [], C: [] };
    pegs[startPeg] = Array.from({ length: n }, (_, k) => n - k);
    states.push({ pegs: clone(pegs), note: `Start: ${n} disc${n > 1 ? "s" : ""} on peg ${startPeg}` });
    let problem = null;
    for (let k = 0; k < moves.length && !problem; k++) {
      const m = moves[k];
      const from = pegs[m.from], to = pegs[m.to];
      if (!from || !to) { problem = `Move ${k + 1} uses a peg that isn't A, B or C.`; break; }
      if (from[from.length - 1] !== m.disc) { problem = `Move ${k + 1} (${m.disc}: ${m.from} to ${m.to}) is illegal: disc ${m.disc} isn't on top of peg ${m.from}.`; break; }
      if (to.length && to[to.length - 1] < m.disc) { problem = `Move ${k + 1} (${m.disc}: ${m.from} to ${m.to}) is illegal: disc ${m.disc} can't go on top of the smaller disc ${to[to.length - 1]}.`; break; }
      to.push(from.pop());
      states.push({ pegs: clone(pegs), note: `Move ${k + 1} of ${moves.length}: disc ${m.disc} from ${m.from} to ${m.to}`, moved: m.disc });
    }
    const done = !problem && pegNames.some((p) => p !== startPeg && pegs[p].length === n);
    const wrap = document.createElement("div");
    host.innerHTML = "";
    host.appendChild(wrap);
    if (problem || done) {
      const msg = document.createElement("p");
      msg.className = problem ? "vz-warn" : "vz-ok";
      msg.textContent = problem || `Solved in ${moves.length} moves.`;
      host.appendChild(msg);
    }
    stepper(wrap, states.length, (stage, i) => {
      stage.innerHTML = "";
      stage.appendChild(hanoiSvg(states[i], n));
      return states[i].note;
    }, { start: 0, play: true, speed: n > 5 ? 220 : 650 });
  }
  const clone = (p) => ({ A: [...p.A], B: [...p.B], C: [...p.C] });
  function hanoiSvg(state, n) {
    const W = 420, H = 40 + n * 18 + 40, base = H - 26, pegW = W / 3;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "vz-svg vz-hanoi", role: "img", "aria-label": state.note });
    svg.appendChild(el("rect", { x: 8, y: base, width: W - 16, height: 6, rx: 3, class: "vz-base" }));
    ["A", "B", "C"].forEach((name, k) => {
      const cx = pegW * k + pegW / 2;
      svg.appendChild(el("rect", { x: cx - 3, y: base - n * 18 - 18, width: 6, height: n * 18 + 18, rx: 3, class: "vz-peg" }));
      svg.appendChild(el("text", { x: cx, y: base + 20, "text-anchor": "middle", class: "vz-var" }, name));
      state.pegs[name].forEach((d, level) => {
        const w = 24 + (d / n) * (pegW - 40);
        const r = el("rect", { x: cx - w / 2, y: base - (level + 1) * 18, width: w, height: 16, rx: 8, class: "vz-disc" + (d === state.moved ? " moved" : "") });
        r.style.setProperty("--h", String(200 + (d * 137) % 160));
        svg.appendChild(r);
        svg.appendChild(el("text", { x: cx, y: base - (level + 1) * 18 + 12, "text-anchor": "middle", class: "vz-disc-n" }, d));
      });
    });
    return svg;
  }

  return { linked, calls, chart, hanoi };
})();

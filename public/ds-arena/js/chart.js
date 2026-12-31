/* The growth chart: the student's steps against a fast solution's, with the numbers underneath. */
const Growth = (() => {
  const num = (v) => v.toLocaleString("en-US");
  const short = (v) => (v >= 1e9 ? +(v / 1e9).toFixed(1) + "B" : v >= 1e6 ? +(v / 1e6).toFixed(1) + "M" : v >= 1e4 ? +(v / 1e3).toFixed(1) + "K" : num(v));
  const nice = (top) => { const p = 10 ** Math.floor(Math.log10(top)), step = [0.25, 0.5, 1, 2, 2.5, 5].map((k) => k * p).find((s) => top / s <= 4.2) || 5 * p; const s = Math.max(1, step); return Array.from({ length: Math.ceil(top / s) + 1 }, (_, i) => i * s); };
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text !== undefined) e.textContent = text; return e; };

  function draw(box, rows, ref) {
    const done = rows.filter((r) => r.steps !== null);
    if (done.length < 2) return;
    const fast = done.map((r, i) => ({ n: r.n, steps: ref[i] }));
    const W = Math.max(280, box.clientWidth), H = 220, L = 52, B = 40, T = 12, Rt = 26;
    const ticks = nice(Math.max(...done.map((r) => r.steps), ...fast.map((r) => r.steps))), top = ticks[ticks.length - 1], maxN = done[done.length - 1].n;
    const x = (n) => L + (n / maxN) * (W - L - Rt), y = (s) => H - B - (s / top) * (H - B - T);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": `Steps for growing n. Your code goes from ${num(done[0].steps)} to ${num(done[done.length - 1].steps)}. The table below has every value.` });
    for (const t of ticks) { svg.append(el("line", { class: "grid", x1: L, x2: W - Rt, y1: y(t), y2: y(t) }), el("text", { class: "axis", x: L - 8, y: y(t) + 4, "text-anchor": "end" }, short(t))); }
    // label the sizes that have room, starting from the largest
    let last = Infinity;
    for (const r of [...done].reverse()) if (last - x(r.n) > 46) { last = x(r.n); svg.append(el("text", { class: "axis", x: last, y: H - B + 18, "text-anchor": "middle" }, short(r.n))); }
    svg.append(el("text", { class: "axis", x: (L + W - Rt) / 2, y: H - 4, "text-anchor": "middle" }, "n"));
    const line = (list) => "M" + list.map((r) => `${x(r.n).toFixed(1)} ${y(r.steps).toFixed(1)}`).join("L");
    const cross = el("line", { class: "cross", y1: T, y2: H - B, visibility: "hidden" });
    svg.append(cross, el("path", { class: "fast", d: line(fast) }), el("path", { class: "yours", d: line(done) }));
    done.forEach((r) => svg.append(el("circle", { class: "dot", cx: x(r.n), cy: y(r.steps), r: 4.5 })));
    const tip = document.createElement("div");
    tip.className = "tip"; tip.hidden = true;
    const over = (ev) => {
      const px = ((ev.clientX - svg.getBoundingClientRect().left) / svg.getBoundingClientRect().width) * W;
      let i = 0; done.forEach((r, k) => { if (Math.abs(x(r.n) - px) < Math.abs(x(done[i].n) - px)) i = k; });
      const at = x(done[i].n);
      cross.setAttribute("x1", at); cross.setAttribute("x2", at); cross.setAttribute("visibility", "visible");
      tip.innerHTML = `<div>n = ${num(done[i].n)}</div><div><i class="key"></i><b>${num(done[i].steps)}</b> your code</div><div><i class="key ref"></i><b>${num(fast[i].steps)}</b> fast solution</div>`;
      tip.hidden = false;
      tip.style.left = Math.min(Math.max(0, at - tip.offsetWidth / 2), W - tip.offsetWidth) + "px";
    };
    svg.addEventListener("pointermove", over); svg.addEventListener("pointerdown", over);
    svg.addEventListener("pointerleave", () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); });
    box.replaceChildren(svg, tip);
  }

  function table(rows, ref) {
    const cells = rows.map((r, i) => {
      const before = i && rows[i - 1].steps, k = before && r.steps !== null ? r.steps / before : 0;
      return `<tr><td>${num(r.n)}</td><td>${r.steps === null ? "over 30 million" : num(r.steps)}</td><td>${!i ? "" : r.steps === null ? "stopped" : k === 1 ? "the same" : k > 1 && k < 1.5 ? `+ ${num(r.steps - before)}` : `× ${k >= 100 ? num(Math.round(k)) : k.toFixed(k >= 10 ? 0 : 1)}`}</td><td>${num(ref[i])}</td></tr>`;
    }).join("");
    return `<div class="scroll"><table class="sizes"><thead><tr><th>n</th><th>Your steps</th><th>From the row above</th><th>Fast solution</th></tr></thead><tbody>${cells}</tbody></table></div>`;
  }
  return { draw, table, num };
})();

/* Shared parts used by every chapter: small DOM helpers, the code view, the step-through player,
   the line chart, multiple-choice checks and the chapter navigation. Chapter files call these through `Book`. */
(function () {
"use strict";

/* ---------- helpers ---------- */
/* el("div", {class: "x", onclick: f}, "text", child) builds an element. Text is never parsed as HTML. */
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== "string") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false));
  return e;
}
function svg(tag, attrs, ...kids) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...kids.flat());
  return e;
}
const $ = id => document.getElementById(id);
const fmt = n => Number.isInteger(n) || Math.abs(n) >= 1000 ? Math.round(n).toLocaleString("en-US") : String(Number(n.toPrecision(3)));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem("dsbook:" + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem("dsbook:" + k, JSON.stringify(v)); } catch (e) { /* private browsing: nothing is remembered */ } },
};

const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* superscripts and subscripts in labels: sup("n^2") gives n² as nodes */
function rich(text) {
  return text.split(/(\^[\w.+-]+)/).filter(Boolean).map(s => s[0] === "^" ? el("sup", {}, s.slice(1)) : s);
}
const SUP = {"0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", n: "ⁿ", "-": "⁻"};
const supText = t => t.replace(/\^(\S+)/g, (_, s) => [...s].map(c => SUP[c] || c).join(""));

/* ---------- controls ---------- */
function button(label, onclick, attrs) { return el("button", {type: "button", onclick, ...attrs}, label); }
function slider({id, label, min, max, value, step = 1, show = String, oninput}) {
  const out = el("output", {for: id}, show(value));
  const input = el("input", {type: "range", id, min: String(min), max: String(max), step: String(step), value: String(value),
    oninput() { out.textContent = show(+input.value); input.setAttribute("aria-valuetext", show(+input.value)); oninput(+input.value); }});
  input.setAttribute("aria-valuetext", show(value));
  const box = el("div", {class: "field slider"}, el("label", {for: id}, label, " ", out), input);
  return Object.assign(box, {input, set(v) { input.value = v; out.textContent = show(+input.value); }});
}
/* a row of mutually exclusive choices */
function choice({id, label, options, value, onchange}) {
  const box = el("fieldset", {class: "choice"}, el("legend", {}, label));
  options.forEach(([v, text], i) => box.append(el("label", {}, el("input", {type: "radio", name: id, id: `${id}-${i}`, value: String(v), checked: v === value, onchange: () => onchange(v)}), el("span", {}, rich(text)))));
  return Object.assign(box, {set(v) { box.querySelectorAll("input").forEach((r, i) => { r.checked = options[i][0] === v; }); }});
}

/* ---------- Java shown on the page ---------- */
const WORDS = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|\b(int|long|double|boolean|char|void|String|static|public|private|final|class|var)\b|\b(for|while|do|if|else|return|break|continue|new|true|false|null)\b|\b(\d[\w.]*)\b/g;
function highlight(line) {
  const out = []; let at = 0;
  for (const m of line.matchAll(WORDS)) {
    if (m.index > at) out.push(line.slice(at, m.index));
    out.push(el("span", {class: m[1] ? "c" : m[2] ? "s" : m[3] ? "t" : m[4] ? "k" : "n"}, m[0]));
    at = m.index + m[0].length;
  }
  out.push(line.slice(at));
  return out;
}
/* A read-only listing. mark(line) highlights the running line, hits(array) fills the "times run" column. */
function codeView(source, {counts = false} = {}) {
  const rows = source.split("\n").map((text, i) => {
    const n = el("span", {class: "ln"}, String(i + 1)), h = counts ? el("span", {class: "hit"}) : null;
    return {row: el("div", {class: "row"}, n, h, el("code", {}, highlight(text))), h};
  });
  const box = el("div", {class: "code" + (counts ? " counted" : ""), tabindex: "0", role: "region", "aria-label": "Java code"}, counts && el("div", {class: "row head", "aria-hidden": "true"}, el("span", {class: "ln"}), el("span", {class: "hit"}, "runs"), el("code", {})), rows.map(r => r.row));
  return {
    box,
    mark(line) { rows.forEach((r, i) => r.row.classList.toggle("now", i + 1 === line)); },
    hits(list) {
      const top = Math.max(1, ...list);
      rows.forEach((r, i) => { const v = list[i + 1] || 0; r.h.textContent = v ? fmt(v) : ""; r.h.style.setProperty("--heat", v ? (18 + 62 * v / top) + "%" : "0%"); });
    },
  };
}
/* Static listings in the text: <pre class="java">…</pre> */
function dressCode() {
  document.querySelectorAll("pre.java").forEach(p => {
    const src = p.textContent.replace(/^\n|\s+$/g, "");
    p.replaceChildren(el("code", {}, src.split("\n").flatMap((l, i) => i ? ["\n", ...highlight(l)] : highlight(l))));
    const copy = button("Copy", async () => { try { await navigator.clipboard.writeText(src); copy.textContent = "Copied"; } catch (e) { copy.textContent = "Select the code to copy it"; } setTimeout(() => { copy.textContent = "Copy"; }, 1500); }, {class: "copy"});
    const wrap = el("div", {class: "listing"}); p.replaceWith(wrap); p.tabIndex = 0; wrap.append(p, copy);
  });
}
/* An editable listing: a see-through textarea over a highlighted copy, with clickable line numbers. */
function editor({id, value, onchange, onpick}) {
  const under = el("pre", {"aria-hidden": "true"}), gutter = el("div", {class: "gutter"});
  const area = el("textarea", {id, spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Java code, editable"});
  let hits = null, picked = 0, bad = 0;
  function paint() {
    const lines = area.value.split("\n");
    under.replaceChildren(...lines.flatMap((l, i) => [el("div", {class: i + 1 === bad ? "bad" : i + 1 === picked ? "picked" : null}, l ? highlight(l) : "\u200b")]));
    gutter.replaceChildren(...lines.map((_, i) => button(String(i + 1), () => { picked = picked === i + 1 ? 0 : i + 1; paint(); onpick(picked); },
      {disabled: !onpick, class: i + 1 === picked ? "picked" : null, "aria-pressed": String(i + 1 === picked), "aria-label": onpick ? `Count line ${i + 1}` : `Line ${i + 1}`})));
    area.style.height = "0"; area.style.height = lines.length * 1.65 + 1.4 + "em"; // room for a sideways scroll bar
    const wide = Math.max(...lines.map(l => l.length)) + 2;
    area.style.width = under.style.width = `max(100%, ${wide}ch)`;
  }
  area.addEventListener("input", () => { bad = 0; picked = 0; paint(); onchange(area.value); });
  area.addEventListener("keydown", e => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); area.setRangeText("    ", area.selectionStart, area.selectionEnd, "end"); area.dispatchEvent(new Event("input")); } });
  area.value = value; paint();
  return {box: el("div", {class: "editor"}, gutter, el("div", {class: "pane"}, under, area)),
    get value() { return area.value; }, get picked() { return picked; },
    set(v, line) { area.value = v; bad = 0; picked = line || 0; paint(); }, flag(line) { bad = line; paint(); },
    mark(line) { [...under.children].forEach((d, i) => d.classList.toggle("now", i + 1 === line)); }};
}

/* ---------- pictures of data ---------- */
/* An array as numbered cells. pointers: {i: 3}; hot: indexes being read; onpick makes cells clickable. */
function drawArray(items, {pointers = {}, hot = [], done = [], found = -1, onpick, label} = {}) {
  return el("div", {class: "cells", role: onpick ? "group" : "img", "aria-label": label || `Array: ${items.join(", ")}`}, items.map((v, i) => {
    const names = Object.keys(pointers).filter(k => pointers[k] === i);
    return el(onpick ? "button" : "div", {type: onpick && "button", class: "cell" + (hot.includes(i) ? " hot" : "") + (done.includes(i) ? " done" : "") + (i === found ? " found" : ""), onclick: onpick && (() => onpick(i)), "aria-label": onpick && `Element ${i}, value ${v}`},
      el("b", {}, String(v)), el("small", {}, String(i)), el("i", {}, names.length ? names.join(", ") : "\u00a0"));
  }));
}
function drawVars(frame) {
  const show = v => v.value && v.value.array ? `${v.type.replace("[]", "")}[${v.value.items.length}]` : v.value === null ? "null" : v.value && v.value.ref ? `${v.value.cls} object` : v.type === "char" ? `'${v.value}'` : v.type === "String" ? `"${v.value}"` : String(v.value);
  return el("dl", {class: "vars"}, frame.vars.map(v => el("div", {}, el("dt", {}, v.name), el("dd", {}, show(v)))));
}

/* ---------- step-through player ----------
   Runs real code once, then lets the reader walk through the recording in both directions.
   opts: id, source, method, args() -> array, draw(box, step), controls -> element, summary(run) -> text.
   prelude is code that runs but isn't shown (it goes after the source); quiet lists classes to run without stopping. */
function stepper(mount, opts) {
  const shown = opts.source.split("\n").length, prog = MiniJava.compile(opts.source + "\n" + (opts.prelude || "")), view = codeView(opts.source, {counts: true});
  const stage = el("div", {class: "stage"}), says = el("p", {class: "says", role: "status"});
  let run, at = 0, timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; };
  const go = k => { at = Math.max(0, Math.min(run.trace.length, k)); show(); };
  const back = button("Back", () => { stop(); go(at - 1); }), next = button("Next step", () => { stop(); go(at + 1); }, {class: "main"});
  const play = button("Play", () => {
    if (timer) return stop();
    if (at >= run.trace.length) at = 0;
    play.textContent = "Pause"; show();
    timer = setInterval(() => { if (at >= run.trace.length) stop(); else go(at + 1); }, opts.speed || 600);
  });
  const range = el("input", {type: "range", id: opts.id + "-pos", min: "0", "aria-label": "Position in the run", oninput() { stop(); go(+range.value); }});
  /* opts.say is a function of info, or an object: line number -> text, or a function of the variables of the running call */
  const line = info => { if (typeof opts.say === "function") return opts.say(info); const t = opts.say[info.snap.line]; return typeof t === "function" ? t(Book.vars(info.snap), info) : t || ""; };
  function show() {
    const end = at === run.trace.length, snap = end && run.final ? run.final : run.trace[Math.min(at, run.trace.length - 1)], hits = [];
    for (let i = 0; i < (end ? at : at + 1); i++) hits[run.trace[i].line] = (hits[run.trace[i].line] || 0) + 1;
    view.mark(end ? 0 : snap.line); view.hits(Array.from(hits, x => x || 0));
    range.value = at; back.disabled = at === 0; next.disabled = end;
    const info = {end, snap, run, hits: line => hits[line] || 0, at, out: run.out.slice(0, end ? undefined : snap.out)};
    opts.draw(stage, info);
    says.textContent = end ? opts.summary(info) : opts.say ? line(info) : `Step ${at + 1} of ${run.trace.length}: line ${snap.line}`;
  }
  function restart() {
    stop(); run = prog.run(opts.method, opts.args ? opts.args() : [], {trace: true, quiet: opts.quiet}); run.trace = run.trace.filter(t => t.line <= shown); if (run.error) says.textContent = run.error.message;
    range.max = run.trace.length; at = 0; show();
  }
  Book.registry.push({kind: "stepper", id: opts.id, source: opts.source, prelude: opts.prelude || "", method: opts.method, args: opts.args ? opts.args() : []});
  mount.append(...[opts.controls, el("div", {class: "split" + (opts.stacked ? " stacked" : "")}, view.box, stage), says, el("div", {class: "bar"}, back, next, play, range)].filter(Boolean));
  restart();
  return {restart, stop, go: k => { stop(); go(k); }, get length() { return run.trace.length; }};
}

/* ---------- line chart ----------
   lines: [{name, color, f(x) or pts: [[x, y]], dots, dash, width}], x: [min, max], y: [min, max], log: true for a log y axis.
   Lines that leave the top are cut there. Every line is labelled at its right-hand end. */
function plot(mount, spec) {
  const box = el("div", {class: "plot"}), tip = el("div", {class: "tip", hidden: true});
  mount.append(box, tip); mount.classList.add("plotwrap");
  let S = spec, geo = null;
  function ticks(a, b, count) {
    const raw = (b - a) / count, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].map(k => k * p).find(k => k >= raw), out = [];
    for (let v = Math.ceil(a / s) * s; v <= b + s * 1e-9; v += s) out.push(Number(v.toPrecision(12)));
    return out;
  }
  const short = v => v >= 1e15 ? supText("10^" + Math.round(Math.log10(v))) : v >= 1e12 ? v / 1e12 + "T" : v >= 1e9 ? v / 1e9 + "B" : v >= 1e6 ? v / 1e6 + "M" : v >= 1e4 ? v / 1e3 + "k" : fmt(v);
  function draw() {
    const W = Math.max(280, box.clientWidth || 640), H = S.height || Math.min(380, Math.max(260, W * .5)), L = 52, R = S.right || 74, T = S.ylabel ? 26 : 14, B = 40;
    const [x0, x1] = S.x, [y0, y1] = S.y, ly = v => Math.log10(Math.max(v, 1e-9));
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R);
    const Y = S.log ? v => H - B - (ly(v) - ly(y0)) / (ly(y1) - ly(y0)) * (H - T - B) : v => H - B - (v - y0) / (y1 - y0) * (H - T - B);
    const g = svg("svg", {viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": S.label || "Chart"});
    let ty;
    if (S.log) { const a = Math.ceil(ly(y0)), b = Math.floor(ly(y1)), s = Math.max(1, Math.ceil((b - a) / 6)); ty = []; for (let k = a; k <= b; k += s) ty.push(10 ** k); } else ty = ticks(y0, y1, 5);
    for (const v of ty) g.append(svg("line", {x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: "grid"}), svg("text", {x: L - 8, y: Y(v) + 4, "text-anchor": "end"}, short(v)));
    for (const v of ticks(x0, x1, W < 480 ? 4 : 8)) g.append(svg("text", {x: X(v), y: H - B + 18, "text-anchor": "middle"}, short(v)));
    g.append(svg("line", {x1: L, x2: W - R, y1: H - B, y2: H - B, class: "axis"}), svg("text", {x: (L + W - R) / 2, y: H - 4, "text-anchor": "middle"}, S.xlabel || "n"));
    if (S.ylabel) g.append(svg("text", {x: L, y: 14, "text-anchor": "start"}, S.ylabel));
    const clip = "c" + Math.random().toString(36).slice(2);
    g.append(svg("clipPath", {id: clip}, svg("rect", {x: L, y: T, width: W - L - R, height: H - T - B + 1})));
    const plotArea = svg("g", {"clip-path": `url(#${clip})`}); g.append(plotArea);
    if (S.under) S.under(plotArea, {X, Y, W, H, L, R, T, B, svg});
    const labels = [];
    for (const l of S.lines) {
      const pts = l.pts || Array.from({length: 161}, (_, i) => { const x = x0 + (x1 - x0) * i / 160; return [x, l.f(x)]; }).filter(p => Number.isFinite(p[1]) && (!S.log || p[1] > 0));
      if (!pts.length) continue;
      if (!l.dotsOnly) plotArea.append(svg("path", {d: "M" + pts.map(([x, y]) => X(x).toFixed(1) + " " + Math.max(-2000, Y(y)).toFixed(1)).join("L"), fill: "none", stroke: l.color, "stroke-width": l.width || 2.5, "stroke-dasharray": l.dash || null, "stroke-linejoin": "round"}));
      if (l.dots || l.dotsOnly) for (const [x, y] of pts) g.append(svg("circle", {cx: X(x), cy: Math.max(T, Y(y)), r: 5, fill: l.color, class: "dot"}));
      if (l.noLabel) continue;
      let out = pts.findIndex(p => p[1] > y1), lx = X(pts[pts.length - 1][0]), yy = Y(pts[pts.length - 1][1]);
      if (out > 0) { const [a, b] = [pts[out - 1], pts[out]], A = Y(a[1]), Bb = Math.max(-2000, Y(b[1])); lx = X(a[0]) + (X(b[0]) - X(a[0])) * (A - T) / Math.max(1e-6, A - Bb); yy = T; }
      labels.push({l, x: lx, y: yy, want: yy, top: out > 0 && lx < W - R - 24});
    }
    /* lines that leave through the top are named beside the exit point; the rest are spread out on the right */
    const side = labels.filter(q => !q.top).sort((a, b) => a.y - b.y);
    side.forEach((q, i) => { q.y = Math.max(q.y, T + 6, i ? side[i - 1].y + 16 : 0); });
    for (let i = side.length - 1, floor = H - B + 4; i >= 0; i--) { side[i].y = Math.min(side[i].y, floor); floor = side[i].y - 16; }
    for (const q of side) g.append(svg("path", {d: `M${q.x + 2} ${q.want}L${W - R + 12} ${q.y}L${W - R + 16} ${q.y}`, stroke: q.l.color, fill: "none", "stroke-width": 1.5}), svg("text", {x: W - R + 20, y: q.y + 4, class: "name"}, supText(q.l.name)));
    const tops = labels.filter(q => q.top).sort((a, b) => a.x - b.x);
    tops.forEach((q, i) => { g.append(svg("text", {x: q.x - 6, y: T + 12 + (i && q.x - tops[i - 1].x < 60 ? 18 : 0), "text-anchor": "end", class: "name"}, supText(q.l.name))); });
    const cross = svg("line", {y1: T, y2: H - B, class: "cross", visibility: "hidden"}); g.append(cross);
    box.replaceChildren(g); geo = {X, W, L, R, x0, x1, cross};
  }
  function move(e) {
    if (!S.hover || !geo) return;
    const r = box.getBoundingClientRect(), raw = geo.x0 + ((e.clientX - r.left) * geo.W / r.width - geo.L) / (geo.W - geo.L - geo.R) * (geo.x1 - geo.x0);
    const x = Math.max(Math.ceil(geo.x0), Math.min(geo.x1, Math.round(raw))), px = geo.X(x);
    geo.cross.setAttribute("x1", px); geo.cross.setAttribute("x2", px); geo.cross.setAttribute("visibility", "visible");
    S.hover(x);
  }
  box.addEventListener("pointermove", move); box.addEventListener("pointerdown", move);
  box.addEventListener("pointerleave", () => { if (geo) geo.cross.setAttribute("visibility", "hidden"); if (S.leave) S.leave(); });
  const size = new ResizeObserver(() => { if (box.isConnected) draw(); else size.disconnect(); }); size.observe(box);
  draw();
  return {update(s) { S = {...S, ...s}; draw(); }};
}

/* ---------- multiple-choice checks ----------
   Written in the page as <div class="check" id="q-..."><p>question</p><ol><li data-why="...">…</li><li data-right data-why="...">…</li></ol></div> */
function checks() {
  const solved = new Set(store.get("solved") || []);
  document.querySelectorAll(".check").forEach(q => {
    const list = q.querySelector("ol"), why = el("p", {class: "why", role: "status"});
    const group = el("div", {class: "answers"});
    [...list.children].forEach((li, i) => {
      const right = li.hasAttribute("data-right");
      const b = el("button", {type: "button", onclick() {
        group.querySelectorAll("button").forEach(x => x.classList.remove("right", "wrong"));
        b.classList.add(right ? "right" : "wrong");
        why.replaceChildren(el("b", {}, right ? "Correct. " : "Not quite. "), li.dataset.why);
        if (right) { solved.add(q.id); store.set("solved", [...solved]); progress(); }
      }}, el("span", {class: "letter", "aria-hidden": "true"}, "ABCDE"[i]), el("span", {}, [...li.childNodes]));
      group.append(b);
    });
    list.replaceWith(group); q.append(why);
  });
  function progress() {
    document.querySelectorAll("main section[id]").forEach(s => {
      const all = [...s.querySelectorAll(".check")], link = document.querySelector(`#toc a[href="#${s.id}"]`);
      if (link && all.length) { const n = all.filter(q => solved.has(q.id)).length; link.dataset.done = n === all.length ? "yes" : "no"; link.title = `${n} of ${all.length} checks solved`; }
    });
  }
  progress();
}

/* ---------- side navigation: marks the section being read ---------- */
function navigation() {
  const links = [...document.querySelectorAll("#toc a")], secs = links.map(a => $(a.hash.slice(1)));
  const spy = () => {
    const i = Math.max(0, secs.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .3));
    links.forEach((a, k) => k === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", spy, {passive: true}); spy();
  const menu = $("menu"), wide = matchMedia("(min-width: 1080px)"), fit = () => { menu.open = wide.matches; };
  wide.addEventListener("change", fit); fit();
  links.forEach(a => a.addEventListener("click", () => { if (!wide.matches) menu.open = false; }));
}

/* a module is <figure class="lab" id="..."> in the page; this returns its body, ready to fill */
function lab(id) { const f = $(id), b = el("div", {class: "labbody"}); f.querySelector(".fallback")?.remove(); f.append(b); return b; }

window.Book = {el, svg, $, fmt, store, rich, supText, button, slider, choice, codeView, editor, drawArray, drawVars, stepper, plot, lab, calm, registry: [], // registry lists every program on the page, for the tests
  start() { dressCode(); checks(); navigation(); }};
})();

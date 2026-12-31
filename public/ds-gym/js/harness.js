/* Runs a student's Java program and the checks for one exercise.

   The browser (js/worker.js) and tools/verify.js both call Harness.run(payload):
     code    the student's source
     checks  one JavaScript test per step (see "Writing checks" in README.md)
     viz     "ll" | "array" | "tree" | "heap" | "forest" | "graph" | "hanoi" | "calls" | ""
     chart   a JavaScript expression that gives the chart's data, or ""
     trace   "name1, name2" (viz: calls only: record just these methods) */
(function (root) {
"use strict";
const node = typeof module !== "undefined" && module.exports;
const J = node ? require("./java.js") : root.JavaLang;
const { R, L } = J;

const FILE = "Main.java", MAX_OUT = 20000, MAX_DRAWS = 60, MAX_NODES = 60, MAX_TNODES = 63, MAX_EVENTS = 400;
const MAIN_STEPS = 6e7, CHECK_STEPS = 4e7;

class CheckFailed extends Error {}

/* ------------------------------ values, as shown to students ------------------------------ */
const isObj = (v) => v instanceof L.Object;
const isNodeObj = (v) => isObj(v) && !!v.constructor.$m;
const meta = (v) => { const out = []; for (let k = v.constructor; k && Object.prototype.hasOwnProperty.call(k, "$m"); k = Object.getPrototypeOf(k)) out.unshift(...k.$m.fields); return out; };
const boxT = (v, t) => (t === "char" ? R.Ch(v) : t === "double" ? R.D(v) : v);
// an object's fields by name, chars and doubles boxed so they still know what they are
const attrs = (v) => { const o = {}; if (isNodeObj(v)) for (const [n, t] of meta(v)) o[n] = boxT(v["_" + n], t); return o; };
const items = (a) => { const t = R.tagOf(a); return Array.from(a, (x) => boxT(x, t)); };
const isArr = (v) => v !== null && typeof v === "object" && R.isArr(v);
const isColl = (v) => isObj(v) && typeof v.items === "function";
const isMap = (v) => isObj(v) && typeof v.entries === "function";
const listItems = (v) => (isArr(v) ? items(v) : [...v.items()]);

function fmt(v) {
  if (v === null || v === undefined) return "null";
  if (typeof v === "string") return JSON.stringify(v);
  if (v instanceof R.JChar) return `'${String.fromCharCode(v.v)}'`;
  if (isArr(v)) return `{${items(v).map(fmt).join(", ")}}`;
  if (isColl(v)) return `[${[...v.items()].map(fmt).join(", ")}]`;
  if (isMap(v)) return `{${[...v.entries()].map((e) => `${fmt(e.k)}=${fmt(e.v)}`).join(", ")}}`;
  if (isNodeObj(v)) {
    if (v.toString$0 !== L.Object.prototype.toString$0) return R.str(v);
    const a = attrs(v), d = DATA.find((k) => k in a);
    return `a ${R.nameOf(v)}${d ? ` with ${d} ${fmt(a[d])}` : ""}`;
  }
  return R.str(v);
}
// a wanted JavaScript value, written the way the Java value next to it is written
function fmtWant(w, got) {
  if (w === null) return "null";
  if (typeof w === "string") return got instanceof R.JChar ? `'${w}'` : JSON.stringify(w);
  if (typeof w === "number") return got instanceof R.JDouble ? R.dbl(w) : String(w);
  if (Array.isArray(w)) { const g = isArr(got) || isColl(got) ? listItems(got) : [], s = w.map((x, i) => fmtWant(x, g[i] === undefined ? g[0] : g[i])).join(", "); return isColl(got) ? `[${s}]` : `{${s}}`; }
  if (typeof w === "object") return `{${Object.entries(w).map(([k, x]) => `${k}=${fmtWant(x, null)}`).join(", ")}}`;
  return String(w);
}
const clip = (s, n = 160) => (s.length <= n ? s : s.slice(0, n - 3) + "...");
function toJs(v) {
  if (v instanceof R.JChar) return String.fromCharCode(v.v);
  if (v instanceof R.JDouble) return v.v;
  if (typeof v === "bigint") return Number(v);
  if (isArr(v)) return items(v).map(toJs);
  if (isColl(v)) return [...v.items()].map(toJs);
  if (isMap(v)) return Object.fromEntries([...v.entries()].map((e) => [toJs(e.k), toJs(e.v)]));
  return v === undefined ? null : v;
}
function fromJs(v, t) {
  if (v === null || isObj(v)) return v;
  if (t.k === "prim") return t.n === "long" ? BigInt(v) : t.n === "char" ? (typeof v === "string" ? v.charCodeAt(0) : v) : v;
  if (t.k === "arr") {
    if (R.isArr(v) && !Array.isArray(v)) return v;
    const e = t.e;
    return e.k === "prim" ? R.arrOf(e.n, v.map((x) => fromJs(x, e))) : R.arrOf(tagName(e), v.map((x) => fromJs(x, e)));
  }
  if (t.k === "class" && t.c.lib) {
    if (t.c.name === "Double") return R.D(v);
    if (t.c.name === "Character") return R.Ch(v.charCodeAt(0));
    if (Array.isArray(v)) { const l = new (L[t.c.name] && L[t.c.name].prototype.items ? L[t.c.name] : L.ArrayList)().$c(); v.forEach((x) => l.add$1(t.args[0] ? fromJs(x, t.args[0]) : x)); return l; }
  }
  return v;
}
const tagName = (t) => (t.k === "prim" ? t.n : t.k === "arr" ? tagName(t.e) + "[]" : t.k === "tv" ? "Object" : t.c.name);
function same(got, want) {
  if (got instanceof R.JDouble) return typeof want === "number" && (Object.is(got.v, want) || Math.abs(got.v - want) <= 1e-9 * Math.max(1, Math.abs(want)));
  if (isArr(got) || isColl(got)) { if (!Array.isArray(want)) return false; const g = listItems(got); return g.length === want.length && g.every((x, i) => same(x, want[i])); }
  if (isMap(got)) { const e = [...got.entries()]; return want !== null && typeof want === "object" && e.length === Object.keys(want).length && e.every((x) => { const k = toJs(x.k); return k in want && same(x.v, want[k]); }); }
  return toJs(got) === want;
}

/* ------------------------------ pictures ------------------------------ */
const LINKS = ["next", "sequel", "link"], PREVS = ["prev", "previous"], DATA = ["data", "value", "item", "key", "name", "title", "keys", "symbol"];
const LISTS = ["items", "data", "array", "slots", "buffer", "heap", "values", "keys"];
const INDEX = ["i", "j", "k", "lo", "hi", "low", "high", "mid", "best", "p", "left", "right", "start", "end", "smallest", "largest", "from", "to", "hole", "big", "small"];
const INFO = ["target", "value", "gap", "pivot", "key", "digit", "place"];
const HEAPS = ["heap", "items", "a", "data", "values", "array"], HEAP_MARKS = ["i", "parent", "child", "left", "right", "last"];
const PARENTS = ["parent", "parents"], FOREST_MARKS = ["x", "y", "a", "b", "i", "j", "root", "rootA", "rootB", "small", "big"];
const NEXTS = ["next", "graph", "neighbors", "adj", "lists", "links"], WEIGHTS = ["weight", "weights", "matrix", "cost", "roads", "edge", "flights", "map"];
const SEEN = ["visited", "seen", "done", "known", "inTree", "finished", "reached"], ACTIVE = ["onPath", "active", "visiting"];
const VTAGS = ["v", "w", "u", "start", "goal", "target", "current", "node", "here"];
const NOTES = ["dist", "distance", "distances", "hops", "cost", "degree", "degrees", "level", "indegree", "color"];
const FROMS = ["from", "parent", "parents", "cameFrom", "previous"], EDGELISTS = ["tree", "mst", "chosen", "treeEdges", "picked", "kept"];
const NULLABLE = new Set(["head", "tail", "top", "front", "back", "current", "prev", "previous", "node", "add", "result", "first", "last", "before", "after", "removed", "old", "runner", "next", "list"]);
const TREE_NULL = new Set(["root", "node", "current", "parent", "child", "found"]);
const INFINITY = new Set([999, 2147483647]);

const short = (v, n = 24) => { const r = isNodeObj(v) && has(v, DATA) ? fmt(attrs(v)[DATA.find((k) => k in attrs(v))]) : fmt(v); return r.length <= n ? r : r.slice(0, n - 1) + "…"; };
const plainLabel = (v) => { const s = typeof v === "string" ? v : v instanceof R.JChar ? String.fromCharCode(v.v) : fmt(v); return s.length <= 14 ? s : s.slice(0, 13) + "…"; };
const has = (v, names) => { const a = attrs(v); return names.some((n) => n in a); };
const isListNode = (v) => isNodeObj(v) && has(v, LINKS) && !isArr(attrs(v).next) && has(v, DATA);
const isTreeNode = (v) => { if (!isNodeObj(v) || isListNode(v)) return false; const a = attrs(v); return DATA.some((k) => k in a) && (("left" in a && "right" in a) || "children" in a); };
const isSimple = (x) => x === null || typeof x !== "object" || x instanceof R.JChar || x instanceof R.JDouble;
const isInt = (v) => typeof v === "number";
const idOf = (() => { const m = new WeakMap(); let n = 0; return (o) => { if (!m.has(o)) m.set(o, String(++n)); return m.get(o); }; })();
const chain = (n) => { const out = [], seen = new Set(); while (n && !seen.has(n) && out.length < 24) { seen.add(n); const a = attrs(n); out.push(n); n = a[LINKS.find((k) => k in a)]; } return out; };
// one row of a bucket picture, or null if x isn't something with items in it
function rowOf(x) {
  if (x === null) return [];
  if (isArr(x) || isColl(x)) { const l = listItems(x); return l.length <= 40 && l.every((y) => isSimple(y) || isNodeObj(y)) ? l.map((y) => short(y, 22)) : null; }
  if (isListNode(x)) return chain(x).map((y) => { const a = attrs(y); return "value" in a && "key" in a ? `${short(a.key, 12)}: ${short(a.value, 12)}` : short(y, 22); });
  if (isNodeObj(x)) {
    const a = attrs(x);
    for (const k of ["head", "first", "front", "top"]) if (k in a && (a[k] === null || isListNode(a[k]))) return rowOf(a[k]);
    if (isArr(a.items) && isInt(a.count)) { const l = items(a.items), f = isInt(a.front) ? a.front : 0; return Array.from({ length: a.count }, (_, i) => short(l[(f + i) % l.length])); }
  }
  return null;
}
function rows(v) {
  if (!(isArr(v) || isColl(v))) return null;
  const l = listItems(v);
  if (!l.length || l.length > 26 || l.every((x) => x === null && !(isArr(v) && /\[\]$|^(Node|Queue|List|ArrayList|Bucket|Entry)$/.test(R.tagOf(v))))) return null;
  if (l.some((x) => isSimple(x) && x !== null)) return null;
  const r = l.map(rowOf);
  return r.every(Boolean) ? r : null;
}

function snapshot(viz, scope, label) {
  const locals = {}, all = {};
  for (const [k, v] of Object.entries(scope.statics || {})) { all[k] = v; if (!scope.self) locals[k] = v; }
  for (const [k, v] of Object.entries(scope.vars)) { all[k] = v; locals[k] = v; }
  const self = scope.self;
  if (self) all.this = self;
  const nodes = new Map(), tnodes = new Map(), pointers = [], tpointers = [], arrays = [], drawn = new Set();

  const addNode = (n0) => {
    const st = [n0];
    while (st.length && nodes.size < MAX_NODES) {
      const n = st.pop();
      if (!n || nodes.has(n)) continue;
      const a = attrs(n), lk = LINKS.find((k) => k in a), pk = PREVS.find((k) => k in a), dk = DATA.find((k) => k in a);
      const nx = a[lk], pv = pk ? a[pk] : null;
      const data = dk === "key" && "value" in a ? `${short(a.key, 12)}: ${short(a.value, 12)}` : short(a[dk]);
      nodes.set(n, { id: idOf(n), data, next: isListNode(nx) ? idOf(nx) : null, prev: pk ? (isListNode(pv) ? idOf(pv) : null) : "none", link: lk });
      if (isListNode(nx)) st.push(nx);
      if (isListNode(pv)) st.push(pv);
    }
  };
  const kidsOf = (a) => ("left" in a ? [a.left, a.right] : a.children === null ? [] : listItems(a.children).filter((x) => x !== null));
  const addTree = (r) => {
    const st = [r];
    while (st.length && tnodes.size < MAX_TNODES) {
      const n = st.pop();
      if (!n || tnodes.has(n) || !isTreeNode(n)) continue;
      const a = attrs(n), kids = kidsOf(a), dk = DATA.find((k) => k in a);
      let lab;
      if (dk === "keys" && isColl(a.keys)) lab = listItems(a.keys).map(plainLabel).join(", ");
      else if (dk === "keys" && isArr(a.keys)) lab = items(a.keys).slice(0, isInt(a.count) ? a.count : undefined).map(plainLabel).join(", ");
      else lab = plainLabel(a[dk]);
      let color = null;
      if (typeof a.red === "boolean") color = a.red ? "red" : "black";
      tnodes.set(n, { id: idOf(n), label: lab, kids: kids.map((k) => (isTreeNode(k) ? idOf(k) : null)), binary: "left" in a, color, note: isInt(a.height) ? String(a.height) : null });
      st.push(...kids.filter(isTreeNode).reverse());
    }
  };
  const arrayPicture = (name, v, extra) => { const l = listItems(v); return { name, slots: l.slice(0, 32).map((x) => (x === null ? null : short(x))), marks: {}, info: {}, ...extra }; };

  for (const [name, v] of Object.entries(all)) {
    if (isTreeNode(v)) { addTree(v); tpointers.push({ name, to: idOf(v) }); continue; }
    if (v === null && viz === "tree" && TREE_NULL.has(name)) { tpointers.push({ name, to: null }); continue; }
    if (isListNode(v)) { addNode(v); pointers.push({ name, to: idOf(v) }); continue; }
    if (v === null && viz !== "tree" && NULLABLE.has(name)) { pointers.push({ name, to: null }); continue; }
    if (!isNodeObj(v) || drawn.has(v)) continue;
    const a = attrs(v);
    if ("root" in a && (a.root === null || isTreeNode(a.root))) { drawn.add(v); addTree(a.root); tpointers.push({ name: `${name}.root`, to: a.root ? idOf(a.root) : null }); continue; }
    const kind = R.nameOf(v).toLowerCase();
    let counted = isInt(a.count) ? a.count : isInt(a.size) ? a.size : null;
    for (const [f, x] of Object.entries(a)) {
      if (isListNode(x)) { addNode(x); pointers.push({ name: `${name}.${f}`, to: idOf(x) }); drawn.add(v); } else if (x === null && NULLABLE.has(f)) { pointers.push({ name: `${name}.${f}`, to: null }); drawn.add(v); } else if (viz === "graph" && isArr(x)) continue;
      else if (viz === "forest" && PARENTS.includes(f)) continue;
      else if (rows(x)) { drawn.add(v); arrays.push({ name: `${name}.${f}`, rows: rows(x), marks: {}, info: {} }); } else if ((isArr(x) || isColl(x)) && listItems(x).every((q) => isSimple(q) || isNodeObj(q))) {
        drawn.add(v);
        const len = listItems(x).length, m = {};
        if (isArr(x) && LISTS.includes(f)) {
          for (const k of ["front", "back", "first", "last", "start", "end"]) if (isInt(a[k]) && a[k] >= 0 && a[k] <= len) m[k] = a[k];
          if ("front" in m && counted !== null && !("back" in m) && counted > 0) m.back = (m.front + counted - 1) % len;
          if ((kind.includes("stack") || kind.includes("history")) && !("front" in m) && counted > 0) m.top = counted - 1;
        }
        if (self === v) for (const k of ["i", "home", "index", "at"]) if (isInt(locals[k]) && locals[k] >= 0 && locals[k] < len) m[k] = locals[k];
        const info = {}; for (const k of ["count", "size", "used"]) if (isInt(a[k])) info[k] = String(a[k]);
        const pic = arrayPicture(`${name}.${f}`, x, { marks: m, info });
        if (isArr(x) && counted !== null && LISTS.includes(f) && !("front" in m) && !("start" in m) && !/hash|table/.test(kind) && counted < len) pic.active = [0, counted - 1];
        arrays.push(pic);
      }
    }
  }

  // arrays and lists in the method that called Viz.draw
  const flat = Object.entries(locals).filter(([n, v]) => v !== null && (isArr(v) || isColl(v)) && !rows(v) && listItems(v).length <= 32 && listItems(v).every((x) => isSimple(x) || isNodeObj(x)) && !(viz === "graph") && !(viz === "forest" && PARENTS.includes(n)));
  flat.forEach(([name, v], pos) => {
    const l = listItems(v), pic = arrayPicture(name, v);
    const range = () => { for (const [a, b] of [["lo", "hi"], ["low", "high"]]) if (isInt(locals[a]) && isInt(locals[b])) pic.active = [locals[a], locals[b]]; };
    const mark = (names) => names.forEach((k) => { const x = locals[k]; if (isInt(x) && x >= 0 && x <= l.length) pic.marks[k] = x; });
    if (isColl(v) && !(v instanceof L.ArrayList)) { if (l.length) { if (v instanceof L.Stack || /stack/i.test(name)) pic.marks.top = v instanceof L.Stack ? l.length - 1 : 0; else { pic.marks.front = 0; pic.marks.back = l.length - 1; } } } else if (flat.length === 1) {
      mark(INDEX); range();
      INFO.forEach((k) => { const x = locals[k]; if (isSimple(x) && x !== undefined && typeof x !== "boolean") pic.info[k] = short(x, 14); });
    } else if (pos < 3) { mark(pos ? ["ijk"[pos]] : ["i", "lo", "mid", "hi", "low", "high"]); if (!pos) range(); }
    arrays.push(pic);
  });
  for (const [name, v] of Object.entries(locals)) if (viz !== "graph" && v !== null && rows(v)) arrays.push({ name, rows: rows(v), marks: {}, info: {} });

  if (viz === "heap") {
    const pic = arrays.find((a) => a.slots && HEAPS.includes(a.name.split(".").pop()));
    if (pic) {
      const n = pic.slots.length, sa = self ? attrs(self) : {};
      HEAP_MARKS.forEach((k) => { const x = locals[k]; if (isInt(x) && x >= 0 && x < n) pic.marks[k] = x; });
      let c = n;
      if (isInt(locals.size) && locals.size <= n) c = locals.size;
      else if (isInt(sa.size) && sa.size <= n) c = sa.size;
      else if (pic.info.size !== undefined && +pic.info.size <= n) c = +pic.info.size;
      delete pic.info.value;
      pic.active = c < n ? [0, c - 1] : undefined;
      pic.heap = c;
    }
  }
  let forest = false;
  if (viz === "forest") {
    const cands = [locals, self ? attrs(self) : {}, ...Object.values(all).filter(isNodeObj).map(attrs)];
    const f = cands.map((o) => PARENTS.map((k) => o[k]).find((x) => isArr(x) && R.tagOf(x) === "int")).find(Boolean);
    if (f && f.length && f.length <= 40) {
      const p = [...f];
      p.forEach((_, i) => tnodes.set("f" + i, { id: "f" + i, label: String(i), binary: false, color: null, note: null, kids: p.map((q, j) => (q === i && j !== i ? "f" + j : null)).filter(Boolean) }));
      FOREST_MARKS.forEach((k) => { const x = locals[k]; if (isInt(x) && x >= 0 && x < p.length) tpointers.push({ name: k, to: "f" + x }); });
      forest = true;
    }
  }
  const graphs = viz === "graph" ? graphPictures({ ...all, ...(self ? attrs(self) : {}), ...Object.assign({}, ...Object.values(all).filter((v) => isNodeObj(v) && !isListNode(v)).map(attrs)), ...locals }) : [];
  return {
    label, nodes: [...nodes.values()], pointers: tnodes.size && !nodes.size ? pointers.filter((q) => q.to !== null) : pointers, arrays,
    tnodes: [...tnodes.values()], tpointers: tnodes.size || tpointers.some((t) => t.to === null) ? tpointers : [], forest, graphs,
  };
}

// A graph from int[][] neighbour lists, an int[][] weight matrix, or an array of Edge objects.
function graphPictures(scope) {
  const get = (names) => names.map((k) => [k, scope[k]]).find(([, v]) => v !== undefined && v !== null);
  let n = 0, name = "", edges = null, directed = false;
  const endsOf = (e) => { if (!isNodeObj(e)) return null; const a = attrs(e); for (const [x, y] of [["a", "b"], ["from", "to"], ["u", "v"]]) if (isInt(a[x]) && isInt(a[y])) return { a: a[x], b: a[y], w: isInt(a.weight) ? a.weight : null }; return null; };
  const grid = (v) => (isArr(v) || isColl(v) ? listItems(v).map((r) => (r !== null && (isArr(r) || isColl(r)) ? listItems(r) : null)) : null);
  for (const k of NEXTS) {
    const g = grid(scope[k]);
    if (!g || !g.length || g.some((r) => !r || !r.every((x) => isInt(x) || endsOf(x)))) continue;
    n = g.length; name = k; edges = [];
    g.forEach((r, a) => r.forEach((x) => edges.push(isInt(x) ? { a, b: x, w: null } : { ...endsOf(x), a })));
    break;
  }
  if (!edges) for (const k of WEIGHTS) {
    const g = grid(scope[k]);
    if (!g || !g.length || g.some((r) => !r || r.length !== g.length)) continue;
    n = g.length; name = k; edges = [];
    g.forEach((r, a) => r.forEach((x, b) => { if (x === true) edges.push({ a, b, w: null }); else if (isInt(x) && x !== 0 && !INFINITY.has(x)) edges.push({ a, b, w: x }); }));
    break;
  }
  if (edges) {
    const count = {}, key = (a, b, w) => `${a},${b},${w}`;
    edges.forEach((e) => { count[key(e.a, e.b, e.w)] = (count[key(e.a, e.b, e.w)] || 0) + 1; });
    directed = edges.some((e) => e.a !== e.b && count[key(e.a, e.b, e.w)] !== count[key(e.b, e.a, e.w)]);
    if (!directed) edges = edges.filter((e) => e.a <= e.b);
  } else {
    const l = scope.edges !== undefined && scope.edges !== null && (isArr(scope.edges) || isColl(scope.edges)) ? listItems(scope.edges).map(endsOf) : null;
    if (!l || !l.length || !l.every(Boolean)) return [];
    edges = l; name = "edges"; n = Math.max(...l.map((e) => Math.max(e.a, e.b))) + 1; directed = scope.directed === true;
    const nm = scope.names; if (isArr(nm)) n = Math.max(n, nm.length);
  }
  if (n > 26 || edges.length > 90) return [];
  const flags = (names) => { const f = get(names); if (!f) return []; const l = isArr(f[1]) || isColl(f[1]) ? listItems(f[1]) : []; return l.length && typeof l[0] === "boolean" ? l.map((x, i) => (x ? i : -1)).filter((x) => x >= 0) : l.filter(isInt); };
  const seen = new Set(flags(SEEN)), active = new Set(flags(ACTIVE));
  const ints = (names) => { for (const k of names) { const v = scope[k]; if (v && isArr(v) && R.tagOf(v) === "int" && v.length === n && k !== name) return [...v]; } return null; };
  const notes = ints(NOTES), from = ints(FROMS);
  const names = isArr(scope.names) && scope.names.length >= n ? items(scope.names).map((x) => R.str(x)) : null;
  const pos = isArr(scope.pos) && scope.pos.length >= n && grid(scope.pos).every((r) => r && r.length === 2) ? grid(scope.pos).map((r) => r.map(toJs)) : null;
  const hl = new Set(), put = (a, b) => { hl.add(`${a},${b}`); if (!directed) hl.add(`${b},${a}`); };
  if (from) from.forEach((p, v) => { if (p >= 0 && p < n && p !== v && (!notes || !INFINITY.has(notes[v]))) if (edges.some((e) => (e.a === p && e.b === v) || (!directed && e.a === v && e.b === p))) put(p, v); });
  const path = scope.path && (isArr(scope.path) || isColl(scope.path)) ? listItems(scope.path) : [];
  if (path.every(isInt)) path.forEach((v, i) => { if (i) put(path[i - 1], v); });
  const el = get(EDGELISTS);
  if (el && (isArr(el[1]) || isColl(el[1]))) listItems(el[1]).forEach((e) => { const x = e && endsOf(e); if (x) put(x.a, x.b); });
  const tags = (v) => VTAGS.filter((k) => scope[k] === v);
  return [{
    name, directed,
    vertices: Array.from({ length: n }, (_, v) => ({ id: String(v).padStart(2, "0"), label: names ? names[v] : String(v), visited: seen.has(v), active: active.has(v), tags: tags(v), note: notes ? (INFINITY.has(notes[v]) ? "∞" : notes[v] < 0 ? "–" : String(notes[v])) : null, pos: pos ? pos[v] : null })),
    edges: edges.map((e) => ({ a: String(e.a).padStart(2, "0"), b: String(e.b).padStart(2, "0"), w: e.w === null ? null : String(e.w), hl: hl.has(`${e.a},${e.b}`) })),
  }];
}

/* ------------------------------ running ------------------------------ */
const simpleName = (e) => R.nameOf(e);
function errorOf(e, prog, line) {
  if (e instanceof R.Stop) {
    if (e.kind === "output") return { type: "OutputLimit", msg: e.message, line: null, text: "Your program printed more than 20,000 characters, so it was stopped. Is there a loop that never ends?" };
    return { type: "Endless", msg: "", line: e.line, text: `Stopped: your program was still running after ${(MAIN_STEPS / 1e6).toFixed(0)} million steps.\n\tat ${prog.where(e.line)}(${FILE}:${e.line})\nIs there a loop whose condition never becomes false? Check that something changes each time around the loop.` };
  }
  const x = R.wrap(e, line);
  let text = `Exception in thread "main" ${R.fullName(x)}${x.getMessage$0() === null ? "" : ": " + x.getMessage$0()}`;
  if (x.line) text += `\n\tat ${prog.where(x.line)}(${FILE}:${x.line})`;
  if (x instanceof L.StackOverflowError) text += "\n(A method kept calling itself. Does every path reach a base case?)";
  return { type: simpleName(x), msg: x.getMessage$0() || "", line: x.line || null, text };
}

function run(payload) {
  const src = payload.code || "", checks = payload.checks || [], viz = payload.viz || "";
  const only = new Set((payload.trace || "").split(",").map((t) => t.trim()).filter(Boolean));
  const result = { stdout: "", error: null, checks: [], draws: [], chart: null, calls: null };
  const events = []; let full = false;
  const draws = []; let finalScope = null, recording = true;
  let out = [], size = 0;
  Object.assign(R.host, {
    out(s) { size += s.length; if (size > MAX_OUT) { out.push(s.slice(0, Math.max(0, MAX_OUT - size + s.length))); throw new R.Stop("output", "", 0); } out.push(s); },
    draw(label, scope, line) {
      if (!recording || draws.length >= MAX_DRAWS) return;
      if (label === null) label = `Viz.draw() on line ${line}`;
      if (draws.length === MAX_DRAWS - 1) label += ` (picture ${MAX_DRAWS}: later pictures are skipped)`;
      draws.push(snapshot(viz, scope, label));
    },
    end(scope) { finalScope = scope; },
    call(fn, args) { if (!recording || full) return -1; if (events.length >= MAX_EVENTS) { full = true; return -1; } events.push({ e: "call", fn, args: args.map(([n, v]) => [n, short(v, isArr(v) ? 34 : 18)]) }); return 1; },
    ret(id, ok, v) { if (!recording || full || id < 0) return; if (events.length >= MAX_EVENTS) { full = true; return; } events.push({ e: ok ? "ret" : "raise", value: ok ? (v === undefined ? "nothing" : short(v, 40)) : null }); },
  });

  let prog = null;
  try {
    prog = J.compile(src, { trace: viz === "calls" ? (only.size ? only : true) : null });
  } catch (e) {
    if (!(e instanceof J.CompileError)) throw e;
    result.error = J.describe(src, e, FILE);
  }
  if (prog) {
    prog.mod.budget(MAIN_STEPS);
    try { prog.mod.statics(); prog.mod.main(); } catch (e) { result.error = errorOf(e, prog, prog.mod.line()); }
  }
  result.stdout = out.join("");
  recording = false;
  const T = prog ? tools(prog, src, result.stdout, () => { out = []; size = 0; }, () => out.join(""), payload.log, () => finalScope) : null;
  const names = T ? Object.keys(T) : [], vals = T ? Object.values(T) : [];

  for (const test of checks) {
    if (result.error) { result.checks.push({ ok: false, msg: result.error.type === "CompileError" ? "Your code doesn't compile yet. Fix the error shown in the output panel first, then run again." : "Fix the error shown in the output panel first, then run again." }); break; }
    try {
      prog.reset(); T.$fresh();
      new Function(...names, test)(...vals);
      result.checks.push({ ok: true, msg: "" });
    } catch (e) {
      if (payload.strict && !(e instanceof CheckFailed) && !(e instanceof L.Throwable || e instanceof R.Stop || e instanceof RangeError || e instanceof J.CompileError)) throw e;
      if (!(e instanceof CheckFailed)) {
        if (e instanceof L.Throwable || e instanceof R.Stop || e instanceof RangeError) result.checks.push({ ok: false, msg: `Your code stopped with an error: ${problem(e, prog)}` });
        else if (e instanceof J.CompileError) result.checks.push({ ok: false, msg: missing(e, "") });
        else { if (payload.strict) throw e; result.checks.push({ ok: false, msg: `This step's check couldn't look at your code (${e.message}).` }); }
      } else result.checks.push({ ok: false, msg: e.message });
      break;
    }
  }

  if (["ll", "array", "tree", "heap", "forest", "graph"].includes(viz)) {
    if (finalScope && (!result.error || !draws.length)) draws.push(snapshot(viz, finalScope, "End of program"));
    result.draws = draws;
  }
  if (viz === "calls") result.calls = { events, full };
  if (payload.chart && prog && !result.error) {
    T.$passed = result.checks.filter((c) => c.ok).length;
    try { prog.reset(); T.$fresh(); result.chart = new Function(...names, `return (${payload.chart}\n)`)(...vals); } catch (e) {
      result.chart = { error: e instanceof CheckFailed ? e.message : e instanceof L.Throwable || e instanceof R.Stop || e instanceof RangeError ? problem(e, prog) : e instanceof J.CompileError ? missing(e, "") : String(e.message || e) };
    }
  }
  return result;
}

const problem = (e, prog) => {
  if (e instanceof R.Stop) return e.kind === "output" ? "it printed too much output. Is there a loop that never ends?" : `it was still running after ${CHECK_STEPS / 1e6} million steps (line ${e.line}). Is there a loop that never ends?`;
  const x = R.wrap(e, prog.mod.line());
  if (x instanceof L.StackOverflowError) return "StackOverflowError. A method kept calling itself forever. Does every path reach a base case?";
  return `${simpleName(x)}${x.getMessage$0() === null ? "" : ": " + x.getMessage$0()}${x.line ? ` (line ${x.line})` : ""}`;
};
const missing = (e, expr) => {
  const m = /^cannot find symbol: (method|variable|class) (.*)$/.exec(e.message);
  const what = m ? { method: "a method", variable: "a variable", class: "a class" }[m[1]] : "";
  if (m) return `I couldn't find ${what} \`${m[2].replace(/\. (.*)$/, "")}\`. Check that you wrote it, and that the name${m[1] === "method" ? " and the parameters match" : " matches"} exactly.`;
  return `${expr ? `\`${clip(expr, 90)}\` doesn't fit your code` : "The check doesn't fit your code"}: ${e.message}.`;
};

/* ------------------------------ what checks can use ------------------------------ */
function tools(prog, src, stdout, clear, printed, log, scope) {
  const { mod, comp } = prog;
  let story = [];
  const fail = (m) => { throw new CheckFailed(m); };
  const exec = (text, asExpr, local) => {
    clear(); mod.budget(CHECK_STEPS);
    const entry = log ? { text, asExpr, local } : null;
    if (log) log.push(entry);
    try {
      const r = prog.snippet(text, asExpr, local);
      if (entry) { entry.v = asExpr && r.type !== "void" ? logText(r.v) : null; entry.out = printed(); }
      return r;
    } catch (e) {
      if (entry) { if (e instanceof L.Throwable || e instanceof RangeError) { entry.err = simpleName(R.wrap(e, 0)); entry.out = printed(); } else log.pop(); }
      if (e instanceof RangeError) R.wrap(e, 0);
      throw e;
    }
  };
  // "int[] a = {2, 1}; sort(a); a" is a story and, at its end, the expression to look at
  const split = (text) => { const i = text.lastIndexOf(";"); return i < 0 ? ["", text.trim()] : [text.slice(0, i + 1).trim(), text.slice(i + 1).trim()]; };
  const after = (setup) => { const s = [...story, ...(setup ? [`\`${clip(setup, 200)}\``] : [])].filter(Boolean); return s.length ? `After ${s.join(" and ")}, ` : ""; };
  const attempt = (text) => {
    try { return exec(text, true, true); } catch (e) {
      const [setup, expr] = split(text), what = expr || setup;
      if (e instanceof J.CompileError) fail(missing(e, what));
      if (e instanceof L.Throwable || e instanceof R.Stop || e instanceof RangeError) { const [s] = expr ? [setup] : [""]; fail(`${after(s)}\`${clip(what)}\` stopped with an error: ${problem(e, prog)}`); }
      throw e;
    }
  };
  const isCall = (x) => /^[\w.]+\s*\(.*\)$/s.test(x) && !x.startsWith("new ");
  const sentence = (text, want, got) => {
    const [setup, expr] = split(text);
    const verb = isCall(expr) ? ["return", "returned"] : ["be", "was"];
    return `${after(setup)}\`${clip(expr, 200)}\` should ${verb[0]} \`${clip(fmtWant(want, got))}\`, but it ${verb[1]} \`${clip(fmt(got))}\`.`;
  };

  const T = {
    $fresh() { story = []; if (log) log.push({ reset: true }); },
    // Runs Java statements first; their variables can be used until the next given().
    given(code, words) { prog.reset(); T.$fresh(); T.also(code, words); },
    also(code, words) {
      story.push(words !== undefined ? words : `\`${clip(code, 200)}\``);
      try { exec(code, false); } catch (e) {
        if (e instanceof J.CompileError) fail(missing(e, code));
        if (e instanceof L.Throwable || e instanceof R.Stop || e instanceof RangeError) fail(`\`${clip(code, 200)}\` stopped with an error: ${problem(e, prog)}`);
        throw e;
      }
    },
    check(text, want, msg) { const r = attempt(text); if (r.type === "void") fail(`\`${split(text)[1]}\` should return a value, but the method is void.`); if (!same(r.v, want)) fail(msg || sentence(text, want, r.v)); return toJs(r.v); },
    call(text) { return toJs(attempt(text).v); },
    raw(text) { return attempt(text).v; },
    expect(ok, msg) { if (!ok) fail(msg); },
    fail,
    throws(text, type, words) {
      const [setup, expr] = split(text), what = `${after(expr ? setup : "")}\`${clip(expr || setup)}\``;
      try { exec(text, true, true); } catch (e) {
        if (e instanceof J.CompileError) fail(missing(e, expr || setup));
        if (e instanceof R.Stop) fail(`${what} stopped with an error: ${problem(e, prog)}`);
        const x = R.wrap(e, mod.line());
        if (!type || R.isA(x, L[type])) return x.getMessage$0();
        fail(`${what} should throw a ${type}${words ? ` ${words}` : ""}, but it threw ${problem(x, prog)}`);
      }
      return fail(`${what} should throw ${type ? `a ${type}` : "an exception"}${words ? ` ${words}` : ""}, but it finished without one.`);
    },
    printedBy(text) { attempt(text); return printed(); },
    lines(text) { const s = text === undefined ? stdout : T.printedBy(text); return s.trim() ? s.replace(/\n+$/, "").split("\n").map((l) => l.trimEnd()) : []; },
    get(obj, path) { let v = obj; for (const k of path.split(".")) { if (v === null) return null; const a = attrs(v); if (!(k in a)) fail(`I couldn't find a field \`${k}\` in your class \`${R.nameOf(v)}\`.`); v = a[k]; } return toJs(v); },
    show: (v) => fmt(v),

    // the variables main() had when it ended
    mainVars: () => { const f = scope(); return f ? { ...f.vars } : {}; },
    checkVals(got, want, what) { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what} should be ${T.arrows(want)}, but it's ${T.arrows(got)}.`); },

    // runs a sort on several arrays; how(text) says how to call it on the array a
    checkSort(name, cases, how = (n) => `${n}(a);`) {
      for (const c of cases || [[29, 10, 14, 37, 13, 5, 41, 22], [], [7], [3, 3, 1, 2, 1], T.range(12).reverse(), [1, 2, 3], [2, 1]]) T.check(`int[] a = ${T.ints(c)}; ${how(name)} a`, [...c].sort((x, y) => x - y));
    },

    /* building data */
    range: (a, b) => { const [x, y] = b === undefined ? [0, a] : [a, b]; return Array.from({ length: Math.max(0, y - x) }, (_, i) => x + i); },
    ints: (a) => `new int[]{${a.join(", ")}}`,
    shuffled(n, seed = n) { const a = T.range(n); let s = (seed * 2654435761 + 12345) >>> 0; for (let i = n - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = Math.floor((s / 4294967296) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    // statements that build a linked list with the student's Node class
    listCode(name, values, o = {}) {
      const q = (v) => (typeof v === "string" ? (o.char ? `'${v}'` : JSON.stringify(v)) : v), N = o.node || "Node", s = [];
      values.forEach((v, i) => { s.push(`${N} ${name}${i} = new ${N}(${q(v)});`); if (i) { s.push(`${name}${i - 1}.next = ${name}${i};`); if (o.prev) s.push(`${name}${i}.prev = ${name}${i - 1};`); } });
      s.push(`${N} ${name} = ${values.length ? name + "0" : "null"};`);
      if (o.tail) s.push(`${N} ${o.tail} = ${values.length ? name + (values.length - 1) : "null"};`);
      return s.join(" ");
    },
    givenList(name, values, o = {}) { const words = values.length ? `building the list ${T.arrows(values)}` : "starting with an empty list"; if (o.also) T.also(T.listCode(name, values, o), words); else T.given(T.listCode(name, values, o), words); },
    arrows: (a) => (a.length ? a.map((v) => (typeof v === "string" ? JSON.stringify(v) : String(v))).join(" → ") : "(empty)"),
    // follow links from a node (an expression or an object)
    nodesOf(x, link = "next") { let n = typeof x === "string" ? T.raw(x) : x; const out = [], seen = new Set(); while (n !== null) { if (seen.has(n)) fail(`${after("")}your list loops back on itself (a cycle), so walking it never ends. Check your links.`); seen.add(n); out.push(n); const a = attrs(n); if (!(link in a)) fail(`I couldn't find a field \`${link}\` in your class \`${R.nameOf(n)}\`.`); n = a[link]; } return out; },
    valuesOf(x, link = "next") { return T.nodesOf(x, link).map((n) => { const a = attrs(n); return toJs(a[DATA.find((k) => k in a)]); }); },
    checkList(x, want, link) { const got = T.valuesOf(x, link); if (JSON.stringify(got) !== JSON.stringify(want)) { const [setup, e] = split(x); fail(`${after(setup)}the list from \`${e}\`${link === "prev" ? " backward along the prev links" : ""} should be ${T.arrows(want)}, but it's ${T.arrows(got)}.`); } },
    // trees: [value, left, right], or just value for a leaf, or null
    treeCode(name, spec, N = "Node") { const s = []; let k = 0; const mk = (t) => { if (t === null || t === undefined) return null; const [v, l, r] = Array.isArray(t) ? t : [t], me = `${name}${k++}`; s.push(`${N} ${me} = new ${N}(${typeof v === "string" ? JSON.stringify(v) : v});`); const a = mk(l), b = mk(r); if (a) s.push(`${me}.left = ${a};`); if (b) s.push(`${me}.right = ${b};`); return me; }; const top = mk(spec); s.push(`${N} ${name} = ${top || "null"};`); return s.join(" "); },
    givenTree(name, spec, o = {}) { const w = spec === null ? "starting with an empty tree" : `building the tree \`${T.treeText(spec)}\``; if (o.also) T.also(T.treeCode(name, spec), w); else T.given(T.treeCode(name, spec), w); },
    bst(values) { let t = null; const add = (n, v) => (n === null ? [v, null, null] : v < n[0] ? [n[0], add(n[1], v), n[2]] : v > n[0] ? [n[0], n[1], add(n[2], v)] : n); values.forEach((v) => { t = add(t, v); }); return t; },
    treeText(t) { if (t === null || t === undefined) return "-"; if (!Array.isArray(t)) return String(t); const [v, l, r] = t; return (l === null || l === undefined) && (r === null || r === undefined) ? String(v) : `${v}(${T.treeText(l)} ${T.treeText(r)})`; },
    treeOf(x) { const n = typeof x === "string" ? T.raw(x) : x; const seen = new Set(); const f = (m) => { if (m === null) return null; if (seen.has(m)) fail(`${after("")}a node appears twice in your tree, so the links go in a circle or meet. Check your links.`); seen.add(m); const a = attrs(m); if (!("left" in a && "right" in a)) fail(`I expected \`left\` and \`right\` in your class \`${R.nameOf(m)}\`.`); return [toJs(a[DATA.find((k) => k in a)]), f(a.left), f(a.right)]; }; return f(n); },
    heapItems(x) { const h = T.raw(x), l = toJs(attrs(h).items), n = attrs(h).size; if (n < 0 || n > l.length) fail(`${after("")}\`${x}.size\` is ${n}, but the array \`items\` has ${l.length} places.`); return l.slice(0, n); },
    checkHeap(x, want) { const got = T.heapItems(x); if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${after("")}the items in \`${x}\` should be ${clip(`{${want.join(", ")}}`)}, but they're {${clip(got.join(", "))}}.`); },
    makeHeap(name, v, room = 4) { return `MinHeap ${name} = new MinHeap(); ${name}.items = new int[]{${[...v, ...Array(room).fill(0)].join(", ")}}; ${name}.size = ${v.length};`; },
    isMinHeap: (a) => a.every((x, i) => !i || a[(i - 1) >> 1] <= x), isMaxHeap: (a) => a.every((x, i) => !i || a[(i - 1) >> 1] >= x),
    rbText(x) { const f = (n) => { if (n === null) return "-"; const a = attrs(n), v = `${a.value}${a.red ? "r" : ""}`; return a.left || a.right ? `${v}(${f(a.left)} ${f(a.right)})` : v; }; T.treeOf(x); return f(T.raw(x)); },
    checkRb(x, want) { const got = T.rbText(x); if (got !== want) { const [setup, e] = split(x); fail(`${after(setup)}the tree at \`${e}\` should be \`${want}\`, but it's \`${got}\`. (A node is written as value(left right), with r for red.)`); } },
    text23(x) { const f = (n, d) => { if (n === null) return "null"; if (d > 40) fail("Your tree's links seem to go in a circle."); const a = attrs(n), k = fmt(a.keys), c = a.children === null ? [] : listItems(a.children); return c.length ? `${k}(${c.map((q) => f(q, d + 1)).join(" ")})` : k; }; return f(T.raw(x), 0); },
    check23(x, want) { const got = T.text23(x); if (got !== want) { const [setup, e] = split(x); fail(`${after(setup)}the tree at \`${e}\` should be \`${want}\`, but it's \`${got}\`. (A node's children are in parentheses after its keys.)`); } },
    inorderOf(x) { const f = (t) => (t ? [...f(t[1]), t[0], ...f(t[2])] : []); return f(typeof x === "string" ? T.treeOf(x) : x); },
    checkTree(x, spec) { const got = T.treeText(T.treeOf(x)), want = T.treeText(spec); if (got !== want) { const [setup, e] = split(x); fail(`${after(setup)}the tree at \`${e}\` should be \`${want}\`, but it's \`${got}\`. (A node is written as value(left right), and - means no child.)`); } },

    // a chart line that depends on the student's step n: left out until that step passes
    $passed: 0,
    when(n, f) { return T.$passed >= n ? f() : { step: n }; },

    /* measuring: comparisons that involve array elements or the data in nodes */
    compares(text) { mod.setCmp(0); if (typeof text === "function") text(); else attempt(text); return mod.cmp(); },
    steps(text) { mod.budget(CHECK_STEPS); if (typeof text === "function") text(); else attempt(text); return mod.steps(); },
    fn(name) {
      const [c, n] = name.includes(".") ? name.split(".") : [comp.home.name, name];
      const list = comp.classes.get(c) && comp.classes.get(c).methods.get(n);
      if (!list) return fail(`I couldn't find a method \`${name}\`. Check that you wrote it and spelled it exactly like that.`);
      return (...args) => {
        const m = list.find((q) => q.params.length === args.length) || list[0];
        const k = mod.ev(m.c.js), a = args.slice(0, m.params.length).map((x, i) => fromJs(x, m.params[i]));
        clear(); mod.budget(CHECK_STEPS);
        const v = k[m.js](...a);
        T.$args = a;
        return m.ret.k === "void" ? toJs(a[0]) : toJs(m.ret.k === "prim" ? boxT(v, m.ret.n) : v);
      };
    },

    /* the student's source */
    source: () => src,
    has(name) { return !!find(name); },
    need(name, why) { if (!find(name)) { const cls0 = /^[A-Z]/.test(name) && !name.includes("."); fail(`I couldn't find ${cls0 ? "a class" : "a method"} named \`${name}\`. ${why || "Check the spelling, and that it isn't inside another method."}`); } },
    uses(name, where) { return calls(name, where).length > 0; },
    forbid(...names) {
      const o = names.length && typeof names[names.length - 1] === "object" ? names.pop() : {};
      for (const n of names) if (calls(n, o.where).length) fail(`For this exercise, don't use \`${n.replace(/^\./, "")}${/[a-z]\w*$/.test(n.split(".").pop()) ? "()" : ""}\`. The goal is to write that logic yourself, step by step.`);
    },
    hasLoop(where) { return any(where, (n) => ["for", "while", "do", "each"].includes(n.k)); },
    hasWhile(where) { return any(where, (n) => ["while", "do"].includes(n.k)); },
    isRecursive(name) { const short0 = name.split(".").pop(); return calls(short0, name).length > 0; },
    count(where, f) { let c = 0; any(where, (n) => { if (f(n)) c++; return false; }); return c; },
  };
  const walk = (x, f) => { if (!x || typeof x !== "object") return false; if (Array.isArray(x)) return x.some((y) => walk(y, f)); if (x.k && f(x)) return true; return Object.entries(x).some(([k, v]) => k !== "outer" && v && typeof v === "object" && walk(v, f)); };
  const find = (name) => {
    const [a, b] = name.split(".");
    if (b) { const c = comp.classes.get(a); return c && c.methods.get(b) && c.methods.get(b).map((m) => m.d); }
    if (comp.classes.has(a)) return [comp.classes.get(a).d];
    for (const c of [comp.home, ...comp.decls]) if (c && c.methods.get(a)) return c.methods.get(a).map((m) => m.d);
    return null;
  };
  const bodies = (where) => (where ? find(where) || [] : comp.decls.map((c) => c.d.members));
  const any = (where, f) => walk(bodies(where), f);
  // "name" any call; ".name" a call on something; "Arrays.sort" that one; "Collections" any use of the class
  const calls = (name, where) => {
    const out = [];
    any(where, (n) => {
      let hit;
      if (name.startsWith(".")) hit = n.k === "call" && n.on && n.n === name.slice(1);
      else if (name.includes(".")) { const [a, b] = name.split("."); hit = n.k === "call" && n.n === b && n.on && n.on.k === "name" && n.on.n === a; } else if (/^[A-Z]/.test(name)) hit = (n.k === "name" && n.n === name) || (n.k === "new" && n.ty.n === name) || (n.k === "decl" && n.vars.some((v) => v.ty.n === name));
      else hit = n.k === "call" && n.n === name;
      if (hit) out.push(n);
      return false;
    });
    return out;
  };
  return T;
}
// how tools/verify.js compares a value with the one real Java gives
const logText = (v) => { if (isArr(v)) return "{" + items(v).map(logText).join(",") + "}"; if (isNodeObj(v) && v.toString$0 === L.Object.prototype.toString$0) return "<" + R.nameOf(v) + ">"; if (isColl(v)) return "[" + [...v.items()].map(logText).join(", ") + "]"; return R.str(v); };

const api = { run, snapshot };
if (node) module.exports = api; else root.Harness = api;
})(typeof self !== "undefined" ? self : this);

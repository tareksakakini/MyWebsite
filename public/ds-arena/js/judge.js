/* Runs a student's Solution class on examples and on the full test set.

   The browser (js/worker.js) and the author's build script both use this file, so a verdict here is
   the verdict students get. It needs js/java.js and js/javalib.js, the Java engine.

   Judge.run(problem, code, cases)      runs a few cases; cases = [args, ...]
   Judge.submit(problem, code, onTest)  runs every test, then measures how the steps grow

   "Steps" are how work is counted: one step per pass of a loop and per method call, plus what the
   library does inside its own methods (sorting n items costs n log n steps, copying an array of n
   costs n). The same code always takes the same number of steps, on any computer. */
(function (root) {
"use strict";
const node = typeof module !== "undefined" && module.exports;
const J = node ? require("./java.js") : root.JavaLang;
const { R, L } = J;

const FILE = "Solution.java", LIMIT = 3e7, MAX_OUT = 20000;
const VERDICT = { ok: "Accepted", wrong: "Wrong Answer", slow: "Time Limit Exceeded", error: "Runtime Error", compile: "Compile Error", rule: "Rule Not Met", output: "Output Limit Exceeded" };

/* ------------------------------ what the library costs ------------------------------ */
let extra = 0, limit = Infinity, stepsNow = () => 0;
const charge = (n) => { extra += n; if (extra + stepsNow() > limit) throw new R.Stop("steps", "", 0); };
const cost = (o, name, f) => { const old = o && o[name]; if (typeof old !== "function") return; o[name] = function (...a) { charge(f.call(this, ...a) | 0); return old.apply(this, a); }; };
const len = (x) => (x === null || x === undefined ? 0 : x.length !== undefined ? x.length : x.a ? x.a.length : x.size$0 ? x.size$0() : 0);
const nlogn = (n) => n * Math.ceil(Math.log2(n + 1));
const logn = (n) => Math.ceil(Math.log2(n + 1));
{
  const newArr = R.newArr, clone = R.clone;
  R.newArr = (t, dims, line) => { charge(dims.reduce((p, d) => p * Math.max(0, d), 1)); return newArr(t, dims, line); };
  R.clone = (a) => { charge(a.length); return clone(a); };
  const A = L.Arrays;
  for (const m of ["toString$1", "deepToString$1", "hashCode$1", "asList$1"]) cost(A, m, len);
  for (const m of ["sort$1", "sort$2"]) cost(A, m, (a) => nlogn(len(a)));
  cost(A, "sort$3", (a, i, j) => nlogn(Math.max(0, j - i)));
  cost(A, "fill$2", len); cost(A, "fill$4", (a, i, j) => j - i);
  cost(A, "copyOf$2", (a, n) => n); cost(A, "copyOfRange$3", (a, i, j) => j - i);
  cost(A, "equals$2", len); cost(A, "binarySearch$2", (a) => logn(len(a)));
  cost(L.System, "arraycopy$5", (a, i, b, j, n) => n);
  const C = L.Collections;
  for (const m of ["reverse$1", "max$1", "min$1", "shuffle$1", "frequency$2"]) cost(C, m, len);
  // lists: an ArrayList shifts what comes after, a LinkedList walks to the place
  const AL = L.ArrayList, LB = Object.getPrototypeOf(AL.prototype), Coll = Object.getPrototypeOf(LB), LL = L.LinkedList;
  const size = function () { return this.size$0(); }, shift = function (i) { const n = this.size$0(); return this instanceof LL ? Math.min(i, n - i) : n - i; };
  cost(Coll, "contains$1", size); cost(Coll, "addAll$1", (c) => c.size$0()); cost(Coll, "removeAll$1", size); cost(Coll, "retainAll$1", size); cost(Coll, "removeIf$1", size);
  cost(LB, "indexOf$1", size); cost(LB, "lastIndexOf$1", size); cost(LB, "remove$1", shift); cost(LB, "add$2", shift); cost(LB, "equals$1", size); cost(LB, "subList$2", (i, j) => j - i);
  cost(LB, "sort$1", function () { return nlogn(this.size$0()); });
  cost(LB, "get$1", function (i) { return this instanceof LL ? Math.min(i, this.size$0() - i) : 0; });
  for (const m of ["addFirst$1", "removeFirst$0"]) cost(LB, m, function () { return this instanceof AL ? this.size$0() : 0; });
  const PQ = L.PriorityQueue.prototype;
  for (const m of ["add$1", "poll$0"]) cost(PQ, m, function () { return logn(this.a.length); });
  cost(PQ, "remove$1", size);
  cost(L.TreeMap.prototype, "at", function () { return logn(this.a.length); });
  const S = L.String;
  for (const m of Object.keys(S)) if (/^(substring|indexOf|lastIndexOf|contains|equalsIgnore|compareToIgnore|toLower|toUpper|trim|strip|concat|replace|split|toCharArray|matches)/.test(m)) cost(S, m, len);
  cost(L.StringBuilder.prototype, "reverse$0", function () { return this.s.length; });
  cost(L.StringBuilder.prototype, "insert$2", function () { return this.s.length; });
  for (const m of ["delete$2", "substring$1", "substring$2", "indexOf$1"]) cost(L.StringBuilder.prototype, m, function () { return this.s.length; });
  cost(L.StringBuilder.prototype, "deleteCharAt$1", function () { return this.s.length; });
}

/* ------------------------------ fast queues ------------------------------ */
// The library keeps a queue in one JavaScript array, where adding or removing at the front moves
// everything. These two keep the front in its own array, so both ends really are O(1), as in Java.
for (const C of [L.LinkedList, L.ArrayDeque]) {
  const P = C.prototype, noNull = C === L.ArrayDeque, none = () => R.fail("NoSuchElementException", null);
  const check = (v) => { if (noNull && v === null) R.fail("NullPointerException", "An ArrayDeque can't hold null"); };
  const def = (name, value) => Object.defineProperty(P, name, { value, writable: true, configurable: true });
  // the items are: front from its end to its start, then back from place h on
  Object.defineProperty(P, "a", {
    configurable: true,
    get() { if (this.front.length || this.h) { this.back = this.front.reverse().concat(this.h ? this.back.slice(this.h) : this.back); this.front = []; this.h = 0; } return this.back; },
    set(v) { this.back = v; this.front = []; this.h = 0; },
  });
  def("size$0", function () { return this.front.length + this.back.length - this.h; });
  def("add$1", function (v) { check(v); this.back.push(v); this.mod++; return true; });
  def("addLast$1", function (v) { check(v); this.back.push(v); this.mod++; });
  def("addFirst$1", function (v) { check(v); this.front.push(v); this.mod++; });
  def("removeFirst$0", function () {
    if (!this.size$0()) none();
    this.mod++;
    if (this.front.length) return this.front.pop();
    const v = this.back[this.h]; this.back[this.h++] = undefined;
    if (this.h > 1000 && this.h * 2 > this.back.length) { this.back = this.back.slice(this.h); this.h = 0; }
    return v;
  });
  def("removeLast$0", function () { if (!this.size$0()) none(); this.mod++; return this.back.length > this.h ? this.back.pop() : this.a.pop(); });
  def("peek$0", function () { return this.front.length ? this.front[this.front.length - 1] : this.back.length > this.h ? this.back[this.h] : null; });
  def("peekLast$0", function () { return this.back.length > this.h ? this.back[this.back.length - 1] : this.front.length ? this.front[0] : null; });
  def("poll$0", function () { return this.size$0() ? this.removeFirst$0() : null; });
  def("pollLast$0", function () { return this.size$0() ? this.removeLast$0() : null; });
  def("element$0", function () { return this.size$0() ? this.peek$0() : none(); });
  def("getLast$0", function () { return this.size$0() ? this.peekLast$0() : none(); });
}

/* ------------------------------ values: JavaScript <-> Java <-> text ------------------------------ */
/* Types are written as in Java, plus four of our own:
     list     a linked list, given as its head Node                 [3,1,2]
     tree     a binary tree, given as its root Node, level by level  [5,3,8,null,4]
     calls    what a class problem does with the student's class     Tray(3), push(5), pop()
     results  what those calls returned; "-" for a void method       [-,-,5] */
const elem = (t) => {
  if (t.endsWith("[]")) return t.slice(0, -2);
  if (t === "list") return "int";
  if (t === "tree") return "int?";
  if (t === "results") return "raw";
  const m = /^ArrayList<(.*)>$/.exec(t);
  return m ? { Integer: "int", Character: "char", Boolean: "boolean" }[m[1]] || m[1] : null;
};
const javaType = (t) => t.replace(/^(list|tree)\b/, "Node");
const resultType = (p) => (p.design ? "results" : p.returns === "void" ? p.params[0].type : p.returns);
const MOST_NODES = 1000000;
// N makes a bare Node of the student's program
function toJava(v, t, N) {
  if (t === "list") { let head = null; for (let i = v.length - 1; i >= 0; i--) { const x = N(); x._data = v[i]; x._next = head; head = x; } return head; }
  if (t === "tree") {
    if (!v.length) return null;
    const make = (x) => { const q = N(); q._value = x; return q; }, root = make(v[0]), line = [root];
    for (let i = 1, at = 0; i < v.length; at++) {
      if (v[i] !== null) line.push(line[at]._left = make(v[i]));
      i++;
      if (i < v.length && v[i] !== null) line.push(line[at]._right = make(v[i]));
      i++;
    }
    return root;
  }
  const e = elem(t);
  if (e !== null) return v === null ? null : R.arrOf(e, Array.from(v, (x) => toJava(x, e, N)));
  if (t === "long") return BigInt(v);
  if (t === "char") return v.charCodeAt(0);
  return v;
}
// back to plain values; a long becomes a BigInt, an array becomes a JavaScript array
function fromJava(v, t) {
  if (t === "list") { const out = []; for (let x = v; x !== null; x = x._next) { if (out.length > MOST_NODES) throw new Endless("list"); out.push(x._data); } return out; }
  if (t === "tree") {
    const out = [], line = [v];
    for (let i = 0; i < line.length; i++) { const x = line[i]; if (x === null) { out.push(null); continue; } if (line.length > MOST_NODES) throw new Endless("tree"); out.push(x._value); line.push(x._left, x._right); }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
  }
  const e = elem(t);
  if (v === null || v === undefined) return null;
  if (e !== null) return Array.from(v.a || v, (x) => fromJava(x, e));
  if (t === "char") return typeof v === "number" ? String.fromCharCode(v) : v && v.v !== undefined ? String.fromCharCode(v.v) : v;
  return v;
}
class Endless extends Error { constructor(what) { super(what === "list" ? "The list you returned never ends: one of its nodes links back to an earlier one." : "The tree you returned never ends: one of its nodes links back to a node above it."); } }
// written the way the statement writes them: [1,2,3], "text", 'c', true
function show(v, t, max = Infinity) {
  if (t === "calls") {
    const one = ([name, ...a]) => `${name}(${a.map((x) => (typeof x === "string" ? JSON.stringify(x) : Array.isArray(x) ? show(x, typeof x[0] === "string" ? "String[]" : "int[]") : String(x))).join(", ")})`;
    let out = "", i = 0;
    for (; i < v.length && out.length <= max; i++) out += (i ? ", " : "") + one(v[i]);
    return out.length <= max ? out : `${out.slice(0, max).replace(/,[^,]*$/, "")}, … (${v.length.toLocaleString("en-US")} calls)`;
  }
  let out = "", full = false;
  const put = (s) => { if (out.length > max) full = true; else out += s; };
  const go = (x, q) => {
    const e = elem(q);
    if (x === null || x === undefined) put(q === "list" || q === "tree" ? "[]" : "null");
    else if (e !== null) { put("["); for (let i = 0; i < x.length && !full; i++) { if (i) put(","); go(x[i], e); } put("]"); }
    else if (t === "void") put("");
    else if (q === "String") put(JSON.stringify(x));
    else if (q === "char") put(`'${x}'`);
    else if (q === "double") put(R.dbl(Number(x)));
    else put(String(x));
  };
  go(v, t);
  if (!full && out.length <= max) return out;
  const n = Array.isArray(v) || ArrayBuffer.isView(v) ? v.length : 0;
  return `${out.slice(0, max).replace(/,[^,]*$/, "")}, …${n ? ` (${n.toLocaleString("en-US")} values)` : ""}`;
}
// for a report: the whole value if it is short, else just its start
const brief = (v, t) => { const s = show(v, t, 300); return s.includes("…") ? show(v, t, 90) : s; };
class BadInput extends Error {}
// reads what a student types into a case: 12, -5, true, "text", [1,2,3], [[0,1],[2,3]]
function read(text, t) {
  const s = text.trim(), bad = (m) => { throw new BadInput(m); };
  if (!s) bad("Type a value.");
  if (t === "calls") return readCalls(s, bad);
  if (t === "raw") return s;
  if (t === "int?") return s === "null" ? null : read(s, "int");
  if (t === "tree") {
    const v = read(s, "int?[]");
    while (v.length && v[v.length - 1] === null) v.pop();
    if (v[0] === null) bad("The first value is the root, so it can't be null.");
    let places = 1;
    for (const x of v) { if (!places) bad("There are more values than places in the tree. Each node has two places below it, and null leaves one empty."); places += x === null ? -1 : 1; }
    return v;
  }
  if (t === "int" || t === "long") {
    if (!/^-?\d+$/.test(s)) bad(`Expected a whole number, like ${t === "int" ? "12" : "5000000000"}.`);
    const v = BigInt(s), top = t === "int" ? 2147483647n : 9223372036854775807n;
    if (v > top || v < -top - 1n) bad(`That number doesn't fit in ${t === "int" ? "an int" : "a long"}.`);
    return t === "int" ? Number(v) : v;
  }
  if (t === "double") { if (!/^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(s)) bad("Expected a number, like 2.5."); return Number(s); }
  if (t === "boolean") { if (s !== "true" && s !== "false") bad("Expected true or false."); return s === "true"; }
  if (t === "char") { const m = /^'(.)'$/.exec(s) || /^(.)$/.exec(s); if (!m) bad("Expected one character, like 'a'."); return m[1]; }
  if (t === "String") { try { const v = JSON.parse(s); if (typeof v === "string") return v; } catch (e) { /* fall through */ } return bad('Expected text in double quotes, like "abc".'); }
  const e = elem(t);
  if (e !== null) {
    if (s[0] !== "[" || s[s.length - 1] !== "]") bad(`Expected a list in square brackets, like ${sample(t)}.`);
    const inner = s.slice(1, -1), parts = [];
    let depth = 0, quoted = false, from = 0;
    for (let i = 0; i < inner.length; i++) {
      const c = inner[i];
      if (quoted) { if (c === "\\") i++; else if (c === '"') quoted = false; } else if (c === '"') quoted = true;
      else if (c === "[") depth++;
      else if (c === "]") { if (--depth < 0) bad("There is a ] without a matching [."); } else if (c === "," && !depth) { parts.push(inner.slice(from, i)); from = i + 1; }
    }
    if (depth || quoted) bad(quoted ? "A piece of text is missing its closing quote." : "There is a [ without a matching ].");
    if (inner.trim()) parts.push(inner.slice(from));
    return parts.map((p) => { if (!p.trim()) bad(`There is an empty spot between two commas. Expected something like ${sample(t)}.`); return read(p, e); });
  }
  return bad(`Can't read a ${t} here.`);
}
// push(5), pop(), name("Ada", 3)
function readCalls(s, bad) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const m = /^[\s,;]*(\w+)\s*\(/.exec(s.slice(i, i + 200));
    if (!m) { if (/^[\s,;]*$/.test(s.slice(i))) break; bad(`I can't read the call that starts at "${s.slice(i, i + 20).trim()}". Write calls like  push(5), pop()`); }
    i += m[0].length;
    let j = i, quoted = false, depth = 0;
    for (; j < s.length; j++) { const c = s[j]; if (quoted) { if (c === "\\") j++; else if (c === '"') quoted = false; } else if (c === '"') quoted = true; else if (c === "[") depth++; else if (c === "]") depth--; else if (c === ")") break; }
    if (j >= s.length) bad(`The call ${m[1]}( has no closing bracket.`);
    let args; try { args = JSON.parse("[" + s.slice(i, j) + "]"); } catch (e) { bad(`I can't read the values in ${m[1]}(${s.slice(i, j)}).`); }
    out.push([m[1], ...args]);
    i = j + 1;
  }
  return out;
}
const fits = (x, t) => (t === "int" ? Number.isInteger(x) && Math.abs(x) <= 2147483647 : t === "String" ? typeof x === "string" : t === "boolean" ? typeof x === "boolean" : t === "int[]" ? Array.isArray(x) && x.every((y) => fits(y, "int")) : false);
// a class problem's calls have to fit the class; then the problem's own check follows
function valid(p, args) {
  if (p.design) {
    const d = p.design, calls = args[0], list = [{ name: d.name, params: d.params }, ...d.methods];
    if (!calls.length || calls[0][0] !== d.name) return `Start by creating the object: ${d.name}(${d.params.map((q) => sample(q.type)).join(", ")}).`;
    for (let i = 0; i < calls.length; i++) {
      const [name, ...a] = calls[i], m = list.find((x) => x.name === name);
      if (!m) return `There is no method ${name}.`;
      if (i && name === d.name) return "Create the object only once, at the start.";
      if (a.length !== m.params.length || !a.every((x, k) => fits(x, m.params[k].type))) return `${name} should be called like ${name}(${m.params.map((q) => sample(q.type)).join(", ")}).`;
    }
  }
  return p.valid(...args);
}
const sample = (t) => ({ calls: "push(5), pop()", tree: "[5, 3, 8, null, 4]", int: "3", long: "3", double: "2.5", boolean: "true", char: "'a'", String: '"abc"' })[t] || `[${sample(elem(t))}, ${sample(elem(t))}]`;
// compares a result with the expected one, both as plain values
function same(a, b, t) {
  if (t === "calls") return show(a, t) === show(b, t);
  const e = elem(t);
  if (a === null || b === null) return a === b;
  if (e !== null) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!same(a[i], b[i], e)) return false; return true; }
  if (t === "double") return Math.abs(Number(a) - Number(b)) <= 1e-6 * Math.max(1, Math.abs(Number(b)));
  if (t === "long") return BigInt(a) === BigInt(b);
  return a === b;
}
// a short fingerprint for long answers, so the site doesn't have to store them in full
function hash(text) { let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b + c, 0x85ebca6b) ^ (b >>> 13); } return (a >>> 0).toString(36) + "." + (b >>> 0).toString(36); }
const LONG_ANSWER = 400;
// what the site stores for an expected answer, and how to compare with it
const pack = (v, t) => { const s = show(v, t); return s.length <= LONG_ANSWER ? { text: s } : { hash: hash(s), text: show(v, t, 60) }; };
const matches = (v, want, t) => (want.hash ? hash(show(v, t)) === want.hash : same(v, read(want.text, t), t));

/* ------------------------------ the same random numbers every time ------------------------------ */
function random(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const next = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const ints = (n, lo, hi) => Array.from({ length: n }, () => int(lo, hi)), pick = (a) => a[int(0, a.length - 1)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return {
    next, int, ints, pick, shuffle,
    sorted: (n, lo, hi) => ints(n, lo, hi).sort((a, b) => a - b),
    // n different numbers
    distinct: (n, lo, hi) => { const seen = new Set(); while (seen.size < n) seen.add(int(lo, hi)); return [...seen]; },
    text: (n, letters) => Array.from({ length: n }, () => pick(letters)).join(""),
    // a binary tree of any shape, level by level: each new node takes a random free place
    tree(values) { const root = { v: values[0] }, free = [[root, "l"], [root, "r"]]; for (let i = 1; i < values.length; i++) { const k = int(0, free.length - 1), [at, side] = free[k], x = at[side] = { v: values[i] }; free[k] = free[free.length - 1]; free.pop(); free.push([x, "l"], [x, "r"]); } return values.length ? level(root) : []; },
  };
}
// trees as { v, l, r }, for writing tests and slow answers
function nodes(values) {
  if (!values.length) return null;
  const root = { v: values[0], l: null, r: null }, line = [root];
  for (let i = 1, at = 0; i < values.length; at++) for (const side of ["l", "r"]) { if (i < values.length && values[i] !== null) line.push(line[at][side] = { v: values[i], l: null, r: null }); i++; }
  return root;
}
function level(root) {
  const out = [], line = [root];
  for (let i = 0; i < line.length; i++) { const x = line[i]; out.push(x ? x.v : null); if (x) line.push(x.l || null, x.r || null); }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
// the search tree you get by adding the values in this order
function bst(values) {
  let root = null;
  for (const v of values) { const x = { v, l: null, r: null }; if (!root) { root = x; continue; } for (let at = root; ;) { const side = v < at.v ? "l" : "r"; if (v === at.v) break; if (!at[side]) { at[side] = x; break; } at = at[side]; } }
  return level(root);
}
// sorted values as a balanced search tree
const balanced = (a) => { const go = (lo, hi) => { if (lo > hi) return null; const m = (lo + hi) >> 1; return { v: a[m], l: go(lo, m - 1), r: go(m + 1, hi) }; }; return level(go(0, a.length - 1)); };
// a test is { name, args } or, shorter, [name, ...args] or [name, () => args]
const testsOf = (p) => p.tests(random).map((t) => (Array.isArray(t) ? { name: t[0], args: typeof t[1] === "function" ? t[1] : () => t.slice(1) } : t));

/* ------------------------------ compiling ------------------------------ */
const typeName = (t) => (t.k === "arr" ? typeName(t.e) + "[]" : t.k === "prim" ? t.n : t.k === "void" ? "void" : t.c ? t.c.name + (t.args && t.args.length ? `<${t.args.map(typeName).join(", ")}>` : "") : "?");
const params = (list) => list.map((q) => `${javaType(q.type)} ${q.name}`).join(", ");
const signature = (p) => `${javaType(p.returns)} ${p.method}(${params(p.params)})`;
// the program without comments and text, so a rule never trips over a word inside them
const bare = (src) => src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (m) => m.replace(/[^\n]/g, " "));

// examples are stored as text; the arguments are read from it once
const prepare = (p) => { for (const e of p.examples) if (!e.args) e.args = e.input.map((s, i) => read(s, p.params[i].type)); };

function build(p, code) {
  prepare(p);
  const fail = (msg, line) => ({ error: { verdict: "compile", text: msg, line: line || null } });
  // the classes a problem provides go after the student's code, so line numbers stay right
  const plain = bare(code), given = (p.given || []).filter((g) => !new RegExp(`\\bclass\\s+${g.name}\\b`).test(plain));
  const lines = code.split("\n").length;
  let prog;
  try { prog = J.compile([code, ...given.map((g) => g.code)].join("\n"), {}); } catch (e) {
    if (e instanceof RangeError) return fail("error: this code is nested too deeply to compile.");
    if (!(e instanceof J.CompileError)) throw e;
    const d = J.describe([code, ...given.map((g) => g.code)].join("\n"), e, FILE);
    if (!given.length || d.line <= lines) return fail(d.text, d.line);
    // a missing bracket can push the error into the provided classes: ask again without them
    try { J.compile(code, {}); } catch (e2) { if (e2 instanceof J.CompileError) { const d2 = J.describe(code, e2, FILE); return fail(d2.text, d2.line); } }
    return fail("error: something is wrong at the end of your code. Is a bracket missing?", lines);
  }
  const classes = prog.comp.classes, find = (list, params) => list.find((q) => q.params.length === params.length && q.params.every((t, i) => typeName(t) === javaType(params[i].type)));
  // a student may paste the provided Node class; it has to be the same one
  for (const g of p.given || []) {
    const c = classes.get(g.name);
    for (const field of g.fields || []) { const f = c.fields.get(field.name); if (!f || typeName(f.t) !== field.type || f.static) return fail(`error: your class ${g.name} doesn't match the one in the problem. It is provided, so you can delete yours.`, prog.comp.line(c.p || 0)); }
  }
  const node = classes.get("Node"), N = node && !node.lib ? prog.mod.ev(`(function(){return new ${node.js}()})`) : null;
  const pass = (list) => list.map((_, i) => `a[${i}]`).join(",");
  if (p.design) {
    const d = p.design, cls = classes.get(d.name);
    if (!cls || cls.lib) return fail(`error: I can't find the class ${d.name}.`);
    const ctor = cls.ctors.length ? find(cls.ctors, d.params) : d.params.length ? null : { js: "$c0" };
    if (!ctor) return fail(`error: class ${d.name} needs this constructor:\n    public ${d.name}(${params(d.params)})`);
    const make = prog.mod.ev(`(function(a){return new ${cls.js}().${ctor.js}(${pass(d.params)})})`), calls = {};
    for (const q of d.methods) {
      const head = `public ${javaType(q.returns)} ${q.name}(${params(q.params)})`, named = cls.methods.get(q.name) || [], m = find(named, q.params);
      if (!named.length) return fail(`error: I can't find the method ${q.name} in class ${d.name}. It should be:\n    ${head}`);
      if (!m || typeName(m.ret) !== javaType(q.returns)) return fail(`error: the parameters or the return type of ${q.name} changed. It should be:\n    ${head}`, prog.comp.line(named[0].p));
      if (m.private || m.static) return fail(`error: ${q.name} can't be ${m.private ? "private" : "static"} here. It should be:\n    ${head}`, prog.comp.line(m.p));
      calls[q.name] = { q, f: prog.mod.ev(`(function(o,a){return o.${m.js}(${pass(q.params)})})`) };
    }
    const run = ([list], at) => {
      const out = [];
      let o = null;
      list.forEach(([name, ...a], i) => {
        at.call = i;
        if (!i) { o = make(a.map((x, k) => toJava(x, d.params[k].type, N))); out.push("-"); return; }
        const { q, f } = calls[name], v = f(o, a.map((x, k) => toJava(x, q.params[k].type, N)));
        out.push(q.returns === "void" ? "-" : show(fromJava(v, q.returns), q.returns));
      });
      return out;
    };
    return { prog, N, run };
  }
  const cls = classes.get("Solution");
  if (!cls || cls.lib) return fail("error: I can't find the class Solution. Your method has to be inside  class Solution { ... }");
  const named = cls.methods.get(p.method) || [];
  if (!named.length) return fail(`error: I can't find the method ${p.method} in class Solution. It should be:\n    public ${signature(p)}`);
  const m = find(named, p.params);
  if (!m || typeName(m.ret) !== javaType(p.returns)) return fail(`error: the parameters or the return type of ${p.method} changed. It should be:\n    public ${signature(p)}`, prog.comp.line(named[0].p));
  if (m.private) return fail(`error: ${p.method} is private, so the tests can't call it. Make it public.`, prog.comp.line(m.p));
  if (cls.ctors.length && !cls.ctors.some((c) => !c.params.length)) return fail("error: class Solution needs a constructor without parameters (or no constructor at all).");
  const make = cls.ctors.length ? cls.ctors.find((c) => !c.params.length).js : "$c0", args = pass(p.params);
  const call = prog.mod.ev(m.static ? `(function(a){return ${cls.js}.${m.js}(${args})})` : `(function(a){return new ${cls.js}().${make}().${m.js}(${args})})`);
  return { prog, N, call };
}
// the rules a problem sets, such as "plain arrays only"
function broken(p, code) {
  const src = bare(code);
  for (const rule of p.rules || []) for (const w of rule.words) { const m = new RegExp(`\\b${w}\\b`).exec(src); if (m) return { word: m[0], why: rule.why, line: src.slice(0, m.index).split("\n").length }; }
  return null;
}

/* ------------------------------ one test ------------------------------ */
function once({ prog, call, run, N }, p, args, max) {
  const out = [];
  let size = 0;
  R.host.out = (s) => { size += s.length; if (size <= MAX_OUT) out.push(s); else if (size > 50 * MAX_OUT) throw new R.Stop("output", "", 0); };
  const javaArgs = run ? args : args.map((v, i) => toJava(v, p.params[i].type, N)), at = { call: 0 };
  extra = 0; limit = max; stepsNow = prog.mod.steps;
  prog.mod.budget(max);
  const r = { status: "ok" }, t0 = now();
  try {
    prog.mod.statics();
    if (run) r.value = run(javaArgs, at);
    else { const v = call(javaArgs); r.value = p.returns === "void" ? fromJava(javaArgs[0], p.params[0].type) : fromJava(v, p.returns); }
  } catch (e) {
    if (e instanceof Endless) { r.status = "error"; r.message = e.message; } else if (e instanceof R.Stop) { r.status = e.kind === "output" ? "output" : "slow"; r.line = e.line || prog.mod.line(); } else {
      // JavaScript refuses a text or an array that is far too long; Java would run out of memory
      const huge = e instanceof RangeError && !/call stack/i.test(e.message);
      const x = R.wrap(huge ? new L.OutOfMemoryError().$c("Java heap space") : e, prog.mod.line());
      r.status = "error"; r.line = x.line || null;
      const msg = x.getMessage$0();
      r.message = `${R.fullName(x)}${msg === null ? "" : ": " + msg}${x.line ? `\n    at ${prog.where(x.line)}(${FILE}:${x.line})` : ""}`;
      if (run) r.message += `\nin call ${at.call + 1} of ${args[0].length}: ${show([args[0][at.call]], "calls", 200)}`;
      if (x instanceof L.StackOverflowError) r.message += "\nA method kept calling itself. Does every path reach a base case?";
    }
  }
  limit = Infinity;
  r.ms = now() - t0;
  r.steps = Math.min(prog.mod.steps() + extra, max);
  r.stdout = out.join("") + (size > MAX_OUT ? "\n… (more output not shown)" : "");
  return r;
}
const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

/* ------------------------------ Run: a few cases ------------------------------ */
function run(p, code, cases) {
  const b = build(p, code);
  if (b.error) return b.error;
  const results = cases.map((args) => {
    const r = once(b, p, args, p.limit || LIMIT);
    let want = null;
    const given = p.examples.find((e) => e.args.every((v, i) => same(v, args[i], p.params[i].type)));
    if (given) want = given.want; else if (p.slow) { const v = p.slow(...args); if (v !== undefined) want = { text: show(v, resultType(p)) }; }
    const out = r.status === "ok" ? show(r.value, resultType(p), 4000) : null;
    if (r.status === "ok" && want && !matches(r.value, want, resultType(p))) r.status = "wrong";
    return { status: r.status, input: args.map((v, i) => show(v, p.params[i].type, 4000)), out, want: want && want.text, message: r.message || null, line: r.line || null, steps: r.steps, stdout: r.stdout };
  });
  const first = results.find((r) => r.status !== "ok");
  return { verdict: first ? first.status : "ok", results, rule: broken(p, code) };
}

/* ------------------------------ Submit: every test, then the growth ------------------------------ */
function submit(p, code, onTest) {
  const b = build(p, code);
  if (b.error) return b.error;
  const rule = broken(p, code);
  if (rule) return { verdict: "rule", text: rule.why, word: rule.word, line: rule.line };
  const tests = testsOf(p), marks = [];
  let first = null, most = null, ms = 0;
  for (let i = 0; i < tests.length; i++) {
    const args = tests[i].args(), r = once(b, p, args, p.limit || LIMIT);
    if (r.status === "ok" && !matches(r.value, p.wants[i], resultType(p))) r.status = "wrong";
    marks.push(r.status);
    ms += r.ms;
    if (!most || r.steps >= most.steps) most = { steps: r.steps, name: tests[i].name, ms: r.ms };
    if (r.status !== "ok" && !first) {
      first = {
        n: i + 1, name: tests[i].name, status: r.status, line: r.line || null, message: r.message || null, steps: r.steps,
        input: args.map((v, k) => brief(v, p.params[k].type)), out: r.status === "wrong" ? brief(r.value, resultType(p)) : null, want: p.wants[i].text,
        stdout: r.stdout.slice(0, 2000),
      };
    }
    if (onTest) onTest(i + 1, tests.length, r.status);
  }
  const passed = marks.filter((m) => m === "ok").length;
  const result = { verdict: first ? first.status : "ok", passed, total: tests.length, marks, first, most, ms };
  // The growth of a wrong answer says nothing useful, so it's measured only when speed is what's left.
  if (p.growth && marks.every((m) => m === "ok" || m === "slow")) result.growth = grow(b, p);
  return result;
}
function grow(b, p) {
  const rows = [];
  for (const n of p.growth.sizes) {
    const r = once(b, p, p.growth.args(n, random(n)), LIMIT);
    if (r.status === "error") break;
    if (r.status !== "ok") { rows.push({ n, steps: null }); break; }
    rows.push({ n, steps: r.steps });
  }
  return { rows, fit: fit(rows.filter((r) => r.steps !== null)) };
}

/* Which growth function matches the counts best? For each one, find the a and b that make a*g(n) + b
   come closest, and compare the leftover error. A slower-growing function wins a near tie. */
const CLASSES = [
  { id: "1", label: "O(1)", g: () => 0 }, { id: "log", label: "O(log n)", g: (n) => Math.log2(n) }, { id: "sqrt", label: "O(√n)", g: Math.sqrt },
  { id: "n", label: "O(n)", g: (n) => n }, { id: "nlog", label: "O(n log n)", g: (n) => n * Math.log2(n) },
  { id: "n2", label: "O(n²)", g: (n) => n * n }, { id: "n3", label: "O(n³)", g: (n) => n * n * n }, { id: "2n", label: "O(2ⁿ)", g: (n) => 2 ** n }, { id: "2n", label: "O(2ⁿ)", g: (n) => 1.618 ** n }, // the second one is a call that branches like Fibonacci
];
const rank = (id) => CLASSES.findIndex((c) => c.id === id);
function fit(rows) {
  if (rows.length < 3) return null;
  const y = rows.map((r) => r.steps), top = Math.max(...y), low = Math.min(...y);
  if (top - low <= Math.max(2, 0.05 * top)) return "1";
  const errors = CLASSES.slice(1).map((c) => {
    // weighted so that every size counts the same, large or small
    const x = rows.map((r) => c.g(r.n)), w = y.map((v) => 1 / (v * v));
    const S = (f) => rows.reduce((t, _, i) => t + w[i] * f(i), 0);
    const s = S(() => 1), sx = S((i) => x[i]), sy = S((i) => y[i]), sxx = S((i) => x[i] * x[i]), sxy = S((i) => x[i] * y[i]);
    const a = (s * sxy - sx * sy) / (s * sxx - sx * sx), k = (sy - a * sx) / s;
    if (!(a > 0)) return { id: c.id, e: Infinity };
    return { id: c.id, e: Math.sqrt(rows.reduce((t, _, i) => t + ((a * x[i] + k - y[i]) / y[i]) ** 2, 0) / rows.length) };
  });
  const best = Math.min(...errors.map((x) => x.e));
  if (best > 0.35) return null;
  return errors.find((x) => x.e <= best * 1.5 + 0.004).id;
}

const api = { testsOf, nodes, level, bst, balanced, valid, javaType, resultType, params, run, submit, build, once, grow, fit, read, show, same, pack, matches, random, signature, bare, broken, BadInput, CLASSES, VERDICT, LIMIT, rank };
if (node) module.exports = api; else root.Judge = api;
})(typeof self !== "undefined" ? self : this);

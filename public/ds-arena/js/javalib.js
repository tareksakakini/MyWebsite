/* The Java library that js/java.js knows: what each class offers (DECLARATIONS, in Java syntax)
   and how it works (L). R holds the helpers that compiled programs call.
   HashMap and HashSet use Java's own hash codes and table sizes, so they print in the same order
   as real Java. */
(function (root) {
"use strict";
const L = {}, R = {};
const HOST = { out() {}, draw() {}, end() {}, call() {}, ret() {} };   // set by the harness
R.host = HOST;

/* ---------- objects, exceptions ---------- */
let ids = 0;
L.Object = class {
  constructor() {}
  $c() { return this; }
  $c0() { return this; }
  equals$1(o) { return this === o; }
  hashCode$0() { if (!this.$h) Object.defineProperty(this, "$h", { value: (0x1b28cdfa + Math.imul(++ids, 0x2a3f1c95)) & 0x7fffffff }); return this.$h; }
  toString$0() { return `${R.nameOf(this)}@${(R.hashCode$0(this) >>> 0).toString(16)}`; }
};
R.nameOf = (o) => (typeof o === "string" ? "String" : typeof o === "number" ? "Integer" : typeof o === "bigint" ? "Long" : typeof o === "boolean" ? "Boolean" : o.constructor.$m ? o.constructor.$m.name : o.constructor.$n || o.constructor.name);
L.Throwable = class extends L.Object {
  $c(msg = null, cause) { if (msg instanceof L.Throwable) { cause = msg; msg = R.str(msg); } this.msg = msg; this.cause = cause || null; return this; }
  getMessage$0() { return this.msg === undefined ? null : this.msg; }
  getCause$0() { return this.cause || null; }
  printStackTrace$0() { R.out(this.toString$0() + "\n"); }
  toString$0() { const m = this.getMessage$0(); return R.fullName(this) + (m === null ? "" : ": " + m); }
};
const UTIL = new Set(["NoSuchElementException", "EmptyStackException", "ConcurrentModificationException", "InputMismatchException"]);
R.fullName = (o) => { const n = R.nameOf(o); return o.constructor.$m ? n : (UTIL.has(n) ? "java.util." : "java.lang.") + n; };
const EXC = { Exception: "Throwable", Error: "Throwable", RuntimeException: "Exception", InterruptedException: "Exception", IllegalArgumentException: "RuntimeException", IllegalStateException: "RuntimeException", IndexOutOfBoundsException: "RuntimeException", ArrayIndexOutOfBoundsException: "IndexOutOfBoundsException", StringIndexOutOfBoundsException: "IndexOutOfBoundsException", NullPointerException: "RuntimeException", ArithmeticException: "RuntimeException", NumberFormatException: "IllegalArgumentException", ClassCastException: "RuntimeException", NegativeArraySizeException: "RuntimeException", UnsupportedOperationException: "RuntimeException", NoSuchElementException: "RuntimeException", EmptyStackException: "RuntimeException", ConcurrentModificationException: "RuntimeException", InputMismatchException: "NoSuchElementException", StackOverflowError: "Error", OutOfMemoryError: "Error" };
for (const n in EXC) L[n] = { [n]: class extends L[EXC[n]] {} }[n];

class Stop extends Error { constructor(kind, msg, line) { super(msg); this.kind = kind; this.line = line; } }
R.Stop = Stop;
R.over = (line) => { throw new Stop("steps", "", line); };
R.thro = (e, line) => { if (e === null) R.fail("NullPointerException", "Cannot throw exception", line); if (!e.line) e.line = line; throw e; };
R.fail = (cls, msg, line) => { const e = new L[cls]().$c(msg); e.line = line || 0; throw e; };
// JavaScript's own errors (only a stack overflow is expected) become Java ones.
R.wrap = (e, line) => {
  if (e instanceof L.Throwable) { if (!e.line) e.line = line; return e; }
  if (e instanceof RangeError && /call stack/i.test(e.message)) { const x = new L.StackOverflowError().$c(); x.line = line; return x; }
  throw e;
};

/* ---------- arrays: typed arrays for int, double, char, long; tagged JavaScript arrays for the rest ---------- */
const TYPED = { int: Int32Array, double: Float64Array, char: Uint16Array, long: BigInt64Array };
const tag = (a, t) => { Object.defineProperty(a, "$t", { value: t }); return a; };
R.arrOf = (t, items) => (TYPED[t] ? TYPED[t].from(items) : tag(items, t));
R.newArr = (t, dims, line) => {
  const [n, ...rest] = dims;
  if (n < 0) R.fail("NegativeArraySizeException", String(n), line);
  if (n > 2e7) R.fail("OutOfMemoryError", "Java heap space", line);
  if (!rest.length) return TYPED[t] ? new TYPED[t](n) : tag(new Array(n).fill(t === "boolean" ? false : null), t);
  if (rest[0] < 0) R.fail("NegativeArraySizeException", String(rest[0]), line);
  return tag(Array.from({ length: n }, () => R.newArr(t.slice(0, -2), rest, line)), t);
};
R.isArr = (a) => Array.isArray(a) || (ArrayBuffer.isView(a));
R.tagOf = (a) => (a instanceof Int32Array ? "int" : a instanceof Float64Array ? "double" : a instanceof Uint16Array ? "char" : a instanceof BigInt64Array ? "long" : a.$t);
R.clone = (a) => (ArrayBuffer.isView(a) ? a.slice() : tag([...a], a.$t));
const kindOf = (a) => { const t = R.tagOf(a); return TYPED[t] || t === "boolean" ? t : "object"; };
R.g = (a, i, line, w) => {
  if (a === null) R.fail("NullPointerException", `Cannot load from array${w ? ` because ${w} is null` : ""}`, line);
  if (i < 0 || i >= a.length) R.fail("ArrayIndexOutOfBoundsException", `Index ${i} out of bounds for length ${a.length}`, line);
  return a[i];
};
R.p = (a, i, v, line, w) => {
  if (a === null) R.fail("NullPointerException", `Cannot store to array${w ? ` because ${w} is null` : ""}`, line);
  if (i < 0 || i >= a.length) R.fail("ArrayIndexOutOfBoundsException", `Index ${i} out of bounds for length ${a.length}`, line);
  return (a[i] = v);
};
void kindOf;
R.arr = (a, line) => { if (a === null) R.fail("NullPointerException", "Cannot loop over an array that is null", line); return a; };
R.nz = (o, line, what) => { if (o === null || o === undefined) R.fail("NullPointerException", what, line); return o; };
R.nn = (o, line) => R.nz(o, line, "The value is null");
R.ub = (o, line) => { if (o === null) R.fail("NullPointerException", "The value is null, so it can't be used as a primitive value", line); return o; };
R.dz = (d, line) => { if (d === 0 || d === 0n) R.fail("ArithmeticException", "/ by zero", line); return d; };
R.iter = function* (o, line) {
  if (o === null) R.fail("NullPointerException", "Cannot loop over a collection that is null", line);
  const it = o.iterator$0();
  while (it.hasNext$0()) yield it.next$0();
};

/* ---------- numbers and characters ---------- */
R.d2i = (v) => (Number.isNaN(v) ? 0 : v >= 2147483647 ? 2147483647 : v <= -2147483648 ? -2147483648 : Math.trunc(v) | 0);
R.d2l = (v) => { if (Number.isNaN(v)) return 0n; if (v >= 9223372036854775807) return 9223372036854775807n; if (v <= -9223372036854775808) return -9223372036854775808n; return BigInt(Math.trunc(v)); };
R.shl = (op, a, n) => { const s = BigInt(n & 63); return op === "<<" ? BigInt.asIntN(64, a << s) : op === ">>" ? a >> s : BigInt.asIntN(64, BigInt.asUintN(64, a) >> s); };
R.dbl = (v) => {
  if (Number.isNaN(v)) return "NaN";
  if (!Number.isFinite(v)) return v > 0 ? "Infinity" : "-Infinity";
  if (v === 0) return Object.is(v, -0) ? "-0.0" : "0.0";
  const m = Math.abs(v);
  if (m >= 1e-3 && m < 1e7) return Number.isInteger(v) ? v + ".0" : String(v);
  let [d, e] = v.toExponential().split("e");
  if (!d.includes(".")) d += ".0";
  return d + "E" + Number(e);
};
class JDouble { constructor(v) { this.v = v; } }
class JChar { constructor(v) { this.v = v; } }
JDouble.$n = "Double"; JChar.$n = "Character";
R.JDouble = JDouble; R.JChar = JChar;
R.D = (v) => new JDouble(v);
const CHARS = [];
R.Ch = (v) => CHARS[v] || (CHARS[v] = new JChar(v));
R.unboxAny = (v) => (v instanceof JDouble || v instanceof JChar ? v.v : v);

R.str = (v) => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "string") return v;
  if (typeof v !== "object") return String(v);
  if (v instanceof JChar) return String.fromCharCode(v.v);
  if (v instanceof JDouble) return R.dbl(v.v);
  if (R.isArr(v)) return arrName(v);
  if (v instanceof L.Object) { const s = v.toString$0(); return s === null ? "null" : s; }
  return String(v);
};
const arrIds = new WeakMap();
const arrName = (a) => {
  if (!arrIds.has(a)) arrIds.set(a, (0x1b28cdfa + Math.imul(++ids, 0x2a3f1c95)) & 0x7fffffff);
  let t = R.tagOf(a), d = "[";
  while (t.endsWith("[]")) { t = t.slice(0, -2); d += "["; }
  const code = { int: "I", double: "D", char: "C", long: "J", boolean: "Z" }[t] || `L${{ String: "java.lang.String", Integer: "java.lang.Integer", Object: "java.lang.Object" }[t] || t};`;
  return `${d}${code}@${arrIds.get(a).toString(16)}`;
};
R.strHash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return h; };
const F64 = new Float64Array(1), U32 = new Uint32Array(F64.buffer);
R.hashCode$0 = (v) => {
  switch (typeof v) {
    case "number": return v;
    case "string": return R.strHash(v);
    case "boolean": return v ? 1231 : 1237;
    case "bigint": return Number(BigInt.asIntN(32, v ^ (BigInt.asUintN(64, v) >> 32n)));
    default:
  }
  if (v instanceof JChar) return v.v;
  if (v instanceof JDouble) { F64[0] = v.v === 0 && !Object.is(v.v, -0) ? 0 : v.v; return (U32[0] ^ U32[1]) | 0; }
  if (R.isArr(v)) { arrName(v); return arrIds.get(v); }
  return v.hashCode$0();
};
R.equals$1 = (a, b) => {
  if (typeof a !== "object") return a === b;
  if (a instanceof JChar) return b instanceof JChar && a.v === b.v;
  if (a instanceof JDouble) return b instanceof JDouble && (a.v === b.v || (Number.isNaN(a.v) && Number.isNaN(b.v)));
  if (R.isArr(a)) return a === b;
  return a.equals$1(b);
};
R.same = (a, b) => (a === null || b === null ? a === b : R.equals$1(a, b));
R.toString$0 = (v) => R.str(v);
R.compareTo$1 = (a, b) => {
  if (b === null) R.fail("NullPointerException", "Cannot compare with null");
  switch (typeof a) {
    case "number": case "bigint": if (typeof b !== typeof a) break; return a < b ? -1 : a > b ? 1 : 0;
    case "boolean": return a === b ? 0 : a ? 1 : -1;
    case "string": {
      if (typeof b !== "string") break;
      const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i++) { const d = a.charCodeAt(i) - b.charCodeAt(i); if (d) return d; }
      return a.length - b.length;
    }
    default:
  }
  if (a instanceof JChar && b instanceof JChar) return a.v - b.v;
  if (a instanceof JDouble && b instanceof JDouble) return a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
  if (a && a.compareTo$1) return a.compareTo$1(b);
  return R.fail("ClassCastException", `class ${R.nameOf(a)} cannot be cast to class ${a && a.compareTo$1 ? R.nameOf(b) : "java.lang.Comparable"}`);
};
const cmpOf = (c) => (c ? (a, b) => c.compare$2(a, b) : R.compareTo$1);

/* ---------- types at run time ---------- */
R.mix = (c) => { // default methods of interfaces
  const add = (i) => { for (const n of Object.getOwnPropertyNames(i.prototype)) if (n !== "constructor" && !n.startsWith("$") && !(n in c.prototype && c.prototype[n] !== L.Object.prototype[n])) Object.defineProperty(c.prototype, n, { value: i.prototype[n], writable: true, configurable: true }); };
  const walk = (i) => { if (i.prototype) add(i); ((i.$m && i.$m.ifaces) || i.$i || []).forEach(walk); };
  c.$m.ifaces.forEach(walk);
};
const implementsIt = (k, t) => {
  for (; k && k !== Function.prototype; k = Object.getPrototypeOf(k)) {
    if (k === t) return true;
    const list = (Object.prototype.hasOwnProperty.call(k, "$m") && k.$m.ifaces) || (Object.prototype.hasOwnProperty.call(k, "$i") && k.$i) || [];
    if (list.some((i) => implementsIt(i, t))) return true;
  }
  return false;
};
R.isA = (v, t) => {
  if (v === null) return false;
  if (t === null) return true;
  if (typeof t === "string") return R.isArr(v) && (R.tagOf(v) === t || t === "Object");
  if (t === L.Object) return true;
  const own = { string: L.String, number: L.Integer, bigint: L.Long, boolean: L.Boolean }[typeof v] || (v instanceof JChar ? L.Character : v instanceof JDouble ? L.Double : null);
  if (own) return t === own || t === L.Comparable || (t === L.Number && [L.Integer, L.Double, L.Long].includes(own)) || (t === L.CharSequence && own === L.String);
  if (R.isArr(v)) return false;
  return implementsIt(v.constructor, t);
};
R.cast = (v, t, line) => { if (v !== null && !R.isA(v, t)) R.fail("ClassCastException", `class ${R.nameOf(v)} cannot be cast to class ${typeof t === "string" ? t + "[]" : (t.$m && t.$m.name) || t.$n || t.name}`, line); return v; };
R.lam = (name, fn, iface) => {
  const o = new L.Lambda();
  o[name] = fn;
  const walk = (i) => { if (i.prototype) for (const n of Object.getOwnPropertyNames(i.prototype)) if (n !== "constructor" && !(Object.prototype.hasOwnProperty.call(o, n)) && !n.startsWith("$")) o[n] = i.prototype[n]; ((i.$m && i.$m.ifaces) || i.$i || []).forEach(walk); };
  if (iface) walk(iface);
  return o;
};
L.Lambda = class extends L.Object {};

/* ---------- output and pictures ---------- */
R.out = (s) => HOST.out(s);
R.draw = (label, scope, line) => HOST.draw(label, scope, line);
R.end = (scope) => HOST.end(scope);
R.callIn = (fn, args) => HOST.call(fn, args);
R.callOut = (e, ok, v) => HOST.ret(e, ok, v);

/* ---------- String, boxes, Math ---------- */
const sub = (s, a, b) => { if (a < 0 || b > s.length || a > b) R.fail("StringIndexOutOfBoundsException", `begin ${a}, end ${b}, length ${s.length}`); return s.slice(a, b); };
const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
// round half up on the decimal value, as Java's formatter does
const fixed = (v, d) => {
  const [m, e] = Math.abs(v).toExponential().split("e");
  const digits = m.replace(".", ""), exp = Number(e);
  let all = exp >= 0 ? digits.padEnd(exp + 1, "0") : "0".repeat(-exp) + digits;
  const point = exp >= 0 ? exp + 1 : 1;
  const int = all.slice(0, point), frac = all.slice(point).padEnd(d + 1, "0");
  let n = BigInt(int + frac.slice(0, d));
  if (frac[d] >= "5") n += 1n;
  let s = n.toString().padStart(d + 1, "0");
  return d ? s.slice(0, s.length - d) + "." + s.slice(s.length - d) : s;
};
R.format = (f, args) => {
  let k = 0;
  return f.replace(/%(\d+\$)?([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g, (all, _i, flags, width, prec, c) => {
    let s;
    if (c === "n") return "\n";
    if (c === "%") s = "%";
    else {
      if (k >= args.length) R.fail("IllegalArgumentException", `Format specifier '${all}' has no value`);
      const v = args[k++];
      const bad = () => R.fail("IllegalArgumentException", `${c} != java.lang.${R.nameOf(v)}: %${c} can't show this value`);
      const sign = (neg, t) => (neg ? "-" : flags.includes("+") ? "+" : flags.includes(" ") ? " " : "") + t;
      if (c === "d") { if (typeof v !== "number" && typeof v !== "bigint") bad(); let t = String(v < 0 ? -v : v); if (flags.includes(",")) t = group(t); s = sign(v < 0, t); }
      else if (c === "f") { if (!(v instanceof JDouble)) bad(); let t = Number.isFinite(v.v) ? fixed(v.v, prec ? +prec.slice(1) : 6) : R.dbl(Math.abs(v.v)); if (flags.includes(",")) { const [a, b] = t.split("."); t = group(a) + (b ? "." + b : ""); } s = sign(v.v < 0, t); }
      else if (c === "s" || c === "S") { s = R.str(v); if (prec) s = s.slice(0, +prec.slice(1)); if (c === "S") s = s.toUpperCase(); }
      else if (c === "c") { if (!(v instanceof JChar)) bad(); s = R.str(v); }
      else if (c === "b") s = String(v !== null && v !== false);
      else if (c === "x" || c === "X") { if (typeof v !== "number" && typeof v !== "bigint") bad(); s = (typeof v === "number" ? v >>> 0 : BigInt.asUintN(64, v)).toString(16); if (c === "X") s = s.toUpperCase(); }
      else if (c === "e") { const [a, b] = v.v.toExponential(prec ? +prec.slice(1) : 6).split("e"); s = `${a}e${b[0]}${b.slice(1).padStart(2, "0")}`; }
      else R.fail("IllegalArgumentException", `Unknown format conversion '${c}'`);
    }
    if (width) { const w = +width; if (flags.includes("-")) s = s.padEnd(w); else if (flags.includes("0") && c !== "s") { const neg = /^[-+]/.test(s) ? s[0] : ""; s = neg + s.slice(neg.length).padStart(w - neg.length, "0"); } else s = s.padStart(w); }
    return s;
  });
};
const rx = (s) => { try { return new RegExp(s, "g"); } catch (e) { return R.fail("IllegalArgumentException", "Bad pattern: " + s); } };
L.String = {
  length$0: (s) => s.length,
  charAt$1: (s, i) => { if (i < 0 || i >= s.length) R.fail("StringIndexOutOfBoundsException", `Index ${i} out of bounds for length ${s.length}`); return s.charCodeAt(i); },
  isEmpty$0: (s) => !s.length,
  isBlank$0: (s) => !s.trim(),
  substring$1: (s, a) => sub(s, a, s.length),
  substring$2: sub,
  indexOf$1: (s, c) => s.indexOf(String.fromCharCode(c)),
  indexOf$1$String: (s, t) => s.indexOf(t),
  indexOf$2: (s, c, i) => s.indexOf(String.fromCharCode(c), i),
  indexOf$2$String_int: (s, t, i) => s.indexOf(t, i),
  lastIndexOf$1: (s, c) => s.lastIndexOf(String.fromCharCode(c)),
  lastIndexOf$1$String: (s, t) => s.lastIndexOf(t),
  contains$1: (s, t) => s.includes(R.str(t)),
  startsWith$1: (s, t) => s.startsWith(t),
  endsWith$1: (s, t) => s.endsWith(t),
  equalsIgnoreCase$1: (s, t) => t !== null && s.toLowerCase() === t.toLowerCase(),
  compareToIgnoreCase$1: (s, t) => R.compareTo$1(s.toLowerCase(), t.toLowerCase()),
  toLowerCase$0: (s) => s.toLowerCase(),
  toUpperCase$0: (s) => s.toUpperCase(),
  trim$0: (s) => s.trim(), strip$0: (s) => s.trim(),
  concat$1: (s, t) => s + t,
  repeat$1: (s, n) => { if (n < 0) R.fail("IllegalArgumentException", "count is negative: " + n); return s.repeat(n); },
  replace$2: (s, a, b) => s.split(String.fromCharCode(a)).join(String.fromCharCode(b)),
  replace$2$CharSequence_CharSequence: (s, a, b) => s.split(a).join(b),
  replaceAll$2: (s, a, b) => s.replace(rx(a), b),
  matches$1: (s, a) => rx(`^(?:${a})$`).test(s),
  split$1: (s, a) => { let p = s === "" ? [""] : s.split(new RegExp(rx(a).source)); if (p.length > 1 && p[0] === "" && s.length && rx(a).exec(s)[0] === "") p.shift(); while (p.length > 1 && p[p.length - 1] === "") p.pop(); if (p.length === 1 && p[0] === "" && s !== "") p = []; return R.arrOf("String", p); },
  toCharArray$0: (s) => Uint16Array.from(s, (c) => c.charCodeAt(0)),
  valueOf$1: (v) => R.str(v),
  valueOf$1$charA: (a) => String.fromCharCode(...a),
  join$2: (sep, xs) => [...R.iter(xs)].map(R.str).join(sep),
  join$2$CharSequence_CharSequenceA: (sep, xs) => [...xs].map(R.str).join(sep),
  format$2: (f, args) => R.format(f, args),
  $c: null,
};
const strCtor = function () {}; strCtor.prototype.$c = function (s, i, n) { if (n !== undefined) { if (i < 0 || n < 0 || i + n > s.length) R.fail("StringIndexOutOfBoundsException", `offset ${i}, count ${n}, length ${s.length}`); s = s.slice(i, i + n); } return s === undefined ? "" : typeof s === "string" ? s : Array.from(s, (c) => String.fromCharCode(c)).join(""); };
L.String = Object.assign(strCtor, L.String); delete L.String.$c;
L.StringBuilder = class extends L.Object {
  $c(s) { this.s = typeof s === "string" ? s : ""; return this; }
  append$1(v) { this.s += R.str(v); return this; }
  length$0() { return this.s.length; }
  charAt$1(i) { return L.String.charAt$1(this.s, i); }
  reverse$0() { this.s = [...this.s].reverse().join(""); return this; }
  insert$2(i, v) { this.s = sub(this.s, 0, i) + R.str(v) + this.s.slice(i); return this; }
  deleteCharAt$1(i) { L.String.charAt$1(this.s, i); this.s = this.s.slice(0, i) + this.s.slice(i + 1); return this; }
  delete$2(i, j) { j = Math.min(j, this.s.length); if (i < 0 || i > j) R.fail("StringIndexOutOfBoundsException", `start ${i}, end ${j}, length ${this.s.length}`); this.s = this.s.slice(0, i) + this.s.slice(j); return this; }
  substring$1(i) { return sub(this.s, i, this.s.length); }
  substring$2(i, j) { return sub(this.s, i, j); }
  indexOf$1(t) { return this.s.indexOf(t); }
  setLength$1(n) { this.s = this.s.slice(0, n).padEnd(n, "\0"); }
  setCharAt$2(i, c) { L.String.charAt$1(this.s, i); this.s = this.s.slice(0, i) + String.fromCharCode(c) + this.s.slice(i + 1); }
  isEmpty$0() { return !this.s; }
  toString$0() { return this.s; }
};
const parseNum = (s, lo, hi) => { if (s === null || !/^[+-]?\d+$/.test(s) || BigInt(s) < lo || BigInt(s) > hi) R.fail("NumberFormatException", s === null ? "Cannot parse null string" : `For input string: "${s}"`); return BigInt(s); };
const cmp3 = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const popcount = (x) => { let c = 0; x >>>= 0; while (x) { x &= x - 1; c++; } return c; };
L.Number = class {}; L.Comparable = class {}; L.CharSequence = class {};
L.Integer = { MAX_VALUE: 2147483647, MIN_VALUE: -2147483648, SIZE: 32, parseInt$1: (s) => Number(parseNum(s, -2147483648n, 2147483647n)), parseInt$2: (s, r) => { const v = parseInt(s, r); if (Number.isNaN(v)) R.fail("NumberFormatException", `For input string: "${s}"`); return v | 0; }, valueOf$1: (v) => v, valueOf$1$String: (s) => L.Integer.parseInt$1(s), toString$1: (v) => String(v), toString$2: (v, r) => v.toString(r), toBinaryString$1: (v) => (v >>> 0).toString(2), toHexString$1: (v) => (v >>> 0).toString(16), compare$2: cmp3, max$2: (a, b) => Math.max(a, b), min$2: (a, b) => Math.min(a, b), sum$2: (a, b) => (a + b) | 0, bitCount$1: popcount, signum$1: Math.sign, numberOfTrailingZeros$1: (x) => (x ? 31 - Math.clz32(x & -x) : 32), numberOfLeadingZeros$1: (x) => Math.clz32(x), hashCode$1: (x) => x, intValue$0: (x) => x, doubleValue$0: (x) => x, longValue$0: (x) => BigInt(x) };
L.Long = { MAX_VALUE: 9223372036854775807n, MIN_VALUE: -9223372036854775808n, parseLong$1: (s) => parseNum(s, -9223372036854775808n, 9223372036854775807n), valueOf$1: (v) => v, toString$1: String, compare$2: cmp3, max$2: (a, b) => (a > b ? a : b), min$2: (a, b) => (a < b ? a : b), bitCount$1: (x) => { let c = 0; x = BigInt.asUintN(64, x); while (x) { x &= x - 1n; c++; } return c; }, toBinaryString$1: (x) => BigInt.asUintN(64, x).toString(2), numberOfTrailingZeros$1: (x) => { if (!x) return 64; let c = 0; while (!(x & 1n)) { x >>= 1n; c++; } return c; }, intValue$0: (x) => Number(BigInt.asIntN(32, x)), longValue$0: (x) => x, doubleValue$0: Number };
L.Double = { MAX_VALUE: Number.MAX_VALUE, MIN_VALUE: Number.MIN_VALUE, POSITIVE_INFINITY: Infinity, NEGATIVE_INFINITY: -Infinity, NaN: NaN, parseDouble$1: (s) => { const v = Number(s); if (s === null || !s.trim() || Number.isNaN(v)) R.fail("NumberFormatException", `For input string: "${s}"`); return v; }, valueOf$1: R.D, toString$1: R.dbl, compare$2: cmp3, isNaN$1: Number.isNaN, isInfinite$1: (v) => Math.abs(v) === Infinity, max$2: Math.max, min$2: Math.min, sum$2: (a, b) => a + b, doubleValue$0: (x) => x.v, intValue$0: (x) => R.d2i(x.v) };
L.Boolean = { TRUE: true, FALSE: false, parseBoolean$1: (s) => s !== null && s.toLowerCase() === "true", toString$1: String, valueOf$1: (v) => v, booleanValue$0: (x) => x, compare$2: (a, b) => a - b };
const chr = String.fromCharCode;
L.Character = { isDigit$1: (c) => /\d/.test(chr(c)), isLetter$1: (c) => /\p{L}/u.test(chr(c)), isLetterOrDigit$1: (c) => /[\p{L}\p{Nd}]/u.test(chr(c)), isAlphabetic$1: (c) => /\p{L}/u.test(chr(c)), isUpperCase$1: (c) => /\p{Lu}/u.test(chr(c)), isLowerCase$1: (c) => /\p{Ll}/u.test(chr(c)), isWhitespace$1: (c) => /\s/.test(chr(c)), toUpperCase$1: (c) => chr(c).toUpperCase().charCodeAt(0), toLowerCase$1: (c) => chr(c).toLowerCase().charCodeAt(0), toString$1: chr, valueOf$1: R.Ch, compare$2: (a, b) => a - b, getNumericValue$1: (c) => { const v = parseInt(chr(c), 36); return Number.isNaN(v) ? -1 : v; }, charValue$0: (x) => x.v };
const exact = (v) => { if (v !== (v | 0)) R.fail("ArithmeticException", "integer overflow"); return v; };
L.Math = { PI: Math.PI, E: Math.E, abs$1: (x) => Math.abs(x) | 0, abs$1$long: (x) => (x < 0n ? BigInt.asIntN(64, -x) : x), abs$1$double: Math.abs, max$2: (a, b) => (a >= b ? a : b), max$2$long_long: (a, b) => (a >= b ? a : b), max$2$double_double: Math.max, min$2: (a, b) => (a <= b ? a : b), min$2$long_long: (a, b) => (a <= b ? a : b), min$2$double_double: Math.min, pow$2: (a, b) => a ** b, sqrt$1: Math.sqrt, cbrt$1: Math.cbrt, floor$1: Math.floor, ceil$1: Math.ceil, round$1: (x) => R.d2l(Math.floor(x + 0.5)), log$1: Math.log, log10$1: Math.log10, exp$1: Math.exp, sin$1: Math.sin, cos$1: Math.cos, tan$1: Math.tan, atan2$2: Math.atan2, hypot$2: Math.hypot, random$0: Math.random, signum$1: Math.sign,
  floorMod$2: (a, b) => { R.dz(b); const m = a % b; return (m !== 0 && (m < 0) !== (b < 0) ? m + b : m) | 0; }, floorMod$2$long_int: (a, b) => { R.dz(b); const B = BigInt(b), m = a % B; return Number(m !== 0n && (m < 0n) !== (B < 0n) ? m + B : m); }, floorMod$2$long_long: (a, b) => { R.dz(b); const m = a % b; return m !== 0n && (m < 0n) !== (b < 0n) ? m + b : m; }, floorDiv$2: (a, b) => { R.dz(b); return Math.floor(a / b) | 0; },
  addExact$2: (a, b) => exact(a + b), multiplyExact$2: (a, b) => exact(a * b), toIntExact$1: (a) => exact(Number(a)) };
L.System = { nanoTime$0: () => BigInt(Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) * 1e6)), currentTimeMillis$0: () => BigInt(Date.now()), identityHashCode$1: (o) => (o === null ? 0 : L.Object.prototype.hashCode$0.call(o)), lineSeparator$0: () => "\n",
  arraycopy$5: (a, i, b, j, n) => { if (n < 0 || i < 0 || j < 0 || i + n > a.length || j + n > b.length) R.fail("ArrayIndexOutOfBoundsException", "arraycopy: last index out of bounds"); const part = a.slice(i, i + n); for (let k = 0; k < n; k++) b[j + k] = part[k]; } };
L.Objects = { equals$2: (a, b) => R.same(a, b), hash$1: (xs) => hashAll(xs), hashCode$1: (x) => (x === null ? 0 : R.hashCode$0(x)), toString$1: R.str, requireNonNull$1: (x) => { if (x === null) R.fail("NullPointerException", null); return x; }, isNull$1: (x) => x === null, nonNull$1: (x) => x !== null };
const hashAll = (xs) => { let h = 1; for (const x of xs) h = (Math.imul(31, h) + (x === null ? 0 : R.hashCode$0(x))) | 0; return h; };
L.Viz = {};

/* ---------- collections ---------- */
class It extends L.Object {
  constructor(gen, remove) { super(); this.g = gen; this.r = remove; this.n = gen.next(); }
  hasNext$0() { return !this.n.done; }
  next$0() { if (this.n.done) R.fail("NoSuchElementException", null); const v = this.n.value; this.last = v; this.n = this.g.next(); return v; }
  remove$0() { if (!this.r) R.fail("UnsupportedOperationException", "remove"); this.r(this.last); }
}
L.Iterable = class { forEach$1(f) { for (const x of R.iter(this)) f.accept$1(x); } };
L.Iterator = class {};
L.Collection = class {}; L.List = class {}; L.Set = class {}; L.Queue = class {}; L.Deque = class {}; L.Map = class {}; L.SortedMap = class {};
L.Collection.$i = [L.Iterable]; L.List.$i = [L.Collection]; L.Set.$i = [L.Collection]; L.Queue.$i = [L.Collection]; L.Deque.$i = [L.Queue];
const all = (c) => [...R.iter(c)];
class Coll extends L.Object {
  // subclasses give: items() (a JavaScript iterable), size$0, add$1, clear$0
  iterator$0() {
    const self = this, m0 = this.mod;
    const g = (function* () { for (const x of self.items()) { if (self.mod !== m0 + g.extra) R.fail("ConcurrentModificationException", null); yield x; } })();
    g.extra = 0;
    return new It(g, (v) => { self.removeOne(v); g.extra = self.mod - m0; });
  }
  removeOne(v) { return this.remove$1(v); }
  isEmpty$0() { return this.size$0() === 0; }
  contains$1(o) { for (const x of this.items()) if (R.same(x, o)) return true; return false; }
  addAll$1(c) { let ch = false; for (const x of all(c)) if (this.add$1(x)) ch = true; return ch; }
  containsAll$1(c) { return all(c).every((x) => this.contains$1(x)); }
  removeAll$1(c) { let ch = false; for (const x of [...this.items()]) if (c.contains$1(x)) { this.removeOne(x); ch = true; } return ch; }
  retainAll$1(c) { let ch = false; for (const x of [...this.items()]) if (!c.contains$1(x)) { this.removeOne(x); ch = true; } return ch; }
  removeIf$1(p) { let ch = false; for (const x of [...this.items()]) if (p.test$1(x)) { this.removeOne(x); ch = true; } return ch; }
  forEach$1(f) { for (const x of R.iter(this)) f.accept$1(x); }
  toArray$0() { return R.arrOf("Object", [...this.items()]); }
  toArray$1(a) { return R.arrOf(R.tagOf(a), [...this.items()]); }
  toString$0() { return "[" + [...this.items()].map((x) => (x === this ? "(this Collection)" : R.str(x))).join(", ") + "]"; }
}
Coll.$i = [L.Collection];
const oob = (i, n) => R.fail("IndexOutOfBoundsException", `Index ${i} out of bounds for length ${n}`);
class ListBase extends Coll {
  constructor() { super(); this.a = []; this.mod = 0; }
  $c(x) { if (x !== undefined && typeof x === "object") this.a = all(x); return this; }
  items() { return this.a; }
  *live() { for (let i = 0; i < this.a.length; i++) yield this.a[i]; }
  size$0() { return this.a.length; }
  get$1(i) { if (i < 0 || i >= this.a.length) oob(i, this.a.length); return this.a[i]; }
  set$2(i, v) { const o = this.get$1(i); this.a[i] = v; return o; }
  add$1(v) { this.a.push(v); this.mod++; return true; }
  add$2(i, v) { if (i < 0 || i > this.a.length) R.fail("IndexOutOfBoundsException", `Index: ${i}, Size: ${this.a.length}`); this.a.splice(i, 0, v); this.mod++; }
  remove$1(i) { const o = this.get$1(i); this.a.splice(i, 1); this.mod++; return o; }
  remove$1$Object(o) { const i = this.indexOf$1(o); if (i < 0) return false; this.a.splice(i, 1); this.mod++; return true; }
  removeOne(v) { return this.remove$1$Object(v); }
  indexOf$1(o) { return this.a.findIndex((x) => R.same(x, o)); }
  lastIndexOf$1(o) { for (let i = this.a.length - 1; i >= 0; i--) if (R.same(this.a[i], o)) return i; return -1; }
  clear$0() { this.a.length = 0; this.mod++; }
  sort$1(c) { stable(this.a, cmpOf(c)); this.mod++; }
  subList$2(i, j) { if (i < 0 || j > this.a.length || i > j) R.fail("IndexOutOfBoundsException", `fromIndex: ${i}, toIndex: ${j}`); return list(this.a.slice(i, j)); }
  replaceAll$1(f) { this.a = this.a.map((x) => f.apply$1(x)); }
  equals$1(o) { return o instanceof ListBase && o.a.length === this.a.length && this.a.every((x, i) => R.same(x, o.a[i])); }
  hashCode$0() { return hashAll(this.a); }
  getFirst$0() { return this.element$0(); }
  getLast$0() { if (!this.a.length) R.fail("NoSuchElementException", null); return this.a[this.a.length - 1]; }
  element$0() { if (!this.a.length) R.fail("NoSuchElementException", null); return this.a[0]; }
  removeFirst$0() { this.element$0(); this.mod++; return this.a.shift(); }
  removeLast$0() { this.element$0(); this.mod++; return this.a.pop(); }
  addFirst$1(v) { this.a.unshift(v); this.mod++; }
  addLast$1(v) { this.a.push(v); this.mod++; }
}
ListBase.$i = [L.List];
// merge sort, so that a comparator sees the same kind of calls and equal items keep their order
function stable(a, cmp) {
  if (a.length < 2) return;
  const m = a.length >> 1, x = a.slice(0, m), y = a.slice(m);
  stable(x, cmp); stable(y, cmp);
  let i = 0, j = 0, k = 0;
  while (i < x.length && j < y.length) a[k++] = cmp(x[i], y[j]) <= 0 ? x[i++] : y[j++];
  while (i < x.length) a[k++] = x[i++];
  while (j < y.length) a[k++] = y[j++];
}
L.ArrayList = class extends ListBase {}; L.ArrayList.$n = "ArrayList";
const list = (items) => { const x = new L.ArrayList(); x.a = items; return x; };
class FixedList extends ListBase { add$1() { R.fail("UnsupportedOperationException", null); } add$2() { this.add$1(); } remove$1() { this.add$1(); } remove$1$Object() { this.add$1(); } clear$0() { this.add$1(); } }
const fixedList = (items) => { const x = new FixedList(); x.a = items; return x; };
class ConstList extends FixedList { set$2() { this.add$1(); } sort$1() { this.add$1(); } }
L.List.of$1 = (xs) => { const x = new ConstList(); x.a = [...xs]; return x; };
const dequeOps = {
  offer$1(v) { return this.add$1(v); }, offerLast$1(v) { return this.add$1(v); }, offerFirst$1(v) { this.addFirst$1(v); return true; },
  poll$0() { return this.a.length ? this.removeFirst$0() : null; }, pollFirst$0() { return this.poll$0(); }, pollLast$0() { return this.a.length ? this.removeLast$0() : null; },
  peek$0() { return this.a.length ? this.a[0] : null; }, peekFirst$0() { return this.peek$0(); }, peekLast$0() { return this.a.length ? this.a[this.a.length - 1] : null; },
  push$1(v) { this.addFirst$1(v); }, pop$0() { return this.removeFirst$0(); }, remove$0() { return this.removeFirst$0(); },
  descendingIterator$0() { return new It([...this.a].reverse()[Symbol.iterator]()); },
};
const mixin = (c, o) => { for (const k in o) Object.defineProperty(c.prototype, k, { value: o[k], writable: true, configurable: true }); };
L.LinkedList = class extends ListBase {}; mixin(L.LinkedList, dequeOps); L.LinkedList.$i = [L.Deque]; L.LinkedList.$n = "LinkedList";
L.ArrayDeque = class extends ListBase {
  $c(x) { return typeof x === "object" ? super.$c(x) : this; }
  add$1(v) { if (v === null) R.fail("NullPointerException", "An ArrayDeque can't hold null"); return super.add$1(v); }
  addFirst$1(v) { if (v === null) R.fail("NullPointerException", "An ArrayDeque can't hold null"); super.addFirst$1(v); }
  remove$1(o) { return this.remove$1$Object(o); }
  equals$1(o) { return this === o; }
  hashCode$0() { return L.Object.prototype.hashCode$0.call(this); }
}; mixin(L.ArrayDeque, dequeOps); L.ArrayDeque.$i = [L.Deque]; L.ArrayDeque.$n = "ArrayDeque";
L.Stack = class extends ListBase {
  push$1(v) { this.add$1(v); return v; }
  pop$0() { if (!this.a.length) R.fail("EmptyStackException", null); this.mod++; return this.a.pop(); }
  peek$0() { if (!this.a.length) R.fail("EmptyStackException", null); return this.a[this.a.length - 1]; }
  empty$0() { return !this.a.length; }
  search$1(o) { const i = this.lastIndexOf$1(o); return i < 0 ? -1 : this.a.length - i; }
}; L.Stack.$n = "Stack";
L.PriorityQueue = class extends Coll { // the same binary heap as java.util's
  constructor() { super(); this.a = []; this.mod = 0; this.cmp = R.compareTo$1; }
  $c(x, y) { const c = y || x; if (c && c.compare$2) this.cmp = cmpOf(c); else if (x && typeof x === "object") { this.a = all(x); for (let i = (this.a.length >> 1) - 1; i >= 0; i--) this.down(i, this.a[i]); } return this; }
  items() { return this.a; }
  size$0() { return this.a.length; }
  up(k, x) { const a = this.a; while (k > 0) { const p = (k - 1) >>> 1; if (this.cmp(x, a[p]) >= 0) break; a[k] = a[p]; k = p; } a[k] = x; }
  down(k, x) { const a = this.a, n = a.length; while (k < n >>> 1) { let c = 2 * k + 1; if (c + 1 < n && this.cmp(a[c], a[c + 1]) > 0) c++; if (this.cmp(x, a[c]) <= 0) break; a[k] = a[c]; k = c; } a[k] = x; }
  add$1(v) { if (v === null) R.fail("NullPointerException", "A PriorityQueue can't hold null"); this.mod++; if (!this.a.length) this.cmp(v, v); this.a.push(v); this.up(this.a.length - 1, v); return true; }
  offer$1(v) { return this.add$1(v); }
  poll$0() { if (!this.a.length) return null; this.mod++; const r = this.a[0], x = this.a.pop(); if (this.a.length) this.down(0, x); return r; }
  remove$0() { if (!this.a.length) R.fail("NoSuchElementException", null); return this.poll$0(); }
  remove$1(o) { const i = this.a.findIndex((x) => R.same(x, o)); if (i < 0) return false; this.mod++; const x = this.a.pop(); if (i < this.a.length) { this.down(i, x); if (this.a[i] === x) this.up(i, x); } return true; }
  peek$0() { return this.a.length ? this.a[0] : null; }
  element$0() { if (!this.a.length) R.fail("NoSuchElementException", null); return this.a[0]; }
  clear$0() { this.a = []; this.mod++; }
}; L.PriorityQueue.$i = [L.Queue]; L.PriorityQueue.$n = "PriorityQueue";

/* maps: each keeps entries as {k, v} objects */
class Entry extends L.Object {
  constructor(k, v) { super(); this.k = k; this.v = v; }
  getKey$0() { return this.k; } getValue$0() { return this.v; } setValue$1(v) { const o = this.v; this.v = v; return o; }
  toString$0() { return `${R.str(this.k)}=${R.str(this.v)}`; }
  equals$1(o) { return o instanceof Entry && R.same(this.k, o.k) && R.same(this.v, o.v); }
  hashCode$0() { return (this.k === null ? 0 : R.hashCode$0(this.k)) ^ (this.v === null ? 0 : R.hashCode$0(this.v)); }
}
Entry.$n = "Entry";
class MapView extends Coll { // keySet(), values(), entrySet(): live views of a map
  constructor(map, pick, kind) { super(); this.m = map; this.pick = pick; this.kind = kind; }
  get mod() { return this.m.mod; }
  *items() { for (const e of this.m.entries()) yield this.pick(e); }
  size$0() { return this.m.size$0(); }
  contains$1(o) { return this.kind === "keys" ? this.m.containsKey$1(o) : super.contains$1(o); }
  remove$1(o) { const e = [...this.m.entries()].find((x) => R.same(this.pick(x), o)); if (!e) return false; this.m.remove$1(e.k); return true; }
  add$1() { R.fail("UnsupportedOperationException", null); }
  clear$0() { this.m.clear$0(); }
  equals$1(o) { return o instanceof Coll && o.size$0() === this.size$0() && o.containsAll$1(this); }
  hashCode$0() { let h = 0; for (const x of this.items()) h = (h + (x === null ? 0 : R.hashCode$0(x))) | 0; return h; }
}
MapView.$i = [L.Set];
class MapBase extends L.Object {
  constructor() { super(); this.mod = 0; }
  $c(x) { if (x instanceof MapBase) this.putAll$1(x); return this; }
  get$1(k) { const e = this.find(k); return e ? e.v : null; }
  containsKey$1(k) { return !!this.find(k); }
  containsValue$1(v) { for (const e of this.entries()) if (R.same(e.v, v)) return true; return false; }
  getOrDefault$2(k, d) { const e = this.find(k); return e ? e.v : d; }
  put$2(k, v) { const e = this.find(k); if (e) { const o = e.v; e.v = v; return o; } this.insert(new Entry(k, v)); this.mod++; return null; }
  putIfAbsent$2(k, v) { const e = this.find(k); if (e && e.v !== null) return e.v; this.put$2(k, v); return null; }
  computeIfAbsent$2(k, f) { const e = this.find(k); if (e && e.v !== null) return e.v; const v = f.apply$1(k); if (v !== null) this.put$2(k, v); return v; }
  merge$3(k, v, f) { const e = this.find(k); const n = e && e.v !== null ? f.apply$2(e.v, v) : v; if (n === null) this.remove$1(k); else this.put$2(k, n); return n; }
  putAll$1(m) { for (const e of [...m.entries()]) this.put$2(e.k, e.v); }
  isEmpty$0() { return this.size$0() === 0; }
  keySet$0() { return new MapView(this, (e) => e.k, "keys"); }
  values$0() { return new MapView(this, (e) => e.v, "values"); }
  entrySet$0() { return new MapView(this, (e) => e, "entries"); }
  forEach$1(f) { for (const e of [...this.entries()]) f.accept$2(e.k, e.v); }
  toString$0() { return "{" + [...this.entries()].map((e) => `${R.str(e.k)}=${e.v === this ? "(this Map)" : R.str(e.v)}`).join(", ") + "}"; }
  equals$1(o) { return o instanceof MapBase && o.size$0() === this.size$0() && [...this.entries()].every((e) => { const x = o.find(e.k); return x && R.same(x.v, e.v); }); }
  hashCode$0() { let h = 0; for (const e of this.entries()) h = (h + e.hashCode$0()) | 0; return h; }
}
MapBase.$i = [L.Map];
L.HashMap = class extends MapBase {
  constructor() { super(); this.n = 0; this.t = new Array(16); }
  $c(x) { if (typeof x === "number") { let c = 1; while (c < x) c *= 2; this.t = new Array(c); return this; } return super.$c(x); }
  h(k) { if (k === null) return 0; const h = R.hashCode$0(k); return h ^ (h >>> 16); }
  find(k) { const b = this.t[this.h(k) & (this.t.length - 1)]; if (b) for (const e of b) if (R.same(e.k, k)) return e; return null; }
  insert(e) {
    const i = this.h(e.k) & (this.t.length - 1);
    (this.t[i] = this.t[i] || []).push(e);
    if (++this.n > this.t.length * 0.75) { const old = this.t; this.t = new Array(old.length * 2); for (const b of old) if (b) for (const x of b) { const j = this.h(x.k) & (this.t.length - 1); (this.t[j] = this.t[j] || []).push(x); } }
  }
  remove$1(k) { const b = this.t[this.h(k) & (this.t.length - 1)]; if (!b) return null; const i = b.findIndex((e) => R.same(e.k, k)); if (i < 0) return null; this.n--; this.mod++; return b.splice(i, 1)[0].v; }
  *entries() { for (const b of this.t) if (b) yield* b; }
  size$0() { return this.n; }
  clear$0() { this.t = new Array(this.t.length); this.n = 0; this.mod++; }
}; L.HashMap.$n = "HashMap";
L.LinkedHashMap = class extends L.HashMap {
  constructor() { super(); this.o = new Set(); }
  insert(e) { super.insert(e); this.o.add(e); }
  remove$1(k) { const e = this.find(k); if (e) this.o.delete(e); return super.remove$1(k); }
  entries() { return this.o.values(); }
  clear$0() { super.clear$0(); this.o.clear(); }
}; L.LinkedHashMap.$n = "LinkedHashMap";
L.TreeMap = class extends MapBase { // a sorted array of entries: the same answers as a red-black tree
  constructor() { super(); this.a = []; this.cmp = R.compareTo$1; }
  $c(x) { if (x && x.compare$2) this.cmp = cmpOf(x); else if (x) this.putAll$1(x); return this; }
  at(k) { let lo = 0, hi = this.a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (this.cmp(this.a[m].k, k) < 0) lo = m + 1; else hi = m; } return lo; }
  find(k) { if (k === null) R.fail("NullPointerException", "A TreeMap can't look up null"); const e = this.a[this.at(k)]; return e && this.cmp(e.k, k) === 0 ? e : null; }
  insert(e) { if (!this.a.length) this.cmp(e.k, e.k); this.a.splice(this.at(e.k), 0, e); }
  remove$1(k) { const i = this.at(k), e = this.a[i]; if (!e || this.cmp(e.k, k) !== 0) return null; this.a.splice(i, 1); this.mod++; return e.v; }
  entries() { return this.a.values(); }
  size$0() { return this.a.length; }
  clear$0() { this.a = []; this.mod++; }
  firstKey$0() { if (!this.a.length) R.fail("NoSuchElementException", null); return this.a[0].k; }
  lastKey$0() { if (!this.a.length) R.fail("NoSuchElementException", null); return this.a[this.a.length - 1].k; }
  floorEntry$1(k) { let i = this.at(k); if (!(this.a[i] && this.cmp(this.a[i].k, k) === 0)) i--; return this.a[i] || null; }
  ceilingEntry$1(k) { return this.a[this.at(k)] || null; }
  lowerKey$1(k) { const e = this.a[this.at(k) - 1]; return e ? e.k : null; }
  higherKey$1(k) { let i = this.at(k); if (this.a[i] && this.cmp(this.a[i].k, k) === 0) i++; return this.a[i] ? this.a[i].k : null; }
  floorKey$1(k) { const e = this.floorEntry$1(k); return e ? e.k : null; }
  ceilingKey$1(k) { const e = this.ceilingEntry$1(k); return e ? e.k : null; }
  firstEntry$0() { return this.a[0] || null; }
  lastEntry$0() { return this.a[this.a.length - 1] || null; }
  pollFirstEntry$0() { this.mod++; return this.a.shift() || null; }
}; L.TreeMap.$n = "TreeMap";
class SetBase extends Coll {
  $c(x) { if (x && typeof x === "object") this.addAll$1(x); return this; }
  get mod() { return this.m.mod; }
  *items() { for (const e of this.m.entries()) yield e.k; }
  size$0() { return this.m.size$0(); }
  contains$1(o) { return this.m.containsKey$1(o); }
  add$1(v) { if (this.m.containsKey$1(v)) return false; this.m.put$2(v, true); return true; }
  remove$1(v) { return this.m.remove$1(v) !== null; }
  clear$0() { this.m.clear$0(); }
  equals$1(o) { return o instanceof Coll && !(o instanceof ListBase) && o.size$0() === this.size$0() && o.containsAll$1(this); }
  hashCode$0() { let h = 0; for (const x of this.items()) h = (h + (x === null ? 0 : R.hashCode$0(x))) | 0; return h; }
}
SetBase.$i = [L.Set];
L.HashSet = class extends SetBase { constructor() { super(); this.m = new L.HashMap(); } $c(x) { if (x && typeof x === "object") { this.m.$c(Math.max(Math.trunc(x.size$0() / 0.75) + 1, 16)); } return super.$c(x); } }; L.HashSet.$n = "HashSet";
L.LinkedHashSet = class extends SetBase { constructor() { super(); this.m = new L.LinkedHashMap(); } }; L.LinkedHashSet.$n = "LinkedHashSet";
L.TreeSet = class extends SetBase {
  constructor() { super(); this.m = new L.TreeMap(); }
  $c(x) { if (x && x.compare$2) { this.m.$c(x); return this; } return super.$c(x); }
  first$0() { return this.m.firstKey$0(); } last$0() { return this.m.lastKey$0(); }
  floor$1(k) { return this.m.floorKey$1(k); } ceiling$1(k) { return this.m.ceilingKey$1(k); } lower$1(k) { return this.m.lowerKey$1(k); } higher$1(k) { return this.m.higherKey$1(k); }
  pollFirst$0() { const e = this.m.pollFirstEntry$0(); return e ? e.k : null; }
}; L.TreeSet.$n = "TreeSet";
L["Map$Entry"] = Entry;
const constMap = (pairs) => { const m = new L.LinkedHashMap(); for (let i = 0; i < pairs.length; i += 2) m.put$2(pairs[i], pairs[i + 1]); return m; };
for (let n = 0; n <= 6; n++) L.Map[`of$${2 * n}`] = (...xs) => constMap(xs);
L.Set.of$1 = (xs) => { const s = new L.LinkedHashSet(); for (const x of xs) if (!s.add$1(x)) R.fail("IllegalArgumentException", "duplicate element: " + R.str(x)); return s; };

L.Comparator = class { reversed$0() { return R.lam("compare$2", (a, b) => this.compare$2(b, a), L.Comparator); } thenComparing$1(o) { return R.lam("compare$2", (a, b) => this.compare$2(a, b) || o.compare$2(a, b), L.Comparator); } thenComparingInt$1(f) { return this.thenComparing$1(L.Comparator.comparingInt$1(f)); } };
L.Comparator.comparingInt$1 = (f) => R.lam("compare$2", (a, b) => cmp3(f.applyAsInt$1(a), f.applyAsInt$1(b)), L.Comparator);
L.Comparator.comparing$1 = (f) => R.lam("compare$2", (a, b) => R.compareTo$1(f.apply$1(a), f.apply$1(b)), L.Comparator);
L.Comparator.naturalOrder$0 = () => R.lam("compare$2", R.compareTo$1, L.Comparator);
L.Comparator.reverseOrder$0 = () => R.lam("compare$2", (a, b) => R.compareTo$1(b, a), L.Comparator);
["Runnable", "Function", "BiFunction", "Predicate", "Supplier", "Consumer", "BiConsumer", "UnaryOperator", "BinaryOperator", "IntBinaryOperator", "ToIntFunction"].forEach((n) => { L[n] = { [n]: class {} }[n]; });

L.Collections = {
  sort$1: (l) => l.sort$1(null), sort$2: (l, c) => l.sort$1(c), reverse$1: (l) => { l.a.reverse(); }, swap$3: (l, i, j) => { const t = l.get$1(i); l.set$2(i, l.get$1(j)); l.set$2(j, t); },
  max$1: (c) => all(c).reduce((a, b) => (R.compareTo$1(b, a) > 0 ? b : a)), min$1: (c) => all(c).reduce((a, b) => (R.compareTo$1(b, a) < 0 ? b : a)),
  shuffle$1: (l) => L.Collections.shuffle$2(l, new L.Random().$c()), shuffle$2: (l, r) => { for (let i = l.a.length; i > 1; i--) L.Collections.swap$3(l, i - 1, r.nextInt$1(i)); },
  reverseOrder$0: () => L.Comparator.reverseOrder$0(), frequency$2: (c, o) => all(c).filter((x) => R.same(x, o)).length, addAll$2: (c, xs) => { let ch = false; for (const x of xs) ch = c.add$1(x) || ch; return ch; }, emptyList$0: () => L.List.of$1([]), unmodifiableList$1: (l) => L.List.of$1(l.a),
  nCopies$2: (n, v) => L.List.of$1(new Array(n).fill(v)), binarySearch$2: (l, k) => bin(l.a, k),
};
const bin = (a, k, box = (x) => x) => { let lo = 0, hi = a.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1, c = R.compareTo$1(box(a[m]), k); if (c < 0) lo = m + 1; else if (c > 0) hi = m - 1; else return m; } return -(lo + 1); };
const boxes = { double: R.D, char: R.Ch };
const boxer = (a) => boxes[R.tagOf(a)] || ((x) => x);
const arrStr = (a) => (a === null ? "null" : "[" + Array.from(a, boxer(a)).map(R.str).join(", ") + "]");
const deep = (a) => (a === null ? "null" : "[" + Array.from(a, boxer(a)).map((x) => (x !== null && typeof x === "object" && R.isArr(x) ? deep(x) : R.str(x))).join(", ") + "]");
R.deep = deep;
const zero = (a) => { const t = R.tagOf(a); return t === "boolean" ? false : t === "long" ? 0n : TYPED[t] ? 0 : null; };
const copyRange = (a, i, j) => { if (i > j) R.fail("IllegalArgumentException", `${i} > ${j}`); if (i < 0 || i > a.length) R.fail("ArrayIndexOutOfBoundsException", `Index ${i} out of bounds for length ${a.length}`); const out = R.newArr(R.tagOf(a), [j - i]); const z = zero(a); for (let k = i; k < j; k++) out[k - i] = k < a.length ? a[k] : z; return out; };
const eqArr = (a, b) => { if (a === null || b === null) return a === b; if (a.length !== b.length) return false; const x = boxer(a), y = boxer(b); for (let i = 0; i < a.length; i++) if (!R.same(x(a[i]), y(b[i]))) return false; return true; };
const deepEq = (a, b) => (a !== null && b !== null && typeof a === "object" && typeof b === "object" && R.isArr(a) && R.isArr(b) ? a.length === b.length && Array.from(a, boxer(a)).every((x, i) => deepEq(x, boxer(b)(b[i]))) : R.same(a, b));
const range3 = (a, i, j) => { if (i > j) R.fail("IllegalArgumentException", `fromIndex(${i}) > toIndex(${j})`); if (i < 0 || j > a.length) R.fail("ArrayIndexOutOfBoundsException", `Array index out of range: ${i < 0 ? i : j}`); };
L.Arrays = {
  toString$1: arrStr, deepToString$1: deep, equals$2: eqArr, deepEquals$2: deepEq, hashCode$1: (a) => (a === null ? 0 : hashAll(Array.from(a, boxer(a)))),
  sort$1: (a) => { if (ArrayBuffer.isView(a)) a.sort(); else stable(a, R.compareTo$1); },
  sort$2: (a, c) => stable(a, cmpOf(c)),
  sort$3: (a, i, j) => { range3(a, i, j); const s = Array.from(a.slice(i, j)); stable(s, (x, y) => R.compareTo$1(boxer(a)(x), boxer(a)(y))); s.forEach((x, k) => { a[i + k] = x; }); },
  fill$2: (a, v) => { a.fill(TYPED[R.tagOf(a)] ? R.unboxAny(v) : v); }, fill$4: (a, i, j, v) => { range3(a, i, j); a.fill(TYPED[R.tagOf(a)] ? R.unboxAny(v) : v, i, j); },
  copyOf$2: (a, n) => { if (n < 0) R.fail("NegativeArraySizeException", String(n)); return copyRange(a, 0, n); }, copyOfRange$3: copyRange,
  asList$1: (xs) => fixedList(xs), binarySearch$2: (a, k) => bin(a, k, boxer(a)),
};
L.Random = class extends L.Object { // the same numbers as java.util.Random for the same seed
  $c(seed) { this.s = ((seed === undefined ? BigInt(Math.floor(Math.random() * 2 ** 48)) : seed) ^ 0x5DEECE66Dn) & ((1n << 48n) - 1n); return this; }
  next(bits) { this.s = (this.s * 0x5DEECE66Dn + 0xBn) & ((1n << 48n) - 1n); return Number(BigInt.asIntN(32, this.s >> BigInt(48 - bits))); }
  nextInt$0() { return this.next(32); }
  nextInt$1(n) { if (n <= 0) R.fail("IllegalArgumentException", "bound must be positive"); let r = this.next(31); const m = n - 1; if ((n & m) === 0) return Number((BigInt(n) * BigInt(r)) >> 31n); for (let u = r; ((u - (r = u % n) + m) | 0) < 0; u = this.next(31)); return r; }
  nextInt$2(a, b) { if (a >= b) R.fail("IllegalArgumentException", "bound must be greater than origin"); return a + this.nextInt$1(b - a); }
  nextDouble$0() { return (this.next(26) * 2 ** 27 + this.next(27)) / 2 ** 53; }
  nextBoolean$0() { return this.next(1) !== 0; }
};
L.Scanner = class extends L.Object {};

for (const c of [L.ArrayList, L.LinkedList, L.ArrayDeque, L.Stack, L.PriorityQueue, L.HashMap, L.LinkedHashMap, L.TreeMap, L.HashSet, L.LinkedHashSet, L.TreeSet]) c.prototype.constructor = c;

/* ---------- what the compiler may use ---------- */
const box = (n, extra) => `class ${n} extends Number implements Comparable<${n}> { ${extra} int intValue(); double doubleValue(); long longValue(); int compareTo(${n} o); }`;
const DECLARATIONS = `
class Object { boolean equals(Object o); int hashCode(); String toString(); }
interface Comparable<T> { int compareTo(T o); }
interface CharSequence { int length(); char charAt(int i); }
class Number { }
class Viz { static void draw(Object label); static void draw(); }
class String implements Comparable<String>, CharSequence {
  String(); String(String s); String(char[] a); String(char[] a, int i, int n);
  int length(); char charAt(int i); boolean isEmpty(); boolean isBlank(); String substring(int a); String substring(int a, int b);
  int indexOf(char c); int indexOf(String s); int indexOf(char c, int i); int indexOf(String s, int i); int lastIndexOf(char c); int lastIndexOf(String s);
  boolean contains(CharSequence s); boolean startsWith(String s); boolean endsWith(String s); boolean equalsIgnoreCase(String s); int compareToIgnoreCase(String s);
  String toLowerCase(); String toUpperCase(); String trim(); String strip(); String concat(String s); String repeat(int n);
  String replace(char a, char b); String replace(CharSequence a, CharSequence b); String replaceAll(String a, String b); boolean matches(String a);
  String[] split(String a); char[] toCharArray(); int compareTo(String s);
  static String valueOf(Object o); static String valueOf(char[] a); static String join(CharSequence sep, Iterable<?> xs); static String join(CharSequence sep, CharSequence... xs); static String format(String f, Object... xs);
}
class StringBuilder implements CharSequence {
  StringBuilder(); StringBuilder(String s); StringBuilder(int n);
  StringBuilder append(Object o); int length(); char charAt(int i); StringBuilder reverse(); StringBuilder insert(int i, Object o); StringBuilder deleteCharAt(int i); StringBuilder delete(int i, int j); String substring(int i); String substring(int i, int j); int indexOf(String s);
  void setLength(int n); void setCharAt(int i, char c); boolean isEmpty();
}
${box("Integer", "static final int MAX_VALUE; static final int MIN_VALUE; static final int SIZE; static int parseInt(String s); static int parseInt(String s, int r); static Integer valueOf(int v); static Integer valueOf(String s); static String toString(int v); static String toString(int v, int r); static String toBinaryString(int v); static String toHexString(int v); static int compare(int a, int b); static int max(int a, int b); static int min(int a, int b); static int sum(int a, int b); static int bitCount(int a); static int signum(int a); static int numberOfTrailingZeros(int a); static int numberOfLeadingZeros(int a); static int hashCode(int a);")}
${box("Long", "static final long MAX_VALUE; static final long MIN_VALUE; static long parseLong(String s); static Long valueOf(long v); static String toString(long v); static String toBinaryString(long v); static int compare(long a, long b); static long max(long a, long b); static long min(long a, long b); static int bitCount(long a); static int numberOfTrailingZeros(long a);")}
class Double extends Number implements Comparable<Double> { static final double MAX_VALUE; static final double MIN_VALUE; static final double POSITIVE_INFINITY; static final double NEGATIVE_INFINITY; static final double NaN; static double parseDouble(String s); static Double valueOf(double v); static String toString(double v); static int compare(double a, double b); static boolean isNaN(double v); static boolean isInfinite(double v); static double max(double a, double b); static double min(double a, double b); static double sum(double a, double b); double doubleValue(); int intValue(); int compareTo(Double o); }
class Boolean implements Comparable<Boolean> { static final Boolean TRUE; static final Boolean FALSE; static boolean parseBoolean(String s); static String toString(boolean b); static Boolean valueOf(boolean b); static int compare(boolean a, boolean b); boolean booleanValue(); int compareTo(Boolean o); }
class Character implements Comparable<Character> { static boolean isDigit(char c); static boolean isLetter(char c); static boolean isLetterOrDigit(char c); static boolean isAlphabetic(int c); static boolean isUpperCase(char c); static boolean isLowerCase(char c); static boolean isWhitespace(char c); static char toUpperCase(char c); static char toLowerCase(char c); static String toString(char c); static Character valueOf(char c); static int compare(char a, char b); static int getNumericValue(char c); char charValue(); int compareTo(Character o); }
class Math { static final double PI; static final double E;
  static int abs(int x); static long abs(long x); static double abs(double x); static int max(int a, int b); static long max(long a, long b); static double max(double a, double b); static int min(int a, int b); static long min(long a, long b); static double min(double a, double b);
  static double pow(double a, double b); static double sqrt(double x); static double cbrt(double x); static double floor(double x); static double ceil(double x); static long round(double x); static double log(double x); static double log10(double x); static double exp(double x); static double sin(double x); static double cos(double x); static double tan(double x); static double atan2(double a, double b); static double hypot(double a, double b); static double random(); static double signum(double x);
  static int floorMod(int a, int b); static int floorMod(long a, int b); static long floorMod(long a, long b); static int floorDiv(int a, int b); static int addExact(int a, int b); static int multiplyExact(int a, int b); static int toIntExact(long a); }
class System { static long nanoTime(); static long currentTimeMillis(); static int identityHashCode(Object o); static String lineSeparator(); static void arraycopy(Object a, int i, Object b, int j, int n); }
class Objects { static boolean equals(Object a, Object b); static int hash(Object... xs); static int hashCode(Object o); static String toString(Object o); static <T> T requireNonNull(T o); static boolean isNull(Object o); static boolean nonNull(Object o); }
class Throwable { Throwable(); Throwable(String m); Throwable(Throwable c); Throwable(String m, Throwable c); String getMessage(); Throwable getCause(); void printStackTrace(); }
${Object.entries(EXC).map(([n, s]) => `class ${n} extends ${s} { ${n}(); ${n}(String m); ${n}(Throwable c); ${n}(String m, Throwable c); }`).join("\n")}

interface Runnable { void run(); }
interface Function<T, R> { R apply(T t); }
interface BiFunction<T, U, R> { R apply(T t, U u); }
interface UnaryOperator<T> { T apply(T t); }
interface BinaryOperator<T> { T apply(T t, T u); }
interface IntBinaryOperator { int applyAsInt(int a, int b); }
interface ToIntFunction<T> { int applyAsInt(T t); }
interface Predicate<T> { boolean test(T t); }
interface Supplier<T> { T get(); }
interface Consumer<T> { void accept(T t); }
interface BiConsumer<T, U> { void accept(T t, U u); }
interface Comparator<T> { int compare(T a, T b); default Comparator<T> reversed(); default Comparator<T> thenComparing(Comparator<T> o); default Comparator<T> thenComparingInt(ToIntFunction<T> f);
  static <A> Comparator<A> comparingInt(ToIntFunction<A> f); static <A, B> Comparator<A> comparing(Function<A, B> f); static <A> Comparator<A> naturalOrder(); static <A> Comparator<A> reverseOrder(); }

interface Iterator<E> { boolean hasNext(); E next(); default void remove(); }
interface Iterable<E> { Iterator<E> iterator(); default void forEach(Consumer<E> f); }
interface Collection<E> extends Iterable<E> { int size(); boolean isEmpty(); boolean contains(Object o); boolean add(E e); void clear(); boolean addAll(Collection<? extends E> c); boolean containsAll(Collection<?> c); boolean removeAll(Collection<?> c); boolean retainAll(Collection<?> c); boolean removeIf(Predicate<E> p); Object[] toArray(); <T> T[] toArray(T[] a); }
interface List<E> extends Collection<E> { E get(int i); E set(int i, E e); void add(int i, E e); E remove(int i); boolean remove(Object o); int indexOf(Object o); int lastIndexOf(Object o); void sort(Comparator<? super E> c); List<E> subList(int a, int b); void replaceAll(UnaryOperator<E> f); E getFirst(); E getLast(); E removeFirst(); E removeLast(); void addFirst(E e); void addLast(E e); static <A> List<A> of(A... xs); }
interface Set<E> extends Collection<E> { boolean remove(Object o); static <A> Set<A> of(A... xs); }
interface Queue<E> extends Collection<E> { boolean offer(E e); E poll(); E peek(); E remove(); boolean remove(Object o); E element(); }
interface Deque<E> extends Queue<E> { void addFirst(E e); void addLast(E e); E removeFirst(); E removeLast(); E getFirst(); E getLast(); boolean offerFirst(E e); boolean offerLast(E e); E pollFirst(); E pollLast(); E peekFirst(); E peekLast(); void push(E e); E pop(); Iterator<E> descendingIterator(); }
class ArrayList<E> implements List<E> { ArrayList(); ArrayList(int n); ArrayList(Collection<? extends E> c); }
class LinkedList<E> implements List<E>, Deque<E> { LinkedList(); LinkedList(Collection<? extends E> c); }
class ArrayDeque<E> implements Deque<E> { ArrayDeque(); ArrayDeque(int n); ArrayDeque(Collection<? extends E> c); }
class Stack<E> implements List<E> { Stack(); E push(E e); E pop(); E peek(); boolean empty(); int search(Object o); }
class PriorityQueue<E> implements Queue<E> { PriorityQueue(); PriorityQueue(int n); PriorityQueue(Comparator<? super E> c); PriorityQueue(int n, Comparator<? super E> c); PriorityQueue(Collection<? extends E> c); }
class HashSet<E> implements Set<E> { HashSet(); HashSet(int n); HashSet(Collection<? extends E> c); }
class LinkedHashSet<E> implements Set<E> { LinkedHashSet(); LinkedHashSet(Collection<? extends E> c); }
class TreeSet<E> implements Set<E> { TreeSet(); TreeSet(Comparator<? super E> c); TreeSet(Collection<? extends E> c); E first(); E last(); E floor(E e); E ceiling(E e); E lower(E e); E higher(E e); E pollFirst(); }
interface Map$Entry<K, V> { K getKey(); V getValue(); V setValue(V v); }
interface Map<K, V> { V get(Object k); V put(K k, V v); boolean containsKey(Object k); boolean containsValue(Object v); V getOrDefault(Object k, V d); V putIfAbsent(K k, V v); V computeIfAbsent(K k, Function<K, V> f); V merge(K k, V v, BiFunction<V, V, V> f); void putAll(Map<? extends K, ? extends V> m); V remove(Object k); int size(); boolean isEmpty(); void clear(); Set<K> keySet(); Collection<V> values(); Set<Map.Entry<K, V>> entrySet(); void forEach(BiConsumer<K, V> f);
  static <A, B> Map<A, B> of(); ${[1, 2, 3, 4, 5, 6].map((n) => `static <A, B> Map<A, B> of(${Array.from({ length: n }, (_, i) => `A k${i}, B v${i}`).join(", ")});`).join(" ")} }
class HashMap<K, V> implements Map<K, V> { HashMap(); HashMap(int n); HashMap(Map<? extends K, ? extends V> m); }
class LinkedHashMap<K, V> implements Map<K, V> { LinkedHashMap(); LinkedHashMap(Map<? extends K, ? extends V> m); }
class TreeMap<K, V> implements Map<K, V> { TreeMap(); TreeMap(Comparator<? super K> c); TreeMap(Map<? extends K, ? extends V> m); K firstKey(); K lastKey(); K floorKey(K k); K ceilingKey(K k); K lowerKey(K k); K higherKey(K k); Map.Entry<K, V> floorEntry(K k); Map.Entry<K, V> ceilingEntry(K k); Map.Entry<K, V> firstEntry(); Map.Entry<K, V> lastEntry(); Map.Entry<K, V> pollFirstEntry(); }
class Collections { static <T> void sort(List<T> l); static <T> void sort(List<T> l, Comparator<? super T> c); static void reverse(List<?> l); static void swap(List<?> l, int i, int j); static <T> T max(Collection<T> c); static <T> T min(Collection<T> c); static void shuffle(List<?> l); static void shuffle(List<?> l, Random r); static <T> Comparator<T> reverseOrder(); static int frequency(Collection<?> c, Object o); static <T> boolean addAll(Collection<T> c, T... xs); static <T> List<T> emptyList(); static <T> List<T> unmodifiableList(List<T> l); static <T> List<T> nCopies(int n, T v); static <T> int binarySearch(List<T> l, T k); }
class Arrays { ${["int[]", "double[]", "char[]", "long[]", "boolean[]", "Object[]"].map((t) => { const e = t.slice(0, -2); return `static String toString(${t} a); static boolean equals(${t} a, ${t} b); static int hashCode(${t} a); ${e === "boolean" ? "" : `static void sort(${t} a); static void sort(${t} a, int i, int j); static int binarySearch(${t} a, ${e} k);`} static void fill(${t} a, ${e} v); static void fill(${t} a, int i, int j, ${e} v); ${e === "Object" ? "" : `static ${t} copyOf(${t} a, int n); static ${t} copyOfRange(${t} a, int i, int j);`}`; }).join("\n")}
  static <T> T[] copyOf(T[] a, int n); static <T> T[] copyOfRange(T[] a, int i, int j); static <T> void sort(T[] a, Comparator<? super T> c); static String deepToString(Object[] a); static boolean deepEquals(Object[] a, Object[] b); static <T> List<T> asList(T... xs); }
class Random { Random(); Random(long seed); int nextInt(); int nextInt(int n); int nextInt(int a, int b); double nextDouble(); boolean nextBoolean(); }
class Scanner { Scanner(Object o); }
`;

const api = { L, R, DECLARATIONS };
if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JavaLib = api;
})(typeof self !== "undefined" ? self : this);

/* MiniJava: runs a teaching subset of Java inside the page, with no server.

   const prog = MiniJava.compile(source);            // throws JavaError {message, line}
   prog.methods                                      // [{name, params: [{name, type}], returns, line}]
   const r = prog.run("contains", [arr, 7], {trace: true});
   r.value, r.out, r.hits[line], r.steps, r.trace, r.error

   Supported: methods, int long double boolean char String, arrays (any depth), if / while / do / for /
   for-each, break, continue, return, recursion, casts, the usual operators, Math.*, System.out.print /
   println, System.nanoTime, a few String methods, Integer.parseInt, Character.isDigit / isLetter, throw new XException("text"). Classes with fields, constructors, methods, `this`,
   null, overloading by arguments and toString(), static fields. Methods and variables may stand outside any class.
   Not supported: inheritance, interfaces, generics, switch, catching exceptions, lambdas.
   `private` is accepted but not enforced.

   r.trace holds one snapshot per executed line, taken just BEFORE the line runs, so a page can step
   forwards and backwards. r.final is the state when the method ended. r.hits[line] is how many times
   the line ran. A snapshot's `heap` lists every object created so far; `live` is false once nothing
   leads to it. Pass {quiet: ["Node"]} to run the constructors and methods of a class without stopping. */
(function (root) {
"use strict";

class JavaError extends Error {
  constructor(message, line, kind) { super(message); this.line = line; this.kind = kind || "compile"; }
}
const fail = (msg, line) => { throw new JavaError(msg, line, "compile"); };
const crash = (msg, line) => { throw new JavaError(msg, line, "runtime"); };

/* ---------- tokens ---------- */
const TOKEN = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|("(?:[^"\\\n]|\\.)*")|('(?:[^'\\\n]|\\.)')|(0[bB][01][01_]*|\d[\d_]*\.\d+(?:[eE][+-]?\d+)?[dDfF]?|\d[\d_]*[eE][+-]?\d+|\d[\d_]*[dDfF]|\d[\d_]*[lL]?)|([A-Za-z_$][\w$]*)|(>>>=|<<=|>>=|>>>|\+\+|--|&&|\|\||<<|>>|[=!<>+\-*\/%&|^]=|[-+*\/%=<>!&|^~?:;,.(){}\[\]@])/y;
const ESC = {n: "\n", t: "\t", r: "\r", "0": "\0", "\\": "\\", "'": "'", '"': '"'};
const unescape = s => s.replace(/\\(.)/g, (_, c) => c in ESC ? ESC[c] : c);

function tokenize(src) {
  const toks = []; let line = 1, at = 0;
  while (at < src.length) {
    TOKEN.lastIndex = at;
    const m = TOKEN.exec(src);
    if (!m) fail(`I don't understand this character: ${src[at]}`, line);
    const [text, str, chr, num, id, op] = m;
    if (str) toks.push({k: "str", v: unescape(str.slice(1, -1)), line});
    else if (chr) toks.push({k: "char", v: unescape(chr.slice(1, -1)).charCodeAt(0), line});
    else if (num) toks.push({k: "num", v: /^0b/i.test(num) ? String(parseInt(num.slice(2).replace(/_/g, ""), 2)) : num.replace(/_/g, ""), line});
    else if (id) toks.push({k: "id", v: id, line});
    else if (op) toks.push({k: "op", v: op, line});
    for (const c of text) if (c === "\n") line++;
    at += text.length;
  }
  toks.push({k: "end", v: "the end of the code", line});
  return toks;
}

/* ---------- parser: source to tree ---------- */
const PRIM = new Set(["int", "long", "double", "boolean", "char"]);
const MODS = new Set(["public", "private", "protected", "static", "final"]);
const STATEMENT = new Set(["for", "while", "if", "do", "return", "break", "continue", "else", "new", "this", "null", "true", "false", "switch", "try", "throw", "class"]);
const LEVELS = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>", ">>>"], ["+", "-"], ["*", "/", "%"]];

function parse(src) {
  const T = tokenize(src); let p = 0;
  const peek = (v, o = 0) => T[p + o] && T[p + o].v === v && T[p + o].k !== "str" && T[p + o].k !== "char";
  const take = v => peek(v) ? T[p++] : null;
  const need = (v, why) => take(v) || fail(`Expected ${v} ${why || ""} but found ${T[p].v}`.replace(/ +/g, " "), (T[p - 1] || T[p]).line);
  const name = why => T[p].k === "id" ? T[p++].v : fail(`Expected ${why} but found ${T[p].v}`, T[p].line);
  /* does a declaration start here? `int x`, `Node n`, `Node[] a` */
  const isType = o => { if (T[p + o].k !== "id" || STATEMENT.has(T[p + o].v)) return false; if (PRIM.has(T[p + o].v) || T[p + o].v === "var") return true; let q = p + o + 1; while (T[q].v === "[" && T[q + 1].v === "]") q += 2; return T[q].k === "id"; };
  function type() {
    let t = name("a type");
    if (peek("<")) fail(`Generic types such as ${t}<...> aren't available here`, T[p].line);
    while (peek("[") && peek("]", 1)) { p += 2; t += "[]"; }
    return t;
  }
  const isClass = () => { let q = p; while (MODS.has(T[q].v)) q++; return T[q].v === "class" && T[q].k === "id"; };
  const statics = [];
  function program() {
    const out = {methods: [], classes: [], statics};
    while (take("import")) while (!take(";")) p++;
    while (T[p].k !== "end") {
      if (isClass()) classBody(out); else { const m = member(null); if (m) out.methods.push(m); }
    }
    if (!out.methods.length && !out.classes.length) fail("Write at least one method", 1);
    /* one class that holds nothing but static methods is only a wrapper: its methods can be called directly */
    for (const c of out.classes) for (const m of c.methods) if (m.fixed) out.methods.push(m);
    return out;
  }
  function classBody(out) {
    while (MODS.has(T[p].v)) p++;
    const line = need("class").line, c = {name: name("a class name"), fields: [], ctors: [], methods: [], line};
    if (["extends", "implements"].includes(T[p].v)) fail(`${T[p].v} isn't available here`, T[p].line);
    if (peek("<")) fail("Generic classes aren't available here", T[p].line);
    need("{", "after the class name"); out.classes.push(c);
    while (!peek("}")) {
      if (T[p].k === "end") fail(`The class ${c.name} is never closed. Add the missing }`, line);
      if (take(";")) continue;
      if (isClass()) classBody(out); else member(c);
    }
    p++;
  }
  /* a method, a constructor or a field; c is the class it belongs to, or null outside any class */
  function member(c) {
    let fixed = !c; while (MODS.has(T[p].v)) { if (T[p].v === "static") fixed = true; p++; }
    const line = T[p].line;
    if (STATEMENT.has(T[p].v)) fail("Statements have to be inside a method", line);
    if (["interface", "enum", "abstract"].includes(T[p].v)) fail(`${T[p].v} isn't available here`, line);
    if (c && T[p].v === c.name && peek("(", 1)) { p++; const m = {name: c.name, returns: "void", params: params(), body: null, line, ctor: true, owner: c.name}; m.body = block(); c.ctors.push(m); return m; }
    const type1 = type(), id = name(c ? "a name for the field or method" : "a method name");
    if (peek("(")) {
      const m = {name: id, returns: type1, params: params(), body: null, line, fixed, owner: c && c.name};
      if (!peek("{")) fail(`Expected { to start the body of ${id}`, T[p - 1].line);
      m.body = block(); if (c) c.methods.push(m); return m;
    }
    if (!c && !["=", ";", ",", "["].includes(T[p].v)) fail(`Expected ( after the method name but found ${T[p].v}`, T[p - 1].line);
    let n = id;
    for (;;) { let tt = type1; while (take("[")) { need("]"); tt += "[]"; } (fixed ? statics : c.fields).push({name: n, type: tt, line, init: take("=") ? (peek("{") ? arrayLit(tt) : expr()) : null}); if (!take(",")) break; n = name("a field name"); }
    need(";", c ? "after the field" : "after the variable"); return null;
  }
  function params() {
    const list = []; need("(", "after the name");
    if (!peek(")")) do { take("final"); const t = type(); let n = name("a parameter name"), tt = t; while (take("[")) { need("]"); tt += "[]"; } list.push({type: tt, name: n}); } while (take(","));
    need(")", "after the parameters"); return list;
  }
  function block() {
    const line = need("{").line, body = [];
    while (!peek("}")) { if (T[p].k === "end") fail("A { is never closed. Add the missing }", line); body.push(statement()); }
    p++;
    return {k: "block", body, line};
  }
  function declaration() {
    take("final");
    const line = T[p].line, t = type(), vars = [];
    do {
      let tt = t; const n = name("a variable name");
      while (take("[")) { need("]"); tt += "[]"; }
      vars.push({type: tt, name: n, init: take("=") ? (peek("{") ? arrayLit(tt) : expr()) : null});
    } while (take(","));
    return {k: "decl", vars, line};
  }
  function statement() {
    const t = T[p], line = t.line;
    if (peek("{")) return block();
    if (take(";")) return {k: "block", body: [], line};
    if (take("if")) {
      need("(", "after if"); const test = expr(); need(")", "after the condition");
      const yes = statement(), no = take("else") ? statement() : null;
      return {k: "if", test, yes, no, line};
    }
    if (take("while")) { need("(", "after while"); const test = expr(); need(")", "after the condition"); return {k: "for", init: null, test, step: [], body: statement(), line}; }
    if (take("do")) {
      const body = statement(), at = T[p].line; need("while", "after the do block"); need("("); const test = expr(); need(")"); need(";", "at the end of do ... while");
      return {k: "do", test, body, line: at};
    }
    if (take("for")) {
      need("(", "after for");
      if (isType(0) || peek("final")) {
        const save = p; take("final"); const vt = type();
        if (T[p].k === "id" && peek(":", 1)) { const vn = T[p].v; p += 2; const over = expr(); need(")"); return {k: "each", type: vt, name: vn, over, body: statement(), line}; }
        p = save;
      }
      let init = null;
      if (!peek(";")) { if (isType(0) || peek("final")) init = declaration(); else { init = {k: "exprs", list: [expr()], line}; while (take(",")) init.list.push(expr()); } }
      need(";", "in the for loop"); const test = peek(";") ? null : expr(); need(";", "in the for loop");
      const step = []; if (!peek(")")) do step.push(expr()); while (take(","));
      need(")", "to finish the for loop header");
      return {k: "for", init, test, step, body: statement(), line};
    }
    if (take("return")) { const value = peek(";") ? null : expr(); need(";", "after return"); return {k: "return", value, line}; }
    if (take("break")) { need(";", "after break"); return {k: "break", line}; }
    if (take("continue")) { need(";", "after continue"); return {k: "continue", line}; }
    if (take("throw")) {
      need("new", "after throw"); const name = T[p++].v; need("(", `after ${name}`);
      const value = peek(")") ? null : expr(); need(")", "to close the exception"); need(";", "after throw");
      if (!/^\w+Exception$/.test(name)) fail(`${name} isn't an exception. Try RuntimeException`, line);
      return {k: "throw", name, value, line};
    }
    if (["switch", "try", "class"].includes(t.v) && t.k === "id") fail(`${t.v} isn't available here`, line);
    if (t.k === "id" && peek("<", 1) && T[p + 2].k === "id" && peek(">", 3)) fail("Generic types aren't available here", line);
    if (isType(0) || peek("final")) { const d = declaration(); need(";", "at the end of the line"); return d; }
    const e = expr(); need(";", "at the end of the line");
    if (!["assign", "inc", "call", "newobj"].includes(e.k)) fail("This line doesn't do anything. Did you mean to assign it or call a method?", line);
    return {k: "expr", e, line};
  }
  function arrayLit(t) {
    const line = need("{").line, items = [], inner = t.replace(/\[\]$/, "");
    if (inner === t) fail("Only an array can be set with { }", line);
    while (!peek("}")) { items.push(peek("{") ? arrayLit(inner) : expr()); if (!take(",")) break; }
    need("}", "after the array values");
    return {k: "arrlit", type: t, items, line};
  }
  function expr() {
    const left = ternary(), t = T[p];
    if (t.k === "op" && /^(=|[-+*\/%&|^]=|<<=|>>=|>>>=)$/.test(t.v)) {
      p++;
      if (!["var", "index", "field"].includes(left.k)) fail("Only a variable, a field or an array element can be on the left of =", t.line);
      return {k: "assign", op: t.v.slice(0, -1), target: left, value: expr(), line: t.line};
    }
    return left;
  }
  function ternary() {
    const test = binary(0);
    if (!take("?")) return test;
    const yes = ternary(); need(":", "in the ? : expression");
    return {k: "cond", test, yes, no: ternary(), line: test.line};
  }
  function binary(level) {
    if (level === LEVELS.length) return unary();
    let left = binary(level + 1);
    while (T[p].k === "op" && LEVELS[level].includes(T[p].v)) { const t = T[p++]; left = {k: "bin", op: t.v, a: left, b: binary(level + 1), line: t.line}; }
    return left;
  }
  function unary() {
    const t = T[p];
    if (t.k === "op") {
      if (t.v === "++" || t.v === "--") { p++; return {k: "inc", op: t.v[0], target: lvalue(unary(), t), prefix: true, line: t.line}; }
      if (["-", "+", "!", "~"].includes(t.v)) { p++; return {k: "un", op: t.v, a: unary(), line: t.line}; }
      if (t.v === "(" && T[p + 1].k === "id" && PRIM.has(T[p + 1].v) && peek(")", 2)) { p += 3; return {k: "cast", type: T[p - 2].v, a: unary(), line: t.line}; }
    }
    return postfix(primary());
  }
  const lvalue = (e, t) => ["var", "index", "field"].includes(e.k) ? e : fail(`${t.v} needs a variable`, t.line);
  function args() { const list = []; need("("); if (!peek(")")) do list.push(expr()); while (take(",")); need(")", "after the arguments"); return list; }
  function postfix(e) {
    for (;;) {
      const t = T[p];
      if (take("[")) { const i = expr(); need("]", "after the index"); e = {k: "index", arr: e, i, line: t.line}; }
      else if (take(".")) { const f = name("a name after the dot"); e = peek("(") ? {k: "call", on: e, name: f, args: args(), line: t.line} : {k: "field", on: e, name: f, line: t.line}; }
      else if (peek("++") || peek("--")) { p++; e = {k: "inc", op: t.v[0], target: lvalue(e, t), prefix: false, line: t.line}; }
      else return e;
    }
  }
  function primary() {
    const t = T[p++], line = t.line;
    if (t.k === "num") {
      if (/[lL]$/.test(t.v)) return {k: "lit", type: "long", v: Number(t.v.slice(0, -1)), line};
      if (/[.eEdDfF]/.test(t.v)) return {k: "lit", type: "double", v: parseFloat(t.v), line};
      const v = Number(t.v); if (v > 2147483648) fail(`${t.v} is too big for an int. Add an L to make it a long`, line);
      return {k: "lit", type: "int", v, line};
    }
    if (t.k === "str") return {k: "lit", type: "String", v: t.v, line};
    if (t.k === "char") return {k: "lit", type: "char", v: t.v, line};
    if (t.k === "op" && t.v === "(") { const e = expr(); need(")", "to close the ("); return e; }
    if (t.k === "id") {
      if (t.v === "true" || t.v === "false") return {k: "lit", type: "boolean", v: t.v === "true", line};
      if (t.v === "this") return {k: "this", line};
      if (t.v === "null") return {k: "lit", type: "null", v: null, line};
      if (t.v === "new") {
        let ty = name("a type after new"); const dims = [];
        if (peek("<")) fail("Generic types aren't available here", line);
        if (peek("(")) return {k: "newobj", type: ty, args: args(), line};
        if (peek("[") && peek("]", 1)) { while (take("[")) { need("]"); ty += "[]"; } return arrayLit(ty); }
        if (!peek("[")) fail(`Expected ( after new ${ty}`, line);
        while (peek("[") && !peek("]", 1)) { p++; dims.push(expr()); need("]"); ty += "[]"; }
        while (take("[")) { need("]"); ty += "[]"; }
        return {k: "newarr", type: ty, dims, line};
      }
      if (peek("(")) return {k: "call", on: null, name: t.v, args: args(), line};
      return {k: "var", name: t.v, line};
    }
    return fail(`Unexpected ${t.v}`, line);
  }
  return program();
}

/* ---------- values ---------- */
let nextId = 1;
class JObject { constructor(cls) { this.cls = cls; this.f = {}; this.id = nextId++; } }
const ZERO = {int: 0, long: 0, double: 0, char: 0, boolean: false};
class JArray { constructor(type, a) { this.type = type; this.a = a; this.id = nextId++; } }
const fresh = (elem, n) => elem === "int" ? new Int32Array(n) : elem === "double" ? new Float64Array(n)
  : new Array(n).fill(elem === "boolean" ? false : elem === "long" || elem === "char" ? 0 : null);
const NUM = {char: 1, int: 2, long: 3, double: 4};
const SAFE = Number.MAX_SAFE_INTEGER;
function big(v, line) { if (v > SAFE || v < -SAFE) crash("This long is too big for the book's Java sandbox (it stops at about 9 quadrillion)", line); return v; }
function doubleText(v) {
  if (Number.isNaN(v)) return "NaN";
  if (!Number.isFinite(v)) return v > 0 ? "Infinity" : "-Infinity";
  if (v === 0) return Object.is(v, -0) ? "-0.0" : "0.0";
  const m = Math.abs(v);
  if (m >= 1e-3 && m < 1e7) return Number.isInteger(v) ? v + ".0" : String(v);
  let [d, e] = v.toExponential().split("e"); if (!d.includes(".")) d += ".0";
  return d + "E" + Number(e);
}
function text(v, type) {
  if (v === null || v === undefined) return "null";
  if (type === "char") return String.fromCharCode(v);
  if (type === "double") return doubleText(v);
  if (v instanceof JArray) return v.type.replace("[]", "") + "[]@" + (4096 + v.id).toString(16);
  if (v instanceof JObject) return v.cls.name + "@" + (4096 + v.id).toString(16);
  return String(v);
}
/* the words for an expression, used in null messages: head.next */
const words = e => e.k === "var" ? e.name : e.k === "this" ? "this" : e.k === "field" ? words(e.on) + "." + e.name : e.k === "index" ? words(e.arr) + "[…]" : e.k === "call" ? (e.on ? words(e.on) + "." : "") + e.name + "()" : "this value";

/* ---------- compiler: tree to closures. Every closure takes (frame, ctx). ---------- */
const BREAK = 1, CONTINUE = 2, RETURN = 3;
const MATH1 = {sqrt: Math.sqrt, floor: Math.floor, ceil: Math.ceil, log: Math.log, log10: Math.log10, exp: Math.exp, sin: Math.sin, cos: Math.cos};

function compile(src) {
  const program = parse(src), tree = program.methods, methods = new Map(), classes = new Map(), lineCount = src.split("\n").length;
  const signature = m => m.name + "(" + m.params.map(q => q.type).join(", ") + ")";
  const table = (list, map) => {
    const seen = new Set();
    for (const m of list) { if (seen.has(signature(m))) fail(`There are two versions of ${signature(m)}`, m.line); seen.add(signature(m)); map.set(m.name, [...(map.get(m.name) || []), m]); }
    return map;
  };
  for (const c of program.classes) { if (classes.has(c.name)) fail(`There are two classes called ${c.name}`, c.line); classes.set(c.name, c); }
  /* static fields, and variables declared outside any class, live together in one hidden object */
  const globals = program.statics.length ? {name: "static ", fields: program.statics, ctors: [], methods: [], line: 1} : null;
  if (globals) classes.set(globals.name, globals);
  table(tree.filter(m => !m.owner), methods);
  for (const m of tree) if (m.owner && !methods.has(m.name)) methods.set(m.name, [m]);
  const known = (t, line) => { const base = t.replace(/(\[\])+$/, ""); if (!PRIM.has(base) && !["String", "void", "var"].includes(base) && !classes.has(base)) fail(`The type ${base} isn't available here. Use int, long, double, boolean, char, String, arrays, or a class from this program`, line); return t; };
  for (const c of classes.values()) {
    table(c.methods, c.table = new Map()); c.types = new Map();
    for (const q of c.fields) { if (c.types.has(q.name)) fail(`${c.name} has two fields called ${q.name}`, q.line); c.types.set(q.name, known(q.type, q.line)); }
  }
  /* toString() of the reader's own class, if there is one */
  const say = (v, type, cx, line) => { const t = v instanceof JObject && v.cls.table.get("toString"); return t && !t[0].params.length ? invoke(t[0], [], cx, line, v) : text(v, type); };

  /* make sure a value of type `from` can go where `to` is expected; returns the closure to use */
  function convert(x, to, line, what) {
    const from = x.type;
    if (from === to || (from === "null" && !PRIM.has(to))) return x.f;
    if (NUM[from] && NUM[to] && NUM[from] < NUM[to]) return x.f;
    if (from === "int" && to === "char" && x.lit !== undefined) return x.f;
    if (from === "void") fail("This method doesn't return a value, so it can't be used here", line);
    if (NUM[from] && NUM[to]) fail(`${what || "This"} is ${/^[aeiou]/.test(from) ? "an" : "a"} ${from}, which can lose information as ${/^[aeiou]/.test(to) ? "an" : "a"} ${to}. Use a cast: (${to})`, line);
    fail(`${what || "This"} is of type ${from}, but ${to} is needed here`, line);
  }

  function compileMethod(m) {
    const home = m.owner && !m.fixed ? classes.get(m.owner) : null; // the class of `this`, if there is one
    known(m.returns, m.line); for (const q of m.params) known(q.type, m.line);
    let scopes = [new Map()], slots = 0;
    const declare = (name, type, line) => {
      for (const s of scopes) if (s.has(name)) fail(`The variable ${name} already exists`, line);
      const v = {name, type, slot: slots++}; scopes[scopes.length - 1].set(name, v); return v;
    };
    const local = name => { for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return scopes[i].get(name); return null; };
    /* a bare name that isn't a local variable may be a field of this object, or static */
    const shared = (e, name) => ({k: "field", on: {k: "globals", line: e.line}, name, line: e.line});
    const own = e => globals && e.k === "field" && e.on.k === "var" && !local(e.on.name) && classes.has(e.on.name) && globals.types.has(e.name) ? shared(e, e.name) : globals && e.k === "var" && !local(e.name) && !(home && home.types.has(e.name)) && globals.types.has(e.name) ? shared(e, e.name) : e.k === "var" && !local(e.name) && home && home.types.has(e.name) ? {k: "field", on: {k: "this", line: e.line}, name: e.name, line: e.line} : e;
    const find = (name, line) => {
      const v = local(name); if (v) return v;
      if (m.owner && classes.get(m.owner).types.has(name)) fail(`${name} belongs to an object, so a static method can't use it directly`, line);
      fail(`There is no variable called ${name} here`, line);
    };
    const inScope = f => { scopes.push(new Map()); const r = f(); scopes.pop(); return r; };
    /* hook run before each line: counts it, checks the budget, and records a snapshot when tracing */
    const hook = line => {
      const seen = scopes.flatMap(s => [...s.values()]);
      return (fr, cx) => {
        cx.hits[line]++;
        if (++cx.steps > cx.max) { cx.over = true; crash("This ran for too long, so it was stopped. Is there a loop that never ends?", line); }
        if (cx.trace) { fr.line = line; fr.seen = seen; cx.snap(line); }
      };
    };

    function arith(op, a, b, line) {
      const A = a.f, B = b.f, ta = a.type, tb = b.type;
      if (op === "+" && (ta === "String" || tb === "String")) {
        if (ta === "void" || tb === "void") fail("This method doesn't return a value, so it can't be used here", line);
        return {type: "String", f: (r, c) => say(A(r, c), ta, c, line) + say(B(r, c), tb, c, line)};
      }
      if (ta === "boolean" && tb === "boolean" && "&|^".includes(op)) return {type: "boolean", f: op === "&" ? (r, c) => A(r, c) & B(r, c) ? true : false : op === "|" ? (r, c) => A(r, c) | B(r, c) ? true : false : (r, c) => A(r, c) !== B(r, c)};
      if (!NUM[ta] || !NUM[tb]) fail(`${op} doesn't work between ${ta} and ${tb}`, line);
      const type = NUM[ta] < 2 && NUM[tb] < 2 ? "int" : NUM[ta] > NUM[tb] ? ta : NUM[tb] < 2 ? ta : tb;
      let f;
      if (type === "int") f = {
        "+": (r, c) => (A(r, c) + B(r, c)) | 0, "-": (r, c) => (A(r, c) - B(r, c)) | 0, "*": (r, c) => Math.imul(A(r, c), B(r, c)),
        "/": (r, c) => { const x = A(r, c), y = B(r, c); if (y === 0) crash("ArithmeticException: / by zero", line); return (x / y) | 0; },
        "%": (r, c) => { const x = A(r, c), y = B(r, c); if (y === 0) crash("ArithmeticException: / by zero", line); return (x % y) | 0; },
        "<<": (r, c) => A(r, c) << B(r, c), ">>": (r, c) => A(r, c) >> B(r, c), ">>>": (r, c) => (A(r, c) >>> B(r, c)) | 0,
        "&": (r, c) => A(r, c) & B(r, c), "|": (r, c) => A(r, c) | B(r, c), "^": (r, c) => A(r, c) ^ B(r, c)}[op];
      else if (type === "long") f = {
        "+": (r, c) => big(A(r, c) + B(r, c), line), "-": (r, c) => big(A(r, c) - B(r, c), line), "*": (r, c) => big(A(r, c) * B(r, c), line),
        "/": (r, c) => { const x = A(r, c), y = B(r, c); if (y === 0) crash("ArithmeticException: / by zero", line); return Math.trunc(x / y) + 0; },
        "%": (r, c) => { const x = A(r, c), y = B(r, c); if (y === 0) crash("ArithmeticException: / by zero", line); return x % y + 0; },
        "<<": (r, c) => big(A(r, c) * 2 ** B(r, c), line), ">>": (r, c) => Math.floor(A(r, c) / 2 ** B(r, c))}[op];
      else f = {"+": (r, c) => A(r, c) + B(r, c), "-": (r, c) => A(r, c) - B(r, c), "*": (r, c) => A(r, c) * B(r, c), "/": (r, c) => A(r, c) / B(r, c), "%": (r, c) => A(r, c) % B(r, c)}[op];
      if (!f) fail(`${op} isn't available for ${type} here`, line);
      return {type, f};
    }
    const castTo = (x, to, line) => {
      if (!NUM[x.type]) { if (x.type === to) return x; fail(`A ${x.type} can't be cast to ${to}`, line); }
      const f = x.f;
      if (!NUM[to]) fail(`A ${x.type} can't be cast to ${to}`, line);
      if (NUM[x.type] <= NUM[to] && to !== "char") return {type: to, f};
      if (to === "int") return {type: to, f: x.type === "long" ? (r, c) => f(r, c) | 0 : (r, c) => { const v = f(r, c); return Number.isNaN(v) ? 0 : Math.max(-2147483648, Math.min(2147483647, Math.trunc(v))) + 0; }};
      if (to === "long") return {type: to, f: (r, c) => big(Math.trunc(f(r, c)) + 0, line)};
      return {type: to, f: (r, c) => f(r, c) & 65535};
    };

    /* the object in front of a dot, checked for null */
    function target(e, name) {
      const o = expression(e.on), O = o.f, what = words(e.on), cls = classes.get(o.type);
      return {cls, type: o.type, f: e.on.k === "this" ? O : (r, c) => { const x = O(r, c); if (x === null) crash(`NullPointerException: ${what} is null, so there is no ${what}.${name}`, e.line); return x; }};
    }
    function fieldOf(e) {
      const o = target(e, e.name);
      if (!o.cls) fail(`.${e.name} isn't available here`, e.line);
      if (!o.cls.types.has(e.name)) fail(`${o.cls.name} has no field called ${e.name}`, e.line);
      return {type: o.cls.types.get(e.name), at: o.f};
    }

    /* a place that can be read and written: a variable, a field or an array element */
    function place(e) {
      e = own(e);
      if (e.k === "field") {
        if (expression(e.on).type.endsWith("[]") && e.name === "length") fail("The length of an array can't be changed", e.line);
        const q = fieldOf(e), n = e.name; return {type: q.type, at: q.at, get: (r, o) => o.f[n], set: (r, o, x) => { o.f[n] = x; }};
      }
      if (e.k === "var") { const v = find(e.name, e.line), s = v.slot; return {type: v.type, at: () => s, get: (r, s) => { const x = r.v[s]; if (x === undefined) crash(`The variable ${e.name} has no value yet`, e.line); return x; }, set: (r, s, x) => { r.v[s] = x; }}; }
      const arr = expression(e.arr), i = expression(e.i);
      if (!arr.type.endsWith("[]")) fail("Only an array can be followed by [ ]", e.line);
      if (i.type !== "int" && i.type !== "char") fail("An array index has to be an int", e.line);
      const A = arr.f, I = i.f;
      return {
        type: arr.type.slice(0, -2),
        at: (r, c) => {
          const o = A(r, c), k = I(r, c);
          if (o === null) crash("NullPointerException: the array is null", e.line);
          if (k < 0 || k >= o.a.length) crash(`ArrayIndexOutOfBoundsException: index ${k} is outside an array of length ${o.a.length}`, e.line);
          if (c.trace) c.touch.push({id: o.id, i: k});
          return {o, k};
        },
        get: (r, s) => s.o.a[s.k], set: (r, s, x) => { s.o.a[s.k] = x; },
      };
    }

    function expression(e) {
      e = own(e);
      const line = e.line;
      switch (e.k) {
        case "lit": { const v = e.v; if (e.type === "int" && v === 2147483648) fail("2147483648 is too big for an int", line); return {type: e.type, f: () => v, lit: v}; }
        case "globals": return {type: globals.name, f: (r, c) => c.globals};
        case "this": if (!home) fail("There is no `this` in a static method", line); return {type: home.name, f: r => r.self};
        case "newobj": {
          const k = classes.get(e.type); if (!k) fail(`There is no class called ${e.type} here`, line);
          const A = e.args.map(expression);
          const make = k.ctors.length ? pick(k.ctors, A, line, `new ${k.name}`) : A.length ? fail(`${k.name} has no constructor that takes ${A.length} value${A.length === 1 ? "" : "s"}`, line) : null;
          const n = A.length;
          return {type: k.name, f: (r, c) => {
            const v = new Array(n); for (let i = 0; i < n; i++) v[i] = make.values[i](r, c);
            const o = new JObject(k); if (c.trace) c.objects.push(o);
            for (const q of k.fields) o.f[q.name] = q.type in ZERO ? ZERO[q.type] : null;
            if (k.setup) k.setup({v: [], self: o}, c);
            if (make) invoke(make.m, v, c, line, o);
            return o;
          }};
        }
        case "var": {
          const {slot, type, name} = find(e.name, line);
          return {type, f: r => { const x = r.v[slot]; if (x === undefined) crash(`The variable ${name} has no value yet`, line); return x; }};
        }
        case "index": {
          const arr = expression(e.arr), i = expression(e.i), A = arr.f, I = i.f;
          if (!arr.type.endsWith("[]")) fail("Only an array can be followed by [ ]", line);
          if (i.type !== "int" && i.type !== "char") fail("An array index has to be an int", line);
          return {type: arr.type.slice(0, -2), f: (r, c) => {
            const o = A(r, c), k = I(r, c);
            if (o === null) crash("NullPointerException: the array is null", line);
            if (k < 0 || k >= o.a.length) crash(`ArrayIndexOutOfBoundsException: index ${k} is outside an array of length ${o.a.length}`, line);
            if (c.trace) c.touch.push({id: o.id, i: k});
            return o.a[k];
          }};
        }
        case "field": {
          if (e.on.k === "var" && e.on.name === "Integer") return e.name === "MAX_VALUE" ? {type: "int", f: () => 2147483647} : e.name === "MIN_VALUE" ? {type: "int", f: () => -2147483648} : fail(`Integer.${e.name} isn't available here`, line);
          if (e.on.k === "var" && e.on.name === "Math" && e.name === "PI") return {type: "double", f: () => Math.PI};
          const o = expression(e.on), O = o.f;
          if (classes.has(o.type)) { const q = fieldOf(e), at = q.at, n = e.name; return {type: q.type, f: (r, c) => at(r, c).f[n]}; }
          if (o.type.endsWith("[]") && e.name === "length") return {type: "int", f: (r, c) => { const x = O(r, c); if (x === null) crash("NullPointerException: the array is null", line); return x.a.length; }};
          if (o.type.endsWith("[]")) fail(`An array has .length, not .${e.name}`, line);
          if (o.type === "String" && e.name === "length") fail("For a String, length is a method: use .length()", line);
          return fail(`.${e.name} isn't available here`, line);
        }
        case "un": {
          if (e.op === "-" && e.a.k === "lit" && e.a.v === 2147483648) return {type: "int", f: () => -2147483648};
          const a = expression(e.a), A = a.f;
          if (e.op === "!") { if (a.type !== "boolean") fail("! needs a boolean", line); return {type: "boolean", f: (r, c) => !A(r, c)}; }
          if (!NUM[a.type]) fail(`${e.op} needs a number`, line);
          const type = a.type === "char" ? "int" : a.type;
          if (e.op === "+") return {type, f: A};
          if (e.op === "~") return {type: "int", f: (r, c) => ~A(r, c)};
          return {type, f: type === "int" ? (r, c) => -A(r, c) | 0 : type === "long" ? (r, c) => 0 - A(r, c) : (r, c) => -A(r, c), lit: a.lit};
        }
        case "bin": {
          const a = expression(e.a), b = expression(e.b), A = a.f, B = b.f, op = e.op;
          if (op === "&&" || op === "||") {
            if (a.type !== "boolean" || b.type !== "boolean") fail(`${op} needs a boolean on both sides`, line);
            return {type: "boolean", f: op === "&&" ? (r, c) => A(r, c) && B(r, c) : (r, c) => A(r, c) || B(r, c)};
          }
          if (["<", ">", "<=", ">="].includes(op)) {
            if (!NUM[a.type] || !NUM[b.type]) fail(`${op} doesn't work between ${a.type} and ${b.type}`, line);
            return {type: "boolean", f: op === "<" ? (r, c) => A(r, c) < B(r, c) : op === ">" ? (r, c) => A(r, c) > B(r, c) : op === "<=" ? (r, c) => A(r, c) <= B(r, c) : (r, c) => A(r, c) >= B(r, c)};
          }
          if (op === "==" || op === "!=") {
            const ok = (NUM[a.type] && NUM[b.type]) || a.type === b.type || (a.type === "null" && !PRIM.has(b.type)) || (b.type === "null" && !PRIM.has(a.type));
            if (!ok) fail(`${op} doesn't work between ${a.type} and ${b.type}`, line);
            return {type: "boolean", f: op === "==" ? (r, c) => A(r, c) === B(r, c) : (r, c) => A(r, c) !== B(r, c)};
          }
          return arith(op, a, b, line);
        }
        case "cond": {
          const t = expression(e.test), a = expression(e.yes), b = expression(e.no), Q = t.f, A = a.f, B = b.f;
          if (t.type !== "boolean") fail("The part before ? has to be a boolean", line);
          const type = a.type === b.type ? a.type : NUM[a.type] && NUM[b.type] ? (NUM[a.type] > NUM[b.type] ? a.type : b.type) : a.type === "null" ? b.type : a.type;
          return {type, f: (r, c) => Q(r, c) ? A(r, c) : B(r, c)};
        }
        case "cast": return castTo(expression(e.a), e.type, line);
        case "assign": {
          const t = place(e.target), {at, get, set} = t, what = "The value";
          if (!e.op) { const V = convert(expression(e.value), t.type, line, what); return {type: t.type, f: (r, c) => { const s = at(r, c), x = V(r, c); set(r, s, x); return x; }}; }
          let cur; const v = arith(e.op, {type: t.type, f: () => cur}, expression(e.value), line);
          const F = v.type === t.type ? v.f : NUM[v.type] && NUM[t.type] ? castTo(v, t.type, line).f : convert(v, t.type, line, what);
          return {type: t.type, f: (r, c) => { const s = at(r, c); cur = get(r, s); const x = F(r, c); set(r, s, x); return x; }};
        }
        case "inc": {
          const t = place(e.target), {at, get, set, type} = t, d = e.op === "+" ? 1 : -1;
          if (!NUM[type]) fail(`${e.op}${e.op} needs a number`, line);
          const next = type === "int" ? x => (x + d) | 0 : type === "char" ? x => (x + d) & 65535 : x => x + d;
          return {type, f: (r, c) => { const s = at(r, c), old = get(r, s), x = next(old); set(r, s, x); return e.prefix ? x : old; }};
        }
        case "newarr": {
          const D = e.dims.map(d => { const x = expression(d); if (x.type !== "int") fail("An array size has to be an int", line); return x.f; });
          const make = (type, dims, c) => {
            const elem = type.slice(0, -2), n = dims[0];
            if (n < 0) crash(`NegativeArraySizeException: ${n}`, line);
            if ((c.cells += n) > 2e7) crash("OutOfMemoryError: that array is too big for the sandbox", line);
            const o = new JArray(type, fresh(elem, n));
            if (dims.length > 1) for (let i = 0; i < n; i++) o.a[i] = make(elem, dims.slice(1), c);
            return o;
          };
          return {type: e.type, f: (r, c) => make(e.type, D.map(d => d(r, c)), c)};
        }
        case "arrlit": {
          const elem = e.type.slice(0, -2), V = e.items.map(x => convert(expression(x), elem, x.line));
          return {type: e.type, f: (r, c) => { const o = new JArray(e.type, fresh(elem, V.length)); V.forEach((v, i) => { o.a[i] = v(r, c); }); return o; }};
        }
        case "call": return call(e);
      }
      return fail("This isn't available here", line);
    }

    function call(e) {
      const {line, name, on} = e;
      if (on && on.k === "field" && on.on.k === "var" && on.on.name === "System" && on.name === "out") {
        if (name !== "println" && name !== "print") fail(`System.out.${name} isn't available here. Use println or print`, line);
        const a = e.args.map(expression), end = name === "println" ? "\n" : "";
        if (a.length > 1) fail(`${name} takes one value. Join several with +`, line);
        if (a[0] && a[0].type === "void") fail("This method doesn't return a value, so it can't be printed", line);
        const A = a[0] && a[0].f, t = a[0] && a[0].type;
        return {type: "void", f: (r, c) => { c.out += (A ? say(A(r, c), t, c, line) : "") + end; if (c.out.length > 200000) crash("This printed too much, so it was stopped", line); }};
      }
      if (on && on.k === "var" && on.name === "System" && name === "nanoTime") return {type: "long", f: () => Math.round(performance.now() * 1e6)};
      if (on && on.k === "var" && classes.has(on.name) && !local(on.name)) {
        const k = classes.get(on.name), A = e.args.map(expression), list = (k.table.get(name) || []).filter(q => q.fixed);
        if (!list.length) fail(`${k.name} has no static method called ${name}`, line);
        return calling(pick(list, A, line, name), line, null);
      }
      if (on && on.k === "var" && on.name === "Integer" && name === "parseInt") { const [a] = e.args.map(expression); return {type: "int", f: (r, c) => { const v = a.f(r, c); if (!/^[+-]?\d+$/.test(v || "")) crash(`NumberFormatException: For input string: "${v}"`, line); return +v | 0; }}; }
      if (on && on.k === "var" && on.name === "Character" && ["isDigit", "isLetter", "isLetterOrDigit"].includes(name)) { const [a] = e.args.map(expression), re = name === "isDigit" ? /\d/ : name === "isLetter" ? /\p{L}/u : /[\p{L}\d]/u; return {type: "boolean", f: (r, c) => re.test(String.fromCharCode(a.f(r, c)))}; }
      if (on && on.k === "var" && on.name === "Math") {
        const a = e.args.map(expression), [A, B] = a.map(x => x.f);
        if (a.some(x => !NUM[x.type])) fail(`Math.${name} needs numbers`, line);
        const wide = a.reduce((t, x) => NUM[x.type] > NUM[t] ? x.type : t, "int");
        if ((name === "max" || name === "min") && a.length === 2) { const g = Math[name]; return {type: wide, f: (r, c) => g(A(r, c), B(r, c))}; }
        if (name === "abs" && a.length === 1) return {type: wide, f: wide === "int" ? (r, c) => Math.abs(A(r, c)) | 0 : (r, c) => Math.abs(A(r, c))};
        if (name === "floorMod" && a.length === 2) return {type: wide, f: (r, c) => { const x = A(r, c), y = B(r, c); if (y === 0) crash("ArithmeticException: / by zero", line); return (x % y + y) % y; }};
        if (name === "pow" && a.length === 2) return {type: "double", f: (r, c) => Math.pow(A(r, c), B(r, c))};
        if (name === "random" && !a.length) return {type: "double", f: () => Math.random()};
        if (MATH1[name] && a.length === 1) { const g = MATH1[name]; return {type: "double", f: (r, c) => g(A(r, c))}; }
        fail(`Math.${name} isn't available here`, line);
      }
      if (on) {
        const o = expression(on), O = o.f, a = e.args.map(expression), [A, B] = a.map(x => x.f);
        if (classes.has(o.type)) {
          const k = classes.get(o.type); if (!k.table.has(name)) fail(`${k.name} has no method called ${name}`, line);
          return calling(pick(k.table.get(name), a, line, name), line, target(e, name + "()").f);
        }
        if (o.type !== "String") fail(`.${name}() isn't available here`, line);
        const self = (r, c) => { const s = O(r, c); if (s === null) crash("NullPointerException: the String is null", line); return s; };
        if (name === "length") return {type: "int", f: (r, c) => self(r, c).length};
        if (name === "hashCode") return {type: "int", f: (r, c) => { let h = 0; for (const q of self(r, c)) h = Math.imul(31, h) + q.charCodeAt(0) | 0; return h; }};
        if (name === "charAt") return {type: "char", f: (r, c) => { const s = self(r, c), i = A(r, c); if (i < 0 || i >= s.length) crash(`StringIndexOutOfBoundsException: index ${i}, length ${s.length}`, line); return s.charCodeAt(i); }};
        if (name === "equals") return {type: "boolean", f: (r, c) => self(r, c) === A(r, c)};
        if (name === "substring") return {type: "String", f: (r, c) => { const s = self(r, c), i = A(r, c), j = B ? B(r, c) : s.length; if (i < 0 || j > s.length || i > j) crash(`StringIndexOutOfBoundsException: begin ${i}, end ${j}, length ${s.length}`, line); return s.slice(i, j); }};
        fail(`The String method ${name} isn't available here`, line);
      }
      const A = e.args.map(expression), mates = m.owner && classes.get(m.owner).table.get(name);
      if (mates) {
        const got = pick(mates, A, line, name);
        if (!got.m.fixed && !home) fail(`${name} belongs to an object, so a static method can't call it directly`, line);
        return calling(got, line, got.m.fixed ? null : r => r.self);
      }
      if (!methods.has(name)) fail(`There is no method called ${name}`, line);
      return calling(pick(methods.get(name), A, line, name), line, null);
    }
    /* choose the version of a method whose parameters fit the arguments */
    function pick(list, A, line, name) {
      const fits = list.filter(q => q.params.length === A.length);
      if (!fits.length) fail(`${name} takes ${[...new Set(list.map(q => q.params.length))].join(" or ")} argument${list.length === 1 && list[0].params.length === 1 ? "" : "s"}, but this call has ${A.length}`, line);
      let first;
      for (const q of fits) try { return {m: q, values: A.map((x, i) => convert(x, q.params[i].type, line, `Argument ${i + 1} of ${name}`))}; } catch (err) { first = first || err; }
      throw first;
    }
    function calling({m: q, values: V}, line, self) {
      const n = V.length;
      return {type: q.returns, f: (r, c) => { const o = self && self(r, c), v = new Array(n); for (let i = 0; i < n; i++) v[i] = V[i](r, c); return invoke(q, v, c, line, o); }};
    }

    const needBool = (e, what) => { const x = expression(e); if (x.type !== "boolean") fail(`The condition of ${what} has to be a boolean${e.k === "assign" ? ". Did you mean == instead of =?" : ""}`, e.line); return x.f; };
    const body = s => inScope(() => statement(s));

    function statement(s) {
      const line = s.line;
      switch (s.k) {
        case "block": return inScope(() => {
          const list = s.body.map(statement), n = list.length;
          return (r, c) => { for (let i = 0; i < n; i++) { const sig = list[i](r, c); if (sig) return sig; } return 0; };
        });
        case "decl": {
          const h = hook(line), sets = declSets(s), seen = scopes.flatMap(q => [...q.values()]);
          return (r, c) => { h(r, c); for (const f of sets) f(r, c); if (c.trace) r.seen = seen; return 0; };
        }
        case "expr": { const h = hook(line), F = expression(s.e).f; return (r, c) => { h(r, c); F(r, c); return 0; }; }
        case "if": {
          const h = hook(line), Q = needBool(s.test, "an if"), Y = body(s.yes), N = s.no ? body(s.no) : null;
          return (r, c) => { h(r, c); return Q(r, c) ? Y(r, c) : N ? N(r, c) : 0; };
        }
        case "for": return inScope(() => {
          const h0 = hook(line);
          const init = !s.init ? [] : s.init.k === "decl" ? declSets(s.init) : s.init.list.map(x => expression(x).f);
          const h = hook(line), Q = s.test ? needBool(s.test, s.init || s.step.length ? "a for loop" : "a while loop") : () => true;
          const S = s.step.map(x => expression(x).f), B = body(s.body);
          return (r, c) => {
            h0(r, c); for (const f of init) f(r, c);
            while (Q(r, c)) {
              const sig = B(r, c);
              if (sig === BREAK) break;
              if (sig === RETURN) return sig;
              h(r, c); for (let i = 0; i < S.length; i++) S[i](r, c);
            }
            return 0;
          };
        });
        case "do": {
          const B = body(s.body), h = hook(line), Q = needBool(s.test, "a do-while loop");
          return (r, c) => { do { const sig = B(r, c); if (sig === BREAK) break; if (sig === RETURN) return sig; h(r, c); } while (Q(r, c)); return 0; };
        }
        case "each": {
          const over = expression(s.over), O = over.f;
          if (!over.type.endsWith("[]")) fail("A for-each loop needs an array after the :", line);
          return inScope(() => {
            const h = hook(line), elem = over.type.slice(0, -2), v = declare(s.name, s.type === "var" ? elem : s.type, line);
            convert({type: elem, f: null}, v.type, line, "Each element");
            const B = body(s.body);
            return (r, c) => {
              h(r, c); const o = O(r, c); if (o === null) crash("NullPointerException: the array is null", line);
              for (let i = 0; i < o.a.length; i++) {
                if (c.trace) c.touch.push({id: o.id, i});
                r.v[v.slot] = o.a[i];
                const sig = B(r, c);
                if (sig === BREAK) break;
                if (sig === RETURN) return sig;
                h(r, c);
              }
              r.v[v.slot] = undefined;
              return 0;
            };
          });
        }
        case "return": {
          const h = hook(line);
          if (!s.value) { if (m.returns !== "void") fail(`${m.name} has to return a value of type ${m.returns}`, line); return (r, c) => { h(r, c); return RETURN; }; }
          if (m.returns === "void") fail(`${m.name} is void, so it can't return a value`, line);
          const V = convert(expression(s.value), m.returns, line, "The returned value");
          return (r, c) => { h(r, c); r.ret = V(r, c); return RETURN; };
        }
        case "throw": { const h = hook(line), x = s.value && expression(s.value); return (r, c) => { h(r, c); crash(s.name + (x ? ": " + say(x.f(r, c), x.type, c, line) : ""), line); }; }
        case "break": { const h = hook(line); return (r, c) => { h(r, c); return BREAK; }; }
        case "continue": { const h = hook(line); return (r, c) => { h(r, c); return CONTINUE; }; }
      }
      return fail("This isn't available here", line);
    }
    function declSets(d) {
      return d.vars.map(v => {
        known(v.type, d.line);
        const x = v.init && expression(v.init);
        if (v.type === "var" && !x) fail("var needs a starting value", d.line);
        const slot = declare(v.name, v.type === "var" ? x.type : v.type, d.line), i = slot.slot;
        const F = x && convert(x, slot.type, d.line, `The value for ${v.name}`);
        return F ? (r, c) => { r.v[i] = F(r, c); } : r => { r.v[i] = undefined; };
      });
    }

    if (!m.body) { // the starting values of a class's fields
      const sets = m.inits.map(q => { const F = convert(expression(q.init), q.type, q.line, `The value for ${q.name}`); return (r, c) => { r.self.f[q.name] = F(r, c); }; });
      m.setup = (r, c) => { for (const f of sets) f(r, c); }; return;
    }
    m.vars = m.params.map(q => declare(q.name, q.type, m.line));
    m.run = statement(m.body);
    m.slots = slots;
  }

  function invoke(m, values, c, line, self) {
    if (c.stack.length >= c.maxDepth) crash("StackOverflowError: a method keeps calling itself. Does the recursion ever reach its base case?", line);
    const fr = {m, v: values, ret: undefined, line: m.line, seen: m.vars, self: m.fixed ? null : self || null, hush: c.quiet.has(m.owner) || (c.stack.length > 0 && c.stack[c.stack.length - 1].hush)};
    c.stack.push(fr);
    const sig = m.run(fr, c);
    if (sig !== RETURN && m.returns !== "void") crash(`${m.name} ended without returning a value`, m.line);
    if (c.trace && c.stack.length === 1) c.final = c.picture(0);
    c.stack.pop();
    return fr.ret;
  }

  for (const m of tree) compileMethod(m);
  for (const k of classes.values()) {
    for (const m of [...k.ctors, ...k.methods.filter(q => !q.fixed)]) compileMethod(m);
    const inits = k.fields.filter(q => q.init);
    if (inits.length) { const m = {name: k.name, returns: "void", params: [], owner: k.name, body: null, inits, line: k.line}; compileMethod(m); k.setup = m.setup; }
  }

  /* copy a value for a snapshot, so later changes don't alter it */
  const copy = (v, type) => v instanceof JArray ? {array: true, id: v.id, type: v.type, items: Array.from(v.a, x => copy(x, v.type.slice(0, -2)))} : v instanceof JObject ? {ref: true, id: v.id, cls: v.cls.name} : type === "char" ? String.fromCharCode(v) : v;

  return {
    lineCount,
    methods: tree.map(m => ({name: m.name, params: m.params, returns: m.returns, line: m.line})),
    classes: program.classes.map(k => ({name: k.name, line: k.line, fields: k.fields.map(q => ({name: q.name, type: q.type})), methods: k.methods.map(m => ({name: m.name, params: m.params, returns: m.returns, line: m.line, fixed: m.fixed}))})),
    run(name, args = [], opt = {}) {
      const m = (methods.get(name) || [])[0]; if (!m) throw new JavaError(`There is no method called ${name}`, 1);
      nextId = 1; // the same program gives its objects the same ids on every run
      const c = {
        hits: new Array(lineCount + 2).fill(0), steps: 0, max: opt.maxSteps || 3e6, out: "", stack: [], cells: 0,
        maxDepth: opt.maxDepth || 1000, trace: opt.trace ? [] : null, touch: [], over: false,
        objects: [], quiet: new Set(opt.quiet || []), final: null,
        snap(line) {
          if (c.stack[c.stack.length - 1].hush) return;
          if (c.trace.length >= (opt.maxTrace || 4000)) { c.over = true; crash("That's too many steps to record", line); }
          c.trace.push(c.picture(line));
          if (c.trace.length > 1) c.trace[c.trace.length - 2].touch = c.touch;
          c.touch = [];
        },
        /* everything in memory at this moment */
        picture(line) {
          const frames = c.stack.map(f => ({name: f.m.name, line: f.line, args: f.m.params.length, self: f.self ? copy(f.self) : null, vars: f.seen.filter(v => f.v[v.slot] !== undefined).map(v => ({name: v.name, type: v.type, value: copy(f.v[v.slot], v.type)}))}));
          const live = new Set(), visit = [];
          for (const f of c.stack) visit.push(f.self, ...f.v);
          if (c.globals) visit.push(c.globals);
          while (visit.length) {
            const o = visit.pop();
            if (o instanceof JObject && !live.has(o)) { live.add(o); visit.push(...Object.values(o.f)); }
            else if (o instanceof JArray && !PRIM.has(o.type.slice(0, -2)) && !live.has(o)) { live.add(o); visit.push(...o.a); }
          }
          return {line, out: c.out.length, touch: [], frames, globals: globals && c.globals ? globals.fields.map(q => ({name: q.name, type: q.type, value: copy(c.globals.f[q.name], q.type)})) : [], heap: c.objects.map(o => ({id: o.id, cls: o.cls.name, live: live.has(o), fields: o.cls.fields.map(q => ({name: q.name, type: q.type, value: copy(o.f[q.name], q.type)}))}))};
        },
      };
      const result = {error: null};
      try {
        if (globals) { const g = c.globals = new JObject(globals); for (const q of globals.fields) g.f[q.name] = q.type in ZERO ? ZERO[q.type] : null; if (globals.setup) globals.setup({v: [], self: g}, c); }
        const array = (a, type) => new JArray(type, type === "int[]" ? Int32Array.from(a) : type.endsWith("[][]") ? Array.from(a, x => x && array(x, type.slice(0, -2))) : Array.from(a));
        const v = args.map((a, i) => Array.isArray(a) || ArrayBuffer.isView(a) ? array(a, m.params[i].type) : m.params[i].type === "char" && typeof a === "string" ? a.charCodeAt(0) : a);
        const value = invoke(m, v, c, m.line);
        result.value = copy(value, m.returns); result.text = m.returns === "void" ? "" : text(value, m.returns);
      } catch (e) {
        if (e instanceof RangeError) result.error = new JavaError("StackOverflowError: a method keeps calling itself", m.line, "runtime");
        else if (e instanceof JavaError) result.error = e; else throw e;
      }
      if (c.trace && c.trace.length) c.trace[c.trace.length - 1].touch = c.touch;
      return Object.assign(result, {out: c.out, hits: c.hits, steps: c.steps, trace: c.trace, final: c.final, over: c.over});
    },
  };
}

root.MiniJava = {compile, JavaError};
})(typeof window === "undefined" ? globalThis : window);

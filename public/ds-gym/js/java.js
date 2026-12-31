/* Runs Java in the page, with no server and nothing to download.

   JavaLang.compile(source, options) checks a program the way javac does (types, missing returns,
   unknown names...), turns it into JavaScript, and returns an object that can run main() and
   evaluate extra Java snippets against the program. js/javalib.js holds the parts of the Java
   library it knows (String, Math, ArrayList, HashMap, ...).

   Supported: classes, interfaces, inheritance, generics, exceptions, lambdas, arrays, all the usual
   statements and operators, and int / long / double / char / boolean with real Java arithmetic.
   Not supported: enums, records, anonymous classes, method references, switch expressions, threads. */
(function (root) {
"use strict";
const Lib = typeof module !== "undefined" && module.exports ? require("./javalib.js") : root.JavaLib;
const { R } = Lib;

class CompileError extends Error {
  constructor(msg, pos) { super(msg); this.pos = pos; }
}

/* ------------------------------ tokens ------------------------------ */
const OPS = [">>>=", "<<=", ">>=", "...", "->", "::", "++", "--", "&&", "||", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<",
  "+", "-", "*", "/", "%", "=", "<", ">", "!", "&", "|", "^", "~", "?", ":", ";", ",", ".", "(", ")", "{", "}", "[", "]", "@"];
const KEYWORDS = new Set("abstract boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static super switch synchronized this throw throws transient try void volatile while true false null".split(" "));
const ESC = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", s: " ", 0: "\0", "\\": "\\", "'": "'", '"': '"' };

function tokenize(src) {
  const toks = [];
  let i = 0;
  const err = (m, p) => { throw new CompileError(m, p); };
  const esc = (p) => {
    // at a backslash; returns [char, length]
    const c = src[p + 1];
    if (c === "u") { const m = /^\\u+([0-9a-fA-F]{4})/.exec(src.slice(p, p + 12)); if (!m) err("illegal unicode escape", p); return [String.fromCharCode(parseInt(m[1], 16)), m[0].length]; }
    if (c in ESC) return [ESC[c], 2];
    return err("illegal escape character", p);
  };
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith("//", i)) { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (src.startsWith("/*", i)) { const e = src.indexOf("*/", i + 2); if (e < 0) err("unclosed comment", i); i = e + 2; continue; }
    const p = i;
    if (/[A-Za-z_$]/.test(c)) {
      while (i < src.length && /[\w$]/.test(src[i])) i++;
      const v = src.slice(p, i);
      toks.push({ k: KEYWORDS.has(v) ? "kw" : "id", v, p, e: i });
      continue;
    }
    if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1] || ""))) {
      let m = /^0[xX][0-9a-fA-F_]+[lL]?|^0[bB][01_]+[lL]?/.exec(src.slice(i, i + 80));
      if (m) {
        i += m[0].length;
        const long = /[lL]$/.test(m[0]) ;
        const t = m[0].replace(/_/g, "").replace(/[lL]$/, "");
        const v = BigInt(t);
        toks.push(long ? { k: "num", t: "long", v: BigInt.asIntN(64, v), p, e: i } : { k: "num", t: "int", v: Number(BigInt.asIntN(32, v)), p, e: i });
        if (!long && v > 0xffffffffn) err("integer number too large", p);
        continue;
      }
      m = /^(\d[\d_]*)?(\.\d[\d_]*|\.(?![\w.]))?([eE][+-]?\d+)?([lLdDfF])?/.exec(src.slice(i, i + 80));
      i += m[0].length;
      if (/[\w]/.test(src[i] || "")) err("';' expected", i);
      const text = m[0].replace(/_/g, "");
      if (m[2] !== undefined || m[3] !== undefined || /[dDfF]/.test(m[4] || "")) {
        if (/[fF]/.test(m[4] || "")) err("float isn't available here. Use double", p);
        toks.push({ k: "num", t: "double", v: parseFloat(text), p, e: i });
      } else if (m[4]) toks.push({ k: "num", t: "long", v: BigInt(text.slice(0, -1)), p, e: i });
      else {
        const v = Number(text);
        if (v > 2147483648) err("integer number too large: " + text + " (add an L to make it a long)", p);
        toks.push({ k: "num", t: "int", v, p, e: i });
      }
      continue;
    }
    if (c === '"') {
      if (src.startsWith('"""', i)) err("text blocks aren't available here. Use a normal string", i);
      let s = "";
      i++;
      while (src[i] !== '"') {
        if (i >= src.length || src[i] === "\n") err("unclosed string literal", p);
        if (src[i] === "\\") { const [ch, n] = esc(i); s += ch; i += n; } else s += src[i++];
      }
      i++;
      toks.push({ k: "str", v: s, p, e: i });
      continue;
    }
    if (c === "'") {
      let s = "";
      i++;
      if (src[i] === "'") err("empty character literal", p);
      if (src[i] === "\\") { const [ch, n] = esc(i); s = ch; i += n; } else s = src[i++];
      if (src[i] !== "'") {
        const close = src.indexOf("'", i), nl = src.indexOf("\n", i);
        err(close > 0 && (nl < 0 || close < nl) ? 'unclosed character literal. A char holds one character; for text, use double quotes: "..."' : "unclosed character literal", p);
      }
      i++;
      toks.push({ k: "chr", v: s.charCodeAt(0), p, e: i });
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) err(`illegal character: '${c}'`, i);
    i += op.length;
    toks.push({ k: "op", v: op, p, e: i });
  }
  toks.push({ k: "eof", v: "end of file", p: src.length, e: src.length });
  return toks;
}

/* ------------------------------ parser ------------------------------ */
const PRIMS = new Set(["int", "long", "double", "boolean", "char"]);
const MODIFIERS = new Set(["public", "private", "protected", "static", "final", "abstract", "native", "transient", "volatile", "synchronized", "default"]);
const BINARY = { "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5, "==": 6, "!=": 6, "<": 7, ">": 7, "<=": 7, ">=": 7, instanceof: 7, "<<": 8, ">>": 8, ">>>": 8, "+": 9, "-": 9, "*": 10, "/": 10, "%": 10 };
const ASSIGN = new Set(["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>=", ">>>="]);

class Parser {
  constructor(src, lib) { this.src = src; this.T = tokenize(src); this.i = 0; this.lib = !!lib; }
  get t() { return this.T[this.i]; }
  is(v, o = 0) { const t = this.T[this.i + o]; return !!t && t.v === v && (t.k === "op" || t.k === "kw" || t.k === "id"); }
  isId(o = 0) { const t = this.T[this.i + o]; return !!t && t.k === "id"; }
  take(v) { if (this.is(v)) return this.T[this.i++]; return null; }
  err(m, p) { throw new CompileError(m, p === undefined ? this.t.p : p); }
  // "';' expected" is reported at the end of the previous token, as javac does.
  need(v) {
    if (this.is(v)) return this.T[this.i++];
    if (this.t.k === "eof") this.err(v === "}" || v === ")" ? `reached end of file while parsing. Is a closing ${v} missing?` : `'${v}' expected, but the file ends here`, this.i ? this.T[this.i - 1].p : 0);
    return this.err(`'${v}' expected`, this.i ? this.T[this.i - 1].e : 0);
  }
  ident(what) {
    if (this.t.k === "id") return this.T[this.i++].v;
    if (this.t.k === "kw") this.err(`${what || "a name"} expected, but '${this.t.v}' is a Java keyword`);
    return this.err(`${what ? what + " expected" : "<identifier> expected"}`);
  }

  /* types: {n, args, dims, p} */
  type() {
    const p = this.t.p;
    let ty;
    if (this.is("?")) {
      this.i++;
      if (this.take("extends")) { ty = this.type(); ty.wild = true; return ty; }
      if (this.take("super")) { ty = this.type(); ty.wild = true; return ty; }
      return { n: "Object", args: null, dims: 0, p, wild: true };
    }
    if (this.t.k === "kw" && PRIMS.has(this.t.v)) ty = { n: this.T[this.i++].v, args: null, dims: 0, p };
    else if (["byte", "short", "float"].includes(this.t.v)) this.err(`${this.t.v} isn't available here. Use ${this.t.v === "float" ? "double" : "int"}`);
    else if (this.is("void")) this.err("'void' isn't allowed here");
    else {
      let n = this.ident("a type");
      let args = null;
      while (this.is(".") && this.isId(1)) { this.i++; n += "." + this.ident(); }
      if (this.is("<")) args = this.typeArgs();
      while (this.is(".") && this.isId(1)) { this.i++; n += "." + this.ident(); if (this.is("<")) args = this.typeArgs(); }
      ty = { n, args, dims: 0, p };
    }
    while (this.is("[") && this.is("]", 1)) { this.i += 2; ty.dims++; }
    return ty;
  }
  typeArgs() {
    this.need("<");
    const a = [];
    if (this.take(">")) return a;
    do a.push(this.type()); while (this.take(","));
    this.need(">");
    a.forEach((x) => { if (PRIMS.has(x.n) && !x.dims) this.err(`unexpected type: ${x.n} is a primitive type. Between < and >, use ${{ int: "Integer", char: "Character", long: "Long", double: "Double", boolean: "Boolean" }[x.n]}`, x.p); });
    return a;
  }
  typeParams() {
    const out = [];
    if (!this.take("<")) return out;
    do {
      const n = this.ident("a type parameter");
      let bound = null;
      if (this.take("extends")) { bound = this.type(); while (this.take("&")) this.type(); }
      out.push({ n, bound });
    } while (this.take(","));
    this.need(">");
    return out;
  }
  // Does a type followed by a name start here? (tries, then rewinds)
  looksLikeDecl() {
    const t = this.t;
    if (t.k === "kw" && (PRIMS.has(t.v) || ["byte", "short", "float", "final"].includes(t.v))) return !this.is(".", 1);
    if (t.k !== "id") return false;
    let j = this.i;
    const T = this.T;
    const skipArgs = () => {
      let d = 0;
      for (;; j++) {
        const v = T[j];
        if (v.k === "eof" || v.k === "num" || v.k === "str") return false;
        if (v.v === "<") d++;
        else if (v.v === ">") { d--; if (!d) { j++; return true; } }
        else if (!(v.k === "id" || PRIMS.has(v.v) || [",", ".", "?", "[", "]", "extends", "super"].includes(v.v))) return false;
      }
    };
    j++;
    for (;;) {
      if (T[j].v === "." && T[j + 1].k === "id") { j += 2; continue; }
      if (T[j].v === "<") { if (!skipArgs()) return false; continue; }
      break;
    }
    while (T[j].v === "[" && T[j + 1].v === "]") j += 2;
    return T[j].k === "id";
  }

  modifiers() {
    const m = { p: this.t.p };
    for (;;) {
      if (this.is("@") && !this.is("interface", 1)) { this.i++; this.ident(); if (this.is("(")) { let d = 0; do { if (this.is("(")) d++; if (this.is(")")) d--; this.i++; } while (d); } continue; }
      if (MODIFIERS.has(this.t.v) && !(this.is("default") && this.is(":", 1))) { m[this.t.v] = true; this.i++; continue; }
      return m;
    }
  }
  unit() {
    const out = { imports: [], classes: [], loose: [] };
    if (this.take("package")) { while (!this.take(";")) this.i++; }
    while (this.is("import")) {
      const p = this.T[this.i++].p;
      this.take("static");
      let n = this.ident();
      while (this.take(".")) n += "." + (this.take("*") ? "*" : this.ident());
      this.need(";");
      out.imports.push({ n, p });
    }
    while (this.t.k !== "eof") {
      if (this.take(";")) continue;
      if (this.is("}")) this.err("class, interface or method expected. There may be one } too many");
      const save = this.i;
      const mods = this.modifiers();
      if (this.is("class") || this.is("interface")) { out.classes.push(this.classDecl(mods, null)); continue; }
      if (this.is("import")) this.err("imports go at the top of the file, before any class");
      this.unsupportedDecl();
      // A method outside any class: allowed, it joins Main.
      this.i = save;
      if (["if", "for", "while", "return", "do", "switch", "try"].includes(this.t.v) || (this.isId() && (this.is("(", 1) || this.is(".", 1) || this.is("=", 1) || this.is("+=", 1) || this.is("++", 1)))) this.err("statements must be inside a method");
      out.loose.push(this.member({ name: "Main", kind: "class" }));
    }
    return out;
  }
  unsupportedDecl() {
    if (this.is("enum") || (this.is("record") && this.isId(1) && (this.is("(", 2) || this.is("<", 2)))) this.err(`${this.t.v} isn't available here. Use a class`);
  }
  classDecl(mods, outer) {
    const kind = this.T[this.i++].v, p = this.t.p, name = this.ident("a class name");
    const c = { name, kind, mods, p, outer, params: this.typeParams(), ext: null, impl: [], members: [], inner: [] };
    if (this.take("extends")) { if (kind === "interface") { do c.impl.push(this.type()); while (this.take(",")); } else c.ext = this.type(); }
    if (this.take("implements")) do c.impl.push(this.type()); while (this.take(","));
    this.need("{");
    while (!this.is("}")) {
      if (this.t.k === "eof") this.err(`reached end of file while parsing. The class ${name} is missing its closing }`, this.T[this.i - 1].p);
      if (this.take(";")) continue;
      const save = this.i, m2 = this.modifiers();
      if (this.is("class") || this.is("interface")) { c.inner.push(this.classDecl(m2, c)); continue; }
      this.unsupportedDecl();
      this.i = save;
      c.members.push(this.member(c));
    }
    this.i++;
    return c;
  }
  member(c) {
    const mods = this.modifiers(), p = this.t.p;
    if (this.is("{")) return { k: "init", mods, body: this.block(), p };
    if (this.t.k === "kw" && ["if", "for", "while", "return", "do", "switch", "try", "throw", "break", "this", "super", "new"].includes(this.t.v)) this.err("statements must be inside a method, not directly in the class");
    if (this.isId() && (this.is("=", 1) || this.is(".", 1) && this.isId(2) && (this.is("(", 3) || this.is("=", 3) || this.is(".", 3)) || this.is("+=", 1) || this.is("++", 1))) this.err("statements must be inside a method, not directly in the class");
    const params = this.typeParams();
    if (this.isId() && this.is("(", 1)) {
      const name = this.ident();
      if (name !== c.name) this.err(`invalid method declaration; return type required. Write void ${name}(...) if it returns nothing`, p);
      const m = { k: "ctor", mods, name, p, params: this.params(), tparams: params };
      this.throws_();
      m.body = this.lib ? (this.need(";"), null) : this.block();
      return m;
    }
    let ret;
    if (this.is("void")) { ret = { n: "void", args: null, dims: 0, p: this.t.p }; this.i++; } else ret = this.type();
    const np = this.t.p, name = this.ident();
    if (this.is("(")) {
      const m = { k: "method", mods, name, p: np, ret, params: this.params(), tparams: params, body: null };
      this.throws_();
      if (this.is("{")) {
        if (mods.abstract) this.err("abstract methods cannot have a body", np);
        m.body = this.block(); m.end = this.T[this.i - 1].p;
      } else {
        if (!this.is(";")) this.err("'{' or ';' expected", this.T[this.i - 1].e);
        if (this.lib && mods.default) m.body = null;
        this.i++;
        if (!this.lib && !mods.abstract && c.kind !== "interface") this.err("missing method body, or declare abstract. (Is there a ; right after the parentheses?)", np);
      }
      return m;
    }
    const f = { k: "field", mods, p: np, vars: [] };
    let n = name, vp = np;
    for (;;) {
      const ty = { ...ret };
      while (this.is("[")) { this.i++; this.need("]"); ty.dims++; }
      f.vars.push({ n, ty, p: vp, init: this.take("=") ? this.init() : null });
      if (!this.take(",")) break;
      vp = this.t.p; n = this.ident();
    }
    this.need(";");
    return f;
  }
  throws_() { if (this.take("throws")) do this.type(); while (this.take(",")); }
  params() {
    this.need("(");
    const out = [];
    if (!this.is(")")) {
      do {
        this.modifiers();
        const ty = this.type(), p0 = this.t.p;
        const varargs = !!this.take("...");
        if (varargs) ty.dims++;
        if (!this.isId() && (this.is(",") || this.is(")"))) this.err("<identifier> expected. Each parameter needs a type and a name", p0);
        const p = this.t.p, n = this.ident();
        while (this.is("[")) { this.i++; this.need("]"); ty.dims++; }
        out.push({ ty, n, p, varargs });
      } while (this.take(","));
    }
    this.need(")");
    return out;
  }

  /* statements */
  block() {
    const p = this.need("{").p, body = [];
    while (!this.is("}")) {
      if (this.t.k === "eof") this.err("reached end of file while parsing. A { is never closed, so a } is missing", this.T[this.i - 1].p);
      body.push(this.stmt());
    }
    const end = this.T[this.i++].p;
    return { k: "block", body, p, end };
  }
  varDecl() {
    const p = this.t.p, mods = this.modifiers(), ty = this.type(), vars = [];
    do {
      const vp = this.t.p, n = this.ident(), t2 = { ...ty };
      while (this.is("[")) {
        this.i++;
        if (!this.is("]")) this.err(`']' expected. To make an array, write ${ty.n}[] ${n} = new ${ty.n}[size];`);
        this.i++; t2.dims++;
      }
      vars.push({ n, ty: t2, p: vp, init: this.take("=") ? this.init() : null });
    } while (this.take(","));
    return { k: "decl", vars, final: mods.final, p };
  }
  init() { return this.is("{") ? this.arrayInit() : this.expr(); }
  arrayInit() {
    const p = this.need("{").p, items = [];
    while (!this.is("}")) { items.push(this.init()); if (!this.take(",")) break; }
    this.need("}");
    return { k: "arrinit", items, p };
  }
  stmt() {
    const t = this.t, p = t.p;
    if (t.k === "op") {
      if (t.v === "{") return this.block();
      if (t.v === ";") { this.i++; return { k: "empty", p }; }
    }
    if (t.k === "kw") {
      switch (t.v) {
        case "if": {
          this.i++; this.need("("); const c = this.expr(); this.need(")");
          const a = this.stmt(), b = this.take("else") ? this.stmt() : null;
          return { k: "if", c, a, b, p };
        }
        case "else": return this.err("illegal start of statement: 'else' without 'if'. (Is there a ; right after the if's condition, or a missing { }?)");
        case "while": { this.i++; this.need("("); const c = this.expr(); this.need(")"); return { k: "while", c, body: this.stmt(), p }; }
        case "do": { this.i++; const body = this.stmt(); this.need("while"); this.need("("); const c = this.expr(); this.need(")"); this.need(";"); return { k: "do", c, body, p }; }
        case "for": {
          this.i++; this.need("(");
          if (this.looksLikeDecl()) {
            const save = this.i;
            this.modifiers();
            const ty = this.type(), vp = this.t.p;
            if (this.isId() && this.is(":", 1)) { const n = this.ident(); this.i++; const over = this.expr(); this.need(")"); return { k: "each", ty, n, vp, over, body: this.stmt(), p }; }
            this.i = save;
          }
          let init = null;
          if (!this.is(";")) init = this.looksLikeDecl() ? this.varDecl() : { k: "exprs", list: this.exprList(), p };
          this.need(";");
          const c = this.is(";") ? null : this.expr();
          this.need(";");
          const step = this.is(")") ? [] : this.exprList();
          this.need(")");
          return { k: "for", init, c, step, body: this.stmt(), p };
        }
        case "return": { this.i++; const e = this.is(";") ? null : this.expr(); this.need(";"); return { k: "return", e, p }; }
        case "break": case "continue": { this.i++; const label = this.isId() ? this.ident() : null; this.need(";"); return { k: t.v, label, p }; }
        case "throw": { this.i++; const e = this.expr(); this.need(";"); return { k: "throw", e, p }; }
        case "try": {
          this.i++;
          if (this.is("(")) this.err("try with resources isn't available here");
          const body = this.block(), catches = [];
          while (this.take("catch")) {
            this.need("("); this.modifiers();
            const tys = [this.type()];
            while (this.take("|")) tys.push(this.type());
            const n = this.ident(); this.need(")");
            catches.push({ tys, n, body: this.block() });
          }
          const fin = this.take("finally") ? this.block() : null;
          if (!catches.length && !fin) this.err("'try' without 'catch' or 'finally'", p);
          return { k: "try", body, catches, fin, p };
        }
        case "switch": return this.switchStmt();
        case "class": case "interface": return this.err("declare classes outside of methods");
        case "public": case "private": case "protected": case "static": return this.err("illegal start of expression. A method can't be declared inside another method. (Is a } missing above?)");
        case "case": case "default": return this.err(`orphaned ${t.v}`);
        case "assert": break;
        default:
      }
    }
    if (t.k === "id" && this.is(":", 1)) { this.i += 2; return { k: "label", n: t.v, body: this.stmt(), p }; }
    if (this.looksLikeDecl()) { const d = this.varDecl(); if (this.is("(") && d.vars.length === 1) this.err("';' expected. A method can't be declared inside another method. (Is a } missing above?)", this.T[this.i - 1].e); this.need(";"); return d; }
    const e = this.expr();
    if (!["assign", "inc", "call", "new", "ctorcall"].includes(e.k)) this.err("not a statement", e.p);
    this.need(";");
    return { k: "expr", e, p };
  }
  switchStmt() {
    const p = this.T[this.i++].p;
    this.need("("); const e = this.expr(); this.need(")"); this.need("{");
    const cases = [];
    let arrow = false;
    while (!this.take("}")) {
      const c = { labels: [], def: false, body: [], p: this.t.p };
      if (this.take("default")) c.def = true;
      else { this.need("case"); do c.labels.push(this.ternary()); while (this.take(",")); }
      if (this.take("->")) {
        arrow = true;
        c.body.push(this.stmt(), { k: "break", label: null, p: c.p, auto: true });
      } else {
        this.need(":");
        while (!this.is("case") && !this.is("default") && !this.is("}")) { if (this.t.k === "eof") this.need("}"); c.body.push(this.stmt()); }
      }
      cases.push(c);
    }
    return { k: "switch", e, cases, arrow, p };
  }
  exprList() { const l = [this.expr()]; while (this.take(",")) l.push(this.expr()); return l; }

  /* expressions */
  isLambda() {
    if (this.isId() && this.is("->", 1)) return true;
    if (!this.is("(")) return false;
    let j = this.i, d = 0;
    do { const v = this.T[j]; if (v.k === "eof") return false; if (v.k === "op" && v.v === "(") d++; if (v.k === "op" && v.v === ")") d--; j++; } while (d);
    return this.T[j].v === "->" && this.T[j].k === "op";
  }
  lambda() {
    const p = this.t.p, ps = [];
    if (this.isId()) ps.push({ n: this.ident(), ty: null });
    else {
      this.need("(");
      if (!this.is(")")) do { ps.push(this.isId() && (this.is(",", 1) || this.is(")", 1)) ? { p: this.t.p, n: this.ident(), ty: null } : { ty: this.type(), n: this.ident() }); } while (this.take(","));
      this.need(")");
    }
    this.need("->");
    return { k: "lambda", ps, body: this.is("{") ? this.block() : this.expr(), p };
  }
  expr() {
    if (this.isLambda()) return this.lambda();
    const a = this.ternary();
    const t = this.t;
    let op = null, n = 1;
    if (t.k === "op" && ASSIGN.has(t.v)) op = t.v;
    else if (this.is(">") && this.is(">", 1) && this.adj(1)) { if (this.is(">=", 2) && this.adj(2)) { op = ">>>="; n = 3; } }
    else if (this.is(">") && this.is(">=", 1) && this.adj(1)) { op = ">>="; n = 2; }
    if (op) {
      this.i += n;
      if (!["name", "field", "index"].includes(a.k)) this.err("unexpected type: only a variable, a field or an array element can be on the left of " + op, a.p);
      return { k: "assign", op: op.slice(0, -1), a, b: this.expr(), p: t.p };
    }
    return a;
  }
  adj(o) { return this.T[this.i + o].p === this.T[this.i + o - 1].e; }
  ternary() {
    const c = this.binary(1);
    if (!this.is("?")) return c;
    const p = this.T[this.i++].p;
    const a = this.isLambda() ? this.lambda() : this.ternary(); this.need(":");
    return { k: "cond", c, a, b: this.isLambda() ? this.lambda() : this.ternary(), p };
  }
  binop() {
    // >> and >>> are kept as separate > tokens, because List<List<Integer>> ends with one too.
    if (this.is(">") && this.is(">", 1) && this.adj(1)) return this.is(">", 2) && this.adj(2) ? (this.is(">=", 3) ? null : [">>>", 3]) : this.is(">=", 2) && this.adj(2) ? null : [">>", 2];
    if (this.is(">") && this.is(">=", 1) && this.adj(1)) return null;
    const t = this.t;
    return (t.k === "op" || t.v === "instanceof" && t.k === "kw") && BINARY[t.v] ? [t.v, 1] : null;
  }
  binary(min) {
    let a = this.unary();
    for (;;) {
      const o = this.binop();
      if (!o || BINARY[o[0]] < min) return a;
      const p = this.t.p;
      this.i += o[1];
      if (o[0] === "instanceof") { this.take("final"); const ty = this.type(); a = { k: "instanceof", a, ty, bind: this.isId() ? this.ident() : null, p }; continue; }
      a = { k: "bin", op: o[0], a, b: this.binary(BINARY[o[0]] + 1), p };
    }
  }
  unary() {
    const t = this.t;
    if (t.k === "op") {
      if (t.v === "++" || t.v === "--") { this.i++; return { k: "inc", op: t.v[0], pre: true, a: this.unary(), p: t.p }; }
      if (["+", "-", "!", "~"].includes(t.v)) {
        this.i++;
        if (t.v === "-" && this.t.k === "num" && this.t.t === "int" && this.t.v === 2147483648) { this.i++; return { k: "lit", t: "int", v: -2147483648, p: t.p }; }
        return { k: "un", op: t.v, a: this.unary(), p: t.p };
      }
      if (t.v === "(") {
        if (this.T[this.i + 1].k === "kw" && PRIMS.has(this.T[this.i + 1].v)) {
          this.i++; const ty = this.type(); this.need(")");
          return { k: "cast", ty, a: this.unary(), p: t.p };
        }
        // (Type) value: only if what follows can start a value
        if (this.isId(1)) {
          const save = this.i;
          try {
            this.i++;
            const ty = this.type();
            if (this.take(")")) {
              const n = this.t;
              if (["id", "num", "str", "chr"].includes(n.k) || ["(", "!", "~"].includes(n.v) || ["this", "new", "super", "true", "false", "null"].includes(n.v)) return { k: "cast", ty, a: this.isLambda() ? this.lambda() : this.unary(), p: t.p };
            }
          } catch (e) { if (!(e instanceof CompileError)) throw e; }
          this.i = save;
        }
      }
    }
    return this.postfix(this.primary());
  }
  args() {
    this.need("(");
    const a = [];
    if (!this.is(")")) do a.push(this.expr()); while (this.take(","));
    this.need(")");
    return a;
  }
  postfix(e) {
    for (;;) {
      const t = this.t;
      if (this.take(".")) {
        if (this.is("<")) this.typeArgs();
        if (this.take("new")) this.err("outer.new isn't available here", t.p);
        const np = this.t.p;
        if (this.take("this")) { e = { k: "this", p: np }; continue; }
        if (this.is("length") && this.is("(", 1) && false) continue;
        const n = this.ident();
        e = this.is("(") ? { k: "call", on: e, n, args: this.args(), p: np, dot: t.p } : { k: "field", on: e, n, p: np, dot: t.p };
      } else if (this.take("[")) { const i = this.expr(); this.need("]"); e = { k: "index", a: e, i, p: t.p }; }
      else if (this.is("++") || this.is("--")) { this.i++; e = { k: "inc", op: t.v[0], pre: false, a: e, p: t.p }; }
      else if (this.is("::")) this.err("method references (::) aren't available here. Use a lambda, such as x -> x.name()");
      else return e;
    }
  }
  primary() {
    const t = this.t, p = t.p;
    if (t.k === "num") { this.i++; if (t.t === "int" && t.v === 2147483648) this.err("integer number too large: 2147483648 (add an L to make it a long)", p); return { k: "lit", t: t.t, v: t.v, p }; }
    if (t.k === "str") { this.i++; return { k: "lit", t: "String", v: t.v, p }; }
    if (t.k === "chr") { this.i++; return { k: "lit", t: "char", v: t.v, p }; }
    if (t.k === "op") {
      if (t.v === "(") { this.i++; const e = this.expr(); this.need(")"); return { k: "paren", e, p }; }
      if (t.v === "{") this.err("illegal start of expression. An array in { } can only be used when declaring a variable. Anywhere else, write new int[]{...}");
    }
    if (t.k === "kw") {
      switch (t.v) {
        case "true": case "false": this.i++; return { k: "lit", t: "boolean", v: t.v === "true", p };
        case "null": this.i++; return { k: "lit", t: "null", v: null, p };
        case "this": this.i++; return this.is("(") ? { k: "ctorcall", which: "this", args: this.args(), p } : { k: "this", p };
        case "super":
          this.i++;
          if (this.is("(")) return { k: "ctorcall", which: "super", args: this.args(), p };
          this.need(".");
          { const np = this.t.p, n = this.ident(); return this.is("(") ? { k: "call", on: { k: "super", p }, n, args: this.args(), p: np } : { k: "field", on: { k: "this", p }, n, p: np }; }
        case "new": return this.creator();
        case "switch": return this.err("switch expressions aren't available here. Use a switch statement or if / else");
        default:
          if (PRIMS.has(t.v) || t.v === "void") this.err(`'.class' expected. A type like ${t.v} can't be used as a value here`);
          this.err(`illegal start of expression: '${t.v}'`);
      }
    }
    if (t.k === "id") {
      this.i++;
      if (this.is("(")) return { k: "call", on: null, n: t.v, args: this.args(), p };
      return { k: "name", n: t.v, p };
    }
    if (t.k === "eof") this.need("}");
    return this.err("illegal start of expression");
  }
  creator() {
    const p = this.T[this.i++].p, tp = this.t.p;
    let ty;
    if (this.t.k === "kw" && PRIMS.has(this.t.v)) ty = { n: this.T[this.i++].v, args: null, dims: 0, p: tp };
    else {
      let n = this.ident("a type");
      while (this.take(".")) n += "." + this.ident();
      ty = { n, args: this.is("<") ? this.typeArgs() : null, dims: 0, p: tp };
    }
    if (this.is("(")) {
      const args = this.args();
      if (this.is("{")) this.err("anonymous classes aren't available here. Write a class, or use a lambda");
      return { k: "new", ty, args, p };
    }
    if (!this.is("[")) this.err("'(' or '[' expected");
    const dims = [];
    while (this.is("[")) {
      this.i++;
      if (this.take("]")) { ty.dims++; continue; }
      if (ty.dims > dims.length) this.err("']' expected");
      dims.push(this.expr()); this.need("]"); ty.dims++;
    }
    if (!dims.length) { if (!this.is("{")) this.err("array dimension missing"); return { k: "newarr", ty, init: this.arrayInit(), p }; }
    if (this.is("{")) this.err("an array gets either a size in [ ] or values in { }, not both");
    return { k: "newarr", ty, dims, p };
  }
}

/* ------------------------------ types ------------------------------ */
const prim = (n) => ({ k: "prim", n });
const INT = prim("int"), LONG = prim("long"), DOUBLE = prim("double"), BOOL = prim("boolean"), CHAR = prim("char");
const VOID = { k: "void" }, NULL = { k: "null" };
const P = { int: INT, long: LONG, double: DOUBLE, boolean: BOOL, char: CHAR };
const RANK = { char: 1, int: 2, long: 3, double: 4 };
const BOX = { int: "Integer", long: "Long", double: "Double", boolean: "Boolean", char: "Character" };
const UNBOX = { Integer: INT, Long: LONG, Double: DOUBLE, Boolean: BOOL, Character: CHAR };
const arr = (e) => ({ k: "arr", e });
const cls = (c, args = []) => ({ k: "class", c, args });
const isPrim = (t) => t.k === "prim";
const isNum = (t) => t.k === "prim" && t.n !== "boolean";
const isRef = (t) => t.k !== "prim" && t.k !== "void";
const isCls = (t, n) => t.k === "class" && t.c.lib && t.c.name === n;
const isStr = (t) => isCls(t, "String");

function show(t) {
  if (t.k === "prim") return t.n;
  if (t.k === "void") return "void";
  if (t.k === "null") return "<null>";
  if (t.k === "arr") return show(t.e) + "[]";
  if (t.k === "tv") return t.n;
  if (t.k === "fn") return "lambda";
  return t.c.name + (t.args.length ? `<${t.args.map(show).join(",")}>` : "");
}
function subst(t, map) {
  if (!map || !map.size) return t;
  if (t.k === "tv") return map.get(t.id) || t;
  if (t.k === "arr") return arr(subst(t.e, map));
  if (t.k === "class" && t.args.length) return { ...t, args: t.args.map((a) => subst(a, map)) };
  return t;
}
function same(a, b) {
  if (a === b) return true;
  if (a.k !== b.k) return false;
  if (a.k === "prim") return a.n === b.n;
  if (a.k === "arr") return same(a.e, b.e);
  if (a.k === "tv") return a.id === b.id;
  if (a.k === "class") return a.c === b.c && (!a.args.length || !b.args.length || a.args.every((x, i) => same(x, b.args[i]) || x.wild || b.args[i].wild || x.loose || b.args[i].loose));
  return true;
}
const erase = (t) => (t.k === "arr" ? erase(t.e) + "A" : t.k === "tv" ? "Object" : t.k === "class" ? t.c.name : t.n || t.k);

/* ------------------------------ class tables ------------------------------ */
let tvSeq = 0;
class ClassInfo {
  constructor(name, kind, lib) {
    Object.assign(this, { name, kind, lib, params: [], sup: null, ifaces: [], fields: new Map(), methods: new Map(), ctors: [], abstract: false, top: this, tvs: new Map() });
  }
  get thisType() { return cls(this, this.params); }
}
// The type `t` seen as class `c` (List<E> of an ArrayList<Integer> is List<Integer>), or null.
function asSuper(t, c) {
  if (t.k === "tv") return asSuper(t.bound, c);
  if (t.k === "arr") return c.lib && c.name === "Object" ? cls(c) : null;
  if (t.k !== "class") return null;
  if (t.c === c) return t;
  const map = new Map();
  t.c.params.forEach((p, i) => { if (t.args.length) map.set(p.id, t.args[i]); });
  for (const s of [t.c.sup, ...t.c.ifaces]) {
    if (!s) continue;
    const r = asSuper(subst(s, map), c);
    if (r) return r;
  }
  return c.lib && c.name === "Object" ? cls(c) : null;
}
function subtype(a, b) {
  if (a.k === "null") return isRef(b);
  if (a.k === "arr" && b.k === "arr") return isPrim(a.e) || isPrim(b.e) ? same(a.e, b.e) : subtype(a.e, b.e);
  if (b.k === "tv") return a.k === "tv" && (a.id === b.id || subtype(a.bound, b));
  if (b.k !== "class") return same(a, b);
  const s = asSuper(a, b.c);
  if (!s) return false;
  if (!s.args.length || !b.args.length) return true;
  return s.args.every((x, i) => same(x, b.args[i]) || b.args[i].k === "any" || (b.args[i].wild && (subtype(x, b.args[i]) || subtype(b.args[i], x))) || x.wild || x.loose);
}

function resolver(classes, onMissing) {
  // turns a parsed type into a real one; scope: Map of type variables
  const res = (ty, tvs) => {
    let t;
    if (P[ty.n]) t = P[ty.n];
    else if (ty.n === "void") return VOID;
    else if (tvs && tvs.has(ty.n)) t = tvs.get(ty.n);
    else {
      const c = classes(ty.n, ty.p);
      if (!c) return onMissing(ty);
      const args = ty.args ? ty.args.map((a) => res(a, tvs)) : [];
      if (args.length && args.length !== c.params.length) throw new CompileError(c.params.length ? `wrong number of type arguments; required ${c.params.length}` : `type ${c.name} does not take parameters`, ty.p);
      t = cls(c, args);
      t.raw = ty.args === null && c.params.length > 0;
      t.diamond = !!ty.args && ty.args.length === 0;
    }
    if (ty.wild) t = { ...t, wild: true };
    for (let i = 0; i < ty.dims; i++) t = arr(t);
    return t;
  };
  return res;
}

// Fill in a ClassInfo from its declaration: type parameters first, then supertypes, then members.
function declareParams(c, d, res) {
  d.params.forEach((q) => { const v = { k: "tv", n: q.n, id: ++tvSeq, bound: null }; c.params.push(v); c.tvs.set(q.n, v); });
}
function declareSupers(c, d, res, objectType) {
  d.params.forEach((q, i) => { c.params[i].bound = q.bound ? res(q.bound, c.tvs) : objectType; });
  if (d.ext) {
    c.sup = res(d.ext, c.tvs);
    if (c.sup.k !== "class" || c.sup.c.kind === "interface") throw new CompileError("no interface expected here. Use implements for an interface", d.ext.p);
  } else if (c.kind === "class" && !(c.lib && c.name === "Object")) c.sup = objectType;
  c.ifaces = d.impl.map((t) => { const x = res(t, c.tvs); if (x.k !== "class" || x.c.kind !== "interface") throw new CompileError("interface expected here", t.p); return x; });
  c.abstract = !!d.mods.abstract || c.kind === "interface";
}
function tparamsOf(m, c, res, objectType) {
  let tvs = m.mods.static ? new Map() : c.tvs;
  const own = [];
  if (m.tparams && m.tparams.length) {
    tvs = new Map(tvs);
    m.tparams.forEach((q) => { const v = { k: "tv", n: q.n, id: ++tvSeq, bound: objectType }; tvs.set(q.n, v); own.push(v); });
    m.tparams.forEach((q, i) => { if (q.bound) own[i].bound = res(q.bound, tvs); });
  }
  return { tvs, own };
}
function declareMembers(c, d, res, objectType) {
  for (const m of d.members) {
    if (m.k === "field") {
      for (const v of m.vars) {
        if (c.fields.has(v.n)) throw new CompileError(`variable ${v.n} is already defined in class ${c.name}`, v.p);
        const st = !!m.mods.static || c.kind === "interface";
        c.fields.set(v.n, { n: v.n, t: res(v.ty, st ? new Map() : c.tvs), static: st, final: !!m.mods.final || c.kind === "interface", private: !!m.mods.private, c, init: v.init, p: v.p, js: st ? `s$${c.js}$${v.n}` : `_${v.n}` });
      }
    } else if (m.k === "method" || m.k === "ctor") {
      const { tvs, own } = tparamsOf(m, c, res, objectType);
      const info = {
        n: m.name, c, d: m, own, tvs, static: !!m.mods.static, private: !!m.mods.private,
        abstract: !!m.mods.abstract || (c.kind === "interface" && !m.body && !m.mods.static && !m.mods.default),
        params: m.params.map((q) => res(q.ty, tvs)), names: m.params.map((q) => q.n), varargs: m.params.some((q) => q.varargs),
        ret: m.k === "ctor" ? VOID : res(m.ret, tvs), p: m.p, pub: !!m.mods.public || c.kind === "interface" || c.lib,
      };
      const list = m.k === "ctor" ? c.ctors : c.methods.get(m.name) || [];
      if (list.some((o) => o.params.length === info.params.length && o.params.every((q, i) => same(q, info.params[i])))) throw new CompileError(`${m.k === "ctor" ? "constructor" : "method"} ${sig(info)} is already defined in class ${c.name}`, m.p);
      list.push(info);
      if (m.k === "ctor") info.js = `$c${c.ctors.length - 1}`;
      else c.methods.set(m.name, list);
    }
  }
}
const sig = (m) => `${m.n}(${m.params.map(show).join(",")})`;
const supers = (c) => [c.sup, ...c.ifaces].filter(Boolean);
function nameMethods(c) {
  if (c.named) return;
  c.named = true;
  supers(c).forEach((s) => nameMethods(s.c));
  const taken = new Map();
  const collect = (k, map) => { for (const s of supers(k)) { const m2 = argMap(subst(s, map)); for (const l of s.c.methods.values()) for (const m of l) if (!m.static) taken.set(m.js, { m, map: m2 }); collect(s.c, m2); } };
  collect(c, new Map());
  for (const l of c.methods.values()) {
    for (const m of l) {
      const over = m.static ? null : [...taken.values()].find((o) => o.m.n === m.n && o.m.params.length === m.params.length && o.m.params.every((q, i) => { const w = subst(q, o.map); return same(w, m.params[i]) || (w.k === "tv" && m.params[i].k === "tv") || (w.k === "class" && w.c.name === "Object" && c.lib); }));
      if (over) {
        m.js = over.m.js; m.over = over.m;
        const want = subst(over.m.ret, over.map);
        if (!c.lib && !(same(m.ret, want) || (isRef(m.ret) && isRef(want) && (subtype(m.ret, want) || want.k === "tv")))) throw new CompileError(`${sig(m)} in ${c.name} can't override ${sig(over.m)} in ${over.m.c.name}: return type ${show(m.ret)} is not compatible with ${show(want)}`, m.p);
        if (!c.lib && over.m.pub && over.m.c.lib && !m.pub) throw new CompileError(`${sig(m)} in ${c.name} can't override ${sig(over.m)} in ${over.m.c.name}: it has to be public`, m.p);
        if (!c.lib && over.m.pub && over.m.c.kind === "interface" && !m.pub) throw new CompileError(`${sig(m)} in ${c.name} can't implement ${sig(over.m)} in ${over.m.c.name}: it has to be public, because everything in an interface is public`, m.p);
        continue;
      }
      let js = `${m.n}$${m.params.length}`;
      if (l.some((o) => o !== m && o.js === js) || taken.has(js)) js += "$" + m.params.map(erase).join("_");
      m.js = js;
    }
  }
}
const argMap = (t) => { const m = new Map(); if (t.k === "class" && t.args.length) t.c.params.forEach((p, i) => m.set(p.id, t.args[i])); return m; };
// Every method called n that a value of type t has: [{m, map}], nearest first.
function methodsOf(t, n, out = [], seen = new Set()) {
  if (t.k === "tv") return methodsOf(t.bound, n, out, seen);
  if (t.k !== "class") return out;
  const map = argMap(t);
  for (const m of t.c.methods.get(n) || []) if (!seen.has(m.js) || m.static) { seen.add(m.js); out.push({ m, map }); }
  for (const s of supers(t.c)) methodsOf(subst(s, map), n, out, seen);
  if (t.c.kind === "interface" && !t.c.ifaces.length && OBJECT.t) methodsOf(OBJECT.t, n, out, seen);
  return out;
}
function fieldOf(t, n) {
  if (t.k === "tv") return fieldOf(t.bound, n);
  if (t.k !== "class") return null;
  const f = t.c.fields.get(n);
  if (f) return { f, t: subst(f.t, argMap(t)) };
  for (const s of supers(t.c)) { const r = fieldOf(subst(s, argMap(t)), n); if (r) return r; }
  return null;
}
const OBJECT = { t: null };

/* the library's classes, from the Java-style declarations in javalib.js */
const LIBS = new Map();
(function loadLibrary() {
  const decls = new Parser(Lib.DECLARATIONS, true).unit().classes;
  const get = (n) => LIBS.get(n);
  const res = resolver(get, (ty) => { throw new Error("library type " + ty.n); });
  for (const d of decls) {
    const c = new ClassInfo(d.name.replace("$", "."), d.kind, true);
    c.js = `L.${d.name}`;
    LIBS.set(c.name, c);
    c.d = d;
  }
  OBJECT.t = cls(LIBS.get("Object"));
  const all = [...LIBS.values()];
  all.forEach((c) => declareParams(c, c.d));
  all.forEach((c) => declareSupers(c, c.d, res, OBJECT.t));
  all.forEach((c) => declareMembers(c, c.d, res, OBJECT.t));
  all.forEach(nameMethods);
})();
const LANG = new Set("Object String Integer Long Double Boolean Character Number Math System StringBuilder Comparable Iterable Runnable CharSequence Throwable Exception Error RuntimeException IllegalArgumentException IllegalStateException IndexOutOfBoundsException ArrayIndexOutOfBoundsException StringIndexOutOfBoundsException NullPointerException ArithmeticException NumberFormatException ClassCastException NegativeArraySizeException UnsupportedOperationException StackOverflowError OutOfMemoryError InterruptedException Viz".split(" "));
const FUNCTIONAL = new Set("Function BiFunction Predicate Supplier Consumer BiConsumer UnaryOperator BinaryOperator IntBinaryOperator ToIntFunction".split(" "));
const STR = cls(LIBS.get("String"));
// Overloads that need no code of their own (Arrays.sort for int[], double[]...) share the first one's.
const libName = (m) => { const o = Lib.L[m.c.name.replace(".", "$")] || {}; return o[m.js] || (o.prototype && o.prototype[m.js]) ? m.js : `${m.n}$${m.params.length}`; };
const boxOf = (t) => cls(LIBS.get(BOX[t.n]));
const unboxed = (t) => (t.k === "prim" ? t : t.k === "class" && t.c.lib && UNBOX[t.c.name]) || null;

/* ------------------------------ compiler ------------------------------ */
const js = JSON.stringify;
const LINKISH = new Set(["data", "value", "key"]);

class Compiler {
  constructor(src, opts) {
    this.src = src; this.opts = opts || {}; this.classes = new Map(); this.all = []; this.used = new Set();
    this.starts = [0];
    for (let i = 0; i < src.length; i++) if (src[i] === "\n") this.starts.push(i + 1);
    this.lineBase = 0;
  }
  line(p) { let lo = 0, hi = this.starts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.starts[m] <= p) lo = m; else hi = m - 1; } return lo + 1; }
  ln(p) { return this.snippet ? 0 : this.line(p); }
  err(m, p) { throw new CompileError(m, p); }

  findClass(n, p) {
    const short = n.replace(/^java\.(util|lang)\.(function\.)?/, "");
    let c = this.classes.get(n) || this.classes.get(n.split(".").pop());
    if (c && !LIBS.has(n)) return c;
    if (c) return c;
    c = LIBS.get(short);
    if (!c) return null;
    if (LANG.has(short) || short !== n || this.snippet) return c;
    const pkg = FUNCTIONAL.has(short) ? "java.util.function" : "java.util";
    const top = short.split(".")[0];
    if (!this.imports.some((q) => q.n === `${pkg}.*` || q.n === `${pkg}.${top}` || q.n === `${pkg}.${short}`)) this.err(`cannot find symbol: class ${short}. To use it, add  import ${pkg}.${top};  at the top of the file`, p);
    return c;
  }

  program() {
    const unit = new Parser(this.src).unit();
    this.imports = unit.imports;
    for (const q of unit.imports) if (!/^java\.(util|lang|io|math|text)\b/.test(q.n)) this.err(`package ${q.n.replace(/\.[^.]*$/, "")} does not exist here`, q.p);
    if (unit.loose.length) {
      let main = unit.classes.find((c) => c.name === "Main");
      if (!main) { main = { name: "Main", kind: "class", mods: {}, p: 0, params: [], ext: null, impl: [], members: [], inner: [] }; unit.classes.push(main); }
      unit.loose.forEach((m) => { m.mods.static = true; });
      main.members.push(...unit.loose);
    }
    const decls = [];
    const flat = (d, outer) => {
      const c = new ClassInfo(d.name, d.kind, false);
      if (this.classes.has(d.name)) this.err(`duplicate class: ${d.name}`, d.p);
      c.js = `C$${d.name}`; c.d = d; c.top = outer ? outer.top : c;
      this.classes.set(d.name, c); decls.push(c);
      d.inner.forEach((x) => flat(x, c));
    };
    unit.classes.forEach((d) => flat(d, null));
    this.res = resolver((n, p) => this.findClass(n, p), (ty) => this.err(`cannot find symbol: class ${ty.n}`, ty.p));
    decls.forEach((c) => declareParams(c, c.d));
    decls.forEach((c) => declareSupers(c, c.d, this.res, OBJECT.t));
    decls.forEach((c) => { for (let s = c.sup, k = 0; s; s = s.c.sup) if (s.c === c || k++ > 50) this.err("cyclic inheritance involving " + c.name, c.d.p); });
    decls.forEach((c) => declareMembers(c, c.d, this.res, OBJECT.t));
    decls.forEach(nameMethods);
    decls.forEach((c) => this.checkAbstract(c));
    // parents before children, so `class B extends A` finds A
    const order = [], seen = new Set();
    const visit = (c) => { if (seen.has(c) || c.lib) return; seen.add(c); supers(c).forEach((s) => visit(s.c)); order.push(c); };
    decls.forEach(visit);
    let out = "", statics = "";
    const inits = [];
    for (const c of order) {
      out += this.genClass(c) + "\n";
      const { decl, init } = this.genStatics(c);
      statics += decl; inits.push([c, init]);
    }
    inits.sort((a, b) => (a[0].name === "Main") - (b[0].name === "Main"));
    const main = this.classes.get("Main") && (this.classes.get("Main").methods.get("main") || []).find((m) => m.static && m.params.length <= 1)
      || [...this.classes.values()].flatMap((c) => c.methods.get("main") || []).find((m) => m.static && m.params.length <= 1);
    this.home = this.classes.get("Main") || (main && main.c) || decls[0];
    this.hasMain = !!main;
    this.decls = decls;
    return `"use strict";\nlet S=0,M=0,LN=0,CMP=0;const SV={};\n${statics}\n${out}\nreturn {\nstatics(){${inits.map((x) => x[1]).join("")}},\nmain(){${main ? `${main.c.js}.${main.js}(${main.params.length ? 'R.arrOf("String",[])' : ""});` : ""}},\nev(s){return eval(s)},\nbudget(n){S=0;M=n},steps(){return S},\nline(){return LN},setLine(n){LN=n},\ncmp(){return CMP},setCmp(n){CMP=n},SV\n};`;
  }

  checkAbstract(c) {
    if (c.abstract) return;
    const missing = [];
    const walk = (t) => { for (const s of supers(t.c)) { const st = subst(s, argMap(t)); for (const l of st.c.methods.values()) for (const m of l) if (m.abstract) { const got = methodsOf(cls(c, c.params), m.n).find((q) => q.m.js === m.js && !q.m.abstract); if (!got && !["equals", "hashCode", "toString"].includes(m.n)) missing.push([m, st]); } walk(st); } };
    walk(cls(c, c.params));
    if (missing.length && !(c.sup && c.sup.c.lib && c.sup.c.name !== "Object")) {
      const [m, t] = missing[0];
      const want = `${m.n}(${m.params.map((q) => show(subst(q, argMap(t)))).join(",")})`;
      const near = c.methods.get(m.n);
      this.err(`${c.name} is not abstract and does not override abstract method ${want} in ${m.c.name}${near ? `. (Your ${sig(near[0])} has different parameters)` : ""}`, c.d.p);
    }
    for (const l of c.methods.values()) for (const m of l) if (m.abstract) this.err(`${c.name} is not abstract, so it can't have the abstract method ${sig(m)}`, m.p);
  }

  genStatics(c) {
    let decl = "", init = "";
    this.begin(c, { static: true, ret: VOID, tvs: new Map(), clinit: true });
    for (const m of c.d.members) {
      if (m.k === "field") for (const v of m.vars) {
        const f = c.fields.get(v.n);
        if (!f.static) continue;
        decl += `let ${f.js}=${this.zero(f.t)};`;
        if (v.init) init += `LN=${this.ln(v.p)};${f.js}=${this.initValue(v.init, f.t)};`;
      }
      if (m.k === "init" && m.mods.static) init += this.stmt(m.body);
    }
    return { decl, init: this.temps() + init };
  }
  zero(t) { return t.k !== "prim" ? "null" : t.n === "boolean" ? "false" : t.n === "long" ? "0n" : "0"; }

  genClass(c) {
    const lines = [];
    const ext = c.sup ? (c.sup.c.lib ? c.sup.c.js : c.sup.c.js) : "L.Object";
    const inst = [...c.fields.values()].filter((f) => !f.static);
    lines.push(`constructor(){super();${inst.map((f) => `this._${f.n}=${this.zero(f.t)};`).join("")}}`);
    // instance initialisers, run by every constructor that doesn't call this(...)
    this.begin(c, { static: false, ret: VOID, tvs: c.tvs, clinit: true });
    let init = "";
    for (const m of c.d.members) {
      if (m.k === "field") for (const v of m.vars) { const f = c.fields.get(v.n); if (!f.static && v.init) init += `LN=${this.ln(v.p)};this._${v.n}=${this.initValue(v.init, f.t)};`; }
      if (m.k === "init" && !m.mods.static) init += this.stmt(m.body);
    }
    lines.push(`$i$${c.name}(){${this.temps()}${init}}`);
    if (!c.ctors.length && c.kind === "class") lines.push(`$c0(){${this.superInit(c, [], c.d.p)}this.$i$${c.name}();return this;}`);
    c.ctors.forEach((m) => lines.push(this.genMethod(c, m, true)));
    const extra = [];
    for (const l of c.methods.values()) for (const m of l) if (m.d.body) lines.push((m.static ? "static " : "") + this.genMethod(c, m, false));
    const meta = `{name:${js(c.name)},abstract:${c.abstract},fields:${js(inst.map((f) => [f.n, f.t.k === "prim" ? f.t.n : ""]))},ifaces:[${c.ifaces.map((t) => t.c.js).join(",")}]}`;
    return `class ${c.js} extends ${ext} {\n${lines.join("\n")}\n}\n${c.js}.$m=${meta};R.mix(${c.js});${extra.join("")}`;
  }
  superInit(c, args, p) {
    const s = c.sup;
    if (!s) return "";
    if (s.c.lib) {
      if (s.c.name === "Object") { if (args.length) this.err("constructor Object cannot be applied to given types", p); return ""; }
      const a = args.map((x) => this.expr(x));
      return `this.$c(${a.map((x) => this.boxed(x)).join(",")});`;
    }
    if (!s.c.ctors.length) { if (args.length) this.err(`constructor ${s.c.name} in class ${s.c.name} takes no arguments`, p); return `super.$c0();`; }
    const r = this.pickCall(s.c.ctors.map((m) => ({ m, map: argMap(s) })), args, p, s.c.name, true);
    return `super.${r.m.js}(${r.js});`;
  }

  /* ---- method context ---- */
  begin(c, m) {
    this.cls = c; this.m = m; this.scopes = [new Map()]; this.tmp = 0; this.loops = []; this.alive = true; this.asg = new Set(); this.varSeq = 0;
  }
  temps() { return this.tmp ? `let ${Array.from({ length: this.tmp }, (_, i) => "t" + i).join(",")};` : ""; }
  temp() { return "t" + this.tmp++; }
  declare(n, t, p, assigned, extra) {
    for (const s of this.scopes) if (s.has(n) && !s.get(n).session) this.err(`variable ${n} is already defined in this method`, p);
    const v = { n, t, js: `v_${n}`, ...extra };
    if (this.snippet && this.scopes.length === 1) { v.js = `SV.v_${n}`; v.session = true; }
    this.scopes[this.scopes.length - 1].set(n, v);
    if (assigned) this.asg.add(v);
    return v;
  }
  local(n) { for (let i = this.scopes.length - 1; i >= 0; i--) if (this.scopes[i].has(n)) return this.scopes[i].get(n); return null; }

  genMethod(c, m, ctor) {
    this.begin(c, m);
    m.d.params.forEach((q, i) => this.declare(q.n, m.params[i], q.p, true));
    const isMain = m.static && m.n === "main" && m.params.length <= 1;
    let head = "";
    let body = m.d.body.body;
    if (ctor) {
      const first = body[0] && body[0].k === "expr" && body[0].e.k === "ctorcall" ? body[0].e : null;
      if (first) body = body.slice(1);
      if (first && first.which === "this") {
        const r = this.pickCall(c.ctors.map((x) => ({ m: x, map: new Map() })), first.args, first.p, c.name, true);
        head = `this.${r.m.js}(${r.js});`;
      } else head = this.superInit(c, first ? first.args : [], first ? first.p : m.p) + `this.$i$${c.name}();`;
    }
    const stmts = body.map((s) => this.stmt(s)).join("\n");
    if (!ctor && m.ret !== VOID && this.alive) this.err("missing return statement", m.d.end);
    const ps = m.d.params.map((q) => "v_" + q.n).join(",");
    let tail = "";
    if (isMain) tail = this.alive ? `R.end(${this.scopeDump()});` : "";
    const trace = !ctor && !isMain && this.opts.trace && (this.opts.trace === true || this.opts.trace.has(m.n));
    const enter = `if(++S>M)R.over(${this.ln(m.p)});`;
    const code = `${this.temps()}${head}${stmts}${tail}${ctor ? "return this;" : ""}`;
    if (trace) return `${m.js}(${ps}){${enter}const e$=R.callIn(${js(m.n)},[${m.d.params.map((q, i) => `[${js(q.n)},${this.box("v_" + q.n, m.params[i])}]`).join(",")}]);let r$,k$=false;try{r$=(()=>{${code}})();k$=true;return r$;}finally{R.callOut(e$,k$,${m.ret === VOID ? "undefined" : this.box("r$", m.ret)});}}`;
    return `${m.js}(${ps}){${enter}${code}}`;
  }
  // the variables in sight, for a picture: {name: [value, primitive type]}
  scopeDump() {
    const out = [];
    this.scopes.forEach((s) => s.forEach((v) => { if (this.asg.has(v) && !(v.n === "args" && this.m.n === "main")) out.push(`${js(v.n)}:${this.box(v.js, v.t)}`); }));
    const st = [];
    const main = this.classes.get("Main") || this.cls;
    main.fields.forEach((f) => { if (f.static) st.push(`${js(f.n)}:${this.box(f.js, f.t)}`); });
    return `{vars:{${out.join(",")}},statics:{${st.join(",")}},self:${this.m.static ? "null" : "this"}}`;
  }

  /* ---- statements ---- */
  scoped(f) { this.scopes.push(new Map()); const r = f(); this.scopes.pop(); return r; }
  stmt(s) {
    if (!this.alive && s.k !== "empty" && !s.auto) this.err("unreachable statement", s.p);
    if (!this.alive) return "";
    const L = `LN=${this.ln(s.p)};`;
    switch (s.k) {
      case "empty": return "";
      case "block": return this.scoped(() => "{" + s.body.map((x) => this.stmt(x)).join("\n") + "}");
      case "decl": return L + this.decl(s);
      case "exprs": return L + s.list.map((e) => this.effect(e)).join(";") + ";";
      case "expr": return L + this.effect(s.e) + ";";
      case "if": {
        const c = this.cond(s.c), before = this.asg;
        const bind = this.bindings; this.bindings = null;
        const extra = bind ? this.declare(bind.n, bind.t, s.p, true) : null;
        this.asg = new Set(before); if (extra) this.asg.add(extra);
        const a = this.sub(s.a), aAlive = this.alive, aSet = this.asg;
        if (extra) this.scopes[this.scopes.length - 1].delete(bind.n);
        this.alive = true; this.asg = new Set(before);
        const b = s.b ? this.sub(s.b) : "", bAlive = this.alive, bSet = this.asg;
        this.alive = aAlive || bAlive;
        this.asg = !aAlive ? bSet : !bAlive ? aSet : new Set([...aSet].filter((v) => bSet.has(v)));
        return `${extra ? `let ${extra.js};` : ""}${L}if(${c}){${a}}${s.b ? `else{${b}}` : ""}`;
      }
      case "while": {
        const always = this.constBool(s.c);
        const c = this.cond(s.c);
        if (always === false) this.err("unreachable statement: the loop's condition is always false", s.p);
        const body = this.loop(s, () => this.sub(s.body), always === true);
        return `${this.takeLabel()}while(LN=${this.ln(s.p)},${c}){${this.tick(s.p)}${body}}`;
      }
      case "do": {
        const lab = this.takeLabel();
        const before = this.asg;
        const lp = { broke: false, cont: false, sets: [] };
        this.loops.push(lp);
        const body = this.sub(s.body);
        this.loops.pop();
        const reach = this.alive || lp.cont;
        if (!reach && !lp.broke) { this.alive = false; return `${lab}do{${this.tick(s.p)}${body}}while(true);`; }
        this.alive = true;
        const always = this.constBool(s.c), c = this.cond(s.c);
        this.alive = always !== true || lp.broke;
        if (lp.broke || lp.cont) this.asg = new Set([...before]);
        return `${lab}do{${this.tick(s.p)}${body}}while(LN=${this.ln(s.c.p)},${c});`;
      }
      case "for": return this.scoped(() => {
        const lab = this.takeLabel();
        let init = "";
        if (s.init) init = this.stmt(s.init);
        const always = s.c ? this.constBool(s.c) : true;
        const c = s.c ? this.cond(s.c) : "true";
        const inner = this.loop(s, () => this.sub(s.body), always === true, () => s.step.map((e) => this.effect(e)).join(","));
        const names = s.init && s.init.k === "decl" ? "" : "";
        return `{${names}${init}${lab}for(;LN=${this.ln(s.p)},${c};${this.stepJs}){${this.tick(s.p)}${inner}}}`;
      });
      case "each": return this.scoped(() => {
        const lab = this.takeLabel();
        const o = this.expr(s.over);
        let et, items;
        if (o.t.k === "arr") { et = o.t.e; items = `R.arr(${o.js},${this.ln(s.p)})`; }
        else {
          const it = isRef(o.t) && o.t.k !== "null" ? asSuper(o.t, LIBS.get("Iterable")) : null;
          if (!it) this.err("for-each not applicable to expression type: required array or java.lang.Iterable, found " + show(o.t), s.over.p);
          et = it.args[0] || OBJECT.t; items = `R.iter(${o.js},${this.ln(s.p)})`;
        }
        const t = s.ty.n === "var" && !this.classes.has("var") ? et : this.res(s.ty, this.m.tvs);
        const v = this.declare(s.n, t, s.vp, true, { taint: true });
        const body = this.loop(s, () => this.sub(s.body), false);
        const k = `k$${this.varSeq++}`;
        return `${lab}for(const ${k} of ${items}){${this.tick(s.p)}LN=${this.ln(s.p)};let ${v.js}=${this.conv({ js: k, t: et }, t, s.vp)};${body}}`;
      });
      case "return": {
        if (this.m.lambda) {
          this.alive = false;
          if (!s.e) return "return;";
          const e = this.expr(s.e, this.m.ret);
          return `${L}return ${this.m.ret ? this.conv(e, this.m.ret, s.e.p) : this.boxed(e)};`;
        }
        if (this.m.clinit) this.err("return outside method", s.p);
        const ret = this.m.ret;
        const isMain = this.m.static && this.m.n === "main" && this.m.params && this.m.params.length <= 1;
        if (ret === VOID) {
          if (s.e) this.err(`incompatible types: unexpected return value. The method ${this.m.n || ""} is void, so it can't return a value`, s.e.p);
          const d = isMain ? `R.end(${this.scopeDump()});` : "";
          this.alive = false;
          return `${L}${d}return ${this.m.d && this.m.d.k === "ctor" ? "this" : ""};`;
        }
        if (!s.e) this.err("incompatible types: missing return value", s.p);
        const v = this.conv(this.expr(s.e, ret), ret, s.e.p);
        this.alive = false;
        return `${L}return ${v};`;
      }
      case "break": case "continue": {
        let lp;
        if (s.label) { lp = this.loops.find((q) => q.label === s.label); if (!lp) this.err("undefined label: " + s.label, s.p); }
        else {
          lp = [...this.loops].reverse().find((q) => s.k === "break" || !q.sw);
          if (!lp) this.err(`${s.k} outside ${s.k === "break" ? "switch or loop" : "of loop"}`, s.p);
        }
        if (s.k === "break") { lp.broke = true; lp.sets.push(this.asg); } else lp.cont = true;
        this.alive = false;
        return `${s.k}${s.label ? " l_" + s.label : ""};`;
      }
      case "label": { this.pending = s.n; const lp = { label: s.n, broke: false, sets: [] }; if (!["while", "do", "for", "each"].includes(s.body.k)) this.err("a label must be in front of a loop", s.p); void lp; return this.stmt(s.body); }
      case "throw": {
        const e = this.expr(s.e);
        if (!(isRef(e.t) && e.t.k === "class" && asSuper(e.t, LIBS.get("Throwable")))) this.err(`incompatible types: ${show(e.t)} cannot be converted to Throwable. Throw an exception, such as new RuntimeException("message")`, s.e.p);
        this.alive = false;
        return `${L}R.thro(${e.js},${this.ln(s.p)});`;
      }
      case "try": return this.tryStmt(s);
      case "switch": return this.switchStmt(s);
      default: throw new Error("stmt " + s.k);
    }
  }
  takeLabel() { this.label = this.pending || null; this.pending = null; return this.label ? `l_${this.label}:` : ""; }
  tick(p) { return `if(++S>M)R.over(${this.ln(p)});`; }
  // body of if / for / while: its own scope even without braces
  sub(s) {
    if (s.k === "decl") this.err("variable declaration not allowed here. Put { } around it", s.p);
    return this.scoped(() => this.stmt(s));
  }
  loop(s, body, always, step) {
    const lp = { label: this.label || this.pending || null, broke: false, cont: false, sets: [] };
    if (this.pending && s.k === "while") lp.label = this.pending;
    const before = this.asg;
    this.asg = new Set(before);
    this.loops.push(lp);
    const b = body();
    this.stepJs = "";
    this.alive = true;
    if (step) this.stepJs = step();
    this.loops.pop();
    this.alive = !always || lp.broke;
    this.asg = always && lp.sets.length ? new Set([...lp.sets[0]].filter((v) => lp.sets.every((q) => q.has(v)))) : before;
    return b;
  }
  decl(s) {
    let out = "";
    for (const v of s.vars) {
      if (v.ty.n === "var" && !this.classes.has("var")) {
        if (!v.init || v.init.k === "arrinit") this.err(`cannot infer type for local variable ${v.n}`, v.p);
        const e = this.expr(v.init);
        if (e.t === NULL || e.t === VOID) this.err(`cannot infer type for local variable ${v.n}`, v.p);
        const d = this.declare(v.n, e.t, v.p, true, { taint: e.taint, final: s.final });
        out += (d.session ? "" : "let ") + `${d.js}=${e.js};`;
        continue;
      }
      const t = this.res(v.ty, this.m.tvs);
      if (this.local(v.n)) this.declare(v.n, t, v.p, false);
      const d = { n: v.n };
      let init = "", taint = false;
      if (v.init) {
        if (v.init.k !== "arrinit") { const e = this.expr(v.init, t); taint = e.taint; init = this.conv(e, t, v.init.p); } else init = this.initValue(v.init, t);
      }
      const x = this.declare(d.n, t, v.p, !!v.init, { taint, final: s.final });
      if (x.session) out += v.init ? `${x.js}=${init};` : `${x.js}=undefined;`;
      else out += `let ${x.js}${v.init ? "=" + init : ""};`;
    }
    return out;
  }
  initValue(e, t) {
    if (e.k !== "arrinit") return this.conv(this.expr(e, t), t, e.p);
    if (t.k !== "arr") this.err(`illegal initializer for ${show(t)}. Only an array can be set with { }`, e.p);
    return `R.arrOf(${js(this.elemTag(t.e))},[${e.items.map((x) => this.initValue(x, t.e)).join(",")}])`;
  }
  elemTag(t) { return t.k === "prim" ? t.n : t.k === "arr" ? this.elemTag(t.e) + "[]" : t.k === "tv" ? "Object" : t.c.name; }
  tryStmt(s) {
    const before = this.asg;
    this.asg = new Set(before);
    let out = `try{${this.sub(s.body)}}`;
    let alive = this.alive, sets = alive ? [this.asg] : [];
    if (s.catches.length) {
      out += "catch(x$){x$=R.wrap(x$,LN);";
      s.catches.forEach((c, i) => {
        const tys = c.tys.map((t) => { const q = this.res(t, this.m.tvs); if (!(q.k === "class" && asSuper(q, LIBS.get("Throwable")))) this.err(`incompatible types: ${show(q)} cannot be converted to Throwable`, t.p); return q; });
        this.alive = true; this.asg = new Set(before);
        out += `${i ? "else " : ""}if(${tys.map((q) => `x$ instanceof ${q.c.js}`).join("||")}){`;
        out += this.scoped(() => { const v = this.declare(c.n, tys.length === 1 ? tys[0] : cls(LIBS.get("RuntimeException")), c.body.p, true); return `let ${v.js}=x$;${this.stmt(c.body)}`; }) + "}";
        if (this.alive) { alive = true; sets.push(this.asg); }
      });
      out += "else throw x$;}";
    }
    this.alive = alive;
    this.asg = sets.length ? new Set([...sets[0]].filter((v) => sets.every((q) => q.has(v)))) : before;
    if (s.fin) { const was = this.alive; this.alive = true; out += `finally{${this.sub(s.fin)}}`; this.alive = this.alive && was; }
    return out;
  }
  switchStmt(s) {
    const e = this.expr(s.e);
    const u = unboxed(e.t), t = isStr(e.t) ? STR : u;
    if (!t || t === BOOL || t === LONG || t === DOUBLE) this.err(`a switch can't use a value of type ${show(e.t)} here`, s.e.p);
    const val = t === STR ? `R.nn(${e.js},${this.ln(s.p)})` : this.conv(e, t, s.e.p);
    const lp = { sw: true, broke: false, sets: [] };
    this.loops.push(lp);
    const before = this.asg;
    let out = `LN=${this.ln(s.p)};switch(${val}){`, def = false;
    const seen = new Set();
    this.scopes.push(new Map());
    s.cases.forEach((c) => {
      this.alive = true; this.asg = new Set(before);
      if (c.def) { def = true; out += "default:"; }
      c.labels.forEach((q) => {
        const x = this.expr(q);
        if (x.c === undefined) this.err("constant expression required", q.p);
        const v = this.conv(x, t, q.p);
        if (seen.has(v)) this.err("duplicate case label", q.p);
        seen.add(v);
        out += `case ${v}:`;
      });
      out += s.arrow ? this.scoped(() => "{" + c.body.map((x) => this.stmt(x)).join("\n") + "}") : c.body.map((x) => this.stmt(x)).join("\n");
    });
    this.scopes.pop();
    this.loops.pop();
    const last = this.alive;
    const lastSet = this.asg;
    this.alive = !def || last || lp.broke || !s.cases.length;
    const sets = [...lp.sets]; if (last) sets.push(lastSet); if (!def) sets.push(before);
    this.asg = sets.length ? new Set([...sets[0]].filter((v) => sets.every((q) => q.has(v)))) : before;
    return out + "}";
  }
  constBool(e) { while (e.k === "paren") e = e.e; return e.k === "lit" && e.t === "boolean" ? e.v : undefined; }
  cond(e) {
    this.bindings = null;
    const x = this.expr(e);
    if (e.k === "assign" && !e.op && !(unboxed(x.t) === BOOL)) this.err(`incompatible types: ${show(x.t)} cannot be converted to boolean. To compare, use == instead of =`, e.p);
    return this.conv(x, BOOL, e.p);
  }
  effect(e) {
    if (e.k === "ctorcall") this.err(`call to ${e.which} must be the first statement in a constructor`, e.p);
    if (!["assign", "inc", "call", "new"].includes(e.k)) this.err("not a statement", e.p);
    return this.expr(e, undefined, true).js;
  }

  /* ---- conversions ---- */
  box(j, t) {
    if (t.k !== "prim") return j;
    if (t.n === "double") return `R.D(${j})`;
    if (t.n === "char") return `R.Ch(${j})`;
    return j;
  }
  boxed(x) { return this.box(x.js, x.t); }
  widen(j, from, to) {
    if (from.n === to.n) return j;
    if (to.n === "long") return /^\(?-?\d+\)?$/.test(j) ? j.replace(/[()]/g, "") + "n" : `BigInt(${j})`;
    if (from.n === "long" && to.n === "double") return `Number(${j})`;
    return j;
  }
  unbox(x) {
    const u = unboxed(x.t);
    if (!u) return null;
    if (x.t.k === "prim") return x;
    const why = this.snippet ? "0" : this.line(this.at || 0);
    return { ...x, js: u.n === "double" || u.n === "char" ? `R.ub(${x.js},${why}).v` : `R.ub(${x.js},${why})`, t: u };
  }
  canConv(t, to, strict, x) {
    if (to.k === "any") return t.k !== "void";
    if (t.k === "fn") return this.funcOf(to) !== null && this.funcOf(to).m.params.length === t.n;
    if (t.k === "void" || to.k === "void") return false;
    if (t.k === "prim" && to.k === "prim") {
      if (t.n === to.n) return true;
      if (!RANK[t.n] || !RANK[to.n]) return false;
      return RANK[t.n] < RANK[to.n];
    }
    if (t.k === "prim") return !strict && (to.k === "tv" ? false : subtype(boxOf(t), to));
    if (to.k === "prim") { const u = !strict && unboxed(t); return !!u && this.canConv(u, to, true); }
    return subtype(t, to);
  }
  conv(x, to, p) {
    this.at = p;
    const t = x.t;
    if (t.k === "fn") return this.lambda(x.e, to);
    if (t.k === "void") this.err("'void' type not allowed here. This method doesn't return a value", p);
    if (to.k === "prim") {
      if (t.k === "prim") {
        if (this.canConv(t, to, true)) return this.widen(x.js, t, to);
        if (t.n === "int" && to.n === "char" && typeof x.c === "number" && x.c >= 0 && x.c < 65536) return x.js;
        if (RANK[t.n] && RANK[to.n]) this.err(`incompatible types: possible lossy conversion from ${t.n} to ${to.n}`, p);
      } else if (this.canConv(t, to)) { const u = this.unbox(x); return this.widen(u.js, u.t, to); }
    } else if (t.k === "prim") {
      if (to.k !== "tv") {
        if (subtype(boxOf(t), to)) return this.box(x.js, t);
        if (t.n === "int" && isCls(to, "Character") && typeof x.c === "number") return `R.Ch(${x.js})`;
        if (isCls(to, "Double") || isCls(to, "Long")) this.err(`incompatible types: ${t.n} cannot be converted to ${show(to)}. Write ${to.c.name === "Double" ? "a double, such as 1.0" : "a long, such as 1L"}`, p);
      }
    } else if (subtype(t, to)) return x.js;
    this.err(`incompatible types: ${show(t)} cannot be converted to ${show(to)}`, p);
  }
  str(x) {
    if (x.t.k === "void") this.err("'void' type not allowed here. This method doesn't return a value", x.p || this.at);
    if (x.t.k === "prim") return { char: `String.fromCharCode(${x.js})`, double: `R.dbl(${x.js})` }[x.t.n] || `String(${x.js})`;
    if (isStr(x.t) && x.nn) return x.js;
    return `R.str(${x.js})`;
  }

  /* ---- lambdas ---- */
  funcOf(t) {
    if (t.k !== "class" || t.c.kind !== "interface") return null;
    const found = [];
    const walk = (u) => { for (const l of u.c.methods.values()) for (const m of l) if (m.abstract && !["equals"].includes(m.n)) found.push({ m, map: argMap(u) }); u.c.ifaces.forEach((s) => walk(subst(s, argMap(u)))); };
    walk(t);
    return found.length === 1 ? found[0] : null;
  }
  lambda(e, to) {
    const f = this.funcOf(to);
    if (!f) this.err(`incompatible types: ${show(to)} is not a functional interface`, e.p);
    if (f.m.params.length !== e.ps.length) this.err("incompatible types: incompatible parameter types in lambda expression", e.p);
    const saved = { m: this.m, alive: this.alive, asg: this.asg, loops: this.loops, snippet: this.snippet };
    this.scopes.push(new Map());
    this.loops = []; this.alive = true; this.asg = new Set(saved.asg);
    const ret = subst(f.m.ret, f.map);
    const open = ret.k === "tv" && f.infer;
    const ps = e.ps.map((q, i) => { let t = subst(f.m.params[i], f.map); if (q.ty) t = this.res(q.ty, this.m.tvs); return this.declare(q.n, t.wild ? { ...t, wild: false } : t, e.p, true, { taint: true }).js.replace("SV.", ""); });
    this.m = { ...saved.m, lambda: true, ret: ret === VOID ? null : ret, params: null };
    let body, rt = ret;
    if (e.body.k === "block") {
      body = `{${e.body.body.map((s) => this.stmt(s)).join("\n")}}`;
      if (ret !== VOID && this.alive) this.err("missing return statement in lambda expression", e.p);
    } else {
      const x = this.expr(e.body, ret === VOID || open ? undefined : ret);
      rt = x.t;
      body = ret === VOID ? `{${x.js};}` : `(${open || ret.k === "tv" ? this.boxed(x) : this.conv(x, ret, e.body.p)})`;
    }
    this.scopes.pop();
    Object.assign(this, saved);
    this.lamRet = rt;
    return `R.lam(${js(f.m.js)},(${ps.join(",")})=>${body},${to.c.js})`;
  }

  /* ---- calls ---- */
  unify(formal, actual, ids, map) {
    if (formal.k === "tv" && ids.has(formal.id)) {
      if (actual.k === "null" || actual.k === "void" || actual.k === "fn" || actual.k === "any" || actual.loose) return;
      const a = actual.k === "prim" ? boxOf(actual) : actual;
      const old = map.get(formal.id);
      if (!old) map.set(formal.id, a.wild ? { ...a, wild: false } : a);
      else if (!subtype(a, old)) { if (subtype(old, a)) map.set(formal.id, a); else map.set(formal.id, this.lub(old, a)); }
      return;
    }
    if (formal.k === "arr" && actual.k === "arr") { this.unify(formal.e, actual.e, ids, map); return; }
    if (formal.k === "class" && formal.args.length && isRef(actual) && actual.k !== "null") {
      const s = asSuper(actual, formal.c);
      if (s && s.args.length) formal.args.forEach((f, i) => this.unify(f, s.args[i], ids, map));
      else { const r = asSuper(formal, actual.k === "class" ? actual.c : formal.c); if (r && r.args.length && actual.args && actual.args.length) r.args.forEach((f, i) => this.unify(f, actual.args[i], ids, map)); }
    }
  }
  lub(a, b) {
    for (let t = a; t && t.k === "class"; t = t.c.sup && subst(t.c.sup, argMap(t))) if (subtype(b, t)) return t;
    return OBJECT.t;
  }
  // Chooses an overload and compiles its arguments. cands: [{m, map}]
  pickCall(cands, args, p, what, ctor, expected, ids0) {
    const only = cands.filter((c) => c.m.params.length === args.length), one = only.length === 1 ? only[0] : null;
    const known = one && new Map(), oneIds = one && new Set([...(one.m.own || []).map((v) => v.id), ...(ids0 || [])]);
    if (one && ids0 && expected && one.self) this.unify(one.self, expected, oneIds, known);
    const early = args.map((a, i) => {
      if (this.isLam(a)) { while (a.k === "paren") a = a.e; return { t: { k: "fn", n: a.ps.length }, e: a, lam: true }; }
      const f = one && one.m.params[i];
      const x = this.expr(a, f && f.k !== "prim" ? this.open(subst(subst(f, one.map), known), oneIds) : undefined);
      if (f && oneIds.size) this.unify(subst(f, one.map), x.t, oneIds, known);
      return x;
    });
    early.forEach((a, i) => { if (a.t.k === "void") this.err("'void' type not allowed here. This method doesn't return a value", args[i].p); });
    const infer = (c) => {
      const ids = new Set([...(c.m.own || []).map((v) => v.id), ...(ids0 || [])]);
      const map = new Map(c.map);
      if (!ids.size) return map;
      const own = new Map();
      if (expected && ctor && ids0) this.unify(c.self, expected, ids, own);
      early.forEach((a, i) => { const f = c.m.params[Math.min(i, c.m.params.length - 1)]; if (f && a.t.k !== "fn") this.unify(subst(c.m.varargs && i >= c.m.params.length - 1 && a.t.k !== "arr" ? f.e : f, c.map), a.t, ids, own); });
      if (expected && !ctor && isRef(expected)) { const again = new Map(); this.unify(subst(c.m.ret, c.map), expected, ids, again); again.forEach((v, k) => { if (!own.has(k)) own.set(k, v); }); }
      own.forEach((v, k) => map.set(k, v));
      c.ids = ids;
      return map;
    };
    const ok = (c, phase) => {
      const ps = c.m.params, n = ps.length;
      if (phase < 3 ? n !== args.length : !c.m.varargs || args.length < n - 1) return false;
      const map = infer(c);
      const okArg = (a, f0) => { const f = this.open(subst(f0, map), c.ids); return this.canConv(a.t, f, phase === 1); };
      if (phase < 3) { if (!early.every((a, i) => okArg(a, ps[i]))) return false; } else if (!early.every((a, i) => okArg(a, i < n - 1 ? ps[i] : ps[n - 1].e))) return false;
      c.full = map;
      return true;
    };
    let list = [], phase = 0;
    for (phase = 1; phase <= 3 && !list.length; phase++) list = cands.filter((c) => ok(c, phase));
    phase--;
    if (!list.length) this.noMatch(cands, early, p, what, ctor);
    if (list.length > 1) {
      const best = list.filter((c) => list.every((o) => o === c || c.m.params.every((q, i) => o.m.params[i] && (this.canConv(q, o.m.params[i], true) || same(q, o.m.params[i])))));
      if (best.length) list = best;
    }
    const c = list[0], ps = c.m.params, n = ps.length;
    // lambdas last, when the other arguments have told us the type variables
    const outJs = new Array(args.length);
    early.forEach((a, i) => {
      const f0 = phase === 3 && i >= n - 1 ? ps[n - 1].e : ps[i];
      if (a.t.k !== "fn") { outJs[i] = this.conv2(a, this.open(subst(f0, c.full), c.ids), args[i].p); }
    });
    early.forEach((a, i) => {
      if (a.t.k !== "fn") return;
      const f0 = phase === 3 && i >= n - 1 ? ps[n - 1].e : ps[i];
      const f = subst(f0, c.full);
      outJs[i] = this.lambda(a.e, f);
      const fn = this.funcOf(f);
      if (fn && c.ids && this.lamRet && this.lamRet !== VOID) { const own = new Map(); this.unify(subst(fn.m.ret, fn.map), this.lamRet, c.ids, own); own.forEach((v, k) => { if (!c.full.has(k)) c.full.set(k, v); }); }
    });
    let argsJs = outJs;
    if (phase === 3) argsJs = [...outJs.slice(0, n - 1), `R.arrOf(${js(this.elemTag(this.open(subst(ps[n - 1].e, c.full), c.ids, true)))},[${outJs.slice(n - 1).join(",")}])`];
    return { m: c.m, map: c.full, ids: c.ids, js: argsJs.join(","), parts: argsJs };
  }
  conv2(a, f, p) { return f.k === "any" ? this.boxed(a) : this.conv(a, f, p); }
  // a formal type in which some type variables aren't known yet: anything goes there
  open(t, ids, obj) {
    if (!ids || !ids.size) return t;
    if (t.k === "tv" && ids.has(t.id)) return obj ? { ...OBJECT.t, loose: true } : { k: "any" };
    if (t.k === "arr") return t.e.k === "tv" && ids.has(t.e.id) && !obj ? { k: "any" } : arr(this.open(t.e, ids, obj));
    if (t.k === "class" && t.args.length) return { ...t, args: t.args.map((x) => this.open(x, ids, obj)) };
    return t;
  }
  isLam(e) { while (e.k === "paren") e = e.e; return e.k === "lambda"; }
  noMatch(cands, args, p, what, ctor) {
    const found = args.map((a) => show(a.t)).join(",") || "no arguments";
    const kind = ctor ? "constructor" : "method";
    if (cands.length === 1) {
      const m = cands[0].m;
      const want = m.params.map((q) => show(subst(q, cands[0].map))).join(",") || "no arguments";
      if (m.params.length === args.length) {
        const i = args.findIndex((a, k) => !this.canConv(a.t, this.open(subst(m.params[k], cands[0].map), new Set((m.own || []).map((v) => v.id)))));
        if (i >= 0 && !ctor) this.err(`incompatible types: ${show(args[i].t)} cannot be converted to ${show(subst(m.params[i], cands[0].map))}. (${kind} ${what} needs: ${want})`, args[i].p || p);
      }
      this.err(`${kind} ${what} cannot be applied to given types. Required: ${want}; found: ${found}`, p);
    }
    this.err(cands.length ? `no suitable ${kind} found for ${what}(${args.map((a) => show(a.t)).join(",")})` : `cannot find symbol: ${kind} ${what}(${args.map((a) => show(a.t)).join(",")})`, p);
  }
  words(e) {
    switch (e.k) {
      case "name": return `"${e.n}"`;
      case "this": return `"this"`;
      case "field": { const o = this.words(e.on); return o ? `"${o.slice(1, -1)}.${e.n}"` : null; }
      case "index": { const o = this.words(e.a), i = this.words(e.i); return o ? `"${o.slice(1, -1)}[${i ? i.slice(1, -1) : "..."}]"` : null; }
      case "paren": return this.words(e.e);
      case "lit": return e.t === "int" ? `"${e.v}"` : null;
      case "call": return `the return value of "${e.n}()"`;
      default: return null;
    }
  }
  nonNull(x, e, action) {
    if (e.k === "this" || e.k === "new" || x.nn) return x.js;
    const w = this.words(e);
    return `R.nz(${x.js},${this.ln(e.p)},${js(action + (w ? ` because ${w.startsWith("the") ? w : w} is null` : ""))})`;
  }
  classNamed(e) {
    // a name that isn't a variable may be a class: Math, Main, Map.Entry
    if (e.k === "name" && !this.local(e.n) && !this.fieldInScope(e.n)) return this.findClass(e.n, e.p);
    return null;
  }
  fieldInScope(n) {
    let c = this.cls;
    while (c) { const r = fieldOf(c.thisType, n); if (r) return { ...r, own: c === this.cls }; c = c.d && c.d.outer ? this.classes.get(c.d.outer.name) : null; }
    return null;
  }
  checkPrivate(f, p) { if (f.private && !this.snippet && f.c.top !== this.cls.top) this.err(`${f.n}${f.params ? `(${f.params.map(show).join(",")})` : ""} has private access in ${f.c.name}`, p); }

  call(e, expected, asStmt) {
    const n = e.n, ln = this.ln(e.p);
    if (e.on && e.on.k === "name" && e.on.n === "Viz" && e.n === "draw" && !this.local("Viz")) {
      if (e.args.length > 1) this.err("Viz.draw takes one label", e.p);
      const lab = e.args.length ? this.str(this.expr(e.args[0])) : "null";
      return { js: `R.draw(${lab},${this.scopeDump()},${ln})`, t: VOID };
    }
    if (e.on && e.on.k === "field" && e.on.on.k === "name" && e.on.on.n === "System" && !this.local("System") && ["out", "err"].includes(e.on.n)) return this.print(e);
    let on = null, t = null, cands, recv = null, isStatic = false, sup = false;
    if (!e.on) {
      let c = this.cls;
      while (c) { cands = methodsOf(c.thisType, n); if (cands.length) break; c = c.d && c.d.outer ? this.classes.get(c.d.outer.name) : null; }
      if (!cands.length) {
        const other = [...this.classes.values()].find((k) => k.methods.has(n));
        const hint = other ? `. (There is one in the class ${other.name}, so call it with ${(other.methods.get(n)[0].static ? other.name : `an object of type ${other.name}`)} and a dot)` : "";
        const near = this.nearest(n, [...this.cls.methods.keys()]);
        const args = e.args.map((a) => (this.isLam(a) ? "lambda" : show(this.expr(a).t))).join(",");
        this.err(`cannot find symbol: method ${n}(${args})${hint || near}`, e.p);
      }
      if (this.m.static) {
        const all = cands;
        cands = cands.filter((q) => q.m.static);
        if (!cands.length) this.err(`non-static method ${sig(all[0].m)} cannot be referenced from a static context. (Add static, or call it on an object)`, e.p);
      }
      recv = "this";
      if (c !== this.cls) { cands = cands.filter((q) => q.m.static); if (!cands.length) this.err(`non-static method ${n} cannot be referenced from a static context`, e.p); }
    } else if (e.on.k === "super") {
      if (this.m.static) this.err("non-static variable super cannot be referenced from a static context", e.on.p);
      t = this.cls.sup || OBJECT.t; cands = methodsOf(t, n); sup = true;
      if (!cands.length) this.err(`cannot find symbol: method ${n} in class ${show(t)}`, e.p);
    } else {
      const c = this.classNamed(e.on);
      if (c) {
        isStatic = true; t = cls(c);
        const all = methodsOf(t, n);
        cands = all.filter((q) => q.m.static);
        if (!cands.length) this.err(all.length ? `non-static method ${sig(all[0].m)} cannot be referenced from a static context. (Call it on an object, not on the class ${c.name})` : `cannot find symbol: method ${n}(...) in class ${c.name}${this.nearest(n, [...c.methods.keys()])}`, e.p);
      } else {
        on = this.expr(e.on); t = on.t;
        if (t.k === "prim") this.err(`${t.n} cannot be dereferenced. A${t.n === "int" ? "n" : ""} ${t.n} is a primitive value, so it has no methods`, e.dot || e.p);
        if (t.k === "void") this.err("void cannot be dereferenced", e.dot || e.p);
        if (t.k === "null") this.err("<null> cannot be dereferenced", e.dot || e.p);
        if (t.k === "arr") {
          if (n === "length") this.err("cannot find symbol: method length(). For an array, write .length without parentheses", e.p);
          if (n === "clone" && !e.args.length) return { js: `R.clone(${this.nonNull(on, e.on, 'Cannot invoke "Object.clone()"')})`, t, nn: true };
          if (n === "equals") return { js: `(${on.js}===${this.boxed(this.expr(e.args[0]))})`, t: BOOL };
          this.err(`cannot find symbol: method ${n}(...) in ${show(t)}`, e.p);
        }
        cands = methodsOf(t, n);
        if (!cands.length) {
          const all = []; for (let q = t; q && q.k !== "null"; q = q.k === "tv" ? q.bound : q.c.sup) if (q.k === "class") all.push(...q.c.methods.keys());
          const f = fieldOf(t, n);
          this.err(`cannot find symbol: method ${n}(${e.args.map((a) => (this.isLam(a) ? "lambda" : show(this.expr(a).t))).join(",")}) in class ${show(t)}${f ? `. (${n} is a field, so write it without parentheses)` : this.nearest(n, all)}`, e.p);
        }
      }
    }
    const r = this.pickCall(cands, e.args, e.p, n, false, expected);
    const m = r.m;
    this.checkPrivate(m, e.p);
    let ret = subst(m.ret, r.map);
    if (r.ids && r.ids.size) ret = this.open(ret, r.ids, true);
    if (ret.wild) ret = { ...ret, wild: false };
    if (ret.k === "class" && ret.args.some((a) => a.wild)) ret = { ...ret, args: ret.args.map((a) => (a.wild ? { ...a, wild: false } : a)) };
    const taint = !m.static && ["get", "remove", "poll", "peek", "charAt", "getKey", "getValue", "data", "value"].includes(n);
    const pre = m.c.lib ? `(LN=${ln},` : "", post = m.c.lib ? ")" : "";
    const wrap = (j) => ({ js: pre + j + post, t: ret, taint, p: e.p, nn: isStr(ret) && m.c.lib && m.c.name !== "Map" && !["get", "getOrDefault", "put", "remove", "poll", "peek", "getMessage", "getKey", "getValue"].includes(n) && m.c.name !== "Objects" });
    if (m.static) return wrap(`${m.c.js}.${m.c.lib ? libName(m) : m.js}(${m.c.name === "Arrays" && m.c.lib && ["fill", "binarySearch"].includes(n) ? this.lastBoxed(r) : r.js})`);
    if (sup) { if (m.abstract) this.err(`abstract method ${sig(m)} in ${m.c.name} cannot be accessed directly`, e.p); return wrap(m.c.lib && m.c.name === "Object" ? `L.Object.prototype.${m.js}.call(this${r.js ? "," + r.js : ""})` : `super.${m.js}(${r.js})`); }
    if (recv === "this") return wrap(`this.${m.js}(${r.js})`);
    const o = this.nonNull(on, e.on, `Cannot invoke "${(m.c.name === "Object" || t.k === "tv" ? m.c.name : t.c.name)}.${n}()"`);
    // equals, hashCode, toString and compareTo also work on strings and boxed numbers
    const cmp = n === "compareTo" || n === "equals" ? this.count(on.taint, r.js) : "";
    if (["equals$1", "hashCode$0", "toString$0", "compareTo$1"].includes(m.js) || (m.c.name === "Comparable" && m.c.lib)) return wrap(`${cmp ? "(" + cmp : ""}R.${m.js}(${o}${r.js ? "," + r.js : ""})${cmp ? ")" : ""}`);
    if (isStr(t)) return wrap(`L.String.${m.js}(${o}${r.js ? "," + r.js : ""})`);
    if (unboxed(t)) return wrap(`L.${t.c.name}.${m.js}(${o}${r.js ? "," + r.js : ""})`);
    if (t.c && t.c.name === "CharSequence") return wrap(`L.String.${m.js}(${o}${r.js ? "," + r.js : ""})`);
    if (t.c === LIBS.get("Viz")) return wrap("0");
    return wrap(`${o}.${m.js}(${r.js})`);
  }
  lastBoxed(r) { const parts = r.parts, last = r.m.params[r.m.params.length - 1]; return [...parts.slice(0, -1), this.box(parts[parts.length - 1], last)].join(","); }
  count(taint) { return taint ? "CMP++," : ""; }
  nearest(n, names) {
    const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
    const best = names.map((x) => [d(n.toLowerCase(), x.toLowerCase()), x]).sort((a, b) => a[0] - b[0])[0];
    return best && best[0] <= Math.max(1, Math.floor(n.length / 4)) && best[1] !== n ? `. Did you mean ${best[1]}?` : "";
  }
  print(e) {
    const ln = this.ln(e.p);
    if (e.n === "printf" || e.n === "format") { const r = this.pickCall(methodsOf(STR, "format"), e.args, e.p, "printf", false); return { js: `(LN=${ln},R.out(L.String.format$2(${r.js})))`, t: VOID }; }
    if (e.n === "flush") return { js: "0", t: VOID };
    if (e.n !== "print" && e.n !== "println") this.err(`cannot find symbol: method ${e.n}(...) in System.out${this.nearest(e.n, ["print", "println", "printf"])}`, e.p);
    if (e.args.length > 1) this.err(`no suitable method found for ${e.n}: it takes one value. Join several values with +, for example ${e.n}(a + " " + b)`, e.args[1].p);
    if (!e.args.length) { if (e.n === "print") this.err("no suitable method found for print(no arguments)", e.p); return { js: `(LN=${ln},R.out("\\n"))`, t: VOID }; }
    const x = this.expr(e.args[0]);
    if (x.t.k === "void") this.err("'void' type not allowed here. This method doesn't return a value, so there is nothing to print", e.args[0].p);
    const s = x.t.k === "arr" && x.t.e === CHAR ? `L.String.valueOf$1$charA(${x.js})` : this.str(x);
    return { js: `(LN=${ln},R.out(${s}${e.n === "println" ? '+"\\n"' : ""}))`, t: VOID };
  }

  /* ---- expressions: {js, t, c: constant value, taint: came out of an array or node, nn: never null} ---- */
  expr(e, expected, asStmt) {
    const x = this.expr0(e, expected, asStmt);
    if (x.p === undefined) x.p = e.p;
    return x;
  }
  expr0(e, expected, asStmt) {
    switch (e.k) {
      case "paren": { const x = this.expr(e.e, expected); return { ...x, js: `(${x.js})` }; }
      case "lit":
        if (e.t === "String") return { js: js(e.v), t: STR, c: e.v, nn: true };
        if (e.t === "null") return { js: "null", t: NULL };
        if (e.t === "long") return { js: `${e.v < 0n ? `(${e.v}n)` : e.v + "n"}`, t: LONG, c: e.v };
        return { js: typeof e.v === "number" && (e.v < 0 || Object.is(e.v, -0)) ? `(${e.v})` : String(e.v), t: P[e.t], c: e.v };
      case "this": if (this.m.static) this.err("non-static variable this cannot be referenced from a static context", e.p); return { js: "this", t: this.cls.thisType, nn: true };
      case "name": return this.name(e);
      case "field": return this.field(e);
      case "index": { const { a, i } = this.indexParts(e); return { js: `R.g(${a.js},${i},${this.ln(e.p)},${js(this.words(e.a) || "")})`, t: a.t.e, taint: true }; }
      case "call": return this.call(e, expected, asStmt);
      case "ctorcall": return this.err(`call to ${e.which} must be the first statement in a constructor`, e.p);
      case "new": return this.creation(e, expected);
      case "newarr": {
        const t = this.res(e.ty, this.m.tvs);
        let base = t; while (base.k === "arr") base = base.e;
        if (base.k === "tv") this.err("generic array creation", e.p);
        if (e.init) return { js: this.initValue(e.init, t), t, nn: true };
        const dims = e.dims.map((d) => { const x = this.expr(d); return this.conv(x, INT, d.p); });
        return { js: `R.newArr(${js(this.elemTag(t.e))},[${dims.join(",")}],${this.ln(e.p)})`, t, nn: true };
      }
      case "arrinit": return this.err("illegal start of expression. Write new int[]{...} here", e.p);
      case "lambda": return { t: { k: "fn", n: e.ps.length }, e, js: "" };
      case "assign": return this.assign(e);
      case "inc": return this.inc(e, asStmt);
      case "un": return this.unaryOp(e);
      case "bin": return this.bin(e);
      case "cond": {
        const c = this.cond(e.c);
        const lam = this.isLam(e.a) || this.isLam(e.b);
        const a = this.expr(e.a, expected), b = this.expr(e.b, expected);
        if (lam) return { js: `(${c}?${this.conv(a, expected, e.a.p)}:${this.conv(b, expected, e.b.p)})`, t: expected };
        const ua = unboxed(a.t), ub = unboxed(b.t);
        if (a.t.k === "void" || b.t.k === "void") this.err("'void' type not allowed here", e.p);
        let t;
        if (same(a.t, b.t)) t = a.t;
        else if (ua && ub && (isPrim(a.t) || isPrim(b.t))) {
          if (ua === ub) t = ua;
          else if (isNum(ua) && isNum(ub)) t = (ua === CHAR && ub === INT && b.c !== undefined && b.c >= 0 && b.c < 65536) || (ub === CHAR && ua === INT && a.c !== undefined && a.c >= 0 && a.c < 65536) ? CHAR : RANK[ua.n] > RANK[ub.n] ? ua : ub;
          else t = OBJECT.t;
        } else if (expected && isRef(expected) && expected.k !== "any") t = expected;
        else { const ra = isPrim(a.t) ? boxOf(a.t) : a.t, rb = isPrim(b.t) ? boxOf(b.t) : b.t; t = ra.k === "null" ? rb : rb.k === "null" ? ra : subtype(ra, rb) ? rb : subtype(rb, ra) ? ra : this.lub(ra, rb); }
        return { js: `(${c}?${this.conv(a, t, e.a.p)}:${this.conv(b, t, e.b.p)})`, t, taint: a.taint || b.taint, nn: a.nn && b.nn };
      }
      case "cast": return this.cast(e);
      case "instanceof": {
        const a = this.expr(e.a), t = this.res(e.ty, this.m.tvs);
        if (!isRef(a.t)) this.err(`unexpected type: ${show(a.t)} is a primitive type`, e.p);
        const test = `R.isA(${a.js},${this.typeTest(t)})`;
        if (e.bind) { const v = this.temp(); this.bindings = { n: e.bind, t }; return { js: `(R.isA(${v}=${a.js},${this.typeTest(t)})?(v_${e.bind}=${v},true):false)`, t: BOOL }; }
        return { js: test, t: BOOL };
      }
      default: throw new Error("expr " + e.k);
    }
  }
  typeTest(t) { return t.k === "class" ? t.c.js : t.k === "arr" ? js(this.elemTag(t.e)) : "null"; }
  name(e) {
    const v = this.local(e.n);
    if (v) {
      if (!this.asg.has(v) && !v.session) this.err(`variable ${e.n} might not have been initialized`, e.p);
      return { js: v.js, t: v.t, taint: v.taint };
    }
    const r = this.fieldInScope(e.n);
    if (r) {
      if (!r.f.static && (this.m.static || !r.own)) this.err(`non-static variable ${e.n} cannot be referenced from a static context`, e.p);
      return { js: r.f.static ? r.f.js : `this._${e.n}`, t: r.t, taint: LINKISH.has(e.n), field: r.f };
    }
    const names = [...this.scopes.flatMap((s) => [...s.keys()]), ...this.cls.fields.keys()];
    if (this.findSoft(e.n)) this.err(`cannot find symbol: variable ${e.n}. (${e.n} is a class. Use an object of it, or a static method with a dot)`, e.p);
    const other = this.classes.get("Main");
    const st = other && other !== this.cls && other.fields.get(e.n);
    return this.err(`cannot find symbol: variable ${e.n}${st ? `. (It belongs to Main, so write Main.${e.n})` : this.nearest(e.n, names)}`, e.p);
  }
  findSoft(n) { return this.classes.has(n) || LIBS.has(n); }
  field(e) {
    if (e.on.k === "name" && !this.local(e.on.n) && !this.fieldInScope(e.on.n)) {
      const c = this.findClass(e.on.n, e.on.p);
      if (c) {
        const r = fieldOf(cls(c), e.n);
        if (!r) {
          if (c.name === "System" && c.lib) this.err(e.n === "in" ? "System.in isn't available here. Put your values straight into the code instead" : `cannot find symbol: variable ${e.n} in class System`, e.p);
          this.err(`cannot find symbol: variable ${e.n} in class ${c.name}${c.methods.has(e.n) ? `. (${e.n} is a method, so it needs parentheses)` : ""}`, e.p);
        }
        if (!r.f.static) this.err(`non-static variable ${e.n} cannot be referenced from a static context`, e.p);
        this.checkPrivate(r.f, e.p);
        return { js: c.lib ? `${r.f.c.js}.${e.n}` : r.f.js, t: r.t, field: r.f };
      }
    }
    const o = this.expr(e.on);
    if (o.t.k === "arr") {
      if (e.n !== "length") this.err(`cannot find symbol: variable ${e.n}. An array only has .length`, e.p);
      return { js: `R.nz(${o.js},${this.ln(e.p)},${js(`Cannot read the array length${this.words(e.on) ? ` because ${this.words(e.on)} is null` : ""}`)}).length`, t: INT, len: true };
    }
    if (o.t.k === "prim") this.err(`${o.t.n} cannot be dereferenced`, e.dot);
    if (o.t.k === "void" || o.t.k === "null") this.err(`${show(o.t)} cannot be dereferenced`, e.dot);
    const r = fieldOf(o.t, e.n);
    if (!r) {
      const has = methodsOf(o.t, e.n).length || (isStr(o.t) && e.n === "length");
      this.err(`cannot find symbol: variable ${e.n} in class ${show(o.t)}${has ? `. (${e.n} is a method, so write ${e.n}())` : this.nearest(e.n, o.t.c ? [...o.t.c.fields.keys()] : [])}`, e.p);
    }
    this.checkPrivate(r.f, e.p);
    if (r.f.static) return { js: r.f.js, t: r.t, field: r.f };
    return { js: `${this.nonNull(o, e.on, `Cannot read field "${e.n}"`)}._${e.n}`, t: r.t, taint: LINKISH.has(e.n), field: r.f, obj: o };
  }
  indexParts(e) {
    const a = this.expr(e.a);
    if (a.t.k !== "arr") this.err(`array required, but ${show(a.t)} found${isStr(a.t) ? ". Use .charAt(i) to get a character of a String" : a.t.k === "class" && asSuper(a.t, LIBS.get("List")) ? ". Use .get(i) to get an item of a list" : ""}`, e.p);
    const i = this.conv(this.expr(e.i), INT, e.i.p);
    return { a, i };
  }
  // a variable, field or array element that can be written to: {t, get, set(v), pre}
  place(e, p, forRead) {
    while (e.k === "paren") e = e.e;
    if (e.k === "name") {
      const v = this.local(e.n);
      if (v) {
        if (v.final && (this.asg.has(v) || this.loops.length)) this.err(`cannot assign a value to final variable ${e.n}`, e.p);
        if (forRead && !this.asg.has(v) && !v.session) this.err(`variable ${e.n} might not have been initialized`, e.p);
        return { t: v.t, get: v.js, set: (x) => `${v.js}=${x}`, v, pre: "" };
      }
    }
    if (e.k === "name" || e.k === "field") {
      if (e.k === "field") {
        const isLen = !this.classNamed(e.on) && e.n === "length" && this.expr(e.on).t.k === "arr";
        if (isLen) this.err("cannot assign a value to final variable length. An array's size can't change", e.p);
      }
      const x = e.k === "name" ? this.name(e) : this.field(e);
      if (x.field.final && !(this.m.d && this.m.d.k === "ctor" && x.field.c === this.cls) && !this.m.clinit) this.err(`cannot assign a value to final variable ${e.n}`, e.p);
      if (x.obj && x.js.startsWith("R.nz(")) {
        const o = this.temp(), w = this.words(e.on);
        const setter = `R.nz(${x.obj.js},${this.ln(e.p)},${js(`Cannot assign field "${e.n}"${w ? ` because ${w} is null` : ""}`)})._${e.n}`;
        return { t: x.t, pre: `${o}=${setter.slice(0, setter.lastIndexOf("._"))},`, get: `${o}._${e.n}`, set: (v) => `${o}._${e.n}=${v}`, direct: (v) => `${setter}=${v}` };
      }
      return { t: x.t, pre: "", get: x.js, set: (v) => `${x.js}=${v}` };
    }
    if (e.k === "index") {
      const { a, i } = this.indexParts(e), A = this.temp(), I = this.temp(), ln = this.ln(e.p), w = js(this.words(e.a) || "");
      return { t: a.t.e, pre: `${A}=${a.js},${I}=${i},`, get: `R.g(${A},${I},${ln},${w})`, set: (v) => `R.p(${A},${I},${v},${ln},${w})`, direct: (v) => `R.p(${a.js},${i},${v},${ln},${w})` };
    }
    return this.err("unexpected type: a variable, a field or an array element is needed here", p);
  }
  assign(e) {
    if (!e.op) {
      const q = this.place(e.a, e.p, false);
      const x = this.expr(e.b, q.t);
      const v = this.conv(x, q.t, e.b.p);
      if (q.v) { this.asg.add(q.v); if (x.taint) q.v.taint = true; }
      return { js: `(${q.direct ? q.direct(v) : q.set(v)})`, t: q.t, taint: x.taint };
    }
    const q = this.place(e.a, e.p, true);
    const x = this.expr(e.b);
    let v;
    if (e.op === "+" && isStr(q.t)) v = `R.str(${q.get})+${this.str(x)}`;
    else {
      const r = this.arith(e.op, { js: q.get, t: q.t }, x, e.p);
      const u = unboxed(q.t);
      if (!u) this.err(`bad operand types for binary operator '${e.op}': ${show(q.t)} and ${show(x.t)}`, e.p);
      v = this.box(this.castPrim(r.js, r.t, u, e.p), isPrim(q.t) ? INT : u);
    }
    return { js: `(${q.pre}${q.set(v)})`, t: q.t };
  }
  inc(e) {
    const q = this.place(e.a, e.p, true), u = unboxed(q.t);
    if (!u || !isNum(u)) this.err(`bad operand type ${show(q.t)} for unary operator '${e.op}${e.op}'`, e.p);
    const one = u === LONG ? "1n" : "1";
    const cur = this.unbox({ js: q.get, t: q.t }).js;
    const up = (x) => (u === INT ? `(${x}${e.op}1|0)` : u === LONG ? `BigInt.asIntN(64,${x}${e.op}${one})` : u === CHAR ? `(${x}${e.op}1&65535)` : `(${x}${e.op}1)`);
    const wrap = (x) => (isPrim(q.t) ? x : this.box(x, u));
    if (e.pre) return { js: `(${q.pre}${q.set(wrap(up(cur)))})`, t: q.t };
    const old = this.temp();
    return { js: `(${q.pre}${old}=${cur},${q.set(wrap(up(old)))},${old})`, t: u };
  }
  castPrim(j, from, to, p) {
    if (from === to) return j;
    if (from === BOOL || to === BOOL) this.err(`incompatible types: ${from.n} cannot be converted to ${to.n}`, p);
    if (to === DOUBLE) return from === LONG ? `Number(${j})` : j;
    if (to === LONG) return from === DOUBLE ? `R.d2l(${j})` : `BigInt(${j})`;
    const i = from === DOUBLE ? `R.d2i(${j})` : from === LONG ? `Number(BigInt.asIntN(32,${j}))` : j;
    return to === CHAR ? `(${i}&65535)` : i;
  }
  cast(e) {
    const t = this.res(e.ty, this.m.tvs);
    if (this.isLam(e.a)) return { js: this.lambda(e.a, t), t };
    const x = this.expr(e.a);
    if (t.k === "prim") {
      const u = unboxed(x.t) || (isCls(x.t, "Object") || isCls(x.t, "Number") ? null : undefined);
      if (u === undefined) this.err(`incompatible types: ${show(x.t)} cannot be converted to ${t.n}${isStr(x.t) && t === INT ? ". Use Integer.parseInt(text) to turn text into a number" : ""}`, e.p);
      if (u === null) return { js: this.unbox({ js: `R.cast(${x.js},L.${BOX[t.n]},${this.ln(e.p)})`, t: boxOf(t) }).js, t };
      const j = this.unbox(x);
      let c;
      if (typeof x.c === "number" && t !== LONG) c = t === INT ? R.d2i(x.c) : t === CHAR ? R.d2i(x.c) & 65535 : x.c;
      return { js: `(${this.castPrim(j.js, j.t, t, e.p)})`, t, c, taint: x.taint };
    }
    if (x.t.k === "prim") { if (subtype(boxOf(x.t), t)) return { js: this.boxed(x), t }; return { js: this.conv(x, t, e.p), t }; }
    if (subtype(x.t, t) || t.k === "tv" || x.t.k === "tv" || (t.k === "arr" && t.e.k !== "prim")) return { js: x.js, t, taint: x.taint };
    if (!subtype(t, x.t) && !(t.k === "class" && x.t.k === "class" && asSuper(cls(t.c, t.c.params), x.t.c)) && !(t.k === "class" && t.c.kind === "interface") && !(x.t.k === "class" && x.t.c.kind === "interface")) this.err(`incompatible types: ${show(x.t)} cannot be converted to ${show(t)}`, e.p);
    return { js: `R.cast(${x.js},${this.typeTest(t)},${this.ln(e.p)})`, t, taint: x.taint };
  }
  unaryOp(e) {
    const x = this.expr(e.a), u = this.unbox(x);
    const bad = () => this.err(`bad operand type ${show(x.t)} for unary operator '${e.op}'`, e.p);
    if (!u) bad();
    if (e.op === "!") { if (u.t !== BOOL) bad(); return { js: `(!${u.js})`, t: BOOL }; }
    if (!isNum(u.t)) bad();
    const t = u.t === CHAR ? INT : u.t;
    if (e.op === "+") return { ...u, t };
    if (e.op === "~") { if (t === DOUBLE) bad(); return { js: t === LONG ? `(~${u.js})` : `(~${u.js})`, t }; }
    const c = typeof u.c === "number" ? -u.c : typeof u.c === "bigint" ? -u.c : undefined;
    return { js: t === INT ? `(-${u.js}|0)` : t === LONG ? `BigInt.asIntN(64,-${u.js})` : `(-${u.js})`, t, c };
  }
  arith(op, a0, b0, p) {
    const a = this.unbox(a0), b = this.unbox(b0);
    const bad = () => this.err(`bad operand types for binary operator '${op}': ${show(a0.t)} and ${show(b0.t)}`, p);
    if (!a || !b || a0.t.k === "void" || b0.t.k === "void") bad();
    if (["&", "|", "^"].includes(op) && a.t === BOOL && b.t === BOOL) return { js: op === "^" ? `(${a.js}!==${b.js})` : `!!(${a.js}${op}${b.js})`, t: BOOL };
    if (!isNum(a.t) || !isNum(b.t)) bad();
    const ln = this.ln(p);
    if (["<<", ">>", ">>>"].includes(op)) {
      const t = a.t === CHAR ? INT : a.t;
      if (t === DOUBLE || b.t === DOUBLE) bad();
      if (t === INT) return { js: `(${a.js}${op}${b.t === LONG ? `Number(${b.js}&31n)` : b.js}${op === ">>>" ? "|0" : ""})`, t };
      return { js: `R.shl(${js(op)},${a.js},${b.t === LONG ? `Number(${b.js}&63n)` : b.js})`, t };
    }
    const t = [a.t, b.t].includes(DOUBLE) ? DOUBLE : [a.t, b.t].includes(LONG) ? LONG : INT;
    if (["&", "|", "^"].includes(op)) { if (t === DOUBLE) bad(); return { js: `(${this.widen(a.js, a.t, t)}${op}${this.widen(b.js, b.t, t)})`, t }; }
    const A = this.widen(a.js, a.t, t), B = this.widen(b.js, b.t, t);
    let c;
    if (typeof a.c === "number" && typeof b.c === "number" && t !== LONG) { const v = { "+": a.c + b.c, "-": a.c - b.c, "*": a.c * b.c, "/": a.c / b.c, "%": a.c % b.c }[op]; c = t === INT ? (op === "*" ? Math.imul(a.c, b.c) : b.c === 0 && "/%".includes(op) ? undefined : v | 0) : v; }
    if (t === DOUBLE) return { js: `(${A}${op}${B})`, t, c };
    if (t === INT) {
      if (op === "*") return { js: `Math.imul(${A},${B})`, t, c };
      if (op === "/" || op === "%") return b.c !== undefined && b.c !== 0 ? { js: `(${A}${op}${B}|0)`, t, c } : { js: `(${A}${op}R.dz(${B},${ln})|0)`, t };
      return { js: `(${A}${op}${B}|0)`, t, c };
    }
    return { js: `BigInt.asIntN(64,${A}${op}${op === "/" || op === "%" ? `R.dz(${B},${ln})` : B})`, t };
  }
  bin(e) {
    const op = e.op;
    // a + b + c + ... is one long chain on the left, so walk it without deep recursion
    const a = this.expr(e.a), b = this.expr(e.b), p = e.p;
    if (op === "&&" || op === "||") {
      if (unboxed(a.t) !== BOOL || unboxed(b.t) !== BOOL) this.err(`bad operand types for binary operator '${op}': ${show(a.t)} and ${show(b.t)}. Both sides must be true or false`, p);
      return { js: `(${this.unbox(a).js}${op}${this.unbox(b).js})`, t: BOOL };
    }
    if (op === "+" && (isStr(a.t) || isStr(b.t))) {
      const c = typeof a.c === "string" && typeof b.c === "string" ? a.c + b.c : undefined;
      return { js: `(${this.str(a)}+${this.str(b)})`, t: STR, nn: true, c };
    }
    const tick = (a.taint || b.taint) && a.t.k !== "null" && b.t.k !== "null" ? "CMP++," : "";
    if (op === "==" || op === "!=") {
      const jop = op + "=";
      if (isPrim(a.t) || isPrim(b.t)) {
        const x = this.unbox(a), y = this.unbox(b);
        if (!x || !y || (x.t === BOOL) !== (y.t === BOOL)) this.err(isStr(a.t) || isStr(b.t) || !x || !y ? `incomparable types: ${show(a.t)} and ${show(b.t)}` : `incomparable types: ${show(a.t)} and ${show(b.t)}`, p);
        const t = x.t === BOOL ? BOOL : [x.t, y.t].includes(DOUBLE) ? DOUBLE : [x.t, y.t].includes(LONG) ? LONG : INT;
        const w = (z) => (t === BOOL || z.t === CHAR ? z.js : this.widen(z.js, z.t, t));
        return { js: `(${tick}${t === LONG && x.t === CHAR ? `BigInt(${x.js})` : w(x)}${jop}${w(y)})`, t: BOOL };
      }
      if (a.t.k === "void" || b.t.k === "void") this.err("'void' type not allowed here", p);
      if (isStr(a.t) && isStr(b.t)) this.err("don't compare Strings with " + op + ": it only checks whether both are the same object in memory. Use " + (op === "==" ? "a.equals(b)" : "!a.equals(b)"), p);
      if (unboxed(a.t) && unboxed(b.t)) this.err(`don't compare two ${show(a.t)} objects with ${op}: it only checks whether both are the same object. Use a.equals(b)`, p);
      if (!(subtype(a.t, b.t) || subtype(b.t, a.t) || (a.t.k === "class" && b.t.k === "class" && (a.t.c.kind === "interface" || b.t.c.kind === "interface" || a.t.c === b.t.c)) || a.t.k === "tv" || b.t.k === "tv")) this.err(`incomparable types: ${show(a.t)} and ${show(b.t)}`, p);
      return { js: `(${tick}${a.js}${jop}${b.js})`, t: BOOL };
    }
    if (["<", ">", "<=", ">="].includes(op)) {
      const x = this.unbox(a), y = this.unbox(b);
      if (!x || !y || !isNum(x.t) || !isNum(y.t)) this.err(`bad operand types for binary operator '${op}': ${show(a.t)} and ${show(b.t)}${isStr(a.t) && isStr(b.t) ? `. Compare Strings with a.compareTo(b) ${op} 0` : ""}`, p);
      return { js: `(${tick}${x.js}${op}${y.js})`, t: BOOL };
    }
    return this.arith(op, a, b, p);
  }
  creation(e, expected) {
    const t = this.res(e.ty, this.m.tvs), c = t.c;
    if (t.k !== "class") this.err(`unexpected type: can't create a ${show(t)} with new`, e.p);
    if (c.abstract) this.err(`${c.name} is abstract; cannot be instantiated${c.kind === "interface" && c.lib ? `. ${{ List: "Use new ArrayList<>()", Map: "Use new HashMap<>()", Set: "Use new HashSet<>()", Queue: "Use new ArrayDeque<>()", Deque: "Use new ArrayDeque<>()" }[c.name] || ""}` : ""}`, e.p);
    if (UNBOX[c.name] && c.lib) this.err(`${c.name}(...) as a constructor is deprecated. Just use the value`, e.p);
    if (c.name === "Scanner" && c.lib) this.err("Scanner can't read input here. Put your values straight into the code instead", e.p);
    const self = cls(c, c.params);
    let ids0 = null, map = argMap(t);
    if (c.params.length && !t.args.length) { ids0 = c.params.map((v) => v.id); map = new Map(); }
    let r = { js: "", m: null, map };
    if (c.ctors.length || c.lib) {
      const list = c.ctors.length ? c.ctors : [{ params: [], own: [], n: c.name, c, js: "$c0" }];
      r = this.pickCall(list.map((m) => ({ m, map, self })), e.args, e.p, c.name, true, expected && isRef(expected) && expected.k === "class" ? expected : undefined, ids0);
      if (r.m.private) this.checkPrivate({ ...r.m, n: c.name }, e.p);
    } else if (e.args.length) this.err(`constructor ${c.name} in class ${c.name} cannot be applied to given types. Required: no arguments; found: ${e.args.map((a) => show(this.expr(a).t)).join(",")}`, e.p);
    let rt = t;
    if (ids0) {
      const own = r.map;
      if (!r.m && expected) this.unify(self, expected, new Set(ids0), own);
      rt = cls(c, c.params.map((v) => own.get(v.id) || OBJECT.t));
    }
    const make = c.lib ? `new ${c.js}().$c(${r.js})` : `new ${c.js}().${r.m ? r.m.js : "$c0"}(${r.js})`;
    return { js: `(LN=${this.ln(e.p)},${make})`, t: rt, nn: true };
  }
}

/* ------------------------------ public interface ------------------------------ */
function describe(src, e, file) {
  // a CompileError as javac would print it
  const p = Math.min(e.pos || 0, src.length);
  const before = src.slice(0, p), line = before.split("\n").length, start = before.lastIndexOf("\n") + 1;
  const text = src.split("\n")[line - 1] || "";
  return { type: "CompileError", msg: e.message, line, text: `${file}:${line}: error: ${e.message}\n${text}\n${" ".repeat(p - start)}^` };
}

function compile(src, opts) {
  const comp = new Compiler(src, opts);
  const code = comp.program();
  const mod = new Function("R", "L", code)(R, Lib.L);
  const prog = { comp, code, mod, unit: comp.decls };
  // Methods by line, so an error can say where it happened: Main.sort
  const spans = [];
  for (const c of comp.decls) {
    for (const m of [...c.ctors, ...[...c.methods.values()].flat()]) if (m.d.body) spans.push([comp.line(m.p), comp.line(m.d.body.end), `${c.name}.${m.d.k === "ctor" ? "<init>" : m.n}`]);
  }
  prog.where = (line) => { const s = spans.filter((q) => line >= q[0] && line <= q[1]).pop(); return s ? s[2] : "Main"; };
  const session = { vars: new Map() };
  prog.reset = () => { session.vars = new Map(); };
  // Compiles and runs Java statements and/or one expression against the program.
  // Variables declared here stay until reset(). Returns {t, v} for an expression.
  prog.snippet = (text, asExpr, local) => {
    const keep = session.vars;
    if (local) session.vars = new Map(keep);
    try { return runSnippet(text, asExpr); } finally { if (local) session.vars = keep; }
  };
  const runSnippet = (text, asExpr) => {
    const p = new Parser(text);
    const c = Object.create(comp);
    c.snippet = true; c.src = text;
    c.cls = comp.home;
    c.begin(comp.home, { static: true, ret: VOID, tvs: new Map(), n: "" });
    c.scopes[0] = session.vars;
    session.vars.forEach((v) => c.asg.add(v));
    let out = "", result = null;
    const list = [];
    while (p.t.k !== "eof") {
      if (asExpr) {
        // the last piece may be an expression without a semicolon
        const save = p.i;
        let e = null;
        if (!p.is("{") && !p.looksLikeDecl() && !(p.t.k === "kw" && ["for", "while", "if", "do", "try", "switch", "return", "throw"].includes(p.t.v))) {
          e = p.expr();
          if (p.t.k === "eof") { result = e; break; }
        }
        p.i = save;
      }
      list.push(p.stmt());
    }
    out = list.map((s) => c.stmt(s)).join("\n");
    let t = null, fin = "";
    if (result) { const x = c.expr(result); t = x.t; fin = t === VOID ? `${x.js};` : `return ${c.boxed(x)};`; }
    const v = mod.ev(`(function(){${c.temps()}${out}${fin}})()`);
    return { t, v, type: t ? show(t) : "void" };
  };
  prog.show = show;
  return prog;
}

const api = { compile, CompileError, describe, Parser, R, L: Lib.L };
if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JavaLang = api;
})(typeof self !== "undefined" ? self : this);

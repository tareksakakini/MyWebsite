/* Chapter 3: Stacks & Queues. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, button, choice, stepper, lab, memory, count, join, rand, stats, vars, object, lane, pile, programs, workshop, practice, drawVars} = Book;

const NODE = "class Node { int data; Node next; Node(int data) { this.data = data; } }";
const field = (id, label, value, oninput, cls = "field") => { const input = el("input", {type: "text", id, value, autocomplete: "off", spellcheck: "false", oninput: () => oninput(input.value)}); return Object.assign(el("div", {class: cls}, el("label", {for: id}, label), input), {input}); };

/* ---------- chapter opener: a stack and a queue ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), path = d => svg("path", {d, pathLength: 1}), box = (x, y, w, h, t) => g.append(path(`M${x + 8} ${y}H${x + w - 8}Q${x + w} ${y} ${x + w} ${y + 8}V${y + h - 8}Q${x + w} ${y + h} ${x + w - 8} ${y + h}H${x + 8}Q${x} ${y + h} ${x} ${y + h - 8}V${y + 8}Q${x} ${y} ${x + 8} ${y}Z`), svg("text", {x: x + w / 2, y: y + h / 2 + 7, "text-anchor": "middle", class: "num"}, t));
  [8, 15, 23, 42].forEach((v, i) => box(40, 238 - i * 46, 104, 40, String(v)));
  g.append(path("M20 60V284H164V60"), path("M62 28C62 58 70 66 70 88"), path("M62 78L70 90L79 79"), path("M116 90C116 68 124 58 124 30"), path("M115 40L124 28L132 40"));
  [42, 23, 15, 8].forEach((v, i) => box(238 + i * 54, 130, 48, 48, String(v)));
  g.append(path("M190 154H226"), path("M216 145L227 154L216 163"), path("M460 154H500"), path("M489 145L501 154L489 163"), path("M232 116H454"), path("M232 192H454"),
    svg("text", {x: 92, y: 16, "text-anchor": "middle"}, "top"), svg("text", {x: 208, y: 130, "text-anchor": "middle"}, "back"), svg("text", {x: 482, y: 130, "text-anchor": "middle"}, "front"));
  $("opener").append(g);
}

/* ---------- 3.1 One interface, two insides ---------- */
{
  const CHECK = `if (count <= 0) throw new RuntimeException("The count has to be positive");`, FEW = `throw new RuntimeException("There aren't enough");`;
  const ARRAY = `class Shop { String[] names = new String[4]; int[] counts = new int[4]; int used;
    int find(String name) { for (int i = 0; i < used; i++) if (names[i].equals(name)) return i; return -1; }
    void buy(String name, int count) { ${CHECK} int i = find(name); if (i < 0) { i = used; names[i] = name; used++; } counts[i] += count; }
    void sell(String name, int count) { ${CHECK} int i = find(name); if (i < 0 || counts[i] < count) ${FEW} counts[i] -= count; }
    int stock(String name) { int i = find(name); return i < 0 ? 0 : counts[i]; } }`;
  const LINKS = `class Node { String name; int count; Node next; Node(String name, Node next) { this.name = name; this.next = next; } }
class Shop { Node head;
    Node find(String name) { Node c = head; while (c != null && !c.name.equals(name)) c = c.next; return c; }
    void buy(String name, int count) { ${CHECK} Node n = find(name); if (n == null) { head = new Node(name, head); n = head; } n.count += count; }
    void sell(String name, int count) { ${CHECK} Node n = find(name); if (n == null || n.count < count) ${FEW} n.count -= count; }
    int stock(String name) { Node n = find(name); return n == null ? 0 : n.count; } }`;
  const box = lab("lab-shop"), out = el("ol", {class: "ran"}), slots = el("div"), chain = el("div"), says = el("p", {class: "verdict", role: "status"}), acts = el("div", {class: "cards"});
  const view = memory(chain, {text: f => `${f.name} ${f.count}`, width: 142, rows: 1, cols: 2, pills: 1});
  let cheese = "Brie", amount = 3, done = [];
  const run = (code, calls) => MiniJava.compile(`${code}\nstatic void main() {\nShop shop = new Shop();\n${calls.map(c => c.returns ? `System.out.println(shop.${c.text});` : `shop.${c.text};`).join("\n")}\n}`).run("main", [], {trace: true, quiet: ["Node", "Shop"]});
  function call(name) {
    const c = {name, text: name === "stock" ? `stock("${cheese}")` : `${name}("${cheese}", ${amount})`, returns: name === "stock"}, a = run(ARRAY, [...done, c]), b = run(LINKS, [...done, c]);
    if (a.error) { says.className = "verdict bad"; says.textContent = `${c.text} is refused by both: ${a.error.message.split(": ")[1].toLowerCase()}. Neither inside changed.`; c.bad = true; list(c); return; }
    const last = r => r.out.trim().split("\n").pop(); done.push(c); if (c.returns) c.got = last(a);
    says.className = "verdict"; says.textContent = c.returns ? `Both answer ${last(a)}.${last(a) === last(b) ? " The client can't tell which one it is talking to." : ""}` : `Both did it, each in its own way.`;
    list(); draw(a, b);
  }
  function list(extra) { const all = extra ? [...done, extra] : done; out.replaceChildren(...(all.length ? all.slice(-7).map((c, i) => el("li", {value: Math.max(0, all.length - 7) + i + 1, class: c.bad ? "bad" : null}, el("code", {}, `shop.${c.text}`), c.bad ? " → error" : c.returns ? ` → ${c.got}` : "")) : [el("li", {class: "none"}, "No calls yet")])); }
  function draw(a, b) {
    const o = object(a.final, "Shop");
    slots.replaceChildren(el("div", {class: "scroll"}, el("div", {class: "slots pairs"}, o.names.map((n, i) => el("div", {class: i < o.used ? "past" : null}, el("small", {}, `[${i}]`), el("b", {}, n || "–"), el("b", {}, n ? String(o.counts[i]) : "–"))))), drawVars({vars: [{name: "used", type: "int", value: o.used}]}));
    view.show(b.final);
  }
  const offer = () => acts.replaceChildren(...["buy", "sell", "stock"].map(n => button(el("code", {}, n === "stock" ? `stock("${cheese}")` : `${n}("${cheese}", ${amount})`), () => { call(n); })));
  box.append(el("div", {class: "pair"}, choice({id: "shop-c", label: "Cheese", options: ["Brie", "Gouda", "Feta", "Edam"].map(c => [c, c]), value: cheese, onchange(v) { cheese = v; offer(); }}), choice({id: "shop-n", label: "Count", options: [[1, "1"], [3, "3"], [5, "5"], [-2, "-2"]], value: amount, onchange(v) { amount = v; offer(); }})), acts, says,
    el("h4", {class: "gap"}, "What the client sees"), out, el("div", {class: "pair gap"}, el("div", {}, el("h4", {}, "Inside, built with arrays"), slots), el("div", {}, el("h4", {}, "Inside, built with links"), chain)), el("div", {class: "bar"}, button("Start over", () => { done = []; reset(); })));
  function reset() { list(); view.reset(); draw(run(ARRAY, []), run(LINKS, [])); says.className = "verdict"; says.textContent = "Choose a cheese and a count, then call a method."; }
  offer(); reset(); amount = 5; call("buy"); cheese = "Gouda"; amount = 3; call("buy"); cheese = "Brie"; list();
}

/* ---------- 3.2 Out in a different order ---------- */
{
  const box = lab("lab-order"), pic = el("div", {class: "yard"}), goal = el("p", {class: "goal"}), says = el("p", {class: "verdict", role: "status"});
  const possible = o => { const s = []; let n = 1; for (const v of o) { while (n <= o.length && s[s.length - 1] !== v && n <= v) s.push(n++); if (s.pop() !== v) return false; } return true; };
  const SETS = [[2, 1, 4, 3], [3, 2, 4, 1], [3, 1, 2, 4], [2, 4, 3, 1], [1, 4, 2, 3], [4, 3, 2, 1], [2, 4, 1, 3], [1, 3, 4, 2], [4, 1, 2, 3], [3, 4, 2, 1]];
  let k = 0, target = SETS[0], moves = [];
  const state = () => { let n = 1; const stack = [], out = []; for (const m of moves) if (m === "push") stack.push(n++); else out.push(stack.pop()); return {n, stack, out}; };
  const push = button("Push", () => { moves.push("push"); show(); }, {class: "main"}), pop = button("Pop", () => { moves.push("pop"); show(); }, {class: "main"}), undo = button("Undo", () => { moves.pop(); show(); });
  const never = button("This order is impossible", () => { const ok = possible(target); says.className = "verdict " + (ok ? "bad" : "win"); says.textContent = ok ? "It can be done. Look at the first number you need: push until it is on top, pop it, and carry on from there." : why(); });
  function why() { for (let i = 0; i < 4; i++) for (let a = i + 1; a < 4; a++) for (let b = a + 1; b < 4; b++) if (target[i] > target[b] && target[b] > target[a]) return `Right, it is impossible. When ${target[i]} comes out, ${target[a]} and ${target[b]} are both still on the stack, with ${target[b]} on top. So ${target[b]} would have to come out before ${target[a]}.`; }
  function show() {
    const s = state(), wrong = s.out.findIndex((v, i) => v !== target[i]);
    goal.replaceChildren(el("b", {}, "Make them come out as "), target.join(", "), ".");
    pic.replaceChildren(el("div", {}, lane("Still to come", [1, 2, 3, 4].slice(s.n - 1), {empty: "nothing left"}), lane("Came out", s.out, {hot: wrong, empty: "nothing yet"})), pile("Stack", s.stack, {height: 4}));
    push.textContent = s.n > 4 ? "Push" : `Push ${s.n}`; push.disabled = s.n > 4; pop.textContent = s.stack.length ? `Pop ${s.stack[s.stack.length - 1]}` : "Pop"; pop.disabled = !s.stack.length; undo.disabled = !moves.length;
    says.className = "verdict" + (wrong >= 0 ? " bad" : s.out.length === 4 ? " win" : "");
    says.textContent = wrong >= 0 ? `${s.out[wrong]} came out, but ${target[wrong]} was next. Undo and try something else, or decide that it can't be done.` : s.out.length === 4 ? `Done, with ${join(moves.map(m => m)).replace(/ and /, " and ")}. Every number was pushed once and popped once.` : s.out.length ? `So far so good. Next we need ${target[s.out.length]}.` : `First we need ${target[0]}.`;
  }
  box.append(goal, el("div", {class: "bar"}, push, pop, undo, never), pic, says, el("div", {class: "bar"}, button("Another order", () => { k = (k + 1) % SETS.length; target = SETS[k]; moves = []; show(); }))); show();
}

/* ---------- pictures of array-based classes ---------- */
/* used(f): indexes in use, in order; at(f): {name: index}; more: fields to show below */
function arrayView(cls, used, at, more) {
  return mount => ({reset() {}, show(snap) {
    const f = object(snap, cls); if (!f) return; const mine = used(f), names = at(f), top = snap.frames[snap.frames.length - 1];
    mount.replaceChildren(el("div", {class: "cells"}, f.items.map((v, i) => el("div", {class: "cell " + (mine.includes(i) ? "done" : v ? "stale" : "")}, el("b", {}, mine.includes(i) || v ? String(v) : "\u00a0"), el("small", {}, String(i)), el("i", {}, Object.keys(names).filter(k => names[k] === i).join(" ") || "\u00a0")))),
      drawVars({vars: [...more.map(n => ({name: n, type: "int", value: f[n]})), ...(top && top.name !== "main" ? top.vars.filter(v => !(v.value && v.value.ref)) : [])]}));
  }});
}
const linkView = mount => { const view = memory(mount, {cols: 3}); return {show: (snap, o) => view.show(snap, {...o, vars: v => v.name !== "returned"}), reset: () => view.reset()}; };
const chain = (snap, cls, from) => { const id = object(snap, cls)[from], by = new Map(snap.heap.map(o => [o.id, Object.fromEntries(o.fields.map(q => [q.name, q.value]))])), out = []; for (let n = id && id.id; n && out.length < 60; n = by.get(n).next && by.get(n).next.id) out.push(by.get(n).data); return out; };

/* ---------- 3.3 Stack workshop ---------- */
{
  const box = lab("lab-stack"), host = el("div");
  const LINKS = `class Stack {
    Node top;
    int count;

    void push(int item) {
        Node add = new Node(item);
        add.next = top;
        top = add;
        count++;
    }

    int pop() {
        if (top == null) {
            throw new RuntimeException("The stack is empty");
        }
        Node old = top;
        top = top.next;
        old.next = null;
        count--;
        return old.data;
    }

    int peek() {
        if (top == null) {
            throw new RuntimeException("The stack is empty");
        }
        return top.data;
    }

    boolean isEmpty() {
        return count == 0;
    }
}`, ARRAY = `class Stack {
    int[] items = new int[6];
    int count;

    void push(int item) {
        if (count == items.length) {
            throw new RuntimeException("The stack is full");
        }
        items[count] = item;
        count++;
    }

    int pop() {
        if (count == 0) {
            throw new RuntimeException("The stack is empty");
        }
        count--;
        return items[count];
    }

    int peek() {
        if (count == 0) {
            throw new RuntimeException("The stack is empty");
        }
        return items[count - 1];
    }

    boolean isEmpty() {
        return count == 0;
    }
}`;
  const told = list => list.length ? `From the top: ${list.join(", ")}.` : "The stack is empty.";
  const load = k => { host.replaceChildren(); k === "links" ? workshop(host, {id: "stack-links", source: LINKS, cls: "Stack", prelude: NODE, view: linkView, describe: s => told(chain(s, "Stack", "top")), health: s => { const f = object(s, "Stack"), n = chain(s, "Stack", "top").length; return n === f.count ? "" : `Something is off: count is ${f.count}, but ${count(n, "node")} can be reached from top.`; }, start: [{name: "push", returns: "void", text: "push(4)"}]})
    : workshop(host, {id: "stack-array", source: ARRAY, cls: "Stack", view: arrayView("Stack", f => f.items.map((_, i) => i).filter(i => i < f.count), f => ({count: f.count}), ["count"]), describe: s => { const f = object(s, "Stack"); return told(f.items.slice(0, Math.max(0, f.count)).reverse()); }, health: s => object(s, "Stack").count < 0 ? "Something is off: count is negative." : "", start: [{name: "push", returns: "void", text: "push(4)"}]}); };
  box.append(choice({id: "stack-kind", label: "The inside is", options: [["links", "a linked list"], ["array", "an array"]], value: "links", onchange: load}), host); load("links");
}

/* ---------- 3.4 A history with four slots ---------- */
{
  const box = lab("lab-browser"), pic = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"}), PAGES = ["home", "news", "mail", "maps", "music", "shop", "sports", "games", "books", "films", "photos", "notes"];
  let rule = "refuse", S;
  const visit = button("", () => {
    const page = PAGES[S.next % PAGES.length]; let note = `${page} is on top.`; S.bad = false;
    if (S.count === S.slots.length) {
      if (rule === "refuse") { S.refused++; S.bad = true; says.textContent = `Stack overflow. All ${S.count} slots are taken, so ${page} was not recorded.`; return show(); }
      if (rule === "forget") { note = `The oldest page, ${S.slots[S.bottom]}, was forgotten and ${page} took its slot. Nothing had to move.`; S.slots[S.bottom] = null; S.bottom = (S.bottom + 1) % S.slots.length; S.count--; S.lost++; }
      if (rule === "grow") { if (S.slots.length >= 16) return; note = `The array doubled to ${S.slots.length * 2} slots, and ${count(S.count, "page")} had to be copied.`; S.copied += S.count; S.slots = [...S.slots, ...Array(S.slots.length).fill(null)]; }
    }
    S.slots[(S.bottom + S.count) % S.slots.length] = page; S.count++; S.next++; says.textContent = note; show();
  }, {class: "main"});
  const back = button("Back", () => { S.bad = false; S.count--; const i = (S.bottom + S.count) % S.slots.length, was = S.slots[i]; S.slots[i] = null; says.textContent = S.count ? `Left ${was}. You are on ${S.slots[(i + S.slots.length - 1) % S.slots.length]} again.` : `Left ${was}. There is nothing to go back to.`; show(); });
  function show() {
    const top = (S.bottom + S.count - 1) % S.slots.length;
    pic.replaceChildren(el("div", {class: "scroll"}, el("div", {class: "slots pairs"}, S.slots.map((p, i) => el("div", {class: p ? S.count && i === top ? "on" : "past" : null}, el("small", {}, `[${i}]`), el("b", {}, p || "\u00a0"), el("small", {class: "tag"}, S.count ? [i === S.bottom && "bottom", i === top && "top"].filter(Boolean).join(", ") || "\u00a0" : "\u00a0"))))));
    stats([[S.count, "pages on the stack"], rule === "refuse" ? [S.refused, "refused"] : rule === "forget" ? [S.lost, "forgotten"] : [S.copied, "copied while growing"]], nums);
    visit.textContent = `Visit ${PAGES[S.next % PAGES.length]}`; visit.disabled = rule === "grow" && S.count === 16; back.disabled = !S.count; says.className = "verdict" + (S.bad ? " bad" : "");
  }
  const reset = () => { S = {slots: Array(4).fill(null), bottom: 0, count: 0, next: 0, lost: 0, refused: 0, copied: 0}; says.textContent = "The history is empty. Visit five pages in a row."; show(); };
  box.append(choice({id: "browser-rule", label: "When the stack is full", options: [["refuse", "Refuse"], ["forget", "Forget the oldest"], ["grow", "Double the array"]], value: rule, onchange(v) { rule = v; reset(); }}), el("div", {class: "bar"}, visit, back, button("Start over", () => reset())), pic, says, nums); reset();
}

/* ---------- 3.5 Queue workshop ---------- */
{
  const box = lab("lab-queue"), host = el("div");
  const ARRAY = `class Queue {
    int[] items = new int[6];
    int front;
    int count;

    void enqueue(int item) {
        if (count == items.length) {
            throw new RuntimeException("The queue is full");
        }
        int back = (front + count) % items.length;
        items[back] = item;
        count++;
    }

    int dequeue() {
        if (count == 0) {
            throw new RuntimeException("The queue is empty");
        }
        int item = items[front];
        front = (front + 1) % items.length;
        count--;
        return item;
    }

    int peek() {
        if (count == 0) {
            throw new RuntimeException("The queue is empty");
        }
        return items[front];
    }
}`, LINKS = `class Queue {
    Node head;    // the front
    Node tail;    // the back

    void enqueue(int item) {
        Node add = new Node(item);
        if (head == null) {
            head = add;
        } else {
            tail.next = add;
        }
        tail = add;
    }

    int dequeue() {
        if (head == null) {
            throw new RuntimeException("The queue is empty");
        }
        Node old = head;
        head = head.next;
        if (head == null) {
            tail = null;
        }
        old.next = null;
        return old.data;
    }

    int peek() {
        if (head == null) {
            throw new RuntimeException("The queue is empty");
        }
        return head.data;
    }
}`, told = list => list.length ? `From the front: ${list.join(", ")}.` : "The queue is empty.", start = [4, 8, 15].map(v => ({name: "enqueue", returns: "void", text: `enqueue(${v})`})), values = [16, 23, 42, 31, 50, 9, 27];
  const inside = f => Array.from({length: Math.max(0, Math.min(f.count, f.items.length))}, (_, k) => (f.front + k) % f.items.length);
  const load = k => { host.replaceChildren(); k === "array" ? workshop(host, {id: "queue-array", source: ARRAY, cls: "Queue", values, start, view: arrayView("Queue", inside, f => ({front: f.front, next: f.count < f.items.length ? (f.front + f.count) % f.items.length : -1}), ["front", "count"]), describe: s => { const f = object(s, "Queue"); return told(inside(f).map(i => f.items[i])); }})
    : workshop(host, {id: "queue-links", source: LINKS, cls: "Queue", prelude: NODE, values, start, view: linkView, describe: s => told(chain(s, "Queue", "head")), health: s => { const f = object(s, "Queue"); return !f.head !== !f.tail ? "Something is off: only one of head and tail is null." : ""; }}); };
  box.append(choice({id: "queue-kind", label: "The inside is", options: [["array", "a circular array"], ["links", "a linked list with a tail"]], value: "array", onchange: load}), host); load("array");
}

/* ---------- 3.6 Spell it with a deque ---------- */
{
  const DEQUE = `class Node { char data; Node prev; Node next; Node(char data) { this.data = data; } }
class Deque { Node head; Node tail;
    void addFront(char item) { Node add = new Node(item); add.next = head; if (head == null) tail = add; else head.prev = add; head = add; }
    void addBack(char item) { Node add = new Node(item); add.prev = tail; if (tail == null) head = add; else tail.next = add; tail = add; }
    char removeFront() { if (head == null) throw new RuntimeException("The deque is empty"); Node old = head; head = head.next; if (head == null) tail = null; else head.prev = null; old.next = null; return old.data; }
    char removeBack() { if (tail == null) throw new RuntimeException("The deque is empty"); Node old = tail; tail = tail.prev; if (tail == null) head = null; else tail.next = null; old.prev = null; return old.data; } }`;
  const WORDS = [["QUEUE", "EUUQE", 2], ["STACK", "ATCSK", 2], ["ARRAY", "RAARY", 1], ["GRAPH", "ARPHG", 2], ["LINKS", "NKILS", 2]];
  const box = lab("lab-deque"), goal = el("p", {class: "goal"}), queue = el("div"), acts = el("div", {class: "bar"}), pic = el("div"), says = el("p", {class: "verdict", role: "status"}), view = memory(pic, {prev: true, rows: 1, cols: 5, pills: 2});
  let mode = "spell", k = 0, done = [], free = 0;
  const run = calls => MiniJava.compile(`${DEQUE}\nstatic void main() {\nDeque d = new Deque();\n${calls.map(c => /^remove/.test(c) ? `System.out.println(d.${c});` : `d.${c};`).join("\n")}\n}`).run("main", [], {trace: true, quiet: ["Node", "Deque"]});
  const act = c => { done.push(c); show(); };
  function show() {
    const r = run(done), s = chain(r.final, "Deque", "head").join(""), [word, letters] = WORDS[k], used = done.length;
    const ids = new Set(r.final.heap.filter(o => o.cls === "Node" && !o.live).map(o => o.id)); view.show(r.final, {hide: ids});
    const undo = button("Undo", () => { done.pop(); show(); }, {disabled: !done.length}); says.className = "verdict";
    if (mode === "spell") {
      goal.replaceChildren(el("b", {}, "Spell "), word, "."); queue.replaceChildren(lane("Letters, in the order they arrive", [...letters], {done: used, hot: used}));
      const c = letters[used], bad = !word.includes(s);
      acts.replaceChildren(...["addFront", "addBack"].map(n => button(el("code", {}, c ? `${n}('${c}')` : n), () => act(`${n}('${c}')`), {disabled: !c, class: "main"})), undo, button("Another word", () => { k = (k + 1) % WORDS.length; done = []; view.reset(); show(); }));
      says.textContent = !used ? "The first letter can go in at either end. Where does the second one belong?" : s === word ? `${word} it is.` : bad ? `The deque holds ${s}, and that isn't part of ${word}. Nothing can be put between two letters any more, so undo the last step.` : `The deque holds ${s}. Next is ${c}.`;
      if (s === word) says.classList.add("win"); else if (bad) says.classList.add("bad");
    } else {
      goal.replaceChildren(el("b", {}, "Try all four operations. "), "Watch how many links change each time."); queue.replaceChildren();
      const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[free % 26];
      acts.replaceChildren(...["addFront", "addBack"].map(n => button(el("code", {}, `${n}('${c}')`), () => { free++; act(`${n}('${c}')`); }, {disabled: s.length > 8})), ...["removeFront", "removeBack"].map(n => button(el("code", {}, n + "()"), () => act(n + "()"), {disabled: !s})), undo);
      const last = done[done.length - 1]; says.textContent = !last ? "The deque is empty." : `${last}${/^rem/.test(last) ? ` returned ${r.out.trim().split("\n").pop()}` : " is done"}. ${s ? `From front to back: ${[...s].join(" ")}.` : "The deque is empty."}`;
    }
  }
  box.append(choice({id: "deque-mode", label: "Mode", options: [["spell", "Spell a word"], ["free", "Play freely"]], value: mode, onchange(v) { mode = v; done = []; free = 0; view.reset(); show(); }}), goal, queue, acts, pic, says); show();
}

/* ---------- 3.7 Counter or stack? ---------- */
{
  const MATCH = "boolean match(char open, char close) { return open == '(' && close == ')' || open == '[' && close == ']' || open == '{' && close == '}'; }\nboolean opens(char c) { return c == '(' || c == '[' || c == '{'; }\nboolean closes(char c) { return c == ')' || c == ']' || c == '}'; }";
  const COUNTER = `boolean balanced(String text) {
    int open = 0;
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (opens(c)) {
            open++;
        } else if (closes(c)) {
            open--;
            if (open < 0) return false;
        }
    }
    return open == 0;
}`, STACK = `boolean balanced(String text) {
    char[] stack = new char[text.length()];
    int count = 0;
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (opens(c)) {
            stack[count] = c;           // push
            count++;
        } else if (closes(c)) {
            if (count == 0) return false;
            count--;                    // pop
            if (!match(stack[count], c)) return false;
        }
    }
    return count == 0;
}`;
  const box = lab("lab-brackets"), both = el("dl", {class: "ways"}), says = el("p", {class: "says"}), SAMPLES = ["(a + b)", "(a + b))", "(a * [b + {c + d} * e])", "{[a + b}]", ")a + b("];
  let text = "(a + b)";
  const fair = src => MiniJava.compile(src + "\n" + MATCH).run("balanced", [text], {maxSteps: 50000}).value;
  const input = field("brackets-text", "Text to check", text, v => { text = v.slice(0, 40); refresh(); });
  const S = programs(box, {id: "brackets-how", label: "Method", options: [["stack", "With a stack"], ["counter", "With a counter"]]}, k => ({id: "brackets", source: k === "stack" ? STACK : COUNTER, prelude: MATCH, method: "balanced", args: () => [text], speed: 450,
    draw(stage, {snap, end}) {
      const v = vars(snap), i = v.i === undefined ? -1 : v.i, chars = [...text].map(c => c === " " ? "\u00a0" : c);
      stage.replaceChildren(el("div", {class: "letters", role: "img", "aria-label": `Text: ${text}`}, chars.map((c, j) => el("b", {class: j === i ? "hot" : j < i ? "past" : /[()[\]{}]/.test(c) ? "br" : null}, c))),
        k === "stack" ? pile("Stack", (v.stack || []).slice(0, Math.max(0, v.count || 0)), {height: 4}) : el("div", {class: "stats"}, el("div", {}, el("b", {}, String(v.open === undefined ? 0 : v.open)), "brackets open")));
    },
    say: ({snap}) => { const v = vars(snap); return `Line ${snap.line} is next.${v.c && v.i >= 0 ? ` Looking at ${v.c === " " ? "a space" : v.c}` + "." : ""}`; },
    summary: ({run}) => { const last = run.trace[run.trace.length - 1], v = vars(last); return run.value ? "It says the text is balanced." : k === "counter" ? v.open < 0 ? "Not balanced: the counter dropped below 0." : `Not balanced: ${count(v.open, "bracket")} never closed.` : last.line === 10 ? `Not balanced: ${text[v.i]} arrived, but the stack is empty.` : last.line === 12 ? `Not balanced: ${text[v.i]} doesn't match the ${v.stack[v.count]} that was popped.` : `Not balanced: ${count(v.count, "bracket")} left on the stack.`; }}));
  function refresh() {
    const a = fair(COUNTER), b = fair(STACK); S.reload();
    both.replaceChildren(...[["The counter says", a], ["The stack says", b]].map(([n, v]) => el("div", {class: v === b ? "yes" : "no"}, el("dt", {}, n), el("dd", {}, v ? "balanced" : "not balanced"))));
    says.textContent = a !== b ? "The counter was fooled. The numbers of brackets are fine, but the kinds don't match up." : "They agree on this one.";
  }
  box.prepend(input, el("div", {class: "cards"}, SAMPLES.map(s => button(el("code", {}, s), () => { text = s; input.input.value = s; refresh(); }))), both, says); refresh();
}

/* ---------- expressions: tokens, a tree, and the three notations ---------- */
const LEVEL = {"+": 1, "-": 1, "*": 2, "/": 2, "^": 3};
const tokens = text => { const t = text.replace(/×/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").match(/\d+|[a-zA-Z]|\S/g) || []; for (const x of t) if (!/^(\d+|[a-zA-Z]|[-+*/^()])$/.test(x)) throw new Error(`${x} can't be used here. Use letters, whole numbers, + - * / ^ and parentheses.`); return t; };
function parse(text) {
  const T = tokens(text); let p = 0, ops = 0; if (!T.length) throw new Error("Type an expression."); if (T.length > 31) throw new Error("That is a bit long. Try a shorter one.");
  const item = () => { const t = T[p]; if (t === undefined) throw new Error("Something is missing at the end."); p++; if (t === "(") { const e = level(1); if (T[p] !== ")") throw new Error(T[p] === undefined ? "A ( is never closed." : `Expected an operator or ) before ${T[p]}.`); p++; return e; } if (LEVEL[t] || t === ")") throw new Error(`Expected a number, a letter or ( before ${t}.`); return {t}; };
  const level = min => { let a = item(); while (LEVEL[T[p]] >= min) { const op = T[p++], b = level(LEVEL[op] + (op === "^" ? 0 : 1)); a = {op, a, b, id: ops++}; } return a; };
  const tree = level(1); if (p < T.length) throw new Error(T[p] === ")" ? "A ) has no partner." : `Expected an operator before ${T[p]}.`); return tree;
}
/* order: "in", "pre" or "post"; par: keep the parentheses */
function write(n, order, par, op) {
  if (!n.op) return [n.t];
  const a = el("span", {class: "side", "data-l": n.id}, write(n.a, order, par, op)), b = el("span", {class: "side", "data-r": n.id}, write(n.b, order, par, op)), o = op(n), s = order === "in" ? [a, " ", o, " ", b] : order === "pre" ? [o, " ", a, " ", b] : [a, " ", b, " ", o];
  return par ? [el("span", {class: "par"}, "("), ...s, el("span", {class: "par"}, ")")] : s;
}

/* ---------- 3.8 From infix to prefix and postfix ---------- */
{
  const box = lab("lab-notation"), rows = el("dl", {class: "expr"}), says = el("p", {class: "says", role: "status"}); let text = "a / (b - c) + d", to = "post", pick = -1;
  const mark = id => { pick = id; rows.querySelectorAll("[data-op]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.op === id))); rows.querySelectorAll(".side").forEach(s => { s.classList.toggle("left", +s.dataset.l === id && s.dataset.l !== undefined); s.classList.toggle("right", +s.dataset.r === id && s.dataset.r !== undefined); }); };
  const op = n => el("button", {type: "button", "data-op": String(n.id), "aria-pressed": "false", onclick: () => mark(n.id), onpointerenter: () => mark(n.id), onfocus: () => mark(n.id)}, n.op);
  function show() {
    try {
      const t = parse(text), move = to === "post" ? "end" : "start"; rows.replaceChildren(...[["1. Add all parentheses", "in", true], [`2. Move each operator to the ${move}`, to, true], ["3. Remove the parentheses", to, false]].flatMap(([n, o, p]) => [el("dt", {}, n), el("dd", {}, write(t, o, p, op))]));
      const last = (function f(n) { return n.op ? n.id : -1; })(t); mark(last); says.textContent = last < 0 ? "There is no operator to move." : "The selected operator has its left operand in blue and its right operand in orange. The order of the operands never changes.";
    } catch (e) { rows.replaceChildren(); says.textContent = e.message; }
  }
  const input = field("notation-text", "Infix expression", text, v => { text = v; show(); });
  box.append(input, el("div", {class: "cards"}, ["a + b * c", "(a + b) * c", "a * (b + c) - d", "a + b / (c - d)", "a ^ b ^ c"].map(s => button(el("code", {}, s), () => { text = s; input.input.value = s; show(); }))), choice({id: "notation-to", label: "Convert to", options: [["post", "Postfix"], ["pre", "Prefix"]], value: to, onchange(v) { to = v; show(); }}), rows, says); show();
}

/* ---------- 3.9 A postfix calculator ---------- */
const EVAL = `int evaluate(String[] queue) {
    int[] stack = new int[queue.length];
    int count = 0;
    for (int front = 0; front < queue.length; front++) {
        String token = queue[front];           // dequeue
        if (isNumber(token)) {
            stack[count] = Integer.parseInt(token);
            count++;
        } else {
            int right = stack[count - 1];      // pop
            int left = stack[count - 2];       // pop
            count = count - 2;
            stack[count] = compute(left, token, right);
            count++;
        }
    }
    return stack[0];
}`, EVALHELP = `boolean isNumber(String t) { return Character.isDigit(t.charAt(0)); }
int compute(int a, String op, int b) { if (op.equals("+")) return a + b; if (op.equals("-")) return a - b; if (op.equals("*")) return a * b; if (op.equals("/")) return a / b; int p = 1; for (int i = 0; i < b; i++) p = p * a; return p; }`;
{
  const box = lab("lab-evaluate"), note = el("p", {class: "small"}); let text = "24 10 7 - / 34 +", list = text.split(" "), player;
  const input = field("evaluate-text", "Postfix expression, with spaces between the tokens", text, v => { text = v; load(); });
  function load() { const t = text.trim().split(/\s+/).filter(Boolean), odd = t.find(x => !/^(\d{1,4}|[-+*/])$/.test(x)); note.textContent = odd ? `${odd} isn't a whole number or one of + - * /.` : !t.length ? "Type an expression." : t.length > 24 ? "That is a bit long. Try a shorter one." : ""; if (note.textContent) return; list = t; player.restart(); }
  box.append(input, el("div", {class: "cards"}, ["24 10 7 - / 34 +", "8 2 -", "6 2 3 + * 4 -", "1 2 3 4 + + +", "5 1 +  +", "7 2 3 +"].map(s => button(el("code", {}, s.replace("  ", " ")), () => { text = s.replace("  ", " "); input.input.value = text; load(); }))), note);
  player = stepper(box, {id: "evaluate", source: EVAL, prelude: EVALHELP, method: "evaluate", args: () => [list], speed: 700,
    draw(stage, {snap}) { const v = vars(snap), took = v.token !== undefined && v.front !== undefined; stage.replaceChildren(el("div", {class: "yard"}, el("div", {}, lane("Queue", list, {done: v.front === undefined ? (v.count ? list.length : 0) : v.front + (took ? 0 : 0), hot: v.front === undefined ? -1 : v.front}), el("dl", {class: "vars"}, ["left", "token", "right"].filter(n => v[n] !== undefined).map(n => el("div", {}, el("dt", {}, n), el("dd", {}, String(v[n])))))), pile("Stack", (v.stack || []).slice(0, Math.max(0, v.count || 0)), {height: 4}))); },
    summary: ({run, snap}) => run.error ? `It stopped with an error at ${vars(snap).token}: ${/divi|by zero/i.test(run.error.message) ? "division by zero" : "there were fewer than two numbers on the stack. The expression isn't valid"}.` : vars(run.final).count > 1 ? `It returns ${run.value}, but ${vars(run.final).count} numbers are left on the stack. There weren't enough operators, so the expression isn't valid.` : `The one number left on the stack is the answer: ${run.value}.`});
}

/* ---------- 3.10 Run the yard yourself ---------- */
const before = (top, t) => top !== "(" && (t === "^" ? LEVEL[top] > LEVEL[t] : LEVEL[top] >= LEVEL[t]);
{
  const box = lab("lab-yard"), pic = el("div", {class: "yard"}), acts = el("div", {class: "bar"}), says = el("p", {class: "verdict", role: "status"}), SETS = ["((a * (b + c)) / d)", "a - b * c + d", "a * (b + c) - d", "a * b ^ c ^ d", "(a - b) - (c - d) / e"];
  let text = SETS[0], S;
  const start = t => { text = t; S = {T: tokens(t), i: 0, stack: [], out: [], slips: 0, note: "", bad: false}; show(); };
  function want() {
    const t = S.T[S.i], top = S.stack[S.stack.length - 1];
    if (t === undefined) return top === undefined ? ["done"] : ["pop", "The input is finished, so everything left on the stack goes to the output."];
    if (t === "(") return ["push", "An opening parenthesis is pushed. It will act as a wall."];
    if (t === ")") return top === "(" ? ["drop", "The ( is on top now, so the pair is complete. Throw both away."] : ["pop", `A ) sends operators to the output until the ( is on top. ${top} is still above it.`];
    if (!LEVEL[t]) return ["out", `${t} is an operand, and operands go straight to the output.`];
    if (top === undefined) return ["push", `The stack is empty, so there is nothing ${t} has to wait for. Push it.`];
    if (top === "(") return ["push", `The ( on top is a wall, so ${t} can simply be pushed.`];
    return before(top, t) ? ["pop", LEVEL[top] > LEVEL[t] ? `${top} has higher precedence than ${t}, so it has to be computed first.` : `${top} and ${t} have the same precedence and are left-associative, so the earlier one goes first.`] : ["push", LEVEL[top] === LEVEL[t] ? "^ is right-associative, so the later one is computed first and the earlier one waits." : `${t} has higher precedence than ${top}, so ${top} has to wait. Push ${t}.`];
  }
  function act(a) {
    const [w, why] = want(); if (a !== w) { S.slips++; S.bad = true; S.note = "Not this time. " + why; return show(); }
    S.bad = false; S.note = why; const t = S.T[S.i];
    if (a === "out") { S.out.push(t); S.i++; } else if (a === "push") { S.stack.push(t); S.i++; } else if (a === "pop") S.out.push(S.stack.pop()); else { S.stack.pop(); S.i++; }
    show();
  }
  function show() {
    const t = S.T[S.i], top = S.stack[S.stack.length - 1], done = want()[0] === "done", paren = text.startsWith("((");
    pic.replaceChildren(el("div", {}, lane("Input queue", S.T, {done: S.i, hot: S.i}), lane("Output queue", S.out, {empty: "nothing yet"})), pile("Stack", S.stack, {height: 5}));
    const names = {out: t ? `Send ${t} to the output` : "Send to the output", push: t ? `Push ${t}` : "Push", pop: top ? `Pop ${top} to the output` : "Pop to the output", drop: "Throw away ( and )"};
    acts.replaceChildren(...Object.keys(names).map(a => button(names[a], () => { act(a); const b = [...acts.children].find(x => x.textContent.startsWith(names[a].split(" ")[0]) && !x.disabled); if (b) b.focus(); }, {disabled: done || (a === "pop" ? !top : a === "drop" ? !(t === ")" || top === "(") : !t)})));
    says.className = "verdict" + (done ? " win" : S.bad ? " bad" : "");
    says.textContent = done ? `Done. In postfix it is ${S.out.join(" ")}. ${S.slips ? count(S.slips, "wrong turn") + " along the way." : "No wrong turns at all."}` : S.note ? S.note + (S.bad ? "" : ` Next is ${t === undefined ? "the end of the input" : t}.`) : `The first token is ${t}. What do you do with it?${paren ? " Everything has parentheses here, so you never need the precedence rule." : ""}`;
  }
  box.append(choice({id: "yard-text", label: "Expression", options: SETS.map(s => [s, s.replace(/\^/g, "\u200b^").replace(/\u200b/g, "")]), value: text, onchange: start}), pic, acts, says, el("div", {class: "bar"}, button("Show me the next step", () => { if (want()[0] !== "done") act(want()[0]); }), button("Start over", () => start(text)))); 
  /* ^ must stay a plain character in the labels */
  box.querySelectorAll(".choice span").forEach((s, i) => { s.textContent = SETS[i]; });
  start(text);
}

/* ---------- 3.11 The yard as a program ---------- */
{
  const CODE = `String convert(String[] input) {
    String[] stack = new String[input.length];
    int count = 0;
    String output = "";
    for (int i = 0; i < input.length; i++) {
        String token = input[i];
        if (token.equals("(")) {
            stack[count] = token;
            count++;
        } else if (token.equals(")")) {
            while (!stack[count - 1].equals("(")) {
                count--;
                output = output + stack[count] + " ";
            }
            count--;                 // throw away the (
        } else if (isOperator(token)) {
            while (count > 0 && goesFirst(stack[count - 1], token)) {
                count--;
                output = output + stack[count] + " ";
            }
            stack[count] = token;
            count++;
        } else {
            output = output + token + " ";
        }
    }
    while (count > 0) {
        count--;
        output = output + stack[count] + " ";
    }
    return output;
}`, HELP = `boolean isOperator(String t) { return level(t) > 0; }
int level(String t) { if (t.equals("^")) return 3; if (t.equals("*") || t.equals("/")) return 2; if (t.equals("+") || t.equals("-")) return 1; return 0; }
boolean goesFirst(String top, String token) { if (top.equals("(")) return false; if (token.equals("^")) return level(top) > level(token); return level(top) >= level(token); }`;
  const box = lab("lab-yardcode"), note = el("p", {class: "small"}); let text = "24 / (10 - 7) + 34", list = tokens(text), player;
  const input = field("yardcode-text", "Infix expression", text, v => { text = v; load(); });
  function load() { try { parse(text); note.textContent = ""; list = tokens(text); player.restart(); } catch (e) { note.textContent = e.message; } }
  box.append(input, el("div", {class: "cards"}, ["24 / (10 - 7) + 34", "a - b * c + d", "2 * 3 ^ 2 - 1", "((a * (b + c)) / d)"].map(s => button(el("code", {}, s), () => { text = s; input.input.value = s; load(); }))), note);
  player = stepper(box, {id: "yardcode", source: CODE, prelude: HELP, method: "convert", args: () => [list], speed: 500,
    draw(stage, {snap}) { const v = vars(snap), out = (v.output || "").trim(); stage.replaceChildren(el("div", {class: "yard"}, el("div", {}, lane("Input queue", list, {done: v.i === undefined ? (v.output ? list.length : 0) : v.i, hot: v.i === undefined ? -1 : v.i}), lane("Output queue", out ? out.split(" ") : [], {empty: "nothing yet"})), pile("Stack", (v.stack || []).slice(0, v.count || 0), {height: 5}))); },
    summary({run}) { const post = run.value.trim(), all = post.split(" "); if (all.some(t => /[a-z]/i.test(t))) return `In postfix: ${post}.`; const r = MiniJava.compile(EVAL + "\n" + EVALHELP).run("evaluate", [all]); return r.error ? `In postfix: ${post}. Computing it fails, because it divides by zero.` : `In postfix: ${post}. The postfix calculator turns that into ${r.value}${/\//.test(post) ? " (with whole-number division)" : ""}.`; }});
}

/* ---------- 3.12 Write it yourself ---------- */
{
  const STACK = `class Stack { char[] items = new char[100]; int count;
void push(char c) { items[count] = c; count++; }
char pop() { if (count == 0) throw new RuntimeException("The stack is empty"); count--; return items[count]; }
char peek() { if (count == 0) throw new RuntimeException("The stack is empty"); return items[count - 1]; }
boolean isEmpty() { return count == 0; } }`, INTS = STACK.replace(/char/g, "int");
  const text = (list, name) => list.map(([a, want]) => ({show: `${name}("${a}")`, code: `return "" + ${name}("${a}");`, want}));
  const GIVEN = "You can use a class Stack with push(char), pop(), peek() and isEmpty().";
  practice(lab("lab-write"), {id: "ch3", tasks: [
    {key: "reverse", name: "Reverse a text", ask: `Return the text backward. Use a stack, not a loop that counts down. ${GIVEN}`, prelude: STACK, stub: `String reverse(String text) {
    Stack stack = new Stack();
    String result = "";
    // push every character, then pop them all

    return result;
}`, answer: `String reverse(String text) {
    Stack stack = new Stack();
    String result = "";
    for (int i = 0; i < text.length(); i++) {
        stack.push(text.charAt(i));
    }
    while (!stack.isEmpty()) {
        result = result + stack.pop();
    }
    return result;
}`, note: "The last letter in is the first one out, so a stack reverses whatever you put in it.", tests: text([["stack", "kcats"], ["ab", "ba"], ["x", "x"], ["", ""]], "reverse")},
    {key: "queue", name: "Dequeue from a circular array", ask: "Finish dequeue. Return the item at the front, or -1 if the queue is empty. Everything else in the class works.", prelude: "", stub: `class Queue {
    int[] items = new int[4];
    int front;
    int count;

    void enqueue(int item) {
        items[(front + count) % items.length] = item;
        count++;
    }

    int dequeue() {

        return -1;
    }
}`, answer: `class Queue {
    int[] items = new int[4];
    int front;
    int count;

    void enqueue(int item) {
        items[(front + count) % items.length] = item;
        count++;
    }

    int dequeue() {
        if (count == 0) return -1;
        int item = items[front];
        front = (front + 1) % items.length;
        count--;
        return item;
    }
}`, note: "Nothing shifts, so it is O(1). Did you remember both the wraparound and the count?", tests: [
      {show: "enqueue 5, 6, then dequeue twice", code: "Queue q = new Queue(); q.enqueue(5); q.enqueue(6); return q.dequeue() + \" \" + q.dequeue();", want: "5 6"},
      {show: "dequeue from an empty queue", code: "Queue q = new Queue(); return q.dequeue() + \" \" + q.count + \" \" + q.front;", want: "-1 0 0"},
      {show: "10 items through 4 slots", code: "Queue q = new Queue(); String s = \"\"; for (int i = 0; i < 10; i++) { q.enqueue(i); s = s + q.dequeue(); } return s;", want: "0123456789"},
      {show: "fill it, empty it, dequeue once more", code: "Queue q = new Queue(); for (int i = 1; i < 5; i++) q.enqueue(i); String s = \"\"; for (int i = 0; i < 5; i++) s = s + q.dequeue() + \" \"; return s + \"left: \" + q.count;", want: "1 2 3 4 -1 left: 0"}]},
    {key: "balanced", name: "Match brackets", ask: `Return true if every (, [ and { is closed by the right partner, in the right order. ${GIVEN}`, prelude: STACK, stub: `boolean balanced(String text) {
    Stack stack = new Stack();
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);

    }
    return true;
}`, answer: `boolean balanced(String text) {
    Stack stack = new Stack();
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (c == '(') stack.push(')');
        else if (c == '[') stack.push(']');
        else if (c == '{') stack.push('}');
        else if (c == ')' || c == ']' || c == '}') {
            if (stack.isEmpty() || stack.pop() != c) return false;
        }
    }
    return stack.isEmpty();
}`, note: "The solution here pushes the bracket it expects to see later, which makes the comparison a single !=.", tests: text([["(a + b)", "true"], ["{[(x)]}", "true"], ["no brackets", "true"], ["(a + b))", "false"], ["((a)", "false"], ["{[a}]", "false"]], "balanced")},
    {key: "two", name: "A queue from two stacks", ask: "Build a queue that stores its items in two stacks and nothing else. Stack has push(int), pop(), peek() and isEmpty(). You never have to dequeue from an empty queue.", prelude: INTS, stub: `class Queue {
    Stack in = new Stack();
    Stack out = new Stack();

    void enqueue(int item) {

    }

    int dequeue() {

        return 0;
    }
}`, answer: `class Queue {
    Stack in = new Stack();
    Stack out = new Stack();

    void enqueue(int item) {
        in.push(item);
    }

    int dequeue() {
        if (out.isEmpty()) {
            while (!in.isEmpty()) {
                out.push(in.pop());
            }
        }
        return out.pop();
    }
}`, note: "Each item is moved at most once, so on average an operation is O(1), even though a single dequeue can be slow.", tests: [
      {show: "enqueue 1, 2, 3, then dequeue three times", code: "Queue q = new Queue(); q.enqueue(1); q.enqueue(2); q.enqueue(3); return \"\" + q.dequeue() + q.dequeue() + q.dequeue();", want: "123"},
      {show: "mix them: 1, 2 in, one out, 3 in, two out", code: "Queue q = new Queue(); q.enqueue(1); q.enqueue(2); String s = \"\" + q.dequeue(); q.enqueue(3); return s + q.dequeue() + q.dequeue();", want: "123"},
      {show: "one in, one out, five times", code: "Queue q = new Queue(); String s = \"\"; for (int i = 0; i < 5; i++) { q.enqueue(i); s = s + q.dequeue(); } return s;", want: "01234"}]},
  ]});
}

Book.start();
})();

/* Chapter 7: Non-Comparative Sorting. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, stepper, plot, count, rand, stats, table, vars, programs, practice} = Book;
const up = (x, y) => x - y, S = i => `var(--s${i % 8 + 1})`;

/* ---------- chapter opener: elements fall into buckets ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 320"}), dot = (x, y, pop) => svg("circle", {cx: x, cy: y, r: 15, style: `fill:${pop ? "var(--pop)" : "none"};stroke:var(--pop);stroke-width:3`});
  for (let i = 0; i < 5; i++) { const x = 22 + i * 97; g.append(svg("path", {d: `M${x} 150L${x + 8} 292Q${x + 9} 300 ${x + 17} 300H${x + 71}Q${x + 79} 300 ${x + 80} 292L${x + 88} 150`, pathLength: 1})); }
  [[66, 280], [66, 246], [260, 280], [357, 280], [357, 246], [357, 212]].forEach(([x, y]) => g.append(dot(x, y, true))); [[163, 100], [260, 44], [454, 74], [66, 26]].forEach(([x, y]) => g.append(dot(x, y)));
  $("opener").append(g);
}

/* trays([{label, items: [{text, color, hot}]}]) draws buckets side by side */
function trays(list, {hot = -1, onpick, name = "Bucket"} = {}) {
  return el("div", {class: "trays"}, list.map((b, i) => el(onpick ? "button" : "div", {class: "tray" + (i === hot ? " on" : ""), type: onpick ? "button" : null, onclick: onpick ? () => onpick(i) : null, "aria-label": onpick ? `${name} ${b.label}` : null}, el("span", {}, b.items.map(t => el("b", {class: t.hot ? "hot" : null, style: t.color ? `box-shadow:inset 0 -4px ${t.color}` : null}, t.text))), el("small", {}, b.label))));
}
const row = (name, items, {empty = "empty", hot = -1} = {}) => el("div", {}, el("h4", {}, name), el("div", {class: "tokens"}, items.length ? items.map((t, i) => el("b", {class: (t.past ? "past " : "") + (i === hot || t.hot ? "hot" : ""), style: t.color ? `box-shadow:inset 0 -4px ${t.color}` : null}, t.text)) : el("i", {}, empty)));

/* ---------- 7.1 One dictionary, three ways ---------- */
{
  const box = lab("lab-dict"), NAMES = ["Mia", "Ben", "Zoe", "Ana", "Leo", "Ida", "Tom", "Eva", "Sam", "Kim", "Gus", "Noa", "Max", "Fay"], says = el("p", {class: "verdict", role: "status"}), pics = el("div", {class: "trio"});
  let list, plain, sorted, marks, last;
  const at = (a, k) => { const seen = []; for (let i = 0; i < a.length; i++) { seen.push(i); if (a[i][0] === k) return [i, seen]; } return [-1, seen]; };
  const bin = k => { const seen = []; let lo = 0, hi = sorted.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; seen.push(m); if (sorted[m][0] === k) return [m, seen, m]; if (sorted[m][0] < k) lo = m + 1; else hi = m - 1; } return [-1, seen, lo]; };
  function put(k, v, quiet) {
    const [i, si] = at(list, k), [j, sj] = at(plain, k), [m, sm, spot] = bin(k); let moved = 0;
    if (i >= 0) { list[i][1] = plain[j][1] = sorted[m][1] = v; last = [[si.length, 0, si], [sj.length, 0, sj], [sm.length, 0, sm]]; }
    else { list.unshift([k, v]); plain.push([k, v]); moved = sorted.length - spot; sorted.splice(spot, 0, [k, v]); last = [[si.length, 1, si.map(x => x + 1)], [sj.length, 1, sj], [sm.length, moved + 1, sm.map(x => x >= spot ? x + 1 : x)]]; }
    if (!quiet) { says.textContent = i >= 0 ? `${k} was there already, so only the number is replaced.` : `${k} is new. The list and the unsorted array add it without moving anything, but first they have to check every key to be sure. The sorted array finds the place quickly, and then moves ${count(moved, "entry", "entries")}.`; show(k); }
  }
  function get(k) {
    const [i, si] = at(list, k), [, sj] = at(plain, k), [, sm] = bin(k); last = [[si.length, 0, si], [sj.length, 0, sj], [sm.length, 0, sm]];
    says.textContent = i >= 0 ? `get("${k}") returns ${list[i][1]}. The sorted array only had to look at ${count(sm.length, "key")}.` : `There is no ${k}. The list and the unsorted array had to look at every key to find that out.`; show(k);
  }
  function show(k) {
    pics.replaceChildren(...[["Linked list", list], ["Unsorted array", plain], ["Sorted array", sorted]].map(([n, a], w) => el("div", {}, el("h4", {}, n), el("ol", {class: "book7", "aria-label": n}, a.map((e, i) => el("li", {class: (last && last[w][2].includes(i) ? "seen " : "") + (e[0] === k ? "hot" : "")}, el("span", {}, e[0]), el("b", {}, String(e[1]))))), last && stats([[last[w][0], "keys checked"], [last[w][1], last[w][1] === 1 ? "entry written" : "entries written"]]))));
  }
  const key = el("input", {type: "text", id: "dict-k", value: "Kim", maxlength: 10, autocomplete: "off"}), val = el("input", {type: "text", id: "dict-v", value: "318", inputmode: "numeric", autocomplete: "off"});
  const ok = then => () => { const k = key.value.trim(); if (!/^[A-Za-z]{1,10}$/.test(k)) { says.textContent = "Type a name made of letters."; return; } const name = k[0].toUpperCase() + k.slice(1).toLowerCase(); then(name); };
  const add = ok(k => { const v = val.value.trim(); if (!/^\d{1,4}$/.test(v)) { says.textContent = "Type a number with up to four digits."; return; } if (list.length >= 14 && !list.some(e => e[0] === k)) { says.textContent = "The page has room for 14 entries. Start over to clear it."; return; } put(k, +v); const free = NAMES.find(n => !list.some(e => e[0] === n)); if (free) { key.value = free; val.value = String(rand(100, 999)); } });
  const reset = () => { list = []; plain = []; sorted = []; [["Mia", 204], ["Ben", 117], ["Zoe", 351], ["Ana", 122], ["Leo", 240], ["Ida", 305], ["Tom", 199]].forEach(([k, v]) => put(k, v, true)); last = null; key.value = "Kim"; val.value = "318"; says.textContent = "Seven entries, stored in three ways. Add or look up a name."; show(); };
  box.append(el("div", {class: "pair"}, el("div", {class: "field short"}, el("label", {for: "dict-k"}, "Key (a name)"), key), el("div", {class: "field short"}, el("label", {for: "dict-v"}, "Value (an extension)"), val)), el("div", {class: "bar"}, button("put(key, value)", add, {class: "main"}), button("get(key)", ok(get)), button("Start over", reset)), says, pics); reset();
}

/* ---------- 7.2 Scatter and gather ---------- */
{
  const box = lab("lab-buckets"), says = el("p", {class: "verdict", role: "status"}), host = el("div", {class: "deal"}); let data, at, bins, out, from, kind = "queue", first = [4, 1, 5, 4, 2, 9, 1, 6, 2, 7];
  const start = d => { const seen = {}; data = d.map(v => { seen[v] = (seen[v] || 0) + 1; return {v, n: seen[v]}; }).map(t => ({...t, twin: d.filter(x => x === t.v).length > 1})); at = 0; bins = Array.from({length: 10}, () => []); out = []; from = 0; say(`Scatter: which bucket does ${data[0].v} belong in? Click it.`); show(); };
  const say = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; }, tok = (t, more) => ({text: String(t.v) + (t.twin ? "abcdef"[t.n - 1] : ""), color: t.twin ? S(t.n === 1 ? 0 : t.n === 2 ? 1 : 2) : null, ...more});
  function drop(i) {
    if (at >= data.length) return say("Every element is in its bucket. Now gather them.");
    const t = data[at]; if (i !== t.v) return say(`The key is ${t.v}, so it goes into bucket ${t.v}, not ${i}.`, "bad");
    bins[i].push(t); at++; say(at < data.length ? `In it goes, without comparing it with anything. Next: ${data[at].v}.` : "All elements are in their buckets. Now gather them, from bucket 0 to bucket 9."); show(); }
  function gather() {
    while (from < 10 && !bins[from].length) from++; if (from > 9) return; const k = from, got = []; while (bins[k].length) got.push(kind === "queue" ? bins[k].shift() : bins[k].pop()); out.push(...got); from++; while (from < 10 && !bins[from].length) from++;
    const good = data.every(t => { const same = out.filter(x => x.v === t.v); return same.every((x, i) => !i || same[i - 1].n < x.n); });
    if (out.length === data.length) say(good ? `Sorted, with ${data.length} drops, ${data.length} pick-ups and no comparisons. Equal keys are still in their original order (a before b), so the sort is stable.` : "Sorted, but the equal keys have changed their order. With stacks, bucket sort isn't stable.", good ? "win" : "bad"); else say(`Bucket ${k} is emptied into the array. ${got.length > 1 ? kind === "queue" ? "What went in first comes out first." : "What went in last comes out first." : ""}`); show(k);
  }
  function show(k = -1) {
    host.replaceChildren(row("Array", data.map((t, i) => tok(t, {past: i < at, hot: i === at}))), trays(bins.map((b, i) => ({label: String(i), items: b.map(t => tok(t))})), {onpick: at < data.length ? drop : null, hot: k}), row("Gathered", out.map(t => tok(t)), {empty: "nothing yet"}));
    rest.disabled = at >= data.length; pick.disabled = at < data.length || out.length === data.length; pick.className = at >= data.length ? "main" : ""; }
  const rest = button("Drop the rest", () => { while (at < data.length) { bins[data[at].v].push(data[at]); at++; } say("All elements are in their buckets. Now gather them, from bucket 0 to bucket 9."); show(); }), pick = button("Gather the next bucket", gather);
  box.append(choice({id: "buckets-kind", label: "Each bucket is a", options: [["queue", "Queue"], ["stack", "Stack"]], value: kind, onchange(v) { kind = v; start(data.map(t => t.v)); }}), host, says, el("div", {class: "bar"}, rest, pick, button("Start over", () => start(data.map(t => t.v))), button("New numbers", () => start(Array.from({length: 10}, () => rand(0, 9))))));
  start(first);
}

/* a queue for the programs of this chapter; it runs but isn't shown */
const QUEUE = `class Queue { int[] items = new int[16]; int first = 0; int last = 0; void enqueue(int x) { items[last] = x; last++; } int dequeue() { first++; return items[first - 1]; } boolean isEmpty() { return first == last; } }
static Queue[] emptyBuckets(int n) { Queue[] all = new Queue[n]; for (int i = 0; i < n; i++) all[i] = new Queue(); return all; }`;
/* the content of an array of queues, by bucket */
const inside = (snap, name) => { const f = snap.frames.find(q => q.name === "sort"), v = f && f.vars.find(q => q.name === name); if (!v || !v.value || !v.value.array) return null; return v.value.items.map(r => { const o = r && snap.heap.find(h => h.id === r.id); if (!o) return []; const q = Object.fromEntries(o.fields.map(x => [x.name, x.value])); return q.items.items.slice(q.first, q.last); }); };
const boxes = (list, {at = {}, hot = [], stale = () => false, name = "a", digit} = {}) => el("div", {class: "cells tight", role: "img", "aria-label": `${name}: ${list.join(", ")}`}, list.map((v, i) => el("div", {class: "cell" + (hot.includes(i) ? " hot" : "") + (stale(i) ? " stale" : "")}, el("b", {}, v === null ? "\u00a0" : digit ? digit(v) : String(v)), el("i", {}, Object.keys(at).filter(k => at[k] === i).join(" ") || "\u00a0"))));

/* ---------- 7.3 Bucket sort as a program ---------- */
{
  const box = lab("lab-bucketcode"); let data = [4, 1, 5, 4, 2, 9, 1, 6, 2, 7];
  const P = stepper(box, {id: "bucketcode", method: "sort", args: () => [data], prelude: QUEUE, quiet: ["Queue"], speed: 450, controls: el("div", {class: "bar"}, button("New numbers", () => { data = Array.from({length: 10}, () => rand(0, 9)); P.restart(); })), source: `static void sort(int[] a) {
    Queue[] buckets = emptyBuckets(10);

    // scatter
    for (int i = 0; i < a.length; i++) {
        buckets[a[i]].enqueue(a[i]);
    }

    // gather
    int j = 0;
    for (int key = 0; key < 10; key++) {
        while (!buckets[key].isEmpty()) {
            a[j] = buckets[key].dequeue();
            j++;
        }
    }
}`, draw(stage, {snap, end, run, hits}) {
      const s = end ? run.trace[run.trace.length - 1] : snap, v = vars(s, s.frames.length - 1), b = inside(s, "buckets") || Array.from({length: 10}, () => []);
      stage.replaceChildren(el("h4", {}, "a"), boxes(end ? vars(run.final).a : v.a, {at: end ? {} : {i: v.i, j: v.j}, hot: end ? [] : snap.line === 6 ? [v.i] : snap.line === 13 ? [v.j] : []}), trays(b.map((q, i) => ({label: String(i), items: q.map(x => ({text: String(x)}))})), {hot: end ? -1 : snap.line === 6 ? v.a[v.i] : v.key === undefined ? -1 : v.key}), stats([[hits(6) + hits(13), "elements moved"], [hits(12), "looks into a bucket"]]));
    }, say: ({snap}) => { const v = vars(snap), l = snap.line; return {2: "Create ten empty buckets.", 5: v.i === undefined ? "Start with the first element." : v.i < v.a.length - 1 ? "On to the next element." : "Every element is in a bucket.", 6: `The key is ${v.a[v.i]}, so put it into bucket ${v.a[v.i]}.`, 10: "Now gather. j is the next place in the array.", 11: v.key === undefined ? "Start with bucket 0." : v.key < 9 ? `Bucket ${v.key} is empty now. Go to the next one.` : "That was the last bucket.", 12: `Is anything left in bucket ${v.key}?`, 13: `Yes. Take the front element and write it to index ${v.j}.`, 14: "Move j on."}[l] || ""; },
    summary: ({hits}) => `Sorted. ${hits(6)} elements were scattered and gathered, and ${count(10, "bucket")} checked. No line compares two elements.`});
}

/* ---------- 7.4 Choose the number of buckets ---------- */
{
  const box = lab("lab-ranges"), host = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"}), N = 20; let b = 5, spread = "even", view = "filled", data;
  const make = () => { data = Array.from({length: N}, () => spread === "even" ? rand(0, 99) : Math.random() < .9 ? rand(0, 9) : rand(10, 99)); };
  const insertion = a => { let c = 0; a = [...a]; for (let i = 1; i < a.length; i++) { const v = a[i]; let j = i - 1; for (; j >= 0 && (c++, a[j] > v); j--) a[j + 1] = a[j]; a[j + 1] = v; } return c; };
  function show() {
    const bins = Array.from({length: b}, () => []); data.forEach(v => bins[Math.floor(v * b / 100)].push(v)); const cmp = bins.reduce((t, q) => t + insertion(q), 0), full = Math.max(...bins.map(q => q.length)), lo = i => Math.ceil(i * 100 / b);
    host.replaceChildren(trays(bins.map((q, i) => ({label: lo(i) === lo(i + 1) - 1 ? String(lo(i)) : `${lo(i)}–${lo(i + 1) - 1}`, items: (view === "sorted" ? [...q].sort(up) : q).map(v => ({text: String(v)}))}))));
    stats([[cmp, "comparisons inside the buckets"], [b, b === 1 ? "bucket to visit" : "buckets to visit"], [full, "in the fullest bucket"]], nums); const all = insertion(data);
    says.textContent = b === 1 ? "One bucket holds everything, so this is just insertion sort." : full > N * .7 ? `Most elements sit in one bucket. It takes ${cmp} comparisons, and plain insertion sort takes ${all}. More buckets hardly help, because the keys are not spread evenly.` : `The buckets are small, so sorting them is quick: ${count(cmp, "comparison")} instead of ${all} for insertion sort on the whole array.`;
  }
  make(); box.append(el("div", {class: "pair"}, slider({id: "ranges-b", label: "Buckets:", min: 1, max: 20, value: b, oninput(v) { b = v; show(); }}), choice({id: "ranges-s", label: "The keys are", options: [["even", "Spread evenly"], ["skew", "Mostly small"]], value: spread, onchange(v) { spread = v; make(); show(); }})), choice({id: "ranges-v", label: "Show the buckets", options: [["filled", "After scattering"], ["sorted", "After sorting each one"]], value: view, onchange(v) { view = v; show(); }}), host, says, nums, el("div", {class: "bar"}, button("New numbers", () => { make(); show(); }))); show();
}

/* ---------- 7.5 Too few, too many ---------- */
{
  const box = lab("lab-cost"), pic = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}), n = 1000; let b = 200;
  const f = x => n + n * n / x + x, chart = {x: [1, 5000], y: [0, 14000], xlabel: "buckets (b)", ylabel: "steps", right: 96, height: 300, label: "Steps by the number of buckets", lines: []}, lines = () => [{name: "n²/b", color: S(0), f: x => n * n / x}, {name: "b", color: S(2), f: x => x}, {name: "total", color: S(1), f, width: 3.5}, {name: "", noLabel: true, color: S(1), pts: [[b, Math.min(14000, f(b))]], dotsOnly: true}];
  const P = plot(pic, {...chart, lines: lines()});
  const show = () => { P.update({lines: lines()}); stats([[n, "to scatter and gather"], [Math.round(n * n / b), "to sort the buckets"], [b, "to visit the buckets"], [Math.round(f(b)), "in total"]], nums); says.textContent = b < 250 ? "The buckets are too full. Most of the time goes into sorting them." : b > 3000 ? "Most buckets are empty, and looking into them costs time as well." : `About as many buckets as elements: ${(n / b).toFixed(1)} elements per bucket. This is the comfortable zone.`; };
  box.append(el("p", {class: "small"}, "An example with n = 1,000 elements, evenly spread."), slider({id: "cost-b", label: "Buckets:", min: 20, max: 5000, step: 20, value: b, show: fmt, oninput(v) { b = v; show(); }}), pic, says, nums); show();
}

/* ---------- 7.6 Counting sort ---------- */
{
  const box = lab("lab-counting"); let data = [3, 1, 3, 0, 1, 3, 5, 0];
  const say1 = {2: "One counter for each key from 0 to 5.", 4: v => v.i === undefined ? "Go through the array once." : v.i < v.a.length - 1 ? "Next element." : "All elements are counted.", 5: v => `Another ${v.a[v.i]}, so count it.`, 8: "Now write the array again from the front.", 9: v => v.key === undefined ? "Start with key 0." : "Next key.", 10: v => v.c === undefined || v.c === 0 ? `The key ${v.key} was counted ${count(v.count[v.key], "time")}.` : `Written ${v.c} of ${v.count[v.key]}.`, 11: v => `Write a ${v.key} to index ${v.j}.`, 12: "Move j on."};
  const say2 = {2: "One counter for each key from 0 to 5.", 4: v => v.i === undefined ? "Go through the array once." : v.i < v.a.length - 1 ? "Next element." : "All elements are counted.", 5: v => `Another ${v.a[v.i]}, so count it.`, 9: "The first group starts at index 0.", 10: v => v.key === undefined ? "Work out where every group starts." : "Next key.", 11: v => `The group of ${v.key} starts at index ${v.next}.`, 12: v => `It has ${count(v.count[v.key], "element")}, so the next group starts at ${v.next + v.count[v.key]}.`, 16: "Make room for the result.", 17: "Go through the array from the front once more.", 18: v => `${v.a[v.i]} is next.`, 19: v => `The next free place of its group is index ${v.start && v.start[v.key]}.`, 20: v => `The place is used now, so the next ${v.key} goes one further.`, 22: "Hand back the result."};
  const show = stable => (stage, {snap, end, run}) => {
    const s = end ? run.trace[run.trace.length - 1] : snap, v = vars(s), l = end ? 0 : snap.line, a = end && !stable ? vars(run.final).a : v.a, tag = i => { const same = data.filter(x => x === data[i]).length; return same > 1 ? S(data.slice(0, i).filter(x => x === data[i]).length) : null; };
    const line = (name, list, at, hot, colour) => el("div", {}, el("h4", {}, name), el("div", {class: "cells tight", role: "img", "aria-label": `${name}: ${list.map(x => x === null ? "empty" : x).join(", ")}`}, list.map((x, i) => el("div", {class: "cell" + (hot === i ? " hot" : "")}, el("b", {style: colour && colour(i) ? `border-bottom:5px solid ${colour(i)}` : null}, x === null ? "\u00a0" : String(x)), el("small", {}, String(i)), el("i", {}, Object.keys(at).filter(k => at[k] === i).join(" ") || "\u00a0")))));
    const parts = [line("a", a, end ? {} : {i: v.i, j: v.j}, l === 5 || l === 18 || l === 19 ? v.i : !stable && l === 11 ? v.j : -1, stable ? tag : null)];
    if (v.count) parts.push(line("count, by key", v.count, end ? {} : {key: v.key}, l === 5 ? v.a[v.i] : -1));
    if (stable && v.start) parts.push(line("start, by key", v.start, {}, l === 11 || l === 19 || l === 20 ? v.key : -1));
    if (stable && v.out) { const placed = [], pos = {}; let done = 0; for (let t = 0; t < run.trace.length && run.trace[t] !== s; t++) if (run.trace[t].line === 19) done++; const first = k => data.filter(x => x < k).length; for (let i = 0; i < done; i++) { const k = data[i]; pos[k] = pos[k] === undefined ? first(k) : pos[k] + 1; placed[pos[k]] = i; } parts.push(line("out", v.out.map((x, i) => placed[i] === undefined ? null : x), {}, l === 19 ? v.start[v.key] : -1, i => placed[i] === undefined ? null : tag(placed[i]))); }
    stage.replaceChildren(el("div", {class: "stackrows"}, parts));
  };
  const P = programs(box, {id: "counting-p", label: "Version", options: [["simple", "Numbers only"], ["stable", "Stable, moves the elements"]]}, k => k === "simple" ? {id: "counting", method: "sort", args: () => [data], speed: 450, draw: show(false), say: say1, summary: () => "Sorted. The elements were never moved. The array was simply written again from the counts.", source: `static void sort(int[] a) {
    int[] count = new int[6];

    for (int i = 0; i < a.length; i++) {
        count[a[i]]++;
    }

    int j = 0;
    for (int key = 0; key < 6; key++) {
        for (int c = 0; c < count[key]; c++) {
            a[j] = key;
            j++;
        }
    }
}`} : {id: "countstable", method: "sort", args: () => [data], speed: 450, draw: show(true), say: say2, summary: () => "Sorted. The colors show the first, second and third of each group. They are still in that order, so this version is stable.", source: `static int[] sort(int[] a) {
    int[] count = new int[6];

    for (int i = 0; i < a.length; i++) {
        count[a[i]]++;
    }

    int[] start = new int[6];
    int next = 0;
    for (int key = 0; key < 6; key++) {
        start[key] = next;
        next = next + count[key];
    }

    // copy every element to its final place
    int[] out = new int[a.length];
    for (int i = 0; i < a.length; i++) {
        int key = a[i];
        out[start[key]] = a[i];
        start[key]++;
    }
    return out;
}`});
  box.append(el("div", {class: "bar"}, button("New numbers", () => { data = Array.from({length: 8}, () => rand(0, 5)); P.reload(); })));
}

/* ---------- 7.7 Which digit first? ---------- */
{
  const box = lab("lab-order"), PLACES = [["hundreds", 100, 0], ["tens", 10, 1], ["ones", 1, 2]], says = el("p", {class: "verdict", role: "status"}), host = el("div", {class: "deal"}), DECK = [279, 916, 530, 209, 101, 42, 404, 451]; let deck = DECK, rows, stable = true;
  const pad = v => String(v).padStart(3, "0"), sorted = a => a.every((v, i) => !i || a[i - 1] <= v);
  function pass([name, place, spot]) {
    const now = rows[rows.length - 1].list, bins = Array.from({length: 10}, () => []); now.forEach(v => bins[Math.floor(v / place) % 10].push(v)); const list = bins.flatMap(q => stable ? q : [...q].reverse()); rows.push({name: `By the ${name}`, list, spot});
    const how = rows.slice(1).map(r => ["hundreds", "tens", "ones"][r.spot]); says.className = "verdict" + (sorted(list) ? " win" : "");
    says.textContent = sorted(list) ? `Sorted, after ${count(rows.length - 1, "pass", "passes")}: ${how.join(", then ")}.` : rows.length > 6 ? "Still not sorted. Start over and try another order." : how.length > 1 ? `The ${name} are in order now, ${stable && how.length > 1 ? `and among equal ${name}, the order of the pass before (${how[how.length - 2]}) is still there.` : "but the order of the earlier passes is lost."}` : `The ${name} are in order now. The other digits are still mixed.`; show(); }
  const show = () => { host.replaceChildren(...rows.map(r => el("div", {}, el("h4", {}, r.name), el("div", {class: "tokens"}, r.list.map(v => el("b", {class: "digits7"}, [...pad(v)].map((d, i) => el("span", {class: i === r.spot ? "on" : null}, d)))))))); for (const b of bs) b.disabled = rows.length > 6; };
  const bs = PLACES.map(p => button(`Sort by the ${p[0]}`, () => pass(p))), start = () => { rows = [{name: "Start", list: deck, spot: -1}]; says.className = "verdict"; says.textContent = "Three passes are enough, if you choose the right order."; show(); };
  box.append(el("div", {class: "bar"}, bs), host, says, el("div", {class: "bar"}, el("label", {class: "tick"}, el("input", {type: "checkbox", checked: "", id: "order-s", onchange(e) { stable = e.target.checked; start(); }}), " The bucket sort is stable"), button("Start over", start), button("New cards", () => { deck = Array.from({length: 8}, () => rand(0, 999)); start(); }))); start();
}

/* ---------- 7.8 Radix sort as a program ---------- */
{
  const box = lab("lab-radix"), FIRST = [54, 21, 75, 34, 72, 19, 51, 6, 12, 97, 45, 7]; let digits = 2, data = FIRST;
  const pad = v => String(v).padStart(digits, "0"), P = stepper(box, {id: "radix", method: "sort", args: () => [data, digits], prelude: QUEUE, quiet: ["Queue"], speed: 350, controls: el("div", {class: "pair sorthead"}, choice({id: "radix-d", label: "Digits", options: [[2, "Two"], [3, "Three"]], value: 2, onchange(v) { digits = +v; data = digits === 2 ? FIRST : [279, 916, 530, 209, 101, 42, 404, 451]; P.restart(); }}), el("div", {class: "bar tail"}, button("New numbers", () => { data = Array.from({length: digits === 2 ? 12 : 8}, () => rand(0, 10 ** digits - 1)); P.restart(); }))), source: `static void sort(int[] a, int digits) {
    int place = 1;    // 1, then 10, then 100
    for (int pass = 1; pass <= digits; pass++) {
        Queue[] buckets = emptyBuckets(10);
        for (int i = 0; i < a.length; i++) {
            int digit = a[i] / place % 10;
            buckets[digit].enqueue(a[i]);
        }
        int j = 0;
        for (int k = 0; k < 10; k++) {
            while (!buckets[k].isEmpty()) {
                a[j] = buckets[k].dequeue();
                j++;
            }
        }
        place = place * 10;
    }
}`, draw(stage, {snap, end, run, hits}) {
      const s = end ? run.final : snap, v = vars(s, s.frames.length - 1), l = end ? 0 : snap.line, b = end ? null : inside(snap, "buckets"), spot = digits - Math.round(Math.log10(v.place || 1)) - 1, dig = x => el("span", {class: "digits7"}, [...pad(x)].map((d, i) => el("span", {class: i === spot ? "on" : null}, d)));
      stage.replaceChildren(el("h4", {}, "a"), boxes(v.a, {digit: dig, at: end ? {} : {i: v.i, j: v.j}, hot: l === 6 || l === 7 ? [v.i] : l === 12 ? [v.j] : []}), trays((b || Array.from({length: 10}, () => [])).map((q, i) => ({label: String(i), items: q.map(x => ({text: dig(x)}))})), {hot: l === 7 ? v.digit : v.k === undefined ? -1 : v.k}), stats([[end ? digits : v.pass || 0, `of ${digits} passes`], [hits(7) + hits(12), "elements moved"]]));
    }, say: ({snap}) => { const v = vars(snap), l = snap.line, nm = {1: "ones", 10: "tens", 100: "hundreds"}[v.place]; return {2: "Start with the ones.", 3: v.pass === undefined ? "First pass." : v.pass < digits ? `The array is in order by the last ${v.pass > 1 ? v.pass + " digits" : "digit"}. On to the next pass.` : "That was the last pass.", 4: "Ten empty buckets.", 5: v.i === undefined ? `Scatter by the ${nm}.` : v.i < v.a.length - 1 ? "Next element." : "All elements are in the buckets.", 6: `Get the ${nm} digit of ${v.a[v.i]}.`, 7: `${v.a[v.i]} goes into bucket ${v.digit}.`, 9: "Gather, from the front of the array.", 10: v.k === undefined ? "Start with bucket 0." : v.k < 9 ? `Done with bucket ${v.k}.` : "All buckets are empty.", 11: `Is anything left in bucket ${v.k}?`, 12: `Write it to index ${v.j}.`, 13: "Move j on.", 16: "The next digit to the left has ten times the value."}[l] || ""; },
    summary: ({hits}) => `Sorted after ${digits} passes. ${hits(7) + hits(12)} elements were moved, and none were compared.`});
}

/* ---------- 7.9 How many bits per digit? ---------- */
const big = n => n >= 1e9 ? `${fmt(+(n / 1e9).toPrecision(3))} billion` : n >= 1e6 ? `${fmt(+(n / 1e6).toPrecision(3))} million` : fmt(Math.round(n));
{
  const box = lab("lab-digits"), rows = el("div", {class: "waits work6"}), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}); let e = 4, bits = 8;
  function show() {
    const n = Math.round(10 ** e), f = r => Math.ceil(32 / r) * (n + 2 ** r), all = [1, 2, 4, 8, 11, 16], top = Math.max(...all.map(f)), best = all.reduce((x, y) => f(y) < f(x) ? y : x), merge = n * Math.log2(n);
    rows.replaceChildren(...all.map(r => el("div", {}, el("span", {class: "nm"}, count(r, "bit")), el("div", {class: "track"}, el("div", {class: r === best ? "good" : null, style: `width:${Math.max(.6, f(r) / top * 100)}%;${r === bits ? "outline:2.5px solid var(--ink)" : ""}`})), el("b", {}, big(f(r))))));
    stats([[Math.ceil(32 / bits), "passes"], [2 ** bits, "buckets"], [big(f(bits)), "steps"], [big(merge), "for n log₂ n"]], nums);
    says.textContent = `For ${big(n)} numbers, ${count(best, "bit")} per digit ${best === 1 ? "is" : "are"} best among these. ${f(bits) < merge ? "Your choice takes fewer steps than n log₂ n." : "Your choice takes more steps than n log₂ n, so merge sort would do better."}`;
  }
  box.append(el("div", {class: "pair"}, slider({id: "digits-n", label: "Numbers to sort (32 bits each):", min: 1, max: 8, step: .5, value: e, show: v => big(10 ** v), oninput(v) { e = v; show(); }}), choice({id: "digits-b", label: "Bits per digit", options: [1, 2, 4, 8, 11, 16].map(r => [r, String(r)]), value: bits, onchange(v) { bits = +v; show(); }})), el("h4", {}, "Steps in total, k (n + b)"), rows, says, nums); show();
}

/* ---------- 7.10 Radix against merge, for real ---------- */
{
  const box = lab("lab-race"), rows = el("div", {class: "waits"}), says = el("p", {class: "says", role: "status"}); let e = 5;
  const RUN = {
    Merge(a) { let from = a, to = new Uint32Array(a.length); for (let w = 1; w < a.length; w *= 2) { for (let lo = 0; lo < a.length; lo += 2 * w) { const mid = Math.min(lo + w, a.length), hi = Math.min(lo + 2 * w, a.length); let i = lo, j = mid; for (let k = lo; k < hi; k++) to[k] = j >= hi || i < mid && from[i] <= from[j] ? from[i++] : from[j++]; } [from, to] = [to, from]; } return from; },
    Quick(a) { const go = (lo, hi) => { while (hi - lo > 12) { const p = a[(lo + hi) >> 1]; let i = lo, j = hi; while (i <= j) { while (a[i] < p) i++; while (a[j] > p) j--; if (i <= j) { const t = a[i]; a[i++] = a[j]; a[j--] = t; } } if (j - lo < hi - i) { go(lo, j); lo = i; } else { go(i, hi); hi = j; } } for (let i = lo + 1; i <= hi; i++) { const v = a[i]; let j = i - 1; for (; j >= lo && a[j] > v; j--) a[j + 1] = a[j]; a[j + 1] = v; } }; go(0, a.length - 1); return a; },
    Radix(a) { let from = a, to = new Uint32Array(a.length); for (let s = 0; s < 32; s += 8) { const at = new Uint32Array(257); for (let i = 0; i < from.length; i++) at[(from[i] >>> s & 255) + 1]++; for (let k = 0; k < 256; k++) at[k + 1] += at[k]; for (let i = 0; i < from.length; i++) to[at[from[i] >>> s & 255]++] = from[i]; [from, to] = [to, from]; } return from; },
  };
  function show() {
    const n = Math.round(10 ** e), data = Uint32Array.from({length: n}, () => Math.random() * 2 ** 32), got = Object.keys(RUN).map(k => { let t = Infinity; const reps = n > 3e5 ? 2 : 5; for (let r = 0; r < reps; r++) { const c = data.slice(), t0 = performance.now(); RUN[k](c); t = Math.min(t, performance.now() - t0); } return [k, t]; }), top = Math.max(.01, ...got.map(g => g[1])), best = got.reduce((x, y) => y[1] < x[1] ? y : x);
    rows.replaceChildren(...got.map(([k, t]) => el("div", {}, el("span", {class: "nm"}, k), el("div", {class: "track"}, el("div", {class: k === best[0] ? "good" : null, style: `width:${Math.max(.5, t / top * 100)}%`})), el("b", {}, t < .1 ? "under 0.1 ms" : `${t.toFixed(1)} ms`))));
    says.textContent = `${big(n)} random numbers of 32 bits, sorted on your device just now. ${top < .3 ? "This is too quick to measure well. Take more numbers." : best[0] === "Radix" ? `Radix sort took ${fmt(+(got[0][1] / Math.max(.01, best[1])).toPrecision(2))} times less time than merge sort.` : `${best[0]} sort was the fastest this time.`}`;
  }
  box.append(slider({id: "race-n", label: "Numbers:", min: 3, max: 6, step: .5, value: e, show: v => big(10 ** v), oninput(v) { e = v; show(); }}), el("h4", {}, "Time needed"), rows, says, el("div", {class: "bar"}, button("Run it again", show)), el("p", {class: "small"}, "Here the clock is running for real, so the times differ a little from run to run. Radix sort uses four digits of 8 bits.")); show();
}

/* ---------- 7.11 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, name = a => a.join(", ") || "an empty array", SHOW = "static String show(int[] a) { String s = \"\"; for (int i = 0; i < a.length; i++) s = s + (i > 0 ? \" \" : \"\") + a[i]; return s; }", pass = (a, p) => Array.from({length: 10}, (_, d) => a.filter(v => Math.floor(v / p) % 10 === d)).flat();
  practice(lab("lab-write"), {id: "ch7", prelude: SHOW, tasks: [
    {key: "digit", name: "One digit", ask: "Return the digit of x at the given place. The place is 1 for the ones, 10 for the tens, 100 for the hundreds, and so on.", stub: "static int digit(int x, int place) {\n\n    return 0;\n}", answer: "static int digit(int x, int place) {\n    return x / place % 10;\n}", note: "The division cuts off the digits on the right, and the remainder cuts off those on the left.", tests: [[754, 1, 4], [754, 10, 5], [754, 100, 7], [754, 1000, 0], [9, 1, 9]].map(([x, p, w]) => ({show: `digit(${x}, ${p})`, code: `return "" + digit(${x}, ${p});`, want: String(w)}))},
    {key: "count", name: "Count the keys", ask: "The array contains keys from 0 to keys - 1. Return an array that says how often each key occurs.", stub: "static int[] count(int[] a, int keys) {\n    int[] result = new int[keys];\n\n    return result;\n}", answer: "static int[] count(int[] a, int keys) {\n    int[] result = new int[keys];\n    for (int i = 0; i < a.length; i++) {\n        result[a[i]]++;\n    }\n    return result;\n}", note: "The key is used as an index. That is the whole secret of this chapter.", tests: [[[3, 1, 3, 0, 1, 3], 4], [[2, 2, 2], 3], [[0], 1], [[], 3]].map(([a, k]) => ({show: `${name(a)} with ${k} ${k === 1 ? "key" : "keys"}`, code: `return show(count(${arr(a)}, ${k}));`, want: Array.from({length: k}, (_, i) => a.filter(v => v === i).length).join(" ")}))},
    {key: "sort", name: "Counting sort", ask: "Sort an array of numbers from 0 to 9 without comparing elements with each other.", stub: "static void sort(int[] a) {\n    int[] count = new int[10];\n\n}", answer: "static void sort(int[] a) {\n    int[] count = new int[10];\n    for (int i = 0; i < a.length; i++) {\n        count[a[i]]++;\n    }\n    int j = 0;\n    for (int key = 0; key < 10; key++) {\n        for (int c = 0; c < count[key]; c++) {\n            a[j] = key;\n            j++;\n        }\n    }\n}", note: "Two loops inside each other, and still O(n + b). The inner line runs only n times in total.", tests: [[4, 1, 5, 4, 2, 9, 1], [0, 0, 0], [9, 8, 7, 6], [5], []].map(a => ({show: `sort ${name(a)}`, code: `int[] a = ${arr(a)}; sort(a); return show(a);`, want: [...a].sort(up).join(" ")}))},
    {key: "pass", name: "One radix pass", ask: "Return a new array with the elements sorted by their digit at the given place. Elements with the same digit must stay in their order.", stub: "static int[] pass(int[] a, int place) {\n    int[] out = new int[a.length];\n\n    return out;\n}", answer: "static int[] pass(int[] a, int place) {\n    int[] out = new int[a.length];\n    int j = 0;\n    for (int digit = 0; digit < 10; digit++) {\n        for (int i = 0; i < a.length; i++) {\n            if (a[i] / place % 10 == digit) {\n                out[j] = a[i];\n                j++;\n            }\n        }\n    }\n    return out;\n}", note: "The solution shown here is the shortest one. It goes through the array ten times, so it is O(b n). With counters, as in the stable counting sort, you get O(n + b).", tests: [[[54, 21, 75, 34, 51], 1], [[21, 51, 54, 34, 75], 10], [[279, 209, 42, 916], 100], [[7, 7, 7], 1], [[], 1]].map(([a, p]) => ({show: `${name(a)}, by the ${{1: "ones", 10: "tens", 100: "hundreds"}[p]}`, code: `return show(pass(${arr(a)}, ${p}));`, want: pass(a, p).join(" ")}))},
  ]});
}

Book.start();
})();

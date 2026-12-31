/* Chapter 6: Recursive Sorting. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, stepper, drawArray, count, rand, stats, vars, bars, sortLab, KINDS, shuffled, callStack, practice} = Book;
const SWAP = "static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }";
const LEFT = "var(--s1)", RIGHT = "var(--s2)", span = (a, b) => Array.from({length: Math.max(0, b - a + 1)}, (_, i) => a + i);

/* ---------- chapter opener: split into halves, joined in order ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 330"}), H = [48, 78, 24, 62, 86, 34, 70, 16], bar = (x, y, h, pop) => svg("path", {d: `M${x} ${y}V${y - h + 5}Q${x} ${y - h} ${x + 5} ${y - h}H${x + 27}Q${x + 32} ${y - h} ${x + 32} ${y - h + 5}V${y}Z`, pathLength: 1, style: pop ? "fill:var(--pop)" : ""});
  H.forEach((h, i) => g.append(bar(92 + i * 43, 96, h)));
  const half = (list, x) => [...list].sort((a, b) => a - b).forEach((h, i) => g.append(bar(x + i * 43, 206, h)));
  half(H.slice(0, 4), 36); half(H.slice(4), 316);
  [...H].sort((a, b) => a - b).forEach((h, i) => g.append(bar(92 + i * 43, 316, h, true)));
  $("opener").append(g);
}

/* ---------- 6.1 Merge by hand ---------- */
{
  const box = lab("lab-hands"), says = el("p", {class: "verdict", role: "status"}), host = el("div", {class: "deal"}), nums = el("div", {class: "stats"}); let L, R, out, seen, total;
  const row = (name, list, other, color) => el("div", {}, el("h4", {}, name), el("div", {class: "tokens"}, list.length ? list.map((v, i) => i ? el("b", {style: `box-shadow:inset 0 -3px ${color}`}, String(v)) : button(String(v), () => take(list, other), {"aria-label": `Take ${v} from the ${name.toLowerCase()}`, style: `box-shadow:inset 0 -4px ${color}`})) : el("i", {}, "empty")));
  function take(from, other) {
    if (other.length && from[0] > other[0]) { says.className = "verdict bad"; says.textContent = `${other[0]} is smaller than ${from[0]}, so it has to go first.`; return; }
    if (other.length) seen++;
    const v = from.shift(); out.push(v); says.className = "verdict";
    if (other.length && !from.length) { says.textContent = `${v} is taken, and its pile is empty now. Put the rest of the other pile at the end.`; }
    else says.textContent = other.length ? `Right, ${v} is the smallest of all remaining cards. You only had to look at two of them.` : "No comparison needed.";
    if (!L.length && !R.length) { says.className = "verdict win"; says.textContent = `Merged. ${total} cards took ${count(seen, "comparison")}.`; }
    show(v);
  }
  function show(v) {
    host.replaceChildren(row("Left pile", L, R, LEFT), row("Right pile", R, L, RIGHT), el("div", {}, el("h4", {}, "Merged"), el("div", {class: "tokens", role: "img", "aria-label": "Merged: " + (out.join(", ") || "nothing yet")}, out.length ? out.map((x, i) => el("b", {class: i === out.length - 1 ? "hot" : null}, String(x))) : el("i", {}, "nothing yet"))));
    if (v !== undefined && !(L.length && R.length) && L.length + R.length) host.append(el("div", {class: "bar"}, button("Append the rest", () => { const n = L.length + R.length; out.push(...L.splice(0), ...R.splice(0)); says.className = "verdict win"; says.textContent = `Merged. ${total} cards took ${count(seen, "comparison")}, because the last ${count(n, "card")} could be appended without comparing.`; show(); }, {class: "main"})));
    stats([[out.length, "cards placed"], [seen, "comparisons"]], nums);
  }
  function deal(a, b) { L = a; R = b; out = []; seen = 0; total = a.length + b.length; says.className = "verdict"; says.textContent = "Take the smaller of the two front cards."; show(); }
  box.append(host, says, nums, el("div", {class: "bar"}, button("New cards", () => { const all = shuffled(12), k = rand(5, 7), up = (x, y) => x - y; deal(all.slice(0, k).sort(up), all.slice(k).sort(up)); })));
  deal([5, 12, 23, 30, 42, 65], [3, 8, 35, 47, 77, 81]);
}

/* ---------- 6.2 Merging, line by line ---------- */
{
  const box = lab("lab-merge"), SETS = {mixed: [[5, 12, 23, 30], [3, 8, 35, 47]], apart: [[2, 4, 6, 8], [10, 12, 14, 16]], short: [[7], [1, 3, 5, 9, 11, 13]], equal: [[4, 7, 7], [4, 7, 9]]}; let set = "mixed", S;
  const cells = (name, list, color, at, used) => el("div", {}, el("h4", {}, name), el("div", {class: "cells tight", role: "img", "aria-label": `${name}: ${list.join(", ")}`}, list.map((v, i) => el("div", {class: "cell" + (i === at.i ? " hot" : "") + (used(i) ? " stale" : "")}, el("b", {style: color(i) ? `border-bottom:5px solid ${color(i)}` : null}, v === null ? "\u00a0" : String(v)), el("i", {}, i === at.i ? at.name : "\u00a0")))));
  S = stepper(box, {id: "merge", method: "merge", args: () => SETS[set], speed: 700, controls: choice({id: "merge-set", label: "Arrays to merge", options: [["mixed", "Mixed"], ["apart", "All of left is smaller"], ["short", "One is much shorter"], ["equal", "Equal elements"]], value: set, onchange(v) { set = v; S.restart(); }}), source: `static int[] merge(int[] left, int[] right) {
    int[] all = new int[left.length + right.length];
    int i = 0;    // front of left
    int j = 0;    // front of right
    int k = 0;    // next free place in all
    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
            all[k++] = left[i++];
        } else {
            all[k++] = right[j++];
        }
    }
    while (i < left.length) {
        all[k++] = left[i++];
    }
    while (j < right.length) {
        all[k++] = right[j++];
    }
    return all;
}`, draw(stage, {snap, end, run, at, hits}) {
      const v = vars(end ? run.trace[run.trace.length - 1] : snap), L = v.left, R = v.right, i = v.i || 0, j = v.j || 0, k = v.k || 0, from = [];
      for (let t = 0; t < Math.min(at, run.trace.length); t++) { const l = run.trace[t].line; if (l === 8 || l === 14) from.push(LEFT); if (l === 10 || l === 17) from.push(RIGHT); }
      stage.replaceChildren(el("div", {class: "stackrows"}, cells("left", L, () => LEFT, {name: "i", i: end ? -1 : i}, x => x < i), cells("right", R, () => RIGHT, {name: "j", i: end ? -1 : j}, x => x < j), cells("all", (v.all || []).map((x, t) => t < k ? x : null), t => from[t], {name: "k", i: end ? -1 : k}, () => false)), stats([[hits(7), "comparisons"], [from.length, "elements copied"]]));
    }, say: ({snap}) => { const v = vars(snap), L = v.left, R = v.right, l = snap.line; return l === 2 ? "Make room for all elements." : l < 6 ? "Every index starts at the front." : l === 6 ? v.i < L.length && v.j < R.length ? "Both arrays still have elements." : `The ${v.i < L.length ? "right" : "left"} array is used up.` : l === 7 ? `Compare the two front elements, ${L[v.i]} and ${R[v.j]}.` : l === 8 ? L[v.i] === R[v.j] ? `They are equal, so the one from the left goes first.` : `${L[v.i]} is smaller. Copy it, and move i and k on.` : l === 10 ? `${R[v.j]} is smaller. Copy it, and move j and k on.` : l === 13 ? v.i < L.length ? "Something is left in the left array." : "Nothing is left in the left array." : l === 16 ? v.j < R.length ? "Something is left in the right array." : "Nothing is left in the right array." : l === 14 ? `Copy ${L[v.i]} without comparing.` : l === 17 ? `Copy ${R[v.j]} without comparing.` : "Hand back the merged array."; },
    summary: ({hits, run}) => `Merged ${run.value.length || SETS[set][0].length + SETS[set][1].length} elements with ${count(hits(7), "comparison")}. ${{mixed: "The most it could have been is 7, one less than the number of elements.", apart: "When all of one side is smaller, half of the comparisons are enough.", short: "The short array was used up early, so the rest was copied without comparing.", equal: "Look at the colors: among equal elements, the ones from the left array come first."}[set]}`});
}

/* ---------- 6.3 Split down, merge up ---------- */
{
  const box = lab("lab-tree"), N = 8, pic = el("div", {class: "levels6"}), says = el("p", {class: "says", role: "status"}); let data = [13, 62, 44, 77, 4, 80, 53, 35], order = "program", steps, at = 0;
  const pieces = d => { const w = N >> d; return Array.from({length: N / w}, (_, k) => [k * w, w]); };
  function plan() {
    const list = [], go = (lo, w, d) => { list.push({row: d, lo, w, down: true}); if (w === 1) return; go(lo, w / 2, d + 1); go(lo + w / 2, w / 2, d + 1); list.push({row: 6 - d, lo, w}); };
    go(0, N, 0); steps = order === "program" ? list : [...list].sort((a, b) => a.row - b.row || a.lo - b.lo); at = 1; range.max = steps.length; show();
  }
  function show() {
    const on = steps.slice(0, at), now = steps[at - 1], rows = [];
    for (let r = 0; r < 7; r++) { const d = r < 4 ? r : 6 - r; rows.push(el("div", {class: "level6"}, pieces(d).map(([lo, w]) => { const s = on.find(t => t.row === r && t.lo === lo), v = data.slice(lo, lo + w); if (r > 3) v.sort((a, b) => a - b); return el("div", {class: "piece6" + (s ? s === now ? " now" : "" : " off") + (r > 2 ? " good" : ""), style: `flex:${w}`}, v.map(x => el("b", {}, s ? String(x) : "")));  }))); }
    pic.replaceChildren(...rows); pic.setAttribute("aria-label", "Pieces: " + on.map(t => (t.down ? data.slice(t.lo, t.lo + t.w) : data.slice(t.lo, t.lo + t.w).sort((a, b) => a - b)).join(" ")).join(" | "));
    const v = data.slice(now.lo, now.lo + now.w), h = now.w / 2, up = (x, y) => x - y;
    says.textContent = at === steps.length ? `${v.slice(0, h).sort(up).join(", ")} and ${v.slice(h).sort(up).join(", ")} are merged, and the array is sorted. That took ${count(N - 1, "merge")}.` : now.down ? now.w === 1 ? `${v[0]} is alone, so it is already sorted. This is the base case.` : now.w === N ? "The whole array. It has more than one element, so cut it in half." : `${v.join(", ")}: still more than one element, so cut it in half again.` : `Merge ${v.slice(0, h).sort(up).join(", ")} with ${v.slice(h).sort(up).join(", ")}.`;
    range.value = at; back.disabled = at === 1; next.disabled = at === steps.length;
  }
  const move = k => { at = Math.max(1, Math.min(steps.length, k)); show(); }, range = el("input", {type: "range", id: "tree-pos", min: "1", "aria-label": "Step", oninput() { move(+range.value); }}), back = button("Back", () => move(at - 1)), next = button("Next step", () => move(at + 1), {class: "main"}); pic.setAttribute("role", "img");
  box.append(choice({id: "tree-order", label: "Show the steps", options: [["program", "In the order of the program"], ["level", "Level by level"]], value: order, onchange(v) { order = v; plan(); }}), el("div", {class: "canvas"}, pic), says, el("div", {class: "bar"}, back, next, range, button("New numbers", () => { data = shuffled(N); plan(); }))); plan();
}

/* ---------- 6.4 Merge sort as a program ---------- */
sortLab(lab("lab-mergesort"), {id: "mergesort", first: [13, 62, 44, 77, 4, 80, 53, 35], size: 8, extra: d => [d.map(() => 0), 0, d.length - 1], speed: 300, source: `static void sort(int[] a, int[] help, int low, int high) {
    if (low >= high) return;
    int mid = low + (high - low) / 2;
    sort(a, help, low, mid);
    sort(a, help, mid + 1, high);
    merge(a, help, low, mid, high);
}

static void merge(int[] a, int[] help, int low, int mid, int high) {
    for (int k = low; k <= high; k++) {
        help[k] = a[k];
    }
    int i = low;
    int j = mid + 1;
    for (int k = low; k <= high; k++) {
        if (j > high || (i <= mid && help[i] <= help[j])) {
            a[k] = help[i++];
        } else {
            a[k] = help[j++];
        }
    }
}`, pointers: (v, s) => s.line > 14 ? {k: v.k} : {low: v.low, mid: v.mid, high: v.high}, hot: (v, s) => [11, 17, 19].includes(s.line) ? [v.k] : [], tint: v => i => i < v.low || i > v.high ? null : v.mid === undefined ? "var(--accent)" : i <= v.mid ? LEFT : RIGHT,
  tally: [[16, "decisions"], [[11, 17, 19], "copies"]], after: (v, {snap, end}) => end ? [] : [el("h4", {class: "gap"}, "help"), bars(v.help.map(x => x || null), {height: 46, max: Math.max(...v.a, ...v.help), pointers: snap.line > 14 ? {i: v.i <= v.mid ? v.i : -1, j: v.j <= v.high ? v.j : -1} : {}, tint: i => snap.frames[snap.frames.length - 1].name !== "merge" || i < v.low || i > v.high ? "var(--line)" : i <= v.mid ? LEFT : RIGHT, label: "Helper array"}), el("h4", {class: "gap"}, "Calls in progress"), callStack(snap, {skip: ["a", "help", "mid", "i", "j", "k"]})],
  say: ({snap}) => { const v = vars(snap), a = v.a, h = v.help, part = (x, lo, hi) => x.slice(lo, hi + 1).join(", "); return {2: v.low === v.high ? `Only ${a[v.low]}. One element is always in order, so return.` : `Sort ${part(a, v.low, v.high)}. That is more than one element.`, 3: "Find the middle.", 4: `Sort the left half first: ${part(a, v.low, v.mid)}.`, 5: `The left half is in order. Sort the right half: ${part(a, v.mid + 1, v.high)}.`, 6: `Both halves are in order: ${part(a, v.low, v.mid)} and ${part(a, v.mid + 1, v.high)}. Merge them.`, 10: "Copy this piece into the helper array.", 11: `Copy ${a[v.k]}.`, 13: "i starts at the front of the left half.", 14: "j starts at the front of the right half.", 15: v.k === undefined || v.k < v.high ? "Fill the next place." : "This piece is finished.", 16: v.j > v.high ? "The right half is used up, so take from the left." : v.i > v.mid ? "The left half is used up, so take from the right." : `Compare ${h[v.i]} with ${h[v.j]}.`, 17: `Take ${h[v.i]} from the left half.`, 19: `Take ${h[v.j]} from the right half.`}[snap.line]; },
  summary: ({hits}) => `Sorted with ${count(hits(16), "decision")} and ${count(hits(11) + hits(17) + hits(19), "copy", "copies")}. Try other starting orders: the number of copies never changes.`});

/* ---------- 6.5 Count the work, level by level ---------- */
{
  const box = lab("lab-levels"), rows = el("div", {class: "waits work6"}), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}); let p = 4;
  function show() {
    const n = 2 ** p, seg = d => Math.min(64, 2 ** d);
    rows.replaceChildren(...span(1, p).map(k => p - k).map(d => el("div", {}, el("span", {class: "nm"}, `${fmt(n / 2 ** d)}`), el("div", {class: "cut6", style: `--n:${seg(d)}`, role: "img", "aria-label": `${fmt(2 ** d)} pieces`}), el("b", {}, count(2 ** d, "merge")))).reverse().reverse());
    const all = n * p, slow = n * (n - 1) / 4;
    stats([[p, p === 1 ? "level" : "levels"], [fmt(n), "steps on each"], [fmt(all), "steps for merge sort"], [fmt(Math.round(slow)), "for insertion sort, on average"]], nums);
    says.textContent = slow > all ? `For ${fmt(n)} elements, merge sort takes about ${fmt(+(slow / all).toPrecision(2))} times fewer steps than insertion sort.` : `For ${fmt(n)} elements, there is no advantage yet. Insertion sort is even faster here, because it is so simple.`;
  }
  box.append(slider({id: "levels-n", label: "Elements:", min: 1, max: 20, value: p, show: v => fmt(2 ** v), oninput(v) { p = v; show(); }}), el("h4", {}, "Size of the pieces after each merge, and the work on that level"), rows, says, nums); show();
}

/* ---------- 6.6 Partition by hand ---------- */
{
  const box = lab("lab-hoare"), pic = el("div"), says = el("p", {class: "verdict", role: "status"}); let a = [42, 23, 9, 77, 65, 35, 8, 47, 52, 12], big, small, over;
  const say = (t, c = "") => { says.className = "verdict " + c; says.textContent = t; }, P = () => a[0], canBig = () => big < a.length && a[big] <= P(), canSmall = () => a[small] > P();
  function show(p) {
    pic.replaceChildren(bars(a, {pointers: over ? {} : {pivot: 0, big: big < a.length ? big : -1, small}, hot: over ? [p] : [0], tint: i => over ? i < p ? LEFT : RIGHT : i < big && i > 0 ? LEFT : i > small ? RIGHT : null}));
    for (const b of bs) b.disabled = over;
  }
  const act = {
    big() { if (canBig()) { big++; say(big < a.length ? `${a[big - 1]} isn't larger than ${P()}, so it may stay on the left. Now big is at ${a[big]}.` : "big has walked off the end. There is no larger element at all."); } else say(big < a.length ? `Stop! ${a[big]} is larger than the pivot, so it doesn't belong on the left. big has to wait here for a swap.` : "big is past the end already.", "bad"); },
    small() { if (canSmall()) { small--; say(`${a[small + 1]} is larger than ${P()}, so it may stay on the right. Now small is at ${a[small]}.`); } else say(`Stop! ${a[small]} isn't larger than the pivot, so it doesn't belong on the right. small has to wait here.`, "bad"); },
    swap() { if (canBig() || canSmall()) say(`Not yet. ${canBig() ? "big" : "small"} is still at an element that is on the correct side.`, "bad"); else if (big > small) say("The indexes have passed each other, so everything is on the correct side. What about the pivot?", "bad"); else { [a[big], a[small]] = [a[small], a[big]]; say(`${a[small]} and ${a[big]} have changed sides. Both indexes can move on now.`); } },
    pivot() { if (big < small || canBig() || canSmall()) return say(canBig() || canSmall() ? "Not yet. Keep walking until both indexes have stopped." : "Not yet. There are still two elements on the wrong sides.", "bad"); [a[0], a[small]] = [a[small], a[0]]; over = true; const v = a[small]; say(`Done. ${v} is at index ${small}, and that is its final place in the sorted array. ${small ? count(small, "element") + " on its left, " : "Nothing on its left, "}${a.length - 1 - small || "nothing"} on its right.`, "win"); },
  };
  const press = k => () => { act[k](); show(small); }, bs = [button("Move big right", press("big")), button("Move small left", press("small")), button("Swap big and small", press("swap")), button("Swap the pivot with small", press("pivot"))];
  const start = d => { a = d; big = 1; small = a.length - 1; over = false; say(`The pivot is ${P()}. Move big to the right until it stands at something larger.`); show(); };
  box.append(pic, says, el("div", {class: "bar"}, bs), el("div", {class: "bar"}, button("New numbers", () => start(shuffled(10))))); start(a);
}

/* ---------- 6.7 and 6.8 partition and quick sort ---------- */
const PART = `static int partition(int[] a, int low, int high) {
    int pivot = a[low];
    int big = low + 1;
    int small = high;
    while (big <= small) {
        while (big <= high && a[big] <= pivot) {
            big++;
        }
        while (a[small] > pivot) {
            small--;
        }
        if (big < small) {
            swap(a, big, small);
        }
    }
    swap(a, low, small);
    return small;
}`;
const partSay = (l, v) => { const a = v.a; return {2: `The first element, ${a[v.low]}, is the pivot.`, 3: "big starts right after it.", 4: "small starts at the right end.", 5: v.big <= v.small ? "The indexes haven't passed each other yet." : "The indexes have passed each other.", 6: v.big > v.high ? "big has run past the end of this part, so stop." : a[v.big] <= v.pivot ? `${a[v.big]} isn't larger than ${v.pivot}. It can stay.` : `${a[v.big]} is larger than ${v.pivot}. big stops here.`, 7: "Move big to the right.", 9: a[v.small] > v.pivot ? `${a[v.small]} is larger than ${v.pivot}. It can stay.` : `${a[v.small]} isn't larger than ${v.pivot}. small stops here.`, 10: "Move small to the left.", 12: v.big < v.small ? "Two elements are on the wrong sides." : "They have passed each other, so there is nothing to swap.", 13: `Swap ${a[v.big]} and ${a[v.small]}.`, 16: v.low === v.small ? "The pivot is already in its place." : `Put the pivot between the two parts: swap ${v.pivot} with ${a[v.small]}.`, 17: `The pivot is in its final place, index ${v.small}.`}[l]; };
sortLab(lab("lab-partition"), {id: "partition", method: "partition", first: [42, 23, 9, 77, 65, 35, 8, 47, 52, 12], size: 10, prelude: SWAP, extra: d => [0, d.length - 1], source: PART, kinds: ["random", "sorted", "reversed"],
  pointers: (v, s) => s.line === 17 ? {small: v.small} : {low: v.low, big: v.big, small: v.small}, hot: (v, s) => ({2: [v.low], 6: [v.big], 7: [v.big], 9: [v.small], 10: [v.small], 13: [v.big, v.small], 16: [v.low, v.small], 17: [v.small]})[s.line] || [], tint: (v, s) => i => s.line > 16 ? i < v.small ? LEFT : RIGHT : i > v.low && i < v.big ? LEFT : v.small !== undefined && i > v.small ? RIGHT : null,
  held: ["pivot"], tally: [[[6, 9], "checks against the pivot"], [13, "swaps"]], finish: run => i => i < run.value ? LEFT : i > run.value ? RIGHT : null, finishDone: run => [run.value], say: ({snap}) => partSay(snap.line, vars(snap)),
  summary: ({run}) => { const p = run.value, n = vars(run.final, run.final.frames.length - 1).a.length; return `The method returns ${p}. ${p ? count(p, "element") : "Nothing"} on the left, ${n - 1 - p ? count(n - 1 - p, "element") : "nothing"} on the right.${p === 0 || p === n - 1 ? " One side is empty, and that is a very uneven split." : ""}`; }});
const QUICK = `static void sort(int[] a, int low, int high) {
    if (low >= high) return;
    int p = partition(a, low, high);
    sort(a, low, p - 1);
    sort(a, p + 1, high);
}

` + PART;
const settled = info => { const got = new Set(); for (let t = 0; t <= Math.min(info.at, info.run.trace.length - 1); t++) for (const f of info.run.trace[t].frames) { if (f.name !== "sort") continue; const v = Object.fromEntries(f.vars.map(x => [x.name, x.value])); if (typeof v.p === "number") got.add(v.p); if (v.low === v.high) got.add(v.low); } return got; };
sortLab(lab("lab-quicksort"), {id: "quicksort", first: [42, 23, 9, 77, 65, 35, 8, 47, 52, 12], size: 10, prelude: SWAP, extra: d => [0, d.length - 1], speed: 250, source: QUICK,
  pointers: (v, s) => s.line < 8 ? {low: v.low, high: v.high, p: v.p} : {low: v.low, big: v.big, small: v.small}, hot: (v, s) => ({9: [v.low], 13: [v.big], 14: [v.big], 16: [v.small], 17: [v.small], 20: [v.big, v.small], 23: [v.low, v.small]})[s.line] || [], done: (v, s, info) => [...settled(info)], tint: v => i => i < v.low || i > v.high ? null : "var(--accent)",
  tally: [[[13, 16], "checks against a pivot"], [20, "swaps"]], after: (v, {snap, end}) => end ? [] : [el("h4", {class: "gap"}, "Calls in progress"), callStack(snap, {skip: ["a", "pivot", "big", "small"]})],
  say: ({snap}) => { const v = vars(snap), a = v.a, l = snap.line, part = (lo, hi) => lo > hi ? "nothing" : a.slice(lo, hi + 1).join(", "); return l > 7 ? partSay(l - 7, v) : {2: v.low > v.high ? "An empty part. Return." : v.low === v.high ? `Only ${a[v.low]}. It is in place, so return.` : `Sort ${part(v.low, v.high)}.`, 3: "Partition this part.", 4: `${a[v.p]} is in its final place. Now sort what is left of it: ${part(v.low, v.p - 1)}.`, 5: `Now sort what is right of ${a[v.p]}: ${part(v.p + 1, v.high)}.`}[l]; },
  summary: ({hits, run}) => { const n = vars(run.final, run.final.frames.length - 1).a.length; return `Sorted with ${count(hits(13) + hits(16), "check")} against a pivot, in ${count(hits(3), "partition")}. ${hits(13) + hits(16) > n * 5 ? "That is a lot for this method. Look at the array: how even were the splits?" : 'Now try the starting order "Sorted" and look at the number of checks.'}`; }});

/* ---------- algorithms on plain arrays, counting comparisons ---------- */
const choose = {first: (a, lo) => lo, random: (a, lo, hi) => rand(lo, hi), median(a, lo, hi) { const m = (lo + hi) >> 1; return [lo, m, hi].sort((x, y) => a[x] - a[y])[1]; }};
/* quick sort without recursion on the larger side; calls seen(lo, hi, p, depth) for every part, returns comparisons */
function quick(a, how, seen) {
  let c = 0; const todo = [[0, a.length - 1, 0]];
  while (todo.length) {
    const [lo, hi, d] = todo.pop(); if (lo >= hi) { if (lo === hi && seen) seen(lo, hi, lo, d); continue; }
    const q = choose[how](a, lo, hi); if (how === "median" && hi - lo > 1) c += 3; [a[lo], a[q]] = [a[q], a[lo]]; const v = a[lo]; let b = lo + 1, s = hi;
    while (b <= s) { while (b <= s && (c++, a[b] <= v)) b++; while (b < s && (c++, a[s] > v)) s--; if (b < s) { [a[b], a[s]] = [a[s], a[b]]; b++; } s--; } s = b - 1; // compares every element with the pivot once
    [a[lo], a[s]] = [a[s], a[lo]]; if (seen) seen(lo, hi, s, d); todo.push([s + 1, hi, d + 1], [lo, s - 1, d + 1]);
  }
  return c;
}

/* ---------- 6.9 Good pivots and bad pivots ---------- */
{
  const box = lab("lab-pivots"), pic = el("div", {class: "canvas"}), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"}), N = 32; let how = "first", kind = "random", data = shuffled(N);
  const make = () => { data = kind === "equal" ? Array(N).fill(7) : KINDS[kind](N); show(); };
  function show() {
    const parts = [], c = quick([...data], how, (lo, hi, p, d) => parts.push([lo, hi, p, d])), deep = Math.max(...parts.map(p => p[3])) + 1, U = 20, R = 11, g = svg("svg", {viewBox: `0 0 ${N * U} ${deep * R + 2}`, role: "img", "aria-label": `${deep} levels`});
    for (const [lo, hi, p, d] of parts) g.append(svg("rect", {x: lo * U + 1, y: d * R + 1, width: (hi - lo + 1) * U - 2, height: R - 3, rx: 2.5, class: "part6"}), svg("rect", {x: p * U + 1, y: d * R + 1, width: U - 2, height: R - 3, rx: 2.5, class: "pivot6"}));
    pic.replaceChildren(g); stats([[deep, "levels"], [c, "comparisons"]], nums); const bad = deep > 20;
    says.className = "verdict" + (bad ? " bad" : ""); says.textContent = kind === "equal" ? "All elements are equal, so nothing is larger than the pivot. Each level removes only one element, whichever pivot you choose." : bad ? `One side is always empty, so each level removes just one element. That makes ${deep} levels instead of the 6 that perfect splits would need.` : how === "median" && kind !== "random" ? "The middle element of an ordered array is the perfect pivot. Every split is even." : `The splits aren't perfect, but the parts still shrink quickly. Perfect splits would need 6 levels, and this took ${deep}.`;
  }
  box.append(el("div", {class: "pair"}, choice({id: "pivots-how", label: "Pivot", options: [["first", "First element"], ["random", "Random"], ["median", "Median of three"]], value: how, onchange(v) { how = v; show(); }}), choice({id: "pivots-kind", label: "The array is", options: [["random", "Random"], ["sorted", "Sorted"], ["reversed", "Reversed"], ["equal", "All equal"]], value: kind, onchange(v) { kind = v; make(); }})), pic, el("p", {class: "small key5"}, el("i", {style: "background:var(--accent)"}), "pivot ", el("i", {style: "background:var(--bar)"}), "rest of the part"), says, nums, el("div", {class: "bar"}, button("Run it again", make))); show();
}

/* ---------- 6.10 Fast and slow ---------- */
{
  const ALGO = {
    Insertion(a) { let c = 0; for (let i = 1; i < a.length; i++) { const v = a[i]; let j = i - 1; for (; j >= 0 && (c++, v < a[j]); j--) a[j + 1] = a[j]; a[j + 1] = v; } return c; },
    Shell(a) { let c = 0; for (let g = a.length >> 1; g > 0; g >>= 1) for (let i = g; i < a.length; i++) { const v = a[i]; let j = i; for (; j >= g && (c++, v < a[j - g]); j -= g) a[j] = a[j - g]; a[j] = v; } return c; },
    Merge(a) { let c = 0; const go = x => { if (x.length < 2) return x; const m = x.length >> 1, l = go(x.slice(0, m)), r = go(x.slice(m)), o = []; let i = 0, j = 0; while (i < l.length && j < r.length) { c++; o.push(l[i] <= r[j] ? l[i++] : r[j++]); } while (i < l.length) o.push(l[i++]); while (j < r.length) o.push(r[j++]); return o; }; go(a); return c; },
    Quick: a => quick(a, "median"),
  };
  const box = lab("lab-race"), rows = el("div", {class: "waits"}), says = el("p", {class: "says", role: "status"}); let n = 1000, kind = "random";
  function show() {
    const data = KINDS[kind](n), got = Object.keys(ALGO).map(k => [k, ALGO[k]([...data])]), top = Math.max(...got.map(g => g[1])), best = got.reduce((x, y) => y[1] < x[1] ? y : x);
    rows.replaceChildren(...got.map(([k, c]) => el("div", {}, el("span", {class: "nm"}, k), el("div", {class: "track"}, el("div", {class: k === best[0] ? "good" : null, style: `width:${Math.max(.5, c / top * 100)}%`})), el("b", {}, fmt(c)))));
    const ratio = got[0][1] / got[2][1]; says.textContent = {random: n < 30 ? "For very small arrays the differences hardly matter. That is why libraries switch to insertion sort there." : `Insertion sort needs ${fmt(+ratio.toPrecision(2))} times as many comparisons as merge sort. Double the size, and that number almost doubles as well.`, nearly: "On nearly sorted data, insertion sort is still the winner.", sorted: "Already sorted: insertion sort needs only one comparison per element. Merge sort and quick sort can't tell, and do nearly all of their usual work.", reversed: "Reversed data is the worst case for insertion sort. The others don't mind."}[kind];
  }
  box.append(el("div", {class: "pair"}, choice({id: "race-k", label: "The array is", options: [["random", "Random"], ["nearly", "Nearly sorted"], ["sorted", "Sorted"], ["reversed", "Reversed"]], value: kind, onchange(v) { kind = v; show(); }}), slider({id: "race-n", label: "Elements:", min: 10, max: 3000, step: 10, value: n, show: fmt, oninput(v) { n = v; show(); }})), el("h4", {}, "Comparisons"), rows, says); show();
}

/* ---------- 6.11 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, up = (x, y) => x - y, name = a => a.join(", ") || "an empty array";
  const SHOW = SWAP + "\nstatic String show(int[] a) { String s = \"\"; for (int i = 0; i < a.length; i++) s = s + (i > 0 ? \" \" : \"\") + a[i]; return s; }";
  const PARTED = SHOW + `\nstatic String verdict(int[] a, int[] was, int p, int pivot) { if (p < 0 || p >= a.length) return "an index outside the array"; if (a[p] != pivot) return "index " + p + ", but the pivot isn't there"; for (int i = 0; i < p; i++) if (a[i] > pivot) return a[i] + " on the left of " + pivot; for (int i = p; i < a.length; i++) if (a[i] < pivot) return a[i] + " on the right of " + pivot; int s = 0; for (int i = 0; i < a.length; i++) s = s + a[i] * a[i] - was[i] * was[i]; return s == 0 ? "a correct split" : "different numbers than before"; }`;
  practice(lab("lab-write"), {id: "ch6", prelude: SHOW, tasks: [
    {key: "merge", name: "Merge", ask: "Both arrays are sorted. Return a new sorted array with all their elements.", stub: "static int[] merge(int[] left, int[] right) {\n    int[] all = new int[left.length + right.length];\n\n    return all;\n}", answer: "static int[] merge(int[] left, int[] right) {\n    int[] all = new int[left.length + right.length];\n    int i = 0;\n    int j = 0;\n    for (int k = 0; k < all.length; k++) {\n        if (j == right.length || (i < left.length && left[i] <= right[j])) {\n            all[k] = left[i++];\n        } else {\n            all[k] = right[j++];\n        }\n    }\n    return all;\n}", note: "Did you think of the case that one array is empty from the start?", tests: [[[2, 5, 9], [1, 3, 4]], [[1, 2], [8, 9]], [[8, 9], [1, 2]], [[], [4, 6]], [[4, 6], []], [[3, 3], [3]]].map(([a, b]) => ({show: `merge ${name(a)} with ${name(b)}`, code: `return show(merge(${arr(a)}, ${arr(b)}));`, want: [...a, ...b].sort(up).join(" ")}))},
    {key: "sort", name: "Merge sort", ask: "Return a sorted copy of the array, using recursion. Two methods are ready to use: part(a, from, to) returns a copy of a[from] to a[to - 1], and merge(left, right) merges two sorted arrays.", prelude: SHOW + "\nstatic int[] part(int[] a, int from, int to) { int[] b = new int[to - from]; for (int i = from; i < to; i++) b[i - from] = a[i]; return b; }\nstatic int[] merge(int[] l, int[] r) { int[] all = new int[l.length + r.length]; int i = 0; int j = 0; for (int k = 0; k < all.length; k++) { if (j == r.length || (i < l.length && l[i] <= r[j])) all[k] = l[i++]; else all[k] = r[j++]; } return all; }", stub: "static int[] sort(int[] a) {\n\n    return a;\n}", answer: "static int[] sort(int[] a) {\n    if (a.length < 2) return a;\n    int mid = a.length / 2;\n    int[] left = sort(part(a, 0, mid));\n    int[] right = sort(part(a, mid, a.length));\n    return merge(left, right);\n}", note: "Five lines! This version copies more than the one in the chapter, but it is still O(n log n).", tests: [[13, 62, 44, 77, 4, 80, 53], [2, 1], [5, 5, 1, 5], [9], []].map(a => ({show: `sort ${name(a)}`, code: `return show(sort(${arr(a)}));`, want: [...a].sort(up).join(" ")}))},
    {key: "partition", name: "Partition", ask: "Partition the whole array around its first element, and return the index where the pivot ends up. swap(a, i, j) is ready to use. Any correct way of doing it counts.", prelude: PARTED, stub: "static int partition(int[] a) {\n    int pivot = a[0];\n\n    return 0;\n}", answer: "static int partition(int[] a) {\n    int pivot = a[0];\n    int last = 0;    // the end of the smaller elements\n    for (int i = 1; i < a.length; i++) {\n        if (a[i] < pivot) {\n            last++;\n            swap(a, last, i);\n        }\n    }\n    swap(a, 0, last);\n    return last;\n}", note: "The solution shown here is a different method, by Nico Lomuto. Both indexes start on the left. It is shorter, but it usually swaps more often.", tests: [[42, 8, 65, 23, 77, 12, 35], [1, 2, 3], [9, 4, 6], [5], [6, 6, 2, 9, 6]].map(a => ({show: `partition ${name(a)}`, code: `int[] a = ${arr(a)}; int p = partition(a); return verdict(a, ${arr(a)}, p, ${a[0]});`, want: "a correct split"}))},
    {key: "select", name: "k-th smallest", ask: "Return the element that would be at index k if the array were sorted, without sorting all of it. partition(a, low, high) is ready to use.", prelude: SHOW + "\n" + PART, stub: "static int select(int[] a, int k) {\n    int low = 0;\n    int high = a.length - 1;\n\n    return -1;\n}", answer: "static int select(int[] a, int k) {\n    int low = 0;\n    int high = a.length - 1;\n    while (true) {\n        int p = partition(a, low, high);\n        if (p == k) return a[p];\n        if (p < k) low = p + 1;\n        else high = p - 1;\n    }\n}", note: "This is quickselect. It looks like binary search, and on average it is O(n), because the parts shrink so fast.", tests: [[[7, 2, 9, 4, 5], 0], [[7, 2, 9, 4, 5], 2], [[7, 2, 9, 4, 5], 4], [[3], 0], [[8, 8, 1, 8], 1]].map(([a, k]) => ({show: `index ${k} of ${a.join(", ")}`, code: `return "" + select(${arr(a)}, ${k});`, want: String([...a].sort(up)[k])}))},
  ]});
}

Book.start();
})();

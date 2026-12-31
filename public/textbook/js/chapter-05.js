/* Chapter 5: Binary Search & Basic Sorting. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, drawVars, count, rand, stats, table, vars, bars, sortLab, KINDS, shuffled, programs, practice} = Book;

/* ---------- chapter opener: sorted bars, and the looks of a binary search ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), H = [34, 56, 82, 104, 128, 156, 180, 206, 232], look = {4: 1, 6: 2, 7: 3};
  H.forEach((h, i) => { const x = 26 + i * 53, y = 262 - h; g.append(svg("path", {d: `M${x} 262V${y + 6}Q${x} ${y} ${x + 6} ${y}H${x + 34}Q${x + 40} ${y} ${x + 40} ${y + 6}V262Z`, pathLength: 1, style: look[i] ? "fill:var(--pop)" : ""})); if (look[i]) g.append(svg("text", {x: x + 20, y: 288, "text-anchor": "middle", class: "num"}, String(look[i]))); });
  $("opener").append(g);
}

/* ---------- 5.1 Find the number ---------- */
{
  const box = lab("lab-guess"), grid = el("div", {class: "hundred"}), says = el("p", {class: "verdict", role: "status"}), nums = el("div", {class: "stats"}); let secret, lo, hi, tries, last;
  const cells = Array.from({length: 100}, (_, i) => button(String(i + 1), () => guess(i + 1))); grid.append(...cells);
  const middle = button("Guess the middle", () => guess(Math.floor((lo + hi) / 2)), {class: "main"});
  function guess(v) { tries.push(v); const was = hi - lo + 1; if (v === secret) { lo = hi = v; last = "win"; } else if (v < secret) { lo = Math.max(lo, v + 1); last = "low"; } else { hi = Math.min(hi, v - 1); last = "high"; } show(v, was - (hi - lo + 1)); }
  function show(v, cut) {
    cells.forEach((c, i) => { const n = i + 1; c.className = tries.includes(n) ? n === secret ? "hit5" : "tried" : ""; c.disabled = last === "win" || n < lo || n > hi; });
    middle.disabled = last === "win"; says.className = "verdict" + (last === "win" ? " win" : "");
    says.textContent = !tries.length ? "Click a number to guess it." : last === "win" ? `${v} it is, after ${count(tries.length, "guess", "guesses")}. ${tries.length > 7 ? "Always taking the middle needs 7 at most." : tries.length < 4 ? "Lucky! You can't count on that every time." : "Taking the middle every time never needs more than 7."}` : `${v} is too ${last}. That ruled out ${count(cut, "number")}.`;
    stats([[tries.length, "guesses"], [last === "win" ? 1 : hi - lo + 1, "numbers still possible"]], nums);
  }
  const reset = () => { secret = rand(1, 100); lo = 1; hi = 100; tries = []; last = ""; show(); };
  box.append(grid, el("div", {class: "bar"}, middle, button("New number", reset)), says, nums); reset();
}

/* ---------- 5.2 Search a sorted array ---------- */
{
  const A = [3, 5, 8, 12, 23, 30, 35, 42, 47, 52, 65, 77, 81], box = lab("lab-binary"); let target = 30, S;
  const input = el("input", {type: "text", id: "binary-t", inputmode: "numeric", value: "30", autocomplete: "off", oninput() { const v = input.value.trim(); if (/^-?\d{1,4}$/.test(v)) { target = +v; S.reload(); } }}), set = v => { target = v; input.value = String(v); S.reload(); };
  box.append(el("div", {class: "pair"}, el("div", {class: "field short"}, el("label", {for: "binary-t"}, "Target"), input), el("div", {}, el("h4", {}, "Or try one of these"), el("div", {class: "cards"}, [30, 65, 3, 35, 10, 99].map(v => button(String(v), () => set(v)))))));
  S = programs(box, {id: "binary-p", label: "Version", options: [["loop", "With a loop"], ["rec", "Recursive"]]}, k => ({id: "binary", method: "search", args: () => k === "loop" ? [A, target] : [A, target, 0, A.length - 1], speed: 900, stacked: false, source: k === "loop" ? `static int search(int[] a, int target) {
    int low = 0;
    int high = a.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) {
            return mid;
        } else if (a[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;    // not found
}` : `static int search(int[] a, int target,
                  int low, int high) {
    if (low > high) return -1;    // not found
    int mid = low + (high - low) / 2;
    if (a[mid] == target) {
        return mid;
    } else if (a[mid] < target) {
        return search(a, target, mid + 1, high);
    } else {
        return search(a, target, low, mid - 1);
    }
}`, draw(stage, {snap, end, run, hits}) {
      const v = vars(end ? run.trace[run.trace.length - 1] : snap), low = v.low === undefined ? 0 : v.low, high = v.high === undefined ? 12 : v.high, at = {low: v.low, high: v.high, mid: v.mid};
      stage.replaceChildren(el("div", {class: "cells", role: "img", "aria-label": `Candidates: ${A.slice(low, high + 1).join(", ") || "none"}`}, A.map((x, i) => el("div", {class: "cell" + (end && run.value === i ? " found" : i < low || i > high ? " stale" : "") + (!end && i === v.mid ? " hot" : "")}, el("b", {}, String(x)), el("small", {}, String(i)), el("i", {}, Object.keys(at).filter(n => at[n] === i).join(" ") || "\u00a0")))),
        stats([[Math.max(0, high - low + 1), "candidates left"], [hits(k === "loop" ? 6 : 5), "looks so far"]]), snap.frames.length > 1 ? el("p", {class: "small"}, `${snap.frames.length} calls on the stack`) : "");
    }, say: ({snap}) => { const v = vars(snap), l = snap.line, m = A[v.mid]; return l === (k === "loop" ? 4 : 3) ? v.low <= v.high ? `The target could be anywhere from index ${v.low} to ${v.high}.` : "low has passed high, so there are no candidates left." : l === (k === "loop" ? 6 : 5) ? `The middle is index ${v.mid}. Is ${m} the target, ${target}?` : [k === "loop" ? 9 : 8].includes(l) ? `${m} is too small, so everything up to index ${v.mid} can be ruled out.` : [k === "loop" ? 11 : 10].includes(l) ? `${m} is too large, so everything from index ${v.mid} on can be ruled out.` : `Line ${l} is next.`; },
    summary: ({run, hits}) => { const n = hits(k === "loop" ? 6 : 5); return run.value < 0 ? `${target} isn't in the array. It took ${count(n, "look")} to be sure, instead of ${A.length}.` : `Found ${target} at index ${run.value} after ${count(n, "look")}. Going from front to back would have taken ${run.value + 1}.`; }}));
}

/* ---------- 5.3 Looks needed, and is sorting worth it ---------- */
const big = n => n >= 1e9 ? `${fmt(+(n / 1e9).toPrecision(3))} billion` : n >= 1e6 ? `${fmt(+(n / 1e6).toPrecision(3))} million` : fmt(Math.round(n));
const looks = n => Math.floor(Math.log2(n) + 1e-9) + 1;
{
  const box = lab("lab-looks"), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}); let x = 6;
  const time = ms => ms < 1000 ? `${fmt(ms)} ms` : ms < 6e4 ? `${fmt(ms / 1000)} seconds` : ms < 36e5 ? `${fmt(ms / 6e4)} minutes` : ms < 864e5 ? `${fmt(ms / 36e5)} hours` : `${fmt(ms / 864e5)} days`, N = () => Math.round(10 ** x);
  const host = el("div"), show = () => { const n = N(); stats([[big(n), "looks, one after the other"], [looks(n), "looks with binary search"]], nums); says.textContent = `If every look takes a millisecond, that is ${time(n)} against ${time(looks(n))}.`; host.replaceChildren(table(["Elements", "Sequential", "Binary"], [10, 1e3, 1e6, 1e9].map(k => [big(k), big(k), looks(k)]))); };
  box.append(slider({id: "looks-n", label: "Elements in the array:", min: 1, max: 9, step: .1, value: x, show: v => big(Math.round(10 ** v)), oninput(v) { x = v; show(); }}), nums, says, host); show();
}
{
  const box = lab("lab-worth"), rows = el("div", {class: "waits"}), says = el("p", {class: "verdict", role: "status"}); let a = 4, b = 1;
  function show() {
    const n = Math.round(10 ** a), q = Math.round(10 ** b), lg = Math.log2(n), plain = q * n / 2, sort = n * lg, find = q * lg, top = Math.max(plain, sort + find), even = Math.ceil(sort / (n / 2 - lg));
    const row = (name, parts, total) => el("div", {}, el("span", {class: "nm"}, name), el("div", {class: "track two5"}, parts.map(([v, c]) => el("div", {style: `width:${Math.max(.4, v / top * 100)}%;background:${c}`}))), el("b", {}, big(total) + " steps"));
    rows.replaceChildren(row("As it is", [[plain, "var(--s2)"]], plain), row("Sort first", [[sort, "var(--s7)"], [find, "var(--s3)"]], sort + find));
    says.className = "verdict" + (sort + find < plain ? " win" : ""); says.textContent = sort + find < plain ? `Sorting first pays off: ${fmt(+(plain / (sort + find)).toPrecision(2))} times less work in total. For ${big(n)} elements it is worth it from about ${count(even, "search", "searches")} on.` : `Not worth it for ${count(q, "search", "searches")}. For ${big(n)} elements, sorting pays off from about ${count(even, "search", "searches")} on.`;
  }
  box.append(el("div", {class: "pair"}, slider({id: "worth-n", label: "Elements:", min: 2, max: 7, step: .1, value: a, show: v => big(10 ** v), oninput(v) { a = v; show(); }}), slider({id: "worth-q", label: "Searches:", min: 0, max: 6, step: .1, value: b, show: v => big(10 ** v), oninput(v) { b = v; show(); }})), rows, el("p", {class: "small key5"}, el("i", {style: "background:var(--s2)"}), "sequential searches ", el("i", {style: "background:var(--s7)"}), "sorting ", el("i", {style: "background:var(--s3)"}), "binary searches"), says); show();
}

/* ---------- 5.4 to 5.6 the simple sorts ---------- */
const SWAP = "static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }", upTo = n => Array.from({length: Math.max(0, n || 0)}, (_, i) => i);
sortLab(lab("lab-bubble"), {id: "bubble", first: [73, 42, 11, 58, 5], size: 6, prelude: SWAP, source: `static void sort(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        for (int j = a.length - 1; j > i; j--) {
            if (a[j - 1] > a[j]) {
                swap(a, j - 1, j);
            }
        }
    }
}`, pointers: v => ({i: v.i, j: v.j}), hot: (v, s) => s.line > 3 && s.line < 6 ? [v.j - 1, v.j] : [], done: v => upTo(v.i), tally: [[4, "comparisons"], [5, "swaps"]],
  say: ({snap}) => { const v = vars(snap), a = v.a; return snap.line === 4 ? `Compare the neighbors ${a[v.j - 1]} and ${a[v.j]}.` : snap.line === 5 ? `${a[v.j - 1]} is larger than ${a[v.j]}, so swap them.` : snap.line === 2 ? v.i ? "The pass is over. Start the next one from the end." : "Start with the first pass." : v.j === undefined ? "Go to the end of the array." : v.j > v.i + 1 ? "Keep walking toward the front." : `The walk is over: ${a[v.i]} is in its final place at index ${v.i}.`; }});
sortLab(lab("lab-selection"), {id: "selection", first: [73, 42, 11, 58, 5], size: 6, prelude: SWAP, source: `static void sort(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        int best = i;
        for (int j = i + 1; j < a.length; j++) {
            if (a[j] < a[best]) {
                best = j;
            }
        }
        swap(a, i, best);
    }
}`, pointers: v => ({i: v.i, j: v.j < v.a.length ? v.j : -1, best: v.best}), hot: (v, s) => s.line === 5 ? [v.j, v.best] : s.line === 9 ? [v.i, v.best] : s.line === 6 ? [v.j] : [], done: v => upTo(v.i), tally: [[5, "comparisons"], [9, "swaps"]],
  say: ({snap}) => { const v = vars(snap), a = v.a; return {2: "Find the smallest element of the part that isn't sorted yet.", 3: `Until we see something smaller, ${a[v.i]} is the best.`, 4: "Look at the next one.", 5: `Is ${a[v.j]} smaller than the best so far, ${a[v.best]}?`, 6: `Yes. Remember its index, ${v.j}.`, 9: v.best === v.i ? `The smallest one, ${a[v.i]}, is already in place.` : `The scan is over. Swap ${a[v.best]} into index ${v.i}.`}[snap.line]; }});
sortLab(lab("lab-insertion"), {id: "insertion", first: [73, 42, 11, 58, 5], size: 6, source: `static void sort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int value = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > value) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = value;
    }
}`, pointers: v => ({i: v.i, j: v.j}), hot: (v, s) => s.line === 5 ? v.j >= 0 ? [v.j] : [] : s.line === 6 ? [v.j, v.j + 1] : s.line === 9 ? [v.j + 1] : s.line === 3 ? [v.i] : [], done: v => upTo(v.i), held: ["value"], tally: [[5, "checks of the inner loop"], [6, "moves"]],
  say: ({snap}) => { const v = vars(snap), a = v.a; return {2: "Everything to the left of i is sorted. Take the next element.", 3: `Take ${a[v.i]} out and hold on to it.`, 4: "Start comparing with its left neighbor.", 5: v.j < 0 ? "There is nothing further left, so stop." : a[v.j] > v.value ? `${a[v.j]} is larger than ${v.value}, so it has to move.` : `${a[v.j]} isn't larger than ${v.value}, so stop here.`, 6: `Move ${a[v.j]} one step to the right.`, 7: "Go one step further left.", 9: `Put ${v.value} into the gap at index ${v.j + 1}.`}[snap.line]; },
  summary: ({hits}) => `Sorted with ${count(hits(6), "move")}. Try the starting orders "Sorted" and "Reversed" to see the best and the worst case.`});

/* ---------- 5.8 Arrays inside an array ---------- */
const inversions = a => { let n = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++; return n; };
const S = i => `var(--s${i % 8 + 1})`;
{
  const box = lab("lab-gaps"), pic = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "verdict", role: "status"}), N = 14; let gap = 4, data = shuffled(N), start = inversions(data), worked = 0;
  const show = () => { pic.replaceChildren(bars(data, {tint: i => S(i % gap), under: i => "ABCDEFG"[i % gap]})); stats([[gap, gap > 1 ? "groups" : "group"], [inversions(data), "pairs in the wrong order"], [worked, "moves so far"]], nums); };
  const sort = button("Sort every group", () => { const was = inversions(data); let moved = 0; for (let i = gap; i < N; i++) { const v = data[i]; let j = i; for (; j >= gap && data[j - gap] > v; j -= gap) { data[j] = data[j - gap]; moved++; } data[j] = v; } worked += moved; show(); const now = inversions(data); says.className = "verdict" + (now ? "" : " win"); says.textContent = !now ? "Sorted. Nothing is in the wrong order any more." : moved ? `The array is ${gap}-sorted now. ${count(moved, "move")} fixed ${count(was - now, "pair")}, because each move jumps over ${gap - 1 === 1 ? "another element" : `${gap - 1} others`}. Choose a smaller gap and go on.` : `It is already ${gap}-sorted. Choose a smaller gap.`; }, {class: "main"});
  box.append(slider({id: "gaps-g", label: "Gap:", min: 1, max: 7, value: gap, oninput(v) { gap = v; show(); }}), pic, el("div", {class: "bar"}, sort, button("New numbers", () => { data = shuffled(N); start = inversions(data); worked = 0; says.className = "verdict"; says.textContent = `${count(start, "pair")} are in the wrong order.`; show(); })), says, nums);
  says.textContent = "Bars with the same letter and color belong to one group."; show();
}

/* ---------- 5.9 Shell sort ---------- */
sortLab(lab("lab-shell"), {id: "shell", first: [73, 42, 11, 58, 5, 21, 7, 90], size: 9, source: `static void sort(int[] a) {
    for (int gap = a.length / 2; gap > 0; gap = gap / 2) {
        for (int i = gap; i < a.length; i++) {
            int value = a[i];
            int j = i;
            while (j >= gap && a[j - gap] > value) {
                a[j] = a[j - gap];
                j = j - gap;
            }
            a[j] = value;
        }
    }
}`, pointers: v => ({i: v.i < v.a.length ? v.i : -1, j: v.j}), hot: (v, s) => s.line === 6 ? v.j >= v.gap ? [v.j - v.gap] : [] : s.line === 7 ? [v.j - v.gap, v.j] : s.line === 10 ? [v.j] : [], tint: v => v.gap && v.i !== undefined ? i => i % v.gap === v.i % v.gap ? "var(--accent)" : null : null, held: ["gap", "value"], tally: [[6, "checks of the inner loop"], [7, "moves"]],
  say: ({snap}) => { const v = vars(snap), a = v.a; return {2: v.gap === undefined ? "Start with a gap of half the length." : `The array is ${v.gap}-sorted. Halve the gap.`, 3: v.i === undefined || v.i < v.gap ? `The gap is ${v.gap}.` : "On to the next element.", 4: `Take out ${a[v.i]}. The dark bars are its group.`, 5: "Start at its own position.", 6: v.j < v.gap ? "There is nobody further left in this group." : a[v.j - v.gap] > v.value ? `${a[v.j - v.gap]}, ${count(v.gap, "step")} to the left, is larger than ${v.value}.` : `${a[v.j - v.gap]} isn't larger than ${v.value}, so stop.`, 7: `Move ${a[v.j - v.gap]} to the right by ${v.gap}.`, 8: `Jump left by ${v.gap}.`, 10: `Put ${v.value} at index ${v.j}.`}[snap.line]; }});

/* ---------- the four algorithms on any items, counting comparisons (less(x, y) says whether x belongs before y) ---------- */
const ALGO = {
  Bubble(a, less) { for (let i = 0; i < a.length - 1; i++) for (let j = a.length - 1; j > i; j--) if (less(a[j], a[j - 1])) [a[j], a[j - 1]] = [a[j - 1], a[j]]; },
  Selection(a, less) { for (let i = 0; i < a.length - 1; i++) { let b = i; for (let j = i + 1; j < a.length; j++) if (less(a[j], a[b])) b = j; [a[i], a[b]] = [a[b], a[i]]; } },
  Insertion(a, less) { for (let i = 1; i < a.length; i++) { const v = a[i]; let j = i - 1; for (; j >= 0 && less(v, a[j]); j--) a[j + 1] = a[j]; a[j + 1] = v; } },
  Shell(a, less) { for (let g = a.length >> 1; g > 0; g >>= 1) for (let i = g; i < a.length; i++) { const v = a[i]; let j = i; for (; j >= g && less(v, a[j - g]); j -= g) a[j] = a[j - g]; a[j] = v; } },
};

/* ---------- 5.10 Sort by stars ---------- */
{
  const box = lab("lab-stable"), SONGS = [["Aurora", 3], ["Blue", 2], ["Comet", 3], ["Dune", 1], ["Echo", 2], ["Flora", 1], ["Glow", 3], ["Haze", 2]], left = el("div"), right = el("div"), says = el("p", {class: "verdict", role: "status"}); let how = "Insertion";
  const list = (items, bad = []) => el("ol", {class: "songs"}, items.map(s => el("li", {class: bad.includes(s[0]) ? "warn" : null}, el("b", {}, s[0]), el("span", {"aria-label": `${s[1]} stars`}, "★".repeat(s[1])))));
  function show() {
    const a = [...SONGS]; ALGO[how](a, (x, y) => x[1] < y[1]); const bad = a.filter((s, i) => i && a[i - 1][1] === s[1] && a[i - 1][0] > s[0] || a[i + 1] && a[i + 1][1] === s[1] && s[0] > a[i + 1][0]).map(s => s[0]);
    right.replaceChildren(el("h4", {}, `After ${how.toLowerCase()} sort`), list(a, bad)); says.className = "verdict " + (bad.length ? "bad" : "win");
    says.textContent = bad.length ? `The stars are in order, but songs with equal stars got mixed up: ${bad.join(", ")}. ${how} sort is not stable.` : `The stars are in order, and songs with equal stars are still in alphabetical order. ${how} sort is stable.`;
  }
  left.append(el("h4", {}, "Before: by title"), list(SONGS)); box.append(choice({id: "stable-how", label: "Algorithm", options: Object.keys(ALGO).map(k => [k, k]), value: how, onchange(v) { how = v; show(); }}), el("div", {class: "pair"}, left, right), says); show();
}

/* ---------- 5.11 Four algorithms, one array ---------- */
{
  const box = lab("lab-race"), rows = el("div", {class: "waits"}), says = el("p", {class: "says", role: "status"}); let n = 200, kind = "random";
  function show() {
    const data = KINDS[kind](n), got = Object.keys(ALGO).map(k => { let c = 0; ALGO[k]([...data], (x, y) => { c++; return x < y; }); return [k, c]; }), top = Math.max(...got.map(g => g[1])), best = Math.min(...got.map(g => g[1]));
    rows.replaceChildren(...got.map(([k, c]) => el("div", {}, el("span", {class: "nm"}, k), el("div", {class: "track"}, el("div", {class: c === best ? "good" : null, style: `width:${Math.max(.5, c / top * 100)}%`})), el("b", {}, fmt(c)))));
    says.textContent = {random: "On random data, insertion sort needs about half the comparisons of the first two, and Shell sort is in a class of its own.", nearly: "Insertion sort hardly has anything to do, because nearly every value is already in place.", sorted: `Insertion sort only checks each neighbor once: ${fmt(n - 1)} comparisons. Selection sort still does all the work.`, reversed: "The worst case for insertion sort. Now it is no better than the others, while Shell sort barely notices."}[kind];
  }
  box.append(el("div", {class: "pair"}, choice({id: "race-k", label: "The array is", options: [["random", "Random"], ["nearly", "Nearly sorted"], ["sorted", "Sorted"], ["reversed", "Reversed"]], value: kind, onchange(v) { kind = v; show(); }}), slider({id: "race-n", label: "Elements:", min: 10, max: 2000, step: 10, value: n, show: fmt, oninput(v) { n = v; show(); }})), el("h4", {}, "Comparisons"), rows, says); show();
}

/* ---------- 5.12 Write it yourself ---------- */
{
  const SHOW = SWAP + "\nstatic String show(int[] a) { String s = \"\"; for (int i = 0; i < a.length; i++) s = s + (i > 0 ? \" \" : \"\") + a[i]; return s; }", arr = a => `new int[]{${a.join(", ")}}`;
  const call = (f, list) => list.map(([a, t, want]) => ({show: t === null ? `${f} of ${a.join(", ") || "an empty array"}` : `look for ${t} in ${a.join(", ") || "an empty array"}`, code: `return "" + ${f}(${arr(a)}${t === null ? "" : ", " + t});`, want: String(want)}));
  practice(lab("lab-write"), {id: "ch5", prelude: SHOW, tasks: [
    {key: "sorted", name: "Is it sorted?", ask: "Return true if no element is smaller than the one before it.", stub: "static boolean isSorted(int[] a) {\n\n    return true;\n}", answer: "static boolean isSorted(int[] a) {\n    for (int i = 1; i < a.length; i++) {\n        if (a[i] < a[i - 1]) return false;\n    }\n    return true;\n}", note: "Comparing neighbors is enough, and it takes O(n).", tests: call("isSorted", [[[3, 8, 12], null, true], [[3, 12, 8], null, false], [[5, 5, 6], null, true], [[9, 1, 2], null, false], [[], null, true], [[7], null, true]])},
    {key: "search", name: "Binary search", ask: "Return the index of target in the sorted array, or -1 if it isn't there.", stub: "static int search(int[] a, int target) {\n    int low = 0;\n    int high = a.length - 1;\n\n    return -1;\n}", answer: "static int search(int[] a, int target) {\n    int low = 0;\n    int high = a.length - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (a[mid] == target) return mid;\n        if (a[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}", note: "Did it work for the first and the last element right away? Those are the ones that usually go wrong.", tests: call("search", [[[2, 4, 7, 9, 15], 7, 2], [[2, 4, 7, 9, 15], 2, 0], [[2, 4, 7, 9, 15], 15, 4], [[2, 4, 7, 9, 15], 8, -1], [[2, 4, 7, 9, 15], 20, -1], [[6], 6, 0], [[], 3, -1]])},
    {key: "selection", name: "Selection sort", ask: "Sort the array with selection sort. swap(a, i, j) is ready to use.", stub: "static void sort(int[] a) {\n    for (int i = 0; i < a.length - 1; i++) {\n\n    }\n}", answer: "static void sort(int[] a) {\n    for (int i = 0; i < a.length - 1; i++) {\n        int best = i;\n        for (int j = i + 1; j < a.length; j++) {\n            if (a[j] < a[best]) best = j;\n        }\n        swap(a, i, best);\n    }\n}", note: "The page only checks the result, so any correct sort passes.", tests: [[73, 42, 11, 58, 5], [1, 2, 3], [9, 7, 7, 1], [4], []].map(a => ({show: `sort ${a.join(", ") || "an empty array"}`, code: `int[] a = ${arr(a)}; sort(a); return show(a);`, want: [...a].sort((x, y) => x - y).join(" ")}))},
    {key: "first", name: "First of many", ask: "The sorted array may contain the target several times. Return the index of its first occurrence, or -1. Don't look at more than about log n elements.", stub: "static int first(int[] a, int target) {\n\n    return -1;\n}", answer: "static int first(int[] a, int target) {\n    int low = 0;\n    int high = a.length - 1;\n    int found = -1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (a[mid] == target) found = mid;\n        if (a[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return found;\n}", note: "The trick is to remember a hit and keep searching to its left. Walking left one by one also gives the right index, but it takes O(n) when all elements are equal.", tests: call("first", [[[1, 3, 3, 3, 8], 3, 1], [[5, 5, 5, 5], 5, 0], [[1, 2, 4, 4], 4, 2], [[1, 2, 4, 4], 3, -1], [[], 1, -1]])},
  ]});
}

Book.start();
})();

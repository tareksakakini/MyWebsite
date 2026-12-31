/* Chapter 16: Hashing. One block per interactive, in page order. */
(function () {
"use strict";
const {el, svg, $, fmt, button, choice, slider, lab, count, join, rand, stats, table, vars, object, drawArray, plot, player, stepper, workshop, practice} = Book;
const range = n => Array.from({length: n}, (_, i) => i), mod = (a, n) => (a % n + n) % n, gcd = (a, b) => b ? gcd(b, a % b) : a;
const verdict = () => { const p = el("p", {class: "verdict", role: "status"}); p.tell = (t, c = "") => { p.className = "verdict " + c; p.textContent = t; }; return p; };
/* a table as a row of numbered places. cls: index -> now, bad, good, seen */
const places = (items, cls = {}, onpick, names) => el("div", {class: "slots16", role: onpick ? "group" : "img", "aria-label": `Table: ${items.map((x, i) => `${i} ${x || "empty"}`).join(", ")}`}, items.map((x, i) => el(onpick ? "button" : "div", {type: onpick && "button", class: cls[i] || "", onclick: onpick && (() => onpick(i)), "aria-label": onpick && `Place ${i}, ${x || "empty"}`}, el("small", {}, String(i)), el("b", {}, x || "\u00a0"), names && names[i] ? el("i", {}, names[i]) : "")));
/* columns of squares: how many keys share each place */
function columns(counts, label) {
  const n = counts.length, top = Math.max(6, ...counts), w = Math.min(26, 560 / n), h = Math.min(w, 190 / top), s = svg("svg", {viewBox: `0 0 ${n * w} ${top * h + 24}`, class: "hist16", role: "img", "aria-label": `${label}: ${counts.map((c, i) => `${i} has ${c}`).join(", ")}`}); s.style.maxWidth = n * w * 1.1 + "px";
  counts.forEach((c, i) => { for (let k = 0; k < c; k++) s.append(svg("rect", {x: i * w + 1.5, y: (top - k - 1) * h + 1, width: w - 3, height: h - 2, rx: 2, class: k ? "over" : ""})); s.append(svg("path", {d: `M${i * w + 1.5} ${top * h + 2}h${w - 3}`})); if (n < 25 || i % 5 === 0) s.append(svg("text", {x: i * w + w / 2, y: top * h + 18}, String(i))); }); return s;
}

/* ---------- chapter opener ---------- */
{
  const g = svg("svg", {viewBox: "0 0 520 300"}), to = [3, 0, 5, 1, 4]; to.forEach((t, i) => { const x = 80 + i * 90, u = 65 + t * 78; g.append(svg("path", {d: `M${x} 60V130`, class: "base", pathLength: 1}), svg("path", {d: `M${x} 130L${u} 165V235`, pathLength: 1})); });
  g.append(svg("rect", {x: 40, y: 118, width: 440, height: 46, rx: 23, style: "fill:var(--band);stroke:#7d8be8;stroke-width:3"})); to.forEach((t, i) => g.append(svg("circle", {cx: 80 + i * 90, cy: 42, r: 17, style: "fill:var(--band);stroke:var(--pop);stroke-width:3"}))); range(6).forEach(i => g.append(svg("rect", {x: 34 + i * 78, y: 236, width: 62, height: 46, rx: 8, style: `fill:${to.includes(i) ? "var(--pop)" : "var(--band)"};stroke:${to.includes(i) ? "var(--pop)" : "#7d8be8"};stroke-width:3`}))); $("opener").append(g);
}

/* ---------- 16.1 Where does it belong? ---------- */
{
  const box = lab("lab-idea"), host = el("div"), says = verdict(), sum = el("p", {class: "sum16"}); let T = Array(10).fill(""), spot = -1, bad = false;
  const NEXT = ["Eva", "Omar", "Lin", "Zoe", "Ben", "Ada", "Kofi", "Mia", "Leo"], input = el("input", {type: "text", id: "idea-name", maxlength: 10, autocomplete: "off", value: "Maya", oninput: work, onkeydown(ev) { if (ev.key === "Enter") add(); }});
  const name = () => input.value.replace(/[^a-z]/gi, ""), code = s => [...s.toUpperCase()].map(c => c.charCodeAt(0) - 64);
  function work() { const s = name(), c = code(s), t = c.reduce((a, b) => a + b, 0); sum.textContent = s ? `${[...s.toUpperCase()].map((q, i) => `${q} ${c[i]}`).join(" + ")} = ${t}, and ${t} mod 10 = ${t % 10}` : "Type a name with the letters A to Z."; put.disabled = find.disabled = !s; return t % 10; }
  function show() { host.replaceChildren(places(T, spot < 0 ? {} : {[spot]: bad ? "bad" : "now"})); }
  function add() { const s = name(); if (!s) return; const i = work(); spot = i; bad = !!T[i] && T[i] !== s; if (bad) says.tell(`${s} belongs at ${i}, but ${T[i]} is there already. For now, we have to turn ${s} away. We will solve this soon.`, "bad"); else { says.tell(T[i] === s ? `${s} is at ${i} already.` : `${s} is stored at index ${i}.`, "win"); T[i] = s; } show(); if (NEXT.length) { input.value = NEXT.shift(); setTimeout(work); } }
  function look() { const s = name(); if (!s) return; const i = work(); spot = i; bad = false; says.tell(T[i] === s ? `Calculate the index, look at place ${i}, and there is ${s}. One look was enough.` : `Place ${i} ${T[i] ? `has ${T[i]}` : "is empty"}, so ${s} isn't in the table. One look was enough.`); show(); }
  const put = button("Store it", add, {class: "main"}), find = button("Find it", look); box.append(el("div", {class: "field short"}, el("label", {for: "idea-name"}, "Name"), input), sum, el("div", {class: "bar"}, put, find, button("Empty the table", () => { T = Array(10).fill(""); spot = -1; says.tell("The table is empty. Store a few names."); show(); })), says, host); work(); says.tell("The table is empty. Store a few names."); show();
}

/* ---------- 16.2 From text to a number ---------- */
{
  const box = lab("lab-code"), WORDS = ["cat", "act", "listen", "silent", "hashing"]; let w = "cat";
  const S = stepper(box, {id: "hcode", method: "index", args: () => [w, 11], speed: 700, controls: choice({id: "hcode-w", label: "Key", options: WORDS.map(x => [x, x]), value: w, onchange(v) { w = v; S.restart(); }}), source: `static int index(String key, int n) {
    int hash = 0;
    for (int i = 0; i < key.length(); i++) {
        hash = 31 * hash + key.charAt(i);
    }
    return Math.floorMod(hash, n);
}`, draw(stage, {snap, end, run}) { const v = end ? vars(run.trace[run.trace.length - 1]) : vars(snap), i = end || v.i === undefined ? -1 : v.i; stage.replaceChildren(drawArray([...w], {pointers: i >= 0 && i < w.length ? {i} : {}, hot: i >= 0 ? [i] : [], label: `The key ${w}`}), table(["letter", ...[...new Set(w)]], [["code", ...[...new Set(w)].map(c => String(c.charCodeAt(0)))]], "num compact"), stats([[fmt(v.hash || 0).replace("-", "−"), "hash"], ...(end ? [[run.text, "index"]] : [])])); },
    say: {2: "Start with 0.", 3: "Is there another letter?", 4: v => `31 · ${fmt(v.hash).replace("-", "−")} + ${v.key.charCodeAt(v.i)}${Math.abs(31 * v.hash + v.key.charCodeAt(v.i)) > 2147483647 ? ". This is too large for an int, so it overflows." : ` = ${fmt(31 * v.hash + v.key.charCodeAt(v.i)).replace("-", "−")}`}`, 6: v => `The hash code is finished. Bring ${fmt(v.hash).replace("-", "−")} into the range from 0 to ${v.n - 1}.`}, summary: ({run}) => `"${w}" belongs at index ${run.text}.`});
}

/* ---------- 16.3 Four hash functions compared ---------- */
{
  const box = lab("lab-spread"), host = el("div", {class: "canvas"}), says = el("p", {class: "says", role: "status"}), nums = el("div", {class: "stats"}); let k = "first", n = 23;
  const NAMES = "Ada Aisha Alex Amir Anna Ben Bo Carla Carlos Chen Clara Dana David Elena Emma Eva Farah Felix Grace Hana Hugo Ines Ivan Jack Jan Jin Jonas Julia Kai Kofi Laila Leo Lena Lin Lucas Luis Maria Marta Max Maya Mei Mia Mina Nadia Nina Noah Nora Omar Oscar Paul Priya Rosa Sam Sara Sofia Tariq Tom Uma Victor Yara Yusuf Zoe".split(" ");
  const F = {first: ["The first letter", s => s.charCodeAt(0) - 65, "Many names begin with the same letters, and hardly any with Q or X."], length: ["The length", s => s.length, "Most names have three to six letters, so nearly everything ends up in a few places."], sum: ["The sum of the letters", s => [...s].reduce((t, c) => t + c.charCodeAt(0), 0), "This uses the whole name and does quite well here. But names with the same letters in a different order always collide."], java: ["Java's method", s => [...s].reduce((h, c) => Math.imul(31, h) + c.charCodeAt(0) | 0, 0), "Every letter and every position counts. This is about as even as throwing at random."]};
  function draw() { const c = Array(n).fill(0); NAMES.forEach(s => c[mod(F[k][1](s), n)]++); host.replaceChildren(columns(c, "Names per place")); stats([[c.filter(x => !x).length, "empty places"], [Math.max(...c), "names in the fullest place"], [(c.reduce((t, x) => t + x * (x + 1) / 2, 0) / NAMES.length).toFixed(1), "looks to find a name, on average"]], nums); says.textContent = F[k][2]; }
  box.append(choice({id: "spread-k", label: "Hash code", options: Object.entries(F).map(([a, b]) => [a, b[0]]), value: k, onchange(v) { k = v; draw(); }}), slider({id: "spread-n", label: "Places:", min: 7, max: 40, value: n, show: String, oninput(v) { n = v; draw(); }}), el("p", {class: "small"}, `${NAMES.length} names. Each square is one name, and names in the same column have collided.`), host, says, nums); draw();
}

/* ---------- 16.4 How soon do two keys meet? ---------- */
{
  const box = lab("lab-birthday"), host = el("div", {class: "canvas"}), says = verdict(), nums = el("div", {class: "stats"}); let n = 365, k = 23, got = "";
  const chance = () => { let p = 1; for (let i = 0; i < k; i++) p *= Math.max(0, (n - i) / n); return 1 - p; }, half = () => { let p = 1, i = 0; while (p > .5) { p *= (n - i) / n; i++; } return i; }, first = () => { const s = new Set(); for (;;) { const x = rand(0, n - 1); if (s.has(x)) return s.size + 1; s.add(x); } };
  function draw() { const c = Array(n).fill(0); range(k).forEach(() => c[rand(0, n - 1)]++); const W = 40, H = Math.ceil(n / W), s = svg("svg", {viewBox: `0 0 ${W * 14} ${H * 14}`, class: "dots16", role: "img", "aria-label": `${n} places with ${k} keys`}); c.forEach((x, i) => s.append(svg("rect", {x: i % W * 14 + 1, y: Math.floor(i / W) * 14 + 1, width: 12, height: 12, rx: 3, class: x > 1 ? "much" : x ? "one" : ""}))); host.replaceChildren(s); const hits = c.filter(x => x > 1).length, p = chance(); stats([[p > .9995 ? "over 99.9%" : (p * 100).toFixed(1) + "%", "chance of a collision"], [half(), "keys for a chance above 50%"], [(1.2 * Math.sqrt(n)).toFixed(0), "is 1.2 · √N"]], nums); says.tell(got || (hits ? `This time, ${count(hits, "place was", "places were")} hit more than once.` : "This time, there was no collision.")); got = ""; }
  box.append(slider({id: "birthday-n", label: "Places (days):", min: 10, max: 1000, step: 5, value: n, show: fmt, oninput(v) { n = v; draw(); }}), slider({id: "birthday-k", label: "Keys (people):", min: 2, max: 80, value: k, show: String, oninput(v) { k = v; draw(); }}), nums, host, says, el("div", {class: "bar"}, button("Throw them again", draw, {class: "main"}), button("Wait for a collision, 1,000 times", () => { const a = range(1000).map(first); got = `In 1,000 tries, the first collision came after ${(a.reduce((x, y) => x + y) / 1000).toFixed(1)} keys on average. The earliest came with key number ${Math.min(...a)}.`; draw(); }))); draw();
}

/* ---------- 16.5 Find an empty place ---------- */
{
  const box = lab("lab-probe"), host = el("div"), says = verdict(), out = el("div"), KEYS = [["cat", 5], ["dog", 2], ["owl", 5], ["fox", 6], ["hen", 2], ["ant", 7], ["bee", 5]], N = 8; let T, at, looks, slips;
  const walk = h => { const p = [h]; while (T[p[p.length - 1]]) p.push((p[p.length - 1] + 1) % N); return p; };
  function pick(i) { if (at >= KEYS.length) return; const [name, h] = KEYS[at], p = walk(h), right = p[p.length - 1]; if (i !== right) { slips++; says.tell(T[i] ? `Place ${i} is taken by the ${T[i]}. Go on to the next one.` : `Place ${i} is empty, but the ${name} would come to place ${right} first. Start at ${h} and go to the right.`, "bad"); return show(); }
    T[i] = name; looks[at] = p.length; at++; const nx = KEYS[at]; says.tell(`${p.length === 1 ? `Right. Place ${i} was free.` : p.includes(0) && h ? `Right. After place ${N - 1}, it goes on at 0. The ${name} needed ${p.length} looks.` : `Right. The ${name} started at ${h} and needed ${p.length} looks.`} ${nx ? `Next is the ${nx[0]} with the hash value ${nx[1]}.` : `All animals have a place.${slips ? "" : " No mistakes!"} To find the bee again, you have to walk the same ${looks[6]} places.`}`, nx ? "" : "win"); show(); }
  function show() { const nx = KEYS[at]; host.replaceChildren(places(T, nx ? {[nx[1]]: "now"} : {}, pick, nx ? {[nx[1]]: "start"} : {})); out.replaceChildren(table(["", ...KEYS.map(q => q[0])], [["hash value", ...KEYS.map(q => q[1])], ["looks", ...KEYS.map((q, i) => looks[i] || "")]], "num compact")); }
  const start = () => { T = Array(N).fill(""); at = 0; looks = []; slips = 0; says.tell("The cat has the hash value 5. Click the place where it belongs."); show(); }; box.append(says, host, out, el("div", {class: "bar"}, button("Start over", start))); start();
}

/* ---------- 16.6 The gap ---------- */
{
  const box = lab("lab-delete"), host = el("div"), says = verdict(), H = {cat: 0, owl: 1, eel: 0, ant: 4, bee: 0}, N = 6; let T, k = "gap", seen = [], hit = -1;
  const show = () => host.replaceChildren(places(T.map(x => x === "†" ? "✕" : x), Object.fromEntries(seen.map(i => [i, i === hit ? "good" : "seen"])), del));
  function del(i) { seen = []; hit = -1; if (!T[i] || T[i] === "†") { says.tell(T[i] ? "There is only a marker here." : "This place is empty."); return show(); } const x = T[i]; T[i] = k === "gap" ? "" : "†"; says.tell(k === "gap" ? `The ${x} is gone, and place ${i} is empty. Now search for the others.` : `The ${x} is gone, and there is a marker in place ${i}. Now search for the others.`); show(); }
  function find(x) { seen = []; hit = -1; let i = H[x]; while (T[i] && seen.length < N) { seen.push(i); if (T[i] === x) { hit = i; break; } i = (i + 1) % N; } const there = T.includes(x), way = seen.join(", "); if (hit < 0 && !T[i]) seen.push(i); show(); says.tell(hit >= 0 ? `Found the ${x} at ${hit}, after looking at ${way.replace(/, (\d+)$/, " and $1")}.` : there ? `The search for the ${x} ${i === H[x] ? `starts at ${i}, and this place is empty` : `starts at ${H[x]} and comes to place ${i}, which is empty`}. So it says that the ${x} isn't here. But it is, at place ${T.indexOf(x)}!` : `The ${x} isn't in the table. The search stopped at the empty place ${i}.`, hit >= 0 ? "win" : there ? "bad" : ""); }
  function add() { seen = []; hit = -1; if (T.includes("bee")) says.tell("The bee is in the table already."); else { let i = H.bee, c = 0; while (T[i] && T[i] !== "†" && c++ < N) i = (i + 1) % N; const m = T[i] === "†"; T[i] = "bee"; hit = i; seen = [i]; says.tell(`The bee starts at 0 and gets place ${i}.${m ? " It takes over the place with the marker." : ""}`); } show(); }
  const start = () => { T = ["cat", "owl", "eel", "", "ant", ""]; seen = []; hit = -1; says.tell("The cat and the eel both have the hash value 0, so the eel had to move to place 2. Click the cat to delete it."); show(); };
  box.append(choice({id: "delete-k", label: "When an entry is deleted,", options: [["gap", "empty the place"], ["mark", "leave a marker"]], value: k, onchange(v) { k = v; start(); }}), host, says, el("div", {class: "bar"}, ["cat", "owl", "eel", "ant"].map(x => button(`Find the ${x} (${H[x]})`, () => find(x)))), el("div", {class: "bar"}, button("Add a bee (0)", add), button("Start over", start))); start();
}

/* ---------- 16.7 A hash table in Java ---------- */
{
  const inside = s => { const o = object(s, "HashTable"); return o && o.keys ? o.keys : []; }, val = (s, k) => { const f = s.frames[s.frames.length - 1]; return f && f.self !== undefined ? Object.fromEntries(f.vars.map(x => [x.name, x.value]))[k] : undefined; };
  workshop(lab("lab-closed"), {id: "closed16", cls: "HashTable", values: [25, 36, 14, 9, 47, 20, 31, 3], hide: ["hash"], label: "Key (a positive number)", start: [15, 4, 26, 10].map(v => ({name: "add", returns: "void", text: `add(${v})`})),
    view(mount) { const host = el("div"), nums = el("div"); mount.append(host, nums); return {reset() {}, show(s, {end}) { const l = inside(s), i = val(s, "i"), key = val(s, "key"), cls = {}; if (!end && Number.isInteger(i) && i >= 0 && i < l.length) cls[i] = "now"; const names = !end && Number.isInteger(key) && l.length ? {[mod(key, l.length)]: "hash"} : null; host.replaceChildren(places(l.map(x => x === 0 ? "" : x < 0 ? "✕" : String(x)), cls, null, names)); const n = l.filter(x => x > 0).length; nums.replaceChildren(stats([[n, "keys"], [l.filter(x => x < 0).length, "markers"], [(n / (l.length || 1)).toFixed(2), "load factor"]])); }}; },
    describe: s => { const l = inside(s), n = l.filter(x => x > 0).length; return n ? `The table has ${count(n, "key")}.` : "The table is empty."; }, health: s => { const l = inside(s), lost = l.filter((x, i) => { if (x <= 0) return false; let j = mod(x, l.length), c = 0; while (l[j] !== 0 && l[j] !== x && c++ < l.length) j = (j + 1) % l.length; return l[j] !== x; }); return lost.length ? `But ${join(lost.map(String))} can't be found anymore, because there is a gap before ${lost.length > 1 ? "them" : "it"}.` : ""; }, source: `class HashTable {
    int[] keys = new int[11];   // 0 is empty, -1 a marker
    int used = 0;               // places that aren't empty

    int hash(int key) {
        return Math.floorMod(key, keys.length);
    }

    void add(int key) {
        if (contains(key) || used == keys.length - 1) return;
        int i = hash(key);
        while (keys[i] > 0) {
            i = (i + 1) % keys.length;
        }
        if (keys[i] == 0) used++;
        keys[i] = key;
    }

    boolean contains(int key) {
        int i = hash(key);
        while (keys[i] != 0) {
            if (keys[i] == key) return true;
            i = (i + 1) % keys.length;
        }
        return false;
    }

    void remove(int key) {
        int i = hash(key);
        while (keys[i] != 0) {
            if (keys[i] == key) {
                keys[i] = -1;
                return;
            }
            i = (i + 1) % keys.length;
        }
    }
}`});
}

/* ---------- 16.8 A table fills up ---------- */
{
  const box = lab("lab-cluster"), a = el("div", {class: "canvas"}), b = el("div", {class: "canvas"}), sa = el("p", {class: "small"}), sb = el("p", {class: "small"}), says = el("p", {class: "says", role: "status"}), N = 239; let keys, load = 60;
  const fill = twice => { const T = Array(N).fill(-1); let looks = 0; keys.slice(0, Math.round(N * load / 100)).forEach(k => { let i = k % N, c = 0; const step = twice ? 1 + k % (N - 2) : 1; while (T[i] >= 0) { i = (i + step) % N; c++; } T[i] = c; looks += c + 1; }); let run = 0, long = 0; for (let i = 0; i < 2 * N; i++) { run = T[i % N] >= 0 ? run + 1 : 0; long = Math.max(long, Math.min(N, run)); } return {T, looks: looks / Math.max(1, Math.round(N * load / 100)), long}; };
  const pic = (host, T) => { const W = 40, s = svg("svg", {viewBox: `0 0 ${W * 14} 84`, class: "dots16", role: "img", "aria-label": `${T.filter(x => x >= 0).length} of ${N} places are taken`}); T.forEach((c, i) => s.append(svg("rect", {x: i % W * 14 + 1, y: Math.floor(i / W) * 14 + 1, width: 12, height: 12, rx: 3, class: c < 0 ? "" : c === 0 ? "one" : c < 5 ? "far" : "much"}))); host.replaceChildren(s); };
  function draw() { const p = fill(false), q = fill(true); pic(a, p.T); pic(b, q.T); const t = x => `${x.looks.toFixed(1)} looks per key on average. The longest row without a gap has ${x.long} places.`; sa.textContent = t(p); sb.textContent = t(q); says.textContent = load < 45 ? "As long as the table is half empty, both work well." : load < 80 ? "Linear probing builds long rows, and the keys in them have to move farther and farther." : "The table is almost full. Linear probing gets really slow now."; }
  const fresh = () => { keys = range(N).map(() => rand(1, 1e9)); draw(); }; box.append(slider({id: "cluster-l", label: "Places taken:", min: 5, max: 97, value: load, show: v => v + "%", oninput(v) { load = v; draw(); }}), el("h4", {}, "Linear probing"), a, sa, el("h4", {}, "Double hashing"), b, sb, says, el("ul", {class: "key16"}, [["one", "in the first place"], ["far", "moved by 1 to 4 steps"], ["much", "moved by 5 or more steps"]].map(([c, t]) => el("li", {class: c}, t))), el("div", {class: "bar"}, button("Other keys", fresh))); fresh();
}

/* ---------- 16.9 A table of lists ---------- */
{
  const all = s => { const o = object(s, "HashTable"); if (!o || !o.buckets) return []; return o.buckets.map(r => { const out = []; for (let x = r; x && out.length < 30;) { const n = s.heap.find(q => q.id === x.id); if (!n) break; const f = Object.fromEntries(n.fields.map(q => [q.name, q.value])); out.push({id: x.id, key: f.key}); x = f.next; } return out; }); };
  workshop(lab("lab-open"), {id: "open16", cls: "HashTable", values: [22, 8, 40, 13, 5, 29, 36, 2], hide: ["hash"], label: "Key", start: [15, 4, 1, 18].map(v => ({name: "add", returns: "void", text: `add(${v})`})), prelude: "class Node { int key; Node next; Node(int key, Node next) { this.key = key; this.next = next; } }",
    view(mount) { const host = el("div"), nums = el("div"); mount.append(host, nums); return {reset() {}, show(s, {end}) { const B = all(s), top = s.frames[s.frames.length - 1], v = Object.fromEntries((top ? top.vars : []).map(x => [x.name, x.value])), id = !end && v.node && v.node.id, home = !end && Number.isInteger(v.key) && B.length ? mod(v.key, B.length) : -1; host.replaceChildren(el("div", {class: "chains16", role: "img", "aria-label": B.map((l, i) => `${i}: ${l.map(x => x.key).join(", ") || "empty"}`).join("; ")}, B.map((l, i) => el("div", {class: i === home ? "now" : ""}, el("small", {}, String(i)), l.length ? l.map(x => el("b", {class: x.id === id ? "hot" : ""}, String(x.key))) : el("i", {}, "null"))))); const n = B.reduce((t, l) => t + l.length, 0); nums.replaceChildren(stats([[n, "keys"], [Math.max(0, ...B.map(l => l.length)), "in the longest list"], [(n / (B.length || 1)).toFixed(2), "load factor"]])); }}; },
    describe: s => { const n = all(s).reduce((t, l) => t + l.length, 0); return n ? `The table has ${count(n, "key")}.` : "The table is empty."; }, health: s => { const B = all(s), x = B.flatMap((l, i) => l.filter(q => mod(q.key, B.length) !== i).map(q => q.key)); return x.length ? `But ${x[0]} is in the wrong list.` : ""; }, source: `class HashTable {
    Node[] buckets = new Node[7];   // a Node has key and next

    int hash(int key) {
        return Math.floorMod(key, buckets.length);
    }

    boolean contains(int key) {
        Node node = buckets[hash(key)];
        while (node != null) {
            if (node.key == key) return true;
            node = node.next;
        }
        return false;
    }

    void add(int key) {
        if (contains(key)) return;
        int i = hash(key);
        buckets[i] = new Node(key, buckets[i]);
    }

    void remove(int key) {
        int i = hash(key);
        Node node = buckets[i];
        Node before = null;
        while (node != null && node.key != key) {
            before = node;
            node = node.next;
        }
        if (node == null) return;
        if (before == null) buckets[i] = node.next;
        else before.next = node.next;
    }
}`});
}

/* ---------- 16.10 The price of a full table ---------- */
{
  const box = lab("lab-load"), host = el("div"), nums = el("div", {class: "stats"}), says = el("p", {class: "says", role: "status"}), N = 10007; let x = 75;
  const lin = a => (1 + 1 / (1 - a) ** 2) / 2, S = i => `var(--s${i})`, lines = () => [{name: "probing", color: S(2), f: v => lin(Math.min(v, 99) / 100), width: 3}, {name: "chaining", color: S(1), f: v => 1 + v / 100, width: 3}, {name: "", noLabel: true, color: S(2), pts: [[x, Math.min(20, lin(x / 100))]], dotsOnly: true}, {name: "", noLabel: true, color: S(1), pts: [[x, 1 + x / 100]], dotsOnly: true}];
  const P = plot(host, {x: [0, 98], y: [0, 20], xlabel: "load factor in percent", ylabel: "steps", right: 90, height: 280, label: "Steps of an unsuccessful search by load factor", lines: lines()});
  function measure() { const T = new Uint8Array(N), C = new Uint16Array(N), n = Math.round(N * x / 100); for (let k = 0; k < n; k++) { const h = rand(0, N - 1); C[h]++; let i = h; while (T[i]) i = (i + 1) % N; T[i] = 1; } let a = 0, b = 0; for (let k = 0; k < 4000; k++) { let i = rand(0, N - 1); b += 1 + C[i]; a++; while (T[i]) { i = (i + 1) % N; a++; } } return [a / 4000, b / 4000]; }
  function draw() { P.update({lines: lines()}); const [a, b] = measure(); stats([[a.toFixed(1), "linear probing, measured"], [b.toFixed(1), "chaining, measured"]], nums); says.textContent = x <= 50 ? "Half of the table is empty, and both methods find out very quickly that a key isn't there." : x <= 78 ? "This is where most tables grow. Java's HashMap does it at 75%." : "The clusters are merging into huge ones. Chaining doesn't care much."; }
  box.append(slider({id: "load-x", label: "Load factor:", min: 5, max: 98, value: x, show: v => (v / 100).toFixed(2), oninput(v) { x = v; draw(); }}), host, nums, says, el("p", {class: "small"}, `A search for a key that isn't there. Every look at a place or at an entry of a list counts as one step. The measured numbers come from a table with ${fmt(N)} places.`)); draw();
}

/* ---------- 16.11 The table moves ---------- */
{
  const box = lab("lab-grow"), KEYS = [37, 12, 58, 24, 91, 45, 7, 66, 83, 19], frames = []; let T = Array(5).fill(0), size = 0, moved = 0; const at = (A, k) => { let i = k % A.length; while (A[i]) i = (i + 1) % A.length; return i; }, snap = (text, o = {}) => frames.push({text, T: [...T], size, moved, ...o});
  snap("An empty table with 5 places. We add ten keys. When more than 75% of the places would be taken, the table grows."); for (const k of KEYS) { if ((size + 1) / T.length > .75) { const old = T, M = {5: 11, 11: 23}[old.length]; snap(`${k} comes next. With it, ${size + 1} of ${old.length} places would be taken. That is too full.`); T = Array(M).fill(0); snap(`Create a new array with ${M} places. That is about twice as many, and a prime number again.`, {old: [...old], gone: []}); const gone = []; old.forEach((q, i) => { if (!q) return; const j = at(T, q); T[j] = q; gone.push(i); moved++; snap(`Hash ${q} again: ${q} mod ${M} = ${q % M}.${j !== q % M ? ` This place is taken, so it goes to ${j}.` : i !== j ? ` It moves from ${i} to ${j}.` : " By chance, it is the same place."}`, {old: [...old], gone: [...gone], hot: j}); }); } const j = at(T, k); T[j] = k; size++; snap(`Add ${k}: ${k} mod ${T.length} = ${k % T.length}.${j !== k % T.length ? ` The next free place is ${j}.` : ""}`, {hot: j}); }
  snap(`All ten keys are stored, and ${moved} times a key had to move to a new table. That is about one move for each key.`, {win: true});
  const host = el("div", {class: "grow16"}); box.append(host); player(box, {id: "grow", speed: 1100, draw(f) { const txt = l => l.map(x => x ? String(x) : ""); host.replaceChildren(el("h4", {}, f.old ? "The new table" : "The table"), places(txt(f.T), f.hot !== undefined ? {[f.hot]: "now"} : {}), el("h4", {}, f.old ? "The old table" : "\u00a0"), f.old ? places(txt(f.old), Object.fromEntries(f.gone.map(i => [i, "seen"]))) : el("div", {class: "gap16"}), stats([[f.T.filter(Boolean).length, "keys"], [f.T.length, "places"], [(f.T.filter(Boolean).length / f.T.length).toFixed(2), "load factor"], [f.moved, "moves so far"]])); }}).load(frames, 0);
}

/* ---------- 16.12 A pattern meets a table ---------- */
{
  const box = lab("lab-prime"), host = el("div", {class: "canvas"}), says = verdict(), nums = el("div", {class: "stats"}), P = 10007, KIND = {tens: ["Multiples of 10", 10], even: ["Even numbers", 2], eight: ["Multiples of 8", 8], random: ["Random", 0]}, FN = {mod: "k mod N", mad: "(a · k + b) mod N", madp: "((a · k + b) mod p) mod N"}; let k = "tens", f = "mod", n = 20, a = 4711, b = 815, R = [];
  const keys = () => k === "random" ? R : range(24).map(i => (i + 1) * KIND[k][1]), rule = el("p", {class: "small"}), mix = button("Other values for a and b", () => { do a = rand(2, P - 1); while (a % n === 0); b = rand(0, P - 1); draw(); });
  function draw() { const c = Array(n).fill(0); keys().forEach(x => c[f === "mod" ? x % n : f === "mad" ? (a * x + b) % n : (a * x + b) % P % n]++); const used = c.filter(Boolean).length, d = KIND[k][1], g = d ? gcd(d, n) : 1, reach = f === "mad" ? n / gcd(d * a, n) : n / g; host.replaceChildren(columns(c, "Keys per place")); stats([[used, `of ${n} places used`], [Math.max(...c), "keys in the fullest place"]], nums); mix.disabled = f === "mod"; rule.textContent = f === "mod" ? `The keys are ${keys().slice(0, 5).join(", ")}, … (24 keys).` : `The keys are ${keys().slice(0, 5).join(", ")}, … (24 keys), with a = ${fmt(a)}, b = ${fmt(b)}${f === "madp" ? ` and p = ${fmt(P)}` : ""}.`;
    says.tell(k === "random" ? "Random keys have no pattern, so every table size works." : f === "madp" ? "The step with the large prime number destroys the pattern, for any table size." : reach === n ? `${n} and ${d} have no common divisor${f === "mad" ? ", and neither have N and a" : ""}. All places can be reached.` : f === "mad" ? `Multiplying alone doesn't help. Only ${reach} of the ${n} places can be reached, just like before${gcd(a, n) > 1 && n / gcd(d * a, n) < n / g ? ", or even fewer" : ""}.` : `The greatest common divisor of ${d} and ${n} is ${g}. Only every ${g === 2 ? "2nd" : g + "th"} place can be reached.`, k === "random" ? "" : f === "madp" || reach === n ? "win" : "bad"); }
  const roll = () => { R = range(24).map(() => rand(1, 999)); }; roll();
  box.append(choice({id: "prime-k", label: "Keys", options: Object.entries(KIND).map(([q, v]) => [q, v[0]]), value: k, onchange(v) { k = v; if (v === "random") roll(); draw(); }}), choice({id: "prime-f", label: "Hash function", options: Object.entries(FN), value: f, onchange(v) { f = v; draw(); }}), slider({id: "prime-n", label: "Places (N):", min: 8, max: 31, value: n, show: v => `${v}${range(v).slice(2).every(d => v % d) ? ", a prime number" : ""}`, oninput(v) { n = v; draw(); }}), rule, host, says, nums, el("div", {class: "bar"}, mix)); draw();
}

/* ---------- 16.13 Choose a data structure ---------- */
{
  const box = lab("lab-choose"), head = el("h4"), text = el("p", {class: "case16"}), btns = el("div", {class: "tools16"}), says = verdict(), dots = el("div", {class: "score16", "aria-hidden": "true"});
  const TOOL = {array: ["Array", "An array is perfect if you know the index. Otherwise, you have to search or move elements."], list: ["Linked list", "A linked list is good for changes at a place you already hold. To find something, you have to walk."], stack: ["Stack", "A stack only gives you the newest element."], queue: ["Queue", "A queue only gives you the oldest element."], heap: ["Heap", "A heap only gives you the smallest or largest element quickly."], tree: ["Balanced search tree", "A search tree keeps keys in order, in O(log n) per operation. That isn't what matters most here."], hash: ["Hash table", "A hash table finds a key immediately, but it knows nothing about order or connections."], union: ["Union-find", "Union-find only knows which elements are in the same group."], graph: ["Graph", "A graph describes connections between things. That isn't what matters here."], bits: ["Bit vector", "A bit vector stores yes or no for each number of a small, fixed range."]};
  const CASES = [["A photo editor should be able to undo the last step, then the one before it, and so on.", "stack", "The newest step is undone first. That is last in, first out."], ["A website has 80 million users. When someone logs in, it needs the entry for this user name.", "hash", "You look up a single key, and the order doesn't matter. O(1) on average can't be beaten."], ["A printer in an office should print the documents in the order in which they arrive.", "queue", "First in, first out."], ["In an emergency room, the most urgent patient is always next, and new ones arrive all the time.", "heap", "This is a priority queue. Adding and removing take O(log n)."], ["A weather station stores one temperature for each day of the year and looks them up by the number of the day.", "array", "The day is the index. Nothing is simpler or faster."], ["A dictionary app should find words, and also list all words from “mango” to “maple” in alphabetical order.", "tree", "You need the order of the keys and also fast lookups and changes. A hash table can't list a range."], ["A navigation system stores crossings, and roads with travel times between them.", "graph", "Things and the connections between them, with weights. Then you can use Dijkstra's algorithm."], ["Two people are in the same group if there is any chain of friends between them. New friendships are added all the time, and you want to know if two people are in the same group.", "union", "Groups only merge here, and that takes practically constant time."], ["Each file has a combination of 16 permissions, such as “read” and “write”. You want to find the permissions that two users have in common.", "bits", "Sixteen bits fit into one int, and a single & gives the intersection."], ["A text editor keeps the lines of a document. The cursor holds on to one line, and lines are added and removed right there, thousands of times.", "list", "With a reference to the line, adding and removing next to it is O(1), and no other line has to move."]];
  let at = 0, score = [], tried = false;
  function show() { const [t] = CASES[at]; head.textContent = `Situation ${at + 1} of ${CASES.length}`; text.textContent = t; tried = false; says.tell("Which data structure would you take?"); btns.querySelectorAll("button").forEach(b => { b.disabled = false; b.className = ""; }); next.disabled = true; next.textContent = "Next situation"; marks(); }
  const marks = () => dots.replaceChildren(...CASES.map((_, i) => el("i", {class: score[i] === true ? "good" : score[i] === false ? "late" : i === at ? "now" : ""})));
  function pick(k, b) { const [, right, why] = CASES[at]; if (k !== right) { tried = true; b.disabled = true; b.className = "no"; return says.tell(TOOL[k][1] + " Try another one.", "bad"); } score[at] = !tried; btns.querySelectorAll("button").forEach(q => { q.disabled = true; }); b.className = "yes"; const end = at === CASES.length - 1, good = score.filter(Boolean).length; says.tell(why + (end ? ` That was the last one. You knew ${good} of ${CASES.length} right away.${good === CASES.length ? " Perfect!" : ""}` : ""), "win"); next.disabled = false; if (end) next.textContent = "Start over"; marks(); }
  Object.entries(TOOL).forEach(([k, [name]]) => { const b = button(name, () => pick(k, b)); btns.append(b); }); const next = button("Next situation", () => { if (at === CASES.length - 1) { at = 0; score = []; } else at++; show(); }, {class: "main"}); box.append(dots, head, text, btns, says, el("div", {class: "bar"}, next)); show();
}

/* ---------- 16.14 Write it yourself ---------- */
{
  const arr = a => `new int[]{${a.join(", ")}}`, code = s => [...s].reduce((h, c) => Math.imul(31, h) + c.charCodeAt(0) | 0, 0), SET = "class IntSet { int[] keys = new int[64]; int size = 0; void add(int key) { if (contains(key)) return; keys[size++] = key; } boolean contains(int key) { for (int i = 0; i < size; i++) if (keys[i] == key) return true; return false; } }";
  const find = (T, k) => { for (let c = 0, i = k % T.length; c < T.length; c++, i = (i + 1) % T.length) { if (T[i] === k) return i; if (!T[i]) return -1; } return -1; }, put = (T, k) => { const o = [...T]; let i = k % T.length; while (o[i]) i = (i + 1) % T.length; o[i] = k; return o; };
  const picture = (m, s, t) => { if (t.T) m.replaceChildren(places(t.T.map(x => x ? String(x) : ""), {[t.k % t.T.length]: "now"}, null, {[t.k % t.T.length]: "start"})); };
  practice(lab("lab-write"), {id: "ch16", prelude: "", picture, tasks: [
    {key: "index", name: "A hash function", ask: "Calculate the hash code of the key as in Java: start with 0, and for each letter, multiply by 31 and add the letter. Then return an index from 0 to n - 1. Remember that the hash code can be negative.", stub: "static int index(String key, int n) {\n\n    return 0;\n}", answer: "static int index(String key, int n) {\n    int hash = 0;\n    for (int i = 0; i < key.length(); i++) {\n        hash = 31 * hash + key.charAt(i);\n    }\n    return Math.floorMod(hash, n);\n}", note: "Without floorMod, you can write ((hash % n) + n) % n.", tests: [["cat", 11], ["act", 11], ["polygenelubricants", 17], ["hashing is fun", 101], ["", 7]].map(([s, n]) => ({show: `"${s}" with n = ${n}`, code: `return "" + index("${s}", ${n});`, want: String(mod(code(s), n))}))},
    {key: "find", name: "Find", ask: "The table uses linear probing with key mod length, and 0 means empty. Return the index of the key, or -1 if it isn't there. Careful: the table can be completely full.", stub: "static int find(int[] table, int key) {\n\n    return -1;\n}", answer: "static int find(int[] table, int key) {\n    int i = key % table.length;\n    for (int looks = 0; looks < table.length; looks++) {\n        if (table[i] == key) return i;\n        if (table[i] == 0) return -1;\n        i = (i + 1) % table.length;\n    }\n    return -1;    // looked everywhere\n}", note: "The loop stops after one round, so it can't run forever.", tests: [[[14, 0, 9, 16, 23, 0, 0], 23], [[14, 0, 9, 16, 23, 0, 0], 14], [[14, 0, 9, 16, 23, 0, 0], 30], [[13, 20, 0, 0, 0, 0, 6], 20], [[7, 1, 8, 3, 4], 10]].map(([T, k]) => ({T, k, show: `${k} in [${T.join(", ")}]`, code: `return "" + find(${arr(T)}, ${k});`, want: String(find(T, k))}))},
    {key: "add", name: "Add", ask: "Add the key to the table with linear probing. 0 means empty. The key isn't in the table yet, and there is at least one empty place.", stub: "static void add(int[] table, int key) {\n\n}", answer: "static void add(int[] table, int key) {\n    int i = key % table.length;\n    while (table[i] != 0) i = (i + 1) % table.length;\n    table[i] = key;\n}", note: "The picture shows the table before the key was added.", tests: [[[0, 0, 0, 0, 0], 13], [[0, 0, 0, 13, 0], 8], [[0, 0, 0, 13, 8], 23], [[23, 0, 2, 13, 8], 4]].map(([T, k]) => ({T, k, show: `${k} into [${T.join(", ")}]`, code: `int[] t = ${arr(T)}; add(t, ${k}); String s = ""; for (int x : t) s += x + " "; return s;`, want: put(T, k).join(" ") + " "}))},
    {key: "pair", name: "A pair with a sum", prelude: SET, ask: "Return true if two different elements of the array add up to the target. Don't compare all pairs. Use an IntSet with the methods add(key) and contains(key), and go through the array only once.", stub: "static boolean hasPair(int[] a, int target) {\n    IntSet seen = new IntSet();\n\n    return false;\n}", answer: "static boolean hasPair(int[] a, int target) {\n    IntSet seen = new IntSet();\n    for (int x : a) {\n        if (seen.contains(target - x)) return true;\n        seen.add(x);\n    }\n    return false;\n}", note: "With a hash table behind the set, this is O(n) on average, and comparing all pairs is O(n²).", tests: [[[8, 3, 11, 5], 14, true], [[8, 3, 11, 5], 10, false], [[4, 4], 8, true], [[4, 9], 8, false], [[], 0, false]].map(([a, t, w]) => ({show: `[${a.join(", ")}] and ${t}`, code: `return "" + hasPair(${a.length ? arr(a) : "new int[0]"}, ${t});`, want: String(w)}))},
  ]});
}

Book.start();
})();

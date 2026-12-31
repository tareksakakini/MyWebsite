/* Made by author/build.js from author/chapter-01/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "skip-the-loops",
 "title": "Skip the Loops",
 "level": "easy",
 "uses": "Plain variables, no arrays",
 "goal": "O(1)",
 "sections": [
  "1.2 Counting the work",
  "1.6 Finding the Big-O of code"
 ],
 "topics": [
  "Counting steps",
  "Sum formula",
  "Constant time"
 ],
 "method": "countWork",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>In the code below, <code>work()</code> is the basic operation.</p>\n<pre class=\"java\">for (int i = 0; i &lt; n; i++) {\n    for (int j = 0; j &lt; i; j++) {\n        work();\n    }\n}</pre>\n<p>Given <code>n</code>, return <strong>how many times <code>work()</code> runs</strong>.</p>\n<p>Your method must run in <strong>O(1)</strong> time. Don't run the loops: work out a formula, and let Java evaluate it.</p>",
 "constraints": "<ul><li><code>0 &lt;= n &lt;= 40,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Write down how many times the inner loop runs on each pass of the outer loop, for n = 5. What do you have to add up?</p>",
  "<p>Pair the first number with the last, the second with the second to last, and so on. Every pair adds up to the same number. What is it, and how many pairs are there? When you write the formula in Java, multiply first and divide by 2 last.</p>"
 ],
 "examples": [
  {
   "input": [
    "4"
   ],
   "want": {
    "text": "6"
   },
   "note": "<p>The inner loop runs 0, then 1, then 2, then 3 times. That is 0 + 1 + 2 + 3 = 6.</p>"
  },
  {
   "input": [
    "1"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>On the only pass, <code>i</code> is 0, so the inner loop doesn't run.</p>"
  },
  {
   "input": [
    "100"
   ],
   "want": {
    "text": "4950"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int countWork(int n) {\n        \n        return 0;\n    }\n}",
 "n": 1,
 "limit": 10000,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "3"
  },
  {
   "text": "10"
  },
  {
   "text": "15"
  },
  {
   "text": "21"
  },
  {
   "text": "45"
  },
  {
   "text": "5886"
  },
  {
   "text": "120"
  },
  {
   "text": "19701"
  },
  {
   "text": "17391"
  },
  {
   "text": "7875"
  },
  {
   "text": "13530"
  },
  {
   "text": "12403"
  },
  {
   "text": "4656"
  },
  {
   "text": "499500"
  },
  {
   "text": "4495501"
  },
  {
   "text": "76193340"
  },
  {
   "text": "235173828"
  },
  {
   "text": "314917156"
  },
  {
   "text": "158945535"
  },
  {
   "text": "291092256"
  },
  {
   "text": "493215528"
  },
  {
   "text": "799940001"
  },
  {
   "text": "799980000"
  }
 ]
},
({
  // a formula takes a handful of steps, so even one loop over n is too slow for the large tests
  limit: 10000,
  valid: (n) => n < 0 || n > 40000 ? "n must be from 0 to 40,000." : null,
  // runs the loops for real, so it only answers for small inputs
  slow(n) {
    if (n > 3000) return undefined;
    let count = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) count++;
    return count;
  },
  tests(random) {
    const r = random(101), t = (name, n) => ({ name, args: () => [n] });
    return [
      ...[0, 1, 2, 3, 5, 6, 7, 10].map((n) => t(`n = ${n}`, n)),
      ...Array.from({ length: 8 }, () => t("Random, small", r.int(11, 200))),
      t("n = 1,000", 1000), t("n = 2,999", 2999), t("n = 12,345", 12345),
      ...Array.from({ length: 5 }, () => t("Random, large", r.int(15000, 39000))),
      t("Largest odd n", 39999), t("Largest n", 40000),
    ];
  },
  growth: { note: "Here n is the input itself.", sizes: [100, 200, 400, 800, 1600, 3200], args: (n) => [n] },
}),
{"ref":[1,1,1,1,1,1],"fast":"1"});

add({
 "id": "warm-days",
 "title": "Warm Days",
 "level": "easy",
 "uses": "One array",
 "goal": "O(n)",
 "sections": [
  "1.6 Finding the Big-O of code"
 ],
 "topics": [
  "Array",
  "One loop after another",
  "Linear time"
 ],
 "method": "warmDays",
 "returns": "int",
 "params": [
  {
   "name": "temps",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about plain arrays, so the java.util collections and Arrays.sort are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "LinkedHashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "LinkedHashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays.sort"
   ]
  }
 ],
 "html": "<p>The array <code>temps</code> holds the temperature of each day.</p>\n<p>A day is <strong>warm</strong> if its temperature is higher than the average of all the days. Return the <strong>number of warm days</strong>.</p>\n<p>Your method must run in <strong>O(n)</strong> time. Watch out for work that you repeat on every pass of a loop.</p>",
 "constraints": "<ul><li><code>1 &lt;= temps.length &lt;= 100,000</code></li><li><code>0 &lt;= temps[i] &lt;= 120</code></li></ul>",
 "followUp": "<p>How many passes over the array does your method make? Does that number depend on n?</p>",
 "hints": [
  "<p>Solve it in two parts: first find the average, then count the days above it.</p>",
  "<p>The average is the same for every day, so work it out once, before the loop that counts. What happens to the Big-O if you compute it again inside that loop?</p>"
 ],
 "examples": [
  {
   "input": [
    "[70,80,90,60]"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The average is 300 / 4 = 75. Two days are warmer: 80 and 90.</p>"
  },
  {
   "input": [
    "[50,50,50]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The average is 50, and no day is higher than that.</p>"
  },
  {
   "input": [
    "[20,30,100]"
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>The average is 50. Only the last day is warmer.</p>"
  }
 ],
 "starter": "class Solution {\n    public int warmDays(int[] temps) {\n        \n        return 0;\n    }\n}",
 "n": 2,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "0"
  },
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "3"
  },
  {
   "text": "2"
  },
  {
   "text": "2"
  },
  {
   "text": "1"
  },
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "2"
  },
  {
   "text": "3"
  },
  {
   "text": "2"
  },
  {
   "text": "4"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "8"
  },
  {
   "text": "9"
  },
  {
   "text": "11"
  },
  {
   "text": "12"
  },
  {
   "text": "505"
  },
  {
   "text": "49759"
  },
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "50000"
  }
 ]
},
({
  valid(a) {
    if (a.length < 1 || a.length > 100000) return "temps must have from 1 to 100,000 values.";
    return a.some((x) => x < 0 || x > 120) ? "Every temperature must be from 0 to 120." : null;
  },
  // adds everything up again for every day, so it only answers for short lists
  slow(a) {
    if (a.length > 1500) return undefined;
    let count = 0;
    for (const x of a) { let sum = 0; for (const y of a) sum += y; if (x * a.length > sum) count++; }
    return count;
  },
  tests(random) {
    const r = random(212), t = (name, ...a) => ({ name, args: () => [a] }), n = 100000;
    return [
      t("One day", 72), t("Two days", 60, 61), t("Two equal days", 60, 60), t("All the same", 45, 45, 45, 45), t("One hot day", 10, 10, 10, 110), t("One cold day", 90, 90, 90, 5),
      t("Getting warmer", 10, 20, 30, 40, 50), t("Getting colder", 50, 40, 30, 20, 10), t("A day exactly at the average", 40, 50, 60), t("All zeros", 0, 0, 0), t("Coldest and hottest allowed", 0, 120),
      t("The average isn't a whole number", 1, 2, 2), t("The average isn't a whole number", 70, 71, 71, 70, 71),
      ...Array.from({ length: 8 }, (_, i) => t(`Random, ${5 + 3 * i} days`, ...r.ints(5 + 3 * i, 0, 120))),
      { name: "Random, 1,000 days", args: () => [random(6).ints(1000, 0, 120)] },
      { name: "Random, 100,000 days", args: () => [random(7).ints(n, 0, 120)] },
      { name: "100,000 equal days", args: () => [new Array(n).fill(75)] },
      { name: "99,999 cold days, then a hot one", args: () => [[...new Array(n - 1).fill(0), 120]] },
      { name: "100,000 days, half of them hot", args: () => [Array.from({ length: n }, (_, i) => (i % 2 ? 120 : 0))] },
    ];
  },
  growth: { note: "Here n is the number of days.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 0, 120)] },
}),
{"ref":[501,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "biggest-climb",
 "title": "Biggest Climb",
 "level": "medium",
 "uses": "One array, one pass",
 "goal": "O(n)",
 "sections": [
  "1.1 What is an algorithm?",
  "1.6 Finding the Big-O of code"
 ],
 "topics": [
  "Array",
  "Loop invariant",
  "Linear time"
 ],
 "method": "biggestClimb",
 "returns": "int",
 "params": [
  {
   "name": "elevation",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about plain arrays, so the java.util collections and Arrays.sort are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "LinkedHashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "LinkedHashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays.sort"
   ]
  }
 ],
 "html": "<p>You're planning a hike. The array <code>elevation</code> holds the height of every checkpoint on the trail, in the order you reach them.</p>\n<p>Choose a checkpoint to start from and a checkpoint <strong>later on the trail</strong> to stop at. Your climb is the height where you stop minus the height where you start.</p>\n<p>Return the <strong>biggest climb</strong> you can get. If the trail never goes up, return <code>0</code>.</p>\n<p>Comparing every pair of checkpoints takes O(n²) time. Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= elevation.length &lt;= 100,000</code></li><li><code>-10,000 &lt;= elevation[i] &lt;= 10,000</code></li></ul>",
 "followUp": "<p>Can you do it without creating a second array?</p>",
 "hints": [
  "<p>Suppose you've already decided to stop at checkpoint i. Which earlier checkpoint is the best place to start?</p>",
  "<p>You don't have to search for that starting point again at every stop. What single number could you carry along as you walk through the array?</p>",
  "<p>Keep two facts true on every pass: <code>lowest</code> is the smallest height so far, and <code>best</code> is the biggest climb so far. Think about what <code>lowest</code> should be before the loop starts. (Is 0 safe?)</p>"
 ],
 "examples": [
  {
   "input": [
    "[200,80,140,60,150,110]"
   ],
   "want": {
    "text": "90"
   },
   "note": "<p>Start at 60 and stop at 150. The peak at 200 can't be your stop, because it comes before the 60.</p>\n<svg class=\"fig\" viewBox=\"0 0 420 168\" role=\"img\" aria-label=\"The trail as a line through six checkpoints: 200, 80, 140, 60, 150 and 110. An arrow marks the climb from 60 to 150.\"><path class=\"ground\" d=\"M30 24L102 104L174 64L246 117L318 57L390 84V146H30Z\"/><path class=\"trail\" d=\"M30 24L102 104L174 64L246 117L318 57L390 84\"/><g class=\"pts\"><circle cx=\"30\" cy=\"24\" r=\"5\"/><circle cx=\"102\" cy=\"104\" r=\"5\"/><circle cx=\"174\" cy=\"64\" r=\"5\"/><circle class=\"hot\" cx=\"246\" cy=\"117\" r=\"6\"/><circle class=\"hot\" cx=\"318\" cy=\"57\" r=\"6\"/><circle cx=\"390\" cy=\"84\" r=\"5\"/></g><path class=\"rise\" d=\"M246 117H338M338 117V61M333 69L338 60L343 69\"/><g class=\"lab\"><text x=\"58\" y=\"24\">200</text><text x=\"102\" y=\"126\">80</text><text x=\"174\" y=\"52\">140</text><text x=\"246\" y=\"138\">60</text><text x=\"318\" y=\"44\">150</text><text x=\"390\" y=\"72\">110</text><text class=\"hotlab\" x=\"362\" y=\"100\">+90</text></g></svg>"
  },
  {
   "input": [
    "[90,70,40,10]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The trail only goes down.</p>"
  },
  {
   "input": [
    "[-30,-5,-20]"
   ],
   "want": {
    "text": "25"
   },
   "note": "<p>Checkpoints can be below sea level. From −30 up to −5 is a climb of 25.</p>"
  }
 ],
 "starter": "class Solution {\n    public int biggestClimb(int[] elevation) {\n        \n        return 0;\n    }\n}",
 "n": 3,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "3"
  },
  {
   "text": "0"
  },
  {
   "text": "0"
  },
  {
   "text": "0"
  },
  {
   "text": "8"
  },
  {
   "text": "3"
  },
  {
   "text": "20"
  },
  {
   "text": "45"
  },
  {
   "text": "38"
  },
  {
   "text": "70"
  },
  {
   "text": "10"
  },
  {
   "text": "11"
  },
  {
   "text": "20000"
  },
  {
   "text": "0"
  },
  {
   "text": "6"
  },
  {
   "text": "39"
  },
  {
   "text": "47"
  },
  {
   "text": "82"
  },
  {
   "text": "95"
  },
  {
   "text": "82"
  },
  {
   "text": "90"
  },
  {
   "text": "90"
  },
  {
   "text": "96"
  },
  {
   "text": "19995"
  },
  {
   "text": "20000"
  },
  {
   "text": "19999"
  },
  {
   "text": "0"
  },
  {
   "text": "0"
  },
  {
   "text": "18000"
  },
  {
   "text": "18000"
  }
 ]
},
({
  valid(e) {
    if (e.length < 1 || e.length > 100000) return "elevation must have from 1 to 100,000 values.";
    return e.some((x) => x < -10000 || x > 10000) ? "Every height must be from -10,000 to 10,000." : null;
  },
  // tries every pair, so it only answers for short trails
  slow(e) {
    if (e.length > 2000) return undefined;
    let best = 0;
    for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) best = Math.max(best, e[j] - e[i]);
    return best;
  },
  tests(random) {
    const r = random(202), t = (name, ...e) => ({ name, args: () => [e] }), big = (name, make) => ({ name, args: () => [make(random(name.length * 7 + 3))] });
    const n = 100000, up = (k) => Array.from({ length: k }, (_, i) => Math.floor((i * 20000) / k) - 10000);
    return [
      t("One checkpoint", 5), t("Two, going up", 5, 8), t("Two, going down", 8, 5), t("All the same", 7, 7, 7, 7), t("Only down", 9, 6, 4, 1),
      t("Only up", 1, 4, 6, 9), t("Highest point comes first", 100, 2, 5, 3), t("Lowest point comes last", 40, 45, 60, 1), t("Best climb is before the lowest point", 50, 95, 3, 20),
      t("Best climb is after a lower start", 10, 30, 2, 40), t("All below sea level", -50, -80, -10, -60), t("Crosses sea level", -5, 0, 5), t("Climb with dips on the way", 1, 5, 3, 8, 6, 12, 2),
      t("Largest climb allowed", -10000, 10000), t("Largest drop allowed", 10000, -10000), t("Zeros and negatives", 0, -3, 0, -7, -1),
      ...Array.from({ length: 8 }, (_, i) => { const e = r.ints(5 + 3 * i, -50, 50); return t(`Random, ${e.length} checkpoints`, ...e); }),
      { name: "Random, 1,000 checkpoints", args: () => [random(5).ints(1000, -10000, 10000)] },
      big("Random, 100,000 checkpoints", (q) => q.ints(n, -10000, 10000)),
      big("100,000 checkpoints, only up", () => up(n)),
      big("100,000 checkpoints, only down", () => up(n).reverse()),
      big("100,000 checkpoints, all equal", () => new Array(n).fill(-42)),
      big("100,000 checkpoints, best climb at the very end", (q) => [...q.ints(n - 2, 0, 100), -9000, 9000]),
      big("100,000 checkpoints, best climb at the very start", (q) => [-9000, 9000, ...q.ints(n - 2, 0, 100)]),
    ];
  },
  growth: { note: "Here n is the number of checkpoints.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, -10000, 10000)] },
}),
{"ref":[250,500,1000,2000,4000],"fast":"n"});

add({
 "id": "toll-road",
 "title": "Toll Road",
 "level": "medium",
 "uses": "A second array",
 "goal": "O(n + t)",
 "sections": [
  "1.4 Order of growth",
  "1.6 Finding the Big-O of code"
 ],
 "topics": [
  "Array",
  "Running total",
  "Add or multiply"
 ],
 "method": "tripCosts",
 "returns": "int[]",
 "params": [
  {
   "name": "toll",
   "type": "int[]"
  },
  {
   "name": "trips",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about plain arrays, so the java.util collections and Arrays.sort are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "LinkedHashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "LinkedHashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays.sort"
   ]
  }
 ],
 "html": "<p>A straight toll road connects towns numbered 0, 1, 2 and so on. Driving between town <code>i</code> and town <code>i + 1</code> costs <code>toll[i]</code>.</p>\n<p>You're given a list of trips. Trip <code>trips[k] = [from, to]</code> starts in town <code>from</code> and ends in town <code>to</code>. Every trip goes forward, so <code>from</code> is never larger than <code>to</code>.</p>\n<p>Return an array where entry <code>k</code> is the <strong>total toll of trip <code>k</code></strong>.</p>\n<p>With n tolls and t trips, adding up the road again for every trip takes O(n · t) time. Your method must run in <strong>O(n + t)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= toll.length &lt;= 100,000</code></li><li><code>0 &lt;= toll[i] &lt;= 1,000</code></li><li><code>1 &lt;= trips.length &lt;= 100,000</code></li><li><code>0 &lt;= from &lt;= to &lt;= toll.length</code> (there is one more town than there are tolls)</li></ul>",
 "followUp": "<p>What would you change if a trip could also go backward?</p>",
 "hints": [
  "<p>The slow part is adding the same tolls again and again, once for every trip. What could you work out once, before you look at any trip?</p>",
  "<p>Suppose you know what it costs to drive from town 0 to every other town. How do you get the cost from town 2 to town 5 with one subtraction?</p>",
  "<p>Build an array <code>fromStart</code> with one entry per town, so its length is <code>toll.length + 1</code>. Each entry comes from the one before it. Then answer each trip in O(1).</p>"
 ],
 "examples": [
  {
   "input": [
    "[3,1,4,2,5]",
    "[[0,3],[1,4],[2,2]]"
   ],
   "want": {
    "text": "[8,7,0]"
   },
   "note": "<p>From town 0 to town 3 costs 3 + 1 + 4 = 8. From town 1 to town 4 costs 1 + 4 + 2 = 7. The last trip never leaves town 2.</p>\n<svg class=\"fig\" viewBox=\"0 0 420 118\" role=\"img\" aria-label=\"Six towns in a line, 0 to 5, with the tolls 3, 1, 4, 2 and 5 between them. One arrow goes from town 0 to town 3, and another goes from town 1 to town 4.\"><path class=\"trail\" d=\"M30 62H390\"/><g class=\"towns\"><circle cx=\"30\" cy=\"62\" r=\"14\"/><circle cx=\"102\" cy=\"62\" r=\"14\"/><circle cx=\"174\" cy=\"62\" r=\"14\"/><circle cx=\"246\" cy=\"62\" r=\"14\"/><circle cx=\"318\" cy=\"62\" r=\"14\"/><circle cx=\"390\" cy=\"62\" r=\"14\"/></g><g class=\"lab mid\"><text x=\"30\" y=\"67\">0</text><text x=\"102\" y=\"67\">1</text><text x=\"174\" y=\"67\">2</text><text x=\"246\" y=\"67\">3</text><text x=\"318\" y=\"67\">4</text><text x=\"390\" y=\"67\">5</text></g><g class=\"lab soft\"><text x=\"66\" y=\"54\">3</text><text x=\"138\" y=\"54\">1</text><text x=\"210\" y=\"54\">4</text><text x=\"282\" y=\"54\">2</text><text x=\"354\" y=\"54\">5</text></g><path class=\"rise\" d=\"M30 40V24H246V40M241 32L246 41L251 32\"/><path class=\"rise\" d=\"M102 84V100H318V84M313 92L318 83L323 92\"/><g class=\"lab\"><text class=\"hotlab\" x=\"138\" y=\"17\">8</text><text class=\"hotlab\" x=\"210\" y=\"95\">7</text></g></svg>"
  },
  {
   "input": [
    "[10]",
    "[[0,1],[0,0]]"
   ],
   "want": {
    "text": "[10,0]"
   },
   "note": "<p>The second trip starts and ends in the same town, so it costs nothing.</p>"
  }
 ],
 "starter": "class Solution {\n    public int[] tripCosts(int[] toll, int[][] trips) {\n        \n        return new int[0];\n    }\n}",
 "n": 4,
 "wants": [
  {
   "text": "[7]"
  },
  {
   "text": "[0,0,0]"
  },
  {
   "text": "[10]"
  },
  {
   "text": "[9]"
  },
  {
   "text": "[9]"
  },
  {
   "text": "[0,0]"
  },
  {
   "text": "[11,11]"
  },
  {
   "text": "[0,2,7,15,0,5,13,0,8,0]"
  },
  {
   "text": "[10,10,0,6]"
  },
  {
   "text": "[929,204,106,0,0,106]"
  },
  {
   "text": "[3440,2292,3697,0,3237,834,1779,0]"
  },
  {
   "text": "[1447,2628,2140,1244,2370,2310,5072,1668,663,4561]"
  },
  {
   "text": "[656,3919,8045,0,5718,2698,809,3842,5413,9720,5516,790]"
  },
  {
   "text": "[10327,8592,6376,1742,8526,8171,371,2135,3536,9256,3196,5676,2968,9508]"
  },
  {
   "text": "[979,3887,979,2254,0,7853,500,1773,331,2145,1520,3538,2336,184,6884,6828]"
  },
  {
   "text": "[39,3682,10839,5932,2818,5250,990,16680,5656,16255,14343,11388,5766,8186,9600,13262,7576,2524]"
  },
  {
   "text": "[13040,4867,1864,5439,2000,5883,13851,1606,6016,3315,15402,7196,3874,15715,10187,10482,2854,8843,4765,11818]"
  },
  {
   "text": "[6717,1141,8029,9067,14145,127,3157,2551,1502,2217,5418,17336,8285,14320,5754,10577,1797,3938,8665,6456,3588,6663]"
  },
  {
   "text": "[14534,0,16684,13174,5346,2157,10965,13287,8301,7757,243,9166,22095,9608,8637,0,10065,7494,11341,20736,17733,635,1762,2440]"
  },
  {
   "hash": "17kq6xy.6ka3cy",
   "text": "[125504,156548,226505,83301,94401,245602,307520,62837, … (1,000 values)"
  },
  {
   "text": "[50046699]"
  },
  {
   "hash": "1ow3dxt.199lbqh",
   "text": "[0,432,0,0,432,432,0,0,0,0,432,0,0,0,0,432,0,0,0,432,0,432, … (100,000 values)"
  },
  {
   "hash": "1kzh0lg.98uj5b",
   "text": "[10084313,12669077,15961338,40894195,14445980,5614071, … (100,000 values)"
  },
  {
   "hash": "1ofem71.1kd63hk",
   "text": "[50058611,50058611,50058505,50058505,50058611,50058611, … (100,000 values)"
  },
  {
   "hash": "j5ecr9.moino7",
   "text": "[0,529,529,0,529,529,0,0,0,0,529,0,0,529,0,0,0,0,0,529,529, … (100,000 values)"
  }
 ]
},
({
  valid(toll, trips) {
    if (toll.length < 1 || toll.length > 100000) return "toll must have from 1 to 100,000 values.";
    if (toll.some((x) => x < 0 || x > 1000)) return "Every toll must be from 0 to 1,000.";
    if (trips.length < 1 || trips.length > 100000) return "trips must have from 1 to 100,000 trips.";
    if (trips.some((p) => p.length !== 2)) return "Every trip needs two towns, like [0,3].";
    if (trips.some((p) => p[0] > p[1])) return "Trips only go forward, so from can't be larger than to.";
    return trips.some((p) => p.some((x) => x < 0 || x > toll.length)) ? `With ${toll.length} toll${toll.length > 1 ? "s" : ""}, the towns are 0 to ${toll.length}.` : null;
  },
  // drives every trip, so it only answers for short lists
  slow(toll, trips) {
    if (toll.length * trips.length > 1e6) return undefined;
    return trips.map(([a, b]) => { let sum = 0; for (let i = a; i < b; i++) sum += toll[i]; return sum; });
  },
  tests(random) {
    const t = (name, toll, trips) => ({ name, args: () => [toll, trips] });
    const make = (name, n, q, seed, pick) => ({ name, args: () => { const r = random(seed); return [r.ints(n, 0, 1000), Array.from({ length: q }, () => (pick ? pick(r, n) : [r.int(0, n), r.int(0, n)].sort((a, b) => a - b)))]; } });
    const n = 100000;
    return [
      t("One toll", [7], [[0, 1]]), t("Staying in town", [7, 2], [[0, 0], [1, 1], [2, 2]]), t("The whole road", [1, 2, 3, 4], [[0, 4]]),
      t("First toll only", [9, 1, 1], [[0, 1]]), t("Last toll only", [1, 1, 9], [[2, 3]]), t("Free road", [0, 0, 0], [[0, 3], [1, 2]]), t("The same trip twice", [5, 6], [[0, 2], [0, 2]]),
      t("Every trip on a short road", [2, 5, 8], [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].filter((b) => b >= a).map((b) => [a, b]))),
      t("Mixed free and paid", [0, 4, 0, 6, 0], [[0, 5], [1, 5], [2, 3], [2, 4]]),
      ...Array.from({ length: 10 }, (_, i) => make("Random, small", 4 + 5 * i, 6 + 2 * i, 300 + i)),
      make("1,000 tolls, 1,000 trips", 1000, 1000, 41),
      make("100,000 tolls, one trip", n, 1, 42, (r, k) => [0, k]),
      make("One toll, 100,000 trips", 1, n, 43),
      make("100,000 tolls, 100,000 trips", n, n, 44),
      make("100,000 trips over the whole road", n, n, 45, (r, k) => [r.int(0, 1), k]),
      make("100,000 trips in the last town", n, n, 46, (r, k) => [k - r.int(0, 1), k]),
    ];
  },
  growth: { note: "Here there are n tolls and n trips, so O(n + t) is the same as O(n).", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 0, 1000), Array.from({ length: n }, () => [0, n])] },
}),
{"ref":[1002,2002,4002,8002,16002],"fast":"n"});

add({
 "id": "copy-machine-2",
 "title": "Copy Machine",
 "level": "hard",
 "uses": "Plain variables, no arrays",
 "goal": "O(log n)",
 "sections": [
  "1.4 Order of growth",
  "1.6 Finding the Big-O of code"
 ],
 "topics": [
  "Halving",
  "Logarithmic time",
  "Working backward"
 ],
 "method": "fewestSeconds",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "addTime",
   "type": "int"
  },
  {
   "name": "doubleTime",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>You have one printed page and a copy machine, and you need a stack of exactly <code>n</code> pages. The machine has two buttons:</p>\n<ul><li><strong>Add</strong> makes one more page. It takes <code>addTime</code> seconds.</li><li><strong>Double</strong> copies the whole stack, so you end up with twice as many pages. It takes <code>doubleTime</code> seconds, however tall the stack is.</li></ul>\n<p>You can't throw pages away. Return the <strong>fewest seconds</strong> it takes to get from 1 page to exactly <code>n</code> pages.</p>\n<p>Your method must run in <strong>O(log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 100,000,000</code></li><li><code>1 &lt;= addTime, doubleTime &lt;= 20</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Going forward, it's hard to tell when to add and when to double. Start from the full stack of <code>n</code> pages and undo the buttons instead. If <code>n</code> is odd, which button must have been the last one?</p>",
  "<p>If <code>n</code> is even, the stack could have come from <code>n / 2</code> pages in two ways: one press of Double, or <code>n / 2</code> presses of Add. Take the cheaper one.</p>",
  "<p>Every even step cuts <code>n</code> in half, and after every odd step comes an even one. How many steps can there be before <code>n</code> reaches 1?</p>"
 ],
 "examples": [
  {
   "input": [
    "10",
    "3",
    "4"
   ],
   "want": {
    "text": "14"
   },
   "note": "<p>Go 1 → 2 (add, 3 seconds), 2 → 4 (double, 4), 4 → 5 (add, 3) and 5 → 10 (double, 4). That is 14 seconds in total.</p>"
  },
  {
   "input": [
    "6",
    "1",
    "10"
   ],
   "want": {
    "text": "5"
   },
   "note": "<p>Doubling is so slow here that pressing Add five times is best.</p>"
  },
  {
   "input": [
    "1",
    "5",
    "5"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>You already have the page.</p>"
  }
 ],
 "starter": "class Solution {\n    public int fewestSeconds(int n, int addTime, int doubleTime) {\n        \n        return 0;\n    }\n}",
 "n": 5,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "1"
  },
  {
   "text": "4"
  },
  {
   "text": "3"
  },
  {
   "text": "8"
  },
  {
   "text": "30"
  },
  {
   "text": "50"
  },
  {
   "text": "35"
  },
  {
   "text": "19"
  },
  {
   "text": "45"
  },
  {
   "text": "64"
  },
  {
   "text": "48"
  },
  {
   "text": "132"
  },
  {
   "text": "71"
  },
  {
   "text": "51"
  },
  {
   "text": "54"
  },
  {
   "text": "82"
  },
  {
   "text": "80"
  },
  {
   "text": "69"
  },
  {
   "text": "155"
  },
  {
   "text": "84"
  },
  {
   "text": "102"
  },
  {
   "text": "33"
  },
  {
   "text": "30"
  },
  {
   "text": "356"
  },
  {
   "text": "270"
  },
  {
   "text": "37"
  },
  {
   "text": "246"
  },
  {
   "text": "470"
  },
  {
   "text": "740"
  },
  {
   "text": "519"
  },
  {
   "text": "975"
  },
  {
   "text": "124"
  },
  {
   "text": "607"
  },
  {
   "text": "500"
  },
  {
   "text": "477"
  },
  {
   "text": "398"
  }
 ]
},
({
  valid(n, a, d) {
    if (n < 1 || n > 1e8) return "n must be from 1 to 100,000,000.";
    return a < 1 || a > 20 || d < 1 || d > 20 ? "addTime and doubleTime must be from 1 to 20." : null;
  },
  // works out every stack size from 1 up to n, so it only answers for small n
  slow(n, a, d) {
    if (n > 200000) return undefined;
    const best = [0, 0];
    for (let i = 2; i <= n; i++) best[i] = Math.min(best[i - 1] + a, i % 2 ? Infinity : best[i / 2] + d);
    return best[n];
  },
  tests(random) {
    const r = random(404), t = (name, ...args) => ({ name, args: () => args });
    return [
      t("Already done", 1, 3, 4), t("Two pages, adding is cheaper", 2, 1, 5), t("Two pages, doubling is cheaper", 2, 5, 1), t("Two pages, a tie", 2, 4, 4), t("Three pages", 3, 2, 1),
      t("Four pages", 4, 3, 5), t("A power of two", 64, 5, 5), t("One less than a power of two", 63, 5, 5), t("One more than a power of two", 65, 5, 5),
      t("Doubling is never worth it", 20, 1, 20), t("Adding is very slow", 50, 20, 1), t("Doubling pays off only for tall stacks", 100, 1, 20), t("Doubling pays off only for tall stacks", 37, 2, 15),
      ...Array.from({ length: 12 }, () => t("Random, small", r.int(2, 400), r.int(1, 10), r.int(1, 20))),
      t("Random, medium", 98765, 7, 20), t("Random, medium", 131071, 1, 19),
      t("Too tall to add page by page", 100000000, 1, 1), t("Largest n, slow Add", 100000000, 20, 1), t("Largest n, slow Double", 100000000, 1, 20), t("Largest n, both slow", 100000000, 20, 20),
      t("67,108,864 pages, a power of two", 67108864, 19, 20), t("67,108,863 pages, one less", 67108863, 20, 19),
      ...Array.from({ length: 5 }, () => t("Random, large", r.int(5e7, 1e8), r.int(1, 20), r.int(1, 20))),
    ];
  },
  growth: { note: "Here n is the number of pages.", sizes: [1023, 2047, 4095, 8191, 16383, 32767, 65535], args: (n) => [n, 3, 4] },
}),
{"ref":[19,21,23,25,27,29,31],"fast":"log"});

(root.PROBLEMS = root.PROBLEMS || {})[1] = list;
})(typeof self !== "undefined" ? self : globalThis);

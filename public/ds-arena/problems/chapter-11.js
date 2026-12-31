/* Made by author/build.js from author/chapter-11/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "how-high-does-it-climb",
 "title": "How High Does It Climb?",
 "level": "easy",
 "uses": "Heap in an array",
 "goal": "O(log n)",
 "sections": [
  "11.2 Adding a value",
  "11.4 A tree without links"
 ],
 "topics": [
  "Heap",
  "Up-heap"
 ],
 "method": "climb",
 "returns": "int",
 "params": [
  {
   "name": "heap",
   "type": "int[]"
  },
  {
   "name": "x",
   "type": "int"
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
 "html": "<p>The array <code>heap</code> is a min-heap: its smallest value is at index 0, and no value is smaller than its parent. The parent of index <code>i</code> is at index <code>(i - 1) / 2</code>.</p>\n<p>You add the value <code>x</code>. It starts in the first free place, right behind the last value. As long as <code>x</code> is <strong>smaller than its parent</strong>, the two trade places.</p>\n<p>Return <strong>how many times</strong> <code>x</code> trades places.</p>\n<p>Your method must run in <strong>O(log n)</strong> time.</p>",
 "constraints": "<ul><li><code>0 &lt;= heap.length &lt;= 100,000</code>, and <code>heap</code> is a min-heap.</li><li><code>1 &lt;= heap[i], x &lt;= 1,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>You don't have to move anything. It's enough to follow the way of <code>x</code> from index to index. At which index does it start?</p>",
  "<p>Which two things can stop the climb?</p>"
 ],
 "examples": [
  {
   "input": [
    "[2,5,3,9,6,8]",
    "1"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The new value starts at index 6. It trades places with the 3 at index 2, and then with the 2 at index 0.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 152\" style=\"max-width:243px\" role=\"img\" aria-label=\"The heap as a tree: the root 2 has the children 5 and 3. Below 5 are 9 and 6. Below 3 are 8 and the new value 1.\"><path class=\"edge\" d=\"M103.7 32.5L65.4 65.5\"/><path class=\"edge hot\" d=\"M128 32.5L166.3 65.5\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge\" d=\"M170.4 89.8L155.1 116.2\"/><path class=\"edge hot\" d=\"M186.4 89.8L201.7 116.2\"/><g class=\"node hot\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">2</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">5</text></g><g class=\"node hot\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">3</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">9</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">6</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">8</text></g><g class=\"node hot\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">1</text></g></svg>"
  },
  {
   "input": [
    "[2,5,3,9,6,8]",
    "7"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The parent is 3, and 7 isn't smaller than that.</p>"
  },
  {
   "input": [
    "[]",
    "4"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The new value is the root right away.</p>"
  }
 ],
 "starter": "class Solution {\n    public int climb(int[] heap, int x) {\n        \n        return 0;\n    }\n}",
 "n": 51,
 "limit": 1000,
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
   "text": "2"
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
   "text": "1"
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
   "text": "0"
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
   "text": "3"
  },
  {
   "text": "2"
  },
  {
   "text": "0"
  },
  {
   "text": "5"
  },
  {
   "text": "16"
  },
  {
   "text": "0"
  },
  {
   "text": "9"
  }
 ]
},
({
  limit: 1000,
  valid(h, x) {
    if (h.length > 100000) return "The heap can have at most 100,000 values.";
    if (h.some((v) => v < 1 || v > 1000000) || x < 1 || x > 1000000) return "Every value must be from 1 to 1,000,000.";
    return h.some((v, i) => i > 0 && v < h[(i - 1) >> 1]) ? "This isn't a min-heap: no value can be smaller than its parent." : null;
  },
  slow(h, x) { const path = []; for (let i = h.length; i > 0;) { i = Math.floor((i - 1) / 2); path.push(h[i]); } const stop = path.findIndex((v) => v <= x); return stop < 0 ? path.length : stop; },
  tests(random) {
    const r = random(1501), heap = (a) => { a = [...a].sort((x, y) => x - y); return a; }, loose = (n, q) => { const a = []; for (let i = 0; i < n; i++) a.push(i ? a[(i - 1) >> 1] + q.int(0, 30) : 1 + q.int(0, 5)); return a; };
    return [
      ["Empty heap", [], 5], ["One value, x is smaller", [5], 3], ["One value, x is larger", [5], 8], ["One value, equal", [5], 5], ["Up to the root", [2, 5, 3, 9, 6, 8], 1], ["One step only", [2, 5, 6, 9, 7, 8], 4], ["Stays in place", [2, 5, 3, 9, 6, 8], 7], ["Equal to the parent", [2, 5, 3, 9, 6, 8], 3], ["Equal to the root", [2, 5, 3, 9, 6, 8], 2], ["Below the left side", [1, 4, 2, 8, 9, 3, 5], 6], ["All the same", [4, 4, 4, 4], 4],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 4 * i} values`, loose(4 + 4 * i, r), r.int(1, 90)]),
      ["100,000 values, up to the root", () => [heap(random(77).ints(100000, 2, 1000000)), 1]], ["100,000 values, stays in place", () => [heap(random(78).ints(100000, 2, 1000000)), 1000000]], ["100,000 values, somewhere in between", () => [loose(100000, random(79)), 100]],
    ];
  },
  growth: { note: "Here n is the size of the heap, and x climbs up to the root.", sizes: [64, 256, 1024, 4096, 16384], args: (n) => [Array.from({ length: n }, (_, i) => i + 2), 1] },
}),
{"ref":[7,9,11,13,15],"fast":"log"});

add({
 "id": "candy-bowls",
 "title": "Candy Bowls",
 "level": "easy",
 "uses": "Priority queue, largest first",
 "goal": "O(n log n)",
 "sections": [
  "11.1 Just enough order",
  "11.6 Who is next?"
 ],
 "topics": [
  "Priority queue",
  "Simulation"
 ],
 "method": "candiesLeft",
 "returns": "int",
 "params": [
  {
   "name": "bowls",
   "type": "int[]"
  },
  {
   "name": "rounds",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about heaps, so sorting methods and TreeMap or TreeSet are off limits. PriorityQueue is fine.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet"
   ]
  }
 ],
 "html": "<p>There are several bowls of candy on a table, and <code>bowls[i]</code> is the number of candies in bowl <code>i</code>. In every round, you take the <strong>fullest bowl</strong> and eat <strong>half of its candies, rounded down</strong>. The rest stays in the bowl.</p>\n<p>Return how many candies are left in all the bowls together after <code>rounds</code> rounds.</p>\n<p>A <code>PriorityQueue</code> in Java hands out the smallest value first. You can turn that around:</p>\n<pre class=\"java\">PriorityQueue&lt;Integer&gt; queue = new PriorityQueue&lt;&gt;(Collections.reverseOrder());</pre>",
 "constraints": "<ul><li><code>1 &lt;= bowls.length &lt;= 10,000</code></li><li><code>1 &lt;= bowls[i] &lt;= 10,000</code></li><li><code>0 &lt;= rounds &lt;= 10,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>In each round you need the largest value, and then a changed value goes back. Looking for the largest one every time takes O(n) steps. How long does a heap need?</p>",
  "<p>One round is: <code>poll</code> the fullest bowl, compute what stays in it, and <code>add</code> that number again.</p>"
 ],
 "examples": [
  {
   "input": [
    "[10,4,7]",
    "3"
   ],
   "want": {
    "text": "11"
   },
   "note": "<p>After each round, the bowls hold 5, 4 and 7, then 5, 4 and 4, and then 3, 4 and 4. That is 11 candies.</p>"
  },
  {
   "input": [
    "[1,1]",
    "5"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>Half of 1, rounded down, is 0. So nothing is eaten.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int candiesLeft(int[] bowls, int rounds) {\n        \n        return 0;\n    }\n}",
 "n": 52,
 "wants": [
  {
   "text": "11"
  },
  {
   "text": "5"
  },
  {
   "text": "1"
  },
  {
   "text": "2"
  },
  {
   "text": "14"
  },
  {
   "text": "35"
  },
  {
   "text": "12"
  },
  {
   "text": "8"
  },
  {
   "text": "16"
  },
  {
   "text": "3"
  },
  {
   "text": "28"
  },
  {
   "text": "33"
  },
  {
   "text": "124"
  },
  {
   "text": "178"
  },
  {
   "text": "563"
  },
  {
   "text": "487"
  },
  {
   "text": "327"
  },
  {
   "text": "579"
  },
  {
   "text": "20975066"
  },
  {
   "text": "50000000"
  },
  {
   "text": "2"
  }
 ]
},
({
  valid(b, k) {
    if (b.length < 1 || b.length > 10000) return "There must be from 1 to 10,000 bowls.";
    if (b.some((x) => x < 1 || x > 10000)) return "Every bowl must hold from 1 to 10,000 candies.";
    return k < 0 || k > 10000 ? "rounds must be from 0 to 10,000." : null;
  },
  slow(b, k) { if (b.length * k > 1e6) return undefined; b = [...b]; while (k--) { const i = b.indexOf(Math.max(...b)); b[i] -= Math.floor(b[i] / 2); } return b.reduce((t, x) => t + x, 0); },
  tests(random) {
    const r = random(1502);
    return [
      ["No rounds", [5, 6], 0], ["One bowl, one round", [9], 1], ["One bowl, many rounds", [100], 20], ["One candy each", [1, 1], 5], ["The fullest bowl changes", [10, 9, 8], 3], ["The same bowl twice", [100, 10], 2], ["Equal bowls", [6, 6, 6], 2], ["Odd numbers", [7, 5, 3], 3], ["The fullest one is last", [1, 2, 50], 2],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${3 + 3 * i} bowls`, r.ints(3 + 3 * i, 1, 60), r.int(1, 20)]),
      ["10,000 bowls, 10,000 rounds", () => [random(80).ints(10000, 1, 10000), 10000]], ["10,000 full bowls", () => [new Array(10000).fill(10000), 10000]], ["2 bowls, 10,000 rounds", () => [[10000, 9999], 10000]],
    ];
  },
  growth: { note: "Here n is the number of bowls, and also the number of rounds.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [r.ints(n, 1, 10000), n] },
}),
{"ref":[6914,15362,33794,73730,159746],"fast":"nlog"});

add({
 "id": "join-the-ropes",
 "title": "Join the Ropes",
 "level": "medium",
 "uses": "Priority queue, smallest first",
 "goal": "O(n log n)",
 "sections": [
  "11.3 Removing the smallest",
  "11.6 Who is next?"
 ],
 "topics": [
  "Priority queue",
  "Greedy"
 ],
 "method": "leastWork",
 "returns": "int",
 "params": [
  {
   "name": "ropes",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about heaps, so sorting methods and TreeMap or TreeSet are off limits. PriorityQueue is fine.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet"
   ]
  }
 ],
 "html": "<p>You have several ropes, and <code>ropes[i]</code> is the length of rope <code>i</code>. You want to tie them together into a <strong>single rope</strong>.</p>\n<p>Tying two ropes together takes as many minutes as <strong>both of them are long together</strong>. After that, they are one rope with this length.</p>\n<p>Return the <strong>smallest number of minutes</strong> in which you can join all the ropes. If there is only one rope, the answer is <code>0</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= ropes.length &lt;= 10,000</code></li><li><code>1 &lt;= ropes[i] &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>A rope that you tie early is part of every later rope as well, so you pay for it again and again. Which ropes should you start with?</p>",
  "<p>Always tie the two shortest ropes. The result goes back to the others, and it could be one of the shortest again, or not. Which data structure keeps track of that?</p>"
 ],
 "examples": [
  {
   "input": [
    "[4,3,2,6]"
   ],
   "want": {
    "text": "29"
   },
   "note": "<p>Tie 2 and 3 (5 minutes), then 4 and 5 (9 minutes), and then 6 and 9 (15 minutes). That is 5 + 9 + 15 = 29.</p>\n<div class=\"log\"><table><thead><tr><th>Ropes</th><th>Tie together</th><th>Minutes</th></tr></thead><tbody><tr><td>2, 3, 4, 6</td><td class=\"hot\">2 + 3</td><td>5</td></tr><tr><td>4, 5, 6</td><td class=\"hot\">4 + 5</td><td>9</td></tr><tr><td>6, 9</td><td class=\"hot\">6 + 9</td><td>15</td></tr></tbody></table></div>"
  },
  {
   "input": [
    "[5]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  },
  {
   "input": [
    "[1,1,1,1]"
   ],
   "want": {
    "text": "8"
   },
   "note": "<p>First make two ropes of length 2, and then tie them together: 2 + 2 + 4.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int leastWork(int[] ropes) {\n        \n        return 0;\n    }\n}",
 "n": 53,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "12"
  },
  {
   "text": "13"
  },
  {
   "text": "8"
  },
  {
   "text": "33"
  },
  {
   "text": "33"
  },
  {
   "text": "1012"
  },
  {
   "text": "44"
  },
  {
   "text": "120"
  },
  {
   "text": "629"
  },
  {
   "text": "1039"
  },
  {
   "text": "1534"
  },
  {
   "text": "2130"
  },
  {
   "text": "3088"
  },
  {
   "text": "3448"
  },
  {
   "text": "3941"
  },
  {
   "text": "4842"
  },
  {
   "text": "5393"
  },
  {
   "text": "65623015"
  },
  {
   "text": "133616000"
  }
 ]
},
({
  valid(a) {
    if (a.length < 1 || a.length > 10000) return "There must be from 1 to 10,000 ropes.";
    return a.some((x) => x < 1 || x > 1000) ? "Every length must be from 1 to 1,000." : null;
  },
  slow(a) { if (a.length > 1500) return undefined; a = [...a]; let t = 0; while (a.length > 1) { a.sort((x, y) => y - x); const s = a.pop() + a.pop(); t += s; a.push(s); } return t; },
  tests(random) {
    const r = random(1503);
    return [
      ["One rope", [5]], ["Two ropes", [3, 9]], ["Three ropes", [5, 1, 3]], ["Equal ropes", [1, 1, 1, 1]], ["Sorted, short to long", [1, 2, 3, 4, 5]], ["Sorted, long to short", [5, 4, 3, 2, 1]], ["One very long rope", [1000, 1, 1, 1, 1]], ["Two joined ropes meet", [5, 5, 6, 6]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 4 * i} ropes`, r.ints(4 + 4 * i, 1, 50)]),
      ["Random, 10,000 ropes", () => [random(81).ints(10000, 1, 1000)]], ["10,000 equal ropes", () => [new Array(10000).fill(1000)]],
    ];
  },
  growth: { note: "Here n is the number of ropes.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [r.ints(n, 1, 1000)] },
}),
{"ref":[7684,17412,38916,86020,188420],"fast":"nlog"});

add({
 "id": "the-cutoff",
 "title": "The Cutoff",
 "level": "medium",
 "uses": "Priority queue of a fixed size",
 "goal": "O(log n) per call",
 "sections": [
  "11.3 Removing the smallest",
  "11.6 Who is next?"
 ],
 "topics": [
  "Priority queue",
  "Class design"
 ],
 "design": {
  "name": "Cutoff",
  "params": [
   {
    "name": "k",
    "type": "int"
   }
  ],
  "methods": [
   {
    "returns": "int",
    "name": "add",
    "params": [
     {
      "name": "score",
      "type": "int"
     }
    ]
   }
  ]
 },
 "method": "Cutoff",
 "returns": "results",
 "params": [
  {
   "name": "calls",
   "type": "calls"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about heaps, so sorting methods and TreeMap or TreeSet are off limits. PriorityQueue is fine.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet"
   ]
  }
 ],
 "html": "<p>The best <code>k</code> scores of a tournament win a prize. While the scores come in, a screen shows the score of place <code>k</code>: the <strong>cutoff</strong> to win something at the moment. Write the class <code>Cutoff</code>:</p>\n<ul><li><code>Cutoff(int k)</code> creates a screen for the best <code>k</code> scores.</li><li><code>int add(int score)</code> is called for every new score. It returns the <strong><code>k</code>-th best score so far</strong>. As long as there are fewer than <code>k</code> scores, it returns <code>0</code>.</li></ul>\n<p>Equal scores count separately. Each call of <code>add</code> must run in <strong>O(log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= k &lt;= 1,000</code></li><li><code>1 &lt;= score &lt;= 1,000,000</code></li><li><code>add</code> is called at most <code>5,000</code> times.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Which scores can you forget forever? A score that isn't among the best <code>k</code> now can never get back into them.</p>",
  "<p>So you only have to keep <code>k</code> scores. When a new one comes in and there are too many, which one has to go? Which kind of heap hands out exactly that one?</p>",
  "<p>And where in that heap is the number that you have to return?</p>"
 ],
 "examples": [
  {
   "input": [
    "Cutoff(2), add(50), add(70), add(60), add(40), add(90)"
   ],
   "want": {
    "text": "[-,0,50,60,60,70]"
   },
   "note": "<p>After 50, 70 and 60, the second best score is 60. The 40 changes nothing. After the 90, the second best one is 70.</p>"
  },
  {
   "input": [
    "Cutoff(1), add(5), add(5), add(8)"
   ],
   "want": {
    "text": "[-,5,5,8]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Cutoff {\n    \n\n    public Cutoff(int k) {\n        \n    }\n\n    public int add(int score) {\n        \n        return 0;\n    }\n}",
 "n": 54,
 "limit": 500000,
 "wants": [
  {
   "text": "[-]"
  },
  {
   "text": "[-,3,9,9,12]"
  },
  {
   "text": "[-,0,0,0]"
  },
  {
   "text": "[-,0,0,7]"
  },
  {
   "text": "[-,0,1,2,3,4]"
  },
  {
   "text": "[-,0,4,4,4,4]"
  },
  {
   "text": "[-,0,5,5,5,6]"
  },
  {
   "text": "[-,0,5,5,8]"
  },
  {
   "text": "[-,0,0,1,1,1,50]"
  },
  {
   "text": "[-,0,63,63,83,83,83]"
  },
  {
   "text": "[-,0,0,0,11,31,31,31,43,57,63,74]"
  },
  {
   "text": "[-,0,0,0,0,7,18,22,22,25,30,41,46,52,61,61,61]"
  },
  {
   "text": "[-,0,0,26,26,65,81,81,84,84,84,84,84,85,85,85,85,85,85,92,92,92]"
  },
  {
   "text": "[-,0,0,0,0,0,11,13,32,34,48,58,58,63,63,75,75,75,80,83,83,83,83,83,83,83,83]"
  },
  {
   "text": "[-,0,0,0,0,0,17,21,39,70,86,86,86,86,86,86,86,88,88,88,88,88,88,88,88,88,88,88,88,88,88,88]"
  },
  {
   "text": "[-,0,0,32,59,59,63,63,63,64,68,88,88,88,88,88,88,88,88,88,88,88,90,92,92,92,92,92,92,92,92,92,92,92,92,92,92]"
  },
  {
   "text": "[-,0,0,0,0,3,22,22,52,52,52,61,72,72,72,72,72,72,72,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,81,82]"
  },
  {
   "text": "[-,0,19,19,53,53,93,93,93,93,93,93,93,94,95,95,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98,98]"
  },
  {
   "hash": "12y7lzg.juuy6i",
   "text": "[-,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, … (5,001 values)"
  },
  {
   "hash": "1n5t6vb.1tyzi49",
   "text": "[-,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, … (5,001 values)"
  },
  {
   "hash": "1o2ierr.1awzazv",
   "text": "[-,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, … (5,001 values)"
  }
 ]
},
({
  // a heap needs a few steps per call, so going through all the scores on every call is too slow
  limit: 500000,
  valid(c) {
    if (c[0][1] < 1 || c[0][1] > 1000) return "k must be from 1 to 1,000.";
    if (c.length > 5001) return "add can be called at most 5,000 times.";
    return c.slice(1).some((x) => x[1] < 1 || x[1] > 1000000) ? "Every score must be from 1 to 1,000,000." : null;
  },
  slow([[, k], ...adds]) { if (adds.length > 1000) return undefined; return ["-", ...adds.map((_, i) => String(adds.slice(0, i + 1).map((x) => x[1]).sort((a, b) => b - a)[k - 1] || 0))]; },
  tests(random) {
    const r = random(1504), make = (k, list) => [[["Cutoff", k], ...list.map((x) => ["add", x])]], t = (name, k, ...list) => [name, () => make(k, list)];
    return [
      t("No scores yet", 3), t("Only the best one", 1, 3, 9, 5, 12), t("Fewer scores than prizes", 5, 1, 2, 3), t("Exactly k scores", 3, 7, 9, 8), t("Better and better", 2, 1, 2, 3, 4, 5), t("Worse and worse", 2, 5, 4, 3, 2, 1), t("Equal scores", 2, 5, 5, 5, 6, 6), t("A new score equals the cutoff", 2, 5, 8, 5, 9), t("A late comeback", 3, 1, 1, 1, 50, 60, 70),
      ...Array.from({ length: 9 }, (_, i) => t(`Random, ${6 + 5 * i} scores`, r.int(1, 6), ...r.ints(6 + 5 * i, 1, 99))),
      ["Random, 5,000 scores, k = 1,000", () => make(1000, random(82).ints(5000, 1, 1000000))], ["5,000 scores, better and better", () => make(500, Array.from({ length: 5000 }, (_, i) => i + 1))], ["5,000 equal scores", () => make(100, new Array(5000).fill(7))],
    ];
  },
  growth: { note: "Here n is the number of calls, and k is n / 4. O(n log n) for all n calls together means O(log n) for each call.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [[["Cutoff", n / 4], ...r.ints(n, 1, 1000000).map((x) => ["add", x])]] },
}),
{"ref":[3266,7426,16642,36866,80898],"fast":"nlog"});

add({
 "id": "how-many-rooms",
 "title": "How Many Rooms?",
 "level": "hard",
 "uses": "Priority queue of end times",
 "goal": "O(n log n)",
 "sections": [
  "11.3 Removing the smallest",
  "11.6 Who is next?"
 ],
 "topics": [
  "Priority queue",
  "Intervals"
 ],
 "method": "countRooms",
 "returns": "int",
 "params": [
  {
   "name": "meetings",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>An office plans its meetings for the day. <code>meetings[i]</code> is <code>[start, end]</code>, and the meetings are <strong>sorted by their start</strong>.</p>\n<p>Two meetings that overlap can't be in the same room. A room is free again at the moment its meeting ends, so a meeting that starts exactly then can use it.</p>\n<p>Return the <strong>smallest number of rooms</strong> in which all the meetings can take place.</p>\n<p>Comparing all the pairs of meetings takes O(n²) time. Your method must run in <strong>O(n log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= meetings.length &lt;= 20,000</code></li><li><code>0 &lt;= start &lt; end &lt;= 1,000,000</code></li><li>The meetings are sorted by <code>start</code>.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Go through the meetings in the order in which they start. For each new meeting there are only two cases: there is a free room, or you need another one.</p>",
  "<p>You don't have to look at every room to find out if one is free. Which room is the first to be free again?</p>",
  "<p>Keep the end times of all the rooms in a priority queue. The smallest one is in front. If it is at or before the start of the new meeting, that room can be used again. What happens to its end time then?</p>",
  "<p>How many end times are in the queue when you're done?</p>"
 ],
 "examples": [
  {
   "input": [
    "[[0,30],[5,10],[10,20],[25,40]]"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The first meeting needs a room until 30. The other three can share a second one.</p>\n<svg class=\"fig\" viewBox=\"0 0 420 116\" role=\"img\" aria-label=\"A time line from 0 to 40. Room A has the meeting from 0 to 30. Room B has the meetings from 5 to 10, from 10 to 20 and from 25 to 40.\"><g class=\"blocks\"><rect x=\"60\" y=\"10\" width=\"255\" height=\"30\"/><rect x=\"103\" y=\"50\" width=\"41\" height=\"30\"/><rect x=\"146\" y=\"50\" width=\"83\" height=\"30\"/><rect x=\"273\" y=\"50\" width=\"127\" height=\"30\"/></g><g><text x=\"28\" y=\"30\">A</text><text x=\"28\" y=\"70\">B</text></g><g class=\"soft\"><text x=\"60\" y=\"104\">0</text><text x=\"145\" y=\"104\">10</text><text x=\"230\" y=\"104\">20</text><text x=\"315\" y=\"104\">30</text><text x=\"400\" y=\"104\">40</text></g></svg>"
  },
  {
   "input": [
    "[[1,5],[5,9]]"
   ],
   "want": {
    "text": "1"
   },
   "note": ""
  },
  {
   "input": [
    "[[1,10],[2,9],[3,8]]"
   ],
   "want": {
    "text": "3"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int countRooms(int[][] meetings) {\n        \n        return 0;\n    }\n}",
 "n": 55,
 "wants": [
  {
   "text": "1"
  },
  {
   "text": "1"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "2"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "4"
  },
  {
   "text": "9"
  },
  {
   "text": "4"
  },
  {
   "text": "7"
  },
  {
   "text": "8"
  },
  {
   "text": "11"
  },
  {
   "text": "11"
  },
  {
   "text": "11"
  },
  {
   "text": "11"
  },
  {
   "text": "14"
  },
  {
   "text": "77"
  },
  {
   "text": "13249"
  },
  {
   "text": "20000"
  }
 ]
},
({
  valid(m) {
    if (m.length < 1 || m.length > 20000) return "There must be from 1 to 20,000 meetings.";
    if (m.some((x) => x.length !== 2 || x[0] < 0 || x[1] > 1000000 || x[0] >= x[1])) return "Each meeting needs a start and an end from 0 to 1,000,000, and must end after it starts.";
    return m.some((x, i) => i > 0 && x[0] < m[i - 1][0]) ? "The meetings must be sorted by their start." : null;
  },
  slow(m) { if (m.length > 1500) return undefined; return Math.max(...m.map((x) => m.filter((y) => y[0] <= x[0] && y[1] > x[0]).length)); },
  tests(random) {
    const r = random(1505), day = (n, top, long, q) => Array.from({ length: n }, () => { const s = q.int(0, top); return [s, s + q.int(1, long)]; }).sort((a, b) => a[0] - b[0]);
    return [
      ["One meeting", [[3, 7]]], ["One after the other", [[1, 5], [5, 9], [9, 12]]], ["All at the same time", [[1, 9], [1, 9], [1, 9]]], ["One inside the other", [[1, 10], [2, 9], [3, 8]]], ["A long one and many short ones", [[0, 100], [1, 5], [6, 9], [20, 30], [40, 50]]], ["The shorter one ends first", [[0, 9], [1, 3], [4, 6], [5, 8]]], ["Rooms stay empty later", [[0, 5], [1, 6], [2, 7], [20, 30]]], ["Several rooms are free at once", [[0, 5], [0, 5], [5, 9], [6, 9], [7, 9]]],
      ...Array.from({ length: 11 }, (_, i) => [`Random, ${4 + 4 * i} meetings`, day(4 + 4 * i, 60, 25, r)]),
      ["Random, 20,000 short meetings", () => [day(20000, 990000, 5000, random(83))]], ["20,000 long meetings", () => [day(20000, 400000, 600000, random(84))]], ["20,000 meetings, all at once", () => [Array.from({ length: 20000 }, (_, i) => [i, 1000000 - i])]],
    ];
  },
  growth: { note: "Here n is the number of meetings, and many of them overlap.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [Array.from({ length: n }, (_, i) => [i, i + n / 2 + r.int(1, n)])] },
}),
{"ref":[2338,5204,11562,25313,55370],"fast":"nlog"});

(root.PROBLEMS = root.PROBLEMS || {})[11] = list;
})(typeof self !== "undefined" ? self : globalThis);

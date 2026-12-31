/* Made by author/build.js from author/chapter-12/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "missing-stickers",
 "title": "Missing Stickers",
 "level": "easy",
 "uses": "A set as a boolean array",
 "goal": "O(n)",
 "sections": [
  "12.1 In or not in",
  "12.2 The obvious way"
 ],
 "topics": [
  "Set",
  "Complement"
 ],
 "method": "missing",
 "returns": "ArrayList<Integer>",
 "params": [
  {
   "name": "stickers",
   "type": "int[]"
  },
  {
   "name": "n",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "Sorting isn't needed here, so Arrays.sort and the sorted parts of the Java library are off limits.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet",
    "PriorityQueue"
   ]
  }
 ],
 "html": "<p>A sticker album has places for the stickers <code>1</code> to <code>n</code>. The array <code>stickers</code> holds the numbers of the stickers you have. Some of them you may have <strong>more than once</strong>.</p>\n<p>Return the numbers that are <strong>still missing</strong>, from the smallest to the largest.</p>\n<p>Your method must run in <strong>O(n)</strong> time, where n is the number of places plus the number of stickers.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 20,000</code></li><li><code>0 &lt;= stickers.length &lt;= 20,000</code></li><li><code>1 &lt;= stickers[i] &lt;= n</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>For each number from 1 to n, you want to know one thing: do I have it or not? How can an array answer that in one step?</p>",
  "<p>A <code>boolean[]</code> with one entry for each number is a set. How long does it have to be, if the largest index should be n?</p>"
 ],
 "examples": [
  {
   "input": [
    "[3,1,3,6]",
    "6"
   ],
   "want": {
    "text": "[2,4,5]"
   },
   "note": ""
  },
  {
   "input": [
    "[2,1]",
    "2"
   ],
   "want": {
    "text": "[]"
   },
   "note": "<p>The album is complete.</p>"
  },
  {
   "input": [
    "[]",
    "3"
   ],
   "want": {
    "text": "[1,2,3]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public ArrayList<Integer> missing(int[] stickers, int n) {\n        \n        return new ArrayList<>();\n    }\n}",
 "n": 56,
 "wants": [
  {
   "text": "[1,2,3]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[1]"
  },
  {
   "text": "[3]"
  },
  {
   "text": "[1,3,4]"
  },
  {
   "text": "[1]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[3]"
  },
  {
   "text": "[2,3]"
  },
  {
   "text": "[2,3,9,10]"
  },
  {
   "text": "[1,3,4,13,14]"
  },
  {
   "text": "[2,5,6,9,13,16,17]"
  },
  {
   "text": "[1,2,3,6,7,10,11,17,18,20,23]"
  },
  {
   "text": "[5,8,10,11,13,16,24,25,26,28,30]"
  },
  {
   "text": "[1,4,9,10,13,14,19,20,21,22,29,33,35]"
  },
  {
   "text": "[5,6,7,9,10,16,19,21,26,27,28,29,31,32,36,39]"
  },
  {
   "text": "[3,6,7,10,13,18,20,24,25,27,28,30,31,32,33,39,40,43]"
  },
  {
   "hash": "zj5dxj.14aba8h",
   "text": "[4,6,11,20,23,24,29,30,32,33,35,40,41,42,49,51,55,56,61,63, … (7,367 values)"
  },
  {
   "text": "[12346]"
  }
 ]
},
({
  valid(s, n) {
    if (n < 1 || n > 20000) return "n must be from 1 to 20,000.";
    if (s.length > 20000) return "There can be at most 20,000 stickers.";
    return s.some((x) => x < 1 || x > n) ? "Every sticker must be from 1 to n." : null;
  },
  slow: (s, n) => { const have = new Set(s); return Array.from({ length: n }, (_, i) => i + 1).filter((x) => !have.has(x)); },
  tests(random) {
    const r = random(1601);
    return [
      ["No stickers", [], 3], ["Complete", [2, 1, 3], 3], ["The first one is missing", [2, 3], 3], ["The last one is missing", [1, 2], 3], ["The same sticker many times", [2, 2, 2, 2], 4], ["One place, empty", [], 1], ["One place, filled", [1, 1], 1], ["More stickers than places", [1, 2, 1, 2, 1, 2], 3],
      ...Array.from({ length: 9 }, (_, i) => { const n = 5 + 5 * i; return [`Random, ${n} places`, r.ints(n, 1, n), n]; }),
      ["Random, 20,000 places", () => [random(85).ints(20000, 1, 20000), 20000]], ["20,000 places, one is missing", () => [random(86).shuffle(Array.from({ length: 19999 }, (_, i) => (i < 12345 ? i + 1 : i + 2))), 20000]],
    ];
  },
  growth: { note: "Here n is the number of places, and also the number of stickers.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 1, n), n] },
}),
{"ref":[752,1502,3002,6002,12002],"fast":"n"});

add({
 "id": "the-largest-team",
 "title": "The Largest Team",
 "level": "easy",
 "uses": "Union-find array",
 "goal": "O(n)",
 "sections": [
  "12.3 Who is connected?",
  "12.4 Trees upside down"
 ],
 "topics": [
  "Union-find",
  "Representative"
 ],
 "method": "largestTeam",
 "returns": "int",
 "params": [
  {
   "name": "parent",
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
 "html": "<p>The players <code>0</code> to <code>n - 1</code> are divided into teams. The teams are stored as in union-find: <code>parent[i]</code> is the player that player <code>i</code> points to. A player who <strong>points to itself is the captain</strong> of a team. If you follow the arrows from any player, you get to the captain of that player's team.</p>\n<p>Return the <strong>number of players in the largest team</strong>.</p>\n<p>Nobody is more than 10 arrows away from the captain.</p>",
 "constraints": "<ul><li><code>1 &lt;= parent.length &lt;= 20,000</code></li><li><code>0 &lt;= parent[i] &lt; parent.length</code></li><li>Every way ends at a captain after at most 10 arrows.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Write a helper method that finds the captain of a player. How do you notice that you've arrived?</p>",
  "<p>Now count how many players each captain has. An array with one counter for each player is the simplest way.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,1,1,4,4,2]"
   ],
   "want": {
    "text": "4"
   },
   "note": "<p>Players 0, 1, 2 and 5 belong to captain 1. Player 5 points to 2, and 2 points to 1. Players 3 and 4 belong to captain 4.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 194 184\" style=\"max-width:204px\" role=\"img\" aria-label=\"Two trees with arrows that point up. 0 and 2 point to captain 1, 5 points to 2, and 3 points to captain 4.\"><path class=\"edge\" d=\"M27.1 79.6L41.6 48.2M42.4 58.4L41.6 48.2L33.3 54.2\"/><path class=\"edge\" d=\"M72.9 79.6L58.4 48.2M66.7 54.2L58.4 48.2L57.6 58.4\"/><path class=\"edge\" d=\"M80 143L80 115M85 124L80 115L75 124\"/><path class=\"edge\" d=\"M170 78L170 50M175 59L170 50L165 59\"/><g class=\"node\"><circle cx=\"20\" cy=\"95\" r=\"17\"/><text x=\"20\" y=\"100\">0</text></g><g class=\"node hot\"><circle cx=\"50\" cy=\"30\" r=\"17\"/><text x=\"50\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"80\" cy=\"95\" r=\"17\"/><text x=\"80\" y=\"100\">2</text></g><g class=\"node\"><circle cx=\"170\" cy=\"95\" r=\"17\"/><text x=\"170\" y=\"100\">3</text></g><g class=\"node hot\"><circle cx=\"170\" cy=\"30\" r=\"17\"/><text x=\"170\" y=\"35\">4</text></g><g class=\"node\"><circle cx=\"80\" cy=\"160\" r=\"17\"/><text x=\"80\" y=\"165\">5</text></g></svg>"
  },
  {
   "input": [
    "[0,1,2]"
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>Everyone is alone in a team.</p>"
  }
 ],
 "starter": "class Solution {\n    public int largestTeam(int[] parent) {\n        \n        return 0;\n    }\n}",
 "n": 57,
 "wants": [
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
   "text": "2"
  },
  {
   "text": "5"
  },
  {
   "text": "4"
  },
  {
   "text": "4"
  },
  {
   "text": "11"
  },
  {
   "text": "4"
  },
  {
   "text": "6"
  },
  {
   "text": "15"
  },
  {
   "text": "12"
  },
  {
   "text": "14"
  },
  {
   "text": "30"
  },
  {
   "text": "30"
  },
  {
   "text": "33"
  },
  {
   "text": "25"
  },
  {
   "text": "50"
  },
  {
   "text": "676"
  },
  {
   "text": "20000"
  }
 ]
},
({
  valid(p) {
    if (p.length < 1 || p.length > 20000) return "There must be from 1 to 20,000 players.";
    if (p.some((x) => x < 0 || x >= p.length)) return "Every parent must be a player from 0 to n - 1.";
    for (let i = 0; i < p.length; i++) { let x = i, k = 0; while (p[x] !== x && k <= 10) { x = p[x]; k++; } if (k > 10) return `From player ${i}, there is no captain within 10 arrows.`; }
    return null;
  },
  slow(p) { const c = new Map(); for (let x = 0; x < p.length; x++) { let y = x; while (p[y] !== y) y = p[y]; c.set(y, (c.get(y) || 0) + 1); } return Math.max(...c.values()); },
  tests(random) {
    const r = random(1602), make = (n, teams, q) => { const at = q.shuffle(Array.from({ length: n }, (_, i) => i)), p = new Array(n), d = new Array(n); at.forEach((x, i) => { if (i < teams) { p[x] = x; d[x] = 0; } else { let y; do { y = at[q.int(0, i - 1)]; } while (d[y] > 9); p[x] = y; d[x] = d[y] + 1; } }); return p; };
    return [
      ["One player", [0]], ["Everyone alone", [0, 1, 2, 3]], ["One team", [2, 2, 2, 2]], ["Two teams of the same size", [0, 0, 2, 2]], ["A chain", [1, 2, 3, 4, 4]], ["The captain has the highest number", [3, 3, 3, 3, 4]], ["The largest team is deep, not wide", [1, 2, 3, 3, 4, 4, 4]], ["A chain of 10 arrows", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${5 + 5 * i} players`, make(5 + 5 * i, 1 + r.int(0, 3), r)]),
      ["Random, 20,000 players, 100 teams", () => [make(20000, 100, random(87))]], ["20,000 players, one team", () => [make(20000, 1, random(88))]],
    ];
  },
  growth: { note: "Here n is the number of players.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => [Array.from({ length: n }, (_, i) => (i < 5 ? i : i < 50 ? i % 5 : 5 + (i % 45)))] },
}),
{"ref":[1196,2446,4946,9946,19946],"fast":"n"});

add({
 "id": "the-useless-cable",
 "title": "The Useless Cable",
 "level": "medium",
 "uses": "Union-find",
 "goal": "O(n log n)",
 "sections": [
  "12.3 Who is connected?",
  "12.5 Keep the trees flat",
  "12.7 The whole class"
 ],
 "topics": [
  "Union-find",
  "Connected"
 ],
 "method": "firstUseless",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "cables",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>There are <code>n</code> computers, numbered from <code>0</code> to <code>n - 1</code>. They get connected by cables, one after the other. <code>cables[i]</code> is <code>[a, b]</code>: a cable between the computers <code>a</code> and <code>b</code>.</p>\n<p>A cable is <strong>useless</strong> if its two computers were <strong>already connected before</strong>, directly or through other computers.</p>\n<p>Return the <strong>index of the first useless cable</strong>. If there is none, return <code>-1</code>.</p>\n<p>Searching through the whole network for every cable is too slow. Your method must run in <strong>O(n log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 20,000</code></li><li><code>0 &lt;= cables.length &lt;= 20,000</code></li><li><code>0 &lt;= a, b &lt; n</code>, and <code>a</code> and <code>b</code> are different.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Think of groups: two computers are in the same group if they are connected. What does a useful cable do with two groups? And a useless one?</p>",
  "<p>Union-find does exactly what you need: <code>find</code> tells you the group of a computer, and <code>union</code> joins two groups. You have to write it yourself, as a second class or as methods of <code>Solution</code>.</p>",
  "<p>Is it still too slow? Then the trees are probably too tall. Always hang the smaller tree below the larger one, or let the nodes on a path point closer to the root.</p>"
 ],
 "examples": [
  {
   "input": [
    "5",
    "[[0,1],[3,4],[1,2],[0,2],[2,3]]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>Computers 0 and 2 are already connected through computer 1. So the cable with index 3 is useless.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 224 134\" style=\"max-width:235px\" role=\"img\" aria-label=\"Five computers. Cables connect 0 and 1, 3 and 4, and 1 and 2. The cable between 0 and 2 is marked.\"><path class=\"edge\" d=\"M47 30L113 30\"/><path class=\"edge\" d=\"M200 93L200 47\"/><path class=\"edge\" d=\"M121 44.4L89 95.6\"/><path class=\"edge hot\" d=\"M39 44.4L71 95.6\"/><g class=\"node\"><circle cx=\"30\" cy=\"30\" r=\"17\"/><text x=\"30\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"130\" cy=\"30\" r=\"17\"/><text x=\"130\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"80\" cy=\"110\" r=\"17\"/><text x=\"80\" y=\"115\">2</text></g><g class=\"node\"><circle cx=\"200\" cy=\"110\" r=\"17\"/><text x=\"200\" y=\"115\">3</text></g><g class=\"node\"><circle cx=\"200\" cy=\"30\" r=\"17\"/><text x=\"200\" y=\"35\">4</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[0,1],[1,2]]"
   ],
   "want": {
    "text": "-1"
   },
   "note": ""
  },
  {
   "input": [
    "2",
    "[[0,1],[1,0]]"
   ],
   "want": {
    "text": "1"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int firstUseless(int n, int[][] cables) {\n        \n        return 0;\n    }\n}",
 "n": 58,
 "wants": [
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "1"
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
   "text": "-1"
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
   "text": "7"
  },
  {
   "text": "5"
  },
  {
   "text": "12"
  },
  {
   "text": "15"
  },
  {
   "text": "23"
  },
  {
   "text": "13"
  },
  {
   "text": "18"
  },
  {
   "text": "21"
  },
  {
   "text": "-1"
  },
  {
   "text": "19999"
  },
  {
   "text": "19999"
  },
  {
   "text": "19999"
  }
 ]
},
({
  valid(n, c) {
    if (n < 1 || n > 20000) return "n must be from 1 to 20,000.";
    if (c.length > 20000) return "There can be at most 20,000 cables.";
    return c.some((x) => x.length !== 2 || x[0] === x[1] || x.some((y) => y < 0 || y >= n)) ? "Each cable needs two different computers from 0 to n - 1." : null;
  },
  slow(n, c) { if (n > 2000) return undefined; const g = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < c.length; i++) { const a = g[c[i][0]], b = g[c[i][1]]; if (a === b) return i; g.forEach((x, k) => { if (x === a) g[k] = b; }); } return -1; },
  tests(random) {
    const r = random(1603), tree = (n, q) => q.shuffle(Array.from({ length: n - 1 }, (_, i) => (q.next() < 0.5 ? [i + 1, q.int(0, i)] : [q.int(0, i), i + 1]))), some = (n, m, q) => Array.from({ length: m }, () => { const a = q.int(0, n - 1); return [a, (a + q.int(1, n - 1)) % n]; });
    return [
      ["One computer, no cable", 1, []], ["No cables", 5, []], ["One cable", 2, [[0, 1]]], ["The same cable twice", 2, [[0, 1], [0, 1]]], ["The same cable, the other way round", 2, [[0, 1], [1, 0]]], ["A triangle", 3, [[0, 1], [1, 2], [2, 0]]], ["A square", 4, [[0, 1], [1, 2], [2, 3], [3, 0]]], ["Two groups are joined", 4, [[0, 1], [2, 3], [1, 2]]], ["Two groups are joined twice", 4, [[0, 1], [2, 3], [1, 2], [0, 3]]], ["Useless in a second group", 5, [[0, 1], [2, 3], [3, 4], [2, 4]]],
      ...Array.from({ length: 10 }, (_, i) => { const n = 5 + 4 * i; return [`Random, ${n} computers`, n, some(n, n, r)]; }),
      ["20,000 computers, no useless cable", () => [20000, tree(20000, random(89))]], ["20,000 computers, the last cable is useless", () => [20000, [...tree(20000, random(90)), [123, 19000]]]], ["Computer 0 gets every cable", () => [20000, [...Array.from({ length: 19999 }, (_, i) => [0, i + 1]), [5, 6]]]], ["Every cable goes to computer 0", () => [20000, [...Array.from({ length: 19999 }, (_, i) => [i + 1, 0]), [5, 6]]]],
    ];
  },
  growth: { note: "Here n is the number of computers, and there are n − 1 cables.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [n, Array.from({ length: n - 1 }, (_, i) => [r.int(0, i), i + 1])] },
}),
{"ref":[1990,3990,7988,15988,31983],"fast":"nlog"});

add({
 "id": "friend-groups",
 "title": "Friend Groups",
 "level": "medium",
 "uses": "Union-find with sizes",
 "goal": "O(log n) per call",
 "sections": [
  "12.5 Keep the trees flat",
  "12.7 The whole class"
 ],
 "topics": [
  "Union-find",
  "Class design"
 ],
 "design": {
  "name": "FriendGroups",
  "params": [
   {
    "name": "n",
    "type": "int"
   }
  ],
  "methods": [
   {
    "returns": "void",
    "name": "befriend",
    "params": [
     {
      "name": "a",
      "type": "int"
     },
     {
      "name": "b",
      "type": "int"
     }
    ]
   },
   {
    "returns": "int",
    "name": "groupSize",
    "params": [
     {
      "name": "a",
      "type": "int"
     }
    ]
   }
  ]
 },
 "method": "FriendGroups",
 "returns": "results",
 "params": [
  {
   "name": "calls",
   "type": "calls"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>In a social network, two people belong to the same group if they are friends, or if a chain of friends connects them. Write the class <code>FriendGroups</code>:</p>\n<ul><li><code>FriendGroups(int n)</code> creates a network with the people <code>0</code> to <code>n - 1</code>. In the beginning, nobody has a friend, so everyone is a group of 1.</li><li><code>void befriend(int a, int b)</code> makes <code>a</code> and <code>b</code> friends.</li><li><code>int groupSize(int a)</code> returns the <strong>number of people in the group of <code>a</code></strong>, including <code>a</code>.</li></ul>\n<p>Each call must run in <strong>O(log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= a, b &lt; n</code></li><li>There are at most <code>20,000</code> calls.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Start with a normal union-find: an array <code>parent</code>, and a method that finds the representative. Where could you write down the size of a group?</p>",
  "<p>It's enough if the number is right for the representative. What has to happen to it when two groups are joined?</p>",
  "<p>What if both people are in the same group already? Make sure that you don't count anyone twice.</p>"
 ],
 "examples": [
  {
   "input": [
    "FriendGroups(6), befriend(0, 1), befriend(2, 3), groupSize(1), befriend(1, 2), groupSize(0), groupSize(5)"
   ],
   "want": {
    "text": "[-,-,-,2,-,4,1]"
   },
   "note": "<p>When 1 and 2 become friends, their two groups turn into one with 4 people.</p>"
  },
  {
   "input": [
    "FriendGroups(2), befriend(0, 1), befriend(1, 0), groupSize(0)"
   ],
   "want": {
    "text": "[-,-,-,2]"
   },
   "note": "<p>They were friends already, so nothing changes.</p>"
  }
 ],
 "starter": "class FriendGroups {\n    \n\n    public FriendGroups(int n) {\n        \n    }\n\n    public void befriend(int a, int b) {\n        \n    }\n\n    public int groupSize(int a) {\n        \n        return 0;\n    }\n}",
 "n": 59,
 "wants": [
  {
   "text": "[-,1,1]"
  },
  {
   "text": "[-,-,2,2,1]"
  },
  {
   "text": "[-,-,-,2]"
  },
  {
   "text": "[-,-,-,3]"
  },
  {
   "text": "[-,-,-,-,3]"
  },
  {
   "text": "[-,-,1]"
  },
  {
   "text": "[-,-,-,-,4,4,1]"
  },
  {
   "text": "[-,-,-,-,-,5,5,1]"
  },
  {
   "text": "[-,1]"
  },
  {
   "text": "[-,-,-,-,-,3,1,-,-]"
  },
  {
   "text": "[-,-,-,1,1,-,-,-,-,5,-,-,-,5,5]"
  },
  {
   "text": "[-,-,-,-,-,-,-,-,2,-,-,4,-,6,6,-,-,-,-,-,-]"
  },
  {
   "text": "[-,1,-,1,-,-,-,2,-,-,-,1,2,-,7,7,7,7,-,9,-,10,10,-,-,-,-]"
  },
  {
   "text": "[-,1,-,2,1,-,-,-,-,4,1,-,3,2,-,-,-,-,6,6,4,-,6,-,-,5,-,5,5,6,5,-,-]"
  },
  {
   "text": "[-,-,-,-,-,-,-,1,-,-,-,-,-,-,-,-,-,-,13,13,13,-,-,-,-,-,-,-,-,-,14,-,-,-,-,14,14,-,-]"
  },
  {
   "text": "[-,1,-,-,-,1,-,1,-,-,-,4,-,3,-,-,1,-,-,2,9,2,9,2,-,9,9,1,-,-,-,1,-,12,-,-,1,14,-,14,14,14,-,-,14]"
  },
  {
   "text": "[-,-,1,1,-,2,1,-,-,2,-,3,1,-,-,-,2,1,-,2,-,-,-,-,-,-,-,3,-,11,-,-,-,-,-,-,16,1,-,-,-,-,-,-,-,-,18,-,18,18,-]"
  },
  {
   "text": "[-,1,-,-,-,-,2,-,-,2,-,-,-,2,-,-,-,-,-,1,-,2,-,-,-,-,16,16,-,-,-,16,16,16,-,16,-,-,-,-,-,19,-,19,19,-,-,19,-,-,-,-,19,-,19,19,-]"
  },
  {
   "text": "[-,-,1,-,-,-,-,-,-,-,-,-,2,1,6,-,2,2,-,1,-,-,-,1,-,1,1,1,10,-,-,-,-,-,-,18,-,18,-,18,18,-,-,-,19,19,-,-,-,1,-,-,-,-,21,21,21,21,-,21,-,-,-]"
  },
  {
   "hash": "5c8e4s.198gw5u",
   "text": "[-,1,1,1,-,1,-,1,-,-,-,-,1,-,-,1,-,1,-,1,-,1,1,-,-,-,-,-,-, … (20,001 values)"
  },
  {
   "hash": "1gprwyc.2acw7f",
   "text": "[-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-, … (19,999 values)"
  },
  {
   "hash": "1gprwyc.2acw7f",
   "text": "[-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-,-, … (19,999 values)"
  }
 ]
},
({
  valid(c) {
    const n = c[0][1];
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (c.length > 20001) return "There can be at most 20,000 calls.";
    return c.slice(1).some((x) => x.slice(1).some((y) => y < 0 || y >= n)) ? "Every person must be from 0 to n - 1." : null;
  },
  slow(c) { const n = c[0][1]; if (n > 1000) return undefined; const g = Array.from({ length: n }, (_, i) => i); return c.map(([m, a, b]) => { if (m === "groupSize") return String(g.filter((x) => x === g[a]).length); if (m === "befriend") { const from = g[a], to = g[b]; g.forEach((x, i) => { if (x === from) g[i] = to; }); } return "-"; }); },
  tests(random) {
    const r = random(1604), t = (name, n, ...list) => [name, [["FriendGroups", n], ...list.map((x) => (Array.isArray(x) ? ["befriend", ...x] : ["groupSize", x]))]];
    const mix = (n, m, q) => [["FriendGroups", n], ...Array.from({ length: m }, () => (q.next() < 0.6 ? ["befriend", q.int(0, n - 1), q.int(0, n - 1)] : ["groupSize", q.int(0, n - 1)]))];
    return [
      t("Nobody has a friend", 3, 0, 2), t("Two friends", 3, [0, 1], 0, 1, 2), t("The same friends twice", 2, [0, 1], [0, 1], 0), t("A friend of a friend", 3, [0, 1], [1, 2], 0), t("Friends in a circle", 3, [0, 1], [1, 2], [2, 0], 1), t("Someone befriends themselves", 2, [1, 1], 1), t("Two groups are joined", 6, [0, 1], [2, 3], [1, 2], 0, 3, 5), t("A large and a small group", 6, [0, 1], [0, 2], [0, 3], [4, 0], 4, 0, 5), t("Only one person", 1, 0),
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${8 + 6 * i} calls`, mix(4 + 2 * i, 8 + 6 * i, r)]),
      ["Random, 10,000 people, 20,000 calls", () => [mix(10000, 20000, random(91))]], ["Everyone befriends person 0", () => [[["FriendGroups", 10000], ...Array.from({ length: 9999 }, (_, i) => ["befriend", 0, i + 1]), ...Array.from({ length: 9999 }, (_, i) => ["groupSize", i])]]], ["Person 0 is befriended by everyone", () => [[["FriendGroups", 10000], ...Array.from({ length: 9999 }, (_, i) => ["befriend", i + 1, 0]), ...Array.from({ length: 9999 }, (_, i) => ["groupSize", i])]]],
    ];
  },
  growth: { note: "Here n is the number of people, and there are 2n calls.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [[["FriendGroups", n], ...Array.from({ length: n }, () => ["befriend", r.int(0, n - 1), r.int(0, n - 1)]), ...Array.from({ length: n }, (_, i) => ["groupSize", i])]] },
}),
{"ref":[2454,4952,9894,19741,39527],"fast":"nlog"});

add({
 "id": "move-the-cables",
 "title": "Move the Cables",
 "level": "hard",
 "uses": "Union-find",
 "goal": "O(n log n)",
 "sections": [
  "12.3 Who is connected?",
  "12.5 Keep the trees flat",
  "12.7 The whole class"
 ],
 "topics": [
  "Union-find",
  "Counting groups"
 ],
 "method": "cablesToMove",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "cables",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>There are <code>n</code> computers, numbered from <code>0</code> to <code>n - 1</code>. <code>cables[i]</code> is <code>[a, b]</code>: a cable between the computers <code>a</code> and <code>b</code>. Two computers are connected if there is a way from one to the other along the cables.</p>\n<p>You want <strong>all the computers to be connected</strong>, but you have no money for new cables. You can only pull out a cable and plug it in between two other computers.</p>\n<p>Return the <strong>smallest number of cables you have to move</strong>. If it can't be done, return <code>-1</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= cables.length &lt;= 20,000</code></li><li><code>0 &lt;= a, b &lt; n</code>, and <code>a</code> and <code>b</code> are different. Two computers can have several cables between them.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>How many cables do you need at least to connect n computers? When can you say at once that it's impossible?</p>",
  "<p>How many separate groups are there in the first example? Every cable that you move can join two of them.</p>",
  "<p>So you have to count the groups. Start with n groups. What happens to this number when a cable joins two different groups?</p>",
  "<p>If there are enough cables in total, there are always enough useless ones to move. Can you see why?</p>"
 ],
 "examples": [
  {
   "input": [
    "5",
    "[[0,1],[1,2],[2,0],[3,4]]"
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>Pull out one cable of the triangle, and use it to connect computer 0 with computer 3.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 234 134\" style=\"max-width:246px\" role=\"img\" aria-label=\"Computers 0, 1 and 2 form a triangle. Computers 3 and 4 have a cable of their own. The cable between 2 and 0 is marked.\"><path class=\"edge\" d=\"M47 30L113 30\"/><path class=\"edge\" d=\"M121 44.4L89 95.6\"/><path class=\"edge hot\" d=\"M71 95.6L39 44.4\"/><path class=\"edge\" d=\"M210 47L210 93\"/><g class=\"node\"><circle cx=\"30\" cy=\"30\" r=\"17\"/><text x=\"30\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"130\" cy=\"30\" r=\"17\"/><text x=\"130\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"80\" cy=\"110\" r=\"17\"/><text x=\"80\" y=\"115\">2</text></g><g class=\"node\"><circle cx=\"210\" cy=\"30\" r=\"17\"/><text x=\"210\" y=\"35\">3</text></g><g class=\"node\"><circle cx=\"210\" cy=\"110\" r=\"17\"/><text x=\"210\" y=\"115\">4</text></g></svg>"
  },
  {
   "input": [
    "5",
    "[[0,1],[2,3]]"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>Two cables can't connect five computers, however you place them.</p>"
  },
  {
   "input": [
    "3",
    "[[0,1],[1,2]]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int cablesToMove(int n, int[][] cables) {\n        \n        return 0;\n    }\n}",
 "n": 60,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "-1"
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
   "text": "1"
  },
  {
   "text": "2"
  },
  {
   "text": "-1"
  },
  {
   "text": "2"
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
   "text": "1"
  },
  {
   "text": "1"
  },
  {
   "text": "-1"
  },
  {
   "text": "3"
  },
  {
   "text": "4"
  },
  {
   "text": "6"
  },
  {
   "text": "5"
  },
  {
   "text": "7"
  },
  {
   "text": "1011"
  },
  {
   "text": "5002"
  },
  {
   "text": "-1"
  },
  {
   "text": "0"
  }
 ]
},
({
  valid(n, c) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (c.length > 20000) return "There can be at most 20,000 cables.";
    return c.some((x) => x.length !== 2 || x[0] === x[1] || x.some((y) => y < 0 || y >= n)) ? "Each cable needs two different computers from 0 to n - 1." : null;
  },
  slow(n, c) { if (n > 1500) return undefined; if (c.length < n - 1) return -1; const next = Array.from({ length: n }, () => []), seen = new Set(); for (const [a, b] of c) { next[a].push(b); next[b].push(a); } let groups = 0; for (let i = 0; i < n; i++) { if (seen.has(i)) continue; groups++; const go = [i]; seen.add(i); while (go.length) for (const y of next[go.pop()]) if (!seen.has(y)) { seen.add(y); go.push(y); } } return groups - 1; },
  tests(random) {
    const r = random(1605), some = (n, m, q, top = n) => Array.from({ length: m }, () => { const a = q.int(0, top - 1); return [a, (a + q.int(1, top - 1)) % top]; });
    return [
      ["One computer", 1, []], ["Two computers, no cable", 2, []], ["Two computers, one cable", 2, [[0, 1]]], ["Connected already", 4, [[0, 1], [1, 2], [2, 3]]], ["Connected, with a cable too many", 3, [[0, 1], [1, 2], [2, 0]]], ["One computer is alone", 4, [[0, 1], [1, 2], [2, 0]]], ["The same cable three times", 4, [[0, 1], [0, 1], [0, 1]]], ["One cable is missing", 4, [[0, 1], [0, 1]]], ["Three groups", 6, [[0, 1], [0, 1], [2, 3], [2, 3], [4, 5]]], ["Many computers are alone", 7, [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]],
      ...Array.from({ length: 11 }, (_, i) => { const n = 5 + 4 * i; return [`Random, ${n} computers`, n, some(n, n + r.int(-2, 6), r)]; }),
      ["Random, 10,000 computers", () => [10000, some(10000, 12000, random(92))]], ["10,000 computers, half of them are alone", () => [10000, some(10000, 20000, random(93), 5000)]], ["10,000 computers, one cable is missing", () => [10000, some(10000, 9998, random(94))]], ["All the cables are at computer 0", () => [10000, Array.from({ length: 9999 }, (_, i) => [0, i + 1])]],
    ];
  },
  growth: { note: "Here n is the number of computers, and there are 2n cables.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [n, Array.from({ length: 2 * n }, () => { const a = r.int(0, n - 1); return [a, (a + r.int(1, n - 1)) % n]; })] },
}),
{"ref":[3463,6931,13890,27805,55590],"fast":"nlog"});

(root.PROBLEMS = root.PROBLEMS || {})[12] = list;
})(typeof self !== "undefined" ? self : globalThis);

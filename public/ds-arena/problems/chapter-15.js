/* Made by author/build.js from author/chapter-15/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "one-stop",
 "title": "One Stop",
 "level": "easy",
 "uses": "Weighted directed graph as a matrix",
 "goal": "O(n)",
 "sections": [
  "15.1 The best tree isn't the best way",
  "15.2 One small improvement at a time"
 ],
 "topics": [
  "Weighted graph",
  "Matrix"
 ],
 "method": "oneStop",
 "returns": "int",
 "params": [
  {
   "name": "price",
   "type": "int[][]"
  },
  {
   "name": "from",
   "type": "int"
  },
  {
   "name": "to",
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
 "html": "<p>The table <code>price</code> holds the prices of all direct flights: <code>price[a][b]</code> is the price of the flight from city <code>a</code> to city <code>b</code>, or <code>-1</code> if there is no such flight. The way back can have a different price.</p>\n<p>You want to fly from the city <code>from</code> to the city <code>to</code>, with <strong>exactly one stop</strong> in another city.</p>\n<p>Return the lowest price for such a trip, or <code>-1</code> if there is none. The direct flight doesn't count, even if it is cheaper.</p>",
 "constraints": "<ul><li>There are from <code>2</code> to <code>300</code> cities.</li><li>Each price is <code>-1</code> or from <code>1</code> to <code>1,000</code>, and <code>price[a][a]</code> is always <code>-1</code>.</li><li><code>from</code> and <code>to</code> are different.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Which flights do you need for a stop in city <code>c</code>? Both of them have to exist.</p>",
  "<p>Try every city as the stop, and keep the lowest price. You only need one row and one column of the table.</p>"
 ],
 "examples": [
  {
   "input": [
    "[[-1,2,7,9],[-1,-1,-1,6],[-1,-1,-1,3],[-1,-1,-1,-1]]",
    "0",
    "3"
   ],
   "want": {
    "text": "8"
   },
   "note": "<p>The trip through city 1 costs 2 + 6 = 8, and the one through city 2 costs 7 + 3 = 10.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 274 159\" style=\"max-width:288px\" role=\"img\" aria-label=\"City 0 has flights to 1 for 2, to 2 for 7 and to 3 for 9. City 1 has a flight to 3 for 6, and city 2 one for 3. The trip 0, 1, 3 is marked.\"><path class=\"edge hot\" d=\"M45.2 72.4L122.1 33.9M116.3 42.4L122.1 33.9L111.8 33.5\"/><path class=\"edge hot\" d=\"M155.2 32.6L232.1 71.1M221.8 71.5L232.1 71.1L226.3 62.6\"/><path class=\"edge\" d=\"M45.2 87.6L122.1 126.1M111.8 126.5L122.1 126.1L116.3 117.6\"/><path class=\"edge\" d=\"M155.2 127.4L232.1 88.9M226.3 97.4L232.1 88.9L221.8 88.5\"/><path class=\"edge\" d=\"M47 80L230 80M221 85L230 80L221 75\"/><g class=\"tag\"><rect x=\"76.5\" y=\"42.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"85\" y=\"57.5\">2</text></g><g class=\"tag\"><rect x=\"186.5\" y=\"42.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"195\" y=\"57.5\">6</text></g><g class=\"tag\"><rect x=\"76.5\" y=\"97.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"85\" y=\"112.5\">7</text></g><g class=\"tag\"><rect x=\"186.5\" y=\"97.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"195\" y=\"112.5\">3</text></g><g class=\"tag\"><rect x=\"131.5\" y=\"70\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"140\" y=\"85\">9</text></g><g class=\"node\"><circle cx=\"30\" cy=\"80\" r=\"17\"/><text x=\"30\" y=\"85\">0</text></g><g class=\"node hot\"><circle cx=\"140\" cy=\"25\" r=\"17\"/><text x=\"140\" y=\"30\">1</text></g><g class=\"node\"><circle cx=\"140\" cy=\"135\" r=\"17\"/><text x=\"140\" y=\"140\">2</text></g><g class=\"node\"><circle cx=\"250\" cy=\"80\" r=\"17\"/><text x=\"250\" y=\"85\">3</text></g></svg>"
  },
  {
   "input": [
    "[[-1,5],[5,-1]]",
    "0",
    "1"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>There is no other city for a stop.</p>"
  }
 ],
 "starter": "class Solution {\n    public int oneStop(int[][] price, int from, int to) {\n        \n        return 0;\n    }\n}",
 "n": 71,
 "wants": [
  {
   "text": "-1"
  },
  {
   "text": "2"
  },
  {
   "text": "-1"
  },
  {
   "text": "10"
  },
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "20"
  },
  {
   "text": "7"
  },
  {
   "text": "-1"
  },
  {
   "text": "889"
  },
  {
   "text": "-1"
  },
  {
   "text": "985"
  },
  {
   "text": "1012"
  },
  {
   "text": "569"
  },
  {
   "text": "482"
  },
  {
   "text": "493"
  },
  {
   "text": "446"
  },
  {
   "text": "693"
  },
  {
   "text": "94"
  },
  {
   "text": "-1"
  }
 ]
},
({
  valid(p, a, b) {
    const n = p.length;
    if (n < 2 || n > 300 || p.some((x) => x.length !== n)) return "The table needs from 2 to 300 cities, with a row and a column for each.";
    if (p.some((x, i) => x.some((v, j) => (i === j ? v !== -1 : v !== -1 && (v < 1 || v > 1000))))) return "Each price must be -1 or from 1 to 1,000, and price[a][a] must be -1.";
    return a < 0 || b < 0 || a >= n || b >= n || a === b ? "from and to must be two different cities." : null;
  },
  slow(p, a, b) { const all = p.map((_, c) => (p[a][c] < 0 || p[c][b] < 0 ? Infinity : p[a][c] + p[c][b])), m = Math.min(...all); return m === Infinity ? -1 : m; },
  tests(random) {
    const r = random(1901), make = (n, q, chance) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i !== j && q.next() < chance ? q.int(1, 1000) : -1)));
    return [
      ["Two cities", [[-1, 5], [5, -1]], 0, 1], ["One possible stop", [[-1, 1, -1], [-1, -1, 1], [-1, -1, -1]], 0, 2], ["Only the direct flight", [[-1, -1, 4], [-1, -1, -1], [-1, -1, -1]], 0, 2], ["The direct flight is cheaper", [[-1, 5, 1], [-1, -1, 5], [-1, -1, -1]], 0, 2], ["The way out exists, but not the way on", [[-1, 5, -1], [-1, -1, -1], [-1, -1, -1]], 0, 2], ["Only the way back", [[-1, -1, -1], [1, -1, -1], [-1, 1, -1]], 0, 2], ["A cheap first flight isn't everything", [[-1, 1, 10, -1], [-1, -1, -1, 90], [-1, -1, -1, 10], [-1, -1, -1, -1]], 0, 3], ["From the last city to the first one", [[-1, -1, -1], [4, -1, -1], [-1, 3, -1]], 2, 0],
      ...Array.from({ length: 10 }, (_, i) => { const n = 4 + 2 * i, a = r.int(0, n - 1); return [`Random, ${n} cities`, make(n, r, i % 2 ? 0.7 : 0.35), a, (a + r.int(1, n - 1)) % n]; }),
      ["Random, 300 cities", () => [make(300, random(120), 0.5), 0, 299]], ["300 cities, hardly any flights", () => [make(300, random(121), 0.01), 5, 7]],
    ];
  },
  growth: { note: "Here n is the number of cities.", sizes: [20, 40, 80, 160, 320], args: (n, r) => [Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? -1 : r.int(1, 1000)))), 0, 1] },
}),
{"ref":[21,41,81,161,321],"fast":"n"});

add({
 "id": "across-the-rocks",
 "title": "Across the Rocks",
 "level": "easy",
 "uses": "Array of distances",
 "goal": "O(n)",
 "sections": [
  "15.2 One small improvement at a time"
 ],
 "topics": [
  "Shortest path",
  "Relaxing an edge"
 ],
 "method": "leastEffort",
 "returns": "int",
 "params": [
  {
   "name": "heights",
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
 "html": "<p>A goat stands on the first of several rocks in a row and wants to get to the last one. <code>heights[i]</code> is the height of rock <code>i</code>.</p>\n<p>From any rock, the goat can jump to the <strong>next rock</strong>, or <strong>over one rock</strong> to the one after it. A jump takes as much effort as the <strong>difference in height</strong> between the two rocks, up or down.</p>\n<p>Return the <strong>smallest total effort</strong> that gets the goat to the last rock.</p>",
 "constraints": "<ul><li><code>1 &lt;= heights.length &lt;= 10,000</code></li><li><code>1 &lt;= heights[i] &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>The rocks are the vertices of a graph. Two edges lead out of each rock, except for the last ones. What are their weights?</p>",
  "<p>Use an array <code>effort</code>, where <code>effort[i]</code> is the smallest effort to get to rock <code>i</code>. From which rocks can the goat come?</p>",
  "<p>All the edges go to the right. So if you go through the rocks from left to right, <code>effort[i - 1]</code> and <code>effort[i - 2]</code> are final when you need them.</p>"
 ],
 "examples": [
  {
   "input": [
    "[10,30,15,20]"
   ],
   "want": {
    "text": "10"
   },
   "note": "<p>The goat jumps over the high rock, from 10 to 15, and then on to 20. That's an effort of 5 + 5.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 324 134\" style=\"max-width:340px\" role=\"img\" aria-label=\"Four rocks with the heights 10, 30, 15 and 20. The jumps from 10 to 15 and from 15 to 20 are marked.\"><path class=\"edge\" d=\"M42.7 98.7L107.3 41.3\"/><path class=\"edge\" d=\"M133.8 40L196.2 85\"/><path class=\"edge hot\" d=\"M226.6 91.3L283.4 78.7\"/><path class=\"edge hot\" d=\"M46.9 108.6L193.1 96.4\"/><path class=\"edge\" d=\"M136.5 34.1L283.5 70.9\"/><g class=\"tag\"><rect x=\"62\" y=\"60\" width=\"26\" height=\"20\" rx=\"4\"/><text x=\"75\" y=\"75\">20</text></g><g class=\"tag\"><rect x=\"152\" y=\"52.5\" width=\"26\" height=\"20\" rx=\"4\"/><text x=\"165\" y=\"67.5\">15</text></g><g class=\"tag\"><rect x=\"246.5\" y=\"75\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"255\" y=\"90\">5</text></g><g class=\"tag\"><rect x=\"111.5\" y=\"92.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"120\" y=\"107.5\">5</text></g><g class=\"tag\"><rect x=\"197\" y=\"42.5\" width=\"26\" height=\"20\" rx=\"4\"/><text x=\"210\" y=\"57.5\">10</text></g><g class=\"node hot\"><circle cx=\"30\" cy=\"110\" r=\"17\"/><text x=\"30\" y=\"115\">10</text></g><g class=\"node hot\"><circle cx=\"210\" cy=\"95\" r=\"17\"/><text x=\"210\" y=\"100\">15</text></g><g class=\"node hot\"><circle cx=\"300\" cy=\"75\" r=\"17\"/><text x=\"300\" y=\"80\">20</text></g><g class=\"node\"><circle cx=\"120\" cy=\"30\" r=\"17\"/><text x=\"120\" y=\"35\">30</text></g></svg>"
  },
  {
   "input": [
    "[10,50,10]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  },
  {
   "input": [
    "[7]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The goat is there already.</p>"
  }
 ],
 "starter": "class Solution {\n    public int leastEffort(int[] heights) {\n        \n        return 0;\n    }\n}",
 "n": 72,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "0"
  },
  {
   "text": "0"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "20"
  },
  {
   "text": "8"
  },
  {
   "text": "38"
  },
  {
   "text": "28"
  },
  {
   "text": "35"
  },
  {
   "text": "75"
  },
  {
   "text": "50"
  },
  {
   "text": "113"
  },
  {
   "text": "85"
  },
  {
   "text": "98"
  },
  {
   "text": "99"
  },
  {
   "text": "112"
  },
  {
   "text": "138"
  },
  {
   "text": "114842"
  },
  {
   "text": "1187227"
  }
 ]
},
({
  valid(h) { return h.length < 1 || h.length > 10000 ? "There must be from 1 to 10,000 rocks." : h.some((x) => x < 1 || x > 1000) ? "Every height must be from 1 to 1,000." : null; },
  slow(h) { if (h.length > 22) return undefined; const go = (i) => (i === 0 ? 0 : Math.min(go(i - 1) + Math.abs(h[i] - h[i - 1]), i > 1 ? go(i - 2) + Math.abs(h[i] - h[i - 2]) : Infinity)); return go(h.length - 1); },
  tests(random) {
    const r = random(1902);
    return [
      ["One rock", [7]], ["Two rocks", [7, 12]], ["Two rocks, going down", [12, 7]], ["Over a high rock", [10, 50, 10]], ["All the same height", [5, 5, 5, 5, 5]], ["Uphill", [1, 2, 3, 4, 5, 6]], ["Downhill", [6, 5, 4, 3, 2, 1]], ["The closest height first is a trap", [10, 12, 30, 40, 30, 30]], ["Up and down", [1, 9, 1, 9, 1, 9]], ["Two high rocks in a row", [1, 20, 20, 1]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 2 * i} rocks`, r.ints(4 + 2 * i, 1, 50)]),
      ["Random, 1,000 rocks", () => [random(122).ints(1000, 1, 1000)]], ["Random, 10,000 rocks", () => [random(123).ints(10000, 1, 1000)]],
    ];
  },
  growth: { note: "Here n is the number of rocks.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 1, 1000)] },
}),
{"ref":[500,1000,2000,4000,8000],"fast":"n"});

add({
 "id": "storm-warning",
 "title": "Storm Warning",
 "level": "medium",
 "uses": "Dijkstra's algorithm with a priority queue",
 "goal": "O(n log n)",
 "sections": [
  "15.3 Dijkstra's algorithm",
  "15.5 Dijkstra's algorithm in code"
 ],
 "topics": [
  "Shortest path",
  "Dijkstra's algorithm"
 ],
 "method": "warnEveryone",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "lines",
   "type": "int[][]"
  },
  {
   "name": "start",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A storm is coming, and <code>n</code> villages have to be warned. They are numbered from <code>0</code> to <code>n - 1</code>. <code>lines[i]</code> is <code>[from, to, minutes]</code>: the village <code>from</code> can pass a message on to the village <code>to</code>, and that takes so many minutes. A line only works in this direction.</p>\n<p>Village <code>start</code> knows about the storm at minute 0. Every village passes the warning on through all of its lines <strong>as soon as it knows</strong>.</p>\n<p>Return the <strong>minute in which the last village is warned</strong>. If some village never gets the warning, return <code>-1</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= lines.length &lt;= 30,000</code></li><li><code>1 &lt;= minutes &lt;= 100</code>, and <code>from</code> and <code>to</code> are different.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>At which minute does one single village get the warning? What does that have to do with shortest paths?</p>",
  "<p>Compute the shortest distance from <code>start</code> to every village with Dijkstra's algorithm. Which of these distances is the answer?</p>",
  "<p>Looking through all the villages for the closest one is too slow here. Use a priority queue of <code>int[]{village, minute}</code>, which you can create with <code>new PriorityQueue&lt;&gt;((a, b) -&gt; a[1] - b[1])</code>.</p>",
  "<p>Store the lines as adjacency lists first, so that you find the lines out of a village quickly.</p>"
 ],
 "examples": [
  {
   "input": [
    "4",
    "[[0,1,1],[0,2,5],[1,2,2],[2,3,1]]",
    "0"
   ],
   "want": {
    "text": "4"
   },
   "note": "<p>Village 1 knows it at minute 1, village 2 at minute 3 (through village 1), and village 3 at minute 4.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 334 144\" style=\"max-width:351px\" role=\"img\" aria-label=\"Lines: 0 to 1 takes 1 minute, 0 to 2 takes 5, 1 to 2 takes 2, and 2 to 3 takes 1. All but the line from 0 to 2 are marked.\"><path class=\"edge hot\" d=\"M44.9 71.8L112.5 34.6M107 43.4L112.5 34.6L102.2 34.6\"/><path class=\"edge\" d=\"M46.5 83.9L180.5 115.4M170.6 118.2L180.5 115.4L172.9 108.5\"/><path class=\"edge hot\" d=\"M140.1 38.7L188.1 103.9M178.8 99.6L188.1 103.9L186.8 93.7\"/><path class=\"edge hot\" d=\"M217 120L290 120M281 125L290 120L281 115\"/><g class=\"tag\"><rect x=\"71.5\" y=\"42.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"80\" y=\"57.5\">1</text></g><g class=\"tag\"><rect x=\"106.5\" y=\"90\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"115\" y=\"105\">5</text></g><g class=\"tag\"><rect x=\"156.5\" y=\"62.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"165\" y=\"77.5\">2</text></g><g class=\"tag\"><rect x=\"246.5\" y=\"110\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"255\" y=\"125\">1</text></g><g class=\"node hot\"><circle cx=\"30\" cy=\"80\" r=\"17\"/><text x=\"30\" y=\"85\">0</text></g><g class=\"node\"><circle cx=\"130\" cy=\"25\" r=\"17\"/><text x=\"130\" y=\"30\">1</text></g><g class=\"node\"><circle cx=\"200\" cy=\"120\" r=\"17\"/><text x=\"200\" y=\"125\">2</text></g><g class=\"node\"><circle cx=\"310\" cy=\"120\" r=\"17\"/><text x=\"310\" y=\"125\">3</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[1,0,4],[1,2,4]]",
    "0"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>No line leads out of village 0.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int warnEveryone(int n, int[][] lines, int start) {\n        \n        return 0;\n    }\n}",
 "n": 73,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "9"
  },
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "6"
  },
  {
   "text": "5"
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
   "text": "-1"
  },
  {
   "text": "3"
  },
  {
   "text": "62"
  },
  {
   "text": "125"
  },
  {
   "text": "86"
  },
  {
   "text": "-1"
  },
  {
   "text": "138"
  },
  {
   "text": "159"
  },
  {
   "text": "127"
  },
  {
   "text": "-1"
  },
  {
   "text": "117"
  },
  {
   "text": "202"
  },
  {
   "text": "173"
  },
  {
   "text": "646"
  },
  {
   "text": "-1"
  },
  {
   "text": "99900"
  }
 ]
},
({
  valid(n, e, s) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (e.length > 30000) return "There can be at most 30,000 lines.";
    if (e.some((x) => x.length !== 3 || x[0] === x[1] || x[0] < 0 || x[1] < 0 || x[0] >= n || x[1] >= n || x[2] < 1 || x[2] > 100)) return "Each line needs two different villages from 0 to n - 1 and from 1 to 100 minutes.";
    return s < 0 || s >= n ? "start must be one of the villages." : null;
  },
  // Bellman-Ford
  slow(n, e, s) { if (n > 1000) return undefined; const d = new Array(n).fill(Infinity); d[s] = 0; for (let more = true; more;) { more = false; for (const [a, b, w] of e) if (d[a] + w < d[b]) { d[b] = d[a] + w; more = true; } } const m = Math.max(...d); return m === Infinity ? -1 : m; },
  tests(random) {
    const r = random(1903), some = (n, m, q) => Array.from({ length: m }, () => { const a = q.int(0, n - 1); return [a, (a + q.int(1, n - 1)) % n, q.int(1, 100)]; });
    // every village gets a line from an earlier one, so that all of them can be reached from village 0
    const reach = (n, m, q) => q.shuffle([...Array.from({ length: n - 1 }, (_, i) => [q.int(Math.max(0, i - 20), i), i + 1, q.int(1, 100)]), ...some(n, m, q)]);
    return [
      ["One village", 1, [], 0], ["Two villages", 2, [[0, 1, 9]], 0], ["The line goes the wrong way", 2, [[0, 1, 9]], 1], ["No lines", 3, [], 1], ["The direct line is slower", 3, [[0, 2, 10], [0, 1, 3], [1, 2, 3]], 0], ["The direct line is faster", 3, [[0, 2, 5], [0, 1, 3], [1, 2, 3]], 0], ["Two lines between the same villages", 2, [[0, 1, 8], [0, 1, 3]], 0], ["In a circle", 4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1]], 2], ["Everyone at the same time", 4, [[0, 1, 7], [0, 2, 7], [0, 3, 7]], 0], ["One village never knows", 4, [[0, 1, 1], [1, 2, 1], [3, 2, 1]], 0], ["Improved twice", 4, [[0, 3, 20], [0, 1, 1], [1, 3, 10], [1, 2, 1], [2, 3, 1]], 0],
      ...Array.from({ length: 11 }, (_, i) => { const n = 4 + 3 * i; return i % 4 === 3 ? [`Random, ${n} villages`, n, some(n, n, r), 0] : [`Random, ${n} villages`, n, reach(n, 2 * n, r), 0]; }),
      ["Random, 10,000 villages", () => [10000, reach(10000, 20000, random(124)), 0]], ["10,000 villages, one can't be reached", () => [10000, reach(9999, 20000, random(125)), 0]], ["1,000 villages in a long chain", () => [1000, random(126).shuffle(Array.from({ length: 999 }, (_, i) => [i, i + 1, 100])), 0]],
    ];
  },
  growth: { note: "Here n is the number of villages, and there are 3n lines.", sizes: [128, 256, 512, 1024, 2048], args: (n, r) => [n, Array.from({ length: 3 * n }, (_, i) => { const a = i % n; return [a, i < n ? (a + 1) % n : (a + r.int(1, n - 1)) % n, r.int(1, 100)]; }), 0] },
}),
{"ref":[3758,8686,17773,39474,85679],"fast":"nlog"});

add({
 "id": "a-stop-at-the-bakery",
 "title": "A Stop at the Bakery",
 "level": "medium",
 "uses": "Dijkstra's algorithm",
 "goal": "O(n²)",
 "sections": [
  "15.3 Dijkstra's algorithm",
  "15.5 Dijkstra's algorithm in code"
 ],
 "topics": [
  "Shortest path",
  "Dijkstra's algorithm"
 ],
 "method": "walkWithStop",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "streets",
   "type": "int[][]"
  },
  {
   "name": "home",
   "type": "int"
  },
  {
   "name": "bakery",
   "type": "int"
  },
  {
   "name": "school",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A town has <code>n</code> corners, numbered from <code>0</code> to <code>n - 1</code>. <code>streets[i]</code> is <code>[a, b, meters]</code>, a street between the corners <code>a</code> and <code>b</code>. You can walk along it <strong>in both directions</strong>.</p>\n<p>You live at the corner <code>home</code> and want to get to the corner <code>school</code>. On the way, you have to stop at the corner <code>bakery</code>.</p>\n<p>Return the length of the <strong>shortest walk from home to school that visits the bakery</strong>. You may use the same streets and corners more than once. If there is no such walk, return <code>-1</code>.</p>\n<p><strong>O(n²)</strong> is fast enough here.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 500</code></li><li><code>0 &lt;= streets.length &lt;= 5,000</code></li><li><code>1 &lt;= meters &lt;= 1,000</code></li><li><code>home</code>, <code>bakery</code> and <code>school</code> don't have to be different.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Cut the walk into two parts at the bakery. How long is each of them at least?</p>",
  "<p>Write a method that runs Dijkstra's algorithm from one corner and returns the distances to all the others. How often do you have to call it?</p>",
  "<p>The streets work in both directions. So the way from home to the bakery is as long as the way from the bakery to home, and a single run is enough. Where does it start?</p>"
 ],
 "examples": [
  {
   "input": [
    "5",
    "[[0,1,4],[1,2,3],[1,3,5],[2,3,9],[0,4,2]]",
    "0",
    "2",
    "3"
   ],
   "want": {
    "text": "15"
   },
   "note": "<p>The walk goes from 0 to 1 to 2, which is 7 meters, then back to 1 and on to 3, which is 8 meters.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 234 179\" style=\"max-width:246px\" role=\"img\" aria-label=\"Streets: 0-1 with 4 meters, 1-2 with 3, 1-3 with 5, 2-3 with 9 and 0-4 with 2. The streets 0-1, 1-2 and 1-3 are marked.\"><path class=\"edge hot\" d=\"M47 90L113 90\"/><path class=\"edge hot\" d=\"M143.2 79.3L196.8 35.7\"/><path class=\"edge hot\" d=\"M143.2 100.7L196.8 144.3\"/><path class=\"edge\" d=\"M210 42L210 138\"/><path class=\"edge\" d=\"M30 73L30 42\"/><g class=\"tag\"><rect x=\"71.5\" y=\"80\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"80\" y=\"95\">4</text></g><g class=\"tag\"><rect x=\"161.5\" y=\"47.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"170\" y=\"62.5\">3</text></g><g class=\"tag\"><rect x=\"161.5\" y=\"112.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"170\" y=\"127.5\">5</text></g><g class=\"tag\"><rect x=\"201.5\" y=\"80\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"210\" y=\"95\">9</text></g><g class=\"tag\"><rect x=\"21.5\" y=\"47.5\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"30\" y=\"62.5\">2</text></g><g class=\"node hot\"><circle cx=\"30\" cy=\"90\" r=\"17\"/><text x=\"30\" y=\"95\">0</text></g><g class=\"node\"><circle cx=\"130\" cy=\"90\" r=\"17\"/><text x=\"130\" y=\"95\">1</text></g><g class=\"node hot\"><circle cx=\"210\" cy=\"25\" r=\"17\"/><text x=\"210\" y=\"30\">2</text></g><g class=\"node hot\"><circle cx=\"210\" cy=\"155\" r=\"17\"/><text x=\"210\" y=\"160\">3</text></g><g class=\"node\"><circle cx=\"30\" cy=\"25\" r=\"17\"/><text x=\"30\" y=\"30\">4</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[0,1,5]]",
    "0",
    "2",
    "1"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>No street leads to the bakery.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int walkWithStop(int n, int[][] streets, int home, int bakery, int school) {\n        \n        return 0;\n    }\n}",
 "n": 74,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "11"
  },
  {
   "text": "17"
  },
  {
   "text": "16"
  },
  {
   "text": "14"
  },
  {
   "text": "11"
  },
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "4"
  },
  {
   "text": "25"
  },
  {
   "text": "368"
  },
  {
   "text": "1539"
  },
  {
   "text": "1282"
  },
  {
   "text": "757"
  },
  {
   "text": "979"
  },
  {
   "text": "1981"
  },
  {
   "text": "1960"
  },
  {
   "text": "-1"
  },
  {
   "text": "1320"
  },
  {
   "text": "2320"
  },
  {
   "text": "1180"
  },
  {
   "text": "2627"
  },
  {
   "text": "554"
  },
  {
   "text": "998000"
  }
 ]
},
({
  valid(n, e, a, b, c) {
    if (n < 1 || n > 500) return "n must be from 1 to 500.";
    if (e.length > 5000) return "There can be at most 5,000 streets.";
    if (e.some((x) => x.length !== 3 || x[0] < 0 || x[1] < 0 || x[0] >= n || x[1] >= n || x[0] === x[1] || x[2] < 1 || x[2] > 1000)) return "Each street needs two different corners from 0 to n - 1 and from 1 to 1,000 meters.";
    return [a, b, c].some((x) => x < 0 || x >= n) ? "home, bakery and school must be corners from 0 to n - 1." : null;
  },
  slow(n, e, a, b, c) { const d = new Array(n).fill(Infinity); d[b] = 0; for (let more = true; more;) { more = false; for (const [x, y, w] of e) { if (d[x] + w < d[y]) { d[y] = d[x] + w; more = true; } if (d[y] + w < d[x]) { d[x] = d[y] + w; more = true; } } } return d[a] + d[c] === Infinity ? -1 : d[a] + d[c]; },
  tests(random) {
    const r = random(1904), some = (n, m, q) => Array.from({ length: m }, () => { const a = q.int(0, n - 1); return [a, (a + q.int(1, n - 1)) % n, q.int(1, 1000)]; }), three = (n, q) => [q.int(0, n - 1), q.int(0, n - 1), q.int(0, n - 1)];
    return [
      ["Everything at one corner", 1, [], 0, 0, 0], ["The bakery is on the way", 3, [[0, 1, 5], [1, 2, 6]], 0, 1, 2], ["The bakery is behind the school", 3, [[0, 1, 5], [1, 2, 6]], 0, 2, 1], ["The bakery is behind home", 3, [[0, 1, 5], [1, 2, 6]], 1, 0, 2], ["There and back", 2, [[0, 1, 7]], 0, 1, 0], ["The bakery is at home", 3, [[0, 1, 5], [1, 2, 6]], 0, 0, 2], ["The bakery can't be reached", 3, [[0, 1, 5]], 0, 2, 1], ["The school can't be reached", 3, [[0, 1, 5]], 0, 1, 2], ["Two streets between the same corners", 2, [[0, 1, 9], [1, 0, 4]], 0, 1, 1], ["The straight way is longer", 4, [[0, 1, 50], [0, 2, 10], [2, 1, 10], [1, 3, 5]], 0, 1, 3],
      ...Array.from({ length: 11 }, (_, i) => { const n = 5 + 3 * i; return [`Random, ${n} corners`, n, some(n, Math.floor(1.8 * n), r), ...three(n, r)]; }),
      ["Random, 500 corners, 1,000 streets", () => [500, some(500, 1000, random(127)), 0, 250, 499]], ["Random, 500 corners, 5,000 streets", () => [500, some(500, 5000, random(128)), 3, 77, 400]], ["500 corners in one long line", () => [500, random(129).shuffle(Array.from({ length: 499 }, (_, i) => [i, i + 1, 1000])), 0, 499, 0]],
    ];
  },
  growth: { note: "Here n is the number of corners, and there are 3n streets.", sizes: [30, 60, 120, 240, 480], args: (n, r) => [n, Array.from({ length: 3 * n }, (_, i) => { const a = i % n; return [a, i < n ? (a + 1) % n : (a + r.int(1, n - 1)) % n, r.int(1, 1000)]; }), 0, Math.floor(n / 2), n - 1] },
}),
{"ref":[1292,4382,15962,60722,236642],"fast":"n2"});

add({
 "id": "the-gentle-trail",
 "title": "The Gentle Trail",
 "level": "hard",
 "uses": "Dijkstra's algorithm on a grid",
 "goal": "O(n log n)",
 "sections": [
  "15.2 One small improvement at a time",
  "15.3 Dijkstra's algorithm",
  "15.7 A wave on a map"
 ],
 "topics": [
  "Grid",
  "Shortest path",
  "Priority queue"
 ],
 "method": "gentlestTrail",
 "returns": "int",
 "params": [
  {
   "name": "heights",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A map shows a mountain area as a grid, and <code>heights[r][c]</code> is the height of the field in row <code>r</code> and column <code>c</code>. You want to hike from the <strong>top left field to the bottom right field</strong>. In each step, you go to a neighbor above, below, on the left or on the right.</p>\n<p>You don't care how long the trail is. You only want to avoid steep steps. The <strong>steepness</strong> of a trail is the largest difference in height between two fields that follow each other.</p>\n<p>Return the smallest steepness that a trail can have.</p>",
 "constraints": "<ul><li>The grid has from <code>1</code> to <code>60</code> rows and from <code>1</code> to <code>60</code> columns.</li><li><code>1 &lt;= heights[r][c] &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>The fields are the vertices of a graph, and the difference in height is the weight of an edge. What is different from a normal shortest path?</p>",
  "<p>In Dijkstra's algorithm, a path gets longer when you add an edge: <code>distance + weight</code>. What do you have to write here instead, if only the largest step counts?</p>",
  "<p>Everything else stays the same. Take the field with the smallest steepness out of a priority queue, mark it as done, and improve its neighbors. This works because a trail never gets less steep when you go on.</p>",
  "<p>There is another way: put all the edges in order from the smallest difference to the largest one, and join fields until the first and the last one are connected. Which data structure would you use?</p>"
 ],
 "examples": [
  {
   "input": [
    "[[1,2,2],[3,8,2],[5,3,5]]"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The heights along the trail are 1, 3, 5, 3, 5, so no step is larger than 2.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 116 116\" style=\"max-width:122px\" role=\"img\" aria-label=\"A grid with the rows 1 2 2, 3 8 2 and 5 3 5. The trail goes down the left column and then along the bottom row.\"><g class=\"node hot\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"36\"/><text x=\"22\" y=\"27\">1</text></g><g class=\"node\"><rect x=\"40\" y=\"4\" width=\"36\" height=\"36\"/><text x=\"58\" y=\"27\">2</text></g><g class=\"node\"><rect x=\"76\" y=\"4\" width=\"36\" height=\"36\"/><text x=\"94\" y=\"27\">2</text></g><g class=\"node hot\"><rect x=\"4\" y=\"40\" width=\"36\" height=\"36\"/><text x=\"22\" y=\"63\">3</text></g><g class=\"node\"><rect x=\"40\" y=\"40\" width=\"36\" height=\"36\"/><text x=\"58\" y=\"63\">8</text></g><g class=\"node\"><rect x=\"76\" y=\"40\" width=\"36\" height=\"36\"/><text x=\"94\" y=\"63\">2</text></g><g class=\"node hot\"><rect x=\"4\" y=\"76\" width=\"36\" height=\"36\"/><text x=\"22\" y=\"99\">5</text></g><g class=\"node hot\"><rect x=\"40\" y=\"76\" width=\"36\" height=\"36\"/><text x=\"58\" y=\"99\">3</text></g><g class=\"node hot\"><rect x=\"76\" y=\"76\" width=\"36\" height=\"36\"/><text x=\"94\" y=\"99\">5</text></g></svg>"
  },
  {
   "input": [
    "[[1,2,1,1],[9,9,9,1],[1,1,1,1]]"
   ],
   "want": {
    "text": "1"
   },
   "note": ""
  },
  {
   "input": [
    "[[4]]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int gentlestTrail(int[][] heights) {\n        \n        return 0;\n    }\n}",
 "n": 75,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "4"
  },
  {
   "text": "8"
  },
  {
   "text": "0"
  },
  {
   "text": "3"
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
   "text": "999"
  },
  {
   "text": "49"
  },
  {
   "text": "12"
  },
  {
   "text": "6"
  },
  {
   "text": "9"
  },
  {
   "text": "5"
  },
  {
   "text": "10"
  },
  {
   "text": "7"
  },
  {
   "text": "12"
  },
  {
   "text": "9"
  },
  {
   "text": "13"
  },
  {
   "text": "11"
  },
  {
   "text": "6"
  },
  {
   "text": "363"
  },
  {
   "text": "3"
  },
  {
   "text": "999"
  }
 ]
},
({
  valid(h) { return h.length < 1 || h.length > 60 || h[0].length < 1 || h[0].length > 60 || h.some((x) => x.length !== h[0].length) ? "The grid needs from 1 to 60 rows and columns, and all the rows must have the same length." : h.some((x) => x.some((v) => v < 1 || v > 1000)) ? "Every height must be from 1 to 1,000." : null; },
  // tries every steepness as the limit
  slow(h) { const R = h.length, C = h[0].length; if (R * C > 400) return undefined; for (let limit = 0; ; limit++) { const seen = new Set([0]), stack = [0]; while (stack.length) { const at = stack.pop(), r = Math.floor(at / C), c = at % C; for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (a >= 0 && b >= 0 && a < R && b < C && !seen.has(a * C + b) && Math.abs(h[a][b] - h[r][c]) <= limit) { seen.add(a * C + b); stack.push(a * C + b); } } if (seen.has(R * C - 1)) return limit; } },
  tests(random) {
    const r = random(1905), make = (R, C, q, top) => Array.from({ length: R }, () => q.ints(C, 1, top)), snake = (n) => Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => (y % 2 === 0 || x === (y % 4 === 1 ? n - 1 : 0) ? 1 : 1000)));
    return [
      ["One field", [[4]]], ["One row", [[1, 5, 6, 2]]], ["One column", [[1], [9], [3]]], ["All flat", [[7, 7], [7, 7]]], ["Two ways to choose from", [[1, 9], [4, 7]]], ["A long way around is better", [[1, 2, 1, 1], [9, 9, 9, 1], [1, 1, 1, 1]]], ["Up is needed", [[1, 9, 1, 1, 1], [1, 9, 1, 9, 1], [1, 1, 1, 9, 1]]], ["Left is needed", [[1, 1, 1], [9, 9, 1], [1, 1, 1], [1, 9, 9], [1, 1, 1]]], ["The largest step there is", [[1, 1000], [1000, 1]]], ["Only the last step is steep", [[1, 1, 1], [1, 1, 1], [1, 1, 50]]],
      ...Array.from({ length: 11 }, (_, i) => { const R = 2 + (i % 4), C = 3 + (i % 5); return [`Random, ${R} by ${C}`, make(R, C, r, 20)]; }),
      ["Random, 60 by 60", () => [make(60, 60, random(130), 1000)]], ["60 by 60, small steps everywhere", () => [Array.from({ length: 60 }, (_, y) => Array.from({ length: 60 }, (_, x) => 1 + Math.abs(30 - y) * 3 + Math.abs(30 - x) * 2))]], ["60 by 60, a long snake", () => [snake(60)]],
    ];
  },
  growth: { note: "Here n is the number of fields.", sizes: [64, 144, 256, 576, 1024, 2304], args: (n, r) => { const k = Math.round(Math.sqrt(n)); return [Array.from({ length: k }, () => r.ints(k, 1, 1000))]; } },
}),
{"ref":[1464,2713,6439,21460,32618,79403],"fast":"nlog"});

(root.PROBLEMS = root.PROBLEMS || {})[15] = list;
})(typeof self !== "undefined" ? self : globalThis);

/* Made by author/build.js from author/chapter-14/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "the-cheapest-bridge",
 "title": "The Cheapest Bridge",
 "level": "easy",
 "uses": "Weighted graph as a list of edges",
 "goal": "O(n)",
 "sections": [
  "14.1 Just enough edges",
  "14.5 Why being greedy works"
 ],
 "topics": [
  "Weighted graph",
  "Cut"
 ],
 "method": "cheapestBridge",
 "returns": "int",
 "params": [
  {
   "name": "north",
   "type": "boolean[]"
  },
  {
   "name": "offers",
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
 "html": "<p>A river divides a country into north and south. The towns are numbered from 0, and <code>north[i]</code> is <code>true</code> if town <code>i</code> is in the north.</p>\n<p>A company offers to build roads: <code>offers[i]</code> is <code>[a, b, cost]</code>, a road between the towns <code>a</code> and <code>b</code>. If one of them is in the north and the other one is in the south, the road needs a bridge.</p>\n<p>Return the <strong>lowest cost of an offer that crosses the river</strong>. If there is none, return <code>-1</code>.</p>\n<p>This offer is always part of a cheapest network, which is why it matters.</p>",
 "constraints": "<ul><li><code>1 &lt;= north.length &lt;= 10,000</code></li><li><code>0 &lt;= offers.length &lt;= 30,000</code></li><li><code>1 &lt;= cost &lt;= 1,000</code>, and <code>a</code> and <code>b</code> are different towns.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>How can you tell from <code>north[a]</code> and <code>north[b]</code> whether an offer crosses the river? It can go in either direction.</p>",
  "<p>Go through the offers once, and keep the cheapest one that crosses. How do you notice that there was none?</p>"
 ],
 "examples": [
  {
   "input": [
    "[true,true,false,false]",
    "[[0,1,2],[1,2,7],[0,3,5],[2,3,1]]"
   ],
   "want": {
    "text": "5"
   },
   "note": "<p>Only two offers cross the river: 1 to 2 for 7, and 0 to 3 for 5.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 204 154\" style=\"max-width:214px\" role=\"img\" aria-label=\"Towns 0 and 1 are in the north, 2 and 3 in the south. The road between 0 and 3 with the cost 5 is marked.\"><path class=\"edge\" d=\"M57 30L163 30\"/><path class=\"edge\" d=\"M180 47L180 113\"/><path class=\"edge hot\" d=\"M40 47L40 113\"/><path class=\"edge\" d=\"M163 130L57 130\"/><g class=\"tag\"><rect x=\"101.5\" y=\"20\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"110\" y=\"35\">2</text></g><g class=\"tag\"><rect x=\"171.5\" y=\"70\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"180\" y=\"85\">7</text></g><g class=\"tag\"><rect x=\"31.5\" y=\"70\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"40\" y=\"85\">5</text></g><g class=\"tag\"><rect x=\"101.5\" y=\"120\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"110\" y=\"135\">1</text></g><g class=\"node\"><circle cx=\"40\" cy=\"30\" r=\"17\"/><text x=\"40\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"180\" cy=\"30\" r=\"17\"/><text x=\"180\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"180\" cy=\"130\" r=\"17\"/><text x=\"180\" y=\"135\">2</text></g><g class=\"node\"><circle cx=\"40\" cy=\"130\" r=\"17\"/><text x=\"40\" y=\"135\">3</text></g></svg>"
  },
  {
   "input": [
    "[true,true,true]",
    "[[0,1,4],[1,2,4]]"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>There is no town in the south.</p>"
  }
 ],
 "starter": "class Solution {\n    public int cheapestBridge(boolean[] north, int[][] offers) {\n        \n        return 0;\n    }\n}",
 "n": 66,
 "wants": [
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "9"
  },
  {
   "text": "9"
  },
  {
   "text": "-1"
  },
  {
   "text": "8"
  },
  {
   "text": "6"
  },
  {
   "text": "1000"
  },
  {
   "text": "3"
  },
  {
   "text": "937"
  },
  {
   "text": "58"
  },
  {
   "text": "154"
  },
  {
   "text": "133"
  },
  {
   "text": "49"
  },
  {
   "text": "22"
  },
  {
   "text": "96"
  },
  {
   "text": "107"
  },
  {
   "text": "116"
  },
  {
   "text": "3"
  },
  {
   "text": "1"
  },
  {
   "text": "-1"
  }
 ]
},
({
  valid(s, e) {
    if (s.length < 1 || s.length > 10000) return "There must be from 1 to 10,000 towns.";
    if (e.length > 30000) return "There can be at most 30,000 offers.";
    return e.some((x) => x.length !== 3 || x[0] === x[1] || x[0] < 0 || x[1] < 0 || x[0] >= s.length || x[1] >= s.length || x[2] < 1 || x[2] > 1000) ? "Each offer needs two different towns and a cost from 1 to 1,000." : null;
  },
  slow(s, e) { const c = e.filter((x) => s[x[0]] !== s[x[1]]).map((x) => x[2]).sort((a, b) => a - b); return c.length ? c[0] : -1; },
  tests(random) {
    const r = random(1801), make = (n, m, q) => [Array.from({ length: n }, () => q.next() < 0.5), Array.from({ length: m }, () => { const a = q.int(0, n - 1); return [a, (a + q.int(1, n - 1)) % n, q.int(1, 1000)]; })];
    return [
      ["One town", [true], []], ["No offers", [true, false], []], ["One bridge", [true, false], [[0, 1, 9]]], ["From south to north", [true, false], [[1, 0, 9]]], ["Everything is in the south", [false, false], [[0, 1, 3]]], ["The cheapest offer doesn't cross", [true, true, false], [[0, 1, 1], [1, 2, 8]]], ["Two offers for the same bridge", [true, false], [[0, 1, 9], [1, 0, 6]]], ["The most expensive bridge there is", [false, true], [[0, 1, 1000]]], ["The last offer is the best", [true, false, true, false], [[0, 1, 5], [2, 3, 4], [0, 3, 3]]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 3 * i} towns`, ...make(4 + 3 * i, 5 + 3 * i, r)]),
      ["Random, 30,000 offers", () => make(10000, 30000, random(103))], ["30,000 offers, none of them crosses", () => [new Array(10000).fill(false), make(10000, 30000, random(104))[1]]],
    ];
  },
  growth: { note: "Here n is the number of offers.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Array.from({ length: 100 }, (_, i) => i % 2 === 0), Array.from({ length: n }, () => { const a = r.int(0, 99); return [a, (a + r.int(1, 99)) % 100, r.int(1, 1000)]; })] },
}),
{"ref":[251,501,1001,2001,4001],"fast":"n"});

add({
 "id": "keep-or-skip",
 "title": "Keep or Skip?",
 "level": "easy",
 "uses": "Union-find (provided)",
 "goal": "O(n log n)",
 "sections": [
  "14.3 Kruskal: the lightest edge first",
  "14.4 The part that needs care"
 ],
 "topics": [
  "Kruskal's algorithm",
  "Union-find"
 ],
 "method": "keep",
 "returns": "boolean[]",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "edges",
   "type": "int[][]"
  }
 ],
 "given": [
  {
   "name": "UnionFind",
   "fields": [],
   "code": "class UnionFind {\n    int[] parent;\n    int[] size;\n\n    UnionFind(int n) {\n        parent = new int[n];\n        size = new int[n];\n        for (int i = 0; i < n; i++) {\n            parent[i] = i;\n            size[i] = 1;\n        }\n    }\n\n    // the representative of x's set\n    int find(int x) {\n        while (parent[x] != x) {\n            parent[x] = parent[parent[x]];\n            x = parent[x];\n        }\n        return x;\n    }\n\n    // joins two sets; false if they were one set already\n    boolean union(int a, int b) {\n        int rootA = find(a);\n        int rootB = find(b);\n        if (rootA == rootB) {\n            return false;\n        }\n        if (size[rootA] < size[rootB]) {\n            int temp = rootA;\n            rootA = rootB;\n            rootB = temp;\n        }\n        parent[rootB] = rootA;\n        size[rootA] += size[rootB];\n        return true;\n    }\n}"
  }
 ],
 "rules": [],
 "html": "<p>Kruskal's algorithm goes through the edges of a graph from the lightest one to the heaviest one. It <strong>keeps</strong> an edge if its two ends are not connected yet by the edges it has kept before. Otherwise it <strong>skips</strong> the edge, because it would close a cycle.</p>\n<p>The vertices are numbered from <code>0</code> to <code>n - 1</code>. <code>edges[i]</code> is <code>[a, b, weight]</code>, and the edges are <strong>already sorted by weight</strong>.</p>\n<p>Return an array that tells for each edge whether the algorithm keeps it.</p>\n<p>The class <code>UnionFind</code> is provided, so you don't have to write it.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= edges.length &lt;= 20,000</code></li><li><code>1 &lt;= weight &lt;= 1,000,000</code>, and <code>a</code> and <code>b</code> are different.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Create <code>new UnionFind(n)</code>. Which question do you have to ask it for each edge, and what do you tell it when you keep the edge?</p>",
  "<p>Have a look at what <code>union</code> returns. It answers the question and joins the two sets at the same time.</p>"
 ],
 "examples": [
  {
   "input": [
    "4",
    "[[0,1,1],[1,2,2],[0,2,3],[2,3,4]]"
   ],
   "want": {
    "text": "[true,true,false,true]"
   },
   "note": "<p>When the edge between 0 and 2 comes, these two are already connected through 1.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 254 144\" style=\"max-width:267px\" role=\"img\" aria-label=\"Edges: 0-1 with weight 1, 1-2 with weight 2, 0-2 with weight 3 and 2-3 with weight 4. All but 0-2 are marked.\"><path class=\"edge hot\" d=\"M57 30L143 30\"/><path class=\"edge hot\" d=\"M150.6 44.1L109.4 105.9\"/><path class=\"edge\" d=\"M49.4 44.1L90.6 105.9\"/><path class=\"edge hot\" d=\"M117 120L213 120\"/><g class=\"tag\"><rect x=\"91.5\" y=\"20\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"100\" y=\"35\">1</text></g><g class=\"tag\"><rect x=\"121.5\" y=\"65\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"130\" y=\"80\">2</text></g><g class=\"tag\"><rect x=\"61.5\" y=\"65\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"70\" y=\"80\">3</text></g><g class=\"tag\"><rect x=\"156.5\" y=\"110\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"165\" y=\"125\">4</text></g><g class=\"node\"><circle cx=\"40\" cy=\"30\" r=\"17\"/><text x=\"40\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"160\" cy=\"30\" r=\"17\"/><text x=\"160\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"100\" cy=\"120\" r=\"17\"/><text x=\"100\" y=\"125\">2</text></g><g class=\"node\"><circle cx=\"230\" cy=\"120\" r=\"17\"/><text x=\"230\" y=\"125\">3</text></g></svg>"
  },
  {
   "input": [
    "2",
    "[[0,1,5],[0,1,5]]"
   ],
   "want": {
    "text": "[true,false]"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public boolean[] keep(int n, int[][] edges) {\n        \n        return new boolean[0];\n    }\n}",
 "n": 67,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[true]"
  },
  {
   "text": "[true,true,true]"
  },
  {
   "text": "[true,true,false]"
  },
  {
   "text": "[true,false]"
  },
  {
   "text": "[true,true,true,true,false]"
  },
  {
   "text": "[true,true,true,false]"
  },
  {
   "text": "[true,true,true,false,false,false]"
  },
  {
   "text": "[true,false,true,false,true,false]"
  },
  {
   "text": "[true,true,true,true,false,false,false,false,true,false]"
  },
  {
   "text": "[true,true,true,true,true,false,true,false,true,true,true,false,false,false]"
  },
  {
   "text": "[true,true,true,true,false,true,true,true,true,true,true,true,false,false,false,false,false,false]"
  },
  {
   "text": "[true,true,true,true,true,true,true,false,true,true,true,true,false,true,true,true,false,false,false,false,false,false]"
  },
  {
   "text": "[true,true,true,true,true,true,true,true,true,true,true,false,true,true,false,true,true,false,true,false,false,true,false,false,false,false]"
  },
  {
   "text": "[true,true,true,true,true,true,true,true,true,true,true,true,true,true,false,true,true,true,false,false,true,true,false,true,false,false,false,false,false,false]"
  },
  {
   "text": "[true,true,true,true,true,false,true,true,true,true,false,true,true,true,true,true,true,false,true,false,false,false,false,false,true,true,true,true,false,false,false,false,false,false]"
  },
  {
   "text": "[true,true,true,true,true,true,true,true,true,true,true,false,true,true,true,false,true,true,false,true,true,true,true,false,true,false,true,false,false,true,false,false,false,false,true,false,false,false]"
  },
  {
   "text": "[true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,false,true,false,false,false,true,true,true,false,true,false,true,false,false,false,false,false,false,false]"
  },
  {
   "hash": "ubhcll.1t0nhjj",
   "text": "[true,true,true,true,true,true,true,true,true,true,true, … (20,000 values)"
  },
  {
   "hash": "13vpnd0.1ccbvms",
   "text": "[true,true,true,true,true,true,true,true,true,true,true, … (19,998 values)"
  }
 ]
},
({
  valid(n, e) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (e.length > 20000) return "There can be at most 20,000 edges.";
    if (e.some((x) => x.length !== 3 || x[0] === x[1] || x[0] < 0 || x[1] < 0 || x[0] >= n || x[1] >= n || x[2] < 1 || x[2] > 1000000)) return "Each edge needs two different vertices from 0 to n - 1 and a weight from 1 to 1,000,000.";
    return e.some((x, i) => i > 0 && x[2] < e[i - 1][2]) ? "The edges must be sorted by weight." : null;
  },
  slow(n, e) { if (n > 1000) return undefined; const g = Array.from({ length: n }, (_, i) => i); return e.map(([a, b]) => { const x = g[a], y = g[b]; if (x === y) return false; g.forEach((v, i) => { if (v === x) g[i] = y; }); return true; }); },
  tests(random) {
    const r = random(1802), make = (n, m, q, top = 100) => [n, Array.from({ length: m }, () => { const a = q.int(0, n - 1); return [a, (a + q.int(1, n - 1)) % n, q.int(1, top)]; }).sort((a, b) => a[2] - b[2])];
    return [
      ["No edges", 3, []], ["One edge", 2, [[0, 1, 5]]], ["A tree, so nothing is skipped", 4, [[0, 1, 1], [1, 2, 2], [1, 3, 3]]], ["A triangle", 3, [[0, 1, 1], [1, 2, 2], [2, 0, 3]]], ["Two edges between the same vertices", 2, [[0, 1, 1], [1, 0, 2]]], ["Two parts are joined later", 5, [[0, 1, 1], [2, 3, 1], [3, 4, 2], [1, 2, 3], [0, 4, 4]]], ["Equal weights", 4, [[0, 1, 7], [1, 2, 7], [2, 3, 7], [3, 0, 7]]], ["Everything is connected early", 4, [[0, 1, 1], [0, 2, 1], [0, 3, 1], [1, 2, 2], [2, 3, 2], [1, 3, 2]]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 3 * i} vertices`, ...make(4 + 3 * i, 6 + 4 * i, r)]),
      ["Random, 10,000 vertices", () => make(10000, 20000, random(105), 1000000)], ["One vertex has all the edges", () => [10000, Array.from({ length: 19998 }, (_, i) => [0, (i % 9999) + 1, i + 1])]],
    ];
  },
  growth: { note: "Here n is the number of vertices, and there are 2n edges.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [n, Array.from({ length: 2 * n }, (_, i) => { const a = r.int(0, n - 1); return [a, (a + r.int(1, n - 1)) % n, i + 1]; })] },
}),
{"ref":[3964,7932,15891,31806,63591],"fast":"nlog"});

add({
 "id": "finish-the-network",
 "title": "Finish the Network",
 "level": "medium",
 "uses": "Kruskal's algorithm with union-find (provided)",
 "goal": "O(n log n)",
 "sections": [
  "14.3 Kruskal: the lightest edge first",
  "14.4 The part that needs care"
 ],
 "topics": [
  "Minimum spanning tree",
  "Kruskal's algorithm"
 ],
 "method": "costToConnect",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "built",
   "type": "int[][]"
  },
  {
   "name": "offers",
   "type": "int[][]"
  }
 ],
 "given": [
  {
   "name": "UnionFind",
   "fields": [],
   "code": "class UnionFind {\n    int[] parent;\n    int[] size;\n\n    UnionFind(int n) {\n        parent = new int[n];\n        size = new int[n];\n        for (int i = 0; i < n; i++) {\n            parent[i] = i;\n            size[i] = 1;\n        }\n    }\n\n    // the representative of x's set\n    int find(int x) {\n        while (parent[x] != x) {\n            parent[x] = parent[parent[x]];\n            x = parent[x];\n        }\n        return x;\n    }\n\n    // joins two sets; false if they were one set already\n    boolean union(int a, int b) {\n        int rootA = find(a);\n        int rootB = find(b);\n        if (rootA == rootB) {\n            return false;\n        }\n        if (size[rootA] < size[rootB]) {\n            int temp = rootA;\n            rootA = rootB;\n            rootB = temp;\n        }\n        parent[rootB] = rootA;\n        size[rootA] += size[rootB];\n        return true;\n    }\n}"
  }
 ],
 "rules": [],
 "html": "<p>A country with <code>n</code> towns wants roads, so that you can get from every town to every other town. The towns are numbered from <code>0</code> to <code>n - 1</code>.</p>\n<ul><li>Some roads <strong>exist already</strong>: <code>built[i]</code> is <code>[a, b]</code>.</li><li>More roads <strong>could be built</strong>: <code>offers[i]</code> is <code>[a, b, cost]</code>. The offers aren't sorted.</li></ul>\n<p>Return the <strong>lowest total cost</strong> of the offers you have to take, so that all the towns are connected. If that isn't possible, return <code>-1</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= built.length, offers.length &lt;= 10,000</code></li><li><code>1 &lt;= cost &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Without the existing roads, this is a minimum spanning tree. What do you have to change in Kruskal's algorithm if some towns are connected from the beginning?</p>",
  "<p>To sort arrays like <code>[a, b, cost]</code> by their cost, you can write <code>Arrays.sort(offers, (x, y) -&gt; x[2] - y[2]);</code></p>",
  "<p>How do you notice that not all the towns are connected at the end? Count the number of separate groups. It starts at n, and goes down by 1 whenever <code>union</code> returns <code>true</code>.</p>"
 ],
 "examples": [
  {
   "input": [
    "4",
    "[[0,1]]",
    "[[0,2,5],[1,2,3],[2,3,4],[0,3,9]]"
   ],
   "want": {
    "text": "7"
   },
   "note": "<p>Take the roads from 1 to 2 for 3 and from 2 to 3 for 4. The road from 0 to 1 costs nothing any more.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 204 154\" style=\"max-width:214px\" role=\"img\" aria-label=\"Towns 0 and 1 have a road already. The offers 1-2 for 3 and 2-3 for 4 are marked. Another offer is 0-3 for 9.\"><path class=\"edge\" d=\"M57 30L163 30\"/><path class=\"edge hot\" d=\"M180 47L180 113\"/><path class=\"edge hot\" d=\"M163 130L57 130\"/><path class=\"edge\" d=\"M40 47L40 113\"/><g class=\"tag\"><rect x=\"171.5\" y=\"70\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"180\" y=\"85\">3</text></g><g class=\"tag\"><rect x=\"101.5\" y=\"120\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"110\" y=\"135\">4</text></g><g class=\"tag\"><rect x=\"31.5\" y=\"70\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"40\" y=\"85\">9</text></g><g class=\"node\"><circle cx=\"40\" cy=\"30\" r=\"17\"/><text x=\"40\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"180\" cy=\"30\" r=\"17\"/><text x=\"180\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"180\" cy=\"130\" r=\"17\"/><text x=\"180\" y=\"135\">2</text></g><g class=\"node\"><circle cx=\"40\" cy=\"130\" r=\"17\"/><text x=\"40\" y=\"135\">3</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[0,1]]",
    "[]"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>Nobody offers a road to town 2.</p>"
  },
  {
   "input": [
    "3",
    "[[0,1],[1,2]]",
    "[[0,2,8]]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int costToConnect(int n, int[][] built, int[][] offers) {\n        \n        return 0;\n    }\n}",
 "n": 68,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "4"
  },
  {
   "text": "3"
  },
  {
   "text": "-1"
  },
  {
   "text": "0"
  },
  {
   "text": "6"
  },
  {
   "text": "9"
  },
  {
   "text": "17"
  },
  {
   "text": "-1"
  },
  {
   "text": "5"
  },
  {
   "text": "54"
  },
  {
   "text": "60"
  },
  {
   "text": "74"
  },
  {
   "text": "127"
  },
  {
   "text": "126"
  },
  {
   "text": "205"
  },
  {
   "text": "221"
  },
  {
   "text": "205"
  },
  {
   "text": "300"
  },
  {
   "text": "228"
  },
  {
   "text": "-1"
  },
  {
   "text": "978951"
  },
  {
   "text": "4971156"
  },
  {
   "text": "-1"
  }
 ]
},
({
  valid(n, b, e) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (b.length > 10000 || e.length > 10000) return "There can be at most 10,000 roads and 10,000 offers.";
    if (b.some((x) => x.length !== 2 || x.some((y) => y < 0 || y >= n))) return "Each road needs two towns from 0 to n - 1.";
    return e.some((x) => x.length !== 3 || x[0] < 0 || x[1] < 0 || x[0] >= n || x[1] >= n || x[2] < 1 || x[2] > 1000) ? "Each offer needs two towns from 0 to n - 1 and a cost from 1 to 1,000." : null;
  },
  // grows a single tree from town 0, always with the cheapest road
  slow(n, b, e) { if (n > 300) return undefined; const all = [...b.map((x) => [...x, 0]), ...e], tree = new Set([0]); let sum = 0; while (tree.size < n) { let best = null; for (const x of all) if (tree.has(x[0]) !== tree.has(x[1]) && (!best || x[2] < best[2])) best = x; if (!best) return -1; tree.add(best[0]); tree.add(best[1]); sum += best[2]; } return sum; },
  tests(random) {
    const r = random(1803), some = (n, m, q, cost) => Array.from({ length: m }, () => { const a = q.int(0, n - 1), x = [a, (a + q.int(1, n - 1)) % n]; return cost ? [...x, q.int(1, cost)] : x; }), chain = (n, q) => Array.from({ length: n - 1 }, (_, i) => [q.int(Math.max(0, i - 50), i), i + 1, q.int(1, 1000)]);
    return [
      ["One town", 1, [], []], ["Two towns, one offer", 2, [], [[0, 1, 4]]], ["Two towns, two offers", 2, [], [[0, 1, 4], [1, 0, 3]]], ["No offers", 3, [[0, 1]], []], ["Finished already", 3, [[0, 1], [1, 2]], [[0, 2, 8]]], ["No roads yet", 4, [], [[0, 1, 1], [1, 2, 2], [2, 3, 3], [3, 0, 4]]], ["The cheapest offer is useless", 3, [[0, 1]], [[0, 1, 1], [1, 2, 9]]], ["Offers in a circle", 4, [], [[0, 1, 5], [1, 2, 5], [2, 0, 5], [2, 3, 7]]], ["One town can't be reached", 4, [[0, 1]], [[1, 2, 3], [0, 2, 1]]], ["The existing roads form a circle", 4, [[0, 1], [1, 2], [2, 0]], [[0, 3, 6], [1, 3, 5]]],
      ...Array.from({ length: 11 }, (_, i) => { const n = 4 + 3 * i; return [`Random, ${n} towns`, n, some(n, i, r), some(n, 2 * n, r, 50)]; }),
      ["Random, 5,000 towns", () => [5000, some(5000, 1000, random(106)), random(107).shuffle([...chain(5000, random(107)), ...some(5000, 5000, random(108), 1000)])]], ["10,000 towns, no roads yet", () => [10000, [], random(109).shuffle(chain(10000, random(109)))]], ["10,000 towns, not enough offers", () => [10000, some(10000, 100, random(110)), some(10000, 9000, random(111), 1000)]],
    ];
  },
  growth: { note: "Here n is the number of towns. There are 4n offers.", sizes: [128, 256, 512, 1024, 2048], args: (n, r) => [n, [], Array.from({ length: 4 * n }, (_, i) => { const a = i % n; return [a, (a + 1 + r.int(0, n - 2)) % n, r.int(1, 1000)]; })] },
}),
{"ref":[8425,17888,37808,79735,167709],"fast":"nlog"});

add({
 "id": "the-longest-cable",
 "title": "The Longest Cable",
 "level": "medium",
 "uses": "Kruskal's algorithm with union-find (provided)",
 "goal": "O(n log n)",
 "sections": [
  "14.3 Kruskal: the lightest edge first",
  "14.5 Why being greedy works"
 ],
 "topics": [
  "Minimum spanning tree",
  "Kruskal's algorithm"
 ],
 "method": "longestCable",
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
 "given": [
  {
   "name": "UnionFind",
   "fields": [],
   "code": "class UnionFind {\n    int[] parent;\n    int[] size;\n\n    UnionFind(int n) {\n        parent = new int[n];\n        size = new int[n];\n        for (int i = 0; i < n; i++) {\n            parent[i] = i;\n            size[i] = 1;\n        }\n    }\n\n    // the representative of x's set\n    int find(int x) {\n        while (parent[x] != x) {\n            parent[x] = parent[parent[x]];\n            x = parent[x];\n        }\n        return x;\n    }\n\n    // joins two sets; false if they were one set already\n    boolean union(int a, int b) {\n        int rootA = find(a);\n        int rootB = find(b);\n        if (rootA == rootB) {\n            return false;\n        }\n        if (size[rootA] < size[rootB]) {\n            int temp = rootA;\n            rootA = rootB;\n            rootB = temp;\n        }\n        parent[rootB] = rootA;\n        size[rootA] += size[rootB];\n        return true;\n    }\n}"
  }
 ],
 "rules": [],
 "html": "<p>You want to connect <code>n</code> buildings with cables, directly or through other buildings. <code>cables[i]</code> is <code>[a, b, length]</code>: a cable that is possible between the buildings <code>a</code> and <code>b</code>.</p>\n<p>Long cables are fragile. You don't care how many cables you use. You only want the <strong>longest one of them to be as short as possible</strong>.</p>\n<p>Return the length of that longest cable. If the buildings can't be connected at all, return <code>-1</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= cables.length &lt;= 20,000</code></li><li><code>1 &lt;= length &lt;= 1,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Imagine that you may only use cables up to a certain length. Start with a small limit, and raise it little by little. When do you stop?</p>",
  "<p>That's Kruskal's algorithm: it adds the cables from the shortest one to the longest one. Which cable is the last one it keeps?</p>",
  "<p>To sort the cables by length, you can write <code>Arrays.sort(cables, (x, y) -&gt; x[2] - y[2]);</code></p>"
 ],
 "examples": [
  {
   "input": [
    "4",
    "[[0,1,4],[1,2,8],[2,3,3],[0,3,6],[0,2,9]]"
   ],
   "want": {
    "text": "6"
   },
   "note": "<p>With the cables of length 3, 4 and 6, everything is connected. Without a cable of at least 6, buildings 0 and 1 are cut off from the others.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 224 164\" style=\"max-width:235px\" role=\"img\" aria-label=\"The cables 0-1 with length 4, 2-3 with length 3 and 0-3 with length 6 are marked. The cable 1-2 has length 8.\"><path class=\"edge hot\" d=\"M57 30L183 30\"/><path class=\"edge\" d=\"M200 47L200 123\"/><path class=\"edge hot\" d=\"M183 140L57 140\"/><path class=\"edge hot\" d=\"M40 47L40 123\"/><g class=\"tag\"><rect x=\"111.5\" y=\"20\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"120\" y=\"35\">4</text></g><g class=\"tag\"><rect x=\"191.5\" y=\"75\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"200\" y=\"90\">8</text></g><g class=\"tag\"><rect x=\"111.5\" y=\"130\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"120\" y=\"145\">3</text></g><g class=\"tag\"><rect x=\"31.5\" y=\"75\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"40\" y=\"90\">6</text></g><g class=\"node\"><circle cx=\"40\" cy=\"30\" r=\"17\"/><text x=\"40\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"200\" cy=\"30\" r=\"17\"/><text x=\"200\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"200\" cy=\"140\" r=\"17\"/><text x=\"200\" y=\"145\">2</text></g><g class=\"node\"><circle cx=\"40\" cy=\"140\" r=\"17\"/><text x=\"40\" y=\"145\">3</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[0,1,5]]"
   ],
   "want": {
    "text": "-1"
   },
   "note": ""
  },
  {
   "input": [
    "1",
    "[]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>There is only one building, so you don't need a cable.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int longestCable(int n, int[][] cables) {\n        \n        return 0;\n    }\n}",
 "n": 69,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "7"
  },
  {
   "text": "2"
  },
  {
   "text": "-1"
  },
  {
   "text": "-1"
  },
  {
   "text": "9"
  },
  {
   "text": "4"
  },
  {
   "text": "99"
  },
  {
   "text": "5"
  },
  {
   "text": "28"
  },
  {
   "text": "40"
  },
  {
   "text": "43"
  },
  {
   "text": "47"
  },
  {
   "text": "40"
  },
  {
   "text": "47"
  },
  {
   "text": "73"
  },
  {
   "text": "47"
  },
  {
   "text": "40"
  },
  {
   "text": "59"
  },
  {
   "text": "35"
  },
  {
   "text": "999788"
  },
  {
   "text": "-1"
  }
 ]
},
({
  valid(n, e) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (e.length > 20000) return "There can be at most 20,000 cables.";
    return e.some((x) => x.length !== 3 || x[0] < 0 || x[1] < 0 || x[0] >= n || x[1] >= n || x[2] < 1 || x[2] > 1000000) ? "Each cable needs two buildings from 0 to n - 1 and a length from 1 to 1,000,000." : null;
  },
  // tries every length as the limit
  slow(n, e) { if (n > 200) return undefined; for (const limit of [0, ...e.map((x) => x[2]).sort((a, b) => a - b)]) { const seen = new Set([0]); for (let more = true; more;) { more = false; for (const [a, b, w] of e) if (w <= limit && seen.has(a) !== seen.has(b)) { seen.add(a); seen.add(b); more = true; } } if (seen.size === n) return limit; } return -1; },
  tests(random) {
    const r = random(1804), some = (n, m, q, top) => Array.from({ length: m }, () => { const a = q.int(0, n - 1); return [a, (a + q.int(1, n - 1)) % n, q.int(1, top)]; }), chain = (n, q) => Array.from({ length: n - 1 }, (_, i) => [q.int(Math.max(0, i - 50), i), i + 1, q.int(1, 1000000)]);
    return [
      ["One building", 1, []], ["Two buildings", 2, [[0, 1, 7]]], ["Two cables to choose from", 2, [[0, 1, 7], [1, 0, 2]]], ["No cables", 3, []], ["One building is left out", 4, [[0, 1, 1], [1, 2, 1], [2, 0, 1]]], ["A chain", 4, [[0, 1, 3], [1, 2, 9], [2, 3, 5]]], ["The longest cable isn't needed", 3, [[0, 1, 3], [1, 2, 4], [0, 2, 50]]], ["Only a long cable reaches the last building", 4, [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 99]]], ["Equal lengths", 4, [[0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]]],
      ...Array.from({ length: 11 }, (_, i) => { const n = 4 + 3 * i; return [`Random, ${n} buildings`, n, some(n, 3 * n, r, 100)]; }),
      ["Random, 10,000 buildings", () => [10000, random(112).shuffle([...chain(10000, random(112)), ...some(10000, 10000, random(113), 1000000)])]], ["10,000 buildings, not enough cables", () => [10000, some(10000, 12000, random(114), 1000000)]],
    ];
  },
  growth: { note: "Here n is the number of buildings. There are 4n cables.", sizes: [128, 256, 512, 1024, 2048], args: (n, r) => [n, Array.from({ length: 4 * n }, (_, i) => { const a = i % n; return [a, (a + 1 + r.int(0, n - 2)) % n, r.int(1, 1000000)]; })] },
}),
{"ref":[8426,17884,37808,79735,167706],"fast":"nlog"});

add({
 "id": "light-the-park",
 "title": "Light the Park",
 "level": "hard",
 "uses": "Prim's algorithm",
 "goal": "O(n²)",
 "sections": [
  "14.6 Prim: grow a single tree",
  "14.7 Who is closest to the tree?"
 ],
 "topics": [
  "Minimum spanning tree",
  "Prim's algorithm"
 ],
 "method": "cableLength",
 "returns": "int",
 "params": [
  {
   "name": "lamps",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A park gets new lamps, and <code>lamps[i]</code> is <code>[x, y]</code>, the place of lamp <code>i</code> in meters. All of them have to be connected by cables, directly or through other lamps.</p>\n<p>The cables follow the paths of the park, which only go in the directions of x and y. So a cable between two lamps is as long as the <strong>difference of their x values plus the difference of their y values</strong>.</p>\n<p>Return the <strong>smallest total length</strong> of cable that connects all the lamps.</p>\n<p>Any two lamps can be connected, so there are about n²/2 possible cables. Your method should run in about <strong>O(n²)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= lamps.length &lt;= 1,000</code></li><li><code>0 &lt;= x, y &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>This is a minimum spanning tree, and there is an edge between every pair of lamps. You don't need to store them: you can always compute the length of an edge from the two places.</p>",
  "<p>Prim's algorithm fits well here. It starts with one lamp, and then always adds the lamp that is closest to the tree. What do you have to know about each lamp that isn't in the tree yet?</p>",
  "<p>Keep an array <code>distance</code>: for each lamp outside, the length of the shortest cable to the tree. When a new lamp joins the tree, which of these numbers can change?</p>",
  "<p>Each round has two loops over all the lamps: one finds the closest lamp, and the other one updates the distances. There are n rounds, so this takes O(n²) steps.</p>"
 ],
 "examples": [
  {
   "input": [
    "[[0,0],[2,3],[5,1],[6,4]]"
   ],
   "want": {
    "text": "14"
   },
   "note": "<p>The cables have the lengths 5, 5 and 4.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 294 194\" style=\"max-width:309px\" role=\"img\" aria-label=\"Four lamps. The cables 0-1 with length 5, 1-2 with length 5 and 2-3 with length 4 are marked.\"><path class=\"edge hot\" d=\"M39.4 155.9L100.6 64.1\"/><path class=\"edge hot\" d=\"M124.1 59.4L215.9 120.6\"/><path class=\"edge hot\" d=\"M236.3 114.2L263.7 45.8\"/><g class=\"tag\"><rect x=\"61.5\" y=\"100\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"70\" y=\"115\">5</text></g><g class=\"tag\"><rect x=\"161.5\" y=\"80\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"170\" y=\"95\">5</text></g><g class=\"tag\"><rect x=\"241.5\" y=\"70\" width=\"17\" height=\"20\" rx=\"4\"/><text x=\"250\" y=\"85\">4</text></g><g class=\"node\"><circle cx=\"30\" cy=\"170\" r=\"17\"/><text x=\"30\" y=\"175\">0</text></g><g class=\"node\"><circle cx=\"110\" cy=\"50\" r=\"17\"/><text x=\"110\" y=\"55\">1</text></g><g class=\"node\"><circle cx=\"230\" cy=\"130\" r=\"17\"/><text x=\"230\" y=\"135\">2</text></g><g class=\"node\"><circle cx=\"270\" cy=\"30\" r=\"17\"/><text x=\"270\" y=\"35\">3</text></g></svg>"
  },
  {
   "input": [
    "[[3,3]]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  },
  {
   "input": [
    "[[1,1],[1,1],[4,1]]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>Two lamps are at the same place, and a cable of length 0 connects them.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int cableLength(int[][] lamps) {\n        \n        return 0;\n    }\n}",
 "n": 70,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "7"
  },
  {
   "text": "0"
  },
  {
   "text": "30"
  },
  {
   "text": "30"
  },
  {
   "text": "15"
  },
  {
   "text": "1802"
  },
  {
   "text": "16"
  },
  {
   "text": "2000"
  },
  {
   "text": "21"
  },
  {
   "text": "55"
  },
  {
   "text": "101"
  },
  {
   "text": "108"
  },
  {
   "text": "115"
  },
  {
   "text": "118"
  },
  {
   "text": "146"
  },
  {
   "text": "144"
  },
  {
   "text": "140"
  },
  {
   "text": "160"
  },
  {
   "text": "25891"
  },
  {
   "text": "380"
  }
 ]
},
({
  valid(p) {
    if (p.length < 1 || p.length > 1000) return "There must be from 1 to 1,000 lamps.";
    return p.some((x) => x.length !== 2 || x.some((v) => v < 0 || v > 1000)) ? "Each lamp needs an x and a y from 0 to 1,000." : null;
  },
  slow(p) { if (p.length > 200) return undefined; const e = [], g = p.map((_, i) => i); for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) e.push([i, j, Math.abs(p[i][0] - p[j][0]) + Math.abs(p[i][1] - p[j][1])]); e.sort((a, b) => a[2] - b[2]); let sum = 0; for (const [a, b, w] of e) { const x = g[a], y = g[b]; if (x !== y) { sum += w; g.forEach((v, i) => { if (v === x) g[i] = y; }); } } return sum; },
  tests(random) {
    const r = random(1805), some = (n, top, q) => Array.from({ length: n }, () => [q.int(0, top), q.int(0, top)]);
    return [
      ["One lamp", [[3, 3]]], ["Two lamps", [[0, 0], [3, 4]]], ["Two lamps at the same place", [[5, 5], [5, 5]]], ["In a row", [[0, 0], [10, 0], [20, 0], [30, 0]]], ["In a row, mixed up", [[30, 0], [0, 0], [20, 0], [10, 0]]], ["A square", [[0, 0], [0, 5], [5, 0], [5, 5]]], ["Two groups far apart", [[0, 0], [1, 0], [0, 1], [900, 900], [901, 900]]], ["A star", [[5, 5], [5, 9], [9, 5], [1, 5], [5, 1]]], ["The largest distance", [[0, 0], [1000, 1000]]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 4 * i} lamps`, some(4 + 4 * i, 30, r)]),
      ["Random, 1,000 lamps", () => [some(1000, 1000, random(115))]], ["1,000 lamps in a small corner", () => [some(1000, 20, random(116))]],
    ];
  },
  growth: { note: "Here n is the number of lamps.", sizes: [40, 80, 160, 320, 640], args: (n, r) => [Array.from({ length: n }, () => [r.int(0, 1000), r.int(0, 1000)])] },
}),
{"ref":[4140,16280,64560,257120,1026240],"fast":"n2"});

(root.PROBLEMS = root.PROBLEMS || {})[14] = list;
})(typeof self !== "undefined" ? self : globalThis);

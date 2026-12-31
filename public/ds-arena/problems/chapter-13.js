/* Made by author/build.js from author/chapter-13/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "most-followed",
 "title": "Most Followed",
 "level": "easy",
 "uses": "Directed graph as a list of edges",
 "goal": "O(V + E)",
 "sections": [
  "13.4 One-way streets",
  "13.6 Storing a graph"
 ],
 "topics": [
  "Directed graph",
  "In-degree"
 ],
 "method": "mostFollowed",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "follows",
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
 "html": "<p>The people in a social network are numbered from <code>0</code> to <code>n - 1</code>. <code>follows[i]</code> is <code>[a, b]</code>, which means that person <code>a</code> follows person <code>b</code>. Following is a one-way street: <code>b</code> doesn't have to follow <code>a</code> back.</p>\n<p>Return the person with the <strong>most followers</strong>. If several people have the most, return the one with the <strong>lowest number</strong>.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= follows.length &lt;= 30,000</code></li><li><code>a</code> and <code>b</code> are different, and no entry occurs twice.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>In a graph, the number of arrows that point to a vertex is its in-degree. How can you count it for everyone at once?</p>",
  "<p>Use an array with one counter for each person, and go through the edges once. Then look for the largest counter.</p>"
 ],
 "examples": [
  {
   "input": [
    "4",
    "[[0,2],[1,2],[3,2],[2,0],[3,0]]"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>Person 2 has three followers, and person 0 has two.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 274 144\" style=\"max-width:288px\" role=\"img\" aria-label=\"Arrows lead from 0, 1 and 3 to person 2.\"><path class=\"edge\" d=\"M45.7 36.4L121.5 67.4M111.3 68.6L121.5 67.4L115.1 59.4\"/><path class=\"edge\" d=\"M45.7 113.6L121.5 82.6M115.1 90.6L121.5 82.6L111.3 81.4\"/><path class=\"edge\" d=\"M233 75L160 75M169 70L160 75L169 80\"/><g class=\"node\"><circle cx=\"30\" cy=\"30\" r=\"17\"/><text x=\"30\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"30\" cy=\"120\" r=\"17\"/><text x=\"30\" y=\"125\">1</text></g><g class=\"node hot\"><circle cx=\"140\" cy=\"75\" r=\"17\"/><text x=\"140\" y=\"80\">2</text></g><g class=\"node\"><circle cx=\"250\" cy=\"75\" r=\"17\"/><text x=\"250\" y=\"80\">3</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[0,1],[1,2]]"
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>Persons 1 and 2 have one follower each, and 1 is the lower number.</p>"
  },
  {
   "input": [
    "2",
    "[]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int mostFollowed(int n, int[][] follows) {\n        \n        return 0;\n    }\n}",
 "n": 61,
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
   "text": "0"
  },
  {
   "text": "3"
  },
  {
   "text": "1"
  },
  {
   "text": "2"
  },
  {
   "text": "0"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "0"
  },
  {
   "text": "10"
  },
  {
   "text": "12"
  },
  {
   "text": "9"
  },
  {
   "text": "14"
  },
  {
   "text": "13"
  },
  {
   "text": "23"
  },
  {
   "text": "4"
  },
  {
   "text": "770"
  },
  {
   "text": "9999"
  }
 ]
},
({
  valid(n, f) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (f.length > 30000) return "There can be at most 30,000 entries.";
    if (f.some((x) => x.length !== 2 || x[0] === x[1] || x.some((y) => y < 0 || y >= n))) return "Each entry needs two different people from 0 to n - 1.";
    return new Set(f.map((x) => x[0] * n + x[1])).size < f.length ? "No entry can occur twice." : null;
  },
  slow(n, f) { if (n > 2000) return undefined; const c = Array.from({ length: n }, (_, i) => f.filter((x) => x[1] === i).length); return c.indexOf(Math.max(...c)); },
  tests(random) {
    const r = random(1701), some = (n, m, q) => { const seen = new Set(), out = []; while (out.length < m) { const a = q.int(0, n - 1), b = (a + q.int(1, n - 1)) % n; if (!seen.has(a * n + b)) { seen.add(a * n + b); out.push([a, b]); } } return out; };
    return [
      ["One person", 1, []], ["Nobody follows anybody", 5, []], ["One follower", 2, [[0, 1]]], ["They follow each other", 2, [[0, 1], [1, 0]]], ["The last person", 4, [[0, 3], [1, 3], [2, 3]]], ["Follows many, but has no followers", 4, [[0, 1], [0, 2], [0, 3]]], ["A tie", 5, [[0, 4], [1, 4], [0, 2], [1, 2]]], ["A circle", 3, [[0, 1], [1, 2], [2, 0]]],
      ...Array.from({ length: 10 }, (_, i) => { const n = 4 + 3 * i; return [`Random, ${n} people`, n, some(n, 2 * n, r)]; }),
      ["Random, 10,000 people", () => [10000, some(10000, 30000, random(95))]], ["Everyone follows the last person", () => [10000, Array.from({ length: 9999 }, (_, i) => [i, 9999])]],
    ];
  },
  growth: { note: "Here n is the number of people, and there are 2n entries.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [n, Array.from({ length: 2 * n }, () => { const a = r.int(0, n - 1); return [a, (a + r.int(1, n - 1)) % n]; })] },
}),
{"ref":[1000,2000,4000,8000,16000],"fast":"n"});

add({
 "id": "spread-the-news",
 "title": "Spread the News",
 "level": "easy",
 "uses": "Adjacency lists, depth-first or breadth-first search",
 "goal": "O(V + E)",
 "sections": [
  "13.6 Storing a graph",
  "13.7 Depth first",
  "13.8 Breadth first"
 ],
 "topics": [
  "Graph",
  "Traversal"
 ],
 "method": "countInformed",
 "returns": "int",
 "params": [
  {
   "name": "friends",
   "type": "int[][]"
  },
  {
   "name": "start",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p><code>friends</code> stores a group of people as adjacency lists: <code>friends[i]</code> holds the numbers of all the friends of person <code>i</code>. Friendship goes both ways.</p>\n<p>Person <code>start</code> has some exciting news and tells all their friends. Everyone who hears it tells all of their own friends, and so on.</p>\n<p>Return <strong>how many people know the news</strong> at the end, including <code>start</code>.</p>",
 "constraints": "<ul><li>There are from <code>1</code> to <code>10,000</code> people, and at most <code>30,000</code> friendships.</li><li><code>0 &lt;= start &lt; friends.length</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>This is a walk through a graph. What do you have to remember, so that nobody tells the news again and again in a circle?</p>",
  "<p>Use a <code>boolean[]</code> with one entry for each person. You can walk with a stack, with a queue, or with recursion. The count is the same.</p>",
  "<p>Mark a person when you put them into the stack or queue, not when you take them out. Otherwise they can get in twice.</p>"
 ],
 "examples": [
  {
   "input": [
    "[[1,2],[0],[0,3],[2],[5],[4]]",
    "0"
   ],
   "want": {
    "text": "4"
   },
   "note": "<p>Person 0 tells 1 and 2, and 2 tells 3. Persons 4 and 5 only know each other.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 314 144\" style=\"max-width:330px\" role=\"img\" aria-label=\"A graph with the edges 0-1, 0-2, 2-3 and 4-5. The people 0, 1, 2 and 3 are marked.\"><path class=\"edge hot\" d=\"M45.2 67.4L104.8 37.6\"/><path class=\"edge hot\" d=\"M45.2 82.6L104.8 112.4\"/><path class=\"edge hot\" d=\"M137 120L193 120\"/><path class=\"edge\" d=\"M290 47L290 103\"/><g class=\"node hot\"><circle cx=\"30\" cy=\"75\" r=\"17\"/><text x=\"30\" y=\"80\">0</text></g><g class=\"node hot\"><circle cx=\"120\" cy=\"30\" r=\"17\"/><text x=\"120\" y=\"35\">1</text></g><g class=\"node hot\"><circle cx=\"120\" cy=\"120\" r=\"17\"/><text x=\"120\" y=\"125\">2</text></g><g class=\"node hot\"><circle cx=\"210\" cy=\"120\" r=\"17\"/><text x=\"210\" y=\"125\">3</text></g><g class=\"node\"><circle cx=\"290\" cy=\"30\" r=\"17\"/><text x=\"290\" y=\"35\">4</text></g><g class=\"node\"><circle cx=\"290\" cy=\"120\" r=\"17\"/><text x=\"290\" y=\"125\">5</text></g></svg>"
  },
  {
   "input": [
    "[[1],[0],[]]",
    "2"
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>Person 2 has no friends, so nobody else hears it.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int countInformed(int[][] friends, int start) {\n        \n        return 0;\n    }\n}",
 "n": 62,
 "wants": [
  {
   "text": "1"
  },
  {
   "text": "2"
  },
  {
   "text": "1"
  },
  {
   "text": "3"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "4"
  },
  {
   "text": "2"
  },
  {
   "text": "3"
  },
  {
   "text": "8"
  },
  {
   "text": "6"
  },
  {
   "text": "1"
  },
  {
   "text": "12"
  },
  {
   "text": "15"
  },
  {
   "text": "5"
  },
  {
   "text": "17"
  },
  {
   "text": "1"
  },
  {
   "text": "25"
  },
  {
   "text": "19"
  },
  {
   "text": "998"
  },
  {
   "text": "895"
  },
  {
   "text": "10000"
  }
 ]
},
({
  valid(g, s) {
    const n = g.length;
    if (n < 1 || n > 10000) return "There must be from 1 to 10,000 people.";
    const seen = new Set();
    for (let i = 0; i < n; i++) for (const y of g[i]) { if (y < 0 || y >= n || y === i) return `Person ${i} can't be friends with ${y}.`; if (seen.has(i * n + y)) return `Person ${i} lists ${y} twice.`; seen.add(i * n + y); }
    for (const e of seen) { const a = Math.floor(e / n), b = e % n; if (!seen.has(b * n + a)) return `Person ${a} lists ${b} as a friend, but not the other way round.`; }
    if (seen.size > 60000) return "There can be at most 30,000 friendships.";
    return s < 0 || s >= n ? "start must be one of the people." : null;
  },
  slow(g, s) { const know = new Set([s]); for (let more = true; more;) { more = false; for (const x of [...know]) for (const y of g[x]) if (!know.has(y)) { know.add(y); more = true; } } return know.size; },
  tests(random) {
    const r = random(1702), groups = (n, m, q, size) => { const g = Array.from({ length: n }, () => []); for (let k = 0; k < m; k++) { const a = q.int(0, n - 1), from = a - (a % size), b = from + ((a - from + q.int(1, size - 1)) % size); if (!g[a].includes(b)) { g[a].push(b); g[b].push(a); } } return g; }, graph = (n, m, q, top = n) => { const g = Array.from({ length: n }, () => []); for (let k = 0; k < m; k++) { const a = q.int(0, top - 1), b = (a + q.int(1, top - 1)) % top; if (!g[a].includes(b)) { g[a].push(b); g[b].push(a); } } return g; };
    return [
      ["One person", [[]], 0], ["Two friends", [[1], [0]], 1], ["Two strangers", [[], []], 0], ["A circle", [[1, 2], [0, 2], [0, 1]], 1], ["A long chain", [[1], [0, 2], [1, 3], [2, 4], [3]], 0], ["Start in the middle", [[1], [0, 2], [1, 3], [2, 4], [3]], 2], ["Everyone knows everyone", [[1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2]], 3], ["Two groups, the smaller one", [[1], [0], [3, 4], [2, 4], [2, 3]], 0],
      ...Array.from({ length: 11 }, (_, i) => { const n = 5 + 3 * i; return [`Random, ${n} people`, graph(n, Math.floor(n * 0.9), r), r.int(0, n - 1)]; }),
      ["10,000 people in ten groups, many friends", () => [groups(10000, 28000, random(96), 1000), 0]], ["10,000 people in ten groups, few friends", () => [groups(10000, 12000, random(97), 1000), 9017]], ["One person knows all the others", () => [Array.from({ length: 10000 }, (_, i) => (i ? [0] : Array.from({ length: 9999 }, (_, k) => k + 1))), 0]],
    ];
  },
  growth: { note: "Here n is the number of people, and all of them hear the news.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => [Array.from({ length: n }, (_, i) => [(i - 1) >> 1, 2 * i + 1, 2 * i + 2].filter((x) => x >= 0 && x < n)), 0] },
}),
{"ref":[999,1999,3999,7999,15999],"fast":"n"});

add({
 "id": "paint-bucket",
 "title": "Paint Bucket",
 "level": "medium",
 "uses": "Grid as a graph, depth-first search",
 "goal": "O(V + E)",
 "sections": [
  "13.3 Getting from here to there",
  "13.7 Depth first"
 ],
 "topics": [
  "Grid",
  "Depth-first search"
 ],
 "method": "fill",
 "returns": "int[][]",
 "params": [
  {
   "name": "picture",
   "type": "int[][]"
  },
  {
   "name": "row",
   "type": "int"
  },
  {
   "name": "col",
   "type": "int"
  },
  {
   "name": "color",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A picture is a grid of pixels, and <code>picture[r][c]</code> is the number of the color in row <code>r</code> and column <code>c</code>.</p>\n<p>The paint bucket tool works like this: you click on the pixel in row <code>row</code> and column <code>col</code>. This pixel gets the new <code>color</code>, and so does <strong>every pixel that is connected to it and has the same old color</strong>. Two pixels are connected if they are next to each other: above, below, left or right. Diagonal neighbors don't count.</p>\n<p>Return the picture after the click.</p>",
 "constraints": "<ul><li>The picture has from <code>1</code> to <code>50</code> rows and from <code>1</code> to <code>50</code> columns.</li><li><code>0 &lt;= picture[r][c], color &lt;= 9</code></li><li><code>0 &lt;= row</code>, <code>0 &lt;= col</code>, and the pixel is inside the picture.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>This is a graph in disguise. What are the vertices? Which of them have an edge between them?</p>",
  "<p>Write a recursive method that paints one pixel and then calls itself for the four neighbors. When should it return without doing anything?</p>",
  "<p>The painted pixels don't have the old color any more, so you'll never visit them twice. But there is one case in which this doesn't work. Look at the third example.</p>"
 ],
 "examples": [
  {
   "input": [
    "[[1,1,0],[1,0,1],[1,1,1]]",
    "0",
    "1",
    "5"
   ],
   "want": {
    "text": "[[5,5,0],[5,0,5],[5,5,5]]"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 116 116\" style=\"max-width:122px\" role=\"img\" aria-label=\"A grid with three rows: 1 1 0, 1 0 1, 1 1 1. All the ones are marked, because they are connected.\"><g class=\"node hot\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"36\"/><text x=\"22\" y=\"27\">1</text></g><g class=\"node hot\"><rect x=\"40\" y=\"4\" width=\"36\" height=\"36\"/><text x=\"58\" y=\"27\">1</text></g><g class=\"node\"><rect x=\"76\" y=\"4\" width=\"36\" height=\"36\"/><text x=\"94\" y=\"27\">0</text></g><g class=\"node hot\"><rect x=\"4\" y=\"40\" width=\"36\" height=\"36\"/><text x=\"22\" y=\"63\">1</text></g><g class=\"node\"><rect x=\"40\" y=\"40\" width=\"36\" height=\"36\"/><text x=\"58\" y=\"63\">0</text></g><g class=\"node hot\"><rect x=\"76\" y=\"40\" width=\"36\" height=\"36\"/><text x=\"94\" y=\"63\">1</text></g><g class=\"node hot\"><rect x=\"4\" y=\"76\" width=\"36\" height=\"36\"/><text x=\"22\" y=\"99\">1</text></g><g class=\"node hot\"><rect x=\"40\" y=\"76\" width=\"36\" height=\"36\"/><text x=\"58\" y=\"99\">1</text></g><g class=\"node hot\"><rect x=\"76\" y=\"76\" width=\"36\" height=\"36\"/><text x=\"94\" y=\"99\">1</text></g></svg>"
  },
  {
   "input": [
    "[[0,1],[1,0]]",
    "0",
    "0",
    "7"
   ],
   "want": {
    "text": "[[7,1],[1,0]]"
   },
   "note": "<p>The other 0 only touches this one at a corner.</p>"
  },
  {
   "input": [
    "[[3,3]]",
    "0",
    "0",
    "3"
   ],
   "want": {
    "text": "[[3,3]]"
   },
   "note": "<p>The new color is the old one, so nothing changes.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int[][] fill(int[][] picture, int row, int col, int color) {\n        \n        return new int[0][];\n    }\n}",
 "n": 63,
 "wants": [
  {
   "text": "[[4]]"
  },
  {
   "text": "[[3,3],[3,3]]"
  },
  {
   "text": "[[0,0],[0,0]]"
  },
  {
   "text": "[[7,1],[1,0]]"
  },
  {
   "text": "[[9,9,2,1]]"
  },
  {
   "text": "[[1],[1],[2],[9]]"
  },
  {
   "text": "[[5,5],[5,5]]"
  },
  {
   "text": "[[2,2,2],[2,0,2],[2,2,2]]"
  },
  {
   "text": "[[1,1,1],[1,2,1],[1,1,1]]"
  },
  {
   "text": "[[3,0,0],[3,0,0]]"
  },
  {
   "text": "[[1,0,1,1],[3,1,0,0],[3,1,0,0]]"
  },
  {
   "text": "[[1,0,2,2,0],[0,0,0,2,0],[0,1,0,2,0],[1,1,0,0,1]]"
  },
  {
   "text": "[[1,0,0,1,0,1],[1,0,0,1,1,1],[1,0,2,0,0,1],[0,2,2,2,2,0],[2,2,0,0,2,0]]"
  },
  {
   "text": "[[0,1,1],[0,0,1],[1,1,0],[0,0,0],[0,0,1],[1,1,4]]"
  },
  {
   "text": "[[1,1,1,1],[0,1,0,1]]"
  },
  {
   "text": "[[1,1,0,0,4],[0,0,0,4,4],[0,1,0,0,4]]"
  },
  {
   "text": "[[0,0,1,0,0,0],[0,0,1,1,1,1],[1,1,1,0,1,0],[4,1,1,0,1,0]]"
  },
  {
   "text": "[[0,0,0],[1,1,1],[0,1,1],[0,1,4],[0,0,1]]"
  },
  {
   "text": "[[0,1,1,0],[1,0,0,0],[0,1,0,0],[0,0,0,4],[0,0,4,4],[0,0,0,4]]"
  },
  {
   "hash": "xn1lhh.1nzlkyl",
   "text": "[[2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2, … (50 values)"
  },
  {
   "hash": "1m34qh5.1her07i",
   "text": "[[8,8,0,1,1,1,1,1,1,1,1,0,0,1,1,0,1,1,0,1,1,1,0,0,1,1,1,1,0, … (50 values)"
  },
  {
   "hash": "1vq33vj.1yi7xvf",
   "text": "[[6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6, … (50 values)"
  },
  {
   "hash": "14o98rh.ensfvc",
   "text": "[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1, … (50 values)"
  }
 ]
},
({
  valid(p, r, c, k) {
    if (p.length < 1 || p.length > 50 || p[0].length < 1 || p[0].length > 50 || p.some((x) => x.length !== p[0].length)) return "The picture needs from 1 to 50 rows and columns, and all the rows must have the same length.";
    if (p.some((x) => x.some((v) => v < 0 || v > 9)) || k < 0 || k > 9) return "Every color must be from 0 to 9.";
    return r < 0 || r >= p.length || c < 0 || c >= p[0].length ? "The pixel must be inside the picture." : null;
  },
  slow(p, r, c, k) { const old = p[r][c], hit = new Set([r + "," + c]); for (let more = true; more;) { more = false; for (const s of [...hit]) { const [y, x] = s.split(",").map(Number); for (const [a, b] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) if (p[a] && p[a][b] === old && !hit.has(a + "," + b)) { hit.add(a + "," + b); more = true; } } } return p.map((q, y) => q.map((v, x) => (hit.has(y + "," + x) ? k : v))); },
  tests(random) {
    const r = random(1703), pic = (h, w, top, q) => Array.from({ length: h }, () => q.ints(w, 0, top));
    return [
      ["One pixel", [[1]], 0, 0, 4], ["The color stays the same", [[3, 3], [3, 3]], 0, 1, 3], ["Everything has one color", [[2, 2], [2, 2]], 1, 1, 0], ["Only the corner touches", [[0, 1], [1, 0]], 0, 0, 7], ["One row", [[1, 1, 2, 1]], 0, 0, 9], ["One column", [[1], [1], [2], [1]], 3, 0, 9], ["The new color is next to it", [[1, 5], [1, 1]], 0, 0, 5], ["A ring", [[1, 1, 1], [1, 0, 1], [1, 1, 1]], 0, 0, 2], ["Inside the ring", [[1, 1, 1], [1, 0, 1], [1, 1, 1]], 1, 1, 2],
      ...Array.from({ length: 10 }, (_, i) => { const h = 2 + (i % 5), w = 3 + (i % 4), p = pic(h, w, 1, r); return [`Random, ${h} by ${w}`, p, r.int(0, h - 1), r.int(0, w - 1), r.int(0, 4)]; }),
      ["50 by 50, one color", () => [Array.from({ length: 50 }, () => new Array(50).fill(1)), 25, 25, 2]], ["50 by 50, random", () => [Array.from({ length: 50 }, () => { const q = random(98); return Array.from({ length: 50 }, () => (q.next() < 0.7 ? 1 : 0)); }), 0, 0, 8]], ["50 by 50, a long snake", () => [Array.from({ length: 50 }, (_, y) => Array.from({ length: 50 }, (_, x) => (y % 2 === 0 || x === (y % 4 === 1 ? 49 : 0) ? 1 : 0))), 0, 0, 6]], ["50 by 50, the color stays the same", () => [Array.from({ length: 50 }, () => new Array(50).fill(1)), 0, 0, 1]],
    ];
  },
  growth: { note: "Here n is the number of pixels, and they all have the same color.", sizes: [100, 225, 400, 900, 1600], args: (n) => { const k = Math.sqrt(n); return [Array.from({ length: k }, () => new Array(k).fill(1)), 0, 0, 2]; } },
}),
{"ref":[402,902,1602,3602,6402],"fast":"n"});

add({
 "id": "two-teams",
 "title": "Two Teams",
 "level": "medium",
 "uses": "Adjacency lists, breadth-first search",
 "goal": "O(V + E)",
 "sections": [
  "13.6 Storing a graph",
  "13.8 Breadth first"
 ],
 "topics": [
  "Graph",
  "Breadth-first search",
  "Two colors"
 ],
 "method": "twoTeams",
 "returns": "boolean",
 "params": [
  {
   "name": "rivals",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A coach has to divide the players into <strong>two teams</strong>. But some players are rivals, and rivals can't be on the same team.</p>\n<p>The rivals are stored as adjacency lists: <code>rivals[i]</code> holds the numbers of all the rivals of player <code>i</code>. If <code>a</code> is a rival of <code>b</code>, then <code>b</code> is a rival of <code>a</code>, too.</p>\n<p>Return <code>true</code> if the players can be divided that way, and <code>false</code> if they can't. The teams don't have to have the same size.</p>",
 "constraints": "<ul><li>There are from <code>1</code> to <code>10,000</code> players, and at most <code>30,000</code> pairs of rivals.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Put player 0 on the first team. What does that tell you about the rivals of player 0? And about their rivals?</p>",
  "<p>So this is a walk through the graph, in which you write down a team for each player. When do you notice that it doesn't work?</p>",
  "<p>When you meet a rival who has a team already, check it. If it is the same team as yours, there is no solution.</p>",
  "<p>Not everyone has to be connected with player 0. What do you do with players who don't have a team after your walk?</p>"
 ],
 "examples": [
  {
   "input": [
    "[[1,3],[0,2],[1,3],[0,2]]"
   ],
   "want": {
    "text": "true"
   },
   "note": "<p>Players 0 and 2 form one team, and 1 and 3 the other one.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 154 144\" style=\"max-width:162px\" role=\"img\" aria-label=\"A square with the edges 0-1, 1-2, 2-3 and 3-0. The players 0 and 2 are marked.\"><path class=\"edge\" d=\"M47 30L113 30\"/><path class=\"edge\" d=\"M130 47L130 103\"/><path class=\"edge\" d=\"M113 120L47 120\"/><path class=\"edge\" d=\"M30 103L30 47\"/><g class=\"node hot\"><circle cx=\"30\" cy=\"30\" r=\"17\"/><text x=\"30\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"130\" cy=\"30\" r=\"17\"/><text x=\"130\" y=\"35\">1</text></g><g class=\"node hot\"><circle cx=\"130\" cy=\"120\" r=\"17\"/><text x=\"130\" y=\"125\">2</text></g><g class=\"node\"><circle cx=\"30\" cy=\"120\" r=\"17\"/><text x=\"30\" y=\"125\">3</text></g></svg>"
  },
  {
   "input": [
    "[[1,2],[0,2],[0,1]]"
   ],
   "want": {
    "text": "false"
   },
   "note": "<p>All three are rivals of each other. Whoever is third has a rival in both teams.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 154 139\" style=\"max-width:162px\" role=\"img\" aria-label=\"A triangle with the edges 0-1, 1-2 and 2-0.\"><path class=\"edge\" d=\"M47 30L113 30\"/><path class=\"edge\" d=\"M121.4 44.7L88.6 100.3\"/><path class=\"edge\" d=\"M71.4 100.3L38.6 44.7\"/><g class=\"node\"><circle cx=\"30\" cy=\"30\" r=\"17\"/><text x=\"30\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"130\" cy=\"30\" r=\"17\"/><text x=\"130\" y=\"35\">1</text></g><g class=\"node\"><circle cx=\"80\" cy=\"115\" r=\"17\"/><text x=\"80\" y=\"120\">2</text></g></svg>"
  },
  {
   "input": [
    "[[],[]]"
   ],
   "want": {
    "text": "true"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public boolean twoTeams(int[][] rivals) {\n        \n        return false;\n    }\n}",
 "n": 64,
 "wants": [
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  },
  {
   "text": "true"
  },
  {
   "text": "false"
  }
 ]
},
({
  valid(g) {
    const n = g.length;
    if (n < 1 || n > 10000) return "There must be from 1 to 10,000 players.";
    const seen = new Set();
    for (let i = 0; i < n; i++) for (const y of g[i]) { if (y < 0 || y >= n || y === i) return `Player ${i} can't be a rival of ${y}.`; if (seen.has(i * n + y)) return `Player ${i} lists ${y} twice.`; seen.add(i * n + y); }
    for (const e of seen) { const a = Math.floor(e / n), b = e % n; if (!seen.has(b * n + a)) return `Player ${a} lists ${b} as a rival, but not the other way round.`; }
    return seen.size > 60000 ? "There can be at most 30,000 pairs of rivals." : null;
  },
  slow(g) { if (g.length > 12) return undefined; for (let m = 0; m < 1 << g.length; m++) if (g.every((l, i) => l.every((y) => ((m >> i) & 1) !== ((m >> y) & 1)))) return true; return false; },
  tests(random) {
    const r = random(1704), add = (g, a, b) => { if (a !== b && !g[a].includes(b)) { g[a].push(b); g[b].push(a); } };
    const make = (n, m, q, bad) => { const g = Array.from({ length: n }, () => []), team = Array.from({ length: n }, () => q.int(0, 1)); for (let k = 0; k < m; k++) { const a = q.int(0, n - 1), b = q.int(0, n - 1); if (team[a] !== team[b]) add(g, a, b); } if (bad) { const s = q.shuffle(Array.from({ length: n }, (_, i) => i)); for (let k = 0; k < bad; k++) add(g, s[k], s[(k + 1) % bad]); } return g; };
    const many = (q, bad) => { const g = []; for (let k = 0; k < 10; k++) make(1000, 5000, q, k === 9 ? bad : 0).forEach((l) => g.push(l.map((x) => x + 1000 * k))); return g; };
    const ring = (n) => { const g = Array.from({ length: n }, () => []); for (let i = 0; i < n; i++) add(g, i, (i + 1) % n); return g; };
    return [
      ["One player", [[]]], ["Two rivals", [[1], [0]]], ["No rivals at all", [[], [], []]], ["A triangle", ring(3)], ["A square", ring(4)], ["A ring of five", ring(5)], ["A ring of six", ring(6)], ["A star", [[1, 2, 3, 4], [0], [0], [0], [0]]], ["The trouble is in a second group", [[1], [0], [3, 4], [2, 4], [2, 3]]], ["Player 0 has no rivals", [[], [2, 3], [1, 3], [1, 2]]], ["Two groups, both fine", [[1], [0], [3], [2]]],
      ...Array.from({ length: 12 }, (_, i) => { const n = 5 + (i % 8); return [`Random, ${n} players`, make(n, 3 * n, r, i % 3 === 2 ? 3 : 0)]; }),
      ["10,000 players, it works", () => [many(random(99))]], ["10,000 players, one ring of 101 players", () => [many(random(100), 101)]], ["1,000 players in a ring", () => [ring(1000)]], ["999 players in a ring", () => [ring(999)]],
    ];
  },
  growth: { note: "Here n is the number of players, and each one has at most 3 rivals.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => [Array.from({ length: n }, (_, i) => [(i - 1) >> 1, 2 * i + 1, 2 * i + 2].filter((x) => x >= 0 && x < n))] },
}),
{"ref":[1249,2499,4999,9999,19999],"fast":"n"});

add({
 "id": "build-in-rounds",
 "title": "Build It in Rounds",
 "level": "hard",
 "uses": "Directed graph, queue",
 "goal": "O(V + E)",
 "sections": [
  "13.4 One-way streets",
  "13.6 Storing a graph",
  "13.8 Breadth first"
 ],
 "topics": [
  "Directed acyclic graph",
  "In-degree",
  "Queue"
 ],
 "method": "countRounds",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  },
  {
   "name": "before",
   "type": "int[][]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>To build a house, <code>n</code> tasks have to be done. They are numbered from <code>0</code> to <code>n - 1</code>. <code>before[i]</code> is <code>[a, b]</code>, which means that task <code>a</code> must be finished before task <code>b</code> can start.</p>\n<p>The work goes in rounds. In each round, the workers do <strong>every task that is possible at that moment</strong>, all at the same time. When these are finished, the next round begins.</p>\n<p>Return the <strong>number of rounds</strong> until everything is done. If it can never be done, because some tasks wait for each other in a circle, return <code>-1</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 10,000</code></li><li><code>0 &lt;= before.length &lt;= 20,000</code></li><li><code>a</code> and <code>b</code> are different, and no entry occurs twice.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Which tasks can be done in the first round? What do they have in common, if you look at the arrows?</p>",
  "<p>Count for each task how many others it still waits for. When a task is finished, some of these numbers go down. Which task is possible next?</p>",
  "<p>Going through all the entries again in every round is too slow. Store for each task a list of the tasks that wait for it.</p>",
  "<p>Put every task into a queue as soon as it doesn't wait for anything any more. One round is everything that is in the queue at its beginning. How do you notice a circle at the end?</p>"
 ],
 "examples": [
  {
   "input": [
    "5",
    "[[0,2],[1,2],[2,3],[1,4]]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>In the first round, tasks 0 and 1 are done, then 2 and 4, and then 3.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 254 134\" style=\"max-width:267px\" role=\"img\" aria-label=\"Arrows lead from 0 and 1 to 2, from 2 to 3, and from 1 to 4.\"><path class=\"edge\" d=\"M47 30L110 30M101 35L110 30L101 25\"/><path class=\"edge\" d=\"M43.3 99.4L114.4 42.5M110.5 52L114.4 42.5L104.2 44.2\"/><path class=\"edge\" d=\"M147 30L210 30M201 35L210 30L201 25\"/><path class=\"edge\" d=\"M47 110L110 110M101 115L110 110L101 105\"/><g class=\"node\"><circle cx=\"30\" cy=\"30\" r=\"17\"/><text x=\"30\" y=\"35\">0</text></g><g class=\"node\"><circle cx=\"30\" cy=\"110\" r=\"17\"/><text x=\"30\" y=\"115\">1</text></g><g class=\"node\"><circle cx=\"130\" cy=\"30\" r=\"17\"/><text x=\"130\" y=\"35\">2</text></g><g class=\"node\"><circle cx=\"230\" cy=\"30\" r=\"17\"/><text x=\"230\" y=\"35\">3</text></g><g class=\"node\"><circle cx=\"130\" cy=\"110\" r=\"17\"/><text x=\"130\" y=\"115\">4</text></g></svg>"
  },
  {
   "input": [
    "3",
    "[[0,1],[1,2],[2,1]]"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>Tasks 1 and 2 wait for each other.</p>"
  },
  {
   "input": [
    "4",
    "[]"
   ],
   "want": {
    "text": "1"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int countRounds(int n, int[][] before) {\n        \n        return 0;\n    }\n}",
 "n": 65,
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
   "text": "4"
  },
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
   "text": "5"
  },
  {
   "text": "2"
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
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "-1"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "4"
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
   "text": "5"
  },
  {
   "text": "-1"
  },
  {
   "text": "13"
  },
  {
   "text": "2001"
  },
  {
   "text": "-1"
  }
 ]
},
({
  valid(n, e) {
    if (n < 1 || n > 10000) return "n must be from 1 to 10,000.";
    if (e.length > 20000) return "There can be at most 20,000 entries.";
    if (e.some((x) => x.length !== 2 || x[0] === x[1] || x.some((y) => y < 0 || y >= n))) return "Each entry needs two different tasks from 0 to n - 1.";
    return new Set(e.map((x) => x[0] * n + x[1])).size < e.length ? "No entry can occur twice." : null;
  },
  slow(n, e) { if (n > 1000) return undefined; const done = new Set(); let rounds = 0; while (done.size < n) { const now = []; for (let t = 0; t < n; t++) if (!done.has(t) && e.every(([a, b]) => b !== t || done.has(a))) now.push(t); if (!now.length) return -1; now.forEach((t) => done.add(t)); rounds++; } return rounds; },
  tests(random) {
    const r = random(1705), make = (n, m, q, circle) => { const name = q.shuffle(Array.from({ length: n }, (_, i) => i)), seen = new Set(), out = []; for (let k = 0; k < m; k++) { let a = q.int(0, n - 1), b = q.int(0, n - 1); if (a === b) continue; if (a > b) [a, b] = [b, a]; if (!seen.has(a * n + b)) { seen.add(a * n + b); out.push([name[a], name[b]]); } } if (circle && out.length) { const [a, b] = q.pick(out); out.push([b, a]); } return q.shuffle(out); };
    return [
      ["One task", 1, []], ["Everything at once", 4, []], ["One after the other", 4, [[0, 1], [1, 2], [2, 3]]], ["One after the other, backwards", 4, [[3, 2], [2, 1], [1, 0]]], ["A circle", 3, [[0, 1], [1, 2], [2, 0]]], ["A circle behind a normal task", 4, [[0, 1], [1, 2], [2, 3], [3, 1]]], ["Two tasks wait for each other", 2, [[0, 1], [1, 0]]], ["A short and a long way to the same task", 5, [[0, 4], [0, 1], [1, 2], [2, 3], [3, 4]]], ["One task waits for all the others", 5, [[0, 4], [1, 4], [2, 4], [3, 4]]], ["All the others wait for one task", 5, [[0, 1], [0, 2], [0, 3], [0, 4]]], ["Two separate houses", 6, [[0, 1], [1, 2], [3, 4]]],
      ...Array.from({ length: 12 }, (_, i) => { const n = 5 + 3 * i; return [`Random, ${n} tasks${i % 4 === 3 ? ", with a circle" : ""}`, n, make(n, Math.floor(1.3 * n), r, i % 4 === 3)]; }),
      ["Random, 10,000 tasks", () => [10000, make(10000, 20000, random(101))]], ["10,000 tasks, a chain of 2,000", () => { const q = random(102); return [10000, q.shuffle([...Array.from({ length: 1999 }, (_, i) => [i, i + 1]), ...Array.from({ length: 16000 }, (_, i) => [i % 2000, 2000 + Math.floor(i / 2)])])]; }], ["2,000 tasks in one circle", () => [10000, Array.from({ length: 2000 }, (_, i) => [i, (i + 1) % 2000])]],
    ];
  },
  growth: { note: "Here n is the number of tasks. There are about 2n entries.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => [n, [...Array.from({ length: n - 1 }, (_, i) => [i, i + 1]), ...Array.from({ length: n - 2 }, (_, i) => [i, i + 2])].filter(([a, b]) => Math.floor(4 * a / n) === Math.floor(4 * b / n))] },
}),
{"ref":[2040,4102,8227,16477,32977],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[13] = list;
})(typeof self !== "undefined" ? self : globalThis);

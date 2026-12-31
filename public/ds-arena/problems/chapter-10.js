/* Made by author/build.js from author/chapter-10/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "as-flat-as-possible",
 "title": "As Flat as Possible",
 "level": "easy",
 "uses": "Binary tree, counting levels",
 "goal": "O(log n)",
 "sections": [
  "10.4 AVL trees: strict about heights"
 ],
 "topics": [
  "Height",
  "Binary tree"
 ],
 "method": "smallestHeight",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>You want to put <code>n</code> values into a binary tree that is <strong>as flat as possible</strong>. Return the height of that tree.</p>\n<p>The height is the number of links on the longest way from the root down to a leaf. So a tree with a single node has the height 0.</p>\n<p>Your method must run in <strong>O(log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= n &lt;= 1,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>How many nodes fit on level 0, on level 1, on level 2? Fill the levels one after the other until all the nodes have a place.</p>",
  "<p>Keep three numbers in a loop: the current level, how many nodes fit on it, and how many nodes still need a place.</p>"
 ],
 "examples": [
  {
   "input": [
    "6"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The first two levels have room for 1 + 2 = 3 nodes. The other three nodes need a third level.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 200.4 152\" style=\"max-width:210px\" role=\"img\" aria-label=\"A tree with six nodes on three levels.\"><path class=\"edge\" d=\"M103.7 32.5L65.4 65.5\"/><path class=\"edge\" d=\"M128 32.5L166.3 65.5\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge\" d=\"M170.4 89.8L155.1 116.2\"/><g class=\"node\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">1</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">2</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">3</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">4</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">5</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">6</text></g></svg>"
  },
  {
   "input": [
    "7"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>Seven nodes fill the three levels exactly.</p>"
  },
  {
   "input": [
    "1"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int smallestHeight(int n) {\n        \n        return 0;\n    }\n}",
 "n": 46,
 "limit": 1000,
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
   "text": "2"
  },
  {
   "text": "2"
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
   "text": "3"
  },
  {
   "text": "4"
  },
  {
   "text": "4"
  },
  {
   "text": "6"
  },
  {
   "text": "9"
  },
  {
   "text": "10"
  },
  {
   "text": "10"
  },
  {
   "text": "18"
  },
  {
   "text": "19"
  },
  {
   "text": "19"
  },
  {
   "text": "5"
  },
  {
   "text": "9"
  },
  {
   "text": "12"
  },
  {
   "text": "13"
  },
  {
   "text": "18"
  },
  {
   "text": "6"
  },
  {
   "text": "8"
  },
  {
   "text": "13"
  }
 ]
},
({
  limit: 1000,
  valid: (n) => n < 1 || n > 1e6 ? "n must be from 1 to 1,000,000." : null,
  slow: (n) => n.toString(2).length - 1,
  tests(random) { const r = random(1401); return [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 100, 1023, 1024, 1025, 524287, 524288, 1000000].map((n) => [`n = ${n.toLocaleString("en-US")}`, n]), ...Array.from({ length: 8 }, (_, i) => ["Random", r.int(10, 10 ** (2 + (i % 5)))])]; },
  growth: { note: "Here n is the number of nodes.", sizes: [16, 64, 256, 1024, 4096, 16384], args: (n) => [n] },
}),
{"ref":[5,7,9,11,13,15],"fast":"log"});

add({
 "id": "leaning-tree",
 "title": "The Leaning Tree",
 "level": "easy",
 "uses": "Binary tree, recursion",
 "goal": "O(n)",
 "sections": [
  "10.4 AVL trees: strict about heights"
 ],
 "topics": [
  "Height",
  "Balance",
  "Recursion"
 ],
 "method": "lean",
 "returns": "int",
 "params": [
  {
   "name": "root",
   "type": "tree"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "value",
     "type": "int"
    },
    {
     "name": "left",
     "type": "Node"
    },
    {
     "name": "right",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int value;\n    Node left;\n    Node right;\n\n    Node(int value) {\n        this.value = value;\n    }\n}"
  }
 ],
 "rules": [],
 "html": "<p>An AVL tree has to know which way a node leans. Compute it for the root: return the <strong>height of the left subtree minus the height of the right subtree</strong>.</p>\n<p>The height is the number of links on the longest way down to a leaf. A single node has the height 0, and an <strong>empty subtree has the height -1</strong>.</p>\n<p>So a positive result means that the tree leans to the left, and 0 means that both sides have the same height.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes.</li><li><code>1 &lt;= value &lt;= 100,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Write a method that returns the height of any subtree. You need it twice.</p>",
  "<p>The height of a node is one more than the height of its taller side. Why does the -1 for an empty subtree fit so well here?</p>"
 ],
 "examples": [
  {
   "input": [
    "[50,30,70,20,null,null,null,10]"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The left subtree has the height 2, and the right one has the height 0. This root is out of balance.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 169.1 206\" style=\"max-width:178px\" role=\"img\" aria-label=\"The root 50 has the children 30 and 70. Below 30, on the left, is 20, and below 20, on the left, is 10.\"><path class=\"edge\" d=\"M107.8 35.8L92.6 62.2\"/><path class=\"edge\" d=\"M123.9 35.8L139.1 62.2\"/><path class=\"edge\" d=\"M76.5 89.8L61.3 116.2\"/><path class=\"edge\" d=\"M45.3 143.8L30 170.2\"/><g class=\"node\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">50</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"76\" r=\"16\"/><text x=\"84.6\" y=\"81\">30</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">70</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"130\" r=\"16\"/><text x=\"53.3\" y=\"135\">20</text></g><g class=\"node\"><circle cx=\"22\" cy=\"184\" r=\"16\"/><text x=\"22\" y=\"189\">10</text></g></svg>"
  },
  {
   "input": [
    "[50,null,70]"
   ],
   "want": {
    "text": "-1"
   },
   "note": "<p>The left subtree is empty, so its height is -1. The right one has the height 0.</p>"
  },
  {
   "input": [
    "[50]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int lean(Node root) {\n        \n        return 0;\n    }\n}",
 "n": 47,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "-1"
  },
  {
   "text": "0"
  },
  {
   "text": "2"
  },
  {
   "text": "-3"
  },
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
   "text": "4"
  },
  {
   "text": "6"
  },
  {
   "text": "8"
  },
  {
   "text": "9"
  },
  {
   "text": "-3"
  },
  {
   "text": "3"
  },
  {
   "text": "-4"
  },
  {
   "text": "12"
  },
  {
   "text": "-2"
  },
  {
   "text": "-1"
  },
  {
   "text": "-999"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((y) => y !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    return v.some((y) => y < 1 || y > 100000) ? "Every value must be from 1 to 100,000." : null;
  },
  slow(t) { const deep = (r) => { let line = r ? [r] : [], h = -1; while (line.length) { h++; line = line.flatMap((x) => [x.l, x.r].filter(Boolean)); } return h; }, r = Judge.nodes(t); return deep(r.l) - deep(r.r); },
  tests(random) {
    const r = random(1402), up = (n) => Array.from({ length: n }, (_, i) => i + 1);
    return [
      ["One node", [1]], ["Only a left child", [2, 1]], ["Only a right child", [1, null, 2]], ["Two children", [2, 1, 3]], ["Leans to the left by 2", Judge.bst([3, 2, 1])], ["Leans to the right by 3", Judge.bst([1, 2, 3, 4])], ["Both sides are chains", Judge.bst([5, 4, 3, 6, 7])], ["Many nodes on the lower side", Judge.bst([50, 20, 10, 30, 5, 15, 25, 35, 60, 70, 80, 90])], ["A full tree", [4, 2, 6, 1, 3, 5, 7]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 5 * i} nodes`, Judge.bst(r.distinct(5 + 5 * i, 1, 300))]),
      ["Random, 10,000 nodes", () => [Judge.bst(random(74).distinct(10000, 1, 100000))]], ["1,000 nodes in a chain", () => [Judge.bst(up(1000))]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Judge.bst(r.distinct(n, 1, 100000))] },
}),
{"ref":[501,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "is-it-balanced",
 "title": "Is It in Balance?",
 "level": "medium",
 "uses": "Binary tree, recursion",
 "goal": "O(n)",
 "sections": [
  "10.4 AVL trees: strict about heights"
 ],
 "topics": [
  "Height",
  "Balance",
  "Recursion"
 ],
 "method": "isBalanced",
 "returns": "boolean",
 "params": [
  {
   "name": "root",
   "type": "tree"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "value",
     "type": "int"
    },
    {
     "name": "left",
     "type": "Node"
    },
    {
     "name": "right",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int value;\n    Node left;\n    Node right;\n\n    Node(int value) {\n        this.value = value;\n    }\n}"
  }
 ],
 "rules": [],
 "html": "<p>A binary tree is in balance if, at <strong>every node</strong>, the heights of the left and the right subtree differ by <strong>at most 1</strong>. This is the rule of AVL trees.</p>\n<p>Return <code>true</code> if the tree is in balance, and <code>false</code> if it isn't. An empty subtree has the height -1, and an empty tree is in balance.</p>\n<p>Computing the height again for every node repeats a lot of work. Try to do it in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li>The tree has from <code>0</code> to <code>10,000</code> nodes.</li><li><code>1 &lt;= value &lt;= 100,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>It isn't enough to check the root. Look at the second example.</p>",
  "<p>You could write a method for the height, and check both subtrees of every node. That gives the right answers. Which heights are computed more than once?</p>",
  "<p>To avoid that, a single recursive method should return two things: the height, and whether everything below is in balance. There is a trick to do this with one number. Which number can never be a height?</p>"
 ],
 "examples": [
  {
   "input": [
    "[40,20,60,10,30,null,70,5]"
   ],
   "want": {
    "text": "true"
   },
   "note": "<p>At the root, the heights are 2 and 1. At 20 they are 1 and 0.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 206\" style=\"max-width:243px\" role=\"img\" aria-label=\"The root 40 has the children 20 and 60. Node 20 has the children 10 and 30, node 60 has the right child 70, and node 10 has the left child 5.\"><path class=\"edge\" d=\"M121 34.1L95.1 63.9\"/><path class=\"edge\" d=\"M142 34.1L167.9 63.9\"/><path class=\"edge\" d=\"M76.5 89.8L61.3 116.2\"/><path class=\"edge\" d=\"M92.6 89.8L107.8 116.2\"/><path class=\"edge\" d=\"M186.4 89.8L201.7 116.2\"/><path class=\"edge\" d=\"M45.3 143.8L30 170.2\"/><g class=\"node\"><circle cx=\"131.5\" cy=\"22\" r=\"16\"/><text x=\"131.5\" y=\"27\">40</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"76\" r=\"16\"/><text x=\"84.6\" y=\"81\">20</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">60</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"130\" r=\"16\"/><text x=\"53.3\" y=\"135\">10</text></g><g class=\"node\"><circle cx=\"115.8\" cy=\"130\" r=\"16\"/><text x=\"115.8\" y=\"135\">30</text></g><g class=\"node\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">70</text></g><g class=\"node\"><circle cx=\"22\" cy=\"184\" r=\"16\"/><text x=\"22\" y=\"189\">5</text></g></svg>"
  },
  {
   "input": [
    "[40,20,60,10,null,null,70,5,null,null,80]"
   ],
   "want": {
    "text": "false"
   },
   "note": "<p>Both sides of the root have the same height. But at node 20, the heights are 1 and -1.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 206\" style=\"max-width:243px\" role=\"img\" aria-label=\"The root 40 has the children 20 and 60. Below 20, on the left, are 10 and then 5. Below 60, on the right, are 70 and then 80. The nodes 20 and 60 are marked.\"><path class=\"edge\" d=\"M107.8 35.8L92.6 62.2\"/><path class=\"edge\" d=\"M123.9 35.8L139.1 62.2\"/><path class=\"edge\" d=\"M76.5 89.8L61.3 116.2\"/><path class=\"edge\" d=\"M155.1 89.8L170.4 116.2\"/><path class=\"edge\" d=\"M45.3 143.8L30 170.2\"/><path class=\"edge\" d=\"M186.4 143.8L201.7 170.2\"/><g class=\"node\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">40</text></g><g class=\"node hot\"><circle cx=\"84.6\" cy=\"76\" r=\"16\"/><text x=\"84.6\" y=\"81\">20</text></g><g class=\"node hot\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">60</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"130\" r=\"16\"/><text x=\"53.3\" y=\"135\">10</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"130\" r=\"16\"/><text x=\"178.4\" y=\"135\">70</text></g><g class=\"node\"><circle cx=\"22\" cy=\"184\" r=\"16\"/><text x=\"22\" y=\"189\">5</text></g><g class=\"node\"><circle cx=\"209.7\" cy=\"184\" r=\"16\"/><text x=\"209.7\" y=\"189\">80</text></g></svg>"
  },
  {
   "input": [
    "[]"
   ],
   "want": {
    "text": "true"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public boolean isBalanced(Node root) {\n        \n        return false;\n    }\n}",
 "n": 48,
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
   "text": "false"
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
   "text": "false"
  },
  {
   "text": "false"
  },
  {
   "text": "false"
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
   "text": "false"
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
   "text": "false"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((y) => y !== null);
    if (v.length > 10000) return "The tree can have at most 10,000 nodes.";
    return v.some((y) => y < 1 || y > 100000) ? "Every value must be from 1 to 100,000." : null;
  },
  slow(t) { let ok = true; const h = (x) => { if (!x) return -1; const a = h(x.l), b = h(x.r); if (Math.abs(a - b) > 1) ok = false; return 1 + Math.max(a, b); }; h(Judge.nodes(t)); return ok; },
  tests(random) {
    const r = random(1403), up = (n) => Array.from({ length: n }, (_, i) => i + 1);
    const avl = (h, q) => (h < 0 ? null : { v: q.int(1, 9999), l: avl(h - 1, q), r: avl(q.next() < 0.5 ? h - 1 : h - 2, q) }), add = (t, q) => { let x = t; while (x.l || x.r) x = x.l || x.r; x.l = { v: 1, l: { v: 1, l: { v: 1 } } }; return t; };
    return [
      ["Empty tree", []], ["One node", [1]], ["One child", [1, 2]], ["Two links to the left", [3, 2, null, 1]], ["Two links to the right", [1, null, 2, null, 3]], ["Zigzag", [1, 3, null, null, 2]], ["A full tree", [4, 2, 6, 1, 3, 5, 7]], ["The root is fine, a child isn't", [40, 20, 60, 10, null, null, 70, 5, null, null, 80]], ["Leaves on two levels", [5, 3, 8, 1]], ["A difference of 2 at the root", [5, 3, 8, 2, 4, null, null, 1, null, null, null, 9]],
      ...Array.from({ length: 6 }, (_, i) => ["Random, in balance", Judge.level(avl(2 + (i % 4), r))]), ...Array.from({ length: 6 }, (_, i) => ["Random, out of balance far down", Judge.level(add(avl(2 + (i % 4), r), r))]), ...Array.from({ length: 4 }, (_, i) => [`Random shape, ${6 + 4 * i} nodes`, r.tree(r.ints(6 + 4 * i, 1, 99))]),
      ["10,000 nodes, in balance", () => [Judge.balanced(up(10000))]], ["Many nodes, out of balance at one place", () => [Judge.level(add(Judge.nodes(Judge.balanced(up(9990))), r))]],
    ];
  },
  growth: { note: "Here n is the number of nodes, and the tree is in balance.", sizes: [255, 511, 1023, 2047, 4095], args: (n) => [new Array(n).fill(1)] },
}),
{"ref":[512,1024,2048,4096,8192],"fast":"n"});

add({
 "id": "the-closest-so-far",
 "title": "The Closest So Far",
 "level": "medium",
 "uses": "TreeSet, Java's balanced search tree",
 "goal": "O(n log n)",
 "sections": [
  "10.5 2-3 trees in disguise",
  "10.7 Strict or relaxed?"
 ],
 "topics": [
  "TreeSet",
  "Balanced search tree"
 ],
 "method": "closestSoFar",
 "returns": "int[]",
 "params": [
  {
   "name": "guesses",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>In a game, the players make guesses one after the other. After each guess, the screen shows <strong>how close it is to the closest guess before it</strong>.</p>\n<p>Return an array with these differences. The first guess has nothing before it, so its entry is <code>-1</code>.</p>\n<p>Comparing each guess with all the earlier ones takes O(n²) time. Your method must run in <strong>O(n log n)</strong> time.</p>\n<p>Java's <code>TreeSet&lt;Integer&gt;</code> is a balanced search tree. For a set <code>s</code>,</p>\n<ul><li><code>s.add(x)</code> adds a value,</li><li><code>s.floor(x)</code> returns the largest value that is <strong>at most</strong> <code>x</code>, or <code>null</code> if there is none,</li><li><code>s.ceiling(x)</code> returns the smallest value that is <strong>at least</strong> <code>x</code>, or <code>null</code> if there is none.</li></ul>\n<p>Each of them takes O(log n) steps.</p>",
 "constraints": "<ul><li><code>1 &lt;= guesses.length &lt;= 20,000</code></li><li><code>0 &lt;= guesses[i] &lt;= 1,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Suppose all the earlier guesses are in sorted order. Which two of them could be the closest one to your new guess?</p>",
  "<p>Use <code>Integer</code> variables for the results of <code>floor</code> and <code>ceiling</code>, because an <code>int</code> can't be <code>null</code>. When is one of them <code>null</code>?</p>"
 ],
 "examples": [
  {
   "input": [
    "[50,20,44,60]"
   ],
   "want": {
    "text": "[-1,30,6,10]"
   },
   "note": "<p>The guess 44 comes after 50 and 20. The closest one is 50, and the difference is 6.</p>"
  },
  {
   "input": [
    "[7,7]"
   ],
   "want": {
    "text": "[-1,0]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int[] closestSoFar(int[] guesses) {\n        \n        return new int[0];\n    }\n}",
 "n": 49,
 "wants": [
  {
   "text": "[-1]"
  },
  {
   "text": "[-1,0]"
  },
  {
   "text": "[-1,2,3,4]"
  },
  {
   "text": "[-1,4,3,2]"
  },
  {
   "text": "[-1,100,40]"
  },
  {
   "text": "[-1,100,50]"
  },
  {
   "text": "[-1,1000000]"
  },
  {
   "text": "[-1,49,49,2]"
  },
  {
   "text": "[-1,0,0,0]"
  },
  {
   "text": "[-1,26,11,29,87]"
  },
  {
   "text": "[-1,60,46,67,4,12,18,16,20,2]"
  },
  {
   "text": "[-1,25,31,99,24,4,8,9,28,8,4,7,4,2,31]"
  },
  {
   "text": "[-1,86,28,70,3,3,1,5,0,13,13,4,1,3,28,0,20,2,8,2]"
  },
  {
   "text": "[-1,144,18,69,3,28,11,15,4,5,28,5,14,10,6,18,3,11,3,5,2,0,3,2,2]"
  },
  {
   "text": "[-1,15,117,25,2,2,0,34,6,26,4,1,16,1,22,1,1,23,6,3,0,6,4,8,1,1,4,1,6,9]"
  },
  {
   "text": "[-1,70,26,13,5,19,1,2,4,7,59,23,21,14,2,40,6,0,6,4,2,0,2,5,11,3,3,7,9,2,1,1,0,2,3]"
  },
  {
   "text": "[-1,73,8,22,1,2,75,5,8,7,2,1,14,27,4,28,1,21,0,14,5,5,8,1,1,9,13,5,5,1,4,0,1,0,0,1,5,3,1,0]"
  },
  {
   "text": "[-1,3,55,12,36,15,2,11,12,7,15,1,5,2,35,3,2,10,13,27,5,4,1,1,2,1,2,1,3,5,4,10,0,3,0,2,8,2,4,7,1,0,4,0,8]"
  },
  {
   "hash": "1izemjp.1391g8w",
   "text": "[-1,454873,265382,148229,2085,53251,71729,43092,148557,5938, … (20,000 values)"
  },
  {
   "hash": "zz2rie.12ris9c",
   "text": "[-1,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50, … (20,000 values)"
  }
 ]
},
({
  valid(a) {
    if (a.length < 1 || a.length > 20000) return "There must be from 1 to 20,000 guesses.";
    return a.some((x) => x < 0 || x > 1000000) ? "Every guess must be from 0 to 1,000,000." : null;
  },
  slow(a) { if (a.length > 1500) return undefined; return a.map((x, i) => (i ? Math.min(...a.slice(0, i).map((y) => Math.abs(x - y))) : -1)); },
  tests(random) {
    const r = random(1404);
    return [
      ["One guess", [5]], ["The same guess twice", [7, 7]], ["Always higher", [1, 3, 6, 10]], ["Always lower", [10, 6, 3, 1]], ["In between", [0, 100, 40]], ["Exactly in the middle", [0, 100, 50]], ["The lowest and the highest guess", [0, 1000000]], ["The closest one is the first guess", [50, 1, 99, 52]], ["All the same", [3, 3, 3, 3]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 5 * i} guesses`, r.ints(5 + 5 * i, 0, 200)]),
      ["Random, 20,000 guesses", () => [random(75).ints(20000, 0, 1000000)]], ["20,000 guesses, always higher", () => [Array.from({ length: 20000 }, (_, i) => 50 * i)]],
    ];
  },
  growth: { note: "Here n is the number of guesses.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [r.ints(n, 0, 1000000)] },
}),
{"ref":[9477,21509,48090,106479,233282],"fast":"nlog"});

add({
 "id": "rebalance",
 "title": "Rebuild the Tree",
 "level": "hard",
 "uses": "Binary search tree, recursion",
 "goal": "O(n)",
 "sections": [
  "10.4 AVL trees: strict about heights",
  "10.7 Strict or relaxed?"
 ],
 "topics": [
  "Binary search tree",
  "Balance",
  "Recursion"
 ],
 "method": "rebuild",
 "returns": "tree",
 "params": [
  {
   "name": "root",
   "type": "tree"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "value",
     "type": "int"
    },
    {
     "name": "left",
     "type": "Node"
    },
    {
     "name": "right",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int value;\n    Node left;\n    Node right;\n\n    Node(int value) {\n        this.value = value;\n    }\n}"
  }
 ],
 "rules": [],
 "html": "<p>A binary search tree has become much too tall, because nobody kept it in balance. Build a <strong>flat search tree with the same values</strong>, and return its root.</p>\n<p>There are many flat trees, so follow this rule: the root of each part is the <strong>middle one of its values</strong> in sorted order. If there are two middle values, take the <strong>smaller</strong> one. The values before it go into the left subtree, the ones after it into the right subtree, and both are built by the same rule.</p>\n<p>Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes, and it is a search tree. All the values are different.</li><li><code>1 &lt;= value &lt;= 100,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Forget the old shape. If you had all the values in a sorted array, how would you build the new tree?</p>",
  "<p>Which traversal gives you the values of a search tree in sorted order? That's the first half of the work.</p>",
  "<p>For the second half, write a method that builds the tree for the values from index <code>low</code> to index <code>high</code>. Its root is in the middle. What are the two smaller problems?</p>",
  "<p>With <code>(low + high) / 2</code>, Java rounds down. That is exactly the smaller one of two middle values.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,null,2,null,3,null,4,null,5]"
   ],
   "want": {
    "text": "[3,1,4,null,2,null,5]"
   },
   "note": "<p>The middle one of 1, 2, 3, 4 and 5 is 3. On the left are 1 and 2, and the smaller one becomes the root of that part. On the right are 4 and 5.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 169.1 260\" style=\"max-width:178px\" role=\"img\" aria-label=\"A chain that goes to the right: 1, 2, 3, 4, 5.\"><path class=\"edge\" d=\"M30 35.8L45.3 62.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge\" d=\"M92.6 143.8L107.8 170.2\"/><path class=\"edge\" d=\"M123.9 197.8L139.1 224.2\"/><g class=\"node\"><circle cx=\"22\" cy=\"22\" r=\"16\"/><text x=\"22\" y=\"27\">1</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">2</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">3</text></g><g class=\"node\"><circle cx=\"115.8\" cy=\"184\" r=\"16\"/><text x=\"115.8\" y=\"189\">4</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"238\" r=\"16\"/><text x=\"147.1\" y=\"243\">5</text></g></svg>\n<svg class=\"fig drawn \" viewBox=\"0 0 169.1 152\" style=\"max-width:178px\" role=\"img\" aria-label=\"The new tree: the root 3 has the children 1 and 4. Node 1 has the right child 2, and node 4 has the right child 5.\"><path class=\"edge\" d=\"M58.4 34.1L32.5 63.9\"/><path class=\"edge\" d=\"M79.4 34.1L105.3 63.9\"/><path class=\"edge\" d=\"M30 89.8L45.3 116.2\"/><path class=\"edge\" d=\"M123.9 89.8L139.1 116.2\"/><g class=\"node\"><circle cx=\"68.9\" cy=\"22\" r=\"16\"/><text x=\"68.9\" y=\"27\">3</text></g><g class=\"node\"><circle cx=\"22\" cy=\"76\" r=\"16\"/><text x=\"22\" y=\"81\">1</text></g><g class=\"node\"><circle cx=\"115.8\" cy=\"76\" r=\"16\"/><text x=\"115.8\" y=\"81\">4</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"130\" r=\"16\"/><text x=\"53.3\" y=\"135\">2</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">5</text></g></svg>"
  },
  {
   "input": [
    "[2,1,3]"
   ],
   "want": {
    "text": "[2,1,3]"
   },
   "note": ""
  },
  {
   "input": [
    "[9,5]"
   ],
   "want": {
    "text": "[5,null,9]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public Node rebuild(Node root) {\n        \n        return null;\n    }\n}",
 "n": 50,
 "wants": [
  {
   "text": "[5]"
  },
  {
   "text": "[5,null,9]"
  },
  {
   "text": "[5,null,9]"
  },
  {
   "text": "[2,1,3]"
  },
  {
   "text": "[2,1,3]"
  },
  {
   "text": "[2,1,3,null,null,null,4]"
  },
  {
   "text": "[4,2,6,1,3,5,7]"
  },
  {
   "text": "[2,1,3,null,null,null,4]"
  },
  {
   "text": "[30,10,400,null,20,null,500]"
  },
  {
   "text": "[207,123,271,null,194,null,273]"
  },
  {
   "text": "[104,60,156,55,66,132,252,null,null,null,71,null,null,null,281]"
  },
  {
   "text": "[114,61,204,15,64,126,218,null,53,63,103,null,201,208,279]"
  },
  {
   "text": "[204,78,222,41,117,212,277,13,46,85,177,207,221,274,284,null,null,null,null,null,null,null,180,null,null,null,null,null,null,null,290]"
  },
  {
   "text": "[126,63,176,26,89,148,248,3,40,68,110,134,167,198,263,null,null,null,51,null,76,null,120,null,null,null,171,null,218,null,291]"
  },
  {
   "text": "[193,49,229,8,86,209,252,1,18,55,160,195,214,234,259,null,4,null,30,null,74,114,174,null,199,null,225,null,239,258,282]"
  },
  {
   "text": "[155,61,244,30,113,188,268,8,40,85,128,160,213,255,281,null,18,34,49,78,98,119,136,null,177,193,215,253,263,271,292]"
  },
  {
   "text": "[213,100,262,44,158,243,282,25,76,114,187,229,246,268,291,15,27,68,79,109,144,171,190,226,232,244,257,265,271,288,292,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,191,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,296]"
  },
  {
   "text": "[165,51,233,31,95,199,277,26,37,76,120,190,216,240,290,23,27,35,44,60,88,109,128,168,194,212,225,235,241,282,293,null,null,null,null,null,null,null,47,null,null,null,92,null,null,null,159,null,null,null,null,null,null,null,231,null,null,null,256,null,null,null,299]"
  },
  {
   "text": "[167,84,235,57,123,188,252,5,72,97,133,175,198,239,279,4,33,61,75,92,99,125,153,170,181,197,205,237,240,268,288,null,null,null,44,null,null,null,83,null,null,null,121,null,131,null,158,null,null,null,182,null,null,null,234,null,null,null,244,null,274,null,290]"
  },
  {
   "hash": "5gr339.ocpchu",
   "text": "[500,250,750,125,375,625,875,62,187,312,437,562,687,812,938, … (1,023 values)"
  },
  {
   "hash": "5gr339.ocpchu",
   "text": "[500,250,750,125,375,625,875,62,187,312,437,562,687,812,938, … (1,023 values)"
  },
  {
   "hash": "oxuzcv.jidtv9",
   "text": "[50540,25300,75451,12948,37823,63192,88099,6320,19044,31637, … (16,383 values)"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((y) => y !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    if (v.some((y) => y < 1 || y > 100000)) return "Every value must be from 1 to 100,000.";
    const s = []; (function go(q) { if (q) { go(q.l); s.push(q.v); go(q.r); } })(Judge.nodes(t));
    return s.some((y, i) => i && y <= s[i - 1]) ? "This isn't a search tree: smaller values belong on the left, and larger ones on the right." : null;
  },
  slow: (t) => Judge.balanced(t.filter((x) => x !== null).sort((a, b) => a - b)),
  tests(random) {
    const r = random(1405), up = (n) => Array.from({ length: n }, (_, i) => i + 1);
    return [
      ["One node", [5]], ["Two nodes, left", [9, 5]], ["Two nodes, right", [5, null, 9]], ["Three in a chain", Judge.bst([1, 2, 3])], ["Three, zigzag", Judge.bst([3, 1, 2])], ["Four in a chain", Judge.bst([4, 3, 2, 1])], ["Flat already", [4, 2, 6, 1, 3, 5, 7]], ["Flat, but with another shape", Judge.bst([3, 1, 2, 4])], ["Values with gaps", Judge.bst([10, 500, 20, 400, 30])],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${5 + 4 * i} nodes`, Judge.bst(r.distinct(5 + 4 * i, 1, 300))]),
      ["1,000 nodes in a chain", () => [Judge.bst(up(1000))]], ["1,000 nodes in a chain to the left", () => [Judge.bst(up(1000).reverse())]], ["Random, 10,000 nodes", () => [Judge.bst(random(76).distinct(10000, 1, 100000))]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Judge.bst(r.distinct(n, 1, 100000))] },
}),
{"ref":[1253,2503,5003,10003,20003],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[10] = list;
})(typeof self !== "undefined" ? self : globalThis);

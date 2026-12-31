/* Made by author/build.js from author/chapter-09/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "how-many-looks",
 "title": "How Many Looks?",
 "level": "easy",
 "uses": "Binary search tree",
 "goal": "O(log n)",
 "sections": [
  "9.1 A tree with a rule",
  "9.2 Finding a value"
 ],
 "topics": [
  "Binary search tree",
  "Searching"
 ],
 "method": "countLooks",
 "returns": "int",
 "params": [
  {
   "name": "root",
   "type": "tree"
  },
  {
   "name": "target",
   "type": "int"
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
 "html": "<p>You search for <code>target</code> in a binary search tree. Return <strong>how many nodes the search looks at</strong>.</p>\n<p>The search starts at the root. It ends when it looks at the node with the target, or when it would have to go on where there is no node. All the values in the tree are different.</p>",
 "constraints": "<ul><li>The tree has from <code>0</code> to <code>10,000</code> nodes, and it is a search tree.</li><li><code>1 &lt;= value, target &lt;= 100,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>At each node, the search has three cases. In which one does it stop, and where does it go in the other two?</p>",
  "<p>You can write this with a loop that moves a variable down the tree, or with recursion. In both cases, count the node before you move on.</p>"
 ],
 "examples": [
  {
   "input": [
    "[50,30,70,20,40,60,80]",
    "60"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>The search looks at 50, 70 and 60.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 152\" style=\"max-width:243px\" role=\"img\" aria-label=\"A search tree with the root 50. The path 50, 70, 60 is marked.\"><path class=\"edge\" d=\"M103.7 32.5L65.4 65.5\"/><path class=\"edge hot\" d=\"M128 32.5L166.3 65.5\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge hot\" d=\"M170.4 89.8L155.1 116.2\"/><path class=\"edge\" d=\"M186.4 89.8L201.7 116.2\"/><g class=\"node hot\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">50</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">30</text></g><g class=\"node hot\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">70</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">20</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">40</text></g><g class=\"node hot\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">60</text></g><g class=\"node\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">80</text></g></svg>"
  },
  {
   "input": [
    "[50,30,70,20,40,60,80]",
    "35"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>It looks at 50, 30 and 40. Then it would have to go to the left of 40, but there is nothing.</p>"
  },
  {
   "input": [
    "[]",
    "5"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int countLooks(Node root, int target) {\n        \n        return 0;\n    }\n}",
 "n": 41,
 "wants": [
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
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "1"
  },
  {
   "text": "1"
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
   "text": "2"
  },
  {
   "text": "2"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "5"
  },
  {
   "text": "6"
  },
  {
   "text": "5"
  },
  {
   "text": "4"
  },
  {
   "text": "7"
  },
  {
   "text": "5"
  },
  {
   "text": "14"
  },
  {
   "text": "8"
  },
  {
   "text": "1000"
  }
 ]
},
({
  valid(t, x) {
    const v = t.filter((y) => y !== null);
    if (v.length > 10000) return "The tree can have at most 10,000 nodes.";
    if (v.some((y) => y < 1 || y > 100000) || x < 1 || x > 100000) return "Every value must be from 1 to 100,000.";
    const s = []; (function go(q) { if (q) { go(q.l); s.push(q.v); go(q.r); } })(Judge.nodes(t));
    return s.some((y, i) => i && y <= s[i - 1]) ? "This isn't a search tree: smaller values belong on the left, and larger ones on the right." : null;
  },
  slow(t, x) { const path = (q) => (!q ? 0 : q.v === x ? 1 : 1 + path(x < q.v ? q.l : q.r)); return path(Judge.nodes(t)); },
  tests(random) {
    const r = random(1301), full = [50, 30, 70, 20, 40, 60, 80];
    return [
      ["Empty tree", [], 5], ["The root", full, 50], ["A leaf", full, 20], ["Smaller than everything", full, 1], ["Larger than everything", full, 99], ["In a gap", full, 45], ["One node, found", [7], 7], ["One node, not found", [7], 8], ["A chain, found at the end", Judge.bst([1, 2, 3, 4, 5]), 5], ["A chain, not found", Judge.bst([5, 4, 3, 2]), 1], ["The path ends early", Judge.bst([10, 5, 20, 30]), 7],
      ...Array.from({ length: 10 }, (_, i) => { const v = r.distinct(5 + 5 * i, 1, 99); return [`Random, ${v.length} nodes`, Judge.bst(v), i % 2 ? r.pick(v) : r.int(1, 99)]; }),
      ["10,000 nodes, found", () => { const q = random(66), v = q.distinct(10000, 1, 100000); return [Judge.bst(v), v[9999]]; }], ["10,000 nodes, not found", () => { const v = random(67).distinct(10000, 2, 50000); return [Judge.bst(v), 1]; }], ["1,000 nodes in a chain", () => [Judge.bst(Array.from({ length: 1000 }, (_, i) => i + 1)), 1000]],
    ];
  },
  growth: { note: "Here n is the number of nodes in a flat tree.", sizes: [63, 255, 1023, 4095, 16383], args: (n) => [Judge.balanced(Array.from({ length: n }, (_, i) => 2 * i + 2)), 1] },
}),
{"ref":[7,9,11,13,15],"fast":"log"});

add({
 "id": "tree-countdown",
 "title": "Countdown",
 "level": "easy",
 "uses": "Binary search tree, traversal",
 "goal": "O(n)",
 "sections": [
  "9.4 Everything in order"
 ],
 "topics": [
  "Binary search tree",
  "Traversal"
 ],
 "method": "countdown",
 "returns": "ArrayList<Integer>",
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
 "html": "<p>Return all the values of a binary search tree <strong>from the largest to the smallest</strong>.</p>\n<p>The tree already knows the order, so you don't have to sort anything. Your method must run in <strong>O(n)</strong> time. If the tree is empty, return an empty list.</p>",
 "constraints": "<ul><li>The tree has from <code>0</code> to <code>10,000</code> nodes, and it is a search tree.</li><li><code>1 &lt;= value &lt;= 100,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Which traversal visits a search tree from the smallest value to the largest? What do you have to change in it?</p>",
  "<p>At each node, three things happen: visit the left subtree, visit the right subtree, and add the node's own value. All the larger values have to come first. Where are they?</p>",
  "<p>Use a helper method that gets the node and the list to add to.</p>"
 ],
 "examples": [
  {
   "input": [
    "[40,20,60,10,30]"
   ],
   "want": {
    "text": "[60,40,30,20,10]"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 169.1 152\" style=\"max-width:178px\" role=\"img\" aria-label=\"A search tree: the root 40 has the children 20 and 60, and 20 has the children 10 and 30.\"><path class=\"edge\" d=\"M89.7 34.1L63.8 63.9\"/><path class=\"edge\" d=\"M110.7 34.1L136.6 63.9\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><g class=\"node\"><circle cx=\"100.2\" cy=\"22\" r=\"16\"/><text x=\"100.2\" y=\"27\">40</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">20</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">60</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">10</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">30</text></g></svg>"
  },
  {
   "input": [
    "[5]"
   ],
   "want": {
    "text": "[5]"
   },
   "note": ""
  },
  {
   "input": [
    "[]"
   ],
   "want": {
    "text": "[]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public ArrayList<Integer> countdown(Node root) {\n        \n        return new ArrayList<>();\n    }\n}",
 "n": 42,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[5]"
  },
  {
   "text": "[5,3]"
  },
  {
   "text": "[8,5]"
  },
  {
   "text": "[8,5,3]"
  },
  {
   "text": "[4,3,2,1]"
  },
  {
   "text": "[4,3,2,1]"
  },
  {
   "text": "[9,8,3,2,1]"
  },
  {
   "text": "[70,60,50,40,30,20,10]"
  },
  {
   "text": "[138,68,56,55,35]"
  },
  {
   "text": "[200,193,157,143,137,79,71,23,16,10]"
  },
  {
   "text": "[199,188,186,146,132,94,84,75,64,54,36,27,23,18,10]"
  },
  {
   "text": "[195,180,167,164,163,149,140,128,105,96,66,62,49,48,46,42,14,13,7,2]"
  },
  {
   "text": "[200,185,174,170,169,165,162,154,143,133,117,114,106,104,100,86,74,66,58,48,37,29,14,11,3]"
  },
  {
   "text": "[194,192,180,177,168,161,158,146,143,139,127,124,121,111,109,97,90,84,83,75,71,70,66,50,45,37,28,7,4,1]"
  },
  {
   "text": "[194,180,178,175,167,164,161,149,147,144,132,130,120,119,111,98,97,96,95,84,79,65,63,61,54,52,50,46,45,36,32,25,23,20,10]"
  },
  {
   "text": "[200,196,192,191,189,188,187,182,181,175,168,163,161,160,158,153,152,149,144,134,132,130,124,114,109,106,92,91,90,88,74,61,57,55,26,25,24,15,9,7]"
  },
  {
   "text": "[198,192,191,182,180,179,173,172,165,161,158,156,143,141,134,132,122,119,118,117,116,97,96,92,89,82,74,72,71,66,64,60,59,53,44,38,36,33,25,23,17,12,7,6,5]"
  },
  {
   "hash": "rdjbee.18wqgt7",
   "text": "[99994,99979,99970,99952,99945,99944,99936,99933,99928, … (10,000 values)"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((y) => y !== null);
    if (v.length > 10000) return "The tree can have at most 10,000 nodes.";
    if (v.some((y) => y < 1 || y > 100000)) return "Every value must be from 1 to 100,000.";
    const s = []; (function go(q) { if (q) { go(q.l); s.push(q.v); go(q.r); } })(Judge.nodes(t));
    return s.some((y, i) => i && y <= s[i - 1]) ? "This isn't a search tree: smaller values belong on the left, and larger ones on the right." : null;
  },
  slow: (t) => t.filter((x) => x !== null).sort((a, b) => b - a),
  tests(random) {
    const r = random(1302);
    return [
      ["Empty tree", []], ["One node", [5]], ["Two nodes, left", [5, 3]], ["Two nodes, right", [5, null, 8]], ["Three nodes", [5, 3, 8]], ["A chain, going up", Judge.bst([1, 2, 3, 4])], ["A chain, going down", Judge.bst([4, 3, 2, 1])], ["Zigzag", Judge.bst([1, 9, 2, 8, 3])], ["A full tree", [40, 20, 60, 10, 30, 50, 70]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 5 * i} nodes`, Judge.bst(r.distinct(5 + 5 * i, 1, 200))]),
      ["Random, 10,000 nodes", () => [Judge.bst(random(68).distinct(10000, 1, 100000))]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Judge.bst(r.distinct(n, 1, 100000))] },
}),
{"ref":[502,1002,2002,4002,8002],"fast":"n"});

add({
 "id": "where-paths-split",
 "title": "Where the Paths Split",
 "level": "medium",
 "uses": "Binary search tree",
 "goal": "O(log n)",
 "sections": [
  "9.1 A tree with a rule",
  "9.2 Finding a value"
 ],
 "topics": [
  "Binary search tree",
  "Searching"
 ],
 "method": "lastShared",
 "returns": "int",
 "params": [
  {
   "name": "root",
   "type": "tree"
  },
  {
   "name": "a",
   "type": "int"
  },
  {
   "name": "b",
   "type": "int"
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
 "html": "<p>In a binary search tree, you search for <code>a</code>, and your friend searches for <code>b</code>. Both searches start at the root. For a while they may visit the same nodes, but at some point their paths split, or one of the two arrives.</p>\n<p>Return the value of the <strong>last node that both searches visit</strong>. The values in the tree are all different, and both <code>a</code> and <code>b</code> are in it.</p>\n<p>You don't need more than <strong>one walk</strong> down the tree.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes, and it is a search tree.</li><li><code>1 &lt;= value &lt;= 100,000</code></li><li><code>a</code> and <code>b</code> are values in the tree. They can be the same.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>You're at a node with the value 50, and the targets are 20 and 40. Where do both searches go next? How can you tell from the numbers alone?</p>",
  "<p>When both targets are smaller than the node, both paths go left. When both are larger, both go right. What does it mean when neither is true?</p>"
 ],
 "examples": [
  {
   "input": [
    "[50,30,70,20,40,60,80]",
    "20",
    "40"
   ],
   "want": {
    "text": "30"
   },
   "note": "<p>Both searches visit 50 and 30. Then one goes to the left, and the other one to the right.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 152\" style=\"max-width:243px\" role=\"img\" aria-label=\"A search tree with the root 50. Node 30, with the children 20 and 40, is marked.\"><path class=\"edge\" d=\"M103.7 32.5L65.4 65.5\"/><path class=\"edge\" d=\"M128 32.5L166.3 65.5\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge\" d=\"M170.4 89.8L155.1 116.2\"/><path class=\"edge\" d=\"M186.4 89.8L201.7 116.2\"/><g class=\"node\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">50</text></g><g class=\"node hot\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">30</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">70</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">20</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">40</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">60</text></g><g class=\"node\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">80</text></g></svg>"
  },
  {
   "input": [
    "[50,30,70,20,40,60,80]",
    "40",
    "60"
   ],
   "want": {
    "text": "50"
   },
   "note": "<p>They split at the root.</p>"
  },
  {
   "input": [
    "[50,30,70,20,40,60,80]",
    "80",
    "70"
   ],
   "want": {
    "text": "70"
   },
   "note": "<p>The search for 70 ends there, and the search for 80 comes through it.</p>"
  }
 ],
 "starter": "class Solution {\n    public int lastShared(Node root, int a, int b) {\n        \n        return 0;\n    }\n}",
 "n": 43,
 "wants": [
  {
   "text": "5"
  },
  {
   "text": "50"
  },
  {
   "text": "30"
  },
  {
   "text": "70"
  },
  {
   "text": "50"
  },
  {
   "text": "30"
  },
  {
   "text": "30"
  },
  {
   "text": "60"
  },
  {
   "text": "3"
  },
  {
   "text": "50"
  },
  {
   "text": "62"
  },
  {
   "text": "178"
  },
  {
   "text": "227"
  },
  {
   "text": "24"
  },
  {
   "text": "72"
  },
  {
   "text": "27"
  },
  {
   "text": "64"
  },
  {
   "text": "188"
  },
  {
   "text": "210"
  },
  {
   "text": "84"
  },
  {
   "text": "141"
  },
  {
   "text": "59559"
  },
  {
   "text": "9999"
  },
  {
   "text": "999"
  }
 ]
},
({
  valid(t, a, b) {
    const v = t.filter((y) => y !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    if (v.some((y) => y < 1 || y > 100000)) return "Every value must be from 1 to 100,000.";
    const s = []; (function go(q) { if (q) { go(q.l); s.push(q.v); go(q.r); } })(Judge.nodes(t));
    if (s.some((y, i) => i && y <= s[i - 1])) return "This isn't a search tree: smaller values belong on the left, and larger ones on the right.";
    return v.includes(a) && v.includes(b) ? null : "Both a and b must be in the tree.";
  },
  slow(t, a, b) { const root = Judge.nodes(t), path = (x) => { const p = []; for (let q = root; ; q = x < q.v ? q.l : q.r) { p.push(q.v); if (q.v === x) return p; } }, p = path(a), q = path(b); let i = 0; while (i + 1 < p.length && p[i + 1] === q[i + 1]) i++; return p[i]; },
  tests(random) {
    const r = random(1303), full = [50, 30, 70, 20, 40, 60, 80], up = (n) => Array.from({ length: n }, (_, i) => i + 1);
    return [
      ["One node", [5], 5, 5], ["Split at the root", full, 20, 80], ["Split on the left", full, 20, 40], ["Split on the right", full, 80, 60], ["One is the root", full, 50, 60], ["One is above the other", full, 30, 20], ["The larger one comes first", full, 40, 20], ["The same value twice", full, 60, 60], ["A chain", Judge.bst([1, 2, 3, 4, 5]), 3, 5], ["Neighbors in order, far apart in the tree", full, 40, 50],
      ...Array.from({ length: 11 }, (_, i) => { const v = r.distinct(5 + 5 * i, 1, 300); return [`Random, ${v.length} nodes`, Judge.bst(v), r.pick(v), r.pick(v)]; }),
      ["Random, 10,000 nodes", () => { const v = random(69).distinct(10000, 1, 100000); return [Judge.bst(v), v[9998], v[9999]]; }], ["10,000 nodes, deep on the same side", () => { const v = up(10000); return [Judge.balanced(v), 9999, 10000]; }], ["1,000 nodes in a chain", () => [Judge.bst(up(1000)), 999, 1000]],
    ];
  },
  growth: { note: "Here n is the number of nodes in a flat tree.", sizes: [63, 255, 1023, 4095, 16383], args: (n) => [Judge.balanced(Array.from({ length: n }, (_, i) => i + 1)), 1, 2] },
}),
{"ref":[6,8,10,12,14],"fast":"log"});

add({
 "id": "kth-place",
 "title": "Who Is in Place k?",
 "level": "medium",
 "uses": "Binary search tree, traversal",
 "goal": "O(n)",
 "sections": [
  "9.4 Everything in order"
 ],
 "topics": [
  "Binary search tree",
  "Traversal"
 ],
 "method": "kthSmallest",
 "returns": "int",
 "params": [
  {
   "name": "root",
   "type": "tree"
  },
  {
   "name": "k",
   "type": "int"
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
 "html": "<p>A binary search tree holds the finish times of a race. All the times are different.</p>\n<p>Return the <strong><code>k</code>-th smallest time</strong>. For <code>k = 1</code>, that is the smallest one.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes, and it is a search tree.</li><li><code>1 &lt;= value &lt;= 100,000</code></li><li><code>1 &lt;= k &lt;=</code> the number of nodes</li></ul>",
 "followUp": "<p>Suppose each node also knew the size of its subtree. How could you find place k in O(h) steps, where h is the height?</p>",
 "hints": [
  "<p>Which traversal visits the times from the smallest to the largest? Place k is the k-th node that it visits.</p>",
  "<p>You can put all the values into a list. Or you count the visits in a <strong>field</strong> of your class. A local variable or a parameter doesn't work well for the count. Why not?</p>",
  "<p>Once you've found the answer, the rest of the tree isn't interesting any more. Where can you stop?</p>"
 ],
 "examples": [
  {
   "input": [
    "[40,20,60,10,30]",
    "3"
   ],
   "want": {
    "text": "30"
   },
   "note": "<p>In order, the times are 10, 20, 30, 40 and 60.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 169.1 152\" style=\"max-width:178px\" role=\"img\" aria-label=\"A search tree: the root 40 has the children 20 and 60, and 20 has the children 10 and 30. Node 30 is marked.\"><path class=\"edge\" d=\"M89.7 34.1L63.8 63.9\"/><path class=\"edge\" d=\"M110.7 34.1L136.6 63.9\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><g class=\"node\"><circle cx=\"100.2\" cy=\"22\" r=\"16\"/><text x=\"100.2\" y=\"27\">40</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">20</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">60</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">10</text></g><g class=\"node hot\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">30</text></g></svg>"
  },
  {
   "input": [
    "[40,20,60,10,30]",
    "1"
   ],
   "want": {
    "text": "10"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int kthSmallest(Node root, int k) {\n        \n        return 0;\n    }\n}",
 "n": 44,
 "wants": [
  {
   "text": "5"
  },
  {
   "text": "10"
  },
  {
   "text": "20"
  },
  {
   "text": "30"
  },
  {
   "text": "40"
  },
  {
   "text": "50"
  },
  {
   "text": "60"
  },
  {
   "text": "70"
  },
  {
   "text": "3"
  },
  {
   "text": "3"
  },
  {
   "text": "1"
  },
  {
   "text": "9"
  },
  {
   "text": "279"
  },
  {
   "text": "13"
  },
  {
   "text": "129"
  },
  {
   "text": "188"
  },
  {
   "text": "238"
  },
  {
   "text": "130"
  },
  {
   "text": "28"
  },
  {
   "text": "128"
  },
  {
   "text": "258"
  },
  {
   "text": "50376"
  },
  {
   "text": "99999"
  }
 ]
},
({
  valid(t, k) {
    const v = t.filter((y) => y !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    if (v.some((y) => y < 1 || y > 100000)) return "Every value must be from 1 to 100,000.";
    const s = []; (function go(q) { if (q) { go(q.l); s.push(q.v); go(q.r); } })(Judge.nodes(t));
    if (s.some((y, i) => i && y <= s[i - 1])) return "This isn't a search tree: smaller values belong on the left, and larger ones on the right.";
    return k < 1 || k > v.length ? "k must be from 1 to the number of nodes." : null;
  },
  slow: (t, k) => t.filter((x) => x !== null).sort((a, b) => a - b)[k - 1],
  tests(random) {
    const r = random(1304), full = [40, 20, 60, 10, 30, 50, 70];
    return [
      ["One node", [5], 1], ...[1, 2, 3, 4, 5, 6, 7].map((k) => [`A full tree, k = ${k}`, full, k]), ["A chain, going up", Judge.bst([1, 2, 3, 4]), 3], ["A chain, going down", Judge.bst([4, 3, 2, 1]), 3], ["The root is the smallest", Judge.bst([1, 9, 5]), 1], ["The root is the largest", Judge.bst([9, 1, 5]), 3],
      ...Array.from({ length: 9 }, (_, i) => { const v = r.distinct(5 + 5 * i, 1, 300); return [`Random, ${v.length} nodes`, Judge.bst(v), r.int(1, v.length)]; }),
      ["10,000 nodes, in the middle", () => [Judge.bst(random(70).distinct(10000, 1, 100000)), 5000]], ["10,000 nodes, the last one", () => [Judge.bst(random(71).distinct(10000, 1, 100000)), 10000]],
    ];
  },
  growth: { note: "Here n is the number of nodes, and k = n.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Judge.bst(r.distinct(n, 1, 100000)), n] },
}),
{"ref":[502,1002,2002,4002,8002],"fast":"n"});

add({
 "id": "keep-the-range",
 "title": "Cut the Tree to Size",
 "level": "hard",
 "uses": "Binary search tree, recursion",
 "goal": "O(n)",
 "sections": [
  "9.1 A tree with a rule",
  "9.5 Removing a value"
 ],
 "topics": [
  "Binary search tree",
  "Recursion",
  "Changing links"
 ],
 "method": "keepRange",
 "returns": "tree",
 "params": [
  {
   "name": "root",
   "type": "tree"
  },
  {
   "name": "low",
   "type": "int"
  },
  {
   "name": "high",
   "type": "int"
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
 "html": "<p>A shop keeps its products in a binary search tree, sorted by price. Now it wants to sell only products that cost <strong>at least <code>low</code> and at most <code>high</code></strong>.</p>\n<p>Remove all the other nodes, and return the root of the tree that is left. The nodes that stay must <strong>keep their places</strong>: if a node was below another one before, it still is. If nothing is left, return <code>null</code>.</p>\n<p>There is always exactly one tree that fits this description.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes, and it is a search tree. All the values are different.</li><li><code>1 &lt;= value &lt;= 100,000</code></li><li><code>1 &lt;= low &lt;= high &lt;= 100,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>You don't need the usual method for removing a value. Look at the root: if it costs less than <code>low</code>, what do you know about its whole left subtree?</p>",
  "<p>If the root is too cheap, the root and everything on its left are gone. So the answer is what is left of the right subtree. Which call gives you that?</p>",
  "<p>If the root may stay, both of its subtrees still have to be cut. The results are its new children.</p>",
  "<p>Three cases, and in each of them a recursive call on a smaller tree. What is the base case?</p>"
 ],
 "examples": [
  {
   "input": [
    "[50,30,70,20,40,60,80]",
    "35",
    "65"
   ],
   "want": {
    "text": "[50,40,60]"
   },
   "note": "<p>The nodes 20, 30, 70 and 80 are removed. Node 40 moves up to the place of 30, and 60 to the place of 70.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 152\" style=\"max-width:243px\" role=\"img\" aria-label=\"A search tree with the root 50. The nodes 50, 40 and 60 are marked, because they stay.\"><path class=\"edge\" d=\"M103.7 32.5L65.4 65.5\"/><path class=\"edge\" d=\"M128 32.5L166.3 65.5\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge\" d=\"M170.4 89.8L155.1 116.2\"/><path class=\"edge\" d=\"M186.4 89.8L201.7 116.2\"/><g class=\"node hot\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">50</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">30</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">70</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">20</text></g><g class=\"node hot\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">40</text></g><g class=\"node hot\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">60</text></g><g class=\"node\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">80</text></g></svg>"
  },
  {
   "input": [
    "[50,30,70,20,40]",
    "10",
    "45"
   ],
   "want": {
    "text": "[30,20,40]"
   },
   "note": "<p>The root itself is too expensive, so the tree gets a new root.</p>"
  },
  {
   "input": [
    "[5]",
    "6",
    "9"
   ],
   "want": {
    "text": "[]"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public Node keepRange(Node root, int low, int high) {\n        \n        return null;\n    }\n}",
 "n": 45,
 "wants": [
  {
   "text": "[50,30,70,20,40,60,80]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[50,30,70,null,40,60]"
  },
  {
   "text": "[50]"
  },
  {
   "text": "[60]"
  },
  {
   "text": "[30,20,40]"
  },
  {
   "text": "[70,60,80]"
  },
  {
   "text": "[3,null,4,null,5]"
  },
  {
   "text": "[50,40]"
  },
  {
   "text": "[20,null,30]"
  },
  {
   "text": "[148]"
  },
  {
   "text": "[109,null,152,140,164]"
  },
  {
   "text": "[181,162,null,153,null,144]"
  },
  {
   "text": "[105,50,112,null,88,null,null,null,95,null,96]"
  },
  {
   "text": "[96,null,131,109,160,104,null,134,null,null,null,null,136,null,142,null,157]"
  },
  {
   "text": "[90,83,99,78,89,null,null,59,null,87]"
  },
  {
   "text": "[95]"
  },
  {
   "text": "[123,112,128,96,115,124,null,90,104,null,118,null,null,86,91,null,109,null,null,null,null,null,94,107]"
  },
  {
   "text": "[160,132,161,117,141,null,162,null,121,133,144,null,null,null,131,null,136,null,153,127,null,null,null,151]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[74,70]"
  },
  {
   "hash": "1ho88br.1psdn74",
   "text": "[51411,27282,58637,26117,47573,52991,59093,25489,26128, … (7,089 values)"
  },
  {
   "text": "[70060,70018,70063,70005]"
  }
 ]
},
({
  valid(t, lo, hi) {
    const v = t.filter((y) => y !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    if (v.some((y) => y < 1 || y > 100000)) return "Every value must be from 1 to 100,000.";
    const s = []; (function go(q) { if (q) { go(q.l); s.push(q.v); go(q.r); } })(Judge.nodes(t));
    if (s.some((y, i) => i && y <= s[i - 1])) return "This isn't a search tree: smaller values belong on the left, and larger ones on the right.";
    return lo < 1 || hi > 100000 || lo > hi ? "low and high must be from 1 to 100,000, and low can't be larger than high." : null;
  },
  // adding the remaining values from top to bottom gives every node its old place
  slow: (t, lo, hi) => Judge.bst(t.filter((x) => x !== null && x >= lo && x <= hi)),
  tests(random) {
    const r = random(1305), full = [50, 30, 70, 20, 40, 60, 80];
    return [
      ["Everything stays", full, 1, 99], ["Nothing stays, too expensive", full, 1, 10], ["Nothing stays, too cheap", full, 90, 99], ["Nothing stays, in a gap", full, 51, 59], ["Exactly the limits", full, 30, 70], ["Only the root", full, 50, 50], ["Only a leaf", full, 60, 60], ["The root goes, left stays", full, 1, 45], ["The root goes, right stays", full, 55, 99], ["A chain", Judge.bst([1, 2, 3, 4, 5, 6]), 3, 5], ["Several too cheap ones in a row", Judge.bst([50, 10, 20, 30, 40]), 35, 60], ["The new root is far down", Judge.bst([50, 10, 40, 20, 30]), 15, 35],
      ...Array.from({ length: 11 }, (_, i) => { const v = r.distinct(5 + 5 * i, 1, 200), a = r.int(1, 200), b = r.int(1, 200); return [`Random, ${v.length} nodes`, Judge.bst(v), Math.min(a, b), Math.max(a, b)]; }),
      ["Random, 10,000 nodes", () => [Judge.bst(random(72).distinct(10000, 1, 100000)), 25000, 60000]], ["10,000 nodes, only a few stay", () => [Judge.bst(random(73).distinct(10000, 1, 100000)), 70000, 70100]],
    ];
  },
  growth: { note: "Here n is the number of nodes, and most of them stay.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Judge.bst(r.distinct(n, 1, 100000)), 5000, 95000] },
}),
{"ref":[450,919,1779,3590,7189],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[9] = list;
})(typeof self !== "undefined" ? self : globalThis);

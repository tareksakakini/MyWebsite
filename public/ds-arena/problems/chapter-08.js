/* Made by author/build.js from author/chapter-08/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "largest-apple",
 "title": "The Largest Apple",
 "level": "easy",
 "uses": "Binary tree, recursion",
 "goal": "O(n)",
 "sections": [
  "8.2 A tree made of trees",
  "8.5 Two children at most"
 ],
 "topics": [
  "Binary tree",
  "Recursion"
 ],
 "method": "largest",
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
 "html": "<p>On an apple tree, there is one apple on every node, and <code>value</code> is its weight in grams. The apples hang there in no special order.</p>\n<p>Return the <strong>weight of the heaviest apple</strong>. The tree has at least one node.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes.</li><li><code>1 &lt;= value &lt;= 500</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>The heaviest apple is in one of three places: at the root, somewhere in the left subtree, or somewhere in the right subtree. Who can tell you about the subtrees?</p>",
  "<p>What should your method return for an empty subtree, so that it never wins? All the weights are at least 1.</p>"
 ],
 "examples": [
  {
   "input": [
    "[120,95,140,null,170,130]"
   ],
   "want": {
    "text": "170"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 206.6 160\" style=\"max-width:217px\" role=\"img\" aria-label=\"A tree with the root 120. Its children are 95 and 140. Below 95, on the right, is 170. Below 140, on the left, is 130.\"><path class=\"edge\" d=\"M86.9 37.5L42.4 68.5\"/><path class=\"edge\" d=\"M119.7 37.5L164.2 68.5\"/><path class=\"edge\" d=\"M37.6 96.3L53 117.7\"/><path class=\"edge\" d=\"M168.9 96.3L153.6 117.7\"/><g class=\"node\"><circle cx=\"103.3\" cy=\"26\" r=\"20\"/><text x=\"103.3\" y=\"31\">120</text></g><g class=\"node\"><circle cx=\"26\" cy=\"80\" r=\"20\"/><text x=\"26\" y=\"85\">95</text></g><g class=\"node\"><circle cx=\"180.6\" cy=\"80\" r=\"20\"/><text x=\"180.6\" y=\"85\">140</text></g><g class=\"node hot\"><circle cx=\"64.6\" cy=\"134\" r=\"20\"/><text x=\"64.6\" y=\"139\">170</text></g><g class=\"node\"><circle cx=\"141.9\" cy=\"134\" r=\"20\"/><text x=\"141.9\" y=\"139\">130</text></g></svg>"
  },
  {
   "input": [
    "[150]"
   ],
   "want": {
    "text": "150"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int largest(Node root) {\n        \n        return 0;\n    }\n}",
 "n": 36,
 "wants": [
  {
   "text": "7"
  },
  {
   "text": "9"
  },
  {
   "text": "9"
  },
  {
   "text": "9"
  },
  {
   "text": "7"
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
   "text": "6"
  },
  {
   "text": "326"
  },
  {
   "text": "464"
  },
  {
   "text": "487"
  },
  {
   "text": "362"
  },
  {
   "text": "401"
  },
  {
   "text": "497"
  },
  {
   "text": "480"
  },
  {
   "text": "499"
  },
  {
   "text": "470"
  },
  {
   "text": "500"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((x) => x !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    return v.some((x) => x < 1 || x > 500) ? "Every weight must be from 1 to 500." : null;
  },
  slow: (t) => Math.max(...t.filter((x) => x !== null)),
  tests(random) {
    const r = random(1201);
    return [
      ["One apple", [7]], ["At the root", [9, 3, 5]], ["The left child", [3, 9, 5]], ["The right child", [3, 5, 9]], ["In a leaf", [1, 2, 3, 4, 5, 6, 7]], ["Only left children", [1, 2, null, 5, null, 4]], ["Only right children", [3, null, 2, null, 8]], ["Right below left", [1, 5, 4, null, 9]], ["All the same", [6, 6, 6, 6]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${4 + 5 * i} apples`, r.tree(r.ints(4 + 5 * i, 1, 500))]),
      ["Random, 10,000 apples", () => [random(57).tree(random(57).ints(10000, 1, 500))]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.tree(r.ints(n, 1, 500))] },
}),
{"ref":[501,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "only-children",
 "title": "Only Children",
 "level": "easy",
 "uses": "Binary tree, recursion",
 "goal": "O(n)",
 "sections": [
  "8.1 A family of nodes",
  "8.5 Two children at most"
 ],
 "topics": [
  "Binary tree",
  "Recursion",
  "Counting"
 ],
 "method": "countOnly",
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
 "html": "<p>A binary tree shows a family. A node is an <strong>only child</strong> if its parent has no other child.</p>\n<p>Return the <strong>number of only children</strong> in the tree. The root has no parent, so it isn't one. If the tree is empty, the answer is <code>0</code>.</p>",
 "constraints": "<ul><li>The tree has from <code>0</code> to <code>10,000</code> nodes.</li><li><code>1 &lt;= value &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Don't ask a child whether it has a sibling. It doesn't know its parent. Ask each node about its own children instead.</p>",
  "<p>Every node with exactly one child adds 1 to the count. What do you add for everything below the node?</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,2,3,4,null,null,5,6]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>Node 4 is the only child of 2, node 5 is the only child of 3, and node 6 is the only child of 4.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 200.4 206\" style=\"max-width:210px\" role=\"img\" aria-label=\"The root 1 has the children 2 and 3. Node 2 has the left child 4, node 3 has the right child 5, and node 4 has the left child 6.\"><path class=\"edge\" d=\"M107.8 35.8L92.6 62.2\"/><path class=\"edge\" d=\"M123.9 35.8L139.1 62.2\"/><path class=\"edge\" d=\"M76.5 89.8L61.3 116.2\"/><path class=\"edge\" d=\"M155.1 89.8L170.4 116.2\"/><path class=\"edge hot\" d=\"M45.3 143.8L30 170.2\"/><g class=\"node\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">1</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"76\" r=\"16\"/><text x=\"84.6\" y=\"81\">2</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">3</text></g><g class=\"node hot\"><circle cx=\"53.3\" cy=\"130\" r=\"16\"/><text x=\"53.3\" y=\"135\">4</text></g><g class=\"node hot\"><circle cx=\"178.4\" cy=\"130\" r=\"16\"/><text x=\"178.4\" y=\"135\">5</text></g><g class=\"node hot\"><circle cx=\"22\" cy=\"184\" r=\"16\"/><text x=\"22\" y=\"189\">6</text></g></svg>"
  },
  {
   "input": [
    "[1,2,3]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  },
  {
   "input": [
    "[]"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int countOnly(Node root) {\n        \n        return 0;\n    }\n}",
 "n": 37,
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
   "text": "2"
  },
  {
   "text": "3"
  },
  {
   "text": "6"
  },
  {
   "text": "3"
  },
  {
   "text": "6"
  },
  {
   "text": "9"
  },
  {
   "text": "8"
  },
  {
   "text": "17"
  },
  {
   "text": "10"
  },
  {
   "text": "13"
  },
  {
   "text": "3351"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((x) => x !== null);
    if (v.length > 10000) return "The tree can have at most 10,000 nodes.";
    return v.some((x) => x < 1 || x > 1000) ? "Every value must be from 1 to 1,000." : null;
  },
  slow(t) { const go = (x) => (x ? (!x.l !== !x.r ? 1 : 0) + go(x.l) + go(x.r) : 0); return go(Judge.nodes(t)); },
  tests(random) {
    const r = random(1202);
    return [
      ["Empty tree", []], ["Only the root", [1]], ["One left child", [1, 2]], ["One right child", [1, null, 2]], ["Two children", [1, 2, 3]], ["A chain to the left", [1, 2, null, 3, null, 4]], ["A chain to the right", [1, null, 2, null, 3]], ["A full tree", [1, 2, 3, 4, 5, 6, 7]], ["Only children far down", [1, 2, 3, 4, 5, 6, 7, 8, null, null, 9]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${4 + 5 * i} nodes`, r.tree(r.ints(4 + 5 * i, 1, 99))]),
      ["Random, 10,000 nodes", () => [random(58).tree(random(58).ints(10000, 1, 1000))]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.tree(r.ints(n, 1, 500))] },
}),
{"ref":[501,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "treasure-cave",
 "title": "The Treasure Cave",
 "level": "medium",
 "uses": "Binary tree, recursion",
 "goal": "O(n)",
 "sections": [
  "8.2 A tree made of trees",
  "8.3 Going deep first"
 ],
 "topics": [
  "Binary tree",
  "Recursion",
  "Path from root to leaf"
 ],
 "method": "mostCoins",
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
 "html": "<p>A cave is a binary tree of rooms. You enter at the root and go down until you reach a room with <strong>no way further down</strong>, a leaf. You can't turn back.</p>\n<p>In each room, <code>value</code> tells how many coins you find. If it is negative, you have to pay that many coins to pass.</p>\n<p>Return the <strong>largest number of coins</strong> you can have at the end. This can be negative, too.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes.</li><li><code>-1,000 &lt;= value &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>From a room with two ways down, you need to know the best result on the left and the best result on the right. The room itself adds its own value to the better one.</p>",
  "<p>What about a room with only <strong>one</strong> way down? If your method returns 0 for a missing child, it could pretend to stop there. Draw the second example.</p>",
  "<p>Handle the cases one by one: no children, only a right child, only a left child, both.</p>"
 ],
 "examples": [
  {
   "input": [
    "[5,4,8,11,null,2,1]"
   ],
   "want": {
    "text": "20"
   },
   "note": "<p>You go through the rooms 5, 4 and 11.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 200.4 152\" style=\"max-width:210px\" role=\"img\" aria-label=\"The root 5 has the children 4 and 8. Node 4 has the left child 11, and node 8 has the children 2 and 1. The path 5, 4, 11 is marked.\"><path class=\"edge hot\" d=\"M89.7 34.1L63.8 63.9\"/><path class=\"edge\" d=\"M110.7 34.1L136.6 63.9\"/><path class=\"edge hot\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M139.1 89.8L123.9 116.2\"/><path class=\"edge\" d=\"M155.1 89.8L170.4 116.2\"/><g class=\"node hot\"><circle cx=\"100.2\" cy=\"22\" r=\"16\"/><text x=\"100.2\" y=\"27\">5</text></g><g class=\"node hot\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">4</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">8</text></g><g class=\"node hot\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">11</text></g><g class=\"node\"><circle cx=\"115.8\" cy=\"130\" r=\"16\"/><text x=\"115.8\" y=\"135\">2</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"130\" r=\"16\"/><text x=\"178.4\" y=\"135\">1</text></g></svg>"
  },
  {
   "input": [
    "[3,-5]"
   ],
   "want": {
    "text": "-2"
   },
   "note": "<p>You can't stop in the first room, because it isn't a leaf.</p>"
  },
  {
   "input": [
    "[-4]"
   ],
   "want": {
    "text": "-4"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int mostCoins(Node root) {\n        \n        return 0;\n    }\n}",
 "n": 38,
 "wants": [
  {
   "text": "5"
  },
  {
   "text": "-5"
  },
  {
   "text": "6"
  },
  {
   "text": "6"
  },
  {
   "text": "-2"
  },
  {
   "text": "-2"
  },
  {
   "text": "-4"
  },
  {
   "text": "10"
  },
  {
   "text": "10"
  },
  {
   "text": "7"
  },
  {
   "text": "-19"
  },
  {
   "text": "6"
  },
  {
   "text": "25"
  },
  {
   "text": "73"
  },
  {
   "text": "56"
  },
  {
   "text": "75"
  },
  {
   "text": "51"
  },
  {
   "text": "15"
  },
  {
   "text": "35"
  },
  {
   "text": "26"
  },
  {
   "text": "6872"
  },
  {
   "text": "-2682"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((x) => x !== null);
    if (v.length < 1 || v.length > 10000) return "The cave must have from 1 to 10,000 rooms.";
    return v.some((x) => x < -1000 || x > 1000) ? "Every value must be from -1,000 to 1,000." : null;
  },
  slow(t) { let best = -Infinity; const go = (x, sum) => { sum += x.v; if (!x.l && !x.r) best = Math.max(best, sum); if (x.l) go(x.l, sum); if (x.r) go(x.r, sum); }; go(Judge.nodes(t), 0); return best; },
  tests(random) {
    const r = random(1203);
    return [
      ["One room", [5]], ["One room that costs coins", [-5]], ["Left is better", [1, 5, 2]], ["Right is better", [1, 2, 5]], ["Can't stop at the root, left", [3, -5]], ["Can't stop at the root, right", [3, null, -5]], ["Every room costs coins", [-1, -2, -3, -4, -5]], ["A rich room on a poor path", [1, 9, 5, -20, -20, 4]], ["One long way down", [1, null, 2, null, 3, null, 4]], ["Can't stop halfway", [1, 2, 10, 3, 4, -50]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${3 + 5 * i} rooms`, r.tree(r.ints(3 + 5 * i, -20, 20))]),
      ["Random, 10,000 rooms", () => [random(59).tree(random(59).ints(10000, -1000, 1000))]], ["10,000 rooms that all cost coins", () => [random(60).tree(random(60).ints(10000, -1000, -1))]],
    ];
  },
  growth: { note: "Here n is the number of rooms.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.tree(r.ints(n, -100, 100))] },
}),
{"ref":[250,500,1000,2000,4000],"fast":"n"});

add({
 "id": "mirror-image",
 "title": "Mirror Image",
 "level": "medium",
 "uses": "Binary tree, recursion on two nodes",
 "goal": "O(n)",
 "sections": [
  "8.2 A tree made of trees",
  "8.5 Two children at most"
 ],
 "topics": [
  "Binary tree",
  "Recursion",
  "Symmetry"
 ],
 "method": "isMirror",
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
 "html": "<p>A gardener wants to cut a tree so that its left side is the <strong>mirror image</strong> of its right side: the same shape, turned around, with the same values.</p>\n<p>Return <code>true</code> if the tree already looks like that, and <code>false</code> if it doesn't.</p>",
 "constraints": "<ul><li>The tree has from <code>1</code> to <code>10,000</code> nodes.</li><li><code>1 &lt;= value &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>You can't answer the question for one subtree alone. You always have to compare <strong>two</strong> subtrees with each other.</p>",
  "<p>Write a helper method <code>mirrored(a, b)</code> that tells if the trees <code>a</code> and <code>b</code> are mirror images. Which children do you compare with each other? Point at them in a drawing.</p>",
  "<p>The left child of <code>a</code> belongs to the right child of <code>b</code>. Don't forget the cases where one of the two nodes, or both, are missing.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,2,2,3,4,4,3]"
   ],
   "want": {
    "text": "true"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 231.7 152\" style=\"max-width:243px\" role=\"img\" aria-label=\"The root 1 has two children with the value 2. The left one has the children 3 and 4, and the right one has the children 4 and 3.\"><path class=\"edge\" d=\"M103.7 32.5L65.4 65.5\"/><path class=\"edge\" d=\"M128 32.5L166.3 65.5\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M61.3 89.8L76.5 116.2\"/><path class=\"edge\" d=\"M170.4 89.8L155.1 116.2\"/><path class=\"edge\" d=\"M186.4 89.8L201.7 116.2\"/><g class=\"node\"><circle cx=\"115.8\" cy=\"22\" r=\"16\"/><text x=\"115.8\" y=\"27\">1</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">2</text></g><g class=\"node\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">2</text></g><g class=\"node\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">3</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"130\" r=\"16\"/><text x=\"84.6\" y=\"135\">4</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"130\" r=\"16\"/><text x=\"147.1\" y=\"135\">4</text></g><g class=\"node\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">3</text></g></svg>"
  },
  {
   "input": [
    "[1,2,2,3,null,3]"
   ],
   "want": {
    "text": "false"
   },
   "note": "<p>Both nodes with a 3 hang on the left of their parent. In a mirror image, one of them would hang on the right.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 169.1 152\" style=\"max-width:178px\" role=\"img\" aria-label=\"The root 1 has two children with the value 2. Each of them has a left child 3.\"><path class=\"edge\" d=\"M89.7 34.1L63.8 63.9\"/><path class=\"edge\" d=\"M110.7 34.1L136.6 63.9\"/><path class=\"edge\" d=\"M45.3 89.8L30 116.2\"/><path class=\"edge\" d=\"M139.1 89.8L123.9 116.2\"/><g class=\"node\"><circle cx=\"100.2\" cy=\"22\" r=\"16\"/><text x=\"100.2\" y=\"27\">1</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"76\" r=\"16\"/><text x=\"53.3\" y=\"81\">2</text></g><g class=\"node\"><circle cx=\"147.1\" cy=\"76\" r=\"16\"/><text x=\"147.1\" y=\"81\">2</text></g><g class=\"node hot\"><circle cx=\"22\" cy=\"130\" r=\"16\"/><text x=\"22\" y=\"135\">3</text></g><g class=\"node hot\"><circle cx=\"115.8\" cy=\"130\" r=\"16\"/><text x=\"115.8\" y=\"135\">3</text></g></svg>"
  },
  {
   "input": [
    "[7]"
   ],
   "want": {
    "text": "true"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public boolean isMirror(Node root) {\n        \n        return false;\n    }\n}",
 "n": 39,
 "wants": [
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
  }
 ]
},
({
  valid(t) {
    const v = t.filter((x) => x !== null);
    if (v.length < 1 || v.length > 10000) return "The tree must have from 1 to 10,000 nodes.";
    return v.some((x) => x < 1 || x > 1000) ? "Every value must be from 1 to 1,000." : null;
  },
  slow(t) { const turn = (x) => x && { v: x.v, l: turn(x.r), r: turn(x.l) }; return String(Judge.level(turn(Judge.nodes(t)))) === String(t); },
  tests(random) {
    const r = random(1204), turn = (x) => x && { v: x.v, l: turn(x.r), r: turn(x.l) };
    const twin = (half, q, change) => { const l = Judge.nodes(q.tree(half)), m = { v: 5, l, r: turn(l) }; if (change) { let x = m.r; while (x.l || x.r) x = x.l && x.r ? (q.next() < 0.5 ? x.l : x.r) : x.l || x.r; if (change === "value") x.v += 1; else x.l = { v: 1 }; } return Judge.level(m); };
    return [
      ["Only the root", [1]], ["Two equal children", [1, 2, 2]], ["Two different children", [1, 2, 3]], ["One child", [1, 2]], ["The same shape, not turned around", [1, 2, 2, 3, 4, 3, 4]], ["Both grandchildren on the left", [1, 2, 2, 3, null, 3]], ["Grandchildren on the outside", [1, 2, 2, 3, null, null, 3]], ["Grandchildren on the inside", [1, 2, 2, null, 3, 3]], ["Right shape, wrong value", [1, 2, 2, 3, 4, 4, 5]], ["Every value is the same", [1, 1, 1, 1, null, 1]],
      ...Array.from({ length: 12 }, (_, i) => ["Random", twin(r.ints(3 + 2 * i, 1, 9), r, [null, "value", "shape"][i % 3])]),
      ["9,999 nodes, a mirror image", () => [twin(random(61).ints(4999, 1, 1000), random(61))]], ["9,999 nodes, one value is different", () => [twin(random(62).ints(4999, 1, 999), random(62), "value")]], ["10,000 nodes, one too many", () => [twin(random(63).ints(4999, 1, 1000), random(63), "shape")]],
    ];
  },
  growth: { note: "Here n is the number of nodes, and the tree is a mirror image.", sizes: [255, 511, 1023, 2047, 4095], args: (n) => [new Array(n).fill(1)] },
}),
{"ref":[256,512,1024,2048,4096],"fast":"n"});

add({
 "id": "view-from-the-side",
 "title": "The View from the Side",
 "level": "hard",
 "uses": "Binary tree, queue",
 "goal": "O(n)",
 "sections": [
  "8.4 Level by level"
 ],
 "topics": [
  "Binary tree",
  "Breadth-first traversal",
  "Queue"
 ],
 "method": "rightView",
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
 "rules": [],
 "html": "<p>You stand to the <strong>right</strong> of a binary tree and look at it. On each level, you only see the node that is farthest to the right. It hides all the others on its level.</p>\n<p>Return the values that you see, from the top to the bottom. If the tree is empty, return an empty list.</p>",
 "constraints": "<ul><li>The tree has from <code>0</code> to <code>10,000</code> nodes.</li><li><code>1 &lt;= value &lt;= 1,000</code></li></ul>",
 "followUp": "<p>Can you also do it without a queue, with a recursive method that gets the depth of the node as a second parameter?</p>",
 "hints": [
  "<p>Which traversal visits a tree level by level? Which data structure does it use?</p>",
  "<p>At the start of each level, the queue holds exactly the nodes of that level. So its size tells you how many nodes to take out before the next level begins.</p>",
  "<p>The node you see is the last one that you take out for that level.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,2,3,4,5,null,6,7]"
   ],
   "want": {
    "text": "[1,3,6,7]"
   },
   "note": "<p>On the lowest level, 7 is the only node, so you can see it, even though it is on the left side of the tree.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 231.7 206\" style=\"max-width:243px\" role=\"img\" aria-label=\"The root 1 has the children 2 and 3. Node 2 has the children 4 and 5, node 3 has the right child 6, and node 4 has the left child 7.\"><path class=\"edge\" d=\"M121 34.1L95.1 63.9\"/><path class=\"edge hot\" d=\"M142 34.1L167.9 63.9\"/><path class=\"edge\" d=\"M76.5 89.8L61.3 116.2\"/><path class=\"edge\" d=\"M92.6 89.8L107.8 116.2\"/><path class=\"edge hot\" d=\"M186.4 89.8L201.7 116.2\"/><path class=\"edge\" d=\"M45.3 143.8L30 170.2\"/><g class=\"node hot\"><circle cx=\"131.5\" cy=\"22\" r=\"16\"/><text x=\"131.5\" y=\"27\">1</text></g><g class=\"node\"><circle cx=\"84.6\" cy=\"76\" r=\"16\"/><text x=\"84.6\" y=\"81\">2</text></g><g class=\"node hot\"><circle cx=\"178.4\" cy=\"76\" r=\"16\"/><text x=\"178.4\" y=\"81\">3</text></g><g class=\"node\"><circle cx=\"53.3\" cy=\"130\" r=\"16\"/><text x=\"53.3\" y=\"135\">4</text></g><g class=\"node\"><circle cx=\"115.8\" cy=\"130\" r=\"16\"/><text x=\"115.8\" y=\"135\">5</text></g><g class=\"node hot\"><circle cx=\"209.7\" cy=\"130\" r=\"16\"/><text x=\"209.7\" y=\"135\">6</text></g><g class=\"node hot\"><circle cx=\"22\" cy=\"184\" r=\"16\"/><text x=\"22\" y=\"189\">7</text></g></svg>"
  },
  {
   "input": [
    "[1,2,null,3]"
   ],
   "want": {
    "text": "[1,2,3]"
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
 "starter": "import java.util.*;\n\nclass Solution {\n    public ArrayList<Integer> rightView(Node root) {\n        \n        return new ArrayList<>();\n    }\n}",
 "n": 40,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[5]"
  },
  {
   "text": "[1,3]"
  },
  {
   "text": "[1,2]"
  },
  {
   "text": "[1,2,3,4]"
  },
  {
   "text": "[1,2,3]"
  },
  {
   "text": "[1,3,4,5]"
  },
  {
   "text": "[1,3,4,5]"
  },
  {
   "text": "[1,3,7]"
  },
  {
   "text": "[1,2,3,4]"
  },
  {
   "text": "[30,71,45,43]"
  },
  {
   "text": "[65,39,7,52,87]"
  },
  {
   "text": "[20,62,77,94,77,3]"
  },
  {
   "text": "[64,13,35,67,44,72,83,50]"
  },
  {
   "text": "[70,33,42,80,46,30,96]"
  },
  {
   "text": "[7,63,3,6,83,23,76,89,10,58,17]"
  },
  {
   "text": "[7,61,94,63,9,65,67,24,86,79]"
  },
  {
   "text": "[14,29,1,4,92,41,72,89,44]"
  },
  {
   "text": "[42,60,87,80,25,76,15,63,84]"
  },
  {
   "text": "[25,48,8,8,74,3,99,65,76,22,80]"
  },
  {
   "text": "[501,460,965,914,346,844,890,448,503,865,190,342,914,299,140,730,62,851,285,585,411,809,419,206,571,976,110,271,80,299,68,220,635,21,305,466]"
  },
  {
   "text": "[107,496,435,784,225,708,564,443,954,475,147,911,546,171]"
  }
 ]
},
({
  valid(t) {
    const v = t.filter((x) => x !== null);
    if (v.length > 10000) return "The tree can have at most 10,000 nodes.";
    return v.some((x) => x < 1 || x > 1000) ? "Every value must be from 1 to 1,000." : null;
  },
  slow(t) { const seen = [], go = (x, d) => { if (!x) return; seen[d] = x.v; go(x.l, d + 1); go(x.r, d + 1); }; go(Judge.nodes(t), 0); return seen; },
  tests(random) {
    const r = random(1205);
    return [
      ["Empty tree", []], ["Only the root", [5]], ["Two children", [1, 2, 3]], ["Only a left child", [1, 2]], ["A chain to the left", [1, 2, null, 3, null, 4]], ["A chain to the right", [1, null, 2, null, 3]], ["The left side is deeper", [1, 2, 3, 4, null, null, null, 5]], ["The right side is deeper", [1, 2, 3, null, null, null, 4, null, 5]], ["A full tree", [1, 2, 3, 4, 5, 6, 7]], ["Zigzag", [1, 2, null, null, 3, 4]],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 5 * i} nodes`, r.tree(r.ints(4 + 5 * i, 1, 99))]),
      ["Random, 10,000 nodes", () => [random(64).tree(random(64).ints(10000, 1, 1000))]], ["10,000 nodes without a gap", () => [random(65).ints(10000, 1, 1000)]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.tree(r.ints(n, 1, 500))] },
}),
{"ref":[266,520,1025,2026,4028],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[8] = list;
})(typeof self !== "undefined" ? self : globalThis);

/* Made by author/build.js from author/chapter-02/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "price-drops",
 "title": "Price Drops",
 "level": "easy",
 "uses": "Linked list, one walk",
 "goal": "O(n)",
 "sections": [
  "2.3 A chain of nodes",
  "2.4 Walking the list"
 ],
 "topics": [
  "Linked list",
  "Traversal"
 ],
 "method": "countDrops",
 "returns": "int",
 "params": [
  {
   "name": "head",
   "type": "list"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "data",
     "type": "int"
    },
    {
     "name": "next",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int data;\n    Node next;\n\n    Node(int data) {\n        this.data = data;\n    }\n}"
  }
 ],
 "rules": [
  {
   "why": "Work with the nodes themselves here: arrays and the java.util collections are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays"
   ]
  }
 ],
 "html": "<p>A linked list holds the price of a video game, with one node for each day. The first node is the first day.</p>\n<p>Return the <strong>number of days on which the price was lower than on the day before</strong>.</p>\n<p>The first day has no day before it, so it never counts. If the list is empty, <code>head</code> is <code>null</code>, and the answer is <code>0</code>.</p>",
 "constraints": "<ul><li>The list has from <code>0</code> to <code>50,000</code> nodes.</li><li><code>0 &lt;= data &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>To see a drop, you need two nodes at the same time: the one you're at and the one after it.</p>",
  "<p>Which nodes have a node after them? Your loop should stop when <code>node.next</code> is <code>null</code>. What if the list has no nodes at all?</p>"
 ],
 "examples": [
  {
   "input": [
    "[60,45,45,50,20]"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The price drops from 60 to 45, and later from 50 to 20. Staying at 45 isn't a drop.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 300 42\" style=\"max-width:315px\" role=\"img\" aria-label=\"A list of five nodes: 60, 45, 45, 50, 20.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">60</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">45</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">45</text></g><path class=\"edge\" d=\"M168 21H193M185 16L193 21L185 26\"/><g class=\"node\"><rect x=\"196\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"26\">50</text></g><path class=\"edge\" d=\"M232 21H257M249 16L257 21L249 26\"/><g class=\"node hot\"><rect x=\"260\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"26\">20</text></g></svg>"
  },
  {
   "input": [
    "[10,20,30]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The price only goes up.</p>"
  },
  {
   "input": [
    "[]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>There are no days at all.</p>"
  }
 ],
 "starter": "class Solution {\n    public int countDrops(Node head) {\n        \n        return 0;\n    }\n}",
 "n": 6,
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
   "text": "0"
  },
  {
   "text": "4"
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
   "text": "3"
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
   "text": "7"
  },
  {
   "text": "10"
  },
  {
   "text": "10"
  },
  {
   "text": "9"
  },
  {
   "text": "11"
  },
  {
   "text": "497"
  },
  {
   "text": "24953"
  },
  {
   "text": "0"
  }
 ]
},
({
  valid(a) {
    if (a.length > 50000) return "The list can have at most 50,000 nodes.";
    return a.some((x) => x < 0 || x > 1000) ? "Every price must be from 0 to 1,000." : null;
  },
  slow: (a) => a.filter((x, i) => i > 0 && x < a[i - 1]).length,
  tests(random) {
    const r = random(601);
    return [
      ["Empty list", []], ["One day", [5]], ["Two days, a drop", [9, 4]], ["Two days, no drop", [4, 9]], ["Two equal days", [7, 7]], ["Drops every day", [9, 7, 5, 3, 1]], ["All equal", [6, 6, 6, 6]],
      ["Drop at the start", [8, 1, 2, 3]], ["Drop at the end", [1, 2, 3, 0]], ["Up and down", [5, 1, 5, 1, 5, 1]],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${4 + 4 * i} days`, r.ints(4 + 4 * i, 0, 30)]),
      ["Random, 1,000 days", () => [random(7).ints(1000, 0, 1000)]], ["Random, 50,000 days", () => [random(8).ints(50000, 0, 1000)]], ["50,000 equal days", () => [new Array(50000).fill(3)]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 0, 1000)] },
}),
{"ref":[250,500,1000,2000,4000],"fast":"n"});

add({
 "id": "echo-list",
 "title": "Echo",
 "level": "easy",
 "uses": "Linked list, new nodes",
 "goal": "O(n)",
 "sections": [
  "2.4 Walking the list",
  "2.5 Adding and removing"
 ],
 "topics": [
  "Linked list",
  "Inserting nodes"
 ],
 "method": "echo",
 "returns": "list",
 "params": [
  {
   "name": "head",
   "type": "list"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "data",
     "type": "int"
    },
    {
     "name": "next",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int data;\n    Node next;\n\n    Node(int data) {\n        this.data = data;\n    }\n}"
  }
 ],
 "rules": [
  {
   "why": "Work with the nodes themselves here: arrays and the java.util collections are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays"
   ]
  }
 ],
 "html": "<p>Every node of a linked list should get an echo: a <strong>new node with the same value, right behind it</strong>.</p>\n<p>Change the list and return its head. If the list is empty, return <code>null</code>.</p>",
 "constraints": "<ul><li>The list has from <code>0</code> to <code>50,000</code> nodes.</li><li><code>-1,000 &lt;= data &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Solve it for a single node first. Draw a node with 3 that links to a node with 1. Which two links have to be set to put a new 3 in between? In which order?</p>",
  "<p>After you've added the echo of a node, where is the next node that still needs one? It isn't <code>node.next</code> any more.</p>"
 ],
 "examples": [
  {
   "input": [
    "[3,1,2]"
   ],
   "want": {
    "text": "[3,3,1,1,2,2]"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 364 96\" style=\"max-width:382px\" role=\"img\" aria-label=\"Above, the list 3, 1, 2. Below, the result 3, 3, 1, 1, 2, 2.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">3</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">1</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">2</text></g><g class=\"node\"><rect x=\"4\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"80\">3</text></g><path class=\"edge\" d=\"M40 75H65M57 70L65 75L57 80\"/><g class=\"node\"><rect x=\"68\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"80\">3</text></g><path class=\"edge\" d=\"M104 75H129M121 70L129 75L121 80\"/><g class=\"node\"><rect x=\"132\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"80\">1</text></g><path class=\"edge\" d=\"M168 75H193M185 70L193 75L185 80\"/><g class=\"node\"><rect x=\"196\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"80\">1</text></g><path class=\"edge\" d=\"M232 75H257M249 70L257 75L249 80\"/><g class=\"node\"><rect x=\"260\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"80\">2</text></g><path class=\"edge\" d=\"M296 75H321M313 70L321 75L313 80\"/><g class=\"node\"><rect x=\"324\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"342\" y=\"80\">2</text></g></svg>"
  },
  {
   "input": [
    "[5,5]"
   ],
   "want": {
    "text": "[5,5,5,5]"
   },
   "note": "<p>Both nodes get their own echo, even though their values are equal.</p>"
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
 "starter": "class Solution {\n    public Node echo(Node head) {\n        \n        return null;\n    }\n}",
 "n": 7,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[4,4]"
  },
  {
   "text": "[1,1,2,2]"
  },
  {
   "text": "[7,7,7,7,7,7]"
  },
  {
   "text": "[-1,-1,0,0,1,1]"
  },
  {
   "text": "[-28,-28,49,49,-13,-13]"
  },
  {
   "text": "[17,17,34,34,38,38,11,11,8,8,-41,-41,-49,-49,45,45]"
  },
  {
   "text": "[19,19,13,13,-19,-19,29,29,-34,-34,49,49,1,1,-43,-43,13,13,50,50,-40,-40,25,25,41,41]"
  },
  {
   "text": "[44,44,24,24,-46,-46,43,43,-24,-24,7,7,-19,-19,-39,-39,-8,-8,-39,-39,-9,-9,14,14,-41,-41,38,38,48,48,-1,-1,46,46,-24,-24]"
  },
  {
   "text": "[-17,-17,48,48,-45,-45,-12,-12,17,17,-12,-12,-50,-50,-11,-11,3,3,-28,-28,1,1,26,26,13,13,-38,-38,37,37,8,8,29,29,26,26,-8,-8,-47,-47,17,17,-18,-18,-37,-37]"
  },
  {
   "text": "[49,49,47,47,26,26,15,15,-46,-46,-45,-45,22,22,-25,-25,31,31,37,37,-35,-35,-38,-38,35,35,-38,-38,-20,-20,-8,-8,-2,-2,-3,-3,-10,-10,16,16,-18,-18,-14,-14,43,43,-11,-11,-44,-44,17,17,15,15,47,47]"
  },
  {
   "text": "[-6,-6,24,24,-6,-6,-7,-7,16,16,-12,-12,-41,-41,-24,-24,33,33,-4,-4,5,5,-47,-47,15,15,17,17,-31,-31,10,10,-37,-37,11,11,-13,-13,49,49,24,24,42,42,41,41,21,21,10,10,42,42,20,20,18,18,-37,-37,15,15,-22,-22,-50,-50,-30,-30]"
  },
  {
   "hash": "xkefyp.1gnjutq",
   "text": "[353,353,484,484,340,340,50,50,680,680,-666,-666,630,630, … (100,000 values)"
  }
 ]
},
({
  valid(a) {
    if (a.length > 50000) return "The list can have at most 50,000 nodes.";
    return a.some((x) => x < -1000 || x > 1000) ? "Every value must be from -1,000 to 1,000." : null;
  },
  slow: (a) => a.flatMap((x) => [x, x]),
  tests(random) {
    const r = random(602);
    return [
      ["Empty list", []], ["One node", [4]], ["Two nodes", [1, 2]], ["Equal values", [7, 7, 7]], ["Negative values", [-1, 0, 1]],
      ...Array.from({ length: 7 }, (_, i) => [`Random, ${3 + 5 * i} nodes`, r.ints(3 + 5 * i, -50, 50)]),
      ["Random, 50,000 nodes", () => [random(9).ints(50000, -1000, 1000)]],
    ];
  },
  growth: { note: "Here n is the number of nodes at the start.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 0, 1000)] },
}),
{"ref":[501,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "light-cars",
 "title": "Uncouple the Light Cars",
 "level": "medium",
 "uses": "Linked list, changing links",
 "goal": "O(n)",
 "sections": [
  "2.5 Adding and removing"
 ],
 "topics": [
  "Linked list",
  "Removing nodes"
 ],
 "method": "uncouple",
 "returns": "list",
 "params": [
  {
   "name": "head",
   "type": "list"
  },
  {
   "name": "limit",
   "type": "int"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "data",
     "type": "int"
    },
    {
     "name": "next",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int data;\n    Node next;\n\n    Node(int data) {\n        this.data = data;\n    }\n}"
  }
 ],
 "rules": [
  {
   "why": "Work with the nodes themselves here: arrays and the java.util collections are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays"
   ]
  }
 ],
 "html": "<p>A freight train is a linked list. Each node is a car, and <code>data</code> is the car's weight in tons.</p>\n<p>Take out <strong>every car that weighs less than <code>limit</code></strong>. The other cars stay in the same order. Return the head of the train that is left, or <code>null</code> if no car is left.</p>",
 "constraints": "<ul><li>The train has from <code>0</code> to <code>50,000</code> cars.</li><li><code>1 &lt;= data &lt;= 1,000</code></li><li><code>1 &lt;= limit &lt;= 1,000</code></li></ul>",
 "followUp": "<p>Can you do it without creating any new nodes?</p>",
 "hints": [
  "<p>To take out a node, you have to change the <code>next</code> of the node <strong>before</strong> it. So stand on a node and look at the one after it.</p>",
  "<p>When the node after you is taken out, there is a new node after you. It could be too light as well, so don't move yet.</p>",
  "<p>The head has no node before it. You can handle light cars at the front first. Or put a helper node in front of the head, so that every car has a node before it, and return <code>helper.next</code> at the end.</p>"
 ],
 "examples": [
  {
   "input": [
    "[12,40,7,9,55]",
    "10"
   ],
   "want": {
    "text": "[12,40,55]"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 300 96\" style=\"max-width:315px\" role=\"img\" aria-label=\"The train 12, 40, 7, 9, 55. The cars 7 and 9 are taken out, and 12, 40, 55 remain.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">12</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">40</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node hot\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">7</text></g><path class=\"edge\" d=\"M168 21H193M185 16L193 21L185 26\"/><g class=\"node hot\"><rect x=\"196\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"26\">9</text></g><path class=\"edge\" d=\"M232 21H257M249 16L257 21L249 26\"/><g class=\"node\"><rect x=\"260\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"26\">55</text></g><g class=\"node\"><rect x=\"4\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"80\">12</text></g><path class=\"edge\" d=\"M40 75H65M57 70L65 75L57 80\"/><g class=\"node\"><rect x=\"68\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"80\">40</text></g><path class=\"edge\" d=\"M104 75H129M121 70L129 75L121 80\"/><g class=\"node\"><rect x=\"132\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"80\">55</text></g></svg>"
  },
  {
   "input": [
    "[3,5,20]",
    "10"
   ],
   "want": {
    "text": "[20]"
   },
   "note": "<p>The first two cars are too light, so the train gets a new head.</p>"
  },
  {
   "input": [
    "[4,2]",
    "10"
   ],
   "want": {
    "text": "[]"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public Node uncouple(Node head, int limit) {\n        \n        return null;\n    }\n}",
 "n": 8,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[9]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[5,5]"
  },
  {
   "text": "[8,9,10]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[9,8]"
  },
  {
   "text": "[9,8]"
  },
  {
   "text": "[9,8]"
  },
  {
   "text": "[9,8]"
  },
  {
   "text": "[9,8,7]"
  },
  {
   "text": "[20]"
  },
  {
   "text": "[16,20,19,14,9,14]"
  },
  {
   "text": "[14,9,20,14,9,11,19,16,17,18]"
  },
  {
   "text": "[14,18,15,15,17,7,15,8,12,8,5,11,20,16]"
  },
  {
   "text": "[17,19,18,20,20,11,17,15,15,18,20,20,14,16]"
  },
  {
   "text": "[12,9,20,13,12,17,15,11,16,18,16,13,18,17,20,19,17,15]"
  },
  {
   "text": "[19,8,14,14,19,19,9,16,11,14,16,14,20,19,10,13,8,20,18,15,18,8,18]"
  },
  {
   "text": "[8,9,9,18,7,13,12,11,8,17,15,9,6,20,12,13,8,11,16,16,9,8,20,17,20,5,19,5,15,16,18,10,6]"
  },
  {
   "hash": "cps255.a4loec",
   "text": "[774,984,780,720,837,951,921,615,884,606,862,759,671,938, … (25,158 values)"
  },
  {
   "text": "[]"
  },
  {
   "hash": "1pwqmfa.ef0cmj",
   "text": "[613,648,753,760,758,744,930,846,689,750,827,882,820,772, … (50,000 values)"
  }
 ]
},
({
  valid(a, limit) {
    if (a.length > 50000) return "The train can have at most 50,000 cars.";
    if (a.some((x) => x < 1 || x > 1000)) return "Every weight must be from 1 to 1,000.";
    return limit < 1 || limit > 1000 ? "limit must be from 1 to 1,000." : null;
  },
  slow: (a, limit) => a.filter((x) => x >= limit),
  tests(random) {
    const r = random(603);
    return [
      ["Empty train", [], 5], ["One car stays", [9], 5], ["One car goes", [3], 5], ["Exactly the limit", [5, 5], 5], ["Nothing to take out", [8, 9, 10], 5], ["Everything goes", [1, 2, 3, 4], 5],
      ["Light car in front", [1, 9, 8], 5], ["Several light cars in front", [1, 2, 3, 9, 8], 5], ["Light car at the end", [9, 8, 1], 5], ["Two light cars in a row", [9, 1, 2, 8], 5], ["Every other car", [1, 9, 2, 8, 3, 7], 5],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${5 + 5 * i} cars`, r.ints(5 + 5 * i, 1, 20), r.int(5, 15)]),
      ["Random, 50,000 cars", () => [random(10).ints(50000, 1, 1000), 500]], ["50,000 cars, all light", () => [random(11).ints(50000, 1, 400), 500]], ["50,000 cars, all heavy", () => [random(12).ints(50000, 500, 1000), 500]],
    ];
  },
  growth: { note: "Here n is the number of cars.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 1, 1000), 500] },
}),
{"ref":[252,502,1002,2002,4002],"fast":"n"});

add({
 "id": "turn-the-train",
 "title": "Turn the Train Around",
 "level": "medium",
 "uses": "Linked list, changing links",
 "goal": "O(n)",
 "sections": [
  "2.4 Walking the list",
  "2.5 Adding and removing"
 ],
 "topics": [
  "Linked list",
  "Reversing links"
 ],
 "method": "turnAround",
 "returns": "list",
 "params": [
  {
   "name": "head",
   "type": "list"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "data",
     "type": "int"
    },
    {
     "name": "next",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int data;\n    Node next;\n\n    Node(int data) {\n        this.data = data;\n    }\n}"
  }
 ],
 "rules": [
  {
   "why": "Work with the nodes themselves here: arrays and the java.util collections are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays"
   ]
  }
 ],
 "html": "<p>A train is a linked list, and each node is a car. The engine has to pull it back the way it came, so the <strong>last car becomes the first</strong>.</p>\n<p>Turn the list around and return its new head. If the list is empty, return <code>null</code>.</p>\n<p>Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li>The list has from <code>0</code> to <code>50,000</code> nodes.</li><li><code>-1,000 &lt;= data &lt;= 1,000</code></li></ul>",
 "followUp": "<p>Can you do it without creating any new nodes, just by changing links?</p>",
 "hints": [
  "<p>Adding to the head of a list takes one step. What do you get if you walk through the train and add each car to the head of a second list?</p>",
  "<p>You don't need new nodes. Take the first car off the old train and put it in front of the new one. Then do the same with the next car.</p>",
  "<p>When you change <code>node.next</code>, you lose the way to the rest of the old train. Keep it in a variable first.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,2,3,4]"
   ],
   "want": {
    "text": "[4,3,2,1]"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 236 96\" style=\"max-width:248px\" role=\"img\" aria-label=\"The list 1, 2, 3, 4, and below it the turned list 4, 3, 2, 1.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">1</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">2</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">3</text></g><path class=\"edge\" d=\"M168 21H193M185 16L193 21L185 26\"/><g class=\"node\"><rect x=\"196\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"26\">4</text></g><g class=\"node\"><rect x=\"4\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"80\">4</text></g><path class=\"edge\" d=\"M40 75H65M57 70L65 75L57 80\"/><g class=\"node\"><rect x=\"68\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"80\">3</text></g><path class=\"edge\" d=\"M104 75H129M121 70L129 75L121 80\"/><g class=\"node\"><rect x=\"132\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"80\">2</text></g><path class=\"edge\" d=\"M168 75H193M185 70L193 75L185 80\"/><g class=\"node\"><rect x=\"196\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"80\">1</text></g></svg>"
  },
  {
   "input": [
    "[7]"
   ],
   "want": {
    "text": "[7]"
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
 "starter": "class Solution {\n    public Node turnAround(Node head) {\n        \n        return null;\n    }\n}",
 "n": 9,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[4]"
  },
  {
   "text": "[2,1]"
  },
  {
   "text": "[3,2,1]"
  },
  {
   "text": "[1,2,1]"
  },
  {
   "text": "[8,7,7,7]"
  },
  {
   "text": "[3,-34,5,-24]"
  },
  {
   "text": "[-34,12,15,-17,-40,44,43,-27,-34]"
  },
  {
   "text": "[46,25,-17,-36,-45,35,-7,8,45,50,-3,24,-16,33]"
  },
  {
   "text": "[40,-21,39,-25,-25,9,44,-49,8,24,-7,48,11,-9,21,6,-14,11,50]"
  },
  {
   "text": "[-48,4,-37,-29,4,-7,17,-45,45,-10,-50,-42,-34,-43,12,-20,14,2,-10,-42,8,25,-28,45]"
  },
  {
   "text": "[-44,34,-22,-31,22,29,-35,37,-21,-12,-38,2,27,-4,-34,30,-9,-10,33,-41,-21,4,-7,-15,2,14,-42,-40,-18]"
  },
  {
   "text": "[-24,17,-43,5,30,-21,-18,19,27,-15,-12,-14,14,-31,-9,5,40,-32,-26,3,-42,-27,-35,-42,-42,50,-13,17,-44,-3,31,2,45,-41]"
  },
  {
   "hash": "1ybv4il.1jtne2z",
   "text": "[-984,-323,-870,-477,-838,488,-967,-634,436,933,-791,-619, … (50,000 values)"
  }
 ]
},
({
  valid(a) {
    if (a.length > 50000) return "The list can have at most 50,000 nodes.";
    return a.some((x) => x < -1000 || x > 1000) ? "Every value must be from -1,000 to 1,000." : null;
  },
  slow: (a) => [...a].reverse(),
  tests(random) {
    const r = random(604);
    return [
      ["Empty list", []], ["One node", [4]], ["Two nodes", [1, 2]], ["Three nodes", [1, 2, 3]], ["Same from both ends", [1, 2, 1]], ["Equal values", [7, 7, 7, 8]],
      ...Array.from({ length: 7 }, (_, i) => [`Random, ${4 + 5 * i} nodes`, r.ints(4 + 5 * i, -50, 50)]),
      ["Random, 50,000 nodes", () => [random(13).ints(50000, -1000, 1000)]],
    ];
  },
  growth: { note: "Here n is the number of nodes.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 0, 1000)] },
}),
{"ref":[251,501,1001,2001,4001],"fast":"n"});

add({
 "id": "perfect-shuffle",
 "title": "Perfect Shuffle",
 "level": "hard",
 "uses": "Linked list, changing links",
 "goal": "O(n)",
 "sections": [
  "2.4 Walking the list",
  "2.5 Adding and removing",
  "2.9 What does it cost?"
 ],
 "topics": [
  "Linked list",
  "Finding the middle",
  "Weaving two lists"
 ],
 "method": "shuffle",
 "returns": "list",
 "params": [
  {
   "name": "head",
   "type": "list"
  }
 ],
 "given": [
  {
   "name": "Node",
   "fields": [
    {
     "name": "data",
     "type": "int"
    },
    {
     "name": "next",
     "type": "Node"
    }
   ],
   "code": "class Node {\n    int data;\n    Node next;\n\n    Node(int data) {\n        this.data = data;\n    }\n}"
  }
 ],
 "rules": [
  {
   "why": "Work with the nodes themselves here: arrays and the java.util collections are off limits.",
   "words": [
    "ArrayList",
    "LinkedList",
    "List",
    "HashMap",
    "TreeMap",
    "Map",
    "HashSet",
    "TreeSet",
    "Set",
    "PriorityQueue",
    "ArrayDeque",
    "Deque",
    "Queue",
    "Stack",
    "Vector",
    "Collections",
    "Arrays"
   ]
  }
 ],
 "html": "<p>A deck of cards is a linked list, with the top card at the head. A perfect shuffle works like this:</p>\n<ol><li>Cut the deck into two halves. If the number of cards is odd, the <strong>top half gets the extra card</strong>.</li><li>Weave the halves together: one card from the top half, one from the bottom half, one from the top half, and so on.</li></ol>\n<p>Return the head of the shuffled deck.</p>\n<p>Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li>The deck has from <code>1</code> to <code>50,000</code> cards.</li><li><code>1 &lt;= data &lt;= 1,000</code></li></ul>",
 "followUp": "<p>Can you find the middle in a single walk, without counting the cards first?</p>",
 "hints": [
  "<p>Split the work into two smaller problems: cut the deck, then weave two lists. Solve each one in its own method.</p>",
  "<p>To cut the deck, find the last card of the top half. Remember the node after it, then set its <code>next</code> to <code>null</code>. How many steps is that card away from the head, if there are n cards?</p>",
  "<p>To weave, stand on card <code>a</code> of the top half and card <code>b</code> of the bottom half. Save both of their next cards first. Then link <code>a</code> to <code>b</code>, and <code>b</code> to the next card of the top half.</p>",
  "<p>Check the end of the weave with 2 cards and with 3 cards. With 3, the bottom half runs out first.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,2,3,4,5,6]"
   ],
   "want": {
    "text": "[1,4,2,5,3,6]"
   },
   "note": "<p>The halves are 1, 2, 3 and 4, 5, 6.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 364 96\" style=\"max-width:382px\" role=\"img\" aria-label=\"The deck 1 to 6 with 4, 5 and 6 marked. Below, the shuffled deck 1, 4, 2, 5, 3, 6.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">1</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">2</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">3</text></g><path class=\"edge\" d=\"M168 21H193M185 16L193 21L185 26\"/><g class=\"node hot\"><rect x=\"196\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"26\">4</text></g><path class=\"edge\" d=\"M232 21H257M249 16L257 21L249 26\"/><g class=\"node hot\"><rect x=\"260\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"26\">5</text></g><path class=\"edge\" d=\"M296 21H321M313 16L321 21L313 26\"/><g class=\"node hot\"><rect x=\"324\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"342\" y=\"26\">6</text></g><g class=\"node\"><rect x=\"4\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"80\">1</text></g><path class=\"edge\" d=\"M40 75H65M57 70L65 75L57 80\"/><g class=\"node hot\"><rect x=\"68\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"80\">4</text></g><path class=\"edge\" d=\"M104 75H129M121 70L129 75L121 80\"/><g class=\"node\"><rect x=\"132\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"80\">2</text></g><path class=\"edge\" d=\"M168 75H193M185 70L193 75L185 80\"/><g class=\"node hot\"><rect x=\"196\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"80\">5</text></g><path class=\"edge\" d=\"M232 75H257M249 70L257 75L249 80\"/><g class=\"node\"><rect x=\"260\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"80\">3</text></g><path class=\"edge\" d=\"M296 75H321M313 70L321 75L313 80\"/><g class=\"node hot\"><rect x=\"324\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"342\" y=\"80\">6</text></g></svg>"
  },
  {
   "input": [
    "[1,2,3,4,5]"
   ],
   "want": {
    "text": "[1,4,2,5,3]"
   },
   "note": "<p>The top half is 1, 2, 3. The bottom half is 4, 5.</p>"
  },
  {
   "input": [
    "[9]"
   ],
   "want": {
    "text": "[9]"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public Node shuffle(Node head) {\n        \n        return null;\n    }\n}",
 "n": 10,
 "wants": [
  {
   "text": "[1]"
  },
  {
   "text": "[1,2]"
  },
  {
   "text": "[1,3,2]"
  },
  {
   "text": "[1,3,2,4]"
  },
  {
   "text": "[1,4,2,5,3]"
  },
  {
   "text": "[1,4,2,5,3,6]"
  },
  {
   "text": "[1,5,2,6,3,7,4]"
  },
  {
   "text": "[1,5,2,6,3,7,4,8]"
  },
  {
   "text": "[1,6,2,7,3,8,4,9,5]"
  },
  {
   "text": "[5,5,5,5]"
  },
  {
   "text": "[976,702,206,348,166,417,657,671,674,742]"
  },
  {
   "text": "[769,869,600,676,243,66,998,780,77,149,864,607,181,522,636,953,892]"
  },
  {
   "text": "[300,861,559,704,563,194,466,186,809,211,9,766,171,527,567,599,567,219,542,729,550,93,631,162]"
  },
  {
   "text": "[527,681,614,49,774,992,436,770,159,601,46,734,328,86,739,956,254,259,759,444,329,361,455,637,969,811,286,617,280,798,856]"
  },
  {
   "text": "[315,173,588,134,681,782,633,529,14,287,79,927,58,285,583,811,660,518,143,343,113,464,926,368,988,348,727,401,128,547,109,29,55,370,820,792,981,607]"
  },
  {
   "text": "[170,613,452,988,931,492,761,184,280,176,692,771,786,680,431,575,188,457,108,277,559,810,964,294,288,471,809,220,811,576,811,699,909,56,557,410,19,272,539,756,661,128,7,515,438]"
  },
  {
   "text": "[870,791,128,49,839,948,815,768,138,433,781,622,869,190,934,868,197,969,170,58,359,522,33,713,65,482,428,570,249,357,914,176,325,13,966,252,715,148,696,601,227,603,117,146,76,11,679,267,476,679,598,410]"
  },
  {
   "text": "[673,694,967,310,312,651,20,360,995,948,691,131,161,561,308,182,426,716,621,389,970,623,497,662,800,22,181,267,909,195,674,631,883,661,734,504,641,24,749,325,275,576,183,971,706,830,482,892,322,757,162,877,307,60,430,579,850,775,307]"
  },
  {
   "hash": "qmn0n3.rxxfjb",
   "text": "[731,930,323,1,812,896,834,69,770,661,299,394,606,451,549, … (49,999 values)"
  },
  {
   "hash": "ntzooq.1sbzwp0",
   "text": "[40,913,916,811,671,167,468,590,634,555,874,141,873,606,323, … (50,000 values)"
  }
 ]
},
({
  valid(a) {
    if (a.length < 1 || a.length > 50000) return "The deck must have from 1 to 50,000 cards.";
    return a.some((x) => x < 1 || x > 1000) ? "Every card must be from 1 to 1,000." : null;
  },
  slow(a) { const half = Math.ceil(a.length / 2), out = []; for (let i = 0; i < half; i++) { out.push(a[i]); if (half + i < a.length) out.push(a[half + i]); } return out; },
  tests(random) {
    const r = random(605), up = (n) => Array.from({ length: n }, (_, i) => (i % 1000) + 1);
    return [
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`${n} card${n > 1 ? "s" : ""}`, up(n)]), ["Equal cards", [5, 5, 5, 5]],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${10 + 7 * i} cards`, r.ints(10 + 7 * i, 1, 1000)]),
      ["Random, 49,999 cards", () => [random(14).ints(49999, 1, 1000)]], ["Random, 50,000 cards", () => [random(15).ints(50000, 1, 1000)]],
    ];
  },
  growth: { note: "Here n is the number of cards.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 1, 1000)] },
}),
{"ref":[250,500,1000,2000,4000],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[2] = list;
})(typeof self !== "undefined" ? self : globalThis);

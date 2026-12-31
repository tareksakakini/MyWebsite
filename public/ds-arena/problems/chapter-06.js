/* Made by author/build.js from author/chapter-06/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "short-same-tall",
 "title": "Short, Same, Tall",
 "level": "easy",
 "uses": "Arrays, partitioning",
 "goal": "O(n)",
 "sections": [
  "6.4 Partitioning around a pivot"
 ],
 "topics": [
  "Partition",
  "Array"
 ],
 "method": "lineUp",
 "returns": "int[]",
 "params": [
  {
   "name": "heights",
   "type": "int[]"
  },
  {
   "name": "coach",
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
 "html": "<p>A team lines up for a photo with its coach. <code>heights</code> holds the heights of the players, and <code>coach</code> is the height of the coach.</p>\n<ul><li>First come all the players who are <strong>shorter</strong> than the coach,</li><li>then all the players who are <strong>as tall as</strong> the coach,</li><li>then all the players who are <strong>taller</strong>.</li></ul>\n<p>Within each group, the players <strong>keep the order</strong> they had before. Return the new line as an array.</p>\n<p>Your method must run in <strong>O(n)</strong> time. You don't have to sort.</p>",
 "constraints": "<ul><li><code>1 &lt;= heights.length &lt;= 50,000</code></li><li><code>1 &lt;= heights[i], coach &lt;= 1,000</code></li></ul>",
 "followUp": "<p>Quick sort does its partitioning inside one array, without a second one. What happens to the order within each group then?</p>",
 "hints": [
  "<p>You may use a second array for the result. Which players go into it first?</p>",
  "<p>Three passes over an array are still O(n).</p>"
 ],
 "examples": [
  {
   "input": [
    "[180,165,190,172,165,172]",
    "172"
   ],
   "want": {
    "text": "[165,165,172,172,180,190]"
   },
   "note": "<p>Two players are shorter, two are as tall as the coach, and two are taller.</p>"
  },
  {
   "input": [
    "[5,1,4,2]",
    "3"
   ],
   "want": {
    "text": "[1,2,5,4]"
   },
   "note": "<p>In each group, the order is the same as before: 1 before 2, and 5 before 4.</p>"
  }
 ],
 "starter": "class Solution {\n    public int[] lineUp(int[] heights, int coach) {\n        \n        return new int[0];\n    }\n}",
 "n": 26,
 "wants": [
  {
   "text": "[5]"
  },
  {
   "text": "[3,1,2]"
  },
  {
   "text": "[6,9,7]"
  },
  {
   "text": "[4,4,4]"
  },
  {
   "text": "[1,2,5,4]"
  },
  {
   "text": "[1,2,5,8,9]"
  },
  {
   "text": "[2,1,5,9,8]"
  },
  {
   "text": "[1,5,5,5,9]"
  },
  {
   "text": "[2,4,5,5,8]"
  },
  {
   "text": "[1,1,1,2,2,2,2,4,7,5]"
  },
  {
   "text": "[2,4,1,1,2,2,2,4,6,6,9,9,6,6,8]"
  },
  {
   "text": "[4,5,4,2,6,6,7,7,7,7,7,7,7,8,9,9,8,8,8,9]"
  },
  {
   "text": "[3,4,2,1,1,1,1,3,3,4,5,5,5,6,8,6,6,7,8,8,8,7,7,6,6]"
  },
  {
   "text": "[2,2,2,1,2,2,3,3,3,3,7,9,6,9,6,9,5,7,4,9,5,4,9,8,5,8,6,7,8,6]"
  },
  {
   "text": "[1,1,5,2,9,9,3,6,8,4,5,6,7,3,8,9,7,3,5,4,8,8,8,2,7,3,6,5,4,3,8,7,9,9,2]"
  },
  {
   "text": "[1,2,4,2,5,5,1,2,1,4,4,1,1,1,4,5,2,6,6,6,6,6,6,6,6,6,8,8,9,8,8,8,7,8,7,8,8,9,7,8]"
  },
  {
   "text": "[2,3,4,1,3,7,4,5,4,3,2,1,7,5,4,3,1,7,6,3,7,6,2,5,3,1,3,1,5,4,7,4,6,6,7,1,3,5,8,8,8,8,8,8,9]"
  },
  {
   "hash": "5xra4n.7qjwbq",
   "text": "[290,44,149,94,219,237,166,131,1,156,131,289,330,378,239, … (50,000 values)"
  },
  {
   "hash": "k45u8p.1397l9f",
   "text": "[399,399,399,399,399,399,399,399,399,399,399,399,399,399, … (50,000 values)"
  }
 ]
},
({
  valid(h, c) {
    if (h.length < 1 || h.length > 50000) return "There must be from 1 to 50,000 players.";
    return h.some((x) => x < 1 || x > 1000) || c < 1 || c > 1000 ? "Every height must be from 1 to 1,000." : null;
  },
  slow: (h, c) => [...h.filter((x) => x < c), ...h.filter((x) => x === c), ...h.filter((x) => x > c)],
  tests(random) {
    const r = random(1001);
    return [
      ["One player", [5], 5], ["Everyone is shorter", [3, 1, 2], 9], ["Everyone is taller", [6, 9, 7], 2], ["Everyone is as tall as the coach", [4, 4, 4], 4], ["Nobody is as tall as the coach", [5, 1, 4, 2], 3], ["In order already", [1, 2, 5, 8, 9], 5], ["The other way round", [9, 8, 5, 2, 1], 5], ["Equal heights in different places", [5, 9, 5, 1, 5], 5],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 5 * i} players`, r.ints(5 + 5 * i, 1, 9), r.int(1, 9)]),
      ["Random, 50,000 players", () => [random(36).ints(50000, 1, 1000), 500]], ["50,000 players, from tall to short", () => [random(37).sorted(50000, 1, 1000).reverse(), 400]],
    ];
  },
  growth: { note: "Here n is the number of players.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 1, 1000), 500] },
}),
{"ref":[1001,2001,4001,8001,16001],"fast":"n"});

add({
 "id": "two-finish-lists",
 "title": "Two Finish Lists",
 "level": "easy",
 "uses": "Two sorted arrays, merging",
 "goal": "O(n)",
 "sections": [
  "6.1 Merging two sorted arrays"
 ],
 "topics": [
  "Merging",
  "Sorted array"
 ],
 "method": "kthTime",
 "returns": "int",
 "params": [
  {
   "name": "first",
   "type": "int[]"
  },
  {
   "name": "second",
   "type": "int[]"
  },
  {
   "name": "k",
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
 "html": "<p>A race had two groups. For each group, you have an array with the finish times in seconds, <strong>sorted from fastest to slowest</strong>.</p>\n<p>Return the <strong><code>k</code>-th fastest time of both groups together</strong>. For <code>k = 1</code>, that is the fastest time of all.</p>\n<p>Your method must run in <strong>O(n)</strong> time, where n is the number of runners in both groups.</p>",
 "constraints": "<ul><li><code>0 &lt;= first.length, second.length &lt;= 50,000</code></li><li><code>1 &lt;= k &lt;= first.length + second.length</code></li><li><code>1 &lt;= time &lt;= 10,000</code></li></ul>",
 "followUp": "<p>Can you do it without creating a third array?</p>",
 "hints": [
  "<p>Think of the merge step of merge sort. Which times can be the fastest one that is left?</p>",
  "<p>You can stop the merge as soon as you have taken <code>k</code> times.</p>",
  "<p>What happens when one of the groups runs out of runners before you get to <code>k</code>?</p>"
 ],
 "examples": [
  {
   "input": [
    "[61,70,82]",
    "[58,64,90,95]",
    "3"
   ],
   "want": {
    "text": "64"
   },
   "note": "<p>All the times in order are 58, 61, 64, 70, 82, 90 and 95. The third one is 64.</p>"
  },
  {
   "input": [
    "[50,50]",
    "[50]",
    "2"
   ],
   "want": {
    "text": "50"
   },
   "note": "<p>Equal times each count.</p>"
  },
  {
   "input": [
    "[]",
    "[40,45]",
    "2"
   ],
   "want": {
    "text": "45"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int kthTime(int[] first, int[] second, int k) {\n        \n        return 0;\n    }\n}",
 "n": 27,
 "wants": [
  {
   "text": "7"
  },
  {
   "text": "7"
  },
  {
   "text": "2"
  },
  {
   "text": "9"
  },
  {
   "text": "8"
  },
  {
   "text": "8"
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
   "text": "5"
  },
  {
   "text": "15"
  },
  {
   "text": "22"
  },
  {
   "text": "46"
  },
  {
   "text": "4"
  },
  {
   "text": "28"
  },
  {
   "text": "18"
  },
  {
   "text": "34"
  },
  {
   "text": "49"
  },
  {
   "text": "23"
  },
  {
   "text": "10000"
  },
  {
   "text": "5003"
  },
  {
   "text": "6001"
  }
 ]
},
({
  valid(a, b, k) {
    if (a.length > 50000 || b.length > 50000) return "Each group can have at most 50,000 runners.";
    for (const x of [a, b]) { if (x.some((v) => v < 1 || v > 10000)) return "Every time must be from 1 to 10,000."; if (x.some((v, i) => i > 0 && v < x[i - 1])) return "Each group must be sorted from fastest to slowest."; }
    return k < 1 || k > a.length + b.length ? "k must be from 1 to the number of runners in both groups." : null;
  },
  slow: (a, b, k) => [...a, ...b].sort((x, y) => x - y)[k - 1],
  tests(random) {
    const r = random(1002);
    return [
      ["One runner", [7], [], 1], ["The other group is empty", [], [7], 1], ["The fastest of all", [3, 5], [2, 9], 1], ["The slowest of all", [3, 5], [2, 9], 4], ["The first group is faster", [1, 2, 3], [7, 8, 9], 5], ["The second group is faster", [7, 8, 9], [1, 2, 3], 5], ["Equal times", [5, 5, 5], [5, 5], 4], ["The groups take turns", [1, 3, 5], [2, 4, 6], 4], ["One group runs out early", [1], [2, 3, 4, 5], 4],
      ...Array.from({ length: 10 }, (_, i) => { const a = r.sorted(r.int(0, 5 + 2 * i), 1, 60), b = r.sorted(r.int(1, 5 + 2 * i), 1, 60); return [`Random, ${a.length + b.length} runners`, a, b, r.int(1, a.length + b.length)]; }),
      ["100,000 runners, the slowest one", () => [random(38).sorted(50000, 1, 10000), random(39).sorted(50000, 1, 10000), 100000]], ["100,000 runners, in the middle", () => [random(40).sorted(50000, 1, 10000), random(41).sorted(50000, 1, 10000), 50000]], ["One small group, one large group", () => [[5000], random(42).sorted(50000, 1, 10000), 30000]],
    ];
  },
  growth: { note: "Here n is the number of runners, and k is the last one.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.sorted(n / 2, 1, 10000), r.sorted(n / 2, 1, 10000), n] },
}),
{"ref":[251,501,1001,2001,4001],"fast":"n"});

add({
 "id": "zip-two-lines",
 "title": "Two Lines Become One",
 "level": "medium",
 "uses": "Sorted linked lists, merging",
 "goal": "O(n)",
 "sections": [
  "6.1 Merging two sorted arrays",
  "6.2 Merge sort"
 ],
 "topics": [
  "Merging",
  "Linked list"
 ],
 "method": "merge",
 "returns": "list",
 "params": [
  {
   "name": "a",
   "type": "list"
  },
  {
   "name": "b",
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
 "html": "<p>Two lines of people are both <strong>sorted by age, youngest first</strong>. Each line is a linked list, and <code>data</code> is the age. Merge them into <strong>one sorted line</strong> and return its head.</p>\n<p>Your method must run in <strong>O(n)</strong> time, where n is the number of people in both lines.</p>",
 "constraints": "<ul><li>Each line has from <code>0</code> to <code>20,000</code> people.</li><li><code>0 &lt;= data &lt;= 120</code></li></ul>",
 "followUp": "<p>Can you do it without creating a node for every person?</p>",
 "hints": [
  "<p>Both heads are the youngest of their line. So one of these two is the youngest of all.</p>",
  "<p>Keep the last node of the merged line in a variable <code>tail</code>. Then adding the next person takes one step.</p>",
  "<p>The first person is a special case, because there is no tail yet. A helper node in front of the merged line saves you from that: start with <code>tail</code> on the helper, and return <code>helper.next</code>.</p>",
  "<p>When one line is empty, you don't have to go through the rest of the other one. It is linked together already.</p>"
 ],
 "examples": [
  {
   "input": [
    "[4,9,30]",
    "[6,9,12,40]"
   ],
   "want": {
    "text": "[4,6,9,9,12,30,40]"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 428 150\" style=\"max-width:449px\" role=\"img\" aria-label=\"The lines 4, 9, 30 and 6, 9, 12, 40, and below them the merged line 4, 6, 9, 9, 12, 30, 40.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">4</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">9</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">30</text></g><g class=\"node hot\"><rect x=\"4\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"80\">6</text></g><path class=\"edge\" d=\"M40 75H65M57 70L65 75L57 80\"/><g class=\"node\"><rect x=\"68\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"80\">9</text></g><path class=\"edge\" d=\"M104 75H129M121 70L129 75L121 80\"/><g class=\"node hot\"><rect x=\"132\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"80\">12</text></g><path class=\"edge\" d=\"M168 75H193M185 70L193 75L185 80\"/><g class=\"node hot\"><rect x=\"196\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"80\">40</text></g><g class=\"node\"><rect x=\"4\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"134\">4</text></g><path class=\"edge\" d=\"M40 129H65M57 124L65 129L57 134\"/><g class=\"node hot\"><rect x=\"68\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"134\">6</text></g><path class=\"edge\" d=\"M104 129H129M121 124L129 129L121 134\"/><g class=\"node\"><rect x=\"132\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"134\">9</text></g><path class=\"edge\" d=\"M168 129H193M185 124L193 129L185 134\"/><g class=\"node\"><rect x=\"196\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"134\">9</text></g><path class=\"edge\" d=\"M232 129H257M249 124L257 129L249 134\"/><g class=\"node hot\"><rect x=\"260\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"134\">12</text></g><path class=\"edge\" d=\"M296 129H321M313 124L321 129L313 134\"/><g class=\"node\"><rect x=\"324\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"342\" y=\"134\">30</text></g><path class=\"edge\" d=\"M360 129H385M377 124L385 129L377 134\"/><g class=\"node hot\"><rect x=\"388\" y=\"112\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"406\" y=\"134\">40</text></g></svg>"
  },
  {
   "input": [
    "[]",
    "[5]"
   ],
   "want": {
    "text": "[5]"
   },
   "note": ""
  },
  {
   "input": [
    "[]",
    "[]"
   ],
   "want": {
    "text": "[]"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public Node merge(Node a, Node b) {\n        \n        return null;\n    }\n}",
 "n": 28,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[1,2]"
  },
  {
   "text": "[1,2]"
  },
  {
   "text": "[1,2]"
  },
  {
   "text": "[1,2,3,4,5]"
  },
  {
   "text": "[1,2,3,6,7]"
  },
  {
   "text": "[1,2,3,4,5,6]"
  },
  {
   "text": "[5,5,5,5,5]"
  },
  {
   "text": "[1,2,10,20,30]"
  },
  {
   "text": "[13,17,17,26,36,42]"
  },
  {
   "text": "[5,18,26,27,28,32,32,37,50]"
  },
  {
   "text": "[6,28,35,48]"
  },
  {
   "text": "[1,23,27,27,29,32,36,38,42,47]"
  },
  {
   "text": "[9,14,16,17,32,34,35,39,43,46]"
  },
  {
   "text": "[7,15,15,20,21,22,22,22,34,40,44,46]"
  },
  {
   "text": "[1,1,1,2,2,3,4,7,7,7,8,8,8,8,9,14,15,15,16,19,21,22,26,27,29,32,33,33,33,39,39,40,42,42,43,44,45,45,48,50]"
  },
  {
   "text": "[0,4,4,5,9,11,15,16,18,20,20,21,23,27,28,33,34,35,36,41,41,43,45,46,49,49,50]"
  },
  {
   "text": "[4,5,5,7,22,22,29,29,30,32,32,33,41,43,44,50]"
  },
  {
   "text": "[1,2,4,5,5,9,11,15,29,33,33,36,38,40,41,44,45,47,47,49]"
  },
  {
   "hash": "vgj7f8.29ug1j",
   "text": "[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, … (40,000 values)"
  },
  {
   "hash": "90vct.1tgf99o",
   "text": "[20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20, … (40,000 values)"
  }
 ]
},
({
  valid(a, b) {
    if (a.length > 20000 || b.length > 20000) return "Each line can have at most 20,000 people.";
    for (const x of [a, b]) { if (x.some((v) => v < 0 || v > 120)) return "Every age must be from 0 to 120."; if (x.some((v, i) => i > 0 && v < x[i - 1])) return "Each line must be sorted, youngest first."; }
    return null;
  },
  slow: (a, b) => [...a, ...b].sort((x, y) => x - y),
  tests(random) {
    const r = random(1003);
    return [
      ["Two empty lines", [], []], ["The first line is empty", [], [1, 2]], ["The second line is empty", [1, 2], []], ["One person each", [2], [1]], ["All of a come first", [1, 2, 3], [4, 5]], ["All of b come first", [6, 7], [1, 2, 3]], ["They take turns", [1, 3, 5], [2, 4, 6]], ["Equal ages", [5, 5], [5, 5, 5]], ["One person in the middle", [10], [1, 2, 20, 30]],
      ...Array.from({ length: 10 }, (_, i) => [`Random`, r.sorted(r.int(0, 4 + 3 * i), 0, 50), r.sorted(r.int(0, 4 + 3 * i), 0, 50)]),
      ["Random, 40,000 people", () => [random(43).sorted(20000, 0, 120), random(44).sorted(20000, 0, 120)]], ["40,000 people of the same age", () => [new Array(20000).fill(20), new Array(20000).fill(20)]],
    ];
  },
  growth: { note: "Here n is the number of people in both lines.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.sorted(n / 2, 0, 120), r.sorted(n / 2, 0, 120)] },
}),
{"ref":[250,500,999,1996,3980],"fast":"n"});

add({
 "id": "closest-finish",
 "title": "The Closest Finish",
 "level": "medium",
 "uses": "Array, merge sort or quick sort",
 "goal": "O(n log n)",
 "sections": [
  "6.2 Merge sort",
  "6.3 Why it is O(n log n)",
  "6.6 When quick sort is slow"
 ],
 "topics": [
  "Sorting",
  "Merge sort",
  "Quick sort"
 ],
 "method": "closestFinish",
 "returns": "int",
 "params": [
  {
   "name": "times",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "Sort it yourself here: Arrays.sort and the other sorted parts of the Java library are off limits.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet",
    "PriorityQueue"
   ]
  }
 ],
 "html": "<p>The array <code>times</code> holds the finish times of a race in seconds, in no special order.</p>\n<p>Return the <strong>smallest difference between the times of any two runners</strong>.</p>\n<p>Comparing all the pairs takes O(n²) time. Your method must run in <strong>O(n log n)</strong> time. Write the sort yourself.</p>",
 "constraints": "<ul><li><code>2 &lt;= times.length &lt;= 20,000</code></li><li><code>0 &lt;= times[i] &lt;= 1,000,000</code></li><li>The times can also come in already sorted.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>If the times were sorted, which runners could be the closest two? How many pairs would you have to look at?</p>",
  "<p>Which sorting algorithms run in O(n log n) time? You can write merge sort or quick sort from scratch, or reuse one you've written before.</p>",
  "<p>If you choose quick sort, remember when it is slow. The first element isn't a good pivot here.</p>"
 ],
 "examples": [
  {
   "input": [
    "[305,290,341,298,320]"
   ],
   "want": {
    "text": "7"
   },
   "note": "<p>The closest two are 298 and 305.</p>"
  },
  {
   "input": [
    "[100,250,100]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>Two runners finished at the same time.</p>"
  },
  {
   "input": [
    "[10,40]"
   ],
   "want": {
    "text": "30"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int closestFinish(int[] times) {\n        \n        return 0;\n    }\n}",
 "n": 29,
 "wants": [
  {
   "text": "4"
  },
  {
   "text": "4"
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
   "text": "10"
  },
  {
   "text": "1000000"
  },
  {
   "text": "1"
  },
  {
   "text": "48"
  },
  {
   "text": "27"
  },
  {
   "text": "5"
  },
  {
   "text": "6"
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
   "text": "1"
  },
  {
   "text": "1"
  },
  {
   "text": "45"
  },
  {
   "text": "38"
  },
  {
   "text": "47"
  },
  {
   "text": "0"
  }
 ]
},
({
  valid(t) {
    if (t.length < 2 || t.length > 20000) return "There must be from 2 to 20,000 runners.";
    return t.some((x) => x < 0 || x > 1000000) ? "Every time must be from 0 to 1,000,000." : null;
  },
  slow(t) { if (t.length > 1500) return undefined; let best = Infinity; for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) best = Math.min(best, Math.abs(t[i] - t[j])); return best; },
  tests(random) {
    const r = random(1004), far = (n, step) => Array.from({ length: n }, (_, i) => i * step);
    return [
      ["Two runners", [5, 9]], ["Two runners, the slower one first", [9, 5]], ["The same time", [4, 4]], ["The closest two are far apart in the array", [10, 50, 90, 200, 12]], ["The closest two are next to each other", [10, 50, 51, 90]], ["Every gap is the same", [30, 10, 40, 20]], ["The largest possible gap", [1000000, 0]], ["The closest two are the slowest", [1, 100, 500, 499]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${4 + 5 * i} runners`, r.ints(4 + 5 * i, 0, 3000)]),
      ["20,000 runners, 45 seconds apart, mixed up", () => { const a = far(20000, 45); return [random(45).shuffle(a)]; }], ["20,000 runners, in order", () => { const a = far(20000, 50); a[12345] += 12; return [a]; }], ["20,000 runners, slowest first", () => { const a = far(20000, 50); a[777] += 3; return [a.reverse()]; }], ["20,000 runners, all at the same time", () => [new Array(20000).fill(600)]],
    ];
  },
  growth: { note: "Here n is the number of runners.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [r.ints(n, 0, 1000000)] },
}),
{"ref":[5118,11262,24574,53246,114686],"fast":"nlog"});

add({
 "id": "shuffled-playlist",
 "title": "How Shuffled Is the Playlist?",
 "level": "hard",
 "uses": "Array, merge sort",
 "goal": "O(n log n)",
 "sections": [
  "6.1 Merging two sorted arrays",
  "6.2 Merge sort",
  "6.3 Why it is O(n log n)"
 ],
 "topics": [
  "Merge sort",
  "Counting pairs",
  "Inversions"
 ],
 "method": "countSwitched",
 "returns": "int",
 "params": [
  {
   "name": "songs",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "Sort it yourself here: Arrays.sort and the other sorted parts of the Java library are off limits.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet",
    "PriorityQueue"
   ]
  }
 ],
 "html": "<p>The songs of an album are numbered. The array <code>songs</code> shows the order in which a music app plays them.</p>\n<p>A pair of songs is <strong>switched</strong> if the song with the <strong>higher number is played before</strong> the song with the lower number. Return the <strong>number of switched pairs</strong>. It is 0 when nothing was shuffled at all.</p>\n<p>Looking at all the pairs takes O(n²) time. Your method must run in <strong>O(n log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= songs.length &lt;= 20,000</code></li><li><code>1 &lt;= songs[i] &lt;= 1,000,000</code>, and all the numbers are different.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Cut the array into two halves. A switched pair is either completely in the left half, completely in the right half, or it has one song in each. Recursion can count the first two kinds. What about the third?</p>",
  "<p>For the pairs across the middle, the order <strong>inside</strong> each half doesn't matter. So you may sort both halves before you count them. That's what merge sort does anyway.</p>",
  "<p>While you merge, you take a song from the right half before some songs of the left half. With which songs of the left half was it switched?</p>",
  "<p>It was switched with every song that is still waiting in the left half. How many are these? Add that number to the count, all at once.</p>"
 ],
 "examples": [
  {
   "input": [
    "[2,4,1,3]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>The switched pairs are 2 and 1, 4 and 1, and 4 and 3.</p>\n<svg class=\"fig drawn\" viewBox=\"0 0 300 118\" style=\"max-width:315px\" role=\"img\" aria-label=\"The songs 2, 4, 1, 3 in a row, with three arcs that connect 2 and 1, 4 and 1, and 4 and 3.\"><path class=\"edge hot\" d=\"M42 60C60 16 160 16 186 60M114 60C126 34 166 34 182 60M114 60C140 -4 240 -4 258 60\"/><g class=\"node\"><rect x=\"24\" y=\"62\" width=\"36\" height=\"36\" rx=\"6\"/><rect x=\"96\" y=\"62\" width=\"36\" height=\"36\" rx=\"6\"/><rect x=\"168\" y=\"62\" width=\"36\" height=\"36\" rx=\"6\"/><rect x=\"240\" y=\"62\" width=\"36\" height=\"36\" rx=\"6\"/><text x=\"42\" y=\"85\">2</text><text x=\"114\" y=\"85\">4</text><text x=\"186\" y=\"85\">1</text><text x=\"258\" y=\"85\">3</text></g></svg>"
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
    "[3,2,1]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>Every pair is switched.</p>"
  }
 ],
 "starter": "class Solution {\n    public int countSwitched(int[] songs) {\n        \n        return 0;\n    }\n}",
 "n": 30,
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
   "text": "10"
  },
  {
   "text": "4"
  },
  {
   "text": "4"
  },
  {
   "text": "9"
  },
  {
   "text": "3"
  },
  {
   "text": "8"
  },
  {
   "text": "17"
  },
  {
   "text": "34"
  },
  {
   "text": "53"
  },
  {
   "text": "95"
  },
  {
   "text": "149"
  },
  {
   "text": "226"
  },
  {
   "text": "226"
  },
  {
   "text": "393"
  },
  {
   "text": "244792"
  },
  {
   "text": "100319809"
  },
  {
   "text": "199990000"
  },
  {
   "text": "0"
  }
 ]
},
({
  valid(s) {
    if (s.length < 1 || s.length > 20000) return "There must be from 1 to 20,000 songs.";
    if (s.some((x) => x < 1 || x > 1000000)) return "Every number must be from 1 to 1,000,000.";
    return new Set(s).size < s.length ? "All the numbers must be different." : null;
  },
  slow(s) { if (s.length > 1500) return undefined; let c = 0; for (let i = 0; i < s.length; i++) for (let j = 0; j < i; j++) if (s[j] > s[i]) c++; return c; },
  tests(random) {
    const r = random(1005), up = (n) => Array.from({ length: n }, (_, i) => i + 1);
    return [
      ["One song", [1]], ["Two songs in order", [1, 2]], ["Two songs, switched", [2, 1]], ["In order", [1, 2, 3, 4, 5]], ["Backwards", [5, 4, 3, 2, 1]], ["The last song comes first", [5, 1, 2, 3, 4]], ["The first song comes last", [2, 3, 4, 5, 1]], ["The halves are switched", [4, 5, 6, 1, 2, 3]], ["Numbers with gaps", [70, 5, 900, 20]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 4 * i} songs`, r.shuffle(up(5 + 4 * i))]),
      ["Random, 1,000 songs", () => [random(46).shuffle(up(1000))]], ["Random, 20,000 songs", () => [random(47).shuffle(up(20000))]], ["20,000 songs, backwards", () => [up(20000).reverse()]], ["20,000 songs in order", () => [up(20000)]],
    ];
  },
  growth: { note: "Here n is the number of songs.", sizes: [256, 512, 1024, 2048, 4096], args: (n, r) => [r.shuffle(Array.from({ length: n }, (_, i) => i + 1))] },
}),
{"ref":[4864,10752,23552,51200,110592],"fast":"nlog"});

(root.PROBLEMS = root.PROBLEMS || {})[6] = list;
})(typeof self !== "undefined" ? self : globalThis);

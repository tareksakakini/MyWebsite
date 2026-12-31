/* Made by author/build.js from author/chapter-04/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "count-the-sevens",
 "title": "Count the Sevens",
 "level": "easy",
 "uses": "Recursion",
 "goal": "O(log n)",
 "sections": [
  "4.6 A method that calls itself",
  "4.10 Recursion or a loop?"
 ],
 "topics": [
  "Recursion",
  "Digits"
 ],
 "method": "countSevens",
 "returns": "int",
 "params": [
  {
   "name": "n",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about recursion, so for, while and do loops are off limits.",
   "words": [
    "for",
    "while",
    "do"
   ]
  }
 ],
 "html": "<p>Return <strong>how many digits of <code>n</code> are a 7</strong>. Do it with recursion, without any loop.</p>\n<p>Two expressions help you take a number apart: <code>n % 10</code> is its last digit, and <code>n / 10</code> is the number without its last digit.</p>",
 "constraints": "<ul><li><code>0 &lt;= n &lt;= 1,000,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Which number is so simple that you know the answer at once?</p>",
  "<p>Suppose you already know how many sevens <code>727</code> has. How do you get the answer for <code>7275</code>? And for <code>7277</code>?</p>"
 ],
 "examples": [
  {
   "input": [
    "7275"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>The digits are 7, 2, 7 and 5.</p>"
  },
  {
   "input": [
    "77"
   ],
   "want": {
    "text": "2"
   },
   "note": ""
  },
  {
   "input": [
    "120"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int countSevens(int n) {\n        \n        return 0;\n    }\n}",
 "n": 16,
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
   "text": "1"
  },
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
   "text": "2"
  },
  {
   "text": "2"
  },
  {
   "text": "0"
  },
  {
   "text": "9"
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
   "text": "1"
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
   "text": "1"
  }
 ]
},
({
  valid: (n) => n < 0 || n > 1e9 ? "n must be from 0 to 1,000,000,000." : null,
  slow: (n) => [...String(n)].filter((c) => c === "7").length,
  tests(random) {
    const r = random(801);
    return [...[0, 1, 7, 10, 70, 17, 77, 700, 707, 7000007, 123456, 777777777, 1000000000].map((n) => [`n = ${n.toLocaleString("en-US")}`, n]), ...Array.from({ length: 12 }, (_, i) => ["Random", r.int(10 ** (1 + (i % 8)), 10 ** (1 + (i % 8)) * 9)])];
  },
  growth: { note: "Here n is the number itself. It has about log n digits.", sizes: [9, 99, 999, 9999, 99999, 999999, 9999999], args: (n) => [n] },
}),
{"ref":[2,3,4,5,6,7,8],"fast":"log"});

add({
 "id": "bouncing-ball",
 "title": "The Bouncing Ball",
 "level": "easy",
 "uses": "Recursion",
 "goal": "O(log n)",
 "sections": [
  "4.6 A method that calls itself",
  "4.7 When it never ends"
 ],
 "topics": [
  "Recursion",
  "Base case"
 ],
 "method": "distance",
 "returns": "int",
 "params": [
  {
   "name": "height",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [
  {
   "why": "This problem is about recursion, so for, while and do loops are off limits.",
   "words": [
    "for",
    "while",
    "do"
   ]
  }
 ],
 "html": "<p>You drop a ball from <code>height</code> centimeters. Each time it hits the ground, it bounces back up to <strong>half the height it fell from, rounded down</strong>. When that is 0, it stays on the ground.</p>\n<p>Return the <strong>total distance</strong> the ball travels, down and up. Do it with recursion, without any loop.</p>",
 "constraints": "<ul><li><code>0 &lt;= height &lt;= 1,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>After the first bounce, the ball is in the air at half the height. From there, it does the same as a ball that is dropped from that height.</p>",
  "<p>So the total has three parts: the first fall, the way up, and everything that comes after that. Which part does the recursive call give you?</p>"
 ],
 "examples": [
  {
   "input": [
    "10"
   ],
   "want": {
    "text": "26"
   },
   "note": "<p>It falls 10, goes up 5 and falls 5, goes up 2 and falls 2, goes up 1 and falls 1. That is 10 + 5 + 5 + 2 + 2 + 1 + 1 = 26.</p>\n<svg class=\"fig\" viewBox=\"0 0 420 150\" role=\"img\" aria-label=\"The path of the ball: down from 10, up to 5, up to 2, up to 1, then it stays on the ground.\"><path class=\"ground\" d=\"M10 126H410V134H10Z\"/><path class=\"trail\" d=\"M40 16L110 126L150 71L190 126L215 104L240 126L255 115L270 126H380\"/><g class=\"lab\"><text x=\"66\" y=\"22\">10</text><text x=\"150\" y=\"62\">5</text><text x=\"215\" y=\"95\">2</text><text x=\"255\" y=\"106\">1</text></g></svg>"
  },
  {
   "input": [
    "1"
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>It falls 1. Half of 1, rounded down, is 0, so it stays there.</p>"
  },
  {
   "input": [
    "0"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int distance(int height) {\n        \n        return 0;\n    }\n}",
 "n": 17,
 "wants": [
  {
   "text": "0"
  },
  {
   "text": "1"
  },
  {
   "text": "4"
  },
  {
   "text": "5"
  },
  {
   "text": "10"
  },
  {
   "text": "15"
  },
  {
   "text": "22"
  },
  {
   "text": "26"
  },
  {
   "text": "294"
  },
  {
   "text": "3049"
  },
  {
   "text": "3070"
  },
  {
   "text": "2999986"
  },
  {
   "text": "108"
  },
  {
   "text": "1227"
  },
  {
   "text": "20464"
  },
  {
   "text": "225978"
  },
  {
   "text": "938509"
  },
  {
   "text": "27"
  },
  {
   "text": "2813"
  },
  {
   "text": "27114"
  },
  {
   "text": "249039"
  },
  {
   "text": "1728320"
  }
 ]
},
({
  valid: (h) => h < 0 || h > 1e6 ? "height must be from 0 to 1,000,000." : null,
  slow(h) { let d = h; for (h = Math.floor(h / 2); h > 0; h = Math.floor(h / 2)) d += 2 * h; return d; },
  tests(random) { const r = random(802); return [...[0, 1, 2, 3, 4, 7, 8, 10, 100, 1023, 1024, 1000000].map((h) => [`height = ${h.toLocaleString("en-US")}`, h]), ...Array.from({ length: 10 }, (_, i) => ["Random", r.int(10, 10 ** (2 + (i % 5)))])]; },
  growth: { note: "Here n is the height.", sizes: [16, 64, 256, 1024, 4096, 16384], args: (n) => [n] },
}),
{"ref":[6,8,10,12,14,16],"fast":"log"});

add({
 "id": "dance-partners",
 "title": "Dance Partners",
 "level": "medium",
 "uses": "Recursion on a linked list",
 "goal": "O(n)",
 "sections": [
  "4.6 A method that calls itself",
  "4.10 Recursion or a loop?"
 ],
 "topics": [
  "Recursion",
  "Linked list"
 ],
 "method": "swapPartners",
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
   "why": "This problem is about recursion, so for, while and do loops are off limits.",
   "words": [
    "for",
    "while",
    "do"
   ]
  },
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
 "html": "<p>Dancers stand in a line, stored as a linked list. The first two are partners, the next two are partners, and so on. If the number of dancers is odd, the last one has no partner.</p>\n<p>On the teacher's signal, <strong>the two partners in every pair trade places</strong>. Return the head of the new line.</p>\n<p>Do it with recursion, without any loop.</p>",
 "constraints": "<ul><li>The list has from <code>0</code> to <code>1,000</code> nodes.</li><li><code>0 &lt;= data &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>A list is a first pair, followed by a shorter list. Which part can you leave to a recursive call?</p>",
  "<p>Trust the call: it returns the head of the rest, with all partners swapped already. What do you have to link to it?</p>",
  "<p>There are two base cases: a list without nodes, and a list with only one node.</p>"
 ],
 "examples": [
  {
   "input": [
    "[1,2,3,4,5]"
   ],
   "want": {
    "text": "[2,1,4,3,5]"
   },
   "note": "<p>Dancers 1 and 2 trade places, and so do 3 and 4. Dancer 5 has no partner and stays at the end.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 300 96\" style=\"max-width:315px\" role=\"img\" aria-label=\"The line 1, 2, 3, 4, 5, and below it the new line 2, 1, 4, 3, 5.\"><g class=\"node hot\"><rect x=\"4\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"26\">1</text></g><path class=\"edge\" d=\"M40 21H65M57 16L65 21L57 26\"/><g class=\"node hot\"><rect x=\"68\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"26\">2</text></g><path class=\"edge\" d=\"M104 21H129M121 16L129 21L121 26\"/><g class=\"node\"><rect x=\"132\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"26\">3</text></g><path class=\"edge\" d=\"M168 21H193M185 16L193 21L185 26\"/><g class=\"node\"><rect x=\"196\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"26\">4</text></g><path class=\"edge\" d=\"M232 21H257M249 16L257 21L249 26\"/><g class=\"node\"><rect x=\"260\" y=\"4\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"26\">5</text></g><g class=\"node hot\"><rect x=\"4\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"22\" y=\"80\">2</text></g><path class=\"edge\" d=\"M40 75H65M57 70L65 75L57 80\"/><g class=\"node hot\"><rect x=\"68\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"86\" y=\"80\">1</text></g><path class=\"edge\" d=\"M104 75H129M121 70L129 75L121 80\"/><g class=\"node\"><rect x=\"132\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"150\" y=\"80\">4</text></g><path class=\"edge\" d=\"M168 75H193M185 70L193 75L185 80\"/><g class=\"node\"><rect x=\"196\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"214\" y=\"80\">3</text></g><path class=\"edge\" d=\"M232 75H257M249 70L257 75L249 80\"/><g class=\"node\"><rect x=\"260\" y=\"58\" width=\"36\" height=\"34\" rx=\"6\"/><text x=\"278\" y=\"80\">5</text></g></svg>"
  },
  {
   "input": [
    "[8,6]"
   ],
   "want": {
    "text": "[6,8]"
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
 "starter": "class Solution {\n    public Node swapPartners(Node head) {\n        \n        return null;\n    }\n}",
 "n": 18,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[1]"
  },
  {
   "text": "[2,1]"
  },
  {
   "text": "[2,1,3]"
  },
  {
   "text": "[2,1,4,3]"
  },
  {
   "text": "[2,1,4,3,5]"
  },
  {
   "text": "[2,1,4,3,6,5]"
  },
  {
   "text": "[2,1,4,3,6,5,7]"
  },
  {
   "text": "[3,3,4,4]"
  },
  {
   "text": "[260,290,73,671,2,4,909,103]"
  },
  {
   "text": "[876,748,601,916,60,673,648,633,122,82,698,582,895,36,85,163,14]"
  },
  {
   "text": "[816,281,792,604,257,108,852,246,668,302,713,986,552,45,768,77,869,719,758,765,467,163,336,165,605,417]"
  },
  {
   "text": "[856,24,502,141,556,80,739,184,720,675,954,373,66,169,315,138,506,465,401,649,264,678,199,720,517,944,359,374,206,530,873,676,291,479,462]"
  },
  {
   "text": "[388,171,827,449,623,509,642,634,667,725,430,752,427,2,732,102,307,952,713,53,863,873,40,638,316,356,736,484,852,102,806,673,822,685,556,387,541,770,506,737,401,740,555,208]"
  },
  {
   "text": "[615,540,890,912,868,460,663,176,273,492,853,735,206,375,955,996,211,689,717,74,899,727,776,847,627,486,891,868,773,978,877,261,306,599,807,276,831,968,752,737,130,721,692,42,677,73,807,156,717,807,171,408,685]"
  },
  {
   "text": "[969,99,615,435,948,340,184,450,908,43,475,242,490,35,633,154,1,278,689,800,499,319,662,375,484,658,764,4,675,476,463,501,899,164,266,18,424,70,907,391,591,119,114,473,253,576,39,380,739,68,961,874,298,385,390,911,342,160,377,773,678,343]"
  },
  {
   "text": "[693,429,109,66,606,356,950,371,736,179,802,575,6,335,423,358,238,529,7,526,892,800,438,239,53,327,702,36,57,149,213,617,586,940,20,658,58,206,263,904,649,125,789,922,472,37,300,359,215,337,232,488,465,113,140,966,688,508,840,87,272,735,161,30,378,886,329,888,238,26,725]"
  },
  {
   "hash": "1z69sf.wtkqth",
   "text": "[551,947,327,30,786,572,525,507,189,360,462,381,145,71,503, … (999 values)"
  },
  {
   "hash": "8lx00z.1xf7cg",
   "text": "[899,305,423,544,129,662,897,531,213,685,744,592,250,377,40, … (1,000 values)"
  }
 ]
},
({
  valid(a) {
    if (a.length > 1000) return "The list can have at most 1,000 nodes.";
    return a.some((x) => x < 0 || x > 1000) ? "Every value must be from 0 to 1,000." : null;
  },
  slow(a) { const b = [...a]; for (let i = 0; i + 1 < b.length; i += 2) [b[i], b[i + 1]] = [b[i + 1], b[i]]; return b; },
  tests(random) {
    const r = random(803), up = (n) => Array.from({ length: n }, (_, i) => i + 1);
    return [...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n ? `${n} dancer${n > 1 ? "s" : ""}` : "Nobody", up(n)]), ["Partners with equal numbers", [3, 3, 4, 4]], ...Array.from({ length: 8 }, (_, i) => [`Random, ${8 + 9 * i} dancers`, r.ints(8 + 9 * i, 0, 1000)]), ["Random, 999 dancers", () => [random(24).ints(999, 0, 1000)]], ["Random, 1,000 dancers", () => [random(25).ints(1000, 0, 1000)]]];
  },
  growth: { note: "Here n is the number of dancers.", sizes: [60, 125, 250, 500, 1000], args: (n, r) => [r.ints(n, 0, 1000)] },
}),
{"ref":[31,63,126,251,501],"fast":"n"});

add({
 "id": "stepping-stones",
 "title": "Stepping Stones",
 "level": "medium",
 "uses": "Recursion that remembers its answers",
 "goal": "O(n)",
 "sections": [
  "4.8 Calls that branch: Fibonacci"
 ],
 "topics": [
  "Recursion",
  "Remembering answers"
 ],
 "method": "countWays",
 "returns": "int",
 "params": [
  {
   "name": "stones",
   "type": "String"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>Stones lead across a river. In the text <code>stones</code>, an <code>o</code> is a safe stone and an <code>x</code> is a broken one.</p>\n<p>You start on the bank, right before the first stone. With each jump you move <strong>one or two stones forward</strong>. You can never land on a broken stone.</p>\n<p>Return the <strong>number of different ways to reach the last stone</strong>. If the last stone is broken, the answer is <code>0</code>.</p>",
 "constraints": "<ul><li><code>1 &lt;= stones.length() &lt;= 40</code></li><li><code>stones</code> contains only the letters <code>o</code> and <code>x</code>.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Look at the end of the way. From which stones can you jump onto the last stone?</p>",
  "<p>The number of ways to stone i is the number of ways to stone i − 1 plus the number of ways to stone i − 2. If stone i is broken, it is 0. How many ways are there to stand on the bank, where you start?</p>",
  "<p>Without a trick, the recursion computes the same stones again and again, just like Fibonacci. Keep the answers in an array, and look there before you compute anything.</p>"
 ],
 "examples": [
  {
   "input": [
    "\"ooo\""
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>The jumps can be 1 + 1 + 1, or 1 + 2, or 2 + 1.</p>"
  },
  {
   "input": [
    "\"oxoo\""
   ],
   "want": {
    "text": "1"
   },
   "note": "<p>Stone 2 is broken. So you have to land on stone 1, then jump over the broken one to stone 3, and then go on to stone 4.</p>"
  },
  {
   "input": [
    "\"oxxo\""
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>Two broken stones in a row are too far to jump.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int countWays(String stones) {\n        \n        return 0;\n    }\n}",
 "n": 19,
 "wants": [
  {
   "text": "1"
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
   "text": "8"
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
   "text": "3"
  },
  {
   "text": "2"
  },
  {
   "text": "0"
  },
  {
   "text": "8"
  },
  {
   "text": "0"
  },
  {
   "text": "13"
  },
  {
   "text": "34"
  },
  {
   "text": "0"
  },
  {
   "text": "178"
  },
  {
   "text": "0"
  },
  {
   "text": "165580141"
  },
  {
   "text": "102334155"
  },
  {
   "text": "44791056"
  },
  {
   "text": "0"
  },
  {
   "text": "0"
  }
 ]
},
({
  valid(s) {
    if (s.length < 1 || s.length > 40) return "There must be from 1 to 40 stones.";
    return /^[ox]+$/.test(s) ? null : "stones can only contain the letters o and x.";
  },
  slow(s) { if (s.length > 22) return undefined; const go = (i) => (i === s.length ? 1 : i > s.length ? 0 : [1, 2].reduce((t, k) => t + (i + k > s.length || s[i + k - 1] === "x" ? 0 : go(i + k)), 0)); return go(0); },
  tests(random) {
    const r = random(804), row = (n, q) => Array.from({ length: n }, () => (q.next() < 0.15 ? "x" : "o")).join("");
    return [
      ["One safe stone", "o"], ["One broken stone", "x"], ["Two stones", "oo"], ["The first one is broken", "xo"], ["The last one is broken", "ox"], ["Three stones", "ooo"], ["Five stones", "ooooo"], ["Every second stone is broken", "oxoxo"], ["Two broken in a row", "ooxxoo"], ["Everything is broken", "xxxx"], ["The first two are broken", "xxoo"],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${6 + i} stones`, row(6 + i, r)]),
      ["40 safe stones", "o".repeat(40)], ["39 safe stones", "o".repeat(39)], ["40 stones, one is broken", "o".repeat(35) + "x" + "oooo"], ["40 stones, the last one is broken", "o".repeat(39) + "x"], ["40 stones, two broken in a row", "ooxx" + "o".repeat(36)],
    ];
  },
  growth: { note: "Here n is the number of stones.", sizes: [6, 10, 14, 18, 22, 26], args: (n) => ["o".repeat(n)] },
}),
{"ref":[28,44,60,76,92,108],"fast":"n"});

add({
 "id": "exact-weight",
 "title": "Exact Weight",
 "level": "hard",
 "uses": "Recursion that branches",
 "goal": "O(2ⁿ)",
 "sections": [
  "4.6 A method that calls itself",
  "4.8 Calls that branch: Fibonacci"
 ],
 "topics": [
  "Recursion",
  "Take it or leave it"
 ],
 "method": "countPacks",
 "returns": "int",
 "params": [
  {
   "name": "weights",
   "type": "int[]"
  },
  {
   "name": "target",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>You have a few things to pack, and <code>weights[i]</code> is the weight of thing <code>i</code>. Your bag should weigh <strong>exactly <code>target</code></strong>.</p>\n<p>For each thing, you decide whether to take it or to leave it. Return the <strong>number of different choices that add up to <code>target</code></strong>.</p>\n<p>Two choices are different if at least one thing is taken in one and left in the other, even if both things weigh the same.</p>\n<p>There are at most 18 things, so trying all the choices is fast enough.</p>",
 "constraints": "<ul><li><code>1 &lt;= weights.length &lt;= 18</code></li><li><code>1 &lt;= weights[i] &lt;= 1,000</code></li><li><code>0 &lt;= target &lt;= 20,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Look at the first thing only. There are two cases: you take it or you leave it. In each case, what is left to solve? Is it the same kind of problem?</p>",
  "<p>Write a helper method <code>count(i, rest)</code>: the number of ways to reach the weight <code>rest</code> with the things from index <code>i</code> on. How does <code>rest</code> change when you take thing <code>i</code>?</p>",
  "<p>The base case comes when no things are left. When is that one way, and when is it none?</p>"
 ],
 "examples": [
  {
   "input": [
    "[2,3,5,7]",
    "10"
   ],
   "want": {
    "text": "2"
   },
   "note": "<p>You can take 3 and 7, or 2, 3 and 5.</p>"
  },
  {
   "input": [
    "[4,4,4]",
    "8"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>You leave one of the three things at home, and there are three ways to choose it.</p>"
  },
  {
   "input": [
    "[5,6]",
    "4"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int countPacks(int[] weights, int target) {\n        \n        return 0;\n    }\n}",
 "n": 20,
 "wants": [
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
   "text": "6"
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
   "text": "0"
  },
  {
   "text": "2"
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
   "text": "31"
  },
  {
   "text": "17"
  },
  {
   "text": "21"
  },
  {
   "text": "100"
  },
  {
   "text": "48620"
  },
  {
   "text": "2390"
  },
  {
   "text": "70"
  },
  {
   "text": "0"
  },
  {
   "text": "1"
  }
 ]
},
({
  valid(w, t) {
    if (w.length < 1 || w.length > 18) return "There must be from 1 to 18 things.";
    if (w.some((x) => x < 1 || x > 1000)) return "Every weight must be from 1 to 1,000.";
    return t < 0 || t > 20000 ? "target must be from 0 to 20,000." : null;
  },
  slow(w, t) { let ways = new Map([[0, 1]]); for (const x of w) { const next = new Map(ways); for (const [s, k] of ways) next.set(s + x, (next.get(s + x) || 0) + k); ways = next; } return ways.get(t) || 0; },
  tests(random) {
    const r = random(805);
    return [
      ["One thing, taken", [5], 5], ["One thing, too heavy", [5], 3], ["One thing, too light", [5], 9], ["An empty bag", [1, 2, 3], 0], ["Everything has to come along", [1, 2, 3], 6], ["More than everything together", [1, 2, 3], 7], ["Equal weights", [1, 1, 1, 1], 2], ["Several ways", [1, 2, 3, 4, 5], 5], ["The last thing is needed", [2, 4, 6, 9], 9],
      ...Array.from({ length: 10 }, (_, i) => { const w = r.ints(4 + i, 1, 12); return [`Random, ${w.length} things`, w, r.int(5, 5 * w.length)]; }),
      ["18 things of weight 1", new Array(18).fill(1), 9], ["18 things, small weights", random(26).ints(18, 1, 30), 140], ["18 things, large weights", random(27).ints(18, 100, 1000), 5000], ["18 things, out of reach", random(28).ints(18, 1, 1000), 20000], ["18 things, an empty bag", random(29).ints(18, 1, 1000), 0],
    ];
  },
  growth: { note: "Here n is the number of things. One more thing doubles the number of choices.", sizes: [4, 6, 8, 10, 12, 14], args: (n) => [new Array(n).fill(2), n] },
}),
{"ref":[32,128,512,2048,8192,32768],"fast":"2n"});

(root.PROBLEMS = root.PROBLEMS || {})[4] = list;
})(typeof self !== "undefined" ? self : globalThis);

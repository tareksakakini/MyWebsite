/* Made by author/build.js from author/chapter-05/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "first-faulty-part",
 "title": "The First Faulty Part",
 "level": "easy",
 "uses": "Sorted array, binary search",
 "goal": "O(log n)",
 "sections": [
  "5.1 A guessing game",
  "5.2 Binary search in an array",
  "5.3 How fast is it?"
 ],
 "topics": [
  "Binary search"
 ],
 "method": "firstFaulty",
 "returns": "int",
 "params": [
  {
   "name": "parts",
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
 "html": "<p>A machine makes parts all day. At some point it breaks, and <strong>from then on every part is faulty</strong>. The array <code>parts</code> has one entry for each part, in the order they were made: <code>0</code> for a good part and <code>1</code> for a faulty one.</p>\n<p>Return the <strong>index of the first faulty part</strong>. If all the parts are good, return <code>-1</code>.</p>\n<p>Testing every part takes too long. Your method must run in <strong>O(log n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= parts.length &lt;= 100,000</code></li><li>All the zeros come before all the ones.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Look at the part in the middle. If it is good, where can the first faulty one be? And if it is faulty?</p>",
  "<p>When the middle part is faulty, it could be the first one. Write it down as the best answer so far, and keep searching on the left.</p>"
 ],
 "examples": [
  {
   "input": [
    "[0,0,0,1,1]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 198 62\" style=\"max-width:208px\" role=\"img\" aria-label=\"The array 0, 0, 0, 1, 1. Index 3 is marked, where the first 1 is.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"23\" y=\"26\">0</text></g><g class=\"small\"><text x=\"23\" y=\"56\">0</text></g><g class=\"node\"><rect x=\"42\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"61\" y=\"26\">0</text></g><g class=\"small\"><text x=\"61\" y=\"56\">1</text></g><g class=\"node\"><rect x=\"80\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"99\" y=\"26\">0</text></g><g class=\"small\"><text x=\"99\" y=\"56\">2</text></g><g class=\"node hot\"><rect x=\"118\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"137\" y=\"26\">1</text></g><g class=\"small\"><text x=\"137\" y=\"56\">3</text></g><g class=\"node\"><rect x=\"156\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"175\" y=\"26\">1</text></g><g class=\"small\"><text x=\"175\" y=\"56\">4</text></g></svg>"
  },
  {
   "input": [
    "[1,1]"
   ],
   "want": {
    "text": "0"
   },
   "note": "<p>The machine was broken from the start.</p>"
  },
  {
   "input": [
    "[0,0,0]"
   ],
   "want": {
    "text": "-1"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int firstFaulty(int[] parts) {\n        \n        return 0;\n    }\n}",
 "n": 21,
 "limit": 1000,
 "wants": [
  {
   "text": "-1"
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
   "text": "6"
  },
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
   "text": "7"
  },
  {
   "text": "12"
  },
  {
   "text": "5"
  },
  {
   "text": "27"
  },
  {
   "text": "9"
  },
  {
   "text": "7"
  },
  {
   "text": "15"
  },
  {
   "text": "1"
  },
  {
   "text": "8"
  },
  {
   "text": "4"
  },
  {
   "text": "99999"
  },
  {
   "text": "0"
  },
  {
   "text": "-1"
  },
  {
   "text": "31415"
  },
  {
   "text": "77777"
  }
 ]
},
({
  // binary search needs about 17 passes, so a walk through the array is too slow
  limit: 1000,
  valid(a) {
    if (a.length < 1 || a.length > 100000) return "There must be from 1 to 100,000 parts.";
    if (a.some((x) => x !== 0 && x !== 1)) return "Every part must be 0 or 1.";
    return a.some((x, i) => i > 0 && x < a[i - 1]) ? "All the zeros must come before all the ones." : null;
  },
  slow: (a) => a.indexOf(1),
  tests(random) {
    const r = random(901), row = (good, bad) => [...new Array(good).fill(0), ...new Array(bad).fill(1)];
    return [
      ["One good part", [0]], ["One faulty part", [1]], ["All good", row(5, 0)], ["All faulty", row(0, 5)], ["Only the last one is faulty", row(6, 1)], ["Only the first one is good", row(1, 6)], ["Two parts", row(1, 1)], ["In the middle", row(4, 4)],
      ...Array.from({ length: 10 }, () => { const g = r.int(0, 30), b = r.int(1, 30); return [`Random, ${g + b} parts`, row(g, b)]; }),
      ...[[99999, 1], [0, 100000], [100000, 0], [31415, 68585], [77777, 22223]].map(([g, b]) => ["100,000 parts", () => [row(g, b)]]),
    ];
  },
  growth: { note: "Here n is the number of parts.", sizes: [100, 400, 1600, 6400, 25600, 102400], args: (n) => [[...new Array(n - 1).fill(0), 1]] },
}),
{"ref":[8,10,12,14,16,18],"fast":"log"});

add({
 "id": "words-by-length",
 "title": "Words by Length",
 "level": "easy",
 "uses": "Array, insertion sort",
 "goal": "O(n²)",
 "sections": [
  "5.4 What makes a good sorting algorithm?",
  "5.7 Insertion sort",
  "5.9 Side by side"
 ],
 "topics": [
  "Sorting",
  "Stable sort"
 ],
 "method": "sortByLength",
 "returns": "String[]",
 "params": [
  {
   "name": "words",
   "type": "String[]"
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
 "html": "<p>Sort an array of words <strong>from the shortest to the longest</strong>. Words of the same length must stay <strong>in the order they came in</strong>.</p>\n<p>Write the sort yourself. <strong>O(n²)</strong> is fast enough here.</p>",
 "constraints": "<ul><li><code>1 &lt;= words.length &lt;= 500</code></li><li>Each word has from <code>1</code> to <code>20</code> lowercase letters.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>You know several sorting algorithms. Which ones keep equal items in their order? A sort with this property is called stable.</p>",
  "<p>Take an insertion sort for numbers. Which comparison do you have to change? Should a word move past a word of the same length?</p>"
 ],
 "examples": [
  {
   "input": [
    "[\"pear\",\"fig\",\"banana\",\"kiwi\",\"date\"]"
   ],
   "want": {
    "text": "[\"fig\",\"pear\",\"kiwi\",\"date\",\"banana\"]"
   },
   "note": "<p>The three words with four letters keep their order: pear, kiwi, date.</p>"
  },
  {
   "input": [
    "[\"b\",\"a\"]"
   ],
   "want": {
    "text": "[\"b\",\"a\"]"
   },
   "note": "<p>Both words have one letter, so nothing moves. This isn't alphabetical order.</p>"
  }
 ],
 "starter": "class Solution {\n    public String[] sortByLength(String[] words) {\n        \n        return new String[0];\n    }\n}",
 "n": 22,
 "wants": [
  {
   "text": "[\"hello\"]"
  },
  {
   "text": "[\"a\",\"bb\"]"
  },
  {
   "text": "[\"dog\",\"cat\",\"bee\",\"ant\"]"
  },
  {
   "text": "[\"a\",\"bb\",\"ccc\"]"
  },
  {
   "text": "[\"a\",\"bb\",\"ccc\",\"dddd\"]"
  },
  {
   "text": "[\"b\",\"c\",\"aa\",\"aa\"]"
  },
  {
   "text": "[\"y\",\"w\",\"u\",\"zz\",\"xx\",\"vv\"]"
  },
  {
   "text": "[\"d\",\"xo\",\"sj\",\"khj\",\"kjnz\"]"
  },
  {
   "text": "[\"d\",\"z\",\"h\",\"v\",\"dv\",\"aw\",\"jq\",\"nx\",\"ze\"]"
  },
  {
   "text": "[\"a\",\"i\",\"v\",\"n\",\"zs\",\"ss\",\"oh\",\"mb\",\"kg\",\"cht\",\"vap\",\"yckf\",\"vkel\"]"
  },
  {
   "text": "[\"h\",\"y\",\"v\",\"op\",\"hc\",\"bt\",\"sn\",\"tv\",\"ln\",\"gy\",\"cuw\",\"uiq\",\"aivb\",\"imth\",\"yflh\",\"rmve\",\"urfc\"]"
  },
  {
   "text": "[\"w\",\"r\",\"z\",\"s\",\"k\",\"nx\",\"om\",\"ep\",\"euk\",\"yfo\",\"isk\",\"hln\",\"qdm\",\"efom\",\"aquq\",\"ergj\",\"adlr\",\"zqsf\",\"pafe\",\"gajb\",\"jutu\"]"
  },
  {
   "text": "[\"r\",\"b\",\"c\",\"ts\",\"rf\",\"wf\",\"mn\",\"du\",\"et\",\"bf\",\"jbx\",\"rpu\",\"dli\",\"vvk\",\"oni\",\"kuy\",\"ylo\",\"ify\",\"nqc\",\"kqej\",\"vxba\",\"bztd\",\"fuiz\",\"bnqt\",\"pnjn\"]"
  },
  {
   "text": "[\"p\",\"k\",\"n\",\"u\",\"i\",\"v\",\"t\",\"t\",\"w\",\"ss\",\"yc\",\"xi\",\"jm\",\"se\",\"si\",\"czs\",\"gop\",\"fwc\",\"vcf\",\"jie\",\"mnl\",\"wvz\",\"isrd\",\"pinh\",\"wygo\",\"fgkz\",\"ujkq\",\"nlcx\",\"kblg\"]"
  },
  {
   "text": "[\"l\",\"w\",\"y\",\"a\",\"g\",\"a\",\"u\",\"mx\",\"xg\",\"hc\",\"hu\",\"ul\",\"ed\",\"xm\",\"iy\",\"it\",\"sm\",\"sye\",\"ozd\",\"spl\",\"vzc\",\"jky\",\"wyb\",\"gjn\",\"yah\",\"xol\",\"exwe\",\"qnxf\",\"bxlg\",\"fpmt\",\"jxpd\",\"qgsg\",\"garq\"]"
  },
  {
   "text": "[\"b\",\"w\",\"b\",\"v\",\"y\",\"h\",\"i\",\"v\",\"x\",\"ul\",\"me\",\"zz\",\"fl\",\"dx\",\"nz\",\"xt\",\"li\",\"fx\",\"rf\",\"ru\",\"xj\",\"rt\",\"owm\",\"ifd\",\"ewz\",\"hch\",\"qtp\",\"okj\",\"ncq\",\"ylff\",\"xroo\",\"bodw\",\"wdhx\",\"ouxt\",\"pixv\",\"pywz\",\"hihk\"]"
  },
  {
   "hash": "gfgd8g.153kwzq",
   "text": "[\"y\",\"z\",\"x\",\"j\",\"f\",\"k\",\"o\",\"y\",\"p\",\"c\",\"k\",\"q\",\"k\",\"q\", … (500 values)"
  },
  {
   "hash": "1g4uyax.u3z85q",
   "text": "[\"aa\",\"ba\",\"ca\",\"da\",\"ea\",\"fa\",\"ga\",\"ha\",\"ia\",\"ja\",\"ka\", … (500 values)"
  }
 ]
},
({
  valid(w) {
    if (w.length < 1 || w.length > 500) return "There must be from 1 to 500 words.";
    return w.every((x) => /^[a-z]{1,20}$/.test(x)) ? null : "Each word must have from 1 to 20 lowercase letters.";
  },
  slow: (w) => [...w].sort((a, b) => a.length - b.length),
  tests(random) {
    const r = random(902), words = (n, top, q) => Array.from({ length: n }, () => q.text(q.int(1, top), "abcdefghijklmnopqrstuvwxyz"));
    return [
      ["One word", ["hello"]], ["Two words", ["bb", "a"]], ["Same length", ["dog", "cat", "bee", "ant"]], ["Already sorted", ["a", "bb", "ccc"]], ["Longest first", ["dddd", "ccc", "bb", "a"]], ["The same word twice", ["aa", "b", "aa", "c"]], ["Two groups", ["zz", "y", "xx", "w", "vv", "u"]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 4 * i} words`, words(5 + 4 * i, 4, r)]),
      ["Random, 500 words", () => [words(500, 20, random(30))]], ["500 words of the same length", () => [Array.from({ length: 500 }, (_, i) => String.fromCharCode(97 + (i % 26), 97 + ((i / 26) | 0)))]],
    ];
  },
  growth: { note: "Here n is the number of words.", sizes: [30, 60, 120, 240, 480], args: (n, r) => [Array.from({ length: n }, () => r.text(r.int(1, 20), "ab"))] },
}),
{"ref":[220,833,3502,13696,56000],"fast":"n2"});

add({
 "id": "same-price",
 "title": "Same Price",
 "level": "medium",
 "uses": "Sorted array, binary search",
 "goal": "O(log n)",
 "sections": [
  "5.2 Binary search in an array",
  "5.3 How fast is it?"
 ],
 "topics": [
  "Binary search",
  "Equal values"
 ],
 "method": "countPrice",
 "returns": "int",
 "params": [
  {
   "name": "prices",
   "type": "int[]"
  },
  {
   "name": "price",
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
 "html": "<p>A shop keeps the prices of all its products in an array, <strong>sorted from low to high</strong>. Many products have the same price.</p>\n<p>Return <strong>how many products cost exactly <code>price</code></strong>.</p>\n<p>Your method must run in <strong>O(log n)</strong> time, even if all the products have the same price.</p>",
 "constraints": "<ul><li><code>1 &lt;= prices.length &lt;= 100,000</code></li><li><code>1 &lt;= prices[i], price &lt;= 10,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>In a sorted array, equal prices are next to each other. If you know where the first and the last one are, you don't have to count.</p>",
  "<p>Finding any 5 and then walking left and right takes O(n) steps when there are many fives. Use binary search for both ends.</p>",
  "<p>Write a helper method that finds the first index with a value of <strong>at least</strong> <code>x</code>. Call it with <code>price</code>. Which second call tells you where the group ends?</p>"
 ],
 "examples": [
  {
   "input": [
    "[3,5,5,5,8,9]",
    "5"
   ],
   "want": {
    "text": "3"
   },
   "note": "<svg class=\"fig drawn \" viewBox=\"0 0 236 62\" style=\"max-width:248px\" role=\"img\" aria-label=\"The array 3, 5, 5, 5, 8, 9. The three fives at indexes 1 to 3 are marked.\"><g class=\"node\"><rect x=\"4\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"23\" y=\"26\">3</text></g><g class=\"small\"><text x=\"23\" y=\"56\">0</text></g><g class=\"node hot\"><rect x=\"42\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"61\" y=\"26\">5</text></g><g class=\"small\"><text x=\"61\" y=\"56\">1</text></g><g class=\"node hot\"><rect x=\"80\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"99\" y=\"26\">5</text></g><g class=\"small\"><text x=\"99\" y=\"56\">2</text></g><g class=\"node hot\"><rect x=\"118\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"137\" y=\"26\">5</text></g><g class=\"small\"><text x=\"137\" y=\"56\">3</text></g><g class=\"node\"><rect x=\"156\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"175\" y=\"26\">8</text></g><g class=\"small\"><text x=\"175\" y=\"56\">4</text></g><g class=\"node\"><rect x=\"194\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"213\" y=\"26\">9</text></g><g class=\"small\"><text x=\"213\" y=\"56\">5</text></g></svg>"
  },
  {
   "input": [
    "[3,5,5,5,8,9]",
    "7"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  },
  {
   "input": [
    "[4,4,4,4]",
    "4"
   ],
   "want": {
    "text": "4"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int countPrice(int[] prices, int price) {\n        \n        return 0;\n    }\n}",
 "n": 23,
 "limit": 1000,
 "wants": [
  {
   "text": "1"
  },
  {
   "text": "0"
  },
  {
   "text": "5"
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
   "text": "0"
  },
  {
   "text": "3"
  },
  {
   "text": "1"
  },
  {
   "text": "3"
  },
  {
   "text": "6"
  },
  {
   "text": "6"
  },
  {
   "text": "7"
  },
  {
   "text": "4"
  },
  {
   "text": "7"
  },
  {
   "text": "1978"
  },
  {
   "text": "100000"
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
  // two binary searches need about 34 passes, so a walk through the array is too slow
  limit: 1000,
  valid(a, x) {
    if (a.length < 1 || a.length > 100000) return "There must be from 1 to 100,000 prices.";
    if (a.some((v) => v < 1 || v > 10000) || x < 1 || x > 10000) return "Every price must be from 1 to 10,000.";
    return a.some((v, i) => i > 0 && v < a[i - 1]) ? "The prices must be sorted from low to high." : null;
  },
  slow: (a, x) => a.filter((v) => v === x).length,
  tests(random) {
    const r = random(903);
    return [
      ["One price, found", [5], 5], ["One price, not found", [5], 4], ["All the same", [4, 4, 4, 4, 4], 4], ["All the same, not found", [4, 4, 4], 5], ["At the front", [1, 1, 2, 3], 1], ["At the end", [1, 2, 3, 3, 3], 3], ["Lower than every price", [5, 6, 7], 1], ["Higher than every price", [5, 6, 7], 9], ["In a gap", [1, 1, 5, 5], 3], ["Exactly one", [1, 2, 3, 4, 5], 4],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${6 + 5 * i} prices`, r.sorted(6 + 5 * i, 1, 8), r.int(1, 8)]),
      ["100,000 random prices", () => [random(31).sorted(100000, 1, 50), 25]], ["100,000 equal prices", () => [new Array(100000).fill(77), 77]], ["100,000 equal prices, not found", () => [new Array(100000).fill(77), 78]], ["99,999 cheap ones and an expensive one", () => [[...new Array(99999).fill(1), 10000], 10000]],
    ];
  },
  growth: { note: "Here n is the number of prices, and half of them are the one you look for.", sizes: [100, 400, 1600, 6400, 25600, 102400], args: (n) => [Array.from({ length: n }, (_, i) => (i < n / 4 ? 1 : i < (3 * n) / 4 ? 5 : 9)), 5] },
}),
{"ref":[15,19,23,27,31,35],"fast":"log"});

add({
 "id": "boarding-order",
 "title": "Boarding Order",
 "level": "medium",
 "uses": "Array, a sort with your own comparison",
 "goal": "O(n²)",
 "sections": [
  "5.6 Selection sort",
  "5.7 Insertion sort"
 ],
 "topics": [
  "Sorting",
  "Two keys"
 ],
 "method": "boardingOrder",
 "returns": "int[][]",
 "params": [
  {
   "name": "passengers",
   "type": "int[][]"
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
 "html": "<p>Passengers are waiting to board a plane. <code>passengers[i]</code> is <code>[row, seat]</code>. They should board <strong>from the back of the plane to the front</strong>: the highest row goes first. Within the same row, the <strong>lowest seat number goes first</strong>.</p>\n<p>Return the passengers in the order in which they board.</p>\n<p>Write the sort yourself. <strong>O(n²)</strong> is fast enough here.</p>",
 "constraints": "<ul><li><code>1 &lt;= passengers.length &lt;= 500</code></li><li><code>1 &lt;= row &lt;= 60</code> and <code>1 &lt;= seat &lt;= 10</code></li><li>No two passengers have the same row and seat.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Any sorting algorithm works, as long as you can answer one question: does passenger <code>a</code> board before passenger <code>b</code>? Write a helper method for it.</p>",
  "<p>In that method, compare the rows first. When do the seats matter?</p>",
  "<p><code>passengers[i]</code> is an array, and you can move it like any other value: <code>int[] p = passengers[i];</code></p>"
 ],
 "examples": [
  {
   "input": [
    "[[4,2],[9,3],[4,1],[9,1]]"
   ],
   "want": {
    "text": "[[9,1],[9,3],[4,1],[4,2]]"
   },
   "note": "<p>Row 9 boards before row 4. In row 9, seat 1 goes before seat 3.</p>"
  },
  {
   "input": [
    "[[1,6],[1,5],[1,4]]"
   ],
   "want": {
    "text": "[[1,4],[1,5],[1,6]]"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int[][] boardingOrder(int[][] passengers) {\n        \n        return new int[0][];\n    }\n}",
 "n": 24,
 "wants": [
  {
   "text": "[[5,1]]"
  },
  {
   "text": "[[2,1],[1,1]]"
  },
  {
   "text": "[[3,2],[3,4],[3,9]]"
  },
  {
   "text": "[[9,1],[8,1],[8,2]]"
  },
  {
   "text": "[[2,8],[2,9],[1,8],[1,9]]"
  },
  {
   "text": "[[3,4],[3,5],[2,1],[1,1]]"
  },
  {
   "text": "[[10,7],[7,9],[7,10]]"
  },
  {
   "text": "[[6,2],[5,10],[2,8],[1,1]]"
  },
  {
   "text": "[[6,1],[6,4],[6,9],[5,2],[3,2],[3,8],[3,10],[1,3]]"
  },
  {
   "text": "[[6,6],[6,8],[6,9],[5,2],[5,9],[4,1],[4,3],[3,8],[2,8],[1,1],[1,5],[1,10]]"
  },
  {
   "text": "[[6,8],[5,3],[5,10],[4,1],[4,4],[4,5],[4,7],[3,2],[3,4],[3,7],[3,10],[2,4],[2,5],[2,9],[1,3],[1,9]]"
  },
  {
   "text": "[[6,2],[6,4],[6,7],[6,8],[5,2],[5,5],[5,7],[4,2],[4,5],[4,7],[4,8],[4,10],[3,5],[3,6],[2,3],[2,4],[2,5],[2,6],[1,4],[1,9]]"
  },
  {
   "text": "[[6,1],[6,3],[6,7],[6,9],[6,10],[5,5],[5,6],[5,9],[4,1],[4,6],[4,7],[4,8],[4,9],[3,4],[3,5],[3,6],[3,8],[3,9],[2,1],[2,4],[2,5],[1,1],[1,2],[1,7]]"
  },
  {
   "text": "[[6,1],[6,3],[6,4],[6,5],[6,8],[6,9],[5,1],[5,3],[5,6],[5,7],[5,9],[5,10],[4,3],[4,4],[4,6],[4,10],[3,3],[3,6],[3,9],[3,10],[2,1],[2,6],[2,7],[2,9],[2,10],[1,5],[1,6],[1,10]]"
  },
  {
   "text": "[[6,1],[6,3],[6,4],[6,5],[6,6],[6,7],[6,9],[5,1],[5,3],[5,4],[5,6],[5,7],[5,8],[4,5],[4,6],[4,7],[4,8],[3,2],[3,3],[3,4],[3,6],[3,8],[2,4],[2,6],[2,7],[2,8],[2,9],[2,10],[1,3],[1,4],[1,6],[1,9]]"
  },
  {
   "text": "[[6,2],[6,3],[6,4],[6,7],[6,8],[6,10],[5,1],[5,2],[5,3],[5,5],[5,6],[5,7],[5,8],[5,9],[4,2],[4,5],[4,6],[4,7],[4,8],[3,5],[3,6],[3,7],[3,8],[3,10],[2,1],[2,3],[2,4],[2,5],[2,7],[1,1],[1,3],[1,4],[1,5],[1,6],[1,8],[1,9]]"
  },
  {
   "hash": "j4zqpd.aty67s",
   "text": "[[60,2],[60,4],[60,5],[60,6],[60,7],[60,8],[60,10],[59,2], … (500 values)"
  }
 ]
},
({
  valid(p) {
    if (p.length < 1 || p.length > 500) return "There must be from 1 to 500 passengers.";
    if (p.some((x) => x.length !== 2 || x[0] < 1 || x[0] > 60 || x[1] < 1 || x[1] > 10)) return "Each passenger needs a row from 1 to 60 and a seat from 1 to 10.";
    return new Set(p.map(String)).size < p.length ? "Two passengers can't have the same seat." : null;
  },
  slow: (p) => [...p].sort((a, b) => b[0] - a[0] || a[1] - b[1]),
  tests(random) {
    const r = random(904), all = Array.from({ length: 600 }, (_, i) => [1 + ((i / 10) | 0), 1 + (i % 10)]), some = (n, rows, q) => q.shuffle(all.filter((x) => x[0] <= rows)).slice(0, n);
    return [
      ["One passenger", [[5, 1]]], ["Two rows", [[1, 1], [2, 1]]], ["One row", [[3, 4], [3, 2], [3, 9]]], ["Already in order", [[9, 1], [8, 1], [8, 2]]], ["Exactly the wrong way", [[1, 9], [1, 8], [2, 9], [2, 8]]], ["Row and seat pull in different directions", [[2, 1], [3, 5], [3, 4], [1, 1]]], ["Seat 10 after seat 9", [[7, 10], [7, 9], [10, 7]]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${4 + 4 * i} passengers`, some(4 + 4 * i, 6, r)]),
      ["Random, 500 passengers", () => [some(500, 60, random(32))]],
    ];
  },
  growth: { note: "Here n is the number of passengers.", sizes: [30, 60, 120, 240, 480], args: (n, r) => [r.shuffle(Array.from({ length: 600 }, (_, i) => [1 + ((i / 10) | 0), 1 + (i % 10)])).slice(0, n)] },
}),
{"ref":[496,1910,7270,28065,117093],"fast":"n2"});

add({
 "id": "reading-plan",
 "title": "The Reading Plan",
 "level": "hard",
 "uses": "Binary search on the answer",
 "goal": "O(n log s)",
 "sections": [
  "5.1 A guessing game",
  "5.3 How fast is it?"
 ],
 "topics": [
  "Binary search",
  "Searching for an answer"
 ],
 "method": "pagesPerDay",
 "returns": "int",
 "params": [
  {
   "name": "pages",
   "type": "int[]"
  },
  {
   "name": "days",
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
 "html": "<p>You want to finish a book in at most <code>days</code> days. <code>pages[i]</code> is the number of pages in chapter <code>i</code>. You read the chapters <strong>in order</strong>, and you always read a chapter <strong>completely on one day</strong>. On one day you can read several chapters.</p>\n<p>You want a daily limit: on no day do you read more pages than that. Return the <strong>smallest limit</strong> with which you finish in time.</p>\n<p>Trying the limits one after the other takes too long. If the book has n chapters and s pages in total, your method must run in <strong>O(n log s)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= pages.length &lt;= 10,000</code></li><li><code>1 &lt;= pages[i] &lt;= 1,000</code></li><li><code>1 &lt;= days &lt;= pages.length</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Start with an easier question: if the limit is 50, how many days do you need? Go through the chapters once, and start a new day whenever the next chapter doesn't fit any more.</p>",
  "<p>If 50 pages per day are enough, then 51 are enough as well. If 50 are too few, so are 49. That is the guessing game with \"too low\" and \"high enough\".</p>",
  "<p>What is the smallest limit that could make sense? It has to be at least as large as the longest chapter. And which limit is always enough?</p>",
  "<p>Now do a binary search between those two numbers. When a limit is enough, it could be the answer, but a smaller one might be enough, too.</p>"
 ],
 "examples": [
  {
   "input": [
    "[10,20,30,40]",
    "2"
   ],
   "want": {
    "text": "60"
   },
   "note": "<p>On the first day you read 10 + 20 + 30 = 60 pages, and on the second day 40. With a limit of 59, you would need three days.</p>"
  },
  {
   "input": [
    "[10,20,30,40]",
    "4"
   ],
   "want": {
    "text": "40"
   },
   "note": "<p>You have a day for each chapter, but the longest one still has to fit into a single day.</p>"
  },
  {
   "input": [
    "[10,20,30,40]",
    "1"
   ],
   "want": {
    "text": "100"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int pagesPerDay(int[] pages, int days) {\n        \n        return 0;\n    }\n}",
 "n": 25,
 "wants": [
  {
   "text": "7"
  },
  {
   "text": "6"
  },
  {
   "text": "3"
  },
  {
   "text": "10"
  },
  {
   "text": "15"
  },
  {
   "text": "100"
  },
  {
   "text": "50"
  },
  {
   "text": "50"
  },
  {
   "text": "10"
  },
  {
   "text": "118"
  },
  {
   "text": "39"
  },
  {
   "text": "141"
  },
  {
   "text": "40"
  },
  {
   "text": "40"
  },
  {
   "text": "40"
  },
  {
   "text": "55"
  },
  {
   "text": "59"
  },
  {
   "text": "40"
  },
  {
   "text": "59"
  },
  {
   "text": "165458"
  },
  {
   "text": "4992849"
  },
  {
   "text": "1000"
  },
  {
   "text": "28000"
  }
 ]
},
({
  valid(p, d) {
    if (p.length < 1 || p.length > 10000) return "The book must have from 1 to 10,000 chapters.";
    if (p.some((x) => x < 1 || x > 1000)) return "Every chapter must have from 1 to 1,000 pages.";
    return d < 1 || d > p.length ? "days must be from 1 to the number of chapters." : null;
  },
  slow(p, d) {
    if (p.length > 100) return undefined;
    for (let limit = Math.max(...p); ; limit++) { let used = 1, today = 0; for (const x of p) { if (today + x > limit) { used++; today = 0; } today += x; } if (used <= d) return limit; }
  },
  tests(random) {
    const r = random(905);
    return [
      ["One chapter", [7], 1], ["One day for everything", [1, 2, 3], 1], ["A day for each chapter", [1, 2, 3], 3], ["Equal chapters", [5, 5, 5, 5], 2], ["Equal chapters that don't divide evenly", [5, 5, 5, 5, 5], 2], ["The longest chapter decides", [1, 1, 100, 1, 1], 3], ["The longest chapter comes last", [1, 2, 3, 50], 2], ["The longest chapter comes first", [50, 3, 2, 1], 2], ["The order matters", [9, 1, 9, 1, 9, 1], 3],
      ...Array.from({ length: 10 }, (_, i) => { const n = 5 + 4 * i; return [`Random, ${n} chapters`, r.ints(n, 1, 40), r.int(1, n)]; }),
      ["10,000 chapters in 30 days", () => [random(33).ints(10000, 1, 1000), 30]], ["10,000 chapters in 1 day", () => [random(34).ints(10000, 1, 1000), 1]], ["10,000 chapters in 9,000 days", () => [random(35).ints(10000, 1, 1000), 9000]], ["10,000 long chapters in 365 days", () => [new Array(10000).fill(1000), 365]],
    ];
  },
  growth: { note: "Here n is the number of chapters. The book always has the same number of pages, so log s doesn't change.", sizes: [256, 512, 1024, 2048, 4096], args: (n) => [new Array(n).fill(1048576 / n), 4] },
}),
{"ref":[5417,10793,21545,43049,86057],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[5] = list;
})(typeof self !== "undefined" ? self : globalThis);

/* Made by author/build.js from author/chapter-07/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "letter-sort",
 "title": "Letter Sort",
 "level": "easy",
 "uses": "Array of counters",
 "goal": "O(n)",
 "sections": [
  "7.2 One bucket for every key",
  "7.4 Just count"
 ],
 "topics": [
  "Counting sort",
  "String"
 ],
 "method": "sortLetters",
 "returns": "String",
 "params": [
  {
   "name": "word",
   "type": "String"
  }
 ],
 "given": [],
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
 "html": "<p>Sort the letters of <code>word</code> <strong>alphabetically</strong>, and return the result as a text.</p>\n<p>There are only 26 different letters. Use that: your method must run in <strong>O(n)</strong> time, without comparing letters with each other.</p>",
 "constraints": "<ul><li><code>1 &lt;= word.length() &lt;= 50,000</code></li><li><code>word</code> contains only lowercase letters.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>If you know how often each letter occurs, you can write down the result without looking at the word again.</p>",
  "<p>In Java, <code>c - 'a'</code> turns the letter <code>c</code> into a number from 0 to 25. In the other direction, <code>(char) ('a' + i)</code> turns the number <code>i</code> into a letter.</p>",
  "<p>Use a <code>StringBuilder</code> for the result, and call <code>append</code> for each letter.</p>"
 ],
 "examples": [
  {
   "input": [
    "\"banana\""
   ],
   "want": {
    "text": "\"aaabnn\""
   },
   "note": "<p>The word has three <code>a</code>s, one <code>b</code> and two <code>n</code>s.</p>"
  },
  {
   "input": [
    "\"zoo\""
   ],
   "want": {
    "text": "\"ooz\""
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public String sortLetters(String word) {\n        \n        return \"\";\n    }\n}",
 "n": 31,
 "wants": [
  {
   "text": "\"q\""
  },
  {
   "text": "\"abc\""
  },
  {
   "text": "\"xyz\""
  },
  {
   "text": "\"eeee\""
  },
  {
   "text": "\"aazz\""
  },
  {
   "text": "\"abcdefghijklmnopqrstuvwxyz\""
  },
  {
   "text": "\"iiiimppssss\""
  },
  {
   "text": "\"bdev\""
  },
  {
   "text": "\"efgikllpqr\""
  },
  {
   "text": "\"cegjmmmooprsttyz\""
  },
  {
   "text": "\"cegjjknpqrstttvvvwwwxx\""
  },
  {
   "text": "\"acddegghjkklloopqrttuuvvwwxx\""
  },
  {
   "text": "\"aaaaaabddeeghiijjkloopprrtttuvxxzz\""
  },
  {
   "text": "\"aabbccccddeghijjkklmmnnnpqrsttuvvvvvwwxx\""
  },
  {
   "text": "\"aaabcccddddefhhiiijkklllmnnooppqqrrsvwwwwxxyzz\""
  },
  {
   "hash": "y8xpo7.2z54lv",
   "text": "\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, …"
  },
  {
   "hash": "1gas9y5.idh3uk",
   "text": "\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, …"
  }
 ]
},
({
  valid(w) {
    if (w.length < 1 || w.length > 50000) return "The word must have from 1 to 50,000 letters.";
    return /^[a-z]+$/.test(w) ? null : "The word can only contain lowercase letters.";
  },
  slow: (w) => [...w].sort().join(""),
  tests(random) {
    const r = random(1101), abc = "abcdefghijklmnopqrstuvwxyz";
    return [
      ["One letter", "q"], ["Sorted already", "abc"], ["Backwards", "zyx"], ["All the same", "eeee"], ["First and last letter", "zaza"], ["The whole alphabet", [...abc].reverse().join("")], ["A long word", "mississippi"],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${4 + 6 * i} letters`, r.text(4 + 6 * i, abc)]),
      ["Random, 50,000 letters", () => [random(48).text(50000, abc)]], ["50,000 letters, backwards", () => ["z".repeat(25000) + "a".repeat(25000)]],
    ];
  },
  growth: { note: "Here n is the number of letters.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.text(n, "abcdefghijklmnopqrstuvwxyz")] },
}),
{"ref":[553,1053,2053,4053,8053],"fast":"n"});

add({
 "id": "bar-chart",
 "title": "Bars for a Chart",
 "level": "easy",
 "uses": "Array of buckets",
 "goal": "O(n)",
 "sections": [
  "7.3 When there are too many keys"
 ],
 "topics": [
  "Buckets",
  "Histogram"
 ],
 "method": "countBars",
 "returns": "int[]",
 "params": [
  {
   "name": "values",
   "type": "int[]"
  },
  {
   "name": "width",
   "type": "int"
  },
  {
   "name": "bars",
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
 "html": "<p>You want to draw a bar chart of some measurements. Each bar stands for a <strong>range of values</strong> that is <code>width</code> wide: bar 0 is for the values from <code>0</code> to <code>width - 1</code>, bar 1 for the values from <code>width</code> to <code>2 * width - 1</code>, and so on.</p>\n<p>There are <code>bars</code> bars. The <strong>last bar also counts every value that is too large</strong> for the others.</p>\n<p>Return an array with the number of values in each bar.</p>",
 "constraints": "<ul><li><code>1 &lt;= values.length &lt;= 50,000</code></li><li><code>0 &lt;= values[i] &lt;= 1,000,000</code></li><li><code>1 &lt;= width &lt;= 1,000</code></li><li><code>1 &lt;= bars &lt;= 100</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>You can compute the bar of a value with a single division. Try it with width 10 and the values 0, 9, 10 and 25.</p>",
  "<p>For large values, the division gives a bar that doesn't exist. Which bar should it be?</p>"
 ],
 "examples": [
  {
   "input": [
    "[3,12,17,25,9,48]",
    "10",
    "3"
   ],
   "want": {
    "text": "[2,2,2]"
   },
   "note": "<p>Bar 0 counts 3 and 9, and bar 1 counts 12 and 17. Bar 2 counts 25, and also 48, which is too large for the others.</p>"
  },
  {
   "input": [
    "[5,5,5]",
    "5",
    "4"
   ],
   "want": {
    "text": "[0,3,0,0]"
   },
   "note": "<p>The value 5 is the first one that belongs to bar 1.</p>"
  }
 ],
 "starter": "class Solution {\n    public int[] countBars(int[] values, int width, int bars) {\n        \n        return new int[0];\n    }\n}",
 "n": 32,
 "wants": [
  {
   "text": "[1,0]"
  },
  {
   "text": "[3]"
  },
  {
   "text": "[0,1,1,1]"
  },
  {
   "text": "[1,1,1,0]"
  },
  {
   "text": "[3,0,0]"
  },
  {
   "text": "[0,0,2]"
  },
  {
   "text": "[1,2,1,1]"
  },
  {
   "text": "[1,0,0,0,0,0,0,0,0,1]"
  },
  {
   "text": "[0,1,2,2]"
  },
  {
   "text": "[1,3,1,0,1,0,4]"
  },
  {
   "text": "[2,2,1,1,2,0,7]"
  },
  {
   "text": "[1,1,2,1,15]"
  },
  {
   "text": "[4,9,5,5,2]"
  },
  {
   "text": "[2,28]"
  },
  {
   "text": "[3,5,27]"
  },
  {
   "text": "[4,0,3,33]"
  },
  {
   "text": "[7,4,4,30]"
  },
  {
   "text": "[38,35,53,46,45,52,49,56,61,35,54,49,58,43,48,49,55,58,50,43,56,60,42,42,55,46,59,60,55,60,43,56,56,53,44,58,45,51,63,54,60,62,42,45,48,51,41,57,44,45,43,53,50,56,55,46,58,46,45,44,52,49,42,68,50,63,46,46,44,48,47,50,62,43,45,54,46,49,38,48,49,46,50,42,42,46,53,54,53,54,53,55,48,53,36,50,45,50,45,45060]"
  },
  {
   "hash": "bpd268.1clayj7",
   "text": "[553,510,505,471,498,519,525,517,494,470,514,513,468,520, … (100 values)"
  }
 ]
},
({
  valid(v, w, b) {
    if (v.length < 1 || v.length > 50000) return "There must be from 1 to 50,000 values.";
    if (v.some((x) => x < 0 || x > 1000000)) return "Every value must be from 0 to 1,000,000.";
    if (w < 1 || w > 1000) return "width must be from 1 to 1,000.";
    return b < 1 || b > 100 ? "bars must be from 1 to 100." : null;
  },
  slow: (v, w, b) => Array.from({ length: b }, (_, i) => v.filter((x) => x >= i * w && (i === b - 1 || x < (i + 1) * w)).length),
  tests(random) {
    const r = random(1102);
    return [
      ["One value", [7], 10, 2], ["One bar for everything", [1, 50, 999], 10, 1], ["Exactly on the edge", [10, 20, 30], 10, 4], ["Right before the edge", [9, 19, 29], 10, 4], ["Only zeros", [0, 0, 0], 5, 3], ["Everything is too large", [500, 600], 10, 3], ["Width 1", [0, 1, 1, 2, 5], 1, 4], ["Empty bars in between", [1, 95], 10, 10],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 5 * i} values`, r.ints(5 + 5 * i, 0, 100), r.int(3, 25), r.int(2, 8)]),
      ["Random, 50,000 values", () => [random(49).ints(50000, 0, 1000000), 1000, 100]], ["50,000 small values", () => [random(50).ints(50000, 0, 300), 3, 100]],
    ];
  },
  growth: { note: "Here n is the number of values.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.ints(n, 0, 200), 20, 10] },
}),
{"ref":[261,511,1011,2011,4011],"fast":"n"});

add({
 "id": "the-first-loner",
 "title": "The First Loner",
 "level": "medium",
 "uses": "Dictionary (HashMap)",
 "goal": "O(n)",
 "sections": [
  "7.1 Keys and values"
 ],
 "topics": [
  "HashMap",
  "Counting"
 ],
 "method": "firstLoner",
 "returns": "String",
 "params": [
  {
   "name": "words",
   "type": "String[]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>In a list of words, a <strong>loner</strong> is a word that occurs <strong>exactly once</strong>.</p>\n<p>Return the <strong>first</strong> loner in the list. If there is none, return the empty text <code>\"\"</code>.</p>\n<p>Comparing every word with all the others takes O(n²) time. Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= words.length &lt;= 20,000</code></li><li>Each word has from <code>1</code> to <code>10</code> lowercase letters.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>You can only be sure that a word is a loner after you've seen the whole list. What could you write down for each word on the way?</p>",
  "<p>Use a <code>HashMap&lt;String, Integer&gt;</code> that counts each word. Then go through the list a second time.</p>",
  "<p>Compare texts in Java with <code>equals</code>, not with <code>==</code>. If you count with a map, you don't have to compare any words at all.</p>"
 ],
 "examples": [
  {
   "input": [
    "[\"red\",\"blue\",\"red\",\"green\",\"blue\",\"pink\"]"
   ],
   "want": {
    "text": "\"green\""
   },
   "note": "<p>The words <code>red</code> and <code>blue</code> occur twice. The loners are <code>green</code> and <code>pink</code>, and <code>green</code> comes first.</p>"
  },
  {
   "input": [
    "[\"a\",\"a\"]"
   ],
   "want": {
    "text": "\"\""
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public String firstLoner(String[] words) {\n        \n        return \"\";\n    }\n}",
 "n": 33,
 "wants": [
  {
   "text": "\"hi\""
  },
  {
   "text": "\"a\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"x\""
  },
  {
   "text": "\"x\""
  },
  {
   "text": "\"b\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"q\""
  },
  {
   "text": "\"abc\""
  },
  {
   "text": "\"wd\""
  },
  {
   "text": "\"wc\""
  },
  {
   "text": "\"wf\""
  },
  {
   "text": "\"wd\""
  },
  {
   "text": "\"wh\""
  },
  {
   "text": "\"wf\""
  },
  {
   "text": "\"wf\""
  },
  {
   "text": "\"wc\""
  },
  {
   "text": "\"wb\""
  },
  {
   "text": "\"loner\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"wlqb\""
  }
 ]
},
({
  valid(w) {
    if (w.length < 1 || w.length > 20000) return "There must be from 1 to 20,000 words.";
    return w.every((x) => /^[a-z]{1,10}$/.test(x)) ? null : "Each word must have from 1 to 10 lowercase letters.";
  },
  slow(w) { if (w.length > 2000) return undefined; return w.find((x) => w.indexOf(x) === w.lastIndexOf(x)) || ""; },
  tests(random) {
    const r = random(1103), name = (i) => "w" + [...i.toString(26)].map((c) => String.fromCharCode(97 + parseInt(c, 26))).join("");
    return [
      ["One word", ["hi"]], ["Every word is a loner", ["a", "b", "c"]], ["No loner", ["a", "b", "b", "a"]], ["The first word", ["x", "y", "y"]], ["The last word", ["y", "y", "x"]], ["In the middle", ["a", "b", "a"]], ["Three times is not once", ["a", "a", "a", "b", "b"]], ["Two loners", ["p", "q", "p", "z", "k"]], ["Words that start the same", ["ab", "abc", "ab", "abcd"]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${5 + 4 * i} words`, r.ints(5 + 4 * i, 0, 3 + 2 * i).map(name)]),
      ["20,000 words, the loner is at the end", () => { const a = Array.from({ length: 10000 }, (_, i) => name(i)), b = [...a]; b.pop(); return [[...a.slice(0, -1), ...b, "loner"]]; }], ["20,000 words, no loner", () => { const a = Array.from({ length: 10000 }, (_, i) => name(i)); return [[...a, ...a]]; }], ["Random, 20,000 words", () => [random(51).ints(20000, 0, 9000).map(name)]],
    ];
  },
  growth: { note: "Here n is the number of words, and there is no loner.", sizes: [200, 400, 800, 1600, 3200], args: (n) => { const a = Array.from({ length: n / 2 }, (_, i) => "w" + String(i).replace(/\d/g, (d) => "abcdefghij"[d])); return [[...a, ...a]]; } },
}),
{"ref":[401,801,1601,3201,6401],"fast":"n"});

add({
 "id": "sort-the-photos",
 "title": "Sort the Photos",
 "level": "medium",
 "uses": "Buckets, radix sort",
 "goal": "O(n)",
 "sections": [
  "7.2 One bucket for every key",
  "7.6 Radix sort",
  "7.7 What is a digit?"
 ],
 "topics": [
  "Radix sort",
  "Stable sort",
  "Buckets"
 ],
 "method": "sortByDate",
 "returns": "int[][]",
 "params": [
  {
   "name": "photos",
   "type": "int[][]"
  }
 ],
 "given": [],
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
 "html": "<p>Each photo has a date, given as <code>[year, month, day]</code>. Sort the photos <strong>from the oldest to the newest</strong> and return them.</p>\n<p>There are only a few different years, months and days. Use buckets instead of comparing dates: your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= photos.length &lt;= 20,000</code></li><li><code>2000 &lt;= year &lt;= 2050</code>, <code>1 &lt;= month &lt;= 12</code> and <code>1 &lt;= day &lt;= 31</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Think of a date as a number with three \"digits\". Radix sort goes through the digits from the least important one to the most important one. Which one is the least important here?</p>",
  "<p>Write one helper method that does a single pass: it sorts the photos by the part at index <code>k</code>, with one bucket per value. Then call it three times.</p>",
  "<p>Each pass must keep the order of photos with the same key. So take them out of each bucket in the order in which you put them in.</p>",
  "<p>Years start at 2000. You can subtract that, or simply use an array with a few more buckets.</p>"
 ],
 "examples": [
  {
   "input": [
    "[[2021,5,30],[2019,12,24],[2021,5,2],[2019,3,31]]"
   ],
   "want": {
    "text": "[[2019,3,31],[2019,12,24],[2021,5,2],[2021,5,30]]"
   },
   "note": ""
  },
  {
   "input": [
    "[[2020,1,2],[2020,1,1]]"
   ],
   "want": {
    "text": "[[2020,1,1],[2020,1,2]]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int[][] sortByDate(int[][] photos) {\n        \n        return new int[0][];\n    }\n}",
 "n": 34,
 "wants": [
  {
   "text": "[[2010,6,15]]"
  },
  {
   "text": "[[2010,6,3],[2010,6,15],[2010,6,31]]"
  },
  {
   "text": "[[2010,2,1],[2010,9,1],[2010,12,1]]"
  },
  {
   "text": "[[2000,1,1],[2025,1,1],[2050,1,1]]"
  },
  {
   "text": "[[2020,1,31],[2020,2,1]]"
  },
  {
   "text": "[[2019,12,31],[2020,1,1]]"
  },
  {
   "text": "[[2014,5,5],[2015,5,5],[2015,5,5]]"
  },
  {
   "text": "[[2002,9,9],[2003,2,9],[2003,3,2],[2003,3,3]]"
  },
  {
   "text": "[[2000,8,24],[2000,9,28],[2001,2,24],[2001,3,11]]"
  },
  {
   "text": "[[2001,2,20],[2001,6,13],[2001,7,10],[2001,7,15],[2001,9,7],[2001,9,15],[2002,3,3],[2002,10,27]]"
  },
  {
   "text": "[[2000,3,5],[2000,6,22],[2000,7,2],[2000,8,23],[2001,1,26],[2001,5,8],[2001,7,30],[2002,2,6],[2002,3,1],[2002,3,14],[2002,4,15],[2002,5,5]]"
  },
  {
   "text": "[[2000,2,18],[2000,2,24],[2000,6,20],[2000,9,6],[2000,10,13],[2000,11,13],[2001,1,4],[2001,3,9],[2001,3,31],[2001,10,7],[2001,11,2],[2001,12,5],[2001,12,29],[2002,2,16],[2002,9,18],[2002,11,17]]"
  },
  {
   "text": "[[2000,1,24],[2000,1,25],[2000,2,18],[2000,3,9],[2000,3,22],[2000,5,17],[2000,6,12],[2000,6,29],[2000,6,31],[2000,7,24],[2000,7,28],[2000,9,26],[2000,10,15],[2000,12,5],[2001,2,6],[2001,2,11],[2001,3,30],[2001,5,15],[2001,6,3],[2002,3,21]]"
  },
  {
   "text": "[[2000,3,16],[2000,6,4],[2000,11,16],[2001,1,5],[2001,1,25],[2001,1,26],[2001,2,11],[2001,2,20],[2001,2,22],[2001,3,13],[2001,4,1],[2001,4,9],[2001,5,10],[2001,8,17],[2001,9,25],[2001,10,4],[2001,11,31],[2002,2,7],[2002,2,23],[2002,3,11],[2002,3,21],[2002,4,3],[2002,5,20],[2002,8,1]]"
  },
  {
   "text": "[[2000,1,15],[2000,3,24],[2000,4,3],[2000,4,7],[2000,6,20],[2000,8,3],[2000,8,25],[2000,11,9],[2000,12,12],[2001,5,3],[2001,6,5],[2001,8,16],[2001,8,28],[2001,9,1],[2001,11,6],[2001,11,20],[2001,11,30],[2002,1,6],[2002,2,11],[2002,4,4],[2002,4,17],[2002,4,27],[2002,5,1],[2002,6,18],[2002,7,16],[2002,8,10],[2002,9,28],[2002,11,15]]"
  },
  {
   "text": "[[2000,4,8],[2000,5,4],[2000,7,28],[2000,8,15],[2000,8,29],[2000,10,31],[2000,12,3],[2001,1,10],[2001,1,16],[2001,3,1],[2001,4,9],[2001,4,19],[2001,9,9],[2001,10,9],[2001,10,22],[2001,11,19],[2001,12,6],[2001,12,22],[2002,2,23],[2002,2,25],[2002,3,7],[2002,3,12],[2002,5,12],[2002,6,10],[2002,6,30],[2002,7,2],[2002,7,19],[2002,7,23],[2002,9,11],[2002,9,27],[2002,11,3],[2002,12,11]]"
  },
  {
   "hash": "1w5ryes.12d98t6",
   "text": "[[2000,3,15],[2000,5,16],[2000,5,19],[2000,6,14],[2000,6, … (36 values)"
  },
  {
   "hash": "1yjjp7c.cbusil",
   "text": "[[2000,1,1],[2000,1,2],[2000,1,3],[2000,1,3],[2000,1,4], … (20,000 values)"
  },
  {
   "hash": "1exjp87.to0td3",
   "text": "[[2000,1,1],[2000,1,2],[2000,1,2],[2000,1,10],[2000,1,12], … (20,000 values)"
  }
 ]
},
({
  valid(p) {
    if (p.length < 1 || p.length > 20000) return "There must be from 1 to 20,000 photos.";
    return p.every((d) => d.length === 3 && d[0] >= 2000 && d[0] <= 2050 && d[1] >= 1 && d[1] <= 12 && d[2] >= 1 && d[2] <= 31) ? null : "Each photo needs a year from 2000 to 2050, a month from 1 to 12 and a day from 1 to 31.";
  },
  slow: (p) => [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]),
  tests(random) {
    const r = random(1104), dates = (n, q, years = 50) => Array.from({ length: n }, () => [2000 + q.int(0, years), q.int(1, 12), q.int(1, 31)]);
    return [
      ["One photo", [[2010, 6, 15]]], ["Only the days differ", [[2010, 6, 15], [2010, 6, 3], [2010, 6, 31]]], ["Only the months differ", [[2010, 12, 1], [2010, 2, 1], [2010, 9, 1]]], ["Only the years differ", [[2050, 1, 1], [2000, 1, 1], [2025, 1, 1]]], ["Late day, early month", [[2020, 2, 1], [2020, 1, 31]]], ["Late month, early year", [[2020, 1, 1], [2019, 12, 31]]], ["The same date twice", [[2015, 5, 5], [2014, 5, 5], [2015, 5, 5]]], ["Newest first", [[2003, 3, 3], [2003, 3, 2], [2003, 2, 9], [2002, 9, 9]]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${4 + 4 * i} photos`, dates(4 + 4 * i, r, 2)]),
      ["Random, 20,000 photos", () => [dates(20000, random(52))]], ["20,000 photos, newest first", () => [dates(20000, random(53)).sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2])]],
    ];
  },
  growth: { note: "Here n is the number of photos.", sizes: [500, 1000, 2000, 4000, 8000], args: (n, r) => [Array.from({ length: n }, () => [2000 + r.int(0, 50), r.int(1, 12), r.int(1, 31)])] },
}),
{"ref":[3310,6310,12310,24310,48310],"fast":"n"});

add({
 "id": "top-songs",
 "title": "Top Songs",
 "level": "hard",
 "uses": "Counters and buckets",
 "goal": "O(n)",
 "sections": [
  "7.1 Keys and values",
  "7.2 One bucket for every key",
  "7.4 Just count"
 ],
 "topics": [
  "Counting",
  "Bucket sort"
 ],
 "method": "topSongs",
 "returns": "int[]",
 "params": [
  {
   "name": "plays",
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
   "why": "Sorting isn't needed here, so Arrays.sort and the sorted parts of the Java library are off limits.",
   "words": [
    "(?!this\\b)\\w+\\.sort",
    "TreeMap",
    "TreeSet",
    "PriorityQueue"
   ]
  }
 ],
 "html": "<p>A radio station numbers its songs. The array <code>plays</code> has one entry for each time a song was played: the number of that song.</p>\n<p>Return the <strong><code>k</code> songs that were played most often</strong>, the most played one first. If two songs were played equally often, the one with the <strong>lower number comes first</strong>.</p>\n<p>Your method must run in <strong>O(n)</strong> time, so there is no time for sorting by comparing.</p>",
 "constraints": "<ul><li><code>1 &lt;= plays.length &lt;= 50,000</code></li><li><code>1 &lt;= plays[i] &lt;= plays.length</code></li><li><code>1 &lt;= k</code>, and at least <code>k</code> different songs were played.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>First find out how often each song was played. An array of counters is enough, because the song numbers aren't larger than n.</p>",
  "<p>Now you want to sort the songs by their count. How large can a count be at most? So how many buckets do you need, if there is one for each possible count?</p>",
  "<p>Put each song into the bucket for its count. In which order do you have to go through the songs, so that equal ones end up in the right order?</p>",
  "<p>Then walk through the buckets from the highest count down, until you have <code>k</code> songs.</p>"
 ],
 "examples": [
  {
   "input": [
    "[3,1,3,2,3,1]",
    "2"
   ],
   "want": {
    "text": "[3,1]"
   },
   "note": "<p>Song 3 was played three times, song 1 twice, and song 2 once.</p>"
  },
  {
   "input": [
    "[4,2,4,2,1]",
    "3"
   ],
   "want": {
    "text": "[2,4,1]"
   },
   "note": "<p>Songs 2 and 4 were both played twice. The lower number comes first.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int[] topSongs(int[] plays, int k) {\n        \n        return new int[0];\n    }\n}",
 "n": 35,
 "wants": [
  {
   "text": "[1]"
  },
  {
   "text": "[2]"
  },
  {
   "text": "[1,2,3,4]"
  },
  {
   "text": "[3]"
  },
  {
   "text": "[3,2,1]"
  },
  {
   "text": "[1]"
  },
  {
   "text": "[3,1]"
  },
  {
   "text": "[6,1,4]"
  },
  {
   "text": "[1]"
  },
  {
   "text": "[3]"
  },
  {
   "text": "[1]"
  },
  {
   "text": "[6,4]"
  },
  {
   "text": "[4]"
  },
  {
   "text": "[1,2,5,7,4,6,8,3]"
  },
  {
   "text": "[4,7,8]"
  },
  {
   "text": "[5,3,4,6,9,2,8,10,1,7]"
  },
  {
   "text": "[7,1,11,5,6,8,2,9,3]"
  },
  {
   "text": "[10,4,2,5,8,9,3,1,6]"
  },
  {
   "hash": "16tnw9a.gfxrq4",
   "text": "[37807,1529,10593,15416,187,541,3691,6245,8581,8970,9422, … (20,000 values)"
  },
  {
   "hash": "1r1je8m.d8febv",
   "text": "[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22, … (50,000 values)"
  },
  {
   "text": "[31,54,27,41,28,65,61,39,84,40]"
  },
  {
   "text": "[50000]"
  }
 ]
},
({
  valid(p, k) {
    if (p.length < 1 || p.length > 50000) return "There must be from 1 to 50,000 plays.";
    if (p.some((x) => x < 1 || x > p.length)) return "Every song number must be from 1 to the number of plays.";
    const kinds = new Set(p).size;
    return k < 1 || k > kinds ? `k must be from 1 to ${kinds}, the number of different songs here.` : null;
  },
  slow(p, k) { const c = new Map(); for (const x of p) c.set(x, (c.get(x) || 0) + 1); return [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, k).map((x) => x[0]); },
  tests(random) {
    const r = random(1105), make = (p, k) => [p, Math.min(k, new Set(p).size)];
    return [
      ["One play", [1], 1], ["One song, many plays", [2, 2, 2], 1], ["Every song once", [4, 2, 3, 1], 4], ["Only the first one", [1, 2, 2, 3, 3, 3], 1], ["All of them", [1, 2, 2, 3, 3, 3], 3], ["A tie in first place", [5, 5, 1, 1, 2], 1], ["A tie at the end", [3, 3, 3, 2, 1], 2], ["Song numbers with gaps", [6, 6, 1, 6, 1, 4], 3],
      ...Array.from({ length: 10 }, (_, i) => { const n = 6 + 5 * i; return [`Random, ${n} plays`, ...make(r.ints(n, 1, 3 + i), r.int(1, 4 + i))]; }),
      ["Random, 50,000 plays", () => make(random(54).ints(50000, 1, 50000), 20000)], ["50,000 plays, a different song each time", () => [random(55).shuffle(Array.from({ length: 50000 }, (_, i) => i + 1)), 50000]], ["50,000 plays of 100 songs", () => make(random(56).ints(50000, 1, 100), 10)], ["50,000 plays of one song", () => [new Array(50000).fill(50000), 1]],
    ];
  },
  growth: { note: "Here n is the number of plays.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => { const p = r.ints(n, 1, n / 2); return [p, new Set(p).size]; } },
}),
{"ref":[1461,2943,5887,11717,23403],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[7] = list;
})(typeof self !== "undefined" ? self : globalThis);

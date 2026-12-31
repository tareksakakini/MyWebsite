/* Made by author/build.js from author/chapter-16/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "count-the-collisions",
 "title": "Count the Collisions",
 "level": "easy",
 "uses": "Array as a hash table",
 "goal": "O(n + m)",
 "sections": [
  "16.1 A magic function",
  "16.3 You can't avoid collisions",
  "16.6 Sharing a place"
 ],
 "topics": [
  "Hash table",
  "Collision"
 ],
 "method": "countCollisions",
 "returns": "int",
 "params": [
  {
   "name": "keys",
   "type": "int[]"
  },
  {
   "name": "m",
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
 "html": "<p>A hash table has <code>m</code> buckets, numbered from <code>0</code> to <code>m - 1</code>. The key <code>k</code> goes into the bucket <strong><code>k % m</code></strong>. If several keys belong in the same bucket, they share it.</p>\n<p>The keys are inserted one after the other. There is a <strong>collision</strong> whenever a key gets into a bucket that <strong>isn't empty any more</strong>.</p>\n<p>Return the number of collisions. No key occurs twice.</p>",
 "constraints": "<ul><li><code>0 &lt;= keys.length &lt;= 10,000</code></li><li><code>0 &lt;= keys[i] &lt;= 1,000,000</code>, and all the keys are different.</li><li><code>1 &lt;= m &lt;= 20,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>You don't have to store the keys. What is the only thing that you have to know about a bucket when the next key comes?</p>",
  "<p>Use a <code>boolean[]</code> with one entry for each bucket. It remembers which buckets are in use.</p>"
 ],
 "examples": [
  {
   "input": [
    "[15,8,22,4,29]",
    "7"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>Keys 15 and 8 both belong in bucket 1. So do 22 and 29, and only 4 has a bucket of its own. The three marked keys come into a bucket that is in use already.</p>\n<svg class=\"fig\" viewBox=\"0 0 380 226\" role=\"img\" aria-label=\"Seven buckets, numbered from 0 to 6. Bucket 1 holds the keys 15, 8, 22 and 29. Bucket 4 holds the key 4. The others are empty.\"><g class=\"soft\"><text x=\"30\" y=\"16\">0</text><text x=\"82\" y=\"16\">1</text><text x=\"134\" y=\"16\">2</text><text x=\"186\" y=\"16\">3</text><text x=\"238\" y=\"16\">4</text><text x=\"290\" y=\"16\">5</text><text x=\"342\" y=\"16\">6</text></g><g class=\"blocks\"><rect x=\"4\" y=\"24\" width=\"52\" height=\"22\"/><rect x=\"56\" y=\"24\" width=\"52\" height=\"22\"/><rect x=\"108\" y=\"24\" width=\"52\" height=\"22\"/><rect x=\"160\" y=\"24\" width=\"52\" height=\"22\"/><rect x=\"212\" y=\"24\" width=\"52\" height=\"22\"/><rect x=\"264\" y=\"24\" width=\"52\" height=\"22\"/><rect x=\"316\" y=\"24\" width=\"52\" height=\"22\"/></g><path class=\"edge\" d=\"M82 35V64\"/><g class=\"node\"><rect x=\"64\" y=\"64\" width=\"36\" height=\"24\" rx=\"5\"/><text x=\"82\" y=\"81\">15</text></g><path class=\"edge\" d=\"M82 88V106\"/><g class=\"node hot\"><rect x=\"64\" y=\"106\" width=\"36\" height=\"24\" rx=\"5\"/><text x=\"82\" y=\"123\">8</text></g><path class=\"edge\" d=\"M82 130V148\"/><g class=\"node hot\"><rect x=\"64\" y=\"148\" width=\"36\" height=\"24\" rx=\"5\"/><text x=\"82\" y=\"165\">22</text></g><path class=\"edge\" d=\"M82 172V190\"/><g class=\"node hot\"><rect x=\"64\" y=\"190\" width=\"36\" height=\"24\" rx=\"5\"/><text x=\"82\" y=\"207\">29</text></g><path class=\"edge\" d=\"M238 35V64\"/><g class=\"node\"><rect x=\"220\" y=\"64\" width=\"36\" height=\"24\" rx=\"5\"/><text x=\"238\" y=\"81\">4</text></g></svg>"
  },
  {
   "input": [
    "[3,1,2]",
    "5"
   ],
   "want": {
    "text": "0"
   },
   "note": ""
  }
 ],
 "starter": "class Solution {\n    public int countCollisions(int[] keys, int m) {\n        \n        return 0;\n    }\n}",
 "n": 76,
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
   "text": "5"
  },
  {
   "text": "3"
  },
  {
   "text": "4"
  },
  {
   "text": "0"
  },
  {
   "text": "4"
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
   "text": "3"
  },
  {
   "text": "1"
  },
  {
   "text": "14"
  },
  {
   "text": "18"
  },
  {
   "text": "10"
  },
  {
   "text": "27"
  },
  {
   "text": "16"
  },
  {
   "text": "19"
  },
  {
   "text": "3652"
  },
  {
   "text": "5000"
  },
  {
   "text": "2080"
  }
 ]
},
({
  valid(k, m) { return k.length > 10000 ? "There can be at most 10,000 keys." : k.some((x) => x < 0 || x > 1000000) ? "Every key must be from 0 to 1,000,000." : new Set(k).size < k.length ? "All the keys must be different." : m < 1 || m > 20000 ? "m must be from 1 to 20,000." : null; },
  slow(k, m) { return k.length - new Set(k.map((x) => x % m)).size; },
  tests(random) {
    const r = random(2001);
    return [
      ["No keys", [], 5], ["One key", [12], 5], ["Two keys in one bucket", [2, 7], 5], ["No collisions", [3, 1, 2], 5], ["Only one bucket", [4, 8, 15, 16, 23, 42], 1], ["All of them in bucket 0", [10, 20, 30, 40], 10], ["More keys than buckets", [0, 1, 2, 3, 4, 5, 6], 3], ["Keys smaller than m", [5, 0, 9], 10], ["A pattern", [0, 4, 8, 12, 16, 20], 8], ["The last bucket", [6, 13], 7],
      ...Array.from({ length: 10 }, (_, i) => [`Random, ${4 + 4 * i} keys`, r.distinct(4 + 4 * i, 0, 500), r.int(3, 40)]),
      ["Random, 10,000 keys", () => [random(131).distinct(10000, 0, 1000000), 10007]], ["10,000 keys, all even", () => [Array.from({ length: 10000 }, (_, i) => 2 * i), 10000]], ["10,000 keys, 20,000 buckets", () => [random(132).distinct(10000, 0, 1000000), 20000]],
    ];
  },
  growth: { note: "Here n is the number of keys, and there are 2n buckets.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.distinct(n, 0, 1000000), 2 * n] },
}),
{"ref":[751,1501,3001,6001,12001],"fast":"n"});

add({
 "id": "the-packing-list",
 "title": "The Packing List",
 "level": "easy",
 "uses": "HashSet",
 "goal": "O(n + m)",
 "sections": [
  "16.2 From any key to a number",
  "16.9 Hash table or tree?"
 ],
 "topics": [
  "Hash table",
  "HashSet"
 ],
 "method": "missing",
 "returns": "ArrayList<String>",
 "params": [
  {
   "name": "list",
   "type": "String[]"
  },
  {
   "name": "packed",
   "type": "String[]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>Before a trip, you write a <code>list</code> of the things you want to take along. Then you start to pack, and <code>packed</code> holds everything that is in your bag so far, in any order. It may also hold things that aren't on your list.</p>\n<p>Return the things on the list that are <strong>not packed yet</strong>, in the order of the list.</p>",
 "constraints": "<ul><li><code>0 &lt;= list.length, packed.length &lt;= 10,000</code></li><li>Each thing is a word of <code>1</code> to <code>10</code> lowercase letters.</li><li>No word occurs twice on the list. Things can be packed twice.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>For each thing on the list, you have to find out whether it is packed. How long does that take if you look through the whole bag? And how long does it take with a hash table?</p>",
  "<p>Put everything from <code>packed</code> into a <code>HashSet&lt;String&gt;</code>. Then <code>contains</code> takes O(1) time on average.</p>"
 ],
 "examples": [
  {
   "input": [
    "[\"tent\",\"map\",\"rope\",\"lamp\"]",
    "[\"rope\",\"book\",\"tent\"]"
   ],
   "want": {
    "text": "[\"map\",\"lamp\"]"
   },
   "note": ""
  },
  {
   "input": [
    "[\"towel\"]",
    "[\"towel\"]"
   ],
   "want": {
    "text": "[]"
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public ArrayList<String> missing(String[] list, String[] packed) {\n        \n        return new ArrayList<>();\n    }\n}",
 "n": 77,
 "wants": [
  {
   "text": "[]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[\"hat\",\"map\"]"
  },
  {
   "text": "[]"
  },
  {
   "text": "[\"tent\",\"map\"]"
  },
  {
   "text": "[\"b\"]"
  },
  {
   "text": "[\"pen\"]"
  },
  {
   "text": "[\"pans\",\"pa\"]"
  },
  {
   "text": "[\"eat\"]"
  },
  {
   "text": "[\"towel\",\"coat\",\"hat\",\"salt\"]"
  },
  {
   "text": "[\"hat\",\"socks\",\"radio\"]"
  },
  {
   "text": "[\"gloves\",\"tea\",\"salt\",\"coat\",\"pen\"]"
  },
  {
   "text": "[\"tea\",\"rice\",\"cup\",\"pan\",\"soap\",\"comb\"]"
  },
  {
   "text": "[\"towel\",\"coat\",\"tea\",\"gloves\",\"pen\",\"hat\",\"scarf\",\"pan\",\"comb\"]"
  },
  {
   "text": "[\"pan\",\"scarf\",\"knife\",\"hat\",\"book\",\"salt\",\"tea\",\"radio\"]"
  },
  {
   "text": "[\"salt\",\"pen\",\"lamp\",\"map\",\"book\",\"soap\",\"boots\"]"
  },
  {
   "text": "[\"tea\",\"lamp\",\"gloves\",\"knife\",\"map\",\"rope\",\"towel\",\"pen\",\"cup\"]"
  },
  {
   "text": "[\"pan\",\"cup\",\"pen\",\"map\",\"hat\",\"socks\",\"book\",\"lamp\",\"tent\"]"
  },
  {
   "hash": "iopwf5.1ivu6ad",
   "text": "[\"rmda\",\"fqha\",\"vana\",\"llja\",\"blja\",\"thfa\",\"noda\",\"xefa\", … (5,000 values)"
  },
  {
   "hash": "od0191.1wgihqm",
   "text": "[\"aaaa\",\"baaa\",\"caaa\",\"daaa\",\"eaaa\",\"faaa\",\"gaaa\",\"haaa\", … (10,000 values)"
  }
 ]
},
({
  valid(a, b) { return a.length > 10000 || b.length > 10000 ? "There can be at most 10,000 things in each array." : [...a, ...b].some((x) => !/^[a-z]{1,10}$/.test(x)) ? "Each thing must be a word of 1 to 10 lowercase letters." : new Set(a).size < a.length ? "No word can occur twice on the list." : null; },
  slow(a, b) { if (a.length > 1000) return undefined; return a.filter((x) => b.indexOf(x) === -1); },
  tests(random) {
    const r = random(2002), things = ["tent", "map", "rope", "lamp", "book", "towel", "soap", "socks", "boots", "hat", "cup", "knife", "pan", "rice", "tea", "salt", "comb", "radio", "pen", "coat", "scarf", "gloves"], word = (i) => { let s = ""; for (let k = 0; k < 4; k++) { s += String.fromCharCode(97 + (i % 26)); i = Math.floor(i / 26); } return s; };
    return [
      ["Nothing at all", [], []], ["An empty list", [], ["hat"]], ["An empty bag", ["hat", "map"], []], ["Everything is packed", ["towel"], ["towel"]], ["Nothing on the list is packed", ["tent", "map"], ["book", "cup"]], ["Packed in another order", ["a", "b", "c"], ["c", "a"]], ["Packed twice", ["pen", "socks"], ["socks", "socks"]], ["Almost the same word", ["pan", "pans", "pa"], ["pan"]], ["The same letters in another order", ["tea", "eat"], ["ate", "tea"]],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${4 + 2 * i} things`, r.shuffle(things).slice(0, 4 + 2 * i), Array.from({ length: 3 + 2 * i }, () => r.pick(things))]),
      ["10,000 things, half of them packed", () => { const q = random(133); return [q.shuffle(Array.from({ length: 10000 }, (_, i) => word(i))), q.shuffle(Array.from({ length: 10000 }, (_, i) => word(2 * i)))]; }], ["10,000 things, all of them missing", () => [Array.from({ length: 10000 }, (_, i) => word(i)), Array.from({ length: 10000 }, (_, i) => word(i + 20000))]],
    ];
  },
  growth: { note: "Here n is the number of things on the list, and just as many are packed.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => { const word = (i) => { let s = ""; for (let k = 0; k < 4; k++) { s += String.fromCharCode(97 + (i % 26)); i = Math.floor(i / 26); } return s; }; return [Array.from({ length: n }, (_, i) => word(i)), Array.from({ length: n }, (_, i) => word(2 * i))]; } },
}),
{"ref":[501,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "the-secret-code",
 "title": "The Secret Code",
 "level": "medium",
 "uses": "HashMap",
 "goal": "O(n)",
 "sections": [
  "16.2 From any key to a number",
  "16.9 Hash table or tree?"
 ],
 "topics": [
  "Hash table",
  "HashMap",
  "String"
 ],
 "method": "sameCode",
 "returns": "boolean",
 "params": [
  {
   "name": "message",
   "type": "String"
  },
  {
   "name": "coded",
   "type": "String"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>In a simple secret code, every letter is replaced by another letter, or by itself.</p>\n<ul><li>The same letter is <strong>always replaced by the same letter</strong>.</li><li>Two different letters are <strong>never replaced by the same letter</strong>, or else nobody could read the message.</li></ul>\n<p>You found a <code>message</code> and a text called <code>coded</code>, and both have the same length. Return <code>true</code> if <code>coded</code> could be this message in such a code, and <code>false</code> if it couldn't.</p>",
 "constraints": "<ul><li><code>1 &lt;= message.length() &lt;= 10,000</code></li><li><code>coded</code> has the same length as <code>message</code>.</li><li>Both texts consist of lowercase letters.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Go through both texts at the same time. What do you want to look up when you get to a letter of the message?</p>",
  "<p>Store in a <code>HashMap&lt;Character, Character&gt;</code> which letter became which one. If a letter is already in there, compare. If not, add it.</p>",
  "<p>This finds the mistake in the second example, but not the one in the third. What else do you have to check when you add a new letter? A second map for the opposite direction helps, or a set of all the letters in use.</p>"
 ],
 "examples": [
  {
   "input": [
    "\"noon\"",
    "\"kaak\""
   ],
   "want": {
    "text": "true"
   },
   "note": "<p>Every <code>n</code> becomes a <code>k</code>, and every <code>o</code> becomes an <code>a</code>.</p>"
  },
  {
   "input": [
    "\"noon\"",
    "\"kaat\""
   ],
   "want": {
    "text": "false"
   },
   "note": "<p>The first <code>n</code> would become a <code>k</code>, but the second one a <code>t</code>.</p>"
  },
  {
   "input": [
    "\"tree\"",
    "\"assa\""
   ],
   "want": {
    "text": "false"
   },
   "note": "<p>Both <code>t</code> and <code>e</code> would have to become an <code>a</code>.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public boolean sameCode(String message, String coded) {\n        \n        return false;\n    }\n}",
 "n": 78,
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
  },
  {
   "text": "true"
  }
 ]
},
({
  valid(a, b) { return a.length < 1 || a.length > 10000 ? "message must have from 1 to 10,000 letters." : a.length !== b.length ? "Both texts must have the same length." : /[^a-z]/.test(a + b) ? "Both texts must consist of lowercase letters." : null; },
  slow(a, b) { if (a.length > 300) return undefined; for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) if ((a[i] === a[j]) !== (b[i] === b[j])) return false; return true; },
  tests(random) {
    const r = random(2003), abc = "abcdefghijklmnopqrstuvwxyz", code = (s, q) => { const k = q.shuffle(abc.split("")); return s.split("").map((c) => k[abc.indexOf(c)]).join(""); }, spoil = (s, q) => { const i = q.int(0, s.length - 1); return s.slice(0, i) + abc[(abc.indexOf(s[i]) + q.int(1, 25)) % 26] + s.slice(i + 1); };
    return [
      ["One letter", "a", "z"], ["Nothing is changed", "hello", "hello"], ["A letter becomes two letters", "aa", "xy"], ["Two letters become one", "xy", "aa"], ["Two letters change places", "abab", "baba"], ["A chain of letters", "abc", "bcd"], ["The mistake is at the end", "abcabc", "xyzxyy"], ["All the letters are different", "abcdef", "ghijkl"], ["The same number of each letter, but in other places", "aabb", "xyxy"],
      ...Array.from({ length: 12 }, (_, i) => { const s = r.text(4 + 3 * i, "abcdefgh".slice(0, 3 + (i % 5))), c = code(s, r); return [`Random, ${s.length} letters`, s, i % 2 ? spoil(c, r) : c]; }),
      ["10,000 letters, a real code", () => { const q = random(134), s = q.text(10000, abc); return [s, code(s, q)]; }], ["10,000 letters, a mistake at the end", () => { const q = random(135), s = q.text(9999, abc) + "a"; const c = code(s, q); return [s, c.slice(0, -1) + (c.endsWith("q") ? "z" : "q")]; }], ["10,000 times the same letter", () => ["a".repeat(10000), "b".repeat(10000)]],
    ];
  },
  growth: { note: "Here n is the number of letters.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => { const s = r.text(n, "abcdefghijklmnopqrstuvwxyz"); return [s, s]; } },
}),
{"ref":[251,501,1001,2001,4001],"fast":"n"});

add({
 "id": "not-again",
 "title": "Not That Song Again!",
 "level": "medium",
 "uses": "HashMap or HashSet",
 "goal": "O(n)",
 "sections": [
  "16.1 A magic function",
  "16.9 Hash table or tree?"
 ],
 "topics": [
  "Hash table",
  "HashMap"
 ],
 "method": "tooSoon",
 "returns": "boolean",
 "params": [
  {
   "name": "songs",
   "type": "int[]"
  },
  {
   "name": "k",
   "type": "int"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A radio station plays the songs <code>songs[0]</code>, <code>songs[1]</code>, and so on. Each number stands for one song.</p>\n<p>Listeners get annoyed if they hear the same song again too soon. That's the case if a song is played, and then <strong>one of the next <code>k</code> songs is the same one</strong>.</p>\n<p>Return <code>true</code> if this happens anywhere in the list, and <code>false</code> if it doesn't.</p>",
 "constraints": "<ul><li><code>1 &lt;= songs.length &lt;= 10,000</code></li><li><code>1 &lt;= songs[i] &lt;= 1,000,000</code></li><li><code>1 &lt;= k &lt;= 10,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>What do you want to know when a song is played? When was it played the last time?</p>",
  "<p>Store in a <code>HashMap&lt;Integer, Integer&gt;</code> the index at which each song was last played. An older index doesn't matter any more. Why not?</p>",
  "<p>Another way: keep a <code>HashSet</code> with the last <code>k</code> songs. When a new song comes in, which one has to go out?</p>"
 ],
 "examples": [
  {
   "input": [
    "[4,7,9,4,2]",
    "3"
   ],
   "want": {
    "text": "true"
   },
   "note": "<p>Song 4 is played again 3 places later.</p>\n<svg class=\"fig drawn \" viewBox=\"0 0 198 62\" style=\"max-width:208px\" role=\"img\" aria-label=\"The songs 4, 7, 9, 4 and 2. The two songs with the number 4 are marked.\"><g class=\"node hot\"><rect x=\"4\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"23\" y=\"26\">4</text></g><g class=\"small\"><text x=\"23\" y=\"56\">0</text></g><g class=\"node\"><rect x=\"42\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"61\" y=\"26\">7</text></g><g class=\"small\"><text x=\"61\" y=\"56\">1</text></g><g class=\"node\"><rect x=\"80\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"99\" y=\"26\">9</text></g><g class=\"small\"><text x=\"99\" y=\"56\">2</text></g><g class=\"node hot\"><rect x=\"118\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"137\" y=\"26\">4</text></g><g class=\"small\"><text x=\"137\" y=\"56\">3</text></g><g class=\"node\"><rect x=\"156\" y=\"4\" width=\"38\" height=\"34\"/><text x=\"175\" y=\"26\">2</text></g><g class=\"small\"><text x=\"175\" y=\"56\">4</text></g></svg>"
  },
  {
   "input": [
    "[4,7,9,4,2]",
    "2"
   ],
   "want": {
    "text": "false"
   },
   "note": ""
  },
  {
   "input": [
    "[5,1,2,5,5]",
    "1"
   ],
   "want": {
    "text": "true"
   },
   "note": "<p>The last two songs are the same.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public boolean tooSoon(int[] songs, int k) {\n        \n        return false;\n    }\n}",
 "n": 79,
 "wants": [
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
  valid(s, k) { return s.length < 1 || s.length > 10000 ? "There must be from 1 to 10,000 songs." : s.some((x) => x < 1 || x > 1000000) ? "Every song number must be from 1 to 1,000,000." : k < 1 || k > 10000 ? "k must be from 1 to 10,000." : null; },
  slow(s, k) { if (s.length > 2000) return undefined; return s.some((x, i) => s.slice(i + 1, i + 1 + k).includes(x)); },
  tests(random) {
    const r = random(2004), blocks = (n, k, q) => { const songs = q.distinct(k + 1, 1, 1000000); return Array.from({ length: n }, (_, i) => songs[i % (k + 1)]); };
    return [
      ["One song", [3], 5], ["Twice in a row", [3, 3], 1], ["Exactly k places later", [1, 2, 3, 1], 3], ["One place too far", [1, 2, 3, 1], 2], ["No song twice", [1, 2, 3, 4, 5], 5], ["Far apart first, close later", [5, 1, 2, 5, 5], 1], ["k is longer than the list", [8, 1, 8], 100], ["Three times, always far apart", [6, 1, 2, 6, 3, 4, 6], 2], ["Only the last two", [1, 2, 3, 4, 4], 1],
      ...Array.from({ length: 12 }, (_, i) => [`Random, ${6 + 3 * i} songs`, r.ints(6 + 3 * i, 1, 12 + 8 * i), r.int(1, 5)]),
      ["10,000 songs, just far enough apart", () => [blocks(10000, 4000, random(136)), 4000]], ["10,000 songs, one is too soon", () => { const s = blocks(10000, 4000, random(137)); s[9999] = s[7000]; return [s, 4000]; }], ["10,000 different songs", () => [random(138).distinct(10000, 1, 1000000), 10000]],
    ];
  },
  growth: { note: "Here n is the number of songs, all of them are different, and k is n / 2.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.distinct(n, 1, 1000000), n / 2] },
}),
{"ref":[251,501,1001,2001,4001],"fast":"n"});

add({
 "id": "the-longest-streak",
 "title": "The Longest Streak",
 "level": "hard",
 "uses": "HashSet",
 "goal": "O(n)",
 "sections": [
  "16.1 A magic function",
  "16.9 Hash table or tree?"
 ],
 "topics": [
  "Hash table",
  "HashSet"
 ],
 "method": "longestStreak",
 "returns": "int",
 "params": [
  {
   "name": "days",
   "type": "int[]"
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
 "html": "<p>A running app stores the days on which you went for a run. The days are numbered, and <code>days</code> holds their numbers <strong>in no special order</strong>. A day can be in there twice, if you ran twice.</p>\n<p>A <strong>streak</strong> is a row of days that follow each other without a gap, such as 7, 8, 9.</p>\n<p>Return the length of your <strong>longest streak</strong> in days.</p>\n<p>You could sort the days first, but that takes O(n log n) time. Find a way that takes <strong>O(n)</strong> time on average.</p>",
 "constraints": "<ul><li><code>0 &lt;= days.length &lt;= 10,000</code></li><li><code>1 &lt;= days[i] &lt;= 1,000,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Put all the days into a <code>HashSet</code>. Then you can ask in O(1) time whether you ran on a certain day.</p>",
  "<p>From day 7, you can ask for day 8, day 9 and so on, until one is missing. Why is it too slow to do this from every day? Think of one long streak.</p>",
  "<p>Only count from the <strong>first day</strong> of a streak. How can you tell with a single question that a day is the first one?</p>",
  "<p>You'll have a loop inside a loop, but it is still O(n). Every day belongs to only one streak, so the inner loop visits it only once.</p>"
 ],
 "examples": [
  {
   "input": [
    "[30,8,12,7,31,9]"
   ],
   "want": {
    "text": "3"
   },
   "note": "<p>The longest streak is 7, 8, 9. The days 30 and 31 are a streak, too, but a shorter one.</p>"
  },
  {
   "input": [
    "[5,6,5,6]"
   ],
   "want": {
    "text": "2"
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
 "starter": "import java.util.*;\n\nclass Solution {\n    public int longestStreak(int[] days) {\n        \n        return 0;\n    }\n}",
 "n": 80,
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
   "text": "1"
  },
  {
   "text": "4"
  },
  {
   "text": "4"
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
   "text": "2"
  },
  {
   "text": "3"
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
   "text": "2"
  },
  {
   "text": "4"
  },
  {
   "text": "3"
  },
  {
   "text": "4"
  },
  {
   "text": "10000"
  },
  {
   "text": "9"
  },
  {
   "text": "1"
  }
 ]
},
({
  valid(d) { return d.length > 10000 ? "There can be at most 10,000 days." : d.some((x) => x < 1 || x > 1000000) ? "Every day must be from 1 to 1,000,000." : null; },
  slow(d) { const s = [...new Set(d)].sort((a, b) => a - b); let best = 0, run = 0; s.forEach((x, i) => { run = i && x === s[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); }); return best; },
  tests(random) {
    const r = random(2005);
    return [
      ["No days", []], ["One day", [12]], ["The same day twice", [4, 4]], ["No streak", [10, 20, 30]], ["In order", [1, 2, 3, 4]], ["Backwards", [9, 8, 7, 6]], ["Two streaks", [1, 2, 50, 51, 52]], ["A gap of one day", [1, 2, 4, 5, 6]], ["Days twice inside a streak", [5, 6, 5, 7, 6]], ["The streak is spread out", [100, 4, 200, 1, 3, 2]], ["The last day there is", [999999, 1000000]],
      ...Array.from({ length: 12 }, (_, i) => [`Random, ${5 + 3 * i} days`, r.ints(5 + 3 * i, 1, 8 + 5 * i)]),
      ["10,000 days, one long streak", () => [random(139).shuffle(Array.from({ length: 10000 }, (_, i) => i + 1))]], ["Random, 10,000 days", () => [random(140).ints(10000, 1, 20000)]], ["10,000 days, all far apart", () => [random(141).shuffle(Array.from({ length: 10000 }, (_, i) => 100 * i + 1))]],
    ];
  },
  growth: { note: "Here n is the number of days, and they form one long streak.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [r.shuffle(Array.from({ length: n }, (_, i) => i + 1))] },
}),
{"ref":[750,1500,3000,6000,12000],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[16] = list;
})(typeof self !== "undefined" ? self : globalThis);

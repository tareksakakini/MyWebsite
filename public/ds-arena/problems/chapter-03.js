/* Made by author/build.js from author/chapter-03/. Don't edit this file: edit those and build again. */
(function (root) {
const list = [], add = (data, tests, measured) => { const p = Object.assign(data, tests); Object.assign(p.growth, measured); list.push(p); };
add({
 "id": "backspace",
 "title": "Backspace",
 "level": "easy",
 "uses": "Stack",
 "goal": "O(n)",
 "sections": [
  "3.2 Stacks: last in, first out",
  "3.3 Two ways to build a stack"
 ],
 "topics": [
  "Stack",
  "String"
 ],
 "method": "typed",
 "returns": "String",
 "params": [
  {
   "name": "keys",
   "type": "String"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>The text <code>keys</code> lists the keys that someone pressed, in order. A letter or a space types that character. The key <code>&lt;</code> is <strong>backspace</strong>: it deletes the last character that is still there. If nothing is left, backspace does nothing.</p>\n<p>Return the text on the screen at the end.</p>",
 "constraints": "<ul><li><code>0 &lt;= keys.length() &lt;= 50,000</code></li><li><code>keys</code> contains only lowercase letters, spaces and <code>&lt;</code>.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Which character does a backspace delete: the oldest one on the screen, or the newest one? Which data structure gives you exactly that one?</p>",
  "<p>Push every letter. On <code>&lt;</code>, pop, but check first that the stack isn't empty.</p>",
  "<p>When you empty a stack, the characters come out in reverse order. A <code>StringBuilder</code> can turn them around, and with its methods <code>append</code> and <code>setLength</code> it can even be the stack.</p>"
 ],
 "examples": [
  {
   "input": [
    "\"helo<lo\""
   ],
   "want": {
    "text": "\"hello\""
   },
   "note": "<p>The <code>&lt;</code> deletes the first <code>o</code>. Then <code>l</code> and <code>o</code> are typed.</p>"
  },
  {
   "input": [
    "\"ab<<<c\""
   ],
   "want": {
    "text": "\"c\""
   },
   "note": "<p>The third <code>&lt;</code> has nothing to delete.</p>"
  },
  {
   "input": [
    "\"a<\""
   ],
   "want": {
    "text": "\"\""
   },
   "note": ""
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public String typed(String keys) {\n        \n        return \"\";\n    }\n}",
 "n": 11,
 "wants": [
  {
   "text": "\"\""
  },
  {
   "text": "\"a\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"a short text\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"ab\""
  },
  {
   "text": "\"cd\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"ab\""
  },
  {
   "text": "\" ahgad\""
  },
  {
   "text": "\"a \""
  },
  {
   "text": "\"fdfac hgcdfh\""
  },
  {
   "text": "\"gbdfdceggfgfcb\""
  },
  {
   "text": "\"dhgcgf \""
  },
  {
   "text": "\"gbfee bafaeahcf badc \""
  },
  {
   "text": "\"b abfcb g bbfh\""
  },
  {
   "text": "\"defegf bfgeagcafeefehfeh\""
  },
  {
   "hash": "ynayen.1l17jlb",
   "text": "\"fcbhedacdb dfagahegeaahh efhdhea heeegfadfcafdhc  gcbaabgce, …"
  },
  {
   "text": "\"\""
  },
  {
   "hash": "qo828j.1rt7eae",
   "text": "\"acabcybczxacxazyccccaxyzyybcbaxzxbcaabacxccacazcbyaybcyxbbz, …"
  }
 ]
},
({
  valid(k) {
    if (k.length > 50000) return "keys can have at most 50,000 characters.";
    return /^[a-z <]*$/.test(k) ? null : "keys can only contain lowercase letters, spaces and <.";
  },
  slow(k) { if (k.length > 5000) return undefined; let s = ""; for (const c of k) s = c === "<" ? s.slice(0, -1) : s + c; return s; },
  tests(random) {
    const r = random(701), keys = (n, q) => Array.from({ length: n }, () => (q.next() < 0.3 ? "<" : q.pick("abcdefgh "))).join("");
    return [
      ["Nothing typed", ""], ["One letter", "a"], ["Only a backspace", "<"], ["No backspace", "a short text"], ["Everything deleted", "abc<<<"], ["More backspaces than letters", "ab<<<<"], ["Backspace first", "<<ab"],
      ["Type again after deleting everything", "ab<<cd"], ["Backspace after each letter", "a<b<c<"], ["Deletes a space", "a <b"],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${6 + 6 * i} keys`, keys(6 + 6 * i, r)]),
      ["Random, 50,000 keys", () => [keys(50000, random(16))]], ["25,000 letters, then 25,000 backspaces", () => ["x".repeat(25000) + "<".repeat(25000)]], ["50,000 letters", () => [random(17).text(50000, "abcxyz")]],
    ];
  },
  growth: { note: "Here n is the number of keys.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => [Array.from({ length: n }, (_, i) => (i % 4 === 3 ? "<" : r.pick("abc"))).join("")] },
}),
{"ref":[503,1001,2001,4001,8001],"fast":"n"});

add({
 "id": "ice-cream-line",
 "title": "The Ice Cream Line",
 "level": "easy",
 "uses": "Queue",
 "goal": "O(n)",
 "sections": [
  "3.5 Queues: first in, first out"
 ],
 "topics": [
  "Queue",
  "Simulation"
 ],
 "method": "leaveOrder",
 "returns": "int[]",
 "params": [
  {
   "name": "scoops",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>People stand in line for ice cream. Person <code>i</code> wants <code>scoops[i]</code> scoops. Person 0 is at the front.</p>\n<p>To keep it fair, the person at the front gets <strong>one scoop at a time</strong>. Whoever still wants more goes to the back of the line. Whoever has enough leaves.</p>\n<p>Return the people in the order in which they leave.</p>",
 "constraints": "<ul><li><code>1 &lt;= scoops.length &lt;= 1,000</code></li><li><code>1 &lt;= scoops[i] &lt;= 50</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Play the line out with a queue. What do you have to know about the person at the front? The queue can hold the numbers of the people, and an array can hold how much each one still wants.</p>",
  "<p>On each pass, remove the person at the front and give them a scoop. Then either write them down as gone, or add them to the back.</p>"
 ],
 "examples": [
  {
   "input": [
    "[2,1,3]"
   ],
   "want": {
    "text": "[1,0,2]"
   },
   "note": "<p>Person 0 gets a scoop and goes to the back. Person 1 gets one and leaves. Then person 2 gets a scoop and goes to the back, person 0 gets the second scoop and leaves, and person 2 gets two more.</p>\n<div class=\"log\"><table><thead><tr><th>Line</th><th>Front gets a scoop</th></tr></thead><tbody><tr><td>0, 1, 2</td><td>0 wants 1 more, goes to the back</td></tr><tr><td>1, 2, 0</td><td class=\"hot\">1 leaves</td></tr><tr><td>2, 0</td><td>2 wants 2 more, goes to the back</td></tr><tr><td>0, 2</td><td class=\"hot\">0 leaves</td></tr><tr><td>2</td><td>2 wants 1 more</td></tr><tr><td>2</td><td class=\"hot\">2 leaves</td></tr></tbody></table></div>"
  },
  {
   "input": [
    "[1,1,1,1]"
   ],
   "want": {
    "text": "[0,1,2,3]"
   },
   "note": "<p>Everyone gets one scoop and leaves.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int[] leaveOrder(int[] scoops) {\n        \n        return new int[0];\n    }\n}",
 "n": 12,
 "wants": [
  {
   "text": "[0]"
  },
  {
   "text": "[0]"
  },
  {
   "text": "[1,0]"
  },
  {
   "text": "[0,1,2]"
  },
  {
   "text": "[0,1,2,3]"
  },
  {
   "text": "[3,2,1,0]"
  },
  {
   "text": "[1,2,3,0]"
  },
  {
   "text": "[2,1,0]"
  },
  {
   "text": "[3,4,0,1,2,5]"
  },
  {
   "text": "[1,8,2,4,6,5,0,7,3]"
  },
  {
   "text": "[0,1,11,2,4,6,3,5,7,8,9,10]"
  },
  {
   "text": "[8,11,13,2,5,6,0,4,7,9,1,12,3,10,14]"
  },
  {
   "text": "[2,4,6,9,16,13,15,10,1,5,11,14,7,8,12,0,17,3]"
  },
  {
   "text": "[16,8,10,19,0,7,9,14,18,1,2,4,17,20,5,13,3,6,11,12,15]"
  },
  {
   "text": "[3,6,8,11,14,16,19,20,0,5,9,22,10,12,1,13,15,2,4,7,17,18,21,23]"
  },
  {
   "hash": "1syfldl.gv18u7",
   "text": "[64,78,148,181,296,316,445,469,514,521,533,588,660,692,748, … (1,000 values)"
  },
  {
   "hash": "1tkm543.2ic2k",
   "text": "[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22, … (1,000 values)"
  }
 ]
},
({
  valid(s) {
    if (s.length < 1 || s.length > 1000) return "There must be from 1 to 1,000 people.";
    return s.some((x) => x < 1 || x > 50) ? "Everyone must want from 1 to 50 scoops." : null;
  },
  slow: (s) => s.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[1]),
  tests(random) {
    const r = random(702);
    return [
      ["One person, one scoop", [1]], ["One person, many scoops", [5]], ["Two people", [2, 1]], ["Same wish for everyone", [3, 3, 3]], ["Each one wants more", [1, 2, 3, 4]], ["Each one wants less", [4, 3, 2, 1]], ["One hungry person in front", [9, 1, 1, 1]],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${3 + 3 * i} people`, r.ints(3 + 3 * i, 1, 8)]),
      ["Random, 1,000 people", () => [random(18).ints(1000, 1, 50)]], ["1,000 people, 50 scoops each", () => [new Array(1000).fill(50)]],
    ];
  },
  growth: { note: "Here n is the total number of scoops.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => [new Array(n / 10).fill(10)] },
}),
{"ref":[301,601,1201,2401,4801],"fast":"n"});

add({
 "id": "step-counter",
 "title": "Step Counter",
 "level": "medium",
 "uses": "Queue",
 "goal": "O(1) per call",
 "sections": [
  "3.1 What it does, not how it works",
  "3.5 Queues: first in, first out"
 ],
 "topics": [
  "Queue",
  "Class design",
  "Running total"
 ],
 "design": {
  "name": "StepCounter",
  "params": [
   {
    "name": "days",
    "type": "int"
   }
  ],
  "methods": [
   {
    "returns": "int",
    "name": "add",
    "params": [
     {
      "name": "steps",
      "type": "int"
     }
    ]
   }
  ]
 },
 "method": "StepCounter",
 "returns": "results",
 "params": [
  {
   "name": "calls",
   "type": "calls"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>A fitness watch shows how many steps you took in the <strong>last few days</strong>. Write the class <code>StepCounter</code>:</p>\n<ul><li><code>StepCounter(int days)</code> creates a counter that looks at the last <code>days</code> days.</li><li><code>int add(int steps)</code> is called once at the end of each day, with that day's steps. It returns the <strong>total of the last <code>days</code> days</strong>, including today. In the beginning there are fewer days, so it returns the total of all of them.</li></ul>\n<p>Each call of <code>add</code> must run in <strong>O(1)</strong> time, no matter how large <code>days</code> is.</p>",
 "constraints": "<ul><li><code>1 &lt;= days &lt;= 1,000</code></li><li><code>0 &lt;= steps &lt;= 20,000</code></li><li><code>add</code> is called at most <code>5,000</code> times.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>From one day to the next, the total hardly changes: one number comes in, and one number goes out. Which one goes out?</p>",
  "<p>The number that goes out is the oldest one you still count. A queue has it at the front.</p>",
  "<p>Keep two fields: a queue with the steps of the last days, and their total. When does the queue hold too many days?</p>"
 ],
 "examples": [
  {
   "input": [
    "StepCounter(3), add(10), add(5), add(8), add(4)"
   ],
   "want": {
    "text": "[-,10,15,23,17]"
   },
   "note": "<p>The dash stands for the constructor, which returns nothing. The last call adds up 5 + 8 + 4 = 17. The 10 is four days old, so it doesn't count any more.</p>"
  },
  {
   "input": [
    "StepCounter(1), add(7), add(0), add(2)"
   ],
   "want": {
    "text": "[-,7,0,2]"
   },
   "note": "<p>Only today counts.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass StepCounter {\n    \n\n    public StepCounter(int days) {\n        \n    }\n\n    public int add(int steps) {\n        \n        return 0;\n    }\n}",
 "n": 13,
 "limit": 200000,
 "wants": [
  {
   "text": "[-]"
  },
  {
   "text": "[-,100]"
  },
  {
   "text": "[-,1,3,6]"
  },
  {
   "text": "[-,1,3,6]"
  },
  {
   "text": "[-,1,3,6,9]"
  },
  {
   "text": "[-,5,6,7]"
  },
  {
   "text": "[-,4,4,0,9]"
  },
  {
   "text": "[-,5,10,15,15,15,15]"
  },
  {
   "text": "[-,49,92,3,29,28]"
  },
  {
   "text": "[-,30,40,55,91,184,244,314,330,388,311]"
  },
  {
   "text": "[-,56,140,148,208,155,97,159,164,193,264,272,247,237,190,206]"
  },
  {
   "text": "[-,48,58,129,178,237,244,235,256,233,273,214,253,281,335,372,364,450,471,433,414]"
  },
  {
   "text": "[-,74,101,167,236,321,408,361,402,385,379,392,373,408,371,380,409,359,303,289,351,318,281,265,295,306]"
  },
  {
   "text": "[-,93,180,203,265,298,291,266,298,266,302,305,250,295,334,332,262,284,222,205,164,198,262,312,270,293,274,244,164,197,155]"
  },
  {
   "text": "[-,71,128,163,207,288,360,440,533,535,500,505,502,489,427,347,319,300,358,319,312,324,367,405,342,291,262,279,282,250,206,215,261,340,298,352]"
  },
  {
   "text": "[-,46,75,109,122,147,191,209,231,243,294,328,337,362,315,275,310,310,333,278,292,357,346,368,331,341,389,334,304,239,269,253,278,306,285,329,262,273,203,254,253]"
  },
  {
   "hash": "1qo6oqz.lxuvgp",
   "text": "[-,18987,23523,26093,43999,49505,58103,67667,67875,73091, … (5,001 values)"
  },
  {
   "hash": "15urk6t.1yug9eg",
   "text": "[-,5423,15470,33825,44463,61995,65743,79737,80476,85489, … (5,001 values)"
  },
  {
   "hash": "i5nkoo.7mst04",
   "text": "[-,20000,40000,60000,80000,100000,120000,140000,160000, … (5,001 values)"
  }
 ]
},
({
  // a few steps per call are enough, so adding up all the days on every call is too slow
  limit: 200000,
  valid(c) {
    if (c[0][1] < 1 || c[0][1] > 1000) return "days must be from 1 to 1,000.";
    if (c.length > 5001) return "add can be called at most 5,000 times.";
    return c.slice(1).some((x) => x[1] < 0 || x[1] > 20000) ? "steps must be from 0 to 20,000." : null;
  },
  slow([[, days], ...adds]) { return ["-", ...adds.map((_, i) => String(adds.slice(Math.max(0, i - days + 1), i + 1).reduce((t, x) => t + x[1], 0)))]; },
  tests(random) {
    const r = random(703), make = (days, list) => [[["StepCounter", days], ...list.map((x) => ["add", x])]];
    const t = (name, days, ...list) => [name, () => make(days, list)];
    return [
      t("No days yet", 3), t("One day", 3, 100), t("Fewer days than the counter looks at", 5, 1, 2, 3), t("Exactly as many days", 3, 1, 2, 3), t("One day more", 3, 1, 2, 3, 4), t("Only today counts", 1, 5, 6, 7), t("A day without steps", 2, 4, 0, 0, 9), t("The same number every day", 3, 5, 5, 5, 5, 5, 5),
      ...Array.from({ length: 8 }, (_, i) => t(`Random, ${5 + 5 * i} calls`, r.int(1, 8), ...r.ints(5 + 5 * i, 0, 100))),
      ["Random, 5,000 calls, 1,000 days", () => make(1000, random(19).ints(5000, 0, 20000))], ["Random, 5,000 calls, 7 days", () => make(7, random(20).ints(5000, 0, 20000))], ["5,000 calls, all large", () => make(1000, new Array(5000).fill(20000))],
    ];
  },
  growth: { note: "Here n is the number of calls, and the counter looks at n / 2 days. O(n) for all n calls together means O(1) for each call.", sizes: [200, 400, 800, 1600], args: (n, r) => [[["StepCounter", n / 2], ...r.ints(n, 0, 1000).map((x) => ["add", x])]] },
}),
{"ref":[201,401,801,1601],"fast":"n"});

add({
 "id": "candy-pop",
 "title": "Candy Pop",
 "level": "medium",
 "uses": "Stack",
 "goal": "O(n)",
 "sections": [
  "3.2 Stacks: last in, first out",
  "3.7 Stacks at work: matching brackets"
 ],
 "topics": [
  "Stack",
  "String",
  "Matching pairs"
 ],
 "method": "pop",
 "returns": "String",
 "params": [
  {
   "name": "row",
   "type": "String"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>In a game, candies lie in a row. Each letter is a flavor. Whenever <strong>two candies of the same flavor touch, both of them pop</strong> and disappear. The candies on their left and right then touch each other, and may pop as well.</p>\n<p>Return the row at the end, when no two neighbors are the same.</p>\n<p>Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li><code>0 &lt;= row.length() &lt;= 50,000</code></li><li><code>row</code> contains only lowercase letters.</li></ul>",
 "followUp": "",
 "hints": [
  "<p>Go from left to right and build up the row that is left so far. When the next candy comes, which candy of that row does it touch?</p>",
  "<p>It touches the last one. So the row that is left so far is a stack. When do you push, and when do you pop?</p>",
  "<p>This is like matching brackets: a candy \"closes\" an equal one right before it.</p>"
 ],
 "examples": [
  {
   "input": [
    "\"abba\""
   ],
   "want": {
    "text": "\"\""
   },
   "note": "<p>The two <code>b</code>s pop. Now the two <code>a</code>s touch, and they pop as well.</p>"
  },
  {
   "input": [
    "\"caab\""
   ],
   "want": {
    "text": "\"cb\""
   },
   "note": ""
  },
  {
   "input": [
    "\"aaa\""
   ],
   "want": {
    "text": "\"a\""
   },
   "note": "<p>Only two of the three pop.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public String pop(String row) {\n        \n        return \"\";\n    }\n}",
 "n": 14,
 "wants": [
  {
   "text": "\"\""
  },
  {
   "text": "\"a\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"a\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"abcabc\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"ab\""
  },
  {
   "text": "\"bc\""
  },
  {
   "text": "\"xy\""
  },
  {
   "text": "\"\""
  },
  {
   "text": "\"ac\""
  },
  {
   "text": "\"b\""
  },
  {
   "text": "\"cbca\""
  },
  {
   "text": "\"bab\""
  },
  {
   "text": "\"ababcb\""
  },
  {
   "text": "\"babab\""
  },
  {
   "text": "\"babcabacbcabacabcb\""
  },
  {
   "text": "\"abababa\""
  },
  {
   "text": "\"cababcbcbcac\""
  },
  {
   "text": "\"abababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababab\""
  },
  {
   "text": "\"\""
  },
  {
   "hash": "1z0p3hx.1ml7dbr",
   "text": "\"abcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcd, …"
  },
  {
   "text": "\"\""
  }
 ]
},
({
  valid(s) {
    if (s.length > 50000) return "The row can have at most 50,000 candies.";
    return /^[a-z]*$/.test(s) ? null : "The row can only contain lowercase letters.";
  },
  slow(s) { if (s.length > 2000) return undefined; for (let i = 0; i < s.length - 1;) { if (s[i] === s[i + 1]) { s = s.slice(0, i) + s.slice(i + 2); i = 0; } else i++; } return s; },
  tests(random) {
    const r = random(704), nest = (n, q) => { const s = q.text(n, "abc"); return s + [...s].reverse().join(""); };
    return [
      ["No candies", ""], ["One candy", "a"], ["A pair", "aa"], ["Three of a kind", "aaa"], ["Four of a kind", "aaaa"], ["Nothing pops", "abcabc"], ["One pair inside another", "abba"], ["Pop at the end", "abcc"], ["Pop at the start", "aabc"], ["A chain that leaves something", "xabccbay"], ["Two chains", "abbacddc"],
      ...Array.from({ length: 9 }, (_, i) => [`Random, ${6 + 5 * i} candies`, r.text(6 + 5 * i, i % 2 ? "ab" : "abc")]),
      ["Random, 50,000 candies", () => [random(21).text(50000, "ab")]], ["One long chain of 50,000", () => [nest(25000, random(22))]], ["50,000 candies, nothing pops", () => ["abcde".repeat(10000)]], ["50,000 candies of one flavor", () => ["z".repeat(50000)]],
    ];
  },
  growth: { note: "Here n is the number of candies.", sizes: [250, 500, 1000, 2000, 4000], args: (n, r) => { const s = r.text(n / 2, "abc"); return [s + [...s].reverse().join("")]; } },
}),
{"ref":[251,501,1001,2001,4001],"fast":"n"});

add({
 "id": "rooftop-view",
 "title": "The Rooftop View",
 "level": "hard",
 "uses": "Stack",
 "goal": "O(n)",
 "sections": [
  "3.2 Stacks: last in, first out",
  "3.3 Two ways to build a stack"
 ],
 "topics": [
  "Stack",
  "Next larger value"
 ],
 "method": "blockedBy",
 "returns": "int[]",
 "params": [
  {
   "name": "heights",
   "type": "int[]"
  }
 ],
 "given": [],
 "rules": [],
 "html": "<p>Buildings stand in a row along a street, and <code>heights[i]</code> is the height of building <code>i</code>. From each roof, you look to the <strong>right</strong>. The first building that is <strong>taller</strong> than yours blocks the view.</p>\n<p>Return an array that tells, for each building, <strong>how many buildings away</strong> the one that blocks its view is. If nothing blocks the view, the answer is <code>0</code>.</p>\n<p>Your method must run in <strong>O(n)</strong> time.</p>",
 "constraints": "<ul><li><code>1 &lt;= heights.length &lt;= 50,000</code></li><li><code>1 &lt;= heights[i] &lt;= 1,000</code></li></ul>",
 "followUp": "",
 "hints": [
  "<p>Walk from left to right, and keep a list of the buildings that are still waiting for a taller one. When a new building comes, which of them does it block?</p>",
  "<p>Look at the heights of the waiting buildings, from first to last. Could a later one be taller than an earlier one? What does that tell you about where the smallest one is?</p>",
  "<p>Keep the <strong>indexes</strong> of the waiting buildings on a stack. While the building on top is lower than the new one, pop it and write down its answer. Then push the new one.</p>",
  "<p>There is a loop inside a loop, but each building is pushed once and popped at most once. How many steps is that in total?</p>"
 ],
 "examples": [
  {
   "input": [
    "[30,20,25,10,40]"
   ],
   "want": {
    "text": "[4,1,2,1,0]"
   },
   "note": "<p>Building 0 has height 30. The first taller one is building 4, which is 4 away. From building 1, the next one is already taller.</p>\n<svg class=\"fig\" viewBox=\"0 0 420 176\" role=\"img\" aria-label=\"Five buildings with the heights 30, 20, 25, 10 and 40. An arrow leads from the roof of building 0 to building 4.\"><g class=\"blocks\"><rect x=\"20\" y=\"66\" width=\"56\" height=\"84\"/><rect x=\"100\" y=\"94\" width=\"56\" height=\"56\"/><rect x=\"180\" y=\"80\" width=\"56\" height=\"70\"/><rect x=\"260\" y=\"122\" width=\"56\" height=\"28\"/><rect x=\"340\" y=\"38\" width=\"56\" height=\"112\"/></g><path class=\"rise\" d=\"M48 58H336M328 53L336 58L328 63\"/><g><text x=\"48\" y=\"114\">30</text><text x=\"128\" y=\"128\">20</text><text x=\"208\" y=\"121\">25</text><text x=\"288\" y=\"142\">10</text><text x=\"368\" y=\"100\">40</text></g><g class=\"soft\"><text x=\"48\" y=\"170\">0</text><text x=\"128\" y=\"170\">1</text><text x=\"208\" y=\"170\">2</text><text x=\"288\" y=\"170\">3</text><text x=\"368\" y=\"170\">4</text></g></svg>"
  },
  {
   "input": [
    "[50,40,30]"
   ],
   "want": {
    "text": "[0,0,0]"
   },
   "note": "<p>Nothing on the right is taller.</p>"
  },
  {
   "input": [
    "[20,20,30]"
   ],
   "want": {
    "text": "[2,1,0]"
   },
   "note": "<p>A building of the same height doesn't block the view.</p>"
  }
 ],
 "starter": "import java.util.*;\n\nclass Solution {\n    public int[] blockedBy(int[] heights) {\n        \n        return new int[0];\n    }\n}",
 "n": 15,
 "wants": [
  {
   "text": "[0]"
  },
  {
   "text": "[1,0]"
  },
  {
   "text": "[0,0]"
  },
  {
   "text": "[0,0,0,0]"
  },
  {
   "text": "[1,1,1,1,0]"
  },
  {
   "text": "[0,0,0,0,0]"
  },
  {
   "text": "[4,3,2,1,0]"
  },
  {
   "text": "[0,1,2,1,0]"
  },
  {
   "text": "[3,2,1,0]"
  },
  {
   "text": "[1,4,1,2,1,0]"
  },
  {
   "text": "[1,0,0,1,0]"
  },
  {
   "text": "[1,3,1,1,0,1,1,0,0,0]"
  },
  {
   "text": "[1,3,1,1,0,6,1,4,2,1,1,0,1,1,0]"
  },
  {
   "text": "[1,2,1,3,2,1,6,1,1,3,2,1,0,2,1,1,0,1,0,0]"
  },
  {
   "text": "[12,5,1,2,1,1,2,1,4,1,1,1,0,0,1,3,1,1,4,1,1,1,1,0,0]"
  },
  {
   "text": "[2,1,0,1,1,7,1,5,2,1,1,1,2,1,0,0,1,0,0,1,1,0,1,1,0,2,1,0,1,0]"
  },
  {
   "text": "[1,1,1,3,1,1,9,1,7,4,3,2,1,2,1,0,2,1,1,6,3,2,1,2,1,5,1,2,1,1,0,2,1,0,0]"
  },
  {
   "text": "[1,6,2,1,1,2,1,27,1,25,1,4,3,2,1,1,18,1,16,10,9,1,7,1,5,4,3,1,1,5,1,3,1,1,0,4,1,2,1,0]"
  },
  {
   "hash": "10kn9ps.scmxb5",
   "text": "[1,1,4,1,2,1,4,3,1,1,12,1,3,2,1,1,6,1,4,2,1,1,69,1,28,3,1,1, … (50,000 values)"
  },
  {
   "hash": "1soz29p.1vkhlxm",
   "text": "[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, … (50,000 values)"
  },
  {
   "hash": "15qejsh.f21mw7",
   "text": "[49999,49998,49997,49996,49995,49994,49993,49992,49991, … (50,000 values)"
  },
  {
   "hash": "1soz29p.1vkhlxm",
   "text": "[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, … (50,000 values)"
  }
 ]
},
({
  valid(h) {
    if (h.length < 1 || h.length > 50000) return "There must be from 1 to 50,000 buildings.";
    return h.some((x) => x < 1 || x > 1000) ? "Every height must be from 1 to 1,000." : null;
  },
  slow(h) { if (h.length > 3000) return undefined; return h.map((x, i) => { for (let j = i + 1; j < h.length; j++) if (h[j] > x) return j - i; return 0; }); },
  tests(random) {
    const r = random(705), n = 50000;
    return [
      ["One building", [5]], ["Two, going up", [1, 2]], ["Two, going down", [2, 1]], ["Same heights", [4, 4, 4, 4]], ["Always up", [1, 2, 3, 4, 5]], ["Always down", [5, 4, 3, 2, 1]], ["The last one blocks everyone", [5, 4, 3, 2, 9]], ["The first one is the tallest", [9, 1, 5, 2, 6]], ["Equal ones wait together", [3, 3, 3, 4]], ["Zigzag", [2, 5, 1, 4, 3, 6]],
      ...Array.from({ length: 8 }, (_, i) => [`Random, ${5 + 5 * i} buildings`, r.ints(5 + 5 * i, 1, 30)]),
      ["Random, 50,000 buildings", () => [random(23).ints(n, 1, 1000)]], ["50,000 buildings, going down", () => [Array.from({ length: n }, (_, i) => 1000 - Math.floor(i / 50))]], ["50,000 equal buildings, then a tall one", () => [[...new Array(n - 1).fill(7), 8]]], ["50,000 equal buildings", () => [new Array(n).fill(7)]],
    ];
  },
  growth: { note: "Here n is the number of buildings, and all but the last one have the same height.", sizes: [250, 500, 1000, 2000, 4000], args: (n) => [[...new Array(n - 1).fill(5), 6]] },
}),
{"ref":[750,1500,3000,6000,12000],"fast":"n"});

(root.PROBLEMS = root.PROBLEMS || {})[3] = list;
})(typeof self !== "undefined" ? self : globalThis);

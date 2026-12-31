---
chapter: 7
title: Non-Comparative Sorting
---

Every sort so far worked by comparing items, and comparison sorts can't beat O(n log n). The sorts in this chapter never compare two items. Instead they use each item's **key** to decide where it goes. First you'll meet the data structure built around keys, the dictionary. Then you'll build bucket sort, counting sort and radix sort, the sort that rescued the 1890 U.S. census.

# Lesson: Dictionaries

Index data by anything, not just by position.

## Exercise: Keys and values
id: c7-dict-adt

An array is indexed by integers: item 0, item 1, item 2. A **dictionary** lets you index by any object: a course code, a name, a phone number. Dictionaries go by other names too: **maps** (Java's name for them), **symbol tables** and **keyed tables**.

- The object you look up by is the **key**.
- The object you get back is the **value**.
- Each key appears once, and gives back one value.

The simplest way to build one: a small class that holds a key and a value, stored in any structure you already know. Here it's an unsorted `ArrayList` of `Entry` objects.

:::tip Using an ArrayList
An `ArrayList` is Java's growing array, the "dynamic array" from Chapter 2. `entries.size()` says how many items it has, `entries.get(i)` reads the one at index `i`, and `entries.add(x)` puts `x` at the end.
:::

### Step 1
Complete `find(key)`: the index of the entry whose key is `key`, or `-1` if there isn't one.

```hint
Loop over the indexes, and compare strings with `equals`: `if (entries.get(i).key.equals(key)) { return i; }`.
```


```test
forbid("HashMap", "TreeMap", ".indexOf", ".contains");
const start = 'ListDictionary d = new ListDictionary(); d.entries.add(new Entry("CS 201", "Data Structures")); d.entries.add(new Entry("CS 101", "Programming Concepts")); d.entries.add(new Entry("MATH 101", "Calculus I"));';
given(start, "adding entries for CS 201, CS 101 and MATH 101, in that order");
check('d.find("CS 201")', 0);
check('d.find("CS 101")', 1);
check('d.find("MATH 101")', 2);
check('d.find("ART 1")', -1);
check('d.find(new String("CS 101"))', 1, "`find` should compare keys with `equals`, not `==`. Two strings can hold the same letters and still be different objects.");
check('new ListDictionary().find("CS 201")', -1);
```

### Step 2
Complete `get(key)`: return the value stored with `key`. If the key isn't there, throw a `RuntimeException`.

```hint
`int i = find(key);`. If it's `-1`, `throw new RuntimeException("No such key: " + key);`. Otherwise return `entries.get(i).value`.
```


```test
given('ListDictionary d = new ListDictionary(); d.entries.add(new Entry("CS 201", "Data Structures")); d.entries.add(new Entry("CS 101", "Programming Concepts"));', "adding entries for CS 201 and CS 101");
check('d.get("CS 101")', "Programming Concepts");
check('d.get("CS 201")', "Data Structures");
throws('d.get("ART 1")', "RuntimeException");
```

### Step 3
Complete `put(key, value)`. If the key is already there, replace its value. Otherwise add a new `Entry` at the end. A key must never appear twice.

```hint
Use `find` again. If the key is there, `entries.get(i).value = value;`. Otherwise, `entries.add(new Entry(key, value));`.
```


```test
given('ListDictionary d = new ListDictionary(); d.put("CS 201", "Data Structures"); d.put("CS 101", "Programming Concepts");');
check("d.size()", 2);
also('d.put("CS 201", "Data Structures and Algorithms");', 'putting "CS 201" again with a new value');
check("d.size()", 2);
check('d.get("CS 201")', "Data Structures and Algorithms");
check('d.get("CS 101")', "Programming Concepts");
```

How fast is it? `put` and `get` both search the whole list, so both are O(n). Here are three ways to store the entries:

| Stored in | add | look up |
|---|---|---|
| linked list | O(1) | O(n) |
| unsorted array | O(n) | O(n) |
| sorted array | O(n) | O(log n) |

(The linked list's O(1) add assumes you don't check for the key first. The unsorted array's O(n) is for growing it.) No single one is fast at both. You'll see how in Chapter 16.

```starter
import java.util.*;

// One key-value pair
class Entry {
    String key;
    String value;

    Entry(String key, String value) {
        this.key = key;
        this.value = value;
    }
}

// A dictionary stored as an unsorted list of entries
class ListDictionary {
    ArrayList<Entry> entries = new ArrayList<>();

    // The index of the entry with this key, or -1
    int find(String key) {
        // Step 1

        return -1;
    }

    // The value for key
    String get(String key) {
        // Step 2: throw a RuntimeException if the key isn't there
        return null;
    }

    // Add key with value, or replace its value if it's already there
    void put(String key, String value) {
        // Step 3

    }

    int size() {
        return entries.size();
    }
}

public class Main {
    public static void main(String[] args) {
        ListDictionary catalog = new ListDictionary();
        catalog.put("CS 201", "Data Structures");
        catalog.put("CS 101", "Programming Concepts");
        catalog.put("CS 201", "Data Structures and Algorithms");
        System.out.println(catalog.size());    // 2: the second put replaced a value
        if (catalog.find("CS 201") != -1) {
            System.out.println(catalog.get("CS 201"));
        }
    }
}
```

```solution
import java.util.*;

// One key-value pair
class Entry {
    String key;
    String value;

    Entry(String key, String value) {
        this.key = key;
        this.value = value;
    }
}

// A dictionary stored as an unsorted list of entries
class ListDictionary {
    ArrayList<Entry> entries = new ArrayList<>();

    // The index of the entry with this key, or -1
    int find(String key) {
        for (int i = 0; i < entries.size(); i++) {
            if (entries.get(i).key.equals(key)) {
                return i;
            }
        }
        return -1;
    }

    // The value for key
    String get(String key) {
        int i = find(key);
        if (i == -1) {
            throw new RuntimeException("No such key: " + key);
        }
        return entries.get(i).value;
    }

    // Add key with value, or replace its value if it's already there
    void put(String key, String value) {
        int i = find(key);
        if (i == -1) {
            entries.add(new Entry(key, value));
        } else {
            entries.get(i).value = value;
        }
    }

    int size() {
        return entries.size();
    }
}

public class Main {
    public static void main(String[] args) {
        ListDictionary catalog = new ListDictionary();
        catalog.put("CS 201", "Data Structures");
        catalog.put("CS 101", "Programming Concepts");
        catalog.put("CS 201", "Data Structures and Algorithms");
        System.out.println(catalog.size());    // 2: the second put replaced a value
        if (catalog.find("CS 201") != -1) {
            System.out.println(catalog.get("CS 201"));
        }
    }
}
```

## Exercise: A sorted dictionary
id: c7-sorted-dict
viz: array

Keep the keys **sorted**, and looking one up becomes a binary search: O(log n). This version stores two arrays side by side: `keys[i]` goes with `values[i]`. Only the first `count` slots are in use.

The price is paid when adding. A new key has to go in its sorted place, so everything after it shifts one place right, in *both* arrays: O(n).

:::tip Comparing strings
`<` and `>` don't work on strings. `a.compareTo(b)` returns a negative number if `a` comes first alphabetically, 0 if they're equal, and a positive number if `b` comes first.
:::

### Step 1
Complete `position(key)` with binary search: the index of `key` in `keys` if it's there, or the index where it would go if it isn't. It's `position` from Chapter 5, with strings.

```hint
On each pass: `int c = keys[mid].compareTo(key);`. If `c == 0`, return `mid`. If `c < 0`, the key is to the right: `low = mid + 1;`. Otherwise `high = mid - 1;`. After the loop, return `low`.
```


```test
forbid("Arrays", "HashMap", "TreeMap");
const start = 'PhoneBook d = new PhoneBook(10); String[] names = {"Ana", "Kim", "Mo", "Zed"}; int[] numbers = {4302, 4127, 4410, 4999}; for (int i = 0; i < 4; i++) { d.keys[i] = names[i]; d.values[i] = numbers[i]; } d.count = 4;';
given(start, "filling `d` with Ana, Kim, Mo and Zed");
for (const [k, want] of [["Kim", 1], ["Ana", 0], ["Zed", 3], ["Bo", 1], ["Al", 0], ["Zz", 4], ["Lee", 2]]) check(`d.position("${k}")`, want);
given('PhoneBook d = new PhoneBook(1000); for (int i = 0; i < 1000; i++) { d.keys[i] = "k" + (1000 + i); } d.count = 1000;', "filling `d` with 1000 keys");
const n = steps('d.position("k1777")');
expect(n <= 90, "Finding a key among 1000 took too many steps. Binary search needs about 10 looks.");
```

### Step 2
Complete `get(key)`. Use `position`, then check that the key really is at that position. If it isn't (or the position is past the end), throw a `RuntimeException`.

```hint
`int i = position(key);`, then `if (i == count || !keys[i].equals(key)) { throw … }`. Check `i == count` first, because there's no key at that index.
```


```test
const start = 'PhoneBook d = new PhoneBook(10); String[] names = {"Ana", "Kim", "Mo", "Zed"}; int[] numbers = {4302, 4127, 4410, 4999}; for (int i = 0; i < 4; i++) { d.keys[i] = names[i]; d.values[i] = numbers[i]; } d.count = 4;';
given(start, "filling `d` with Ana 4302, Kim 4127, Mo 4410 and Zed 4999");
check('d.get("Kim")', 4127);
check('d.get("Zed")', 4999);
check('d.get("Ana")', 4302);
throws('d.get("Bo")', "RuntimeException");
throws('d.get("Zz")', "RuntimeException");
throws('new PhoneBook(3).get("Ana")', "RuntimeException");
```

### Step 3
Complete `put(key, value)`. If the key is there, replace its value. Otherwise make room at `position(key)` in **both** arrays: shift everything from the position onward one place right, working from the end, and put the new key and value in the gap. Add 1 to `count`. (You can assume there's a free slot.)

```hint
`for (int j = count; j > i; j--)`: `keys[j] = keys[j - 1];` and `values[j] = values[j - 1];`. Then store both at index `i`.
```


```test
forbid("Arrays", "System.arraycopy");
given('PhoneBook d = new PhoneBook(6); d.put("Mo", 4410); d.put("Ana", 4302); d.put("Zed", 4999); d.put("Kim", 4127);', "putting Mo, Ana, Zed and Kim");
check("d.count", 4);
check("d.keys", ["Ana", "Kim", "Mo", "Zed", null, null]);
check("d.values", [4302, 4127, 4410, 4999, 0, 0]);
also('d.put("Ana", 4303);', "putting Ana again");
check("d.count", 4);
check("d.values", [4303, 4127, 4410, 4999, 0, 0]);
also('d.put("Al", 4000);', "putting Al");
check("d.keys", ["Al", "Ana", "Kim", "Mo", "Zed", null]);
check("d.values", [4000, 4303, 4127, 4410, 4999, 0]);
```

```starter
// A dictionary as two arrays sorted by key: keys[i] goes with values[i]
class PhoneBook {
    String[] keys;
    int[] values;
    int count = 0;

    PhoneBook(int capacity) {
        keys = new String[capacity];
        values = new int[capacity];
    }

    // The index of key in keys, or where it would go
    int position(String key) {
        // Step 1: binary search
        return 0;
    }

    int get(String key) {
        // Step 2
        return 0;
    }

    void put(String key, int value) {
        // Step 3: replace, or make room at position(key) in both arrays

    }
}

public class Main {
    public static void main(String[] args) {
        PhoneBook phone = new PhoneBook(6);
        phone.put("Mo", 4410);
        Viz.draw("put Mo");
        phone.put("Ana", 4302);
        Viz.draw("put Ana");
        phone.put("Zed", 4999);
        Viz.draw("put Zed");
        phone.put("Kim", 4127);
        Viz.draw("put Kim");
    }
}
```

```solution
// A dictionary as two arrays sorted by key: keys[i] goes with values[i]
class PhoneBook {
    String[] keys;
    int[] values;
    int count = 0;

    PhoneBook(int capacity) {
        keys = new String[capacity];
        values = new int[capacity];
    }

    // The index of key in keys, or where it would go
    int position(String key) {
        int low = 0;
        int high = count - 1;
        while (low <= high) {
            int mid = (low + high) / 2;
            int c = keys[mid].compareTo(key);
            if (c == 0) {
                return mid;
            } else if (c < 0) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low;
    }

    int get(String key) {
        int i = position(key);
        if (i == count || !keys[i].equals(key)) {
            throw new RuntimeException("No such key: " + key);
        }
        return values[i];
    }

    void put(String key, int value) {
        int i = position(key);
        if (i < count && keys[i].equals(key)) {
            values[i] = value;
            return;
        }
        for (int j = count; j > i; j--) {
            keys[j] = keys[j - 1];
            values[j] = values[j - 1];
        }
        keys[i] = key;
        values[i] = value;
        count++;
    }
}

public class Main {
    public static void main(String[] args) {
        PhoneBook phone = new PhoneBook(6);
        phone.put("Mo", 4410);
        Viz.draw("put Mo");
        phone.put("Ana", 4302);
        Viz.draw("put Ana");
        phone.put("Zed", 4999);
        Viz.draw("put Zed");
        phone.put("Kim", 4127);
        Viz.draw("put Kim");
    }
}
```

## Exercise: Counting with a dictionary
id: c7-word-count

Now use Java's built-in dictionary, `HashMap`. It's a **hash table**, so putting, getting and checking for a key all take O(1) time on average. You'll see how that's possible in Chapter 16. For now, put it to work.

```java
// words are the keys, counts the values
HashMap<String, Integer> counts =
        new HashMap<>();
counts.put("the", 1);
counts.put("the", counts.get("the") + 1);

// a default for a missing key
counts.getOrDefault("cat", 0);    // 0

// loop over the keys
for (String word : counts.keySet()) {
    System.out.println(word + " "
            + counts.get(word));
}
```

`counts.containsKey(word)` tells you whether a key is there. A plain `get` on a missing key returns `null`.

### Step 1
Complete `countWords(text)`: a map from each word in `text` to how many times it appears. The starter already makes the words lowercase, so "The" and "the" count together, and splits them.

```hint
For each word, one line is enough: `counts.put(word, counts.getOrDefault(word, 0) + 1);`.
```


```test
check('countWords("the cat saw the dog")', { the: 2, cat: 1, saw: 1, dog: 1 });
check('countWords("Go go GO")', { go: 3 });
check('countWords("one")', { one: 1 });
```

### Step 2
Complete `mostCommon(counts)`: the word with the highest count. If two words tie, return the one that comes first alphabetically.

```hint
Loop over `counts.keySet()`, keeping `best`. A word is better if its count is higher, or if the counts are equal and `word.compareTo(best) < 0`. Start with `best = null` and take the first word you see.
```


```test
forbid("Collections");
const most = (o, want, why) => { given(`HashMap<String, Integer> counts = new HashMap<>(); ${Object.entries(o).map(([k, v]) => `counts.put("${k}", ${v});`).join(" ")}`); check("mostCommon(counts)", want, why); };
most({ the: 2, cat: 1, saw: 1 }, "the");
most({ b: 3, a: 3, c: 1 }, "a", "With counts a = 3, b = 3 and c = 1, `mostCommon` should return \"a\": on a tie, return the word that comes first alphabetically.");
most({ zoo: 200, ant: 200, bee: 1 }, "ant");
most({ solo: 1 }, "solo");
check('mostCommon(countWords("to be or not to be that is the question to ask"))', "to");
```

### Step 3
A map's values can be lists. Complete `groupByLength(words)`: a map from each word length to the list of words with that length, in the order they appear.

```hint
For each word, get its length. If `!groups.containsKey(length)`, put a `new ArrayList<>()` there first. Then `groups.get(length).add(word);`.
```


```test
check('groupByLength(new String[]{"ox", "cat", "be", "dog", "a"})', { 2: ["ox", "be"], 3: ["cat", "dog"], 1: ["a"] });
check('groupByLength(new String[]{})', {});
```

A map of lists, one list for each key, is a set of **buckets**. That idea is the next lesson's sort.

```starter
import java.util.*;

public class Main {

    // How many times each (lowercased) word appears
    static HashMap<String, Integer> countWords(String text) {
        HashMap<String, Integer> counts = new HashMap<>();
        for (String word : text.toLowerCase().split(" ")) {
            // Step 1

        }
        return counts;
    }

    // The word with the highest count. On a tie, the alphabetically first.
    static String mostCommon(HashMap<String, Integer> counts) {
        String best = null;
        // Step 2

        return best;
    }

    // Word length -> list of words with that length, in order
    static HashMap<Integer, ArrayList<String>> groupByLength(String[] words) {
        HashMap<Integer, ArrayList<String>> groups = new HashMap<>();
        // Step 3

        return groups;
    }

    public static void main(String[] args) {
        String line = "it was the best of times it was the worst of times";
        HashMap<String, Integer> counts = countWords(line);
        System.out.println(counts);
        System.out.println("most common: " + mostCommon(counts));
        System.out.println(groupByLength(line.split(" ")));
    }
}
```

```solution
import java.util.*;

public class Main {

    // How many times each (lowercased) word appears
    static HashMap<String, Integer> countWords(String text) {
        HashMap<String, Integer> counts = new HashMap<>();
        for (String word : text.toLowerCase().split(" ")) {
            counts.put(word, counts.getOrDefault(word, 0) + 1);
        }
        return counts;
    }

    // The word with the highest count. On a tie, the alphabetically first.
    static String mostCommon(HashMap<String, Integer> counts) {
        String best = null;
        for (String word : counts.keySet()) {
            if (best == null) {
                best = word;
                continue;
            }
            int count = counts.get(word);
            int most = counts.get(best);
            if (count > most || (count == most && word.compareTo(best) < 0)) {
                best = word;
            }
        }
        return best;
    }

    // Word length -> list of words with that length, in order
    static HashMap<Integer, ArrayList<String>> groupByLength(String[] words) {
        HashMap<Integer, ArrayList<String>> groups = new HashMap<>();
        for (String word : words) {
            int length = word.length();
            if (!groups.containsKey(length)) {
                groups.put(length, new ArrayList<>());
            }
            groups.get(length).add(word);
        }
        return groups;
    }

    public static void main(String[] args) {
        String line = "it was the best of times it was the worst of times";
        HashMap<String, Integer> counts = countWords(line);
        System.out.println(counts);
        System.out.println("most common: " + mostCommon(counts));
        System.out.println(groupByLength(line.split(" ")));
    }
}
```

## Quiz: Dictionaries
id: c7-quiz-dict

### Question
In a phone book that maps names to phone numbers, what is the **key**?
- [x] The name
- [ ] The phone number
- [ ] The position in the book
- [ ] The whole entry
> You look up by the key (the name) and get back the value (the number).

### Question
A dictionary is stored in a **sorted** array. How long do looking up and adding take?
- [ ] O(1) and O(1)
- [x] O(log n) and O(n)
- [ ] O(n) and O(log n)
- [ ] O(n) and O(n)
> Binary search finds a key in O(log n). Adding a key means shifting everything after it: O(n).

### Question
How does a database differ from a dictionary?
- [ ] A database can't be searched
- [ ] A dictionary can only hold numbers
- [x] A database may look records up by several keys and return several results
- [ ] There's no difference
> A dictionary has one key, and each key gives one value. A database might find students by ID, by name or by age, and one query can match many records.

### Question
In Java, what does `map.get("xyz")` do when `"xyz"` isn't a key in a `HashMap` called `map`?
- [x] Returns `null`
- [ ] Returns 0
- [ ] Throws an exception
- [ ] Adds `"xyz"` with the value `null`
> Use `map.containsKey("xyz")` to check first, or `map.getOrDefault("xyz", 0)` to get a default instead.

# Lesson: Bucket sort

Sort without comparing: use the key to pick a bucket.

## Exercise: One bucket per key
id: c7-bucket-sort
viz: array

**Bucket sort** is **non-comparative**: it never compares two items. Instead it uses each item's key, a small whole number, to put the item in a **bucket**, one bucket for each possible key. Then it empties the buckets, in order, back into the array. Since the buckets are in key order, so is the result.

```pseudo
BUCKET-SORT(A, minKey, maxKey)
  for k ← minKey to maxKey
    bucket[k] ← new empty queue
  for each item x in A
    enqueue x in bucket[x]
  j ← 0
  for k ← minKey to maxKey
    while bucket[k] isn't empty
      A[j] ← dequeue from bucket[k]
      j ← j + 1
```

Each bucket is a queue, first in, first out, so items with the same key come out in the order they went in. That makes bucket sort **stable**.

In Java, a bucket can be an `ArrayList`: `add` puts an item at the back, and a `for` loop reads from the front. Indexes start at 0, so the bucket for key `k` is `buckets.get(k - minKey)`.

:::tip A list of lists
`ArrayList<ArrayList<Integer>>` is a list whose items are themselves lists of integers. The helper `emptyBuckets(count)` makes one with `count` separate empty buckets. `buckets.get(2).add(7)` puts a 7 in bucket 2.
:::

### Step 1
Complete `scatter(a, minKey, maxKey)`: make one empty bucket per key from `minKey` to `maxKey`, put each item in its bucket, and return the buckets.

```hint
There are `maxKey - minKey + 1` buckets. For each `x` in `a`: `buckets.get(x - minKey).add(x);`.
```


```test
forbid("Arrays.sort", "Collections", "Math.min", "Math.max");
check("scatter(new int[]{3, 1, 4, 1, 5}, 1, 5)", [[1, 1], [], [3], [4], [5]]);
check("scatter(new int[]{12, 10, 12}, 10, 13)", [[10], [], [12, 12], []], "`scatter(new int[]{12, 10, 12}, 10, 13)` should give 4 buckets, for keys 10 to 13: [[10], [], [12, 12], []]. The bucket for key k is `buckets.get(k - minKey)`.");
check("scatter(new int[]{}, 0, 2)", [[], [], []]);
```

### Step 2
Complete `gather(buckets, a)`: copy the items from the buckets, bucket by bucket, back into `a`, starting at index 0. `bucketSort` (already written) uses `scatter` and then `gather`.

```hint
Keep `int j = 0;`. Two loops: `for (ArrayList<Integer> bucket : buckets)`, and inside it `for (int x : bucket)`, with `a[j] = x;` and `j++;`.
```


```test
forbid("Arrays.sort", "Collections", "Math.min", "Math.max");
for (const [c, lo, hi] of [[[3, 1, 4, 1, 5, 9, 2, 6], 1, 9], [[7], 7, 7], [[], 0, 3], [[2, 0, 2, 1, 0], 0, 2], [[15, 11, 13, 11], 10, 15]]) checkSort("bucketSort", [c], () => `bucketSort(a, ${lo}, ${hi});`);
```

### Step 3
Bucket sort shines when items are records with small keys. Complete `sortByYear(students)`: each `Student` has a `name` and a `year` from 1 to 4. Rearrange the array so it's sorted by year, with students in the same year kept in their original order. The starter has already made four empty buckets.

```hint
The bucket for a student is `buckets.get(student.year - 1)`. Scatter all the students, then gather them back into `students`.
```


```test
given('Student[] s = {new Student("Ana", 3), new Student("Ben", 1), new Student("Cho", 4), new Student("Dev", 1), new Student("Eve", 3), new Student("Fay", 2)}; sortByYear(s);', "sorting Ana 3, Ben 1, Cho 4, Dev 1, Eve 3, Fay 2 by year");
const got = range(6).map((i) => call(`s[${i}].name`)).join(", ");
expect(got === "Ben, Dev, Fay, Ana, Eve, Cho", `\`sortByYear\` should give Ben and Dev (year 1), Fay (2), Ana and Eve (3), then Cho (4). Students in the same year stay in their original order. Got ${got}.`);
```

```starter
import java.util.*;

class Student {
    String name;
    int year;

    Student(String name, int year) {
        this.name = name;
        this.year = year;
    }
}

public class Main {

    // count empty buckets
    static ArrayList<ArrayList<Integer>> emptyBuckets(int count) {
        ArrayList<ArrayList<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            buckets.add(new ArrayList<>());
        }
        return buckets;
    }

    // One bucket per key from minKey to maxKey. Each item goes in its key's bucket.
    static ArrayList<ArrayList<Integer>> scatter(int[] a, int minKey, int maxKey) {
        // Step 1
        return emptyBuckets(0);
    }

    // Copy the items, bucket by bucket, back into a
    static void gather(ArrayList<ArrayList<Integer>> buckets, int[] a) {
        // Step 2

    }

    static void bucketSort(int[] a, int minKey, int maxKey) {
        ArrayList<ArrayList<Integer>> buckets = scatter(a, minKey, maxKey);
        Viz.draw("scattered");
        gather(buckets, a);
        Viz.draw("gathered");
    }

    // Sort by year, 1 to 4, keeping ties in order
    static void sortByYear(Student[] students) {
        ArrayList<ArrayList<Student>> buckets = new ArrayList<>();
        for (int year = 1; year <= 4; year++) {
            buckets.add(new ArrayList<>());
        }
        // Step 3: scatter, then gather

    }

    public static void main(String[] args) {
        System.out.println(scatter(new int[]{3, 1, 4, 1, 5}, 1, 5));
        int[] data = {3, 1, 4, 1, 5, 9, 2, 6};
        bucketSort(data, 1, 9);
        System.out.println(Arrays.toString(data));
    }
}
```

```solution
import java.util.*;

class Student {
    String name;
    int year;

    Student(String name, int year) {
        this.name = name;
        this.year = year;
    }
}

public class Main {

    // count empty buckets
    static ArrayList<ArrayList<Integer>> emptyBuckets(int count) {
        ArrayList<ArrayList<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            buckets.add(new ArrayList<>());
        }
        return buckets;
    }

    // One bucket per key from minKey to maxKey. Each item goes in its key's bucket.
    static ArrayList<ArrayList<Integer>> scatter(int[] a, int minKey, int maxKey) {
        ArrayList<ArrayList<Integer>> buckets = emptyBuckets(maxKey - minKey + 1);
        for (int x : a) {
            buckets.get(x - minKey).add(x);
        }
        return buckets;
    }

    // Copy the items, bucket by bucket, back into a
    static void gather(ArrayList<ArrayList<Integer>> buckets, int[] a) {
        int j = 0;
        for (ArrayList<Integer> bucket : buckets) {
            for (int x : bucket) {
                a[j] = x;
                j++;
            }
        }
    }

    static void bucketSort(int[] a, int minKey, int maxKey) {
        ArrayList<ArrayList<Integer>> buckets = scatter(a, minKey, maxKey);
        Viz.draw("scattered");
        gather(buckets, a);
        Viz.draw("gathered");
    }

    // Sort by year, 1 to 4, keeping ties in order
    static void sortByYear(Student[] students) {
        ArrayList<ArrayList<Student>> buckets = new ArrayList<>();
        for (int year = 1; year <= 4; year++) {
            buckets.add(new ArrayList<>());
        }
        for (Student s : students) {
            buckets.get(s.year - 1).add(s);
        }
        int j = 0;
        for (ArrayList<Student> bucket : buckets) {
            for (Student s : bucket) {
                students[j] = s;
                j++;
            }
        }
    }

    public static void main(String[] args) {
        System.out.println(scatter(new int[]{3, 1, 4, 1, 5}, 1, 5));
        int[] data = {3, 1, 4, 1, 5, 9, 2, 6};
        bucketSort(data, 1, 9);
        System.out.println(Arrays.toString(data));
    }
}
```

## Exercise: Buckets for ranges of keys
id: c7-bucket-ranges
viz: array

One bucket per key is fine for years 1 to 4. For 32-bit integers it would take 4,294,967,296 buckets! The fix: let each bucket hold a **range** of keys. With keys 0 to 19 and 4 buckets, each bucket takes 5 keys:

```output
bucket 0: keys  0 to  4
bucket 1: keys  5 to  9
bucket 2: keys 10 to 14
bucket 3: keys 15 to 19
```

Now a bucket can hold different keys in any order, so each bucket has to be **sorted** before the buckets are emptied back into the array. Insertion sort is a good choice: the buckets are small.

With keys from `low` to `high` and `count` buckets, each bucket is `width = (high - low) / count + 1` keys wide, and key `x` goes in bucket `(x - low) / width`.

### Step 1
Complete `fillBuckets(a, low, high, count)`: make `count` empty buckets and put each item in the bucket for its range. Return the buckets.

```hint
`int width = (high - low) / count + 1;`, then for each `x`: `buckets.get((x - low) / width).add(x);`.
```


```test
forbid("Arrays.sort", "Collections");
check("fillBuckets(new int[]{12, 3, 17, 8, 1, 14, 6, 19, 10, 4}, 0, 19, 4)", [[3, 1, 4], [8, 6], [12, 14, 10], [17, 19]]);
check("fillBuckets(new int[]{5, 0, 9}, 0, 9, 2)", [[0], [5, 9]], "With keys 0 to 9 and 2 buckets, each bucket is 5 keys wide: [[0], [5, 9]].");
check("fillBuckets(new int[]{100, 150, 199}, 100, 199, 10)", [[100], [], [], [], [], [150], [], [], [], [199]]);
```

### Step 2
Complete `bucketSort(a, low, high, count)`: fill the buckets, sort each one with `insertionSort` (given), then copy them back into `a` in order.

```hint
Inside the loop over the buckets, call `insertionSort(bucket);` first, then copy its items into `a` with a running index `j`.
```


```test
forbid("Arrays.sort", "Collections");
expect(uses("insertionSort", "bucketSort"), "Sort each bucket with `insertionSort`.");
for (const [c, lo, hi, k] of [[[12, 3, 17, 8, 1, 14, 6, 19, 10, 4], 0, 19, 4], [[5, 0, 9, 5], 0, 9, 2], [[], 0, 9, 3], [shuffled(50), 0, 49, 7]]) checkSort("bucketSort", [c], () => `bucketSort(a, ${lo}, ${hi}, ${k});`);
```

The chart sorts the same 200 shuffled keys with more and more buckets. With 1 bucket it's just insertion sort, O(n²). With b buckets each holds about n/b items, so sorting them costs about n²/b. The more buckets, the less sorting, but each bucket costs memory: O(n + b) auxiliary space.

```chart
{title: "200 items: comparisons vs. number of buckets", xlabel: "buckets", ylabel: "comparisons",
 x: range(1, 41),
 series: [{name: "your bucketSort", y: when(2, () => range(1, 41).map((b) => compares(() => fn("bucketSort")(shuffled(200), 0, 199, b))))}],
 note: "Doubling the buckets roughly halves the comparisons. With about n buckets, it's O(n)."}
```

```starter
import java.util.*;

public class Main {

    // count empty buckets
    static ArrayList<ArrayList<Integer>> emptyBuckets(int count) {
        ArrayList<ArrayList<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            buckets.add(new ArrayList<>());
        }
        return buckets;
    }

    // From Chapter 5, for a list
    static void insertionSort(ArrayList<Integer> list) {
        for (int i = 1; i < list.size(); i++) {
            int value = list.get(i);
            int j = i - 1;
            while (j >= 0 && list.get(j) > value) {
                list.set(j + 1, list.get(j));
                j--;
            }
            list.set(j + 1, value);
        }
    }

    // count buckets, each for an equal range of keys from low to high
    static ArrayList<ArrayList<Integer>> fillBuckets(int[] a, int low, int high, int count) {
        ArrayList<ArrayList<Integer>> buckets = emptyBuckets(count);
        // Step 1

        return buckets;
    }

    static void bucketSort(int[] a, int low, int high, int count) {
        ArrayList<ArrayList<Integer>> buckets = fillBuckets(a, low, high, count);
        Viz.draw("filled");
        // Step 2: sort each bucket, and copy it back into a

        Viz.draw("sorted and gathered");
    }

    public static void main(String[] args) {
        int[] data = {12, 3, 17, 8, 1, 14, 6, 19, 10, 4};
        bucketSort(data, 0, 19, 4);
        System.out.println(Arrays.toString(data));
    }
}
```

```solution
import java.util.*;

public class Main {

    // count empty buckets
    static ArrayList<ArrayList<Integer>> emptyBuckets(int count) {
        ArrayList<ArrayList<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            buckets.add(new ArrayList<>());
        }
        return buckets;
    }

    // From Chapter 5, for a list
    static void insertionSort(ArrayList<Integer> list) {
        for (int i = 1; i < list.size(); i++) {
            int value = list.get(i);
            int j = i - 1;
            while (j >= 0 && list.get(j) > value) {
                list.set(j + 1, list.get(j));
                j--;
            }
            list.set(j + 1, value);
        }
    }

    // count buckets, each for an equal range of keys from low to high
    static ArrayList<ArrayList<Integer>> fillBuckets(int[] a, int low, int high, int count) {
        ArrayList<ArrayList<Integer>> buckets = emptyBuckets(count);
        int width = (high - low) / count + 1;
        for (int x : a) {
            buckets.get((x - low) / width).add(x);
        }
        return buckets;
    }

    static void bucketSort(int[] a, int low, int high, int count) {
        ArrayList<ArrayList<Integer>> buckets = fillBuckets(a, low, high, count);
        Viz.draw("filled");
        int j = 0;
        for (ArrayList<Integer> bucket : buckets) {
            insertionSort(bucket);
            for (int x : bucket) {
                a[j] = x;
                j++;
            }
        }
        Viz.draw("sorted and gathered");
    }

    public static void main(String[] args) {
        int[] data = {12, 3, 17, 8, 1, 14, 6, 19, 10, 4};
        bucketSort(data, 0, 19, 4);
        System.out.println(Arrays.toString(data));
    }
}
```

## Exercise: Counting sort
id: c7-counting-sort
viz: array

**Counting sort** (also called *histogram sort*) is a bucket sort with no buckets at all. It scans the array once to **count** how many items have each key. From the counts it works out where each key's block of items **starts** in the sorted result. Then it drops every item straight into its place.

```output
values: 2 0 2 1 0 2
key:         0  1  2
counts:      2  1  3
starts:      0  2  3
result: 0 0 1 2 2 2
```

The starts are running totals: key `k` starts after all the items with smaller keys.

### Step 1
Complete `countKeys(a, maxKey)`: an array of `maxKey + 1` counts, where `count[k]` is how many items equal `k`. Keys go from 0 to `maxKey`.

```hint
A new `int[]` starts out full of zeros. For each `x` in `a`: `count[x]++;`.
```


```test
forbid("Arrays.sort", "Collections");
check("countKeys(new int[]{2, 0, 2, 1, 0, 2}, 2)", [2, 1, 3]);
check("countKeys(new int[]{4}, 5)", [0, 0, 0, 0, 1, 0]);
check("countKeys(new int[]{}, 2)", [0, 0, 0]);
```

### Step 2
Complete `starts(count)`: where each key's block starts. Key 0 starts at 0; each later key starts where the one before it started, plus that key's count.

```hint
`for (int k = 1; k < count.length; k++)`: `start[k] = start[k - 1] + count[k - 1];`.
```


```test
check("starts(new int[]{2, 1, 3})", [0, 2, 3]);
check("starts(new int[]{0, 0, 0, 1, 0})", [0, 0, 0, 0, 1]);
check("starts(new int[]{5})", [0]);
```

### Step 3
Complete `countingSort(a, maxKey)`, which returns a new sorted array. The starter makes `out` and `start`. For each item `x` **from left to right**, put it at `out[start[x]]` and add 1 to `start[x]`. Going left to right keeps it stable.

```hint
Two lines in a loop over `a`: `out[start[x]] = x;`, then `start[x]++;`.
```


```test
forbid("Arrays.sort", "Collections");
for (const [c, k] of [[[2, 0, 2, 1, 0, 2], 2], [[5, 3, 9, 3, 0], 9], [[], 3], [[1], 1]]) check(`countingSort(${ints(c)}, ${k})`, [...c].sort((x, y) => x - y));
const n = compares(() => fn("countingSort")([3, 1, 4, 1, 5, 9, 2, 6], 9));
expect(n === 0, `Counting sort compared items ${n} times. It should only use each key as an index.`);
```

Counting sort runs in O(n + k) time, where k is the number of possible keys, and needs O(n + k) extra space. It's the go-to sort when keys are small whole numbers, like ages, grades or exam scores.

```starter
import java.util.*;

public class Main {

    // count[k] = how many items equal k, for k from 0 to maxKey
    static int[] countKeys(int[] a, int maxKey) {
        int[] count = new int[maxKey + 1];
        // Step 1

        return count;
    }

    // Where each key's block starts in the sorted result
    static int[] starts(int[] count) {
        int[] start = new int[count.length];
        // Step 2

        return start;
    }

    static int[] countingSort(int[] a, int maxKey) {
        int[] out = new int[a.length];
        int[] start = starts(countKeys(a, maxKey));
        // Step 3

        Viz.draw("done");
        return out;
    }

    public static void main(String[] args) {
        int[] scores = {2, 0, 2, 1, 0, 2};
        System.out.println(Arrays.toString(countKeys(scores, 2)));            // [2, 1, 3]
        System.out.println(Arrays.toString(starts(countKeys(scores, 2))));    // [0, 2, 3]
        System.out.println(Arrays.toString(countingSort(scores, 2)));
    }
}
```

```solution
import java.util.*;

public class Main {

    // count[k] = how many items equal k, for k from 0 to maxKey
    static int[] countKeys(int[] a, int maxKey) {
        int[] count = new int[maxKey + 1];
        for (int x : a) {
            count[x]++;
        }
        return count;
    }

    // Where each key's block starts in the sorted result
    static int[] starts(int[] count) {
        int[] start = new int[count.length];
        for (int k = 1; k < count.length; k++) {
            start[k] = start[k - 1] + count[k - 1];
        }
        return start;
    }

    static int[] countingSort(int[] a, int maxKey) {
        int[] out = new int[a.length];
        int[] start = starts(countKeys(a, maxKey));
        for (int x : a) {
            out[start[x]] = x;
            start[x]++;
        }
        Viz.draw("done");
        return out;
    }

    public static void main(String[] args) {
        int[] scores = {2, 0, 2, 1, 0, 2};
        System.out.println(Arrays.toString(countKeys(scores, 2)));            // [2, 1, 3]
        System.out.println(Arrays.toString(starts(countKeys(scores, 2))));    // [0, 2, 3]
        System.out.println(Arrays.toString(countingSort(scores, 2)));
    }
}
```

## Quiz: Bucket sort
id: c7-quiz-bucket

### Question
What makes bucket sort **non-comparative**?
- [ ] It sorts without moving any items
- [x] It uses each item's key to choose a bucket, instead of comparing items with each other
- [ ] It only works on arrays that are already sorted
- [ ] It compares each item with the bucket's first item
> No item is ever compared with another, which is how it gets around the O(n log n) limit for comparison sorts.

### Question
Why are the buckets queues?
- [ ] Queues use less memory
- [ ] Queues sort their items automatically
- [x] Items come out in the order they went in, so equal keys keep their order: the sort is stable
- [ ] An `ArrayList` can't hold numbers
> First in, first out. That stability is exactly what radix sort, next lesson, depends on.

### Question
One bucket per possible key, for 32-bit integer keys. How many buckets is that?
- [ ] 32
- [ ] About 65,000
- [x] About 4.3 billion
- [ ] One per item
> 2³² = 4,294,967,296. That's why real bucket sorts give each bucket a range of keys.

### Question
When buckets hold ranges of keys, what extra step does bucket sort need?
- [ ] Merging the buckets
- [x] Sorting each bucket before emptying them
- [ ] Shuffling the array first
- [ ] Nothing extra
> A bucket for keys 0 to 4 might hold 3, 1, 4, which still needs sorting.

### Question
What is counting sort's running time for n items with keys from 0 to k?
- [ ] O(n log n)
- [ ] O(n²)
- [x] O(n + k)
- [ ] O(k log n)
> One pass to count (n), one over the counts (k), one to place the items (n).

# Lesson: Radix sort

Bucket sort, one digit at a time.

## Exercise: Radix sort
id: c7-radix
viz: array

The U.S. Constitution requires a census every 10 years. By hand, the 1880 census took most of a decade to tabulate, and the population kept growing. Herman Hollerith's answer, used for the 1890 census, was a machine that read punched cards with electricity, and the idea of sorting them one digit at a time. It finished the job in a fraction of the time, and Hollerith's company later became IBM.

**Radix sort** (from Hollerith, 1887) sorts by doing one bucket sort per digit of the key, with 10 buckets, one for each digit 0 to 9. It starts with the **least significant digit** (the ones) and works up to the most significant. It works because each pass is stable: after sorting on the tens, items with the same tens digit are still in ones-digit order from the pass before.

```output
start: 170  45  75  90 802  24   2  66
1s:    170  90 802   2  24  45  75  66
10s:   802   2  24  45  66 170  75  90
100s:    2  24  45  66  75  90 170 802
```

A number with k digits takes k passes, and each pass handles all n items: O(k × n) time.

### Step 1
Complete `digit(n, place)`: the digit of `n` at `place`, where `place` is 1 for the ones digit, 10 for the tens, 100 for the hundreds, and so on.

```hint
Divide by `place` to drop the lower digits, then `% 10` keeps the last one: `n / place % 10`.
```


```test
check("digit(802, 1)", 2);
check("digit(802, 10)", 0);
check("digit(802, 100)", 8);
check("digit(45, 100)", 0, "`digit(45, 100)` should be 0. A number with fewer digits has 0 in the higher places.");
check("digit(7, 1)", 7);
```

### Step 2
Complete `radixPass(a, place)`: one stable bucket sort on the digit at `place`. Put each item in the bucket for its digit, then copy the items back into `a`, bucket 0 first. Leave the `Viz.draw` between the two parts.

```hint
Scatter with `buckets.get(digit(x, place)).add(x);`. Gather with two loops and a running index, as in `gather`.
```


```test
forbid("Arrays.sort", "Collections");
check("int[] a = {170, 45, 75, 90, 802, 24, 2, 66}; radixPass(a, 1); a", [170, 90, 802, 2, 24, 45, 75, 66]);
check("int[] a = {170, 90, 802, 2, 24, 45, 75, 66}; radixPass(a, 10); a", [802, 2, 24, 45, 66, 170, 75, 90], "Sorting {170, 90, 802, 2, 24, 45, 75, 66} on the tens digit should give {802, 2, 24, 45, 66, 170, 75, 90}. Items with the same digit stay in the order they arrived.");
check("int[] a = {}; radixPass(a, 1); a", []);
```

### Step 3
Complete `radixSort(a)`. Find the largest value with a loop, then do passes with `place` = 1, 10, 100, … as long as `place <= largest`.

```hint
`for (int place = 1; place <= largest; place = place * 10) { radixPass(a, place); }`
```


```test
forbid("Arrays.sort", "Collections", "Math.max");
checkSort("radixSort", [[170, 45, 75, 90, 802, 24, 2, 66], [5, 3, 9], [0, 0, 1], [1000, 1, 10, 100], shuffled(60), [], [0]]);
```

```starter
import java.util.*;

public class Main {

    // count empty buckets
    static ArrayList<ArrayList<Integer>> emptyBuckets(int count) {
        ArrayList<ArrayList<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            buckets.add(new ArrayList<>());
        }
        return buckets;
    }

    // The digit of n at place (1 = ones, 10 = tens, 100 = hundreds, ...)
    static int digit(int n, int place) {
        // Step 1
        return 0;
    }

    // Stable bucket sort on the digit at place
    static void radixPass(int[] a, int place) {
        ArrayList<ArrayList<Integer>> buckets = emptyBuckets(10);
        // Step 2: put each item in the bucket for its digit

        Viz.draw("place " + place);
        // Step 2: then copy the buckets back into a

    }

    static void radixSort(int[] a) {
        // Step 3

    }

    public static void main(String[] args) {
        int[] data = {170, 45, 75, 90, 802, 24, 2, 66};
        radixSort(data);
        System.out.println(Arrays.toString(data));
    }
}
```

```solution
import java.util.*;

public class Main {

    // count empty buckets
    static ArrayList<ArrayList<Integer>> emptyBuckets(int count) {
        ArrayList<ArrayList<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            buckets.add(new ArrayList<>());
        }
        return buckets;
    }

    // The digit of n at place (1 = ones, 10 = tens, 100 = hundreds, ...)
    static int digit(int n, int place) {
        return n / place % 10;
    }

    // Stable bucket sort on the digit at place
    static void radixPass(int[] a, int place) {
        ArrayList<ArrayList<Integer>> buckets = emptyBuckets(10);
        for (int x : a) {
            buckets.get(digit(x, place)).add(x);
        }
        Viz.draw("place " + place);
        int j = 0;
        for (ArrayList<Integer> bucket : buckets) {
            for (int x : bucket) {
                a[j] = x;
                j++;
            }
        }
    }

    static void radixSort(int[] a) {
        int largest = 0;
        for (int x : a) {
            if (x > largest) {
                largest = x;
            }
        }
        for (int place = 1; place <= largest; place = place * 10) {
            radixPass(a, place);
        }
    }

    public static void main(String[] args) {
        int[] data = {170, 45, 75, 90, 802, 24, 2, 66};
        radixSort(data);
        System.out.println(Arrays.toString(data));
    }
}
```

## Exercise: Radix sort on letters
id: c7-radix-letters

A "digit" doesn't have to be 0 to 9. It's whatever one pass sorts on: a single bit (2 buckets), a group of 4 bits (16 buckets), or a letter (26 buckets). Here you'll radix sort airport codes, three capital letters each, one letter per pass, starting from the **last** letter.

:::tip Letters as numbers
In Java a `char` is really a number: `'A'` is 65, `'B'` is 66, and so on. So `ch - 'A'` turns `'A'` to `'Z'` into 0 to 25, a bucket number.
:::

### Step 1
Complete `letterPass(codes, pos)`: one stable pass with 26 buckets on the letter at index `pos` of each code. The starter makes the buckets.

```hint
The bucket for a code is `buckets.get(code.charAt(pos) - 'A')`. Scatter, then gather back into `codes`.
```


```test
forbid("Arrays.sort", "Collections");
check('String[] c = {"SMF", "LAX", "SFO", "JFK"}; letterPass(c, 2); c', ["SMF", "JFK", "SFO", "LAX"]);
check('String[] c = {"SMF", "SFO", "LAX"}; letterPass(c, 0); c', ["LAX", "SMF", "SFO"], "Sorting on the first letter, SMF and SFO both go in bucket S and must stay in the order they came in: LAX, SMF, SFO.");
```

### Step 2
Complete `sortCodes(codes)`: do a `letterPass` for each position, from the **last** letter to the first. All codes have the same length.

```hint
If the array is empty, return right away. Otherwise `for (int pos = codes[0].length() - 1; pos >= 0; pos--)`.
```


```test
forbid("Arrays.sort", "Collections");
check('String[] c = {"SMF", "LAX", "SFO", "JFK", "SEA", "LAS", "SAN"}; sortCodes(c); c', ["JFK", "LAS", "LAX", "SAN", "SEA", "SFO", "SMF"]);
check('String[] c = {"BB", "AB", "BA", "AA"}; sortCodes(c); c', ["AA", "AB", "BA", "BB"]);
check('String[] c = {}; sortCodes(c); c', []);
```

```starter
import java.util.*;

public class Main {

    // Stable bucket sort on the letter at index pos
    static void letterPass(String[] codes, int pos) {
        ArrayList<ArrayList<String>> buckets = new ArrayList<>();
        for (int i = 0; i < 26; i++) {
            buckets.add(new ArrayList<>());
        }
        // Step 1: scatter, then gather

    }

    // Radix sort codes of equal length, last letter first
    static void sortCodes(String[] codes) {
        // Step 2

    }

    public static void main(String[] args) {
        String[] codes = {"SMF", "LAX", "SFO", "JFK", "SEA", "LAS", "SAN"};
        sortCodes(codes);
        System.out.println(Arrays.toString(codes));
    }
}
```

```solution
import java.util.*;

public class Main {

    // Stable bucket sort on the letter at index pos
    static void letterPass(String[] codes, int pos) {
        ArrayList<ArrayList<String>> buckets = new ArrayList<>();
        for (int i = 0; i < 26; i++) {
            buckets.add(new ArrayList<>());
        }
        for (String code : codes) {
            buckets.get(code.charAt(pos) - 'A').add(code);
        }
        int j = 0;
        for (ArrayList<String> bucket : buckets) {
            for (String code : bucket) {
                codes[j] = code;
                j++;
            }
        }
    }

    // Radix sort codes of equal length, last letter first
    static void sortCodes(String[] codes) {
        if (codes.length == 0) {
            return;
        }
        for (int pos = codes[0].length() - 1; pos >= 0; pos--) {
            letterPass(codes, pos);
        }
    }

    public static void main(String[] args) {
        String[] codes = {"SMF", "LAX", "SFO", "JFK", "SEA", "LAS", "SAN"};
        sortCodes(codes);
        System.out.println(Arrays.toString(codes));
    }
}
```

## Quiz: Radix sort
id: c7-quiz-radix

### Question
LSD radix sort on base-10 numbers: which digit does the first pass use?
- [x] The ones digit
- [ ] The tens digit
- [ ] The most significant digit
- [ ] The largest digit in the array
> Least significant digit first, then tens, then hundreds. The last pass, on the most significant digit, decides the final order.

### Question
Why must each pass of radix sort be **stable**?
- [ ] So it uses less memory
- [x] So items that tie on this digit stay in the order the earlier passes put them in
- [ ] So it can run online
- [ ] Stability doesn't matter for radix sort
> After the tens pass, 802 and 2 both have tens digit 0. They must stay in ones-digit order, or the earlier pass's work is lost.

### Question
How many passes does radix sort make on 10-digit phone numbers?
- [ ] 1
- [x] 10
- [ ] log₂ n
- [ ] n
> One pass per digit of the key: k = 10.

### Question
What is radix sort's running time for n keys of k digits each?
- [ ] O(n log n)
- [x] O(k × n)
- [ ] O(n²)
- [ ] O(k + n²)
> Each of the k passes puts all n items into buckets and takes them out again.

### Question
Radix sort on binary keys, one bit at a time. How many buckets does each pass need?
- [x] 2
- [ ] 10
- [ ] 16
- [ ] 32
> A bit is 0 or 1. Taking 4 bits at a time would mean 2⁴ = 16 buckets, but a quarter as many passes.

### Question
Who invented radix sort, for what?
- [ ] Donald Knuth, for compilers
- [x] Herman Hollerith, for tabulating the 1890 U.S. census
- [ ] John von Neumann, for early computers
- [ ] Tony Hoare, for machine translation
> Hollerith's punched-card machines sorted one column at a time. His company later became IBM.

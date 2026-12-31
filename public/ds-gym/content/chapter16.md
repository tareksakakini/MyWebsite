---
chapter: 16
title: Hashing
---

An array finds the element at an index instantly: its memory address is just arithmetic on the index. But most keys, like names, aren't indexes. A balanced tree finds any key in O(log n), which is excellent, but can we get **O(1)**? Yes, most of the time, with a **hash function**: a method that turns a key straight into an array index. In this chapter you'll write hash functions, both classic ways of handling **collisions**, and then put Java's own hash tables, `HashSet` and `HashMap`, to work.

# Lesson: Hash functions

From a key to an index.

## Exercise: Hash functions
id: c16-hash-functions

A **hash table** is an array, and a **hash function** h tells you where each key goes: the entry with key k is stored at index h(k). To find it again, compute h(k) and look there. No searching.

```output
h("Curly") = 0    0  Curly
h("Larry") = 1    1  Larry
h("Shemp") = 4    2
h("Moe")   = 5    3
                  4  Shemp
                  5  Moe
```

A perfect function, with one key in every place, only exists when the possible keys are few and known ahead of time. Usually there are far more possible keys than places (every possible name, in a table of 100 places), so some keys must land on the same index. That's a **collision**: if h("Jesse") = 1 and h("James") = 1, both want place 1. The next two lessons are the two ways of dealing with it. First, the hash function itself.

The simplest one is the **remainder**: h(k) = k mod N, for a table of N places. In Java, `%` isn't quite right for this: `-7 % 10` is -7, which isn't an index. `Math.floorMod(-7, 10)` gives 3, which is.

### Step 1
Complete `bucketCounts(keys, n)`: an array of `n` counts, where count `i` says how many of the `keys` land in place `i` with h(k) = k mod n. It shows how evenly a hash function spreads the keys.

```hint
`for (int k : keys) { counts[Math.floorMod(k, n)]++; }`
```


```test
check("bucketCounts(new int[]{10, 20, 30, 41}, 10)", [3, 1, 0, 0, 0, 0, 0, 0, 0, 0]);
check("bucketCounts(new int[]{0, 1, 2, 3, 4, 5}, 3)", [2, 2, 2]);
check("bucketCounts(new int[]{}, 4)", [0, 0, 0, 0]);
check("bucketCounts(new int[]{7, 14, 21}, 7)", [3, 0, 0, 0, 0, 0, 0]);
check("bucketCounts(new int[]{-7, 3}, 10)", [0, 0, 0, 2, 0, 0, 0, 0, 0, 0], "-7 belongs in place 3: use `Math.floorMod(k, n)`, which never gives a negative index.");
```

### Step 2
Keys are often strings, so first turn the string into a number: its **hash code**. Adding up the letter codes is a bad idea: "listen" and "silent" have the same letters, so they'd always collide. Instead, let each letter's **position** matter. Start at 0, and for each character, multiply what you have by 31 and add the character's code:

```pseudo
code ← 0
for each character ch in the key:
    code ← 31 × code + (code of ch)
```

Complete `hashCodeOf(key)`. In Java, a `char` in arithmetic already counts as its code: `'a'` is 97. For longer strings the number gets too large for an `int` and **overflows**, which can even make it negative. That's fine: the same key still always gives the same number.

```hint
`for (int i = 0; i < key.length(); i++) { code = 31 * code + key.charAt(i); }`
```


```test
expect(!uses(".hashCode"), "Java's own `hashCode()` does the same thing, but here, write the loop yourself.");
check("hashCodeOf(\"\")", 0);
check("hashCodeOf(\"a\")", 97);
check("hashCodeOf(\"ab\")", 3105, "`hashCodeOf(\"ab\")` should be 31 × 97 + 98 = 3105.");
expect(call("hashCodeOf(\"listen\")") !== call("hashCodeOf(\"silent\")"), "\"listen\" and \"silent\" have the same letters, so adding the letter codes makes them collide. Multiply by 31 before adding each letter, so position matters.");
check("hashCodeOf(\"ba\")", 3135);
check("hashCodeOf(\"Pacman\")", -1911996504, "`hashCodeOf(\"Pacman\")` overflows, and should come out as -1911996504. Use an `int` for the code.");
```

### Step 3
Complete `index(key, n)`: the place for the string `key` in a table of `n` places. Compute its hash code, then bring it into the range from 0 to n − 1.

```hint
`return Math.floorMod(hashCodeOf(key), n);`
```


```test
check("index(\"a\", 10)", 7);
check("index(\"Pacman\", 10)", 6, "The hash code of \"Pacman\" is negative, so `%` would give -4. `Math.floorMod` gives 6.");
check("index(\"silent\", 11)", 6);
check("index(\"\", 3)", 0);
```

Now look at what the main program prints: the same 100 keys (10, 20, ..., 1000) in tables of different sizes.

```output
n = 10: fullest place has 100 keys
n = 11: fullest place has 10 keys
n = 100: fullest place has 10 keys
n = 101: fullest place has 1 keys
```

With 10 places, **every** key lands in place 0. With 100 places, only the 10 multiples of 10 are ever used. Real keys often have patterns like this (prices ending in 0, IDs that go up by 4, memory addresses that are multiples of 8), and a table size that shares a factor with the pattern wastes places. A **prime** table size shares a factor only with its own multiples, so N is often chosen to be prime: 11 and 101 spread the same keys out.

:::tip
Another method is **MAD** (multiply, add, divide): h(k) = ((a · k + b) mod p) mod N, where p is a prime larger than all the keys, and a and b are fixed numbers. It mixes the keys before they're brought into the range, which breaks up patterns.
:::

```starter
public class Main {

    static int[] bucketCounts(int[] keys, int n) {
        int[] counts = new int[n];
        // Step 1

        return counts;
    }

    static int hashCodeOf(String key) {
        int code = 0;
        // Step 2

        return code;
    }

    static int index(String key, int n) {
        // Step 3
        return 0;
    }

    static int largest(int[] values) {
        int best = 0;
        for (int v : values) {
            best = Math.max(best, v);
        }
        return best;
    }

    public static void main(String[] args) {
        int[] keys = new int[100];
        for (int i = 0; i < 100; i++) {
            keys[i] = 10 * (i + 1);    // 10, 20, ..., 1000
        }
        for (int n : new int[]{10, 11, 100, 101}) {
            System.out.println("n = " + n + ": fullest place has "
                    + largest(bucketCounts(keys, n)) + " keys");
        }
        System.out.println("Pacman goes to " + index("Pacman", 10));
    }
}
```

```solution
public class Main {

    static int[] bucketCounts(int[] keys, int n) {
        int[] counts = new int[n];
        for (int k : keys) {
            counts[Math.floorMod(k, n)]++;
        }
        return counts;
    }

    static int hashCodeOf(String key) {
        int code = 0;
        for (int i = 0; i < key.length(); i++) {
            code = 31 * code + key.charAt(i);
        }
        return code;
    }

    static int index(String key, int n) {
        return Math.floorMod(hashCodeOf(key), n);
    }

    static int largest(int[] values) {
        int best = 0;
        for (int v : values) {
            best = Math.max(best, v);
        }
        return best;
    }

    public static void main(String[] args) {
        int[] keys = new int[100];
        for (int i = 0; i < 100; i++) {
            keys[i] = 10 * (i + 1);    // 10, 20, ..., 1000
        }
        for (int n : new int[]{10, 11, 100, 101}) {
            System.out.println("n = " + n + ": fullest place has "
                    + largest(bucketCounts(keys, n)) + " keys");
        }
        System.out.println("Pacman goes to " + index("Pacman", 10));
    }
}
```

## Quiz: Hash functions
id: c16-quiz-hash

### Question
What does a hash function do?
- [ ] Sorts the keys
- [x] Turns a key into an index in the hash table's array
- [ ] Encrypts the data
- [ ] Finds the largest key
> To find a key, compute its index and look right there.

### Question
hash("Jesse") = 1 and hash("James") = 1. What's this called?
- [ ] A cluster
- [x] A collision
- [ ] A rehash
- [ ] A marker
> Two keys want the same place. Every real hash table has to deal with collisions.

### Question
With h(k) = k mod 10, which two keys collide?
- [ ] 13 and 31
- [x] 13 and 23
- [ ] 10 and 11
- [ ] 5 and 50
> Both leave remainder 3. (13 and 31 go to 3 and 1.)

### Question
Why is a hash table's size N usually a prime number?
- [ ] Prime numbers are faster to divide by
- [x] Keys often have patterns (all multiples of 10, say), and a size that shares a factor with the pattern leaves many places unused
- [ ] The table must have an odd number of places
- [ ] It makes collisions impossible
> Keys 10, 20, ..., 1000 all land in place 0 of a table with 10 places, but spread evenly over 11 places.

### Question
Why doesn't `hashCodeOf` just add up the letter codes?
- [ ] Adding is too slow
- [x] Words with the same letters in a different order (like "listen" and "silent") would always collide
- [ ] The total would be too big
- [ ] Letter codes can't be added
> Multiplying by 31 before each new letter makes the position of each letter count.

### Question
Can a good hash function avoid collisions entirely?
- [ ] Yes, always
- [x] Only in rare cases, when the possible keys are few and known ahead of time
- [ ] Yes, if the table size is prime
- [ ] Only for string keys
> If there are more possible keys than places, two keys must share a place. So the hash's real job is to spread keys out evenly.

# Lesson: Closed hashing

Collisions handled inside the array itself.

## Exercise: Linear probing
id: c16-linear-probing
viz: array

With **closed hashing** (also called **open addressing**), every entry lives in the array itself. The hash function only says where you **start** looking: the key's **home**. If that place is taken, go to the next one, and the next, wrapping from the end back to index 0, until you find an empty place. This is called **linear probing**.

Here, Zelda, Felix and Tetris are already in a table with 11 places, and Kirby has the same home as Zelda, place 4:

```output
4  Zelda    ← Kirby's home: taken
5  Felix    ← taken
6  Kirby    ← empty: store it here
7  Tetris
```

Kirby ends up in place 6, two places from its home. To **find** Kirby later, do the same walk: start at its home, and go on until you find it or reach an empty place (an empty place means it isn't in the table). If you get all the way around, the table is full.

`ProbingTable` stores each key in `keys`, and its value at the same index of `values`. An empty place has the key `null`. The given `hash(key)` returns the key's home, using Java's own `hashCode()`, which is the method you wrote in the last exercise.

### Step 1
Complete `put(key, value)`. Start at `int i = hash(key)`, and look at up to `keys.length` places. Each time around your loop, call the `Viz.draw` from the comment first. If place `i` is empty, store the key and the value there, add 1 to `count`, and return. If it already holds this key, just replace the value and return. Otherwise go to the next place, wrapping around: `i = (i + 1) % keys.length`. If you've tried all the places, `throw new RuntimeException("the table is full")`.

```hint
`for (int tries = 0; tries < keys.length; tries++) { ... }`, with the `throw` after the loop. Inside: `if (keys[i] == null) { keys[i] = key; values[i] = value; count++; return; }`, then `if (keys[i].equals(key)) { values[i] = value; return; }`, then move `i`.
```


```test
given("ProbingTable t = new ProbingTable(11); t.put(\"Zelda\", 1986); t.put(\"Felix\", 2012); t.put(\"Tetris\", 1984); t.put(\"Kirby\", 1992);", "adding Zelda, Felix, Tetris and Kirby to a table with 11 places");
check("t.keys", [null, null, null, null, "Zelda", "Felix", "Kirby", "Tetris", null, null, null], "After adding Zelda, Felix, Tetris and Kirby, the array `keys` isn't right. Kirby's home is place 4, but places 4 and 5 are taken, so it belongs in place 6.");
check("t.values[6]", 1992, "Kirby's value should be at the same index as its key.");
check("t.count", 4);
also("t.put(\"Kirby\", 2022);", "putting Kirby again, with a new value");
check("t.values[6]", 2022, "Putting a key that's already there should replace its value.");
check("t.count", 4, "Replacing a value doesn't add an entry: `count` should stay 4.");
given("ProbingTable w = new ProbingTable(5); w.put(\"c\", 1); w.put(\"h\", 2);", "adding \"c\" and \"h\" to a table with 5 places");
check("w.keys", ["h", null, null, null, "c"], "The home of both \"c\" and \"h\" is place 4, the last one. The search for a place for \"h\" should wrap around to place 0.");
throws("ProbingTable f = new ProbingTable(3); f.put(\"a\", 1); f.put(\"b\", 2); f.put(\"c\", 3); f.put(\"d\", 4)", "RuntimeException");
```

### Step 2
Complete `get(key)`: the same walk. If place `i` holds `key`, return its value. If place `i` is empty, the key isn't in the table: `throw new NoSuchElementException(key)`. If you've looked at all the places, throw it too.

```hint
The same loop as in `put`. When place `i` is empty, `break`, and put the `throw` after the loop. That covers both cases.
```


```test
given("ProbingTable t = new ProbingTable(11); t.put(\"Zelda\", 1986); t.put(\"Felix\", 2012); t.put(\"Tetris\", 1984); t.put(\"Kirby\", 1992);", "adding Zelda, Felix, Tetris and Kirby to a table with 11 places");
check("t.get(\"Kirby\")", 1992);
check("t.get(\"Zelda\")", 1986);
throws("t.get(\"Galaga\")", "NoSuchElementException");
given("ProbingTable f = new ProbingTable(3); f.put(\"a\", 10); f.put(\"b\", 20); f.put(\"c\", 30);", "filling a table with 3 places");
check("f.get(\"c\")", 30);
throws("f.get(\"d\")", "NoSuchElementException");
```

### Step 3
Removing is the tricky part. If `remove("Zelda")` just put `null` back in place 4, then `get("Kirby")` would start at place 4, see an empty place, and give up, even though Kirby is in place 6. The gap breaks the chain of places that led to Kirby.

The fix is to leave a **marker** (often called a **tombstone**): put the given `MARKER` there instead. It isn't `null`, so searches keep walking past it, and it isn't a real key, so it never matches. Complete `remove(key)`: find the key like `get` does, then replace it with `MARKER`, and subtract 1 from `count`. If the key isn't there, throw a `NoSuchElementException`.

```hint
The same walk as `get`. When `keys[i].equals(key)`: `keys[i] = MARKER; count--; return;`.
```


```test
given("ProbingTable t = new ProbingTable(11); t.put(\"Zelda\", 1986); t.put(\"Felix\", 2012); t.put(\"Tetris\", 1984); t.put(\"Kirby\", 1992); t.remove(\"Zelda\");", "adding Zelda, Felix, Tetris and Kirby, then removing Zelda");
check("t.keys[4]", "<deleted>", "After removing Zelda, place 4 should hold the `MARKER`.");
check("t.get(\"Kirby\")", 1992, "After removing Zelda, `get(\"Kirby\")` must still find Kirby: it starts at place 4, which should hold a marker (keep going), not `null` (give up).");
check("t.count", 3);
throws("t.get(\"Zelda\")", "NoSuchElementException");
throws("t.remove(\"Zelda\")", "NoSuchElementException");
```

Markers pile up as you remove things, and `put` here never reuses them. Real tables do reuse them, and clear them all out when the table is rebuilt, as in the next exercise.

```starter
import java.util.*;

class ProbingTable {
    // Marks a place where something was removed
    static final String MARKER = "<deleted>";

    String[] keys;
    int[] values;
    int count = 0;

    ProbingTable(int n) {
        keys = new String[n];
        values = new int[n];
    }

    // The key's home: the place where the search starts
    int hash(String key) {
        return Math.floorMod(key.hashCode(), keys.length);
    }

    void put(String key, int value) {
        int i = hash(key);
        // Step 1: loop over the places. Each time around, start with
        //     Viz.draw("put " + key + ": place " + i);
        // then store the entry, or move i to the next place.

    }

    int get(String key) {
        // Step 2
        return -1;
    }

    void remove(String key) {
        // Step 3

    }
}

public class Main {
    public static void main(String[] args) {
        ProbingTable games = new ProbingTable(11);
        games.put("Zelda", 1986);
        games.put("Felix", 2012);
        games.put("Tetris", 1984);
        games.put("Kirby", 1992);
        System.out.println("Kirby: " + games.get("Kirby"));
        games.remove("Zelda");
        Viz.draw("after removing Zelda");
        System.out.println("Kirby: " + games.get("Kirby"));
    }
}
```

```solution
import java.util.*;

class ProbingTable {
    // Marks a place where something was removed
    static final String MARKER = "<deleted>";

    String[] keys;
    int[] values;
    int count = 0;

    ProbingTable(int n) {
        keys = new String[n];
        values = new int[n];
    }

    // The key's home: the place where the search starts
    int hash(String key) {
        return Math.floorMod(key.hashCode(), keys.length);
    }

    void put(String key, int value) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            Viz.draw("put " + key + ": place " + i);
            if (keys[i] == null) {
                keys[i] = key;
                values[i] = value;
                count++;
                return;
            }
            if (keys[i].equals(key)) {
                values[i] = value;
                return;
            }
            i = (i + 1) % keys.length;
        }
        throw new RuntimeException("the table is full");
    }

    int get(String key) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                break;
            }
            if (keys[i].equals(key)) {
                return values[i];
            }
            i = (i + 1) % keys.length;
        }
        throw new NoSuchElementException(key);
    }

    void remove(String key) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                break;
            }
            if (keys[i].equals(key)) {
                keys[i] = MARKER;
                count--;
                return;
            }
            i = (i + 1) % keys.length;
        }
        throw new NoSuchElementException(key);
    }
}

public class Main {
    public static void main(String[] args) {
        ProbingTable games = new ProbingTable(11);
        games.put("Zelda", 1986);
        games.put("Felix", 2012);
        games.put("Tetris", 1984);
        games.put("Kirby", 1992);
        System.out.println("Kirby: " + games.get("Kirby"));
        games.remove("Zelda");
        Viz.draw("after removing Zelda");
        System.out.println("Kirby: " + games.get("Kirby"));
    }
}
```

## Exercise: Clusters and growing
id: c16-clustering
viz: array

A **cluster** is a run of occupied places with no gap. Clusters are the weak spot of linear probing: any key whose home is anywhere in a cluster has to walk to its end, and then it makes the cluster longer. Big clusters grow faster than small ones, and as the table fills up, searches slow down toward O(n).

How full the table is has a name: the **load factor**, α = count / N. The fix is to never let α get too high: when the table gets too full, **grow** it. You can't just copy the entries into a bigger array, because every key's home depends on N. Instead, make a new, bigger array and put every entry in again. That's called **rehashing**. It costs O(n), but it happens rarely (each time, the table about doubles), so the average cost per `put` stays O(1), just like the growing arrays in Chapter 3.

`ProbingTable` here has the last exercise's `put`, `get` and `remove`.

### Step 1
Complete `probes(key)`: how many places a search for `key` looks at, counting the one where it stops (the key's place, or the empty place that proves it's missing). A key in its home takes 1 probe.

```hint
Walk like `get`, with a counter. `for (int looks = 1; looks <= keys.length; looks++) { if (keys[i] == null || keys[i].equals(key)) { return looks; } i = (i + 1) % keys.length; }`, and after the loop `return keys.length;`.
```


```test
given("ProbingTable t = new ProbingTable(11); t.maxLoad = 1.0; t.put(\"Zelda\", 1986); t.put(\"Felix\", 2012); t.put(\"Tetris\", 1984); t.put(\"Kirby\", 1992);", "adding Zelda, Felix, Tetris and Kirby to a table with 11 places");
check("t.probes(\"Zelda\")", 1);
check("t.probes(\"Kirby\")", 3, "Kirby's search looks at places 4, 5 and 6: 3 probes.");
check("t.probes(\"Galaga\")", 5, "Galaga's home is 4 and it isn't in the table: the search looks at places 4, 5, 6 and 7, and stops at the empty place 8. That's 5 probes.");
given("ProbingTable f = new ProbingTable(3); f.maxLoad = 1.0; f.put(\"a\", 1); f.put(\"b\", 2); f.put(\"c\", 3);", "filling a table with 3 places");
check("f.probes(\"d\")", 3, "In a full table, a search for a missing key looks at every place once, then stops.");
```

### Step 2
Complete `longestCluster()`: the length of the longest run of occupied places (a marker counts as occupied, since searches walk past it). Runs **wrap around**: a run at the end of the array continues at index 0. If the table is completely full, the answer is `keys.length`.

```hint
Go around the array twice: `for (int k = 0; k < 2 * keys.length; k++)`. If `keys[k % keys.length] != null`, add 1 to `run` and keep the largest in `best`; otherwise set `run` to 0. Return `Math.min(best, keys.length)`.
```


```test
const table = (...k) => given(`ProbingTable t = new ProbingTable(${k.length}); t.keys = new String[]{${k.map((x) => (x ? JSON.stringify(x) : "null")).join(", ")}};`, `setting \`keys\` to {${k.map((x) => (x ? JSON.stringify(x) : "null")).join(", ")}}`);
table("a", null, "b", "c", null, "d", "e");
check("t.longestCluster()", 3, "In {\"a\", null, \"b\", \"c\", null, \"d\", \"e\"}, places 5, 6 and then 0 (wrapping around) form a run of 3.");
table("a", "b", null, "c", null, null, null);
check("t.longestCluster()", 2);
check("new ProbingTable(7).longestCluster()", 0);
table("a", "<deleted>", "b", null, null, null, null);
check("t.longestCluster()", 3, "A marker counts as occupied: searches walk past it.");
table("a", "b", "c");
check("t.longestCluster()", 3, "The table is completely full, so the answer is `keys.length`, 3.");
```

### Step 3
`put` now starts by checking the load factor: if one more entry would make the table more than `maxLoad` full, it calls `grow()` first. Complete `grow()`: remember the old arrays, make new empty ones of length `2 * n + 1`, set `count` to 0, and then `put` every real entry back in. Skip the empty places and the markers: rehashing clears them out.

```hint
`String[] oldKeys = keys; int[] oldValues = values;`, then `keys = new String[2 * oldKeys.length + 1];`, the same for `values`, and `count = 0;`. Then `if (oldKeys[i] != null && !oldKeys[i].equals(MARKER)) { put(oldKeys[i], oldValues[i]); }` for every `i`.
```


```test
given("ProbingTable g = new ProbingTable(11); for (String s : new String[]{\"a\", \"b\", \"c\", \"d\", \"e\"}) { g.put(s, 7); } g.remove(\"c\"); g.grow();", "adding \"a\" to \"e\" to a table with 11 places, removing \"c\", and calling `grow()`");
check("g.keys.length", 23);
check("g.count", 4, "After growing, `count` should be 4. Set it back to 0 before putting the old entries back, because `put` counts them again, and skip the markers.");
const kept = call("g.keys").filter((k) => k !== null).sort();
expect(!kept.includes("<deleted>"), "`grow` shouldn't copy the markers into the new table.");
expect(kept.join() === "a,b,d,e", `After growing, the table should hold a, b, d and e, but it holds ${kept.join(", ") || "nothing"}.`);
given("String[] some = randomKeys(1000); ProbingTable t = new ProbingTable(5); for (int i = 0; i < 1000; i++) { t.put(some[i], i); }", "putting 1,000 random keys into a table that starts with 5 places");
check("t.count", 1000);
given("String[] some = randomKeys(1000); ProbingTable t = new ProbingTable(5); int right = 0; for (int i = 0; i < 1000; i++) { t.put(some[i], i); } for (int i = 0; i < 1000; i++) { if (t.get(some[i]) == i) { right++; } }", "putting 1,000 random keys into a table that starts with 5 places, and getting each one");
check("right", 1000, "After growing, some keys can't be found with the right value. A key's home depends on the length of the array, so `put` each entry in again instead of copying it to the same index.");
expect(call("t.count") <= 0.5 * call("t.keys.length"), `The table should never be more than half full. It has ${call("t.count")} entries in ${call("t.keys.length")} places.`);
```

How much does a high load factor hurt? The chart fills a table of 1,009 places to different load factors (with growing turned off) and measures the average probes over all the keys, using your `probes`:

```chart
(() => { const x = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95];
return {title: "Linear probing: average probes to find a key", xlabel: "load factor α", ylabel: "probes", x,
 series: [{name: "your table", y: when(1, () => x.map((a) => call(`averageProbes(${a})`)))},
          {name: "theory: ½(1 + 1/(1 − α))", y: x.map((a) => Math.round(50 * (1 + 1 / (1 - a))) / 100), dashed: true}],
 note: "Up to about half full, a search takes 1 or 2 probes. Past 80%, the clusters take over. Searching for a missing key is much worse: about 50 probes at 90% full."}; })()
```

That's why real tables grow early.

```starter
import java.util.*;

class ProbingTable {
    // Marks a place where something was removed
    static final String MARKER = "<deleted>";

    String[] keys;
    int[] values;
    int count = 0;

    ProbingTable(int n) {
        keys = new String[n];
        values = new int[n];
    }

    // The key's home: the place where the search starts
    int hash(String key) {
        return Math.floorMod(key.hashCode(), keys.length);
    }

    double maxLoad = 0.5;

    void put(String key, int value) {
        if (count + 1 > maxLoad * keys.length) {
            grow();
        }
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                keys[i] = key;
                values[i] = value;
                count++;
                return;
            }
            if (keys[i].equals(key)) {
                values[i] = value;
                return;
            }
            i = (i + 1) % keys.length;
        }
        throw new RuntimeException("the table is full");
    }

    int get(String key) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                break;
            }
            if (keys[i].equals(key)) {
                return values[i];
            }
            i = (i + 1) % keys.length;
        }
        throw new NoSuchElementException(key);
    }

    void remove(String key) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                break;
            }
            if (keys[i].equals(key)) {
                keys[i] = MARKER;
                count--;
                return;
            }
            i = (i + 1) % keys.length;
        }
        throw new NoSuchElementException(key);
    }

    int probes(String key) {
        int i = hash(key);
        // Step 1
        return 0;
    }

    int longestCluster() {
        // Step 2
        return 0;
    }

    void grow() {
        // Step 3

    }
}

public class Main {

    // n different random keys, like "482913"
    static String[] randomKeys(int n) {
        Random random = new Random(5);
        HashSet<String> used = new HashSet<>();
        String[] keys = new String[n];
        for (int i = 0; i < n; i++) {
            String key = "" + random.nextInt(1000000);
            while (used.contains(key)) {
                key = "" + random.nextInt(1000000);
            }
            used.add(key);
            keys[i] = key;
        }
        return keys;
    }

    // Fill a table of 1,009 places to the load factor alpha, and measure
    static double averageProbes(double alpha) {
        ProbingTable t = new ProbingTable(1009);
        t.maxLoad = 1.0;    // no growing
        String[] keys = randomKeys((int) (alpha * 1009));
        for (String key : keys) {
            t.put(key, 0);
        }
        int total = 0;
        for (String key : keys) {
            total += t.probes(key);
        }
        return Math.round(100.0 * total / keys.length) / 100.0;
    }

    public static void main(String[] args) {
        ProbingTable games = new ProbingTable(11);
        for (String name : new String[]{"Zelda", "Felix", "Tetris", "Kirby"}) {
            games.put(name, 0);
        }
        Viz.draw("4 games in 11 places");
        System.out.println("probes for Kirby: " + games.probes("Kirby"));
        System.out.println("longest cluster: " + games.longestCluster());
        games.put("Pong", 0);
        games.grow();
        Viz.draw("after growing");
        System.out.println("5 games in " + games.keys.length + " places, "
                + "longest cluster: " + games.longestCluster());
    }
}
```

```solution
import java.util.*;

class ProbingTable {
    // Marks a place where something was removed
    static final String MARKER = "<deleted>";

    String[] keys;
    int[] values;
    int count = 0;

    ProbingTable(int n) {
        keys = new String[n];
        values = new int[n];
    }

    // The key's home: the place where the search starts
    int hash(String key) {
        return Math.floorMod(key.hashCode(), keys.length);
    }

    double maxLoad = 0.5;

    void put(String key, int value) {
        if (count + 1 > maxLoad * keys.length) {
            grow();
        }
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                keys[i] = key;
                values[i] = value;
                count++;
                return;
            }
            if (keys[i].equals(key)) {
                values[i] = value;
                return;
            }
            i = (i + 1) % keys.length;
        }
        throw new RuntimeException("the table is full");
    }

    int get(String key) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                break;
            }
            if (keys[i].equals(key)) {
                return values[i];
            }
            i = (i + 1) % keys.length;
        }
        throw new NoSuchElementException(key);
    }

    void remove(String key) {
        int i = hash(key);
        for (int tries = 0; tries < keys.length; tries++) {
            if (keys[i] == null) {
                break;
            }
            if (keys[i].equals(key)) {
                keys[i] = MARKER;
                count--;
                return;
            }
            i = (i + 1) % keys.length;
        }
        throw new NoSuchElementException(key);
    }

    int probes(String key) {
        int i = hash(key);
        for (int looks = 1; looks <= keys.length; looks++) {
            if (keys[i] == null || keys[i].equals(key)) {
                return looks;
            }
            i = (i + 1) % keys.length;
        }
        return keys.length;
    }

    int longestCluster() {
        int best = 0;
        int run = 0;
        for (int k = 0; k < 2 * keys.length; k++) {
            if (keys[k % keys.length] != null) {
                run++;
                best = Math.max(best, run);
            } else {
                run = 0;
            }
        }
        return Math.min(best, keys.length);
    }

    void grow() {
        String[] oldKeys = keys;
        int[] oldValues = values;
        keys = new String[2 * oldKeys.length + 1];
        values = new int[keys.length];
        count = 0;
        for (int i = 0; i < oldKeys.length; i++) {
            if (oldKeys[i] != null && !oldKeys[i].equals(MARKER)) {
                put(oldKeys[i], oldValues[i]);
            }
        }
    }
}

public class Main {

    // n different random keys, like "482913"
    static String[] randomKeys(int n) {
        Random random = new Random(5);
        HashSet<String> used = new HashSet<>();
        String[] keys = new String[n];
        for (int i = 0; i < n; i++) {
            String key = "" + random.nextInt(1000000);
            while (used.contains(key)) {
                key = "" + random.nextInt(1000000);
            }
            used.add(key);
            keys[i] = key;
        }
        return keys;
    }

    // Fill a table of 1,009 places to the load factor alpha, and measure
    static double averageProbes(double alpha) {
        ProbingTable t = new ProbingTable(1009);
        t.maxLoad = 1.0;    // no growing
        String[] keys = randomKeys((int) (alpha * 1009));
        for (String key : keys) {
            t.put(key, 0);
        }
        int total = 0;
        for (String key : keys) {
            total += t.probes(key);
        }
        return Math.round(100.0 * total / keys.length) / 100.0;
    }

    public static void main(String[] args) {
        ProbingTable games = new ProbingTable(11);
        for (String name : new String[]{"Zelda", "Felix", "Tetris", "Kirby"}) {
            games.put(name, 0);
        }
        Viz.draw("4 games in 11 places");
        System.out.println("probes for Kirby: " + games.probes("Kirby"));
        System.out.println("longest cluster: " + games.longestCluster());
        games.put("Pong", 0);
        games.grow();
        Viz.draw("after growing");
        System.out.println("5 games in " + games.keys.length + " places, "
                + "longest cluster: " + games.longestCluster());
    }
}
```

## Quiz: Closed hashing
id: c16-quiz-closed

### Question
A table with 7 places uses h(k) = k mod 7 and linear probing. You put 10, then 3, then 17. Where does 17 end up?
- [ ] 3
- [ ] 4
- [x] 5
- [ ] 6
> 10 goes to 3. 3's home is 3 (taken), so it goes to 4. 17's home is 3: 3 and 4 are taken, so 5.

### Question
Why can't `remove` just put `null` back in the array?
- [ ] `null` takes too much memory
- [x] A search for a key further along the same cluster would stop at the gap and wrongly report the key missing
- [ ] It would make the table full
- [ ] Java doesn't allow it
> A marker keeps the chain unbroken: searches walk past it, but nothing matches it.

### Question
A table has 12 entries in 16 places. What's its load factor?
- [ ] 1.33
- [ ] 0.25
- [x] 0.75
- [ ] 12
> α = count / N = 12 / 16.

### Question
Why do big clusters tend to get bigger?
- [ ] Because the hash function prefers them
- [x] Any key whose home is anywhere in the cluster ends up stored just past its end, making it longer
- [ ] Because markers attract keys
- [ ] They don't: clusters always stay the same size
> A cluster of 10 places catches several times as many new keys as a single occupied place does.

### Question
To grow a closed hash table, why can't you just copy the array into a bigger one?
- [ ] Copying is O(n²)
- [x] Every key's home is computed mod N, so with a new N, keys would be in the wrong places: every entry has to be put in again
- [ ] The markers would be lost
- [ ] Bigger arrays can't hold the same keys
> That's rehashing. It's O(n), but it happens rarely enough that `put` is still O(1) on average.

# Lesson: Open hashing

Every place holds a linked list.

## Exercise: Separate chaining
id: c16-chaining
viz: array

With **open hashing** (also called **separate chaining**), each place of the array holds a whole **linked list** of entries: every entry whose key hashes there. These lists are called **buckets** or **chains**. A collision just adds one more node to that bucket. Nothing ever has to go looking for another place.

```output
0  (empty)
1  (empty)
2  Bender → HAL
3  (empty)
4  Optimus → Alpha 5
5  (empty)
6  Twiki
```

(The names can be confusing: **closed** hashing is also called **open** addressing. Closed hashing keeps the entries in the array itself; open hashing keeps them in lists outside of it.)

`ChainedTable` keeps `buckets`, an array of `Node`s: `buckets[i]` is the first node of bucket i, or `null` if it's empty. Each node has a `key`, a `value` and a `next`, like the nodes of Chapter 2.

### Step 1
Complete `put(key, value)`: walk through the key's bucket. If a node in it already has this key, replace its value and return. Otherwise add a new node at the **front** of the bucket, and add 1 to `count`.

```hint
`for (Node node = buckets[i]; node != null; node = node.next) { if (node.key.equals(key)) { node.value = value; return; } }`. Then `buckets[i] = new Node(key, value, buckets[i]);` and `count++;`.
```


```test
given("ChainedTable t = robots();", "adding the five robots");
const bucket = (i) => nodesOf(`t.buckets[${i}]`).map((n) => get(n, "key"));
const names4 = bucket(4), names2 = bucket(2);
expect(names4.join() === "Optimus,Alpha 5", `Alpha 5 and Optimus both hash to 4: bucket 4 should be Optimus → Alpha 5, the newest first. Yours is ${names4.join(" → ") || "empty"}.`);
expect(names2.join() === "Bender,HAL", `Bucket 2 should be Bender → HAL. Yours is ${names2.join(" → ") || "empty"}.`);
check("t.count", 5);
check("t.buckets[6].value", 1979, "Twiki is alone in bucket 6, with the value 1979.");
also("t.put(\"HAL\", 2001);", "putting HAL again, with the value 2001");
const again = bucket(2);
expect(again.length === 2, `Putting HAL again should replace its value, not add a second node: bucket 2 should still have 2 nodes, but it has ${again.length}.`);
check("t.buckets[2].next.value", 2001, "Putting HAL again should replace its value with 2001.");
check("t.count", 5);
```

### Step 2
Complete `get(key)`: walk through the key's bucket, and return the value of the node with this key. If there's none, `throw new NoSuchElementException(key)`.

```hint
The same loop as in `put`, with `return node.value;`. Put the `throw` after the loop.
```


```test
given("ChainedTable t = robots();", "adding the five robots");
check("t.get(\"Alpha 5\")", 1993);
check("t.get(\"Optimus\")", 1984);
check("t.get(\"Twiki\")", 1979);
throws("t.get(\"Data\")", "NoSuchElementException");
throws("t.get(\"Marvin\")", "NoSuchElementException");
```

### Step 3
Complete `remove(key)`: find the node with this key, take it out of its list, as in Chapter 2, and subtract 1 from `count`. Throw a `NoSuchElementException` if the key isn't there. No markers needed: the other keys of the bucket are still in the list.

```hint
Walk with two variables: `Node before = null; Node node = buckets[i];`, and `while (node != null && !node.key.equals(key)) { before = node; node = node.next; }`. If `node` is `null`, throw. If `before` is `null`, the node is the first: `buckets[i] = node.next;`. Otherwise `before.next = node.next;`.
```


```test
given("ChainedTable t = robots(); t.remove(\"Alpha 5\");", "removing Alpha 5, the last node of bucket 4");
const left = nodesOf("t.buckets[4]").map((n) => get(n, "key"));
expect(left.join() === "Optimus", `After removing Alpha 5, bucket 4 should hold only Optimus. Yours has ${left.join(" → ") || "nothing"}.`);
check("t.count", 4);
throws("t.remove(\"Alpha 5\")", "NoSuchElementException");
given("ChainedTable t = robots(); t.remove(\"Bender\");", "removing Bender, the first node of bucket 2");
const rest = nodesOf("t.buckets[2]").map((n) => get(n, "key"));
expect(rest.join() === "HAL", `After removing Bender, bucket 2 should hold only HAL. Yours has ${rest.join(" → ") || "nothing"}.`);
also("t.remove(\"Twiki\");", "removing Twiki, the only node of bucket 6");
check("t.buckets[6]", null, "Bucket 6 only had Twiki, so it should be empty (`null`) now.");
```

With chaining, the table never fills up: the load factor can go past 1, and the lists just get longer. A successful search looks at about 1 + α/2 nodes on average. The chart compares that with linear probing's ½(1 + 1/(1 − α)), measuring your table:

```chart
(() => { const x = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95];
return {title: "Average entries looked at to find a key", xlabel: "load factor α", ylabel: "entries", x,
 series: [{name: "your chained table", y: when(1, () => x.map((a) => call(`averageLooks(${a})`)))},
          {name: "linear probing (theory)", y: x.map((a) => Math.round(50 * (1 + 1 / (1 - a))) / 100), dashed: true}],
 note: "Chaining slows down gently and keeps working past α = 1. Linear probing is just as fast while the table is less than about half full, and it keeps everything in one array, which computers read very quickly."}; })()
```

```starter
import java.util.*;

class Node {
    String key;
    int value;
    Node next;

    Node(String key, int value, Node next) {
        this.key = key;
        this.value = value;
        this.next = next;
    }
}

class ChainedTable {
    Node[] buckets;
    int count = 0;

    ChainedTable(int n) {
        buckets = new Node[n];
    }

    int hash(String key) {
        return Math.floorMod(key.hashCode(), buckets.length);
    }

    void put(String key, int value) {
        int i = hash(key);
        // Step 1

    }

    int get(String key) {
        // Step 2
        return -1;
    }

    void remove(String key) {
        // Step 3

    }
}

public class Main {

    static ChainedTable robots() {
        ChainedTable t = new ChainedTable(7);
        t.put("Alpha 5", 1993);
        t.put("HAL", 1968);
        t.put("Bender", 1999);
        t.put("Twiki", 1979);
        t.put("Optimus", 1984);
        return t;
    }

    // Fill a table with 1,009 buckets to the load factor alpha, and measure
    static double averageLooks(double alpha) {
        ChainedTable t = new ChainedTable(1009);
        Random random = new Random(5);
        while (t.count < alpha * 1009) {
            t.put("" + random.nextInt(1000000), 0);
        }
        int total = 0;
        for (Node first : t.buckets) {
            int looks = 0;
            for (Node node = first; node != null; node = node.next) {
                looks++;
                total += looks;
            }
        }
        return Math.round(100.0 * total / t.count) / 100.0;
    }

    public static void main(String[] args) {
        ChainedTable t = robots();
        Viz.draw("five robots in 7 buckets");
        System.out.println("count: " + t.count);
        System.out.println("Alpha 5: " + t.get("Alpha 5"));
        t.remove("Alpha 5");
        Viz.draw("after removing Alpha 5");
    }
}
```

```solution
import java.util.*;

class Node {
    String key;
    int value;
    Node next;

    Node(String key, int value, Node next) {
        this.key = key;
        this.value = value;
        this.next = next;
    }
}

class ChainedTable {
    Node[] buckets;
    int count = 0;

    ChainedTable(int n) {
        buckets = new Node[n];
    }

    int hash(String key) {
        return Math.floorMod(key.hashCode(), buckets.length);
    }

    void put(String key, int value) {
        int i = hash(key);
        for (Node node = buckets[i]; node != null; node = node.next) {
            if (node.key.equals(key)) {
                node.value = value;
                return;
            }
        }
        buckets[i] = new Node(key, value, buckets[i]);
        count++;
    }

    int get(String key) {
        for (Node node = buckets[hash(key)]; node != null; node = node.next) {
            if (node.key.equals(key)) {
                return node.value;
            }
        }
        throw new NoSuchElementException(key);
    }

    void remove(String key) {
        int i = hash(key);
        Node before = null;
        Node node = buckets[i];
        while (node != null && !node.key.equals(key)) {
            before = node;
            node = node.next;
        }
        if (node == null) {
            throw new NoSuchElementException(key);
        }
        if (before == null) {
            buckets[i] = node.next;
        } else {
            before.next = node.next;
        }
        count--;
    }
}

public class Main {

    static ChainedTable robots() {
        ChainedTable t = new ChainedTable(7);
        t.put("Alpha 5", 1993);
        t.put("HAL", 1968);
        t.put("Bender", 1999);
        t.put("Twiki", 1979);
        t.put("Optimus", 1984);
        return t;
    }

    // Fill a table with 1,009 buckets to the load factor alpha, and measure
    static double averageLooks(double alpha) {
        ChainedTable t = new ChainedTable(1009);
        Random random = new Random(5);
        while (t.count < alpha * 1009) {
            t.put("" + random.nextInt(1000000), 0);
        }
        int total = 0;
        for (Node first : t.buckets) {
            int looks = 0;
            for (Node node = first; node != null; node = node.next) {
                looks++;
                total += looks;
            }
        }
        return Math.round(100.0 * total / t.count) / 100.0;
    }

    public static void main(String[] args) {
        ChainedTable t = robots();
        Viz.draw("five robots in 7 buckets");
        System.out.println("count: " + t.count);
        System.out.println("Alpha 5: " + t.get("Alpha 5"));
        t.remove("Alpha 5");
        Viz.draw("after removing Alpha 5");
    }
}
```

## Quiz: Open hashing
id: c16-quiz-open

### Question
With separate chaining, what happens when a new key collides with one already in the table?
- [ ] It's put in the next empty place
- [x] It's added to the same place's list
- [ ] The table grows
- [ ] The old key is replaced
> Every key that hashes to i lives in bucket i.

### Question
Can a chained hash table have a load factor above 1?
- [ ] No, it would be full
- [x] Yes: the lists just get longer, and searches slow down gradually
- [ ] Only if the table size is prime
- [ ] Only with markers
> At α = 2, each list holds 2 items on average.

### Question
Why doesn't removing from a chained table need markers?
- [ ] Removing isn't allowed
- [x] Each key is found by searching only its own bucket's list, and removing a node from a list leaves no gap
- [ ] Chained tables are always sorted
- [ ] It does need them
> Gaps only matter in closed hashing, where one key's search runs through other keys' places.

### Question
All n keys of a chained table hash to the same place. How long does finding one of them take?
- [ ] O(1)
- [ ] O(log n)
- [x] O(n): it's a search through one long list
- [ ] It can't be found
> A bad hash function turns a hash table into a linked list. That's why Java's `HashMap` turns a long bucket into a red-black tree, which makes the worst case O(log n).

# Lesson: Hashing in Java

Using `HashSet` and `HashMap`.

## Exercise: Sets and maps at work
id: c16-using-hashing

Java's `HashSet` and `HashMap` are hash tables with chaining. They grow when they're 75% full. So these are all O(1) on average:

```java
HashSet<String> names = new HashSet<>();
names.add("Maya");              // false if it was already there
names.contains("Omar");         // false

HashMap<String, Integer> age = new HashMap<>();
age.put("Maya", 21);
age.get("Maya");                // 21, or null if there's no such key
age.containsKey("Omar");        // false
```

Compare that with `list.contains(x)` on an `ArrayList`, which is O(n): it checks every element.

The keys must be objects, so use `Integer` instead of `int` between the angle brackets. And a key must not change while it's in the table: its hash code would change too, and the table would look in the wrong bucket.

### Step 1
Complete `hasDuplicate(values)`: `true` if any value appears twice. Keep a `HashSet` of the values seen so far.

```hint
`for (int v : values) { if (!seen.add(v)) { return true; } }`. (`add` returns `false` if the value is already in the set.)
```


```test
check("hasDuplicate(new int[]{3, 1, 4, 1, 5})", true);
check("hasDuplicate(new int[]{3, 1, 4, 5})", false);
check("hasDuplicate(new int[]{})", false);
given("int[] big = new int[20000]; for (int i = 0; i < 20000; i++) { big[i] = 7 * i; }", "making an array of 20,000 different values");
expect(!uses(".sort", "hasDuplicate"), "Sorting works, but it's O(n log n). A `HashSet` finds duplicates in one pass.");
const n = steps("hasDuplicate(big)");
expect(n < 2000000, "On 20,000 different values, `hasDuplicate` takes far too many steps. With a set, one pass is enough: `seen.add(v)` finds out whether v is there with one hash lookup.");
```

### Step 2
Complete `groupAnagrams(words)`: group the words that use exactly the same letters. Use a `HashMap` whose key is a word's letters in sorted order, so "listen", "silent" and "enlist" all have the key "eilnst", and whose value is the group: a list of words. Return a list of the groups, in the order in which each group's first word appears.

The given `sortedLetters(word)` makes the key. It has to turn the sorted `char` array back into a `String`, because an array is a bad key: two arrays with the same letters are still two different objects, with different hash codes.

```hint
For each word: `String key = sortedLetters(word);`. `if (!groupOf.containsKey(key)) { ArrayList<String> group = new ArrayList<>(); groupOf.put(key, group); groups.add(group); }`. Then `groupOf.get(key).add(word);`.
```


```test
check("groupAnagrams(new String[]{\"listen\", \"cat\", \"silent\", \"act\", \"dog\", \"enlist\"})", [["listen", "silent", "enlist"], ["cat", "act"], ["dog"]]);
check("groupAnagrams(new String[]{})", []);
check("groupAnagrams(new String[]{\"a\", \"a\"})", [["a", "a"]]);
check("groupAnagrams(new String[]{\"ab\", \"ba\", \"abc\"})", [["ab", "ba"], ["abc"]]);
```

### Step 3
Complete `pairWithSum(nums, target)`: find two different positions `i < j` with `nums[i] + nums[j] == target`, and return `{i, j}`, or `null` if there's no such pair. If there are several pairs, return the one whose `j` is smallest.

Two nested loops would work, but that's O(n²). Do it in **one** pass: keep a map from each value seen so far to its index. At position `j`, the value you need is `target - nums[j]`. If it's in the map, you've found the pair.

```hint
`for (int j = 0; j < nums.length; j++) { int need = target - nums[j]; if (indexOf.containsKey(need)) { return new int[]{indexOf.get(need), j}; } indexOf.put(nums[j], j); }`
```


```test
check("pairWithSum(new int[]{2, 7, 11, 15}, 9)", [0, 1]);
check("pairWithSum(new int[]{3, 2, 4}, 6)", [1, 2], "`pairWithSum({3, 2, 4}, 6)` should be {1, 2}. 3 + 3 is 6 too, but that uses position 0 twice.");
check("pairWithSum(new int[]{3, 3}, 6)", [0, 1]);
check("pairWithSum(new int[]{1, 2, 3}, 7)", null);
check("pairWithSum(new int[]{}, 0)", null);
check("pairWithSum(new int[]{5, 1, 4, 2, 3}, 5)", [1, 2], "For the target 5, the pair with the smallest j is {1, 2}: 1 + 4.");
given("int[] big = new int[20000]; for (int i = 0; i < 20000; i++) { big[i] = 2 * i; }", "making an array of 20,000 even numbers");
const n = steps("pairWithSum(big, 7)");
expect(n < 3000000, "On 20,000 numbers, `pairWithSum` takes far too many steps. Do it in one pass, with no loop inside another: a map tells you right away whether the value you need has been seen.");
```

```starter
import java.util.*;

public class Main {

    static boolean hasDuplicate(int[] values) {
        HashSet<Integer> seen = new HashSet<>();
        // Step 1

        return false;
    }

    static ArrayList<ArrayList<String>> groupAnagrams(String[] words) {
        ArrayList<ArrayList<String>> groups = new ArrayList<>();
        HashMap<String, ArrayList<String>> groupOf = new HashMap<>();
        // Step 2

        return groups;
    }

    // "silent" becomes "eilnst"
    static String sortedLetters(String word) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        return new String(letters);
    }

    static int[] pairWithSum(int[] nums, int target) {
        HashMap<Integer, Integer> indexOf = new HashMap<>();
        // Step 3

        return null;
    }

    public static void main(String[] args) {
        System.out.println(hasDuplicate(new int[]{3, 1, 4, 1, 5}));
        System.out.println(groupAnagrams(
                new String[]{"listen", "cat", "silent", "act"}));
        System.out.println(Arrays.toString(
                pairWithSum(new int[]{2, 7, 11, 15}, 9)));
    }
}
```

```solution
import java.util.*;

public class Main {

    static boolean hasDuplicate(int[] values) {
        HashSet<Integer> seen = new HashSet<>();
        for (int v : values) {
            if (!seen.add(v)) {
                return true;
            }
        }
        return false;
    }

    static ArrayList<ArrayList<String>> groupAnagrams(String[] words) {
        ArrayList<ArrayList<String>> groups = new ArrayList<>();
        HashMap<String, ArrayList<String>> groupOf = new HashMap<>();
        for (String word : words) {
            String key = sortedLetters(word);
            if (!groupOf.containsKey(key)) {
                ArrayList<String> group = new ArrayList<>();
                groupOf.put(key, group);
                groups.add(group);
            }
            groupOf.get(key).add(word);
        }
        return groups;
    }

    // "silent" becomes "eilnst"
    static String sortedLetters(String word) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        return new String(letters);
    }

    static int[] pairWithSum(int[] nums, int target) {
        HashMap<Integer, Integer> indexOf = new HashMap<>();
        for (int j = 0; j < nums.length; j++) {
            int need = target - nums[j];
            if (indexOf.containsKey(need)) {
                return new int[]{indexOf.get(need), j};
            }
            indexOf.put(nums[j], j);
        }
        return null;
    }

    public static void main(String[] args) {
        System.out.println(hasDuplicate(new int[]{3, 1, 4, 1, 5}));
        System.out.println(groupAnagrams(
                new String[]{"listen", "cat", "silent", "act"}));
        System.out.println(Arrays.toString(
                pairWithSum(new int[]{2, 7, 11, 15}, 9)));
    }
}
```

## Quiz: Hashing wrap-up
id: c16-quiz-wrap

### Question
How long does `s.contains(x)` take for a `HashSet` of n elements, on average?
- [x] O(1)
- [ ] O(log n)
- [ ] O(n)
- [ ] O(n²)
> One hash code, one bucket. The worst case, when everything collides, is O(n), but a good hash function makes that very unlikely.

### Question
You write a class `Point` and use its objects as keys in a `HashMap`. What must be true?
- [ ] `Point` must have a `compareTo` method
- [x] Two points that are equal (according to `equals`) must have the same `hashCode`, and a point must not change while it's a key
- [ ] No two points may ever have the same `hashCode`
- [ ] Points can't be keys: only strings and numbers can

> Otherwise the table looks in the wrong bucket. So a class for keys needs both `equals` and `hashCode`. Different points may share a hash code: that's just a collision.

### Question
You need to list every username in alphabetical order, often. Which is the better fit?
- [ ] A hash table
- [x] A balanced binary search tree
- [ ] Either is just as good
- [ ] An unsorted list
> A hash table scatters keys on purpose, so it has no order to give you. A BST's in-order traversal is already sorted. For "is this username taken?", a hash table wins.

### Question
Which statement about closed and open hashing is true?
- [ ] Closed hashing can't remove items at all
- [ ] Open hashing has to use markers
- [x] Closed hashing keeps the entries in the array and needs markers to remove; open hashing keeps a list for each place and can go past load factor 1
- [ ] They're two names for the same thing
> Both are widely used. Java's `HashMap` uses open hashing; Python's `dict` uses closed hashing.

### Question
Why does `pairWithSum` put `nums[j]` in the map *after* checking for `target - nums[j]`?
- [ ] It's faster
- [x] So a number can't pair with itself: with target 6 and a single 3, checking first finds nothing
- [ ] Maps can only be checked before they're changed
- [ ] It makes no difference
> Putting it in first would make `pairWithSum({3}, 6)` return `{0, 0}`.

# Lesson: Which one would you take?

You've reached the end, with quite a toolbox. The art is choosing the right tool.

## Quiz: Final wrap-up
id: c16-quiz-course

### Question
What's the best way to find the fewest moves out of a maze?
- [x] Breadth-first search
- [ ] A hash table
- [ ] Merge sort
- [ ] A minimum spanning tree

> BFS (Chapter 13) visits the vertices in order of their number of edges from the start.

### Question
You need the smallest element again and again, while new ones keep arriving. Which structure?
- [ ] A sorted array
- [ ] A stack
- [x] A min-heap (priority queue)
- [ ] A linked list

> Adding and removing the minimum are both O(log n) (Chapter 11), which is what Dijkstra's and Prim's algorithms need.

### Question
You need to look up a key, add keys and remove keys, all in O(1) on average. Which structure?
- [ ] A binary search tree
- [x] A hash table
- [ ] A queue
- [ ] An adjacency matrix

> A balanced search tree (Chapter 10) takes O(log n), but it also keeps the keys in order.

### Question
A shop shows all products between 20 and 50 dollars, sorted by price, and prices change all day. Which structure?
- [ ] A hash table with the price as the key
- [x] A balanced search tree with the price as the key
- [ ] A heap
- [ ] A queue

> Finding all keys in a range, in order, takes O(log n + the number found) in a balanced tree. A hash table would have to look at everything and then sort.

### Question
Merging groups and asking "are these two in the same group?" thousands of times calls for...
- [ ] A sorted list of groups
- [x] Union-find with union by size and path compression
- [ ] Breadth-first search each time
- [ ] A stack

> Nearly O(1) per operation (Chapter 12), and the heart of Kruskal's algorithm (Chapter 14).

### Question
You have a million exam scores from 0 to 100. What's the fastest way to sort them?
- [ ] Insertion sort
- [ ] Merge sort
- [x] Counting sort
- [ ] Add them to a binary search tree one by one

> With only 101 possible values, counting sort (Chapter 7) takes O(n + k): one pass to count and one to write them back.

### Question
An editor needs an "undo" button that takes back the latest change first. Which structure?
- [x] A stack
- [ ] A queue
- [ ] A heap
- [ ] A union-find forest

> Last in, first out (Chapter 3).

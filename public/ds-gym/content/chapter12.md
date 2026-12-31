---
chapter: 12
title: Sets and Union-Find
---

A **set** is a collection where all that matters is *what's in it*: no order, no duplicates. Sets show up everywhere, and the best way to store one depends on how it's used. In this chapter you'll write the classic set operations, a **multiset** that allows duplicates, the **union-find** structure that merges sets almost instantly, and **bit vectors** that do whole set operations in a single machine instruction.

# Lesson: Sets and their operations

Union, intersection, difference, complement.

## Exercise: Set operations
id: c12-set-ops
viz: array

The notation, with V the set of vegetables:

| Notation | Meaning |
|---|---|
| potato ∈ V | potato is a member of V |
| bacon ∉ V | bacon is not a member of V |
| A ∪ B | **union**: in A *or* in B (or both) |
| A ∩ B | **intersection**: in A *and* in B |
| A − B | **difference**: in A but *not* in B |
| A′ | **complement**: everything in the universe U that's not in A |

Java has set classes ready to use (Chapter 16 shows how `HashSet` works inside), but here you'll write the logic. If a set is stored as a **sorted array** without duplicates, every operation is like the merge step of merge sort: one finger `i` in `a`, one finger `j` in `b`, and always look at the two values under the fingers.

- If `a[i] < b[j]`, then `a[i]` is only in `a`: everything left in `b` is even bigger.
- If `a[i] > b[j]`, then `b[j]` is only in `b`.
- If they're equal, it's in both sets, and both fingers move.

Each method writes its result into the array `out`, which is given and big enough, and returns **how many** items it wrote. `out[n++] = x;` puts `x` in the next free place and counts it.

### Step 1
Complete `intersection(a, b, out)`: the items that are in both sets.

```hint
`while (i < a.length && j < b.length)`: if the two are equal, `out[n++] = a[i];` and move both fingers. Otherwise move only the finger at the smaller value.
```


```test
const op = (name, a, b, want) => { given(`int[] out = new int[${a.length + b.length}]; int n = ${name}(${ints(a)}, ${ints(b)}, out);`); const n = call("n"), got = call("out").slice(0, Math.max(0, n)); const w = `\`${name}(${show(a)}, ${show(b)}, out)\``; expect(got.join() === want.join(), `${w} should put ${show(want)} in \`out\`. Yours put ${show(got)} there and returned ${n}.`); expect(n === want.length, `${w} should return ${want.length}, the number of items. It returned ${n}.`); };
op("intersection", [1, 2, 3, 4], [3, 4, 5], [3, 4]);
op("intersection", [1, 2], [3, 4], []);
op("intersection", [2, 3, 5, 7, 11, 13], [1, 3, 5, 7, 9, 11], [3, 5, 7, 11]);
op("intersection", [], [1], []);
given(`int[] out = new int[4000]; int[] a = ${ints(range(1000).map((x) => 2 * x))}; int[] b = ${ints(range(1000).map((x) => 3 * x))};`);
const c = compares("intersection(a, b, out)");
expect(c <= 6000, `Two fingers never look at an item twice: about n comparisons for n items. For two sets of 1,000, yours took ${c}.`);
```

### Step 2
Complete `difference(a, b, out)`: the items of `a` that are **not** in `b`.

```hint
Loop `while (i < a.length)`. If `j == b.length || a[i] < b[j]`, `a[i]` isn't in `b`: write it and move `i`. If they're equal, move both. Otherwise move `j`.
```


```test
const op = (name, a, b, want) => { given(`int[] out = new int[${a.length + b.length}]; int n = ${name}(${ints(a)}, ${ints(b)}, out);`); const n = call("n"), got = call("out").slice(0, Math.max(0, n)); const w = `\`${name}(${show(a)}, ${show(b)}, out)\``; expect(got.join() === want.join(), `${w} should put ${show(want)} in \`out\`. Yours put ${show(got)} there and returned ${n}.`); expect(n === want.length, `${w} should return ${want.length}, the number of items. It returned ${n}.`); };
op("difference", [1, 2, 3, 4], [3, 4, 5], [1, 2]);
op("difference", [3, 4, 5], [1, 2, 3, 4], [5]);
op("difference", [1, 2], [], [1, 2]);
op("difference", [], [1, 2], []);
op("difference", [2, 3, 5, 7, 11, 13], [1, 3, 5, 7, 9, 11], [2, 13]);
```

The **complement** needs no method of its own: A′ is the difference U − A, from the universe.

### Step 3
Complete `union(a, b, out)`: everything that's in at least one of the two, each item once.

```hint
Loop `while (i < a.length || j < b.length)`. Take from `a` if `j == b.length || (i < a.length && a[i] < b[j])`. Take from `b` if `i == a.length || b[j] < a[i]`. Otherwise they're equal: write it once and move both.
```


```test
const op = (name, a, b, want) => { given(`int[] out = new int[${a.length + b.length}]; int n = ${name}(${ints(a)}, ${ints(b)}, out);`); const n = call("n"), got = call("out").slice(0, Math.max(0, n)); const w = `\`${name}(${show(a)}, ${show(b)}, out)\``; expect(got.join() === want.join(), `${w} should put ${show(want)} in \`out\`. Yours put ${show(got)} there and returned ${n}.`); expect(n === want.length, `${w} should return ${want.length}, the number of items. It returned ${n}.`); };
op("union", [1, 2, 3], [3, 4, 5], [1, 2, 3, 4, 5]);
op("union", [], [7, 8], [7, 8]);
op("union", [1, 2], [], [1, 2]);
op("union", [], [], []);
op("union", [2, 3, 5, 7, 11, 13], [1, 3, 5, 7, 9, 11], [1, 2, 3, 5, 7, 9, 11, 13]);
```

With n items in each set, all three are O(n). If the arrays weren't sorted, you'd have to search all of `b` for every item of `a`, which is O(n²).

```starter
import java.util.*;

public class Main {

    static int intersection(int[] a, int[] b, int[] out) {
        int i = 0;      // finger in a
        int j = 0;      // finger in b
        int n = 0;      // how many items are in out
        // Step 1

        return n;
    }

    static int difference(int[] a, int[] b, int[] out) {
        int i = 0;
        int j = 0;
        int n = 0;
        // Step 2

        return n;
    }

    static int union(int[] a, int[] b, int[] out) {
        int i = 0;
        int j = 0;
        int n = 0;
        // Step 3

        return n;
    }

    // The first n items of out
    static String text(int[] out, int n) {
        return Arrays.toString(Arrays.copyOf(out, n));
    }

    public static void main(String[] args) {
        int[] primes = {2, 3, 5, 7, 11, 13};
        int[] odds = {1, 3, 5, 7, 9, 11};
        int[] out = new int[primes.length + odds.length];
        System.out.println("in both: " + text(out, intersection(primes, odds, out)));
        System.out.println("only prime: " + text(out, difference(primes, odds, out)));
        System.out.println("in either: " + text(out, union(primes, odds, out)));
    }
}
```

```solution
import java.util.*;

public class Main {

    static int intersection(int[] a, int[] b, int[] out) {
        int i = 0;      // finger in a
        int j = 0;      // finger in b
        int n = 0;      // how many items are in out
        while (i < a.length && j < b.length) {
            if (a[i] == b[j]) {
                out[n++] = a[i];
                i++;
                j++;
            } else if (a[i] < b[j]) {
                i++;
            } else {
                j++;
            }
        }
        return n;
    }

    static int difference(int[] a, int[] b, int[] out) {
        int i = 0;
        int j = 0;
        int n = 0;
        while (i < a.length) {
            if (j == b.length || a[i] < b[j]) {
                out[n++] = a[i];
                i++;
            } else if (a[i] == b[j]) {
                i++;
                j++;
            } else {
                j++;
            }
        }
        return n;
    }

    static int union(int[] a, int[] b, int[] out) {
        int i = 0;
        int j = 0;
        int n = 0;
        while (i < a.length || j < b.length) {
            if (j == b.length || (i < a.length && a[i] < b[j])) {
                out[n++] = a[i];
                i++;
            } else if (i == a.length || b[j] < a[i]) {
                out[n++] = b[j];
                j++;
            } else {
                out[n++] = a[i];
                i++;
                j++;
            }
        }
        return n;
    }

    // The first n items of out
    static String text(int[] out, int n) {
        return Arrays.toString(Arrays.copyOf(out, n));
    }

    public static void main(String[] args) {
        int[] primes = {2, 3, 5, 7, 11, 13};
        int[] odds = {1, 3, 5, 7, 9, 11};
        int[] out = new int[primes.length + odds.length];
        System.out.println("in both: " + text(out, intersection(primes, odds, out)));
        System.out.println("only prime: " + text(out, difference(primes, odds, out)));
        System.out.println("in either: " + text(out, union(primes, odds, out)));
    }
}
```

## Exercise: Multisets
id: c12-multiset

A **multiset** (or **bag**) is like a set, but it allows duplicates: {a, a, b} has three members, and a appears twice. Order still doesn't matter.

You don't need to store each copy. Store each **distinct** item once, with a **count**, in a dictionary like Chapter 7's: {a, a, b} becomes `{a=2, b=1}`, a `HashMap<Character, Integer>`.

### Step 1
Complete `add(c)` (add one copy of `c`) and `count(c)` (how many copies there are; 0 if none). Keep `size`, the total number of copies, up to date.

```hint
`counts.getOrDefault(c, 0)` gives the count, or 0 if `c` isn't there. In `add`: `counts.put(c, count(c) + 1);` and `size++;`.
```


```test
given("Bag b = new Bag(); for (char c : \"banana\".toCharArray()) { b.add(c); }", "adding the letters of banana");
check("b.count('a')", 3);
check("b.count('n')", 2);
check("b.count('z')", 0);
check("b.size", 6);
```

### Step 2
Complete `remove(c)`: remove **one** copy of `c`. If there are none, throw a `RuntimeException`. When an item's count reaches 0, remove its key, so that `distinct()` (already written) only counts items that are really there.

```hint
If `count(c) == 0`, throw. If `count(c) == 1`, `counts.remove(c);`, otherwise `counts.put(c, count(c) - 1);`. Then `size--;`.
```


```test
given("Bag b = new Bag(); for (char c : \"banana\".toCharArray()) { b.add(c); } b.remove('a');", "adding the letters of banana and removing one a");
check("b.count('a')", 2, "`remove` should take away just one copy.");
check("b.size", 5);
also("b.remove('b');", "removing the b too");
check("b.count('b')", 0);
check("b.distinct()", 2, "Once the last b is gone, `distinct()` should count only a and n. Remove a key when its count reaches 0.");
throws("b.remove('b')", "RuntimeException");
```

### Step 3
Use bags. Complete `canSpell(word, letters)`: `true` if `word` can be made from the tiles in `letters`, each tile used at most once. Put the tiles in a `Bag`; then for each letter of `word`, if there's a tile for it, remove it, and if not, the answer is `false`.

```hint
`Bag tiles = new Bag();`, then `for (char c : letters.toCharArray()) { tiles.add(c); }`. For each `c` in `word.toCharArray()`: `if (tiles.count(c) == 0) { return false; }`, then `tiles.remove(c);`.
```


```test
forbid(".sort");
check("canSpell(\"listen\", \"silent\")", true);
check("canSpell(\"letters\", \"settler\")", true);
check("canSpell(\"toot\", \"loot\")", false, "`canSpell(\"toot\", \"loot\")` should be `false`: toot needs two t's, and loot has one.");
check("canSpell(\"cat\", \"tacocat\")", true);
check("canSpell(\"\", \"abc\")", true);
check("canSpell(\"abc\", \"\")", false);
```

```starter
import java.util.*;

// A multiset: each distinct letter with how many copies it has
class Bag {
    HashMap<Character, Integer> counts = new HashMap<>();
    int size = 0;

    void add(char c) {
        // Step 1

    }

    int count(char c) {
        // Step 1
        return 0;
    }

    void remove(char c) {
        // Step 2

    }

    int distinct() {
        return counts.size();
    }
}

public class Main {

    static boolean canSpell(String word, String letters) {
        // Step 3
        return false;
    }

    public static void main(String[] args) {
        Bag fruit = new Bag();
        for (char c : "banana".toCharArray()) {
            fruit.add(c);
        }
        System.out.println("a appears " + fruit.count('a') + " times");
        System.out.println(fruit.distinct() + " different letters");
        System.out.println("listen from silent: " + canSpell("listen", "silent"));
    }
}
```

```solution
import java.util.*;

// A multiset: each distinct letter with how many copies it has
class Bag {
    HashMap<Character, Integer> counts = new HashMap<>();
    int size = 0;

    void add(char c) {
        counts.put(c, count(c) + 1);
        size++;
    }

    int count(char c) {
        return counts.getOrDefault(c, 0);
    }

    void remove(char c) {
        if (count(c) == 0) {
            throw new RuntimeException("There is no " + c);
        }
        if (count(c) == 1) {
            counts.remove(c);
        } else {
            counts.put(c, count(c) - 1);
        }
        size--;
    }

    int distinct() {
        return counts.size();
    }
}

public class Main {

    static boolean canSpell(String word, String letters) {
        Bag tiles = new Bag();
        for (char c : letters.toCharArray()) {
            tiles.add(c);
        }
        for (char c : word.toCharArray()) {
            if (tiles.count(c) == 0) {
                return false;
            }
            tiles.remove(c);
        }
        return true;
    }

    public static void main(String[] args) {
        Bag fruit = new Bag();
        for (char c : "banana".toCharArray()) {
            fruit.add(c);
        }
        System.out.println("a appears " + fruit.count('a') + " times");
        System.out.println(fruit.distinct() + " different letters");
        System.out.println("listen from silent: " + canSpell("listen", "silent"));
    }
}
```

## Quiz: Sets
id: c12-quiz-sets

A = {1, 2, 3, 4} and B = {3, 4, 5}.

### Question
What is A ∪ B?
- [ ] {3, 4}
- [x] {1, 2, 3, 4, 5}
- [ ] {1, 2, 3, 4, 3, 4, 5}
- [ ] {1, 2, 5}
> Everything in either set, each once.

### Question
What is A ∩ B?
- [x] {3, 4}
- [ ] {1, 2, 5}
- [ ] {1, 2, 3, 4, 5}
- [ ] {}
> Only what's in both.

### Question
What is B − A?
- [ ] {1, 2}
- [x] {5}
- [ ] {3, 4}
- [ ] {1, 2, 5}
> What's in B but not in A. A − B would be {1, 2}.

### Question
The universe is U = {1, 2, ..., 10}, and E is the even numbers in U. What is E′?
- [ ] {2, 4, 6, 8, 10}
- [x] {1, 3, 5, 7, 9}
- [ ] {}
- [ ] Every odd number
> The complement is relative to the universe: the odd numbers from 1 to 10.

### Question
How many members does the multiset {a, a, b, c, c, c} have, and how many distinct ones?
- [ ] 3 and 3
- [x] 6 and 3
- [ ] 6 and 6
- [ ] 3 and 6
> As a plain set it would be {a, b, c}.

# Lesson: Union-find

Merging sets in (almost) O(1).

## Exercise: Union-find
id: c12-union-find
viz: forest

Sometimes you have a fixed collection of items, split into groups (**disjoint sets**: every item is in exactly one), and you need two things fast:

- **union(a, b)**: merge a's group and b's group.
- **find(x)**: which group is x in? Two items are in the same group exactly when `find` gives the same answer.

Uses: Kruskal's minimum spanning tree algorithm (Chapter 14), building mazes that are always solvable, and keeping track of which computers on a network can reach each other.

The trick is to store each group as a tree whose links point **upward**, from child to parent. The root is the group's **representative**, and it's nothing special: just the item that happens to be on top. `find(x)` follows the parent links up to the root. `union` links one root under the other.

The whole forest fits in one array: `parent[i]` is i's parent, and a root is its own parent. Items are numbered 0 to n − 1. At the start every item is alone in its own group (that's **make-set**): `parent[i] = i`.

### Step 1
Complete `find(x)`: follow `parent` links up from `x` until you reach the root.

```hint
`while (parent[x] != x) { x = parent[x]; }`, then return `x`.
```


```test
given("UnionFind uf = new UnionFind(10); uf.parent = new int[]{0, 0, 1, 1, 3, 5, 5, 6, 8, 8};");
check("uf.find(4)", 0, "With parent = {0, 0, 1, 1, 3, 5, 5, 6, 8, 8}, `find(4)` goes 4 → 3 → 1 → 0. It should return 0.");
check("uf.find(7)", 5);
check("uf.find(9)", 8);
check("uf.find(0)", 0);
```

### Step 2
Complete `union(a, b)`: find both roots. If they're the same, `a` and `b` are already together, and there's nothing to do. Otherwise make `b`'s root a child of `a`'s root. The starter draws the forest after each union.

```hint
`int rootA = find(a);`, `int rootB = find(b);`. If they're equal, `return;`. Otherwise `parent[rootB] = rootA;`.
```


```test
given("UnionFind uf = new UnionFind(6); uf.union(0, 1); uf.union(2, 3); uf.union(1, 3);", "`union(0, 1)`, `union(2, 3)` and `union(1, 3)`");
check("uf.connected(0, 2)", true);
check("uf.connected(0, 4)", false);
also("uf.union(3, 0); uf.union(4, 5);", "`union(3, 0)`, which should change nothing, and `union(4, 5)`");
const roots = new Set(range(6).map((i) => call(`uf.find(${i})`)));
expect(roots.size === 2, `After those unions there should be 2 groups, {0, 1, 2, 3} and {4, 5}. Your forest has ${roots.size} root${roots.size === 1 ? "" : "s"}.`);
```

### Step 3
Which root goes under which? Linking blindly can build a long chain. Run `union(1, 0)`, `union(2, 1)`, `union(3, 2)`, ... and every new item becomes the root above everything before it: a tree of height n − 1, and `find` becomes O(n).

**Union by weight** fixes this: hang the **smaller** tree (fewer nodes) under the root of the bigger one. `size[r]` holds the number of nodes in the tree with root `r`. Change `union` to compare sizes, link the smaller root under the bigger root, and add the smaller tree's size to the bigger one's. If both trees are the same size, `a`'s root stays on top.

```hint
After the equality check: `if (size[rootA] < size[rootB])`, swap `rootA` and `rootB`. Then `parent[rootB] = rootA;` and `size[rootA] += size[rootB];`.
```


```test
given("UnionFind uf = new UnionFind(1000); for (int i = 1; i < 1000; i++) { uf.union(i, i - 1); }", "`union(1, 0)`, `union(2, 1)`, ..., `union(999, 998)`");
const p = call("uf.parent"), depth = (x) => { let d = 0; while (p[x] !== x) { x = p[x]; d++; } return d; };
const tallest = Math.max(...range(1000).map(depth));
expect(tallest <= 9, `After union(1, 0), union(2, 1), ..., union(999, 998), the tree should stay short: at most log₂ 1000 ≈ 9 levels. Yours has a path ${tallest} links long.`);
check("uf.size[uf.find(0)]", 1000, "The root's `size` should count all 1,000 items in its tree.");
given("UnionFind uf = new UnionFind(8); uf.union(0, 1); uf.union(0, 2); uf.union(3, 4); uf.union(3, 0);");
check("uf.find(3)", 0, "`union(3, 0)` joins a tree of 2 (root 3) with a tree of 3 (root 0). The smaller tree should go under the bigger one, so 0 stays the root.");
```

With union by weight, a tree's height grows only when it merges with a tree at least as big, so it's at most log₂ n. That's a guarantee: `find` is O(log n), however the unions come.

```chart
(() => { const x = range(1, 21).map((i) => 50 * i);
return {title: "Tallest tree after union(i, i − 1) for every i", xlabel: "n (items)", ylabel: "height", x,
 series: [{name: "your union-find", y: when(3, () => x.map(fn("tallestAfterChain")))},
          {name: "log₂ n", y: x.map((n) => Math.round(Math.log2(n) * 100) / 100), dashed: true}],
 note: "Without union by weight, this sequence builds one chain: height n − 1, off the top of this chart."}; })()
```

```starter
class UnionFind {
    int[] parent;
    int[] size;     // nodes in the tree under each root

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;      // everyone starts as their own root
            size[i] = 1;
        }
    }

    int find(int x) {
        // Step 1
        return x;
    }

    void union(int a, int b) {
        // Steps 2 and 3

    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    // The height of the forest after union(1, 0), union(2, 1), ...
    static int tallestAfterChain(int n) {
        UnionFind uf = new UnionFind(n);
        for (int i = 1; i < n; i++) {
            uf.union(i, i - 1);
        }
        int tallest = 0;
        for (int i = 0; i < n; i++) {
            tallest = Math.max(tallest, depth(uf, i));
        }
        return tallest;
    }

    // How many links there are from x up to its root
    static int depth(UnionFind uf, int x) {
        int d = 0;
        while (uf.parent[x] != x) {
            x = uf.parent[x];
            d++;
        }
        return d;
    }

    public static void main(String[] args) {
        UnionFind uf = new UnionFind(10);
        int[][] pairs = {{1, 0}, {2, 3}, {4, 5}, {3, 1}, {6, 7}, {8, 9}, {7, 5}};
        for (int[] pair : pairs) {
            uf.union(pair[0], pair[1]);
            Viz.draw("after union(" + pair[0] + ", " + pair[1] + ")");
        }
        System.out.println("0 and 2 connected: " + uf.connected(0, 2));
        System.out.println("0 and 9 connected: " + uf.connected(0, 9));
    }
}
```

```solution
class UnionFind {
    int[] parent;
    int[] size;     // nodes in the tree under each root

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;      // everyone starts as their own root
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    // The height of the forest after union(1, 0), union(2, 1), ...
    static int tallestAfterChain(int n) {
        UnionFind uf = new UnionFind(n);
        for (int i = 1; i < n; i++) {
            uf.union(i, i - 1);
        }
        int tallest = 0;
        for (int i = 0; i < n; i++) {
            tallest = Math.max(tallest, depth(uf, i));
        }
        return tallest;
    }

    // How many links there are from x up to its root
    static int depth(UnionFind uf, int x) {
        int d = 0;
        while (uf.parent[x] != x) {
            x = uf.parent[x];
            d++;
        }
        return d;
    }

    public static void main(String[] args) {
        UnionFind uf = new UnionFind(10);
        int[][] pairs = {{1, 0}, {2, 3}, {4, 5}, {3, 1}, {6, 7}, {8, 9}, {7, 5}};
        for (int[] pair : pairs) {
            uf.union(pair[0], pair[1]);
            Viz.draw("after union(" + pair[0] + ", " + pair[1] + ")");
        }
        System.out.println("0 and 2 connected: " + uf.connected(0, 2));
        System.out.println("0 and 9 connected: " + uf.connected(0, 9));
    }
}
```

## Exercise: Path compression
id: c12-path-compression
viz: forest

One more trick makes union-find astonishingly fast. When `find(x)` walks up to the root, it has just learned the root of **every** node on that path. So on the way, point them all **straight at the root**. The next `find` on any of them takes a single step. The tree flattens itself as it's used.

```output
 before find(4)     after
       0              0
       │          ┌──┬┴─┐
       1          1  3  4
       │
       3
       │
       4
```

With union by weight *and* path compression, a long run of operations costs so little per operation that it's effectively constant. (The exact bound grows like the inverse Ackermann function, which is below 5 for any n you could ever store.)

### Step 1
Change `find(x)` to compress the path. First walk up to find `root`. Then walk the path **again** from `x`, setting each node's parent to `root`.

```hint
`int root = x; while (parent[root] != root) { root = parent[root]; }`. Then `while (parent[x] != root)`: save `int next = parent[x];`, set `parent[x] = root;`, and `x = next;`. Return `root`.
```


```test
given("UnionFind uf = new UnionFind(8); uf.parent = new int[]{0, 0, 1, 2, 3, 0, 5, 7}; int root = uf.find(4);", "`find(4)` on the chain 4 → 3 → 2 → 1 → 0");
check("root", 0);
const p = call("uf.parent");
expect([1, 2, 3, 4].every((i) => p[i] === 0), `After \`find(4)\` on the chain 4 → 3 → 2 → 1 → 0, all of 4, 3, 2 and 1 should point straight at 0. \`parent\` is now ${show(p)}.`);
expect(p[6] === 5 && p[5] === 0 && p[7] === 7, "Nodes that weren't on the path shouldn't change.");
given("UnionFind uf = new UnionFind(3); int root = uf.find(2);", "`find(2)` in a forest of three single nodes");
check("root", 2);
check("uf.parent", [0, 1, 2], "`find` on a root shouldn't change anything.");
```

### Step 2
Use it. Complete `countGroups(n, pairs)`: there are `n` people and an array of friendships, each one a pair `{a, b}`. Friends of friends are in the same group. How many groups are there? Start with n groups; each union of two people who weren't connected yet merges two groups into one.

```hint
`int groups = n;`. For each `int[] pair`: `if (!uf.connected(pair[0], pair[1])) { uf.union(pair[0], pair[1]); groups--; }`.
```


```test
check("countGroups(5, new int[][]{{0, 1}, {1, 2}, {3, 4}})", 2);
check("countGroups(5, new int[][]{})", 5);
check("countGroups(4, new int[][]{{0, 1}, {1, 0}, {2, 3}, {0, 3}})", 1);
check("countGroups(1, new int[][]{})", 1);
```

### Step 3
Complete `allConnectedAfter(n, pairs)`: friendships are made in the order of `pairs`. Return the index in `pairs` of the friendship that **first** puts all n people in one group, or -1 if that never happens.

```hint
The same loop, with an index `i`: right after `groups--`, `if (groups == 1) { return i; }`. After the loop, return -1.
```


```test
check("allConnectedAfter(4, new int[][]{{0, 1}, {2, 3}, {1, 0}, {1, 2}, {0, 3}})", 3);
check("allConnectedAfter(3, new int[][]{{0, 1}})", -1);
check("allConnectedAfter(2, new int[][]{{1, 0}})", 0);
given("int[][] pairs = new int[1999][]; for (int i = 0; i < 1000; i++) { pairs[i] = new int[]{2 * i, 2 * i + 1}; } for (int i = 0; i < 999; i++) { pairs[1000 + i] = new int[]{2 * i, 2 * i + 2}; }", "making 1,999 pairs of 2,000 people");
check("allConnectedAfter(2000, pairs)", 1998);
```

```starter
class UnionFind {
    int[] parent;
    int[] size;     // nodes in the tree under each root

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;      // everyone starts as their own root
            size[i] = 1;
        }
    }

    int find(int x) {
        // Step 1: also point every node on the path at the root
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static int countGroups(int n, int[][] pairs) {
        UnionFind uf = new UnionFind(n);
        // Step 2
        return 0;
    }

    static int allConnectedAfter(int n, int[][] pairs) {
        UnionFind uf = new UnionFind(n);
        // Step 3
        return -1;
    }

    public static void main(String[] args) {
        UnionFind uf = new UnionFind(8);
        uf.parent = new int[]{0, 0, 1, 2, 3, 0, 5, 7};  // 4 → 3 → 2 → 1 → 0
        int x = 4;
        Viz.draw("before find(4)");
        uf.find(x);
        Viz.draw("after find(4)");
        System.out.println(countGroups(5, new int[][]{{0, 1}, {1, 2}, {3, 4}})
                + " groups");
    }
}
```

```solution
class UnionFind {
    int[] parent;
    int[] size;     // nodes in the tree under each root

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;      // everyone starts as their own root
            size[i] = 1;
        }
    }

    int find(int x) {
        int root = x;
        while (parent[root] != root) {
            root = parent[root];
        }
        while (parent[x] != root) {
            int next = parent[x];
            parent[x] = root;
            x = next;
        }
        return root;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static int countGroups(int n, int[][] pairs) {
        UnionFind uf = new UnionFind(n);
        int groups = n;
        for (int[] pair : pairs) {
            if (!uf.connected(pair[0], pair[1])) {
                uf.union(pair[0], pair[1]);
                groups--;
            }
        }
        return groups;
    }

    static int allConnectedAfter(int n, int[][] pairs) {
        UnionFind uf = new UnionFind(n);
        int groups = n;
        for (int i = 0; i < pairs.length; i++) {
            int a = pairs[i][0];
            int b = pairs[i][1];
            if (!uf.connected(a, b)) {
                uf.union(a, b);
                groups--;
                if (groups == 1) {
                    return i;
                }
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        UnionFind uf = new UnionFind(8);
        uf.parent = new int[]{0, 0, 1, 2, 3, 0, 5, 7};  // 4 → 3 → 2 → 1 → 0
        int x = 4;
        Viz.draw("before find(4)");
        uf.find(x);
        Viz.draw("after find(4)");
        System.out.println(countGroups(5, new int[][]{{0, 1}, {1, 2}, {3, 4}})
                + " groups");
    }
}
```

## Quiz: Union-find
id: c12-quiz-uf

All questions use parent = [0, 0, 1, 1, 3, 5, 5, 6].

### Question
What does `find(4)` return?
- [ ] 3
- [ ] 1
- [x] 0
- [ ] 4
> 4 → 3 → 1 → 0, and 0 is its own parent.

### Question
How many groups are there?
- [ ] 1
- [x] 2
- [ ] 3
- [ ] 8
> The roots are 0 (with 1, 2, 3, 4) and 5 (with 6, 7).

### Question
With union by weight, `union(7, 2)` links which root under which?
- [ ] 0 under 5
- [x] 5 under 0
- [ ] 7 under 2
- [ ] 2 under 7
> 7's root is 5 (3 nodes); 2's root is 0 (5 nodes). The smaller tree goes under the bigger root.

### Question
After `find(4)` **with** path compression, what are `parent[4]`, `parent[3]` and `parent[1]`?
- [ ] 3, 1, 0
- [x] 0, 0, 0
- [ ] 4, 3, 1
- [ ] 0, 1, 0
> Everything on the path now points straight at the root.

### Question
Which of these is a use of union-find?
- [ ] Sorting an array
- [x] Kruskal's minimum spanning tree algorithm, and making mazes
- [ ] Searching a sorted array
- [ ] Balancing a BST
> Both need to ask "are these two already connected?" over and over while merging groups.

# Lesson: Bit vectors

A set in a single number.

## Exercise: Bit vectors
id: c12-bitvector

If the universe is small and fixed, there's a remarkably compact way to store a subset: **one bit per possible member**, 1 if it's in the set and 0 if not. With U = {a, b, c, d, e, f, g}, the set {b, c, d} is:

```output
U:  a b c d e f g
A:  0 1 1 1 0 0 0
```

A Java `int` has 32 bits. Item number i of the universe is bit `1 << i` (that's 2ⁱ). The given `bitString` prints the bits in universe order, as above.

The payoff: the computer combines every bit of two numbers in a single instruction. Union and intersection are exactly **or** and **and**, bit by bit:

| Operation | Java |
|---|---|
| A ∪ B | `a \| b` |
| A ∩ B | `a & b` |
| A − B | `a & ~b` (in A and not in B) |
| A′ | `~a & full` (not in A, but in U) |

Here `full = (1 << n) - 1`, all n bits set: the whole universe. Why not just `~a` for the complement? It flips all **32** bits, also the ones that don't stand for any item. The `& full` clears those again.

### Step 1
Complete `toBits(letters)`: the number with bit i set for every letter in the string, where a is letter 0, b is letter 1, and so on. And `fromBits(bits)`: the letters whose bit is set, in alphabetical order.

```hint
The number of a letter is `c - 'a'`. To put it in the set: `bits = bits | (1 << (c - 'a'));`. To test bit i: `(bits & (1 << i)) != 0`. The letter with number i is `(char) ('a' + i)`.
```


```test
check("bitString(toBits(\"bcd\"), 7)", "0111000");
check("toBits(\"\")", 0);
check("toBits(\"a\")", 1);
check("toBits(\"ga\")", 65);
check("fromBits(toBits(\"dbf\"))", "bdf");
check("fromBits(0)", "");
check("fromBits(toBits(\"zebra\"))", "aberz");
```

### Step 2
Complete `union(a, b)`, `intersection(a, b)` and `difference(a, b)`: each is **one** expression, no loops.

```hint
`return a | b;`, `return a & b;` and `return a & ~b;`.
```


```test
for (const f of ["union", "intersection", "difference"]) expect(!hasLoop(f), `\`${f}\` doesn't need a loop: one bit operator does the whole set at once.`);
check("fromBits(union(toBits(\"bcd\"), toBits(\"def\")))", "bcdef");
check("fromBits(intersection(toBits(\"bcd\"), toBits(\"def\")))", "d");
check("fromBits(difference(toBits(\"bcdf\"), toBits(\"def\")))", "bc");
check("difference(56, 56)", 0);
```

### Step 3
Complete `complement(a, n)` for a universe of `n` items, and `size(bits)`: how many bits are set. For counting, a neat trick: `bits & (bits - 1)` clears the lowest bit that's set. Count how many times you can do that before reaching 0.

```hint
`int full = (1 << n) - 1; return ~a & full;`. For `size`: `while (bits != 0) { bits = bits & (bits - 1); count++; }`.
```


```test
forbid("Integer.bitCount", "Integer.toBinaryString");
check("fromBits(complement(toBits(\"bcd\"), 7))", "aefg");
check("complement(0, 5)", 31);
check("complement(31, 5)", 0);
check("complement(5, 8)", 250, "`complement(5, 8)` should be 250. Flip only the n bits of the universe: after `~a`, clear the rest with `& ((1 << n) - 1)`.");
check("size(0)", 0);
check("size(toBits(\"bcd\"))", 3);
check("size((1 << 30) - 1)", 30);
```

```starter
public class Main {

    // The first n bits, starting with bit 0, like 0111000
    static String bitString(int bits, int n) {
        String s = "";
        for (int i = 0; i < n; i++) {
            s += (bits & (1 << i)) != 0 ? "1" : "0";
        }
        return s;
    }

    static int toBits(String letters) {
        int bits = 0;
        // Step 1

        return bits;
    }

    static String fromBits(int bits) {
        String letters = "";
        // Step 1

        return letters;
    }

    static int union(int a, int b) {
        // Step 2
        return 0;
    }

    static int intersection(int a, int b) {
        // Step 2
        return 0;
    }

    static int difference(int a, int b) {
        // Step 2
        return 0;
    }

    static int complement(int a, int n) {
        // Step 3
        return 0;
    }

    static int size(int bits) {
        // Step 3
        return 0;
    }

    public static void main(String[] args) {
        int a = toBits("bcd");
        int b = toBits("def");
        System.out.println("A       " + bitString(a, 7));
        System.out.println("B       " + bitString(b, 7));
        System.out.println("A or B  " + bitString(union(a, b), 7));
        System.out.println("A and B " + bitString(intersection(a, b), 7));
        System.out.println("A - B   " + bitString(difference(a, b), 7));
        System.out.println("not A   " + bitString(complement(a, 7), 7));
        System.out.println("A has " + size(a) + " members");
    }
}
```

```solution
public class Main {

    // The first n bits, starting with bit 0, like 0111000
    static String bitString(int bits, int n) {
        String s = "";
        for (int i = 0; i < n; i++) {
            s += (bits & (1 << i)) != 0 ? "1" : "0";
        }
        return s;
    }

    static int toBits(String letters) {
        int bits = 0;
        for (char c : letters.toCharArray()) {
            bits = bits | (1 << (c - 'a'));
        }
        return bits;
    }

    static String fromBits(int bits) {
        String letters = "";
        for (int i = 0; i < 26; i++) {
            if ((bits & (1 << i)) != 0) {
                letters += (char) ('a' + i);
            }
        }
        return letters;
    }

    static int union(int a, int b) {
        return a | b;
    }

    static int intersection(int a, int b) {
        return a & b;
    }

    static int difference(int a, int b) {
        return a & ~b;
    }

    static int complement(int a, int n) {
        int full = (1 << n) - 1;
        return ~a & full;
    }

    static int size(int bits) {
        int count = 0;
        while (bits != 0) {
            bits = bits & (bits - 1);
            count++;
        }
        return count;
    }

    public static void main(String[] args) {
        int a = toBits("bcd");
        int b = toBits("def");
        System.out.println("A       " + bitString(a, 7));
        System.out.println("B       " + bitString(b, 7));
        System.out.println("A or B  " + bitString(union(a, b), 7));
        System.out.println("A and B " + bitString(intersection(a, b), 7));
        System.out.println("A - B   " + bitString(difference(a, b), 7));
        System.out.println("not A   " + bitString(complement(a, 7), 7));
        System.out.println("A has " + size(a) + " members");
    }
}
```

:::tip Java has one ready
`java.util.BitSet` is a bit vector that can be longer than 32 bits. It's an array of 64-bit `long`s inside, with methods such as `set(i)`, `get(i)`, `or` and `and`.
:::

## Exercise: A meeting finder
id: c12-bit-schedule

A real use: finding a meeting time. A workday from 9:00 to 17:00 has 16 half-hour **slots**, numbered 0 (9:00) to 15 (16:30). Each person's busy slots make a bit vector. A slot is free for everyone when nobody is busy then: the **complement of the union** of everyone's busy bits.

```output
Ann  1100000011000000
Bo   0011000000001100
Cy   0000110000000000
all  1111110011001100
free 0000001100110011
```

### Step 1
Complete `busyBits(slots)`: the bit vector with a 1 for each slot number in the array. And `freeForAll(schedules, n)`: `schedules` holds one array of busy slots per person; return the bit vector of slots where **nobody** is busy, for `n` slots.

```hint
`bits = bits | (1 << s);` for each slot. For everyone: start with `int busy = 0;`, `busy = busy | busyBits(person);`, and return `~busy & ((1 << n) - 1)`.
```


```test
check("busyBits(new int[]{0, 1, 8, 9})", 771);
check("busyBits(new int[]{})", 0);
check("bitString(freeForAll(new int[][]{{0, 1, 8, 9}, {2, 3, 12, 13}, {4, 5}}, 16), 16)", "0000001100110011");
check("freeForAll(new int[][]{}, 4)", 15, "With nobody busy, every slot is free.");
check("freeForAll(new int[][]{{0, 1, 2, 3}}, 4)", 0);
```

### Step 2
A meeting needs an **hour**: two free slots in a row. Shift the free bits right by one: `free >> 1` lines slot s + 1 up with slot s. AND them, and bit s survives only if slot s **and** slot s + 1 are both free. Complete `firstFreeHour(free, n)`: the earliest slot s that starts a free hour, or -1 if there's none.

```hint
`int both = free & (free >> 1);`, then the first `s` from 0 to `n - 1` with `(both & (1 << s)) != 0`.
```


```test
check("firstFreeHour(freeForAll(new int[][]{{0, 1, 8, 9}, {2, 3, 12, 13}, {4, 5}}, 16), 16)", 6, "Slots 6 and 7 (12:00 and 12:30) are the first free hour.");
check("firstFreeHour(5, 4)", -1, "In 5, bits 0 and 2 are set: slots 0 and 2 are free, but no two in a row.");
check("firstFreeHour(12, 4)", 2);
check("firstFreeHour(15, 4)", 0);
check("firstFreeHour(8, 4)", -1, "In 8, only bit 3 is set. Slot 3 is the last slot; an hour starting there would run past the end of the day.");
```

```starter
public class Main {

    // The first n bits, starting with bit 0, like 0111000
    static String bitString(int bits, int n) {
        String s = "";
        for (int i = 0; i < n; i++) {
            s += (bits & (1 << i)) != 0 ? "1" : "0";
        }
        return s;
    }

    static String timeOf(int slot) {
        return (9 + slot / 2) + (slot % 2 == 0 ? ":00" : ":30");
    }

    static int busyBits(int[] slots) {
        // Step 1
        return 0;
    }

    static int freeForAll(int[][] schedules, int n) {
        // Step 1
        return 0;
    }

    static int firstFreeHour(int free, int n) {
        // Step 2
        return -1;
    }

    public static void main(String[] args) {
        int[] ann = {0, 1, 8, 9};       // 9:00-10:00 and 13:00-14:00
        int[] bo = {2, 3, 12, 13};
        int[] cy = {4, 5};
        int free = freeForAll(new int[][]{ann, bo, cy}, 16);
        System.out.println("free: " + bitString(free, 16));
        int start = firstFreeHour(free, 16);
        System.out.println("meet at " + (start == -1 ? "never" : timeOf(start)));
    }
}
```

```solution
public class Main {

    // The first n bits, starting with bit 0, like 0111000
    static String bitString(int bits, int n) {
        String s = "";
        for (int i = 0; i < n; i++) {
            s += (bits & (1 << i)) != 0 ? "1" : "0";
        }
        return s;
    }

    static String timeOf(int slot) {
        return (9 + slot / 2) + (slot % 2 == 0 ? ":00" : ":30");
    }

    static int busyBits(int[] slots) {
        int bits = 0;
        for (int s : slots) {
            bits = bits | (1 << s);
        }
        return bits;
    }

    static int freeForAll(int[][] schedules, int n) {
        int busy = 0;
        for (int[] person : schedules) {
            busy = busy | busyBits(person);
        }
        return ~busy & ((1 << n) - 1);
    }

    static int firstFreeHour(int free, int n) {
        int both = free & (free >> 1);
        for (int s = 0; s < n; s++) {
            if ((both & (1 << s)) != 0) {
                return s;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] ann = {0, 1, 8, 9};       // 9:00-10:00 and 13:00-14:00
        int[] bo = {2, 3, 12, 13};
        int[] cy = {4, 5};
        int free = freeForAll(new int[][]{ann, bo, cy}, 16);
        System.out.println("free: " + bitString(free, 16));
        int start = firstFreeHour(free, 16);
        System.out.println("meet at " + (start == -1 ? "never" : timeOf(start)));
    }
}
```

## Quiz: Bit vectors
id: c12-quiz-bits

U = {a, b, c, d, e, f, g}, A = 0111000 and B = 0001110, written in universe order.

### Question
What is A ∪ B?
- [x] 0111110
- [ ] 0001000
- [ ] 0110000
- [ ] 1000111
> OR: a bit is 1 if it's 1 in either. That's {b, c, d, e, f}.

### Question
What is A − B?
- [ ] 0001000
- [x] 0110000
- [ ] 0000110
- [ ] 0111110
> A AND (NOT B): keep A's bits where B has a 0. That's {b, c}.

### Question
In Java, why isn't `~a` alone the complement of `a` in U?
- [ ] `~` isn't a Java operator
- [x] It flips all 32 bits of the `int`, also the 25 that don't stand for any member of U
- [ ] It's too slow
- [ ] It sorts the bits

> `~a & ((1 << 7) - 1)` keeps only the 7 bits that belong to U.

### Question
When is a bit vector a good way to store sets?
- [ ] When the items could be anything, like arbitrary strings
- [x] When the universe is small, fixed and numbered, like days, seats or the letters A-Z
- [ ] When the sets need duplicates
- [ ] Never: arrays are always better
> You need one bit for every possible member. In return, union and intersection are a single instruction for each 64 members.

### Question
How many members does the set 1011001 have?
- [ ] 3
- [x] 4
- [ ] 7
- [ ] 89
> One per 1 bit.

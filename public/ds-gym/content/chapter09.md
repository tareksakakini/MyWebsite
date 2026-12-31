---
chapter: 9
title: Binary Search Trees
---

A sorted array makes searching fast (binary search) but adding slow (everything shifts over). A **binary search tree** keeps its items in order *and* lets you add and remove them by walking a single path. In this chapter you'll search, add to and remove from binary search trees, and see the one weakness that the next chapter's balanced trees fix.

# Lesson: Searching a BST

Smaller to the left, bigger to the right.

## Exercise: Search
id: c9-search
viz: tree

A **binary search tree** (BST) is a binary tree with one ordering rule, for **every** node:

- everything in its **left** subtree is **smaller** than it, and
- everything in its **right** subtree is **bigger** than it.

```output
          50
      ┌───┴───┐
      30      70
    ┌─┴─┐   ┌─┴─┐
    20  40  60  80
      ┌─┴─┐ └─┐
      35  45  65
```

To search for a value, start at the root and compare:

- equal: found it.
- smaller: it can only be in the left subtree. Go left.
- bigger: go right.
- nowhere to go (`null`): it isn't in the tree.

Searching for 45: 45 < 50, go left; 45 > 30, go right; 45 > 40, go right; found. Each comparison throws away a whole subtree, just like binary search throws away half the array. In a well-shaped tree that's O(log n).

### Step 1
Complete `contains(node, target)` recursively.

```hint
Four cases, in this order: `node == null` returns `false`; `target == node.value` returns `true`; `target < node.value` searches `node.left`; otherwise search `node.right`.
```


```test
expect(isRecursive("contains"), "Write `contains` recursively.");
for (const v of [50, 30, 45, 65, 80, 20]) check(`contains(root, ${v})`, true);
for (const v of [10, 33, 55, 90]) check(`contains(root, ${v})`, false);
check("contains(null, 5)", false);
const order = [], mid = (lo, hi) => { if (lo <= hi) { const m = (lo + hi) >> 1; order.push(m); mid(lo, m - 1); mid(m + 1, hi); } };
mid(0, 1022);
given(`Node big = build(${ints(order)});`, "building a well-shaped tree of 1,023 values");
const n = compares("contains(big, 777)");
expect(n <= 30, `Searching a well-shaped BST of 1,023 values should take about 2 comparisons per level, 10 levels: at most 30. Yours took ${n}. Only go down one side.`);
```

### Step 2
Complete `findPath(root, target)` with a **loop** instead of recursion: walk down from the root with a variable `current`, and return the list of values you visited, whether or not you find `target`. Call `Viz.draw("at " + current.value)` at each node so you can watch.

```hint
`while (current != null)`: add `current.value` to `path`. If it's the target, `break`. Otherwise move `current` left or right.
```


```test
expect(hasLoop("findPath") && !isRecursive("findPath"), "Write `findPath` with a loop, not recursion.");
check("findPath(root, 45)", [50, 30, 40, 45]);
check("findPath(root, 65)", [50, 70, 60, 65]);
check("findPath(root, 33)", [50, 30, 40, 35], "`findPath(root, 33)` should be [50, 30, 40, 35]: 33 isn't there, and the search ends when 35 has no left child.");
check("findPath(root, 50)", [50]);
check("findPath(null, 50)", []);
```

### Step 3
Complete `smallest(node)` and `largest(node)`: return the smallest and largest **value** in a non-empty tree. They don't need to compare any values. Where does the BST rule put the smallest one?

```hint
`while (node.left != null) { node = node.left; }`, then return `node.value`. For the largest, go right.
```


```test
forbid("Math.min", "Math.max");
check("smallest(root)", 20);
check("largest(root)", 80);
check("smallest(root.right)", 60);
check("largest(root.left)", 45);
check("smallest(new Node(9))", 9);
const n = compares("smallest(root)") + compares("largest(root)");
expect(n === 0, `\`smallest\` and \`largest\` don't need to compare any values: just follow the links. Yours made ${n} comparisons.`);
```

```starter
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    static Node root = build(new int[]{50, 30, 70, 20, 40, 60, 80, 35, 45, 65});

    static boolean contains(Node node, int target) {
        // Step 1
        return false;
    }

    static ArrayList<Integer> findPath(Node root, int target) {
        ArrayList<Integer> path = new ArrayList<>();
        Node current = root;
        // Step 2: loop down from the root

        return path;
    }

    static int smallest(Node node) {
        // Step 3
        return 0;
    }

    static int largest(Node node) {
        // Step 3
        return 0;
    }

    // You'll write your own add in the next lesson
    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        System.out.println("has 45: " + contains(root, 45));
        System.out.println("path to 45: " + findPath(root, 45));
        System.out.println("smallest: " + smallest(root));
        System.out.println("largest: " + largest(root));
    }
}
```

```solution
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    static Node root = build(new int[]{50, 30, 70, 20, 40, 60, 80, 35, 45, 65});

    static boolean contains(Node node, int target) {
        if (node == null) {
            return false;
        }
        if (target == node.value) {
            return true;
        }
        if (target < node.value) {
            return contains(node.left, target);
        }
        return contains(node.right, target);
    }

    static ArrayList<Integer> findPath(Node root, int target) {
        ArrayList<Integer> path = new ArrayList<>();
        Node current = root;
        while (current != null) {
            path.add(current.value);
            Viz.draw("at " + current.value);
            if (target == current.value) {
                break;
            }
            if (target < current.value) {
                current = current.left;
            } else {
                current = current.right;
            }
        }
        return path;
    }

    static int smallest(Node node) {
        while (node.left != null) {
            node = node.left;
        }
        return node.value;
    }

    static int largest(Node node) {
        while (node.right != null) {
            node = node.right;
        }
        return node.value;
    }

    // You'll write your own add in the next lesson
    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        System.out.println("has 45: " + contains(root, 45));
        System.out.println("path to 45: " + findPath(root, 45));
        System.out.println("smallest: " + smallest(root));
        System.out.println("largest: " + largest(root));
    }
}
```

## Exercise: Is it a BST?
id: c9-is-bst
viz: tree

The BST rule is about whole **subtrees**, not just children. That's easy to get wrong. Look at this tree:

```output
        50
      ┌─┴─┐
      30  70
       └┐
        55
```

Every node is in the right place compared with its parent: 55 > 30, so it's a fine right child of 30. But 55 is in 50's *left* subtree, and 55 > 50, so this is **not** a BST. A search for 55 would go right at the root and never find it.

Two ways to check properly:

1. An **inorder** traversal of a BST visits the values in increasing order (you saw this in Chapter 8). So: list them, then check the list is strictly increasing.
2. Pass down the range each node must fit in. The root can be anything; its left child must be below the root's value; that child's right child must be above the child's value but *still* below the root's; and so on.

The trees here have no duplicate values: in our BSTs every value appears at most once.

### Step 1
Complete `inorder(node, out)`: add the values to the list `out` in inorder (left, node, right).

```hint
`if (node == null) { return; }`, then `inorder(node.left, out);`, `out.add(node.value);`, `inorder(node.right, out);`.
```


```test
check("ArrayList<Integer> out = new ArrayList<>(); inorder(good, out); out", [20, 30, 35, 40, 45, 50, 60, 65, 70, 80]);
```

### Step 2
Complete `isBstByInorder(root)`: list the values with `inorder`, then return `true` only if each is **strictly** bigger than the one before.

```hint
Compare neighbors in the list: `if (out.get(i - 1) >= out.get(i)) { return false; }`.
```


```test
forbid("Collections", ".sort");
check("isBstByInorder(good)", true);
check("isBstByInorder(tricky)", false);
check("isBstByInorder(null)", true);
check("isBstByInorder(new Node(5, new Node(5), null))", false, "Duplicates aren't allowed: `isBstByInorder(new Node(5, new Node(5), null))` should be `false`.");
```

### Step 3
Complete `isBst(node, low, high)` with **no list**: every value in the subtree at `node` must be strictly between `low` and `high`. The parameters have the type `Integer`, not `int`, so that they can be `null`, which means "no limit". The starter calls it as `isBst(root, null, null)`.

```hint
If `low != null && node.value <= low`, return `false`, and the same idea for `high`. Then check both sides: the left subtree gets the range `low` to `node.value`, the right one `node.value` to `high`.
```


```test
expect(isRecursive("isBst"), "Write `isBst` recursively, narrowing the range as you go down.");
check("isBst(good, null, null)", true);
check("isBst(tricky, null, null)", false, "`isBst(tricky, null, null)` should be `false`: 55 is in 50's left subtree. Checking each node against its parent isn't enough; pass the range down.");
check("isBst(null, null, null)", true);
for (const [t, want] of [[[5, null, 5], false], [[10, [5, null, 7], [15, 12, null]], true], [[10, 5, [15, 8, null]], false]]) { givenTree("t", t); check("isBst(t, null, null)", want); }
```

```starter
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }

    Node(int value, Node left, Node right) {
        this.value = value;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    static void inorder(Node node, ArrayList<Integer> out) {
        // Step 1

    }

    static boolean isBstByInorder(Node root) {
        ArrayList<Integer> out = new ArrayList<>();
        inorder(root, out);
        // Step 2
        return false;
    }

    static boolean isBst(Node node, Integer low, Integer high) {
        // Step 3
        return false;
    }

    static Node good = new Node(50,
            new Node(30,
                    new Node(20),
                    new Node(40, new Node(35), new Node(45))),
            new Node(70,
                    new Node(60, null, new Node(65)),
                    new Node(80)));

    static Node tricky = new Node(50,
            new Node(30, null, new Node(55)),
            new Node(70));

    public static void main(String[] args) {
        System.out.println("good: " + isBstByInorder(good)
                + " " + isBst(good, null, null));
        System.out.println("tricky: " + isBstByInorder(tricky)
                + " " + isBst(tricky, null, null));
    }
}
```

```solution
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }

    Node(int value, Node left, Node right) {
        this.value = value;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    static void inorder(Node node, ArrayList<Integer> out) {
        if (node == null) {
            return;
        }
        inorder(node.left, out);
        out.add(node.value);
        inorder(node.right, out);
    }

    static boolean isBstByInorder(Node root) {
        ArrayList<Integer> out = new ArrayList<>();
        inorder(root, out);
        for (int i = 1; i < out.size(); i++) {
            if (out.get(i - 1) >= out.get(i)) {
                return false;
            }
        }
        return true;
    }

    static boolean isBst(Node node, Integer low, Integer high) {
        if (node == null) {
            return true;
        }
        if (low != null && node.value <= low) {
            return false;
        }
        if (high != null && node.value >= high) {
            return false;
        }
        return isBst(node.left, low, node.value)
                && isBst(node.right, node.value, high);
    }

    static Node good = new Node(50,
            new Node(30,
                    new Node(20),
                    new Node(40, new Node(35), new Node(45))),
            new Node(70,
                    new Node(60, null, new Node(65)),
                    new Node(80)));

    static Node tricky = new Node(50,
            new Node(30, null, new Node(55)),
            new Node(70));

    public static void main(String[] args) {
        System.out.println("good: " + isBstByInorder(good)
                + " " + isBst(good, null, null));
        System.out.println("tricky: " + isBstByInorder(tricky)
                + " " + isBst(tricky, null, null));
    }
}
```

## Quiz: Searching
id: c9-quiz-search

All questions are about this BST:

```output
          50
      ┌───┴───┐
      30      70
    ┌─┴─┐   ┌─┴─┐
    20  40  60  80
      ┌─┴─┐ └─┐
      35  45  65
```

### Question
Which values does a search for **62** compare against?
- [ ] 50, 30, 40
- [x] 50, 70, 60, 65
- [ ] 50, 70, 80
- [ ] Every value in the tree
> 62 > 50, go right; 62 < 70, go left; 62 > 60, go right; 62 < 65, go left: `null`. Not found.

### Question
Where is the smallest value in a BST?
- [ ] At the root
- [ ] At the last leaf
- [x] At the end of the path that always goes left
- [ ] In the root's right subtree
> Everything smaller than a node is to its left, so keep going left until you can't.

### Question
You add 42 to this tree. Where does it go?
- [ ] Right child of 40
- [x] Left child of 45
- [ ] Right child of 35
- [ ] Left child of 50
> 42 < 50, left; 42 > 30, right; 42 > 40, right; 42 < 45, left: an empty spot.

### Question
What does an inorder traversal of a BST produce?
- [ ] The values level by level
- [x] The values in increasing order
- [ ] The values in the order they were added
- [ ] The values in decreasing order
> Left subtree (all smaller), the node, right subtree (all bigger), at every node.

### Question
What is the **worst-case** cost of searching a BST with n values?
- [ ] O(1)
- [ ] O(log n)
- [x] O(n)
- [ ] O(n log n)
> If the tree is a long chain, a search may walk all n nodes. O(log n) needs a well-shaped tree.

# Lesson: Adding

Search, and attach where the search fell off.

## Exercise: Adding to a BST
id: c9-add
viz: tree

Adding a value works just like searching for it. If you find it, it's already there: in a BST every value appears once, so there's nothing to do. If you don't, the search ends at an empty spot (a `null`), and that spot is exactly where the value belongs. Attach a new node there. New values always go in as **leaves**.

The `Tree` class wraps the nodes: it keeps the root, and how many values are in it. `add` returns `true` if it added the value and `false` if it was already there.

### Step 1
Start with the easy case: when the tree is empty, the new value becomes the root. Complete that part of `add`.

```hint
`if (root == null) { root = new Node(value); size++; return true; }`
```


```test
given("Tree t = new Tree(); boolean added = t.add(5);", "adding 5 to an empty tree");
checkTree("t.root", 5);
check("added", true, "`add` on an empty tree should return `true`.");
check("t.size", 1);
```

### Step 2
Now the general case. Walk down from the root with `current`. At each node, decide left or right. If that side is `null`, attach the new node there and stop; otherwise move `current` down and keep going. Don't forget `size`.

```hint
Inside `while (true)`: if `value < current.value`, then either `current.left == null` (attach `new Node(value)` there, `size++`, return `true`) or `current = current.left;`. The other side is the mirror image.
```


```test
const v = [50, 30, 70, 20, 40, 60, 80, 35, 45, 65];
given(`Tree t = new Tree(); ${v.map((x) => `t.add(${x});`).join(" ")}`, `adding ${v.join(", ")}`);
checkTree("t.root", bst(v));
check("t.size", 10);
also("t.add(42);", "adding 42");
checkTree("t.root", bst([...v, 42]));
```

### Step 3
If the value is already in the tree, `add` should change nothing and return `false`.

```hint
At the top of the loop: `if (value == current.value) { return false; }`.
```


```test
given("Tree t = new Tree(); t.add(50); t.add(30); t.add(70); boolean again = t.add(30);", "adding 50, 30, 70, and 30 again");
check("again", false, "Adding 30 again should return `false`.");
check("t.size", 3);
checkTree("t.root", [50, 30, 70]);
check("t.add(31)", true);
check("t.size", 4);
```

Compare with a sorted array: finding the spot is fast with binary search, but making room means shifting everything after it, O(n). The BST shifts nothing.

:::tip The recursive way
Many books, ours included, write `add` recursively, so that it returns the subtree's root: `node.left = add(node.left, value);`. Both do the same walk. You'll use the recursive version in the next exercise, and it's the one that balanced trees build on.
:::

```starter
class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

class Tree {
    Node root;
    int size = 0;

    // Returns true if value was added, false if it was already there
    boolean add(int value) {
        // Step 1: the empty tree

        Node current = root;
        // Steps 2 and 3: walk down until there's a free spot

        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Tree t = new Tree();
        int[] values = {50, 30, 70, 20, 40, 60, 80, 35, 45, 65};
        for (int v : values) {
            t.add(v);
            Viz.draw("added " + v);
        }
        System.out.println("added 42: " + t.add(42));
        System.out.println("added 42 again: " + t.add(42));
        System.out.println("size: " + t.size);
    }
}
```

```solution
class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

class Tree {
    Node root;
    int size = 0;

    // Returns true if value was added, false if it was already there
    boolean add(int value) {
        if (root == null) {
            root = new Node(value);
            size++;
            return true;
        }
        Node current = root;
        while (true) {
            if (value == current.value) {
                return false;
            }
            if (value < current.value) {
                if (current.left == null) {
                    current.left = new Node(value);
                    size++;
                    return true;
                }
                current = current.left;
            } else {
                if (current.right == null) {
                    current.right = new Node(value);
                    size++;
                    return true;
                }
                current = current.right;
            }
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Tree t = new Tree();
        int[] values = {50, 30, 70, 20, 40, 60, 80, 35, 45, 65};
        for (int v : values) {
            t.add(v);
            Viz.draw("added " + v);
        }
        System.out.println("added 42: " + t.add(42));
        System.out.println("added 42 again: " + t.add(42));
        System.out.println("size: " + t.size);
    }
}
```

## Exercise: The order matters
id: c9-shape
viz: tree

Here's the catch. A BST's shape depends entirely on the **order** the values arrive in. The first value becomes the root forever, and it decides what goes left and right. Add 7, 8, 21, 43, 76, in that order:

```output
7
└─┐
  8
  └─┐
    21
    └─┐
      43
      └─┐
        76
```

Every value is bigger than all before it, so each one goes right. This "tree" is a linked list: searching it is O(n). And real data often *does* arrive sorted, or nearly so (by date, by ID). Run the starter to see both shapes side by side.

How much does the shape cost? If you searched for every value once, the total number of nodes visited is the sum of (depth + 1) over all nodes. So the **average** search visits (total depth ÷ n) + 1 nodes.

### Step 1
Complete `depthTotal(node, depth)`: the sum of the depths of all nodes in the subtree at `node`, which is itself at `depth`. The starter calls it as `depthTotal(root, 0)`.

```hint
The empty tree gives 0. Otherwise `return depth + depthTotal(node.left, depth + 1) + depthTotal(node.right, depth + 1);`.
```


```test
expect(isRecursive("depthTotal"), "Write `depthTotal` recursively.");
check("depthTotal(chain, 0)", 10, "`depthTotal(chain, 0)` should be 0 + 1 + 2 + 3 + 4 = 10.");
check("depthTotal(bushy, 0)", 10, "`depthTotal(bushy, 0)` should be 10: the root at depth 0, two nodes at depth 1 and four at depth 2 make 0 + 2 + 8.");
check("depthTotal(null, 0)", 0);
check(`depthTotal(build(${ints(range(60))}), 0)`, 1770);
```

### Step 2
If you *know* the values in advance, you can pick a good order: add the **middle** value first, so it becomes the root, then do the same for each half. That's binary search's order, and it gives the shortest possible tree.

Complete `addMiddle(a, low, high, out)`: for the sorted `a[low..high]`, add the middle one to `out`, then do the left part (`low` to `mid - 1`), then the right part. `balancedOrder` calls it for the whole array.

```hint
`if (low > high) { return; }`, then `int mid = (low + high) / 2;`, `out.add(a[mid]);`, and two recursive calls.
```


```test
expect(isRecursive("addMiddle"), "Write `addMiddle` recursively.");
check("balancedOrder(new int[]{1, 2, 3, 4, 5, 6, 7})", [4, 2, 1, 3, 6, 5, 7]);
check("balancedOrder(new int[]{7, 8, 21, 43, 76})", [21, 7, 8, 43, 76]);
check("balancedOrder(new int[]{})", []);
given("int[] a = new int[1023]; for (int i = 0; i < a.length; i++) { a[i] = i; }", "filling `a` with 0 to 1022");
check("height(build(balancedOrder(a)))", 9);
```

The chart shows the average number of nodes a search visits, for trees built from the same values in three orders. Sorted input grows like n. Random input does pretty well, about 1.39 log₂ n. Middle-first is the best possible, about log₂ n. But you rarely get to choose the order: values arrive when they arrive. The next chapter's balanced trees fix the shape *as they go*.

```chart
(() => { const x = range(1, 16).map((i) => 20 * i), avg = (n, order) => { given(`Node t = build(${ints(order)});`); return Math.round((call("depthTotal(t, 0)") / n + 1) * 100) / 100; };
return {title: "Average nodes visited per search", xlabel: "n (values in the tree)", ylabel: "nodes visited", x,
 series: [{name: "added in sorted order", y: when(1, () => x.map((n) => avg(n, range(n))))},
          {name: "added in random order", y: when(1, () => x.map((n) => avg(n, shuffled(n))))},
          {name: "added middle-first", y: when(2, () => x.map((n) => avg(n, fn("balancedOrder")(range(n)))))}],
 note: "Sorted input makes a chain: about n/2 nodes per search. The other two stay under 15."}; })()
```

```starter
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    static int height(Node node) {
        if (node == null) {
            return -1;
        }
        return 1 + Math.max(height(node.left), height(node.right));
    }

    static int depthTotal(Node node, int depth) {
        // Step 1
        return 0;
    }

    static void addMiddle(int[] a, int low, int high, ArrayList<Integer> out) {
        // Step 2

    }

    static int[] balancedOrder(int[] a) {
        ArrayList<Integer> out = new ArrayList<>();
        addMiddle(a, 0, a.length - 1, out);
        int[] order = new int[out.size()];
        for (int i = 0; i < order.length; i++) {
            order[i] = out.get(i);
        }
        return order;
    }

    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    static Node chain = build(new int[]{7, 8, 21, 43, 76});
    static Node bushy = build(new int[]{40, 20, 60, 10, 30, 50, 70});

    public static void main(String[] args) {
        System.out.println("chain: height " + height(chain)
                + ", total depth " + depthTotal(chain, 0));
        System.out.println("bushy: height " + height(bushy)
                + ", total depth " + depthTotal(bushy, 0));
        int[] order = balancedOrder(new int[]{7, 8, 21, 43, 76});
        System.out.println("middle-first: " + Arrays.toString(order));
    }
}
```

```solution
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    static int height(Node node) {
        if (node == null) {
            return -1;
        }
        return 1 + Math.max(height(node.left), height(node.right));
    }

    static int depthTotal(Node node, int depth) {
        if (node == null) {
            return 0;
        }
        return depth + depthTotal(node.left, depth + 1)
                + depthTotal(node.right, depth + 1);
    }

    static void addMiddle(int[] a, int low, int high, ArrayList<Integer> out) {
        if (low > high) {
            return;
        }
        int mid = (low + high) / 2;
        out.add(a[mid]);
        addMiddle(a, low, mid - 1, out);
        addMiddle(a, mid + 1, high, out);
    }

    static int[] balancedOrder(int[] a) {
        ArrayList<Integer> out = new ArrayList<>();
        addMiddle(a, 0, a.length - 1, out);
        int[] order = new int[out.size()];
        for (int i = 0; i < order.length; i++) {
            order[i] = out.get(i);
        }
        return order;
    }

    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    static Node chain = build(new int[]{7, 8, 21, 43, 76});
    static Node bushy = build(new int[]{40, 20, 60, 10, 30, 50, 70});

    public static void main(String[] args) {
        System.out.println("chain: height " + height(chain)
                + ", total depth " + depthTotal(chain, 0));
        System.out.println("bushy: height " + height(bushy)
                + ", total depth " + depthTotal(bushy, 0));
        int[] order = balancedOrder(new int[]{7, 8, 21, 43, 76});
        System.out.println("middle-first: " + Arrays.toString(order));
    }
}
```

## Quiz: Adding
id: c9-quiz-insert

### Question
You add 40, 20, 60, 10, 30 to an empty BST, in that order. What is the root?
- [x] 40
- [ ] 30
- [ ] 10
- [ ] 60
> The first value added becomes the root, and it never moves.

### Question
You add 1, 2, 3, ..., 1000 to an empty BST, in that order. What is its height?
- [ ] 9
- [ ] 10
- [ ] 500
- [x] 999
> Every value goes right of everything before it: a chain of 1,000 nodes has 999 links.

### Question
Where does a newly added value always end up?
- [ ] At the root
- [x] As a leaf
- [ ] At depth 1
- [ ] Next to the most recently added value
> The search for it falls off the tree at an empty spot, and the new node fills it.

### Question
Why is adding to a BST better than adding to a sorted array?
- [ ] A BST uses less memory
- [ ] A BST keeps values in the order they were added
- [x] A sorted array must shift everything after the new spot, O(n); a well-shaped BST just walks one path, O(log n)
- [ ] It isn't: they cost the same
> Finding the spot is O(log n) in both. Making room is where the array loses.

### Question
What does adding a value that's already in the tree do, in our BSTs?
- [ ] Adds a second node with that value
- [x] Nothing: the value is already there
- [ ] Replaces the root
- [ ] Throws an exception
> Every value appears at most once, like a set (Chapter 12).

# Lesson: Removing

Three cases, from easy to clever.

## Exercise: Remove
id: c9-remove
viz: tree

Removing is trickier than adding: the node might be in the middle of the tree, with subtrees hanging off it that must stay attached, in order. There are three cases, depending on how many children the node being removed has:

1. **No children** (a leaf): just remove it.
2. **One child**: **promote** the child. The whole subtree moves up into the removed node's place. It's all on the same side of the parent as the removed node was, so the order stays right.
3. **Two children**: find a value to take its place, the one just before it in sorted order. That's the **largest value in its left subtree**. Copy that value into the node, then remove that value from the left subtree. (The smallest value in the right subtree works just as well. The textbook's code uses that one.)

Case 3's trick works because the left subtree's largest node has no right child (otherwise it wouldn't be the largest). So removing it is case 1 or 2.

`remove(node, value)` is recursive and **returns the new root of the subtree**. The parent stores whatever comes back: `node.left = remove(node.left, value)`. Removing a leaf returns `null`, so the parent's link becomes `null`. Promoting a child returns the child, so the parent links straight to it. The search part is already written; you'll write the three cases.

### Step 1
Case 1: if the node has no children, return `null`.

```hint
`if (node.left == null && node.right == null) { return null; }`
```


```test
const v = [50, 30, 70, 20, 40, 60, 80, 35, 45, 65];
given(`Node t = build(${ints(v)}); t = remove(t, 20);`, "removing 20 (a leaf) from the tree");
checkTree("t", bst([50, 30, 70, 40, 60, 80, 35, 45, 65]));
also("t = remove(t, 65);", "removing 65");
checkTree("t", bst([50, 30, 70, 40, 60, 80, 35, 45]));
also("t = remove(t, 99);", "removing 99, which isn't there");
checkTree("t", bst([50, 30, 70, 40, 60, 80, 35, 45]));
check("remove(new Node(5), 5)", null);
```

### Step 2
Case 2: if the node has only one child, return that child.

```hint
After the first case, `if (node.left == null) { return node.right; }`, and `if (node.right == null) { return node.left; }`.
```


```test
const v = [50, 30, 70, 20, 40, 60, 80, 35, 45, 65];
given(`Node t = build(${ints(v)}); t = remove(t, 60);`, "removing 60, whose only child is 65,");
checkTree("t", bst([50, 30, 70, 20, 40, 65, 80, 35, 45]));
given("Node t = build(new int[]{10, 5, 3}); t = remove(t, 10);", "removing the root 10, which has only a left child,");
checkTree("t", bst([5, 3]));
```

### Step 3
Case 3: two children. Find the largest value of the left subtree (use the given `largest`), store it in `node.value`, remove that value from the left subtree, and return `node`.

```hint
`node.value = largest(node.left);`, then `node.left = remove(node.left, node.value);`, then `return node;`.
```


```test
const v = [50, 30, 70, 20, 40, 60, 80, 35, 45, 65];
given(`Node t = build(${ints(v)}); t = remove(t, 50);`, "removing the root 50");
checkTree("t", bst([45, 30, 20, 40, 35, 70, 60, 65, 80]));
also("t = remove(t, 30);", "removing 30");
checkTree("t", bst([45, 20, 40, 35, 70, 60, 65, 80]));
given(`Node t = build(${ints(shuffled(100))}); for (int v = 0; v < 100; v += 3) { t = remove(t, v); }`, "removing every third value from a tree of 0..99");
expect(inorderOf("t").join() === range(100).filter((x) => x % 3).join(), "After removing every third value from a tree of 0..99, the rest should still be there, in order.");
```

```starter
class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    // The biggest value in a non-empty subtree
    static int largest(Node node) {
        while (node.right != null) {
            node = node.right;
        }
        return node.value;
    }

    // Remove value from the subtree at node. Return the subtree's new root.
    static Node remove(Node node, int value) {
        if (node == null) {
            return null;    // not found: nothing to remove
        }
        if (value < node.value) {
            node.left = remove(node.left, value);
            return node;
        }
        if (value > node.value) {
            node.right = remove(node.right, value);
            return node;
        }
        // Found it: node holds value
        // Step 1: no children

        // Step 2: one child

        // Step 3: two children

        return node;
    }

    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        Node root = build(new int[]{50, 30, 70, 20, 40, 60, 80, 35, 45, 65});
        Viz.draw("before");
        root = remove(root, 20);    // a leaf
        Viz.draw("removed 20");
        root = remove(root, 60);    // one child
        Viz.draw("removed 60");
        root = remove(root, 50);    // two children
        Viz.draw("removed 50");
    }
}
```

```solution
class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    // The biggest value in a non-empty subtree
    static int largest(Node node) {
        while (node.right != null) {
            node = node.right;
        }
        return node.value;
    }

    // Remove value from the subtree at node. Return the subtree's new root.
    static Node remove(Node node, int value) {
        if (node == null) {
            return null;    // not found: nothing to remove
        }
        if (value < node.value) {
            node.left = remove(node.left, value);
            return node;
        }
        if (value > node.value) {
            node.right = remove(node.right, value);
            return node;
        }
        // Found it: node holds value
        if (node.left == null && node.right == null) {
            return null;
        }
        if (node.left == null) {
            return node.right;
        }
        if (node.right == null) {
            return node.left;
        }
        node.value = largest(node.left);
        node.left = remove(node.left, node.value);
        return node;
    }

    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        Node root = build(new int[]{50, 30, 70, 20, 40, 60, 80, 35, 45, 65});
        Viz.draw("before");
        root = remove(root, 20);    // a leaf
        Viz.draw("removed 20");
        root = remove(root, 60);    // one child
        Viz.draw("removed 60");
        root = remove(root, 50);    // two children
        Viz.draw("removed 50");
    }
}
```

## Quiz: Removing
id: c9-quiz-delete

All questions start from this BST:

```output
          50
      ┌───┴───┐
      30      70
    ┌─┴─┐   ┌─┴─┐
    20  40  60  80
      ┌─┴─┐ └─┐
      35  45  65
```

### Question
Removing which value is **case 2** (one child)?
- [ ] 20
- [ ] 30
- [x] 60
- [ ] 70
> 60 has only a right child, 65. 20 is a leaf; 30 and 70 have two children.

### Question
You remove 40 using "largest of the left subtree". What takes its place?
- [x] 35
- [ ] 45
- [ ] 30
- [ ] 50
> 40's left subtree is just 35.

### Question
You remove 40 using "smallest of the **right** subtree" instead. What takes its place?
- [ ] 35
- [x] 45
- [ ] 50
- [ ] 60
> Both are fine: 35 is just before 40 in sorted order, 45 is just after.

### Question
You remove 70 using "largest of the left subtree". What does the root's right subtree look like afterwards?
- [ ] 60 with children 65 and 80
- [x] 65 with children 60 and 80
- [ ] 80 with left child 60
- [ ] 60 with right child 80, and 65 is gone
> The biggest value left of 70 is 65. It moves up into 70's node, and the old 65 leaf is removed.

### Question
In case 3, why is removing the left subtree's largest value always easy?
- [ ] It's always the root of the left subtree
- [x] It has no right child, so removing it is case 1 or case 2
- [ ] It has no children at all
- [ ] It's never removed: it's just copied
> If it had a right child, that child would be bigger, so it wouldn't be the largest.

# Lesson: Using the order

What a sorted structure can answer that a hash table can't.

## Exercise: Floor and range
id: c9-ordered
viz: tree

A BST does more than "is it there?". Because the values are in order, it can answer questions about *nearby* values, and still only walk a path or two:

- **floor(x)**: the biggest value that's ≤ x. ("What's the latest train at or before 5:40?")
- **range(low, high)**: every value between low and high, in order. ("Every order placed between March 1 and March 7.")

You'll meet hash tables in Chapter 16. They find exact values even faster, but they have no idea which values are near each other.

### Step 1
Complete `floor(node, x)`: the biggest value in the tree that is ≤ `x`, or `null` if every value is bigger than `x`. Walk down from the root: whenever the current value is ≤ `x`, it's a candidate. Remember it, then go right to look for a bigger one. Otherwise go left.

```hint
Start with `Integer best = null;`. In the loop: `if (node.value <= x) { best = node.value; node = node.right; } else { node = node.left; }`.
```


```test
for (const [x, want] of [[45, 45], [44, 40], [62, 60], [100, 80], [69, 65]]) check(`floor(root, ${x})`, want);
check("floor(root, 19)", null, "`floor(root, 19)` should be `null`: every value in the tree is bigger than 19.");
const order = [], mid = (lo, hi) => { if (lo <= hi) { const m = (lo + hi) >> 1; order.push(2 * m); mid(lo, m - 1); mid(m + 1, hi); } };
mid(0, 1022);
given(`Node big = build(${ints(order)});`, "building a well-shaped tree of the even numbers 0 to 2044");
check("floor(big, 777)", 776);
const n = compares("floor(big, 777)");
expect(n <= 30, `\`floor\` on a well-shaped tree of 1,023 values should follow one path: at most 30 comparisons. Yours took ${n}.`);
```

### Step 2
Complete `inRange(node, low, high, out)`: add every value `v` with `low ≤ v ≤ high` to `out`, in increasing order. It's an inorder traversal that **skips subtrees that can't contain anything in range**: only go left if `low < node.value` (smaller values might still be in range), and only go right if `node.value < high`.

```hint
Inorder with an `if` around each part: go left if `low < node.value`; add the value if `low <= node.value && node.value <= high`; go right if `node.value < high`.
```


```test
const r = (lo, hi) => `ArrayList<Integer> out = new ArrayList<>(); inRange(root, ${lo}, ${hi}, out); out`;
check(r(33, 62), [35, 40, 45, 50, 60]);
check(r(81, 99), []);
check(r(20, 80), [20, 30, 35, 40, 45, 50, 60, 65, 70, 80]);
const order = [], mid = (lo, hi) => { if (lo <= hi) { const m = (lo + hi) >> 1; order.push(2 * m); mid(lo, m - 1); mid(m + 1, hi); } };
mid(0, 1022);
given(`Node big = build(${ints(order)}); ArrayList<Integer> out = new ArrayList<>();`, "building a tree of the even numbers 0 to 2044");
const n = compares("inRange(big, 1000, 1020, out)");
check("out", range(11).map((i) => 1000 + 2 * i));
expect(n <= 200, `Finding the 11 values between 1000 and 1020 in a tree of 1,023 shouldn't look at the whole tree. Yours made ${n} comparisons; visiting every node takes over 1,000. Skip subtrees that are entirely out of range.`);
```

The values come out in order for free: it's an inorder traversal. A search for k values in range costs about O(log n + k).

```starter
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    static Node root = build(new int[]{50, 30, 70, 20, 40, 60, 80, 35, 45, 65});

    static Integer floor(Node node, int x) {
        // Step 1
        return null;
    }

    static void inRange(Node node, int low, int high, ArrayList<Integer> out) {
        // Step 2

    }

    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        System.out.println("floor of 62: " + floor(root, 62));
        ArrayList<Integer> found = new ArrayList<>();
        inRange(root, 33, 62, found);
        System.out.println("between 33 and 62: " + found);
    }
}
```

```solution
import java.util.*;

class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

public class Main {

    static Node root = build(new int[]{50, 30, 70, 20, 40, 60, 80, 35, 45, 65});

    static Integer floor(Node node, int x) {
        Integer best = null;
        while (node != null) {
            if (node.value <= x) {
                best = node.value;
                node = node.right;
            } else {
                node = node.left;
            }
        }
        return best;
    }

    static void inRange(Node node, int low, int high, ArrayList<Integer> out) {
        if (node == null) {
            return;
        }
        if (low < node.value) {
            inRange(node.left, low, high, out);
        }
        if (low <= node.value && node.value <= high) {
            out.add(node.value);
        }
        if (node.value < high) {
            inRange(node.right, low, high, out);
        }
    }

    static Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return node;
    }

    // A search tree made by adding the values in this order
    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        System.out.println("floor of 62: " + floor(root, 62));
        ArrayList<Integer> found = new ArrayList<>();
        inRange(root, 33, 62, found);
        System.out.println("between 33 and 62: " + found);
    }
}
```

## Quiz: BST wrap-up
id: c9-quiz-wrap

### Question
For a BST holding n values, which costs depend on the tree's **shape**?
- [ ] Only search
- [ ] Only add
- [x] Search, add and remove: each walks one path, as long as the height
- [ ] None of them
> All three are O(h). That's O(log n) for a well-shaped tree and O(n) for a chain.

### Question
How does a BST compare with a sorted array?
- [ ] The array is faster at adding
- [x] Both search in O(log n), but only the BST also adds and removes in O(log n), when its shape is good
- [ ] The BST can't list values in order
- [ ] The BST uses less memory
> Binary search on the array is O(log n), but adding or removing shifts items: O(n).

### Question
How would you print a BST's values from **biggest to smallest**, without sorting them?
- [ ] A preorder traversal
- [ ] A breadth-first traversal
- [x] An inorder traversal with left and right swapped: right, node, left
- [ ] You can't: a BST only knows increasing order

> Everything bigger than a node is on its right. Visit that side first, then the node, then the smaller values on the left.

### Question
Values arrive mostly sorted (by timestamp, say). What happens to a plain BST?
- [ ] It stays well-shaped
- [x] It becomes a long chain, and every operation slows to O(n)
- [ ] It sorts the values automatically and stays fast
- [ ] It throws an exception
> This is the problem that self-balancing trees (Chapter 10) solve.

### Question
Which question can a BST answer efficiently that "is x in the collection?" doesn't cover?
- [ ] Is x in the tree?
- [x] What is the largest value ≤ x?
- [ ] How many times was x added?
- [ ] When was x added?
> Floor, ceiling, minimum, maximum and range queries all use the order.

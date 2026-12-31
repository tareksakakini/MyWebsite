---
chapter: 10
title: Balanced Trees
---

The last chapter's binary search trees were fast only when the values arrived in a friendly order. This chapter's trees keep themselves **balanced** whatever the order, so searching, adding and removing are always O(log n). You'll build three of them: the **2-3 tree**, which stays perfectly balanced by letting nodes hold two values; the **AVL tree**, which watches heights and fixes them with **rotations**; and the **red-black tree**, a 2-3 tree in disguise that's behind many real libraries.

# Lesson: 2-3 trees

Balance using bigger nodes.

## Exercise: Searching a 2-3 tree
id: c10-23-search
viz: tree

A **2-3 tree** (John Hopcroft, 1970) is a search tree with two kinds of nodes:

- a **2-node** holds one value and has two children, left and right, like a BST node;
- a **3-node** holds **two** values, a < b, and has **three** children: left (everything < a), middle (between a and b) and right (everything > b).

```output
           [20]
       ┌─────┴─────┐
    [6, 10]      [30]
   ┌───┼───┐    ┌──┴──┐
  [5] [8] [12] [21] [40]
```

The payoff: **every leaf is at the same depth**. A 2-3 tree is always perfectly balanced, so its height is at most log₂ n.

Searching works like a BST, with one more choice at a 3-node. Searching for 8: 8 < 20, go left; 6 < 8 < 10, go to the middle; found.

In our code, a node has two `ArrayList`s: `keys`, sorted, with one or two values, and `children`, which is empty for a leaf and otherwise has one more child than there are keys. The node class is given.

### Step 1
Complete `childIndex(node, x)`: which child a search for `x` should follow, 0, 1 or 2. Assume `x` isn't one of the node's keys.

```hint
If `x < node.keys.get(0)`, return 0. If there's only one key, or `x < node.keys.get(1)`, return 1. Otherwise return 2.
```


```test
check("childIndex(root, 7)", 0, "`childIndex(root, 7)` should be 0: 7 < 20, so go left.");
check("childIndex(root, 25)", 1, "At a 2-node, anything bigger than the key goes to child 1, the right child.");
check("childIndex(root.children.get(0), 8)", 1, "At the 3-node [6, 10], 8 is between the keys: child 1, the middle.");
check("childIndex(root.children.get(0), 4)", 0);
check("childIndex(root.children.get(0), 11)", 2);
```

### Step 2
Complete `contains(node, x)`. If `x` is one of the node's keys, it's found. Otherwise, if the node is a leaf, it isn't in the tree; if not, search the child that `childIndex` picks.

```hint
`if (node.keys.contains(x)) { return true; }`, then `if (node.isLeaf()) { return false; }`, then `return contains(node.children.get(childIndex(node, x)), x);`.
```


```test
expect(isRecursive("contains"), "Write `contains` recursively.");
for (const v of [20, 6, 10, 8, 12, 5, 30, 21, 40]) check(`contains(root, ${v})`, true);
for (const v of [7, 25, 1, 50, 11]) check(`contains(root, ${v})`, false);
given("Node23 trap = new Node23(20).with(new Node23(5), new Node23(7, 30));");
check("contains(trap, 7)", false, "`contains` should only follow the child the rules pick. In a tree with 7 planted in the wrong subtree, where a real search never looks, `contains(trap, 7)` should be `false`.");
```

### Step 3
Check the balance claim. Complete `leafDepths(node, depth, out)`: add the depth of every leaf under `node` (which is at `depth`) to `out`. In a 2-3 tree they should all be equal.

```hint
For a leaf, `out.add(depth);` and return. Otherwise loop over the children, calling `leafDepths(child, depth + 1, out)`.
```


```test
expect(isRecursive("leafDepths"), "Write `leafDepths` recursively.");
check("ArrayList<Integer> out = new ArrayList<>(); leafDepths(root, 0, out); out", [2, 2, 2, 2, 2]);
check("ArrayList<Integer> one = new ArrayList<>(); leafDepths(new Node23(4), 0, one); one", [0], "A tree that's just one leaf has one leaf, at depth 0.");
```

```starter
import java.util.*;

class Node23 {
    ArrayList<Integer> keys = new ArrayList<>();        // 1 or 2 values, sorted
    ArrayList<Node23> children = new ArrayList<>();     // empty for a leaf

    Node23(int key) {
        keys.add(key);
    }

    Node23(int first, int second) {
        keys.add(first);
        keys.add(second);
    }

    // The node also gets these children, from left to right
    Node23 with(Node23 left, Node23 right) {
        children.add(left);
        children.add(right);
        return this;
    }

    Node23 with(Node23 left, Node23 middle, Node23 right) {
        children.add(left);
        children.add(middle);
        children.add(right);
        return this;
    }

    boolean isLeaf() {
        return children.isEmpty();
    }
}

public class Main {

    static int childIndex(Node23 node, int x) {
        // Step 1
        return 0;
    }

    static boolean contains(Node23 node, int x) {
        // Step 2
        return false;
    }

    static void leafDepths(Node23 node, int depth, ArrayList<Integer> out) {
        // Step 3

    }

    static Node23 root = new Node23(20).with(
            new Node23(6, 10).with(new Node23(5), new Node23(8), new Node23(12)),
            new Node23(30).with(new Node23(21), new Node23(40)));

    public static void main(String[] args) {
        System.out.println("has 8: " + contains(root, 8));
        ArrayList<Integer> depths = new ArrayList<>();
        leafDepths(root, 0, depths);
        System.out.println("leaf depths: " + depths);
    }
}
```

```solution
import java.util.*;

class Node23 {
    ArrayList<Integer> keys = new ArrayList<>();        // 1 or 2 values, sorted
    ArrayList<Node23> children = new ArrayList<>();     // empty for a leaf

    Node23(int key) {
        keys.add(key);
    }

    Node23(int first, int second) {
        keys.add(first);
        keys.add(second);
    }

    // The node also gets these children, from left to right
    Node23 with(Node23 left, Node23 right) {
        children.add(left);
        children.add(right);
        return this;
    }

    Node23 with(Node23 left, Node23 middle, Node23 right) {
        children.add(left);
        children.add(middle);
        children.add(right);
        return this;
    }

    boolean isLeaf() {
        return children.isEmpty();
    }
}

public class Main {

    static int childIndex(Node23 node, int x) {
        if (x < node.keys.get(0)) {
            return 0;
        }
        if (node.keys.size() == 1 || x < node.keys.get(1)) {
            return 1;
        }
        return 2;
    }

    static boolean contains(Node23 node, int x) {
        if (node.keys.contains(x)) {
            return true;
        }
        if (node.isLeaf()) {
            return false;
        }
        return contains(node.children.get(childIndex(node, x)), x);
    }

    static void leafDepths(Node23 node, int depth, ArrayList<Integer> out) {
        if (node.isLeaf()) {
            out.add(depth);
            return;
        }
        for (Node23 child : node.children) {
            leafDepths(child, depth + 1, out);
        }
    }

    static Node23 root = new Node23(20).with(
            new Node23(6, 10).with(new Node23(5), new Node23(8), new Node23(12)),
            new Node23(30).with(new Node23(21), new Node23(40)));

    public static void main(String[] args) {
        System.out.println("has 8: " + contains(root, 8));
        ArrayList<Integer> depths = new ArrayList<>();
        leafDepths(root, 0, depths);
        System.out.println("leaf depths: " + depths);
    }
}
```

## Exercise: Adding and splitting
id: c10-23-add
viz: tree

A BST adds a new **leaf** below the bottom, so it grows downward, one path at a time, and gets lopsided. A 2-3 tree never adds a new leaf. It **puts the new value into the leaf where the search ends**:

- If that leaf is a 2-node, it becomes a 3-node. Done: the height didn't change. (Add 25 to the tree above: [21] becomes [21, 25].)
- If it's already a 3-node, it briefly becomes a **4-node**, with three values, which isn't allowed. **Split** it: the middle value moves **up** into the parent, and the left and right values become two separate 2-nodes.

```output
     [ A  B  C ]   ──►      [ B ]
                          ┌───┴───┐
                         [A]     [C]
```

Moving a value up might make the parent a 4-node too, so it splits as well, and so on up the tree. If the **root** splits, its middle value becomes a brand new root. That's the only way a 2-3 tree gets taller: it grows at the **top**, and it grows by one level everywhere at once. That's why every leaf stays at the same depth.

The recursive `add(node, x)` returns `null` if the subtree took in `x` without trouble. If `node` had to split, it returns the result of the split: a 2-node with the middle key and the two halves as its children, just as in the picture. The parent then takes it in. `Tree23.add(x)` handles the root splitting: there, the split *is* the new root. It's already written, and it draws the tree after each add.

### Step 1
Complete `addKey(keys, x)`: put `x` into the sorted list `keys` so that it stays sorted. Don't use a sorting method or the `add` that takes an index: add `x` at the end, then swap it down past bigger values (like one step of insertion sort).

```hint
`keys.add(x);`, `int i = keys.size() - 1;`, then `while (i > 0 && keys.get(i - 1) > keys.get(i))`: swap the two with `get` and `set`, and `i--`.
```


```test
forbid(".sort", "Collections");
for (const [before, x, after] of [[[10], 5, [5, 10]], [[10], 15, [10, 15]], [[5, 10], 7, [5, 7, 10]], [[5, 10], 1, [1, 5, 10]], [[5, 10], 12, [5, 10, 12]], [[], 3, [3]]]) {
  given(`ArrayList<Integer> keys = new ArrayList<>(); ${before.map((k) => `keys.add(${k});`).join(" ")} Tree23.addKey(keys, ${x});`, `adding ${x} to the keys [${before.join(", ")}]`);
  check("keys", after);
}
given("Tree23 t = new Tree23(); t.add(10); t.add(5);", "adding 10, then 5");
check23("t.root", "[5, 10]");
```

### Step 2
Complete `split(node)` for a 4-node: `node.keys` has three values and `node.children` has either none (a leaf) or four. Make `left`, a new node with the first key and the first two children, and `right`, with the third key and the last two children. Return a new node with the middle key, and `left` and `right` as its children.

```hint
`Node23 left = new Node23(node.keys.get(0));`, the same for `right` with key 2. If `node` isn't a leaf: `left.with(node.children.get(0), node.children.get(1));`, and `right` gets 2 and 3. Then `return new Node23(node.keys.get(1)).with(left, right);`.
```


```test
given("Node23 leaf = new Node23(1, 2); leaf.keys.add(3); Node23 up = Tree23.split(leaf);", "splitting the leaf [1, 2, 3]");
check23("up", "[2]([1] [3])");
given("Node23 big = new Node23(2, 4).with(new Node23(1), new Node23(3), new Node23(5)); big.keys.add(6); big.children.add(new Node23(7)); Node23 up = Tree23.split(big);", "splitting [2, 4, 6] with the children [1] [3] [5] [7]");
check23("up", "[4]([2]([1] [3]) [6]([5] [7]))");
given("Tree23 t = new Tree23(); t.add(1); t.add(2); t.add(3);", "adding 1, 2, 3 (the root should split)");
check23("t.root", "[2]([1] [3])");
```

### Step 3
Now the recursion. After calling `add` on the child, if it returns a split, this node takes it in: add the split's key to this node's keys, and replace child `i` with the split's two halves, `left` then `right`. The code after that (already written) splits this node in turn if it now has three keys.

```hint
`if (up != null)`: `addKey(node.keys, up.keys.get(0));`, `node.children.set(i, up.children.get(0));`, and `node.children.add(i + 1, up.children.get(1));`, which puts the right half just after the left one.
```


```test
given("Tree23 t = new Tree23(); for (int v = 1; v <= 7; v++) { t.add(v); }", "adding 1 to 7 in order");
check23("t.root", "[4]([2]([1] [3]) [6]([5] [7]))");
given("Tree23 t = new Tree23(); for (int v : new int[]{74, 36, 10, 5, 20, 42, 90}) { t.add(v); }", "adding 74, 36, 10, 5, 20, 42, 90");
check23("t.root", "[36]([10]([5] [20]) [74]([42] [90]))");
for (const [values, how] of [[shuffled(1000), "random"], [range(1000), "sorted"]]) {
  given(`Tree23 t = new Tree23(); for (int v : ${ints(values)}) { t.add(v); } ArrayList<Integer> out = new ArrayList<>(); Tree23.leafDepths(t.root, 0, out);`, `adding 1,000 values in ${how} order`);
  const d = [...new Set(call("out"))];
  expect(d.length === 1, `After adding 1,000 values in ${how} order, every leaf should be at the same depth. Yours are at depths ${d.sort((a, b) => a - b).join(", ")}.`);
  expect(d[0] <= 9, `A 2-3 tree with 1,000 values should have height 9 at most. Yours has ${d[0]}.`);
}
```

Sorted input, the plain BST's worst case, does the 2-3 tree no harm at all.

```starter
import java.util.*;

class Node23 {
    ArrayList<Integer> keys = new ArrayList<>();        // 1 or 2 values, sorted
    ArrayList<Node23> children = new ArrayList<>();     // empty for a leaf

    Node23(int key) {
        keys.add(key);
    }

    Node23(int first, int second) {
        keys.add(first);
        keys.add(second);
    }

    // The node also gets these children, from left to right
    Node23 with(Node23 left, Node23 right) {
        children.add(left);
        children.add(right);
        return this;
    }

    Node23 with(Node23 left, Node23 middle, Node23 right) {
        children.add(left);
        children.add(middle);
        children.add(right);
        return this;
    }

    boolean isLeaf() {
        return children.isEmpty();
    }
}

class Tree23 {
    Node23 root;

    void add(int x) {
        if (root == null) {
            root = new Node23(x);
        } else if (!contains(root, x)) {
            Node23 up = add(root, x);
            if (up != null) {
                root = up;      // the root split: a new root on top
            }
        }
        Viz.draw("added " + x);
    }

    // Add x below node. Return null, or the split if node had to split.
    static Node23 add(Node23 node, int x) {
        if (node.isLeaf()) {
            addKey(node.keys, x);       // x goes in here
        } else {
            int i = childIndex(node, x);
            Node23 up = add(node.children.get(i), x);
            // Step 3: if the child split, take in its key and its two halves

        }
        if (node.keys.size() < 3) {
            return null;
        }
        return split(node);     // a 4-node: split it
    }

    static void addKey(ArrayList<Integer> keys, int x) {
        // Step 1

    }

    // node has 3 keys. Return the middle one, with the two halves below it.
    static Node23 split(Node23 node) {
        // Step 2
        return null;
    }

    static int childIndex(Node23 node, int x) {
        if (x < node.keys.get(0)) {
            return 0;
        }
        if (node.keys.size() == 1 || x < node.keys.get(1)) {
            return 1;
        }
        return 2;
    }

    static boolean contains(Node23 node, int x) {
        if (node.keys.contains(x)) {
            return true;
        }
        if (node.isLeaf()) {
            return false;
        }
        return contains(node.children.get(childIndex(node, x)), x);
    }

    static void leafDepths(Node23 node, int depth, ArrayList<Integer> out) {
        if (node.isLeaf()) {
            out.add(depth);
            return;
        }
        for (Node23 child : node.children) {
            leafDepths(child, depth + 1, out);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Tree23 t = new Tree23();
        for (int v = 1; v <= 7; v++) {
            t.add(v);
        }
    }
}
```

```solution
import java.util.*;

class Node23 {
    ArrayList<Integer> keys = new ArrayList<>();        // 1 or 2 values, sorted
    ArrayList<Node23> children = new ArrayList<>();     // empty for a leaf

    Node23(int key) {
        keys.add(key);
    }

    Node23(int first, int second) {
        keys.add(first);
        keys.add(second);
    }

    // The node also gets these children, from left to right
    Node23 with(Node23 left, Node23 right) {
        children.add(left);
        children.add(right);
        return this;
    }

    Node23 with(Node23 left, Node23 middle, Node23 right) {
        children.add(left);
        children.add(middle);
        children.add(right);
        return this;
    }

    boolean isLeaf() {
        return children.isEmpty();
    }
}

class Tree23 {
    Node23 root;

    void add(int x) {
        if (root == null) {
            root = new Node23(x);
        } else if (!contains(root, x)) {
            Node23 up = add(root, x);
            if (up != null) {
                root = up;      // the root split: a new root on top
            }
        }
        Viz.draw("added " + x);
    }

    // Add x below node. Return null, or the split if node had to split.
    static Node23 add(Node23 node, int x) {
        if (node.isLeaf()) {
            addKey(node.keys, x);       // x goes in here
        } else {
            int i = childIndex(node, x);
            Node23 up = add(node.children.get(i), x);
            if (up != null) {
                addKey(node.keys, up.keys.get(0));
                node.children.set(i, up.children.get(0));
                node.children.add(i + 1, up.children.get(1));
            }
        }
        if (node.keys.size() < 3) {
            return null;
        }
        return split(node);     // a 4-node: split it
    }

    static void addKey(ArrayList<Integer> keys, int x) {
        keys.add(x);
        int i = keys.size() - 1;
        while (i > 0 && keys.get(i - 1) > keys.get(i)) {
            int temp = keys.get(i);
            keys.set(i, keys.get(i - 1));
            keys.set(i - 1, temp);
            i--;
        }
    }

    // node has 3 keys. Return the middle one, with the two halves below it.
    static Node23 split(Node23 node) {
        Node23 left = new Node23(node.keys.get(0));
        Node23 right = new Node23(node.keys.get(2));
        if (!node.isLeaf()) {
            left.with(node.children.get(0), node.children.get(1));
            right.with(node.children.get(2), node.children.get(3));
        }
        return new Node23(node.keys.get(1)).with(left, right);
    }

    static int childIndex(Node23 node, int x) {
        if (x < node.keys.get(0)) {
            return 0;
        }
        if (node.keys.size() == 1 || x < node.keys.get(1)) {
            return 1;
        }
        return 2;
    }

    static boolean contains(Node23 node, int x) {
        if (node.keys.contains(x)) {
            return true;
        }
        if (node.isLeaf()) {
            return false;
        }
        return contains(node.children.get(childIndex(node, x)), x);
    }

    static void leafDepths(Node23 node, int depth, ArrayList<Integer> out) {
        if (node.isLeaf()) {
            out.add(depth);
            return;
        }
        for (Node23 child : node.children) {
            leafDepths(child, depth + 1, out);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Tree23 t = new Tree23();
        for (int v = 1; v <= 7; v++) {
            t.add(v);
        }
    }
}
```

## Quiz: 2-3 trees
id: c10-quiz-23

### Question
How many children does a 3-node have?
- [ ] 2
- [x] 3
- [ ] 4
- [ ] Any number
> Two keys split the values into three ranges: below, between, above.

### Question
You add 25 to this tree. What happens?

```output
           [20]
       ┌─────┴─────┐
    [6, 10]      [30]
   ┌───┼───┐    ┌──┴──┐
  [5] [8] [12] [21] [40]
```
- [ ] 25 becomes a new leaf below [21]
- [x] The leaf [21] becomes [21, 25]
- [ ] [30] becomes [25, 30]
- [ ] The root splits
> The search ends at the leaf [21], a 2-node, so 25 joins it. No split, no change in height.

### Question
You add 1, 2, 3, 4, 5 to an empty 2-3 tree, in that order. What is the root afterwards?
- [ ] [3]
- [x] [2, 4]
- [ ] [1, 2]
- [ ] [4]
> 1, 2 make [1, 2]. 3 splits it: root [2]. 4 joins [3]. 5 makes [3, 4, 5], which splits, and 4 moves up into the root: [2, 4].

### Question
When does a 2-3 tree get taller?
- [ ] Every time a value is added
- [ ] When a leaf splits
- [x] Only when the root splits
- [ ] Never
> Any other split just pushes a key up into an existing parent. A root split makes a new root above everything, so every leaf gets one level deeper at once.

### Question
A 4-node [A B C] splits. What happens to B?
- [ ] It becomes a new leaf
- [x] It moves up into the parent
- [ ] It's deleted
- [ ] It stays, and A and C move up
> The middle key goes up, and A and C become two 2-nodes on either side of it.

### Question
What is the height of a 2-3 tree holding n values, at most?
- [ ] n
- [ ] n / 2
- [x] About log₂ n
- [ ] About n log n
> All leaves are at the same depth, and every node has at least 2 children. With 3 children everywhere, it would be even shorter: log₃ n.

# Lesson: Rotations and AVL trees

Rebalance by rotating.

## Exercise: Rotations
id: c10-rotations
viz: tree

Another way to fix a lopsided BST is to rearrange a few links. Here are two trees holding the same values, where A, B and C are whole subtrees:

```output
       X                Y
     ┌─┴─┐            ┌─┴─┐
     Y   C    ──►     A   X
   ┌─┴─┐                ┌─┴─┐
   A   B                B   C
```

Both say A < Y < B < X < C, so **both are valid BSTs**. Going from left to right is a **right rotation** at X: Y moves up, X moves down to the right, and Y's right subtree B switches over to become X's left subtree. The left side gets one level shorter, and the right side one level taller. A **left rotation** is the mirror image.

A rotation only changes three links, so it's O(1). The methods return the new root of the rotated subtree, so the caller can relink it: `node.left = rotateRight(node.left)`.

### Step 1
Complete `rotateRight(x)`: `y` is `x.left`; return `y`.

```hint
`Node y = x.left;`, `x.left = y.right;`, `y.right = x;`, `return y;`. The middle line saves B before `y.right` is overwritten.
```


```test
given("Node t = rotateRight(build(new int[]{30, 20, 10}));", "rotating the chain 30 → 20 → 10 right");
checkTree("t", [20, 10, 30]);
given("Node t = rotateRight(build(new int[]{50, 30, 70, 20, 40}));", "rotating right at 50 (40, 30's right child, should become 50's left child)");
checkTree("t", [30, 20, [50, 40, 70]]);
for (let i = 0; i < 20; i++) {
  const v = shuffled(30);
  if (v[0] === 0) continue;
  given(`Node t = rotateRight(build(${ints(v)}));`, "rotating a tree of 0..29 right");
  expect(inorderOf("t").join() === range(30).join(), "A rotation must keep the values in order.");
}
```

### Step 2
Complete `rotateLeft(x)`, the mirror image: `y` is `x.right`.

```hint
`Node y = x.right;`, `x.right = y.left;`, `y.left = x;`, `return y;`.
```


```test
given("Node t = rotateLeft(build(new int[]{10, 20, 30}));", "rotating the chain 10 → 20 → 30 left");
checkTree("t", [20, 10, 30]);
given("Node t = rotateLeft(build(new int[]{20, 10, 40, 30, 50}));", "rotating left at 20 (30 should become 20's right child)");
checkTree("t", [40, [20, 10, 30], 50]);
given("Node t = rotateLeft(rotateRight(build(new int[]{50, 30, 70, 20, 40})));", "rotating right, then left (which should undo it)");
checkTree("t", [50, [30, 20, 40], 70]);
```

### Step 3
One rotation fixes a **straight** lopsided chain, like 30 → 20 → 10 (left, left). It doesn't fix a **zig-zag** like 30 → 10 → 20 (left, then right): rotating right at 30 just makes the mirror-image zig-zag. The fix is two rotations: first rotate **left** at the lower node (10), which straightens the chain to 30 → 20 → 10, then rotate **right** at the top.

Complete `fixLeftRight(x)`.

```hint
`x.left = rotateLeft(x.left);`, then `return rotateRight(x);`.
```


```test
given("Node t = fixLeftRight(build(new int[]{30, 10, 20}));", "fixing the zig-zag 30 → 10 → 20");
checkTree("t", [20, 10, 30]);
given("Node t = fixLeftRight(build(new int[]{50, 20, 60, 10, 30, 25, 40}));", "fixing the zig-zag at 50 (30 should end up on top)");
checkTree("t", [30, [20, 10, 25], [50, 40, 60]]);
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

    static Node rotateRight(Node x) {
        // Step 1
        return x;
    }

    static Node rotateLeft(Node x) {
        // Step 2
        return x;
    }

    static Node fixLeftRight(Node x) {
        // Step 3
        return x;
    }

    // The last chapter's plain search tree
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

    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        Node root = build(new int[]{30, 20, 10});
        Viz.draw("before");
        root = rotateRight(root);
        Viz.draw("after rotating right at 30");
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

    static Node rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        y.right = x;
        return y;
    }

    static Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        return y;
    }

    static Node fixLeftRight(Node x) {
        x.left = rotateLeft(x.left);
        return rotateRight(x);
    }

    // The last chapter's plain search tree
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

    static Node build(int[] values) {
        Node root = null;
        for (int v : values) {
            root = add(root, v);
        }
        return root;
    }

    public static void main(String[] args) {
        Node root = build(new int[]{30, 20, 10});
        Viz.draw("before");
        root = rotateRight(root);
        Viz.draw("after rotating right at 30");
    }
}
```

## Exercise: AVL trees
id: c10-avl
viz: tree

The **AVL tree** (Adelson-Velsky and Landis, 1962) was the first self-balancing BST. Every node stores its subtree's **height** (a leaf has height 0, and `null` counts as -1). The rule: at every node, the heights of the left and right subtrees differ by **at most 1**. The diagram shows each node's height at its top right.

Adding works like a plain BST. Then, **on the way back up** the recursion, each node on the path updates its height and checks the rule. Only those nodes can have changed. If a node is out of balance (its two sides differ by 2), there are four cases, named by the path from it down to the side that's too deep:

| Case | Fix |
|---|---|
| left-left | rotate right |
| right-right | rotate left |
| left-right | rotate left at the left child, then right |
| right-left | rotate right at the right child, then left |

Those are the last exercise's rotations, now also updating heights (`rotateRight` and `rotateLeft` are given).

### Step 1
Complete the recursive `add(node, value)`: a plain BST add that returns the subtree's root, as in Chapter 9. Ignore duplicates. Instead of `return node;`, end with `return balance(node);`, which for now only updates the node's height.

```hint
For `null`, return `new Node(value)`. Then `if (value < node.value) { node.left = add(node.left, value); }`, `else if (value > node.value)` the other side, and finally `return balance(node);`.
```


```test
expect(isRecursive("add"), "Write `add` recursively.");
given("AvlTree t = new AvlTree(); t.add(50); t.add(30); t.add(70); t.add(20);", "adding 50, 30, 70, 20");
checkTree("t.root", [50, [30, 20, null], 70]);
const why = "Each node's `height` should be updated on the way back up: after adding 50, 30, 70, 20, the heights should be 50: 2, 30: 1, 70: 0.";
check("t.root.height", 2, why);
check("t.root.left.height", 1, why);
check("t.root.right.height", 0, why);
also("t.add(30);", "adding 30 again");
checkTree("t.root", [50, [30, 20, null], 70]);
```

### Step 2
Complete the single-rotation cases in `balance(x)`. If the left side's height is more than the right side's height + 1, the left side is too tall: rotate right at `x`. In the mirror case, rotate left. Return the subtree's new root.

```hint
`if (height(x.left) > height(x.right) + 1) { return rotateRight(x); }`, and the mirror image.
```


```test
given("AvlTree t = new AvlTree(); for (int v = 1; v <= 7; v++) { t.add(v); }", "adding 1 to 7 in order");
checkTree("t.root", [4, [2, 1, 3], [6, 5, 7]]);
given("AvlTree t = new AvlTree(); for (int v = 0; v < 1000; v++) { t.add(v); }", "adding 0 to 999 in order");
check("t.root.height", 9);
given("AvlTree t = new AvlTree(); for (int v = 7; v >= 1; v--) { t.add(v); }", "adding 7 down to 1");
checkTree("t.root", [4, [2, 1, 3], [6, 5, 7]]);
```

### Step 3
Now the zig-zags. Before rotating right at a node whose left side is too tall, check its left child `y`: if `y`'s **right** side is the taller one, it's left-right, so first `x.left = rotateLeft(y);`. Do the mirror image for right-left.

```hint
Inside the first `if`, before the return: `Node y = x.left;`, then `if (height(y.right) > height(y.left)) { x.left = rotateLeft(y); }`.
```


```test
for (const [v, want] of [[[30, 10, 20], [20, 10, 30]], [[10, 30, 20], [20, 10, 30]], [[30, 20, 40, 10, 25, 27], [25, [20, 10, null], [30, 27, 40]]]]) {
  given(`AvlTree t = new AvlTree(); for (int v : ${ints(v)}) { t.add(v); }`, `adding ${v.join(", ")}`);
  checkTree("t.root", want);
}
given(`AvlTree t = new AvlTree(); for (int v : ${ints(shuffled(1000))}) { t.add(v); }`, "adding 1,000 values in random order");
const h = (n) => { if (!n) return -1; const l = h(n[1]), r = h(n[2]); if (Math.abs(l - r) > 1) fail(`After adding 1,000 values in random order, node ${n[0]} is out of balance: its subtrees have heights ${l} and ${r}.`); return 1 + Math.max(l, r); };
const top = h(treeOf("t.root"));
expect(inorderOf("t.root").join() === range(1000).join(), "After adding 1,000 values in random order, the tree should hold 0 to 999 in order.");
expect(top <= 14, `An AVL tree of 1,000 values can't have a height over 14 (about 1.44 log₂ n). Yours has ${top}.`);
```

```chart
(() => { const x = range(1, 21).map((i) => 50 * i), h = (v) => { given(`AvlTree t = new AvlTree(); for (int v : ${ints(v)}) { t.add(v); }`); return call("t.root.height"); };
return {title: "AVL tree height", xlabel: "n (values added)", ylabel: "height", x,
 series: [{name: "values added in sorted order", y: when(2, () => x.map((n) => h(range(n))))},
          {name: "values added in random order", y: when(3, () => x.map((n) => h(shuffled(n))))},
          {name: "log₂ n", y: x.map((n) => Math.round(Math.log2(n) * 100) / 100), dashed: true}],
 note: "A plain BST would reach height 999 on sorted input. The AVL tree stays within 1.44 log₂ n."}; })()
```

```starter
class Node {
    int value;
    int height = 0;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

class AvlTree {
    Node root;

    void add(int value) {
        root = add(root, value);
    }

    // Add value below node, and return the subtree's root
    Node add(Node node, int value) {
        // Step 1
        return node;
    }

    // Repair the subtree at x if it needs it, and return its root
    Node balance(Node x) {
        update(x);
        // Steps 2 and 3: rotate if one side is too tall

        return x;
    }

    Node rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        y.right = x;
        update(x);
        update(y);
        return y;
    }

    Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        update(x);
        update(y);
        return y;
    }

    int height(Node node) {
        if (node == null) {
            return -1;
        }
        return node.height;
    }

    void update(Node node) {
        node.height = 1 + Math.max(height(node.left), height(node.right));
    }
}

public class Main {
    public static void main(String[] args) {
        AvlTree t = new AvlTree();
        for (int v : new int[]{10, 20, 30, 40, 50, 25}) {
            t.add(v);
            Viz.draw("added " + v);
        }
    }
}
```

```solution
class Node {
    int value;
    int height = 0;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

class AvlTree {
    Node root;

    void add(int value) {
        root = add(root, value);
    }

    // Add value below node, and return the subtree's root
    Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        return balance(node);
    }

    // Repair the subtree at x if it needs it, and return its root
    Node balance(Node x) {
        update(x);
        if (height(x.left) > height(x.right) + 1) {
            Node y = x.left;
            if (height(y.right) > height(y.left)) {
                x.left = rotateLeft(y);
            }
            return rotateRight(x);
        }
        if (height(x.right) > height(x.left) + 1) {
            Node y = x.right;
            if (height(y.left) > height(y.right)) {
                x.right = rotateRight(y);
            }
            return rotateLeft(x);
        }
        return x;
    }

    Node rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        y.right = x;
        update(x);
        update(y);
        return y;
    }

    Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        update(x);
        update(y);
        return y;
    }

    int height(Node node) {
        if (node == null) {
            return -1;
        }
        return node.height;
    }

    void update(Node node) {
        node.height = 1 + Math.max(height(node.left), height(node.right));
    }
}

public class Main {
    public static void main(String[] args) {
        AvlTree t = new AvlTree();
        for (int v : new int[]{10, 20, 30, 40, 50, 25}) {
            t.add(v);
            Viz.draw("added " + v);
        }
    }
}
```

## Quiz: Rotations and AVL trees
id: c10-quiz-avl

### Question
What does a rotation change about a BST?
- [ ] The order of the values
- [x] Its shape: one side gets a level shorter and the other a level taller, but the order is unchanged
- [ ] Which values it holds
- [ ] Nothing at all
> Inorder traversal gives the same list before and after. That's why rotating is always safe.

### Question
You add 10, 20, 30 into an empty AVL tree, in that order. What happens at the third add?
- [ ] Nothing: the tree is still balanced
- [x] 10 is out of balance (right-right), so it rotates left and 20 becomes the root
- [ ] 30 is out of balance, so it rotates right
- [ ] Two rotations: right, then left
> After 30, node 10's right side has height 1 and its left side -1. The deep side goes right, then right.

### Question
You add 30, 10, 20 into an empty AVL tree. Which case is it, and what's the root afterwards?
- [ ] Left-left; 10
- [x] Left-right; 20
- [ ] Right-left; 30
- [ ] No rotation is needed; 30
> 30's left child 10 leans right: rotate left at 10, then right at 30. The middle value, 20, ends up on top.

### Question
After an add, which nodes might be out of balance?
- [ ] Any node in the tree
- [x] Only nodes on the path from the new node up to the root
- [ ] Only the root
- [ ] Only the new node's parent
> Only those nodes' subtrees gained a node, so only their heights can have changed.

### Question
In an AVL tree, what is true at **every** node?
- [ ] The left and right subtrees hold the same number of values
- [ ] The left and right subtrees have the same height
- [x] The heights of the left and right subtrees differ by at most 1
- [ ] The left subtree is never shorter than the right one

> Equal heights everywhere would only be possible for 1, 3, 7, 15, … values. A difference of 1 is allowed; a difference of 2 triggers a rotation.

# Lesson: Red-black trees

A 2-3 tree in disguise.

## Exercise: The red-black rules
id: c10-rb-rules
viz: tree

2-3 trees are balanced, but their nodes are awkward: two kinds, several keys, splitting. A **red-black tree** stores a 2-3 tree using **only ordinary binary nodes**. Each 3-node [a, b] becomes two binary nodes, b with a as its left child, and the link between them is marked **red** to say "these two are really one node". Since you can't color a link, you color the **child** red instead. Every other node is **black**.

Rudolf Bayer invented the idea in 1972. The red and black names came in 1978, from Leonidas Guibas and Robert Sedgewick. The version here keeps red nodes as **left** children only (the "left-leaning" red-black tree), which keeps the code short.

```output
 2-3 tree:      [20]
            ┌─────┴─────┐
         [6, 10]     [21, 25]

 red-black:        20
               ┌───┴───┐
              10        25
            ┌─┘       ┌─┘
           6r        21r
```

In the picture, `r` marks the red nodes. The rules follow from the 2-3 tree:

1. The root is black.
2. A red node never has a red child. Two reds in a row would be a 4-node.
3. **Every path from the root down to a `null` passes the same number of black nodes**. That's the 2-3 tree's "all leaves at the same depth", counting only the black nodes. This number is the **black height**.
4. (Left-leaning version only) a red node is always a left child.

### Step 1
Complete `isRed(node)` (`null` counts as black) and `noRedRed(node)`: `true` if no red node in the tree has a red child.

```hint
`isRed`: `return node != null && node.red;`. `noRedRed`: the empty tree is fine. If `isRed(node)` and either child is red, return `false`. Otherwise both subtrees must be fine too.
```


```test
check("isRed(null)", false);
check("isRed(good)", false);
check("isRed(good.left.left)", true);
check("noRedRed(good)", true);
check("noRedRed(redRed)", false, "`redRed` has the red node 6 under the red node 10. `noRedRed(redRed)` should be `false`.");
check("noRedRed(null)", true);
```

### Step 2
Complete `blackHeight(node)`: how many black nodes are on each path from `node` down to a `null` (the node itself counts if it's black; `null` counts 0). If the paths don't agree, return -1.

```hint
Get both sides' black heights. If either is -1 or they differ, return -1. Otherwise return that number, plus 1 if this node is black.
```


```test
expect(isRecursive("blackHeight"), "Write `blackHeight` recursively.");
check("blackHeight(good)", 3);
check("blackHeight(null)", 0);
check("blackHeight(uneven)", -1, "In `uneven`, the path to 40 passes 3 black nodes but the path through 10 passes 2. `blackHeight` should return -1.");
check("blackHeight(new Node(5, false))", 1);
check("blackHeight(new Node(5, true))", 0, "A single red node has no black nodes on its paths: black height 0.");
```

### Step 3
Complete `isLeftLeaning(root)`: `true` if the root is black (or the tree is empty), no red node has a red child, the black height is consistent, and no **right** child is red. Write a recursive helper `noRedRight(node)` for the last rule.

```hint
`return !isRed(root) && noRedRed(root) && blackHeight(root) != -1 && noRedRight(root);`
```


```test
check("isLeftLeaning(good)", true);
check("isLeftLeaning(redRed)", false);
check("isLeftLeaning(uneven)", false);
check("isLeftLeaning(leansRight)", false, "`leansRight` has a red right child. In a left-leaning red-black tree, red nodes are always left children.");
check("isLeftLeaning(new Node(5, true))", false, "The root must be black.");
check("isLeftLeaning(null)", true);
```

```starter
class Node {
    int value;
    boolean red;        // true for red, false for black
    Node left;
    Node right;

    Node(int value, boolean red) {
        this.value = value;
        this.red = red;
    }

    Node(int value, boolean red, Node left, Node right) {
        this.value = value;
        this.red = red;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    static boolean isRed(Node node) {
        // Step 1
        return false;
    }

    static boolean noRedRed(Node node) {
        // Step 1
        return true;
    }

    static int blackHeight(Node node) {
        // Step 2
        return 0;
    }

    static boolean isLeftLeaning(Node root) {
        // Step 3
        return false;
    }

    static final boolean R = true;
    static final boolean B = false;

    // The 2-3 tree with root [20], then [6, 10] and [30],
    // and the leaves [5] [8] [12] [21, 25] [40], as a red-black tree
    static Node good = new Node(20, B,
            new Node(10, B,
                    new Node(6, R, new Node(5, B), new Node(8, B)),
                    new Node(12, B)),
            new Node(30, B,
                    new Node(25, B, new Node(21, R), null),
                    new Node(40, B)));

    static Node redRed = new Node(20, B,
            new Node(10, R, new Node(6, R), null),
            new Node(30, B));

    static Node uneven = new Node(20, B,
            new Node(10, B),
            new Node(30, B, null, new Node(40, B)));

    static Node leansRight = new Node(20, B,
            new Node(10, B),
            new Node(30, B, null, new Node(40, R)));

    public static void main(String[] args) {
        System.out.println("no red-red: " + noRedRed(good));
        System.out.println("black height: " + blackHeight(good));
        System.out.println("valid: " + isLeftLeaning(good));
    }
}
```

```solution
class Node {
    int value;
    boolean red;        // true for red, false for black
    Node left;
    Node right;

    Node(int value, boolean red) {
        this.value = value;
        this.red = red;
    }

    Node(int value, boolean red, Node left, Node right) {
        this.value = value;
        this.red = red;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    static boolean isRed(Node node) {
        return node != null && node.red;
    }

    static boolean noRedRed(Node node) {
        if (node == null) {
            return true;
        }
        if (isRed(node) && (isRed(node.left) || isRed(node.right))) {
            return false;
        }
        return noRedRed(node.left) && noRedRed(node.right);
    }

    static int blackHeight(Node node) {
        if (node == null) {
            return 0;
        }
        int left = blackHeight(node.left);
        int right = blackHeight(node.right);
        if (left == -1 || right == -1 || left != right) {
            return -1;
        }
        return isRed(node) ? left : left + 1;
    }

    static boolean noRedRight(Node node) {
        if (node == null) {
            return true;
        }
        if (isRed(node.right)) {
            return false;
        }
        return noRedRight(node.left) && noRedRight(node.right);
    }

    static boolean isLeftLeaning(Node root) {
        return !isRed(root) && noRedRed(root)
                && blackHeight(root) != -1 && noRedRight(root);
    }

    static final boolean R = true;
    static final boolean B = false;

    // The 2-3 tree with root [20], then [6, 10] and [30],
    // and the leaves [5] [8] [12] [21, 25] [40], as a red-black tree
    static Node good = new Node(20, B,
            new Node(10, B,
                    new Node(6, R, new Node(5, B), new Node(8, B)),
                    new Node(12, B)),
            new Node(30, B,
                    new Node(25, B, new Node(21, R), null),
                    new Node(40, B)));

    static Node redRed = new Node(20, B,
            new Node(10, R, new Node(6, R), null),
            new Node(30, B));

    static Node uneven = new Node(20, B,
            new Node(10, B),
            new Node(30, B, null, new Node(40, B)));

    static Node leansRight = new Node(20, B,
            new Node(10, B),
            new Node(30, B, null, new Node(40, R)));

    public static void main(String[] args) {
        System.out.println("no red-red: " + noRedRed(good));
        System.out.println("black height: " + blackHeight(good));
        System.out.println("valid: " + isLeftLeaning(good));
    }
}
```

## Exercise: Adding to a red-black tree
id: c10-rb-add
viz: tree

Adding mirrors the 2-3 tree exactly:

- A new value joins a 2-3 leaf, so a new red-black node is always **red** (it's part of its parent).
- Too many reds together means a 4-node, which must **split**. In red-black terms, a black node with two red children *is* a 4-node, and splitting it is just a **color flip**: the two children turn black, and the node turns red, which joins it to its own parent, like the middle key moving up.
- **Rotations** tidy up when the reds are in the wrong places.

On the way back up from adding, each node runs three checks, in this order:

```pseudo
if right child red and left isn't
  rotate left    (lean the red left)
if left child and its left are red
  rotate right   (balance the 4-node)
if both children are red
  flip colors    (split the 4-node)
```

At the very end, the root is colored black: if it turned red, the root split, and the tree grew a level.

### Step 1
Complete `flipColors(node)`: `node` becomes red, and both its children become black.

```hint
`node.red = true; node.left.red = false; node.right.red = false;`
```


```test
given("Node n = new Node(20); n.red = false; n.left = new Node(10); n.right = new Node(30); new RedBlackTree().flipColors(n);", "flipping the colors at black 20 with two red children");
checkRb("n", "20r(10 30)");
```

### Step 2
Complete `rotateLeft(x)` and `rotateRight(x)`. They're the usual rotations, plus colors: the node that moves up takes `x`'s old color, and `x`, now below it, becomes red. The red link stays red; it just leans the other way.

```hint
`Node y = x.right; x.right = y.left; y.left = x; y.red = x.red; x.red = true; return y;` and the mirror image.
```


```test
given("Node n = new Node(10); n.red = false; n.right = new Node(20); n = new RedBlackTree().rotateLeft(n);", "rotating left at black 10 with a red right child 20");
checkRb("n", "20(10r -)");
given("Node n = new Node(30); n.red = false; n.left = new Node(20); n.left.left = new Node(10); n = new RedBlackTree().rotateRight(n);", "rotating right at black 30, above red 20 and red 10");
checkRb("n", "20(10r 30r)");
```

### Step 3
Add the three checks to `add`, after the recursive call and before `return node;`. Each check uses the node that the previous one returned: `node = rotateLeft(node);`, and so on.

```hint
In this order: `if (isRed(node.right) && !isRed(node.left))` rotate left; `if (isRed(node.left) && isRed(node.left.left))` rotate right; `if (isRed(node.left) && isRed(node.right))` flip the colors.
```


```test
given("RedBlackTree t = new RedBlackTree(); for (int v : new int[]{74, 36, 10, 5, 20, 42, 90}) { t.add(v); }", "adding 74, 36, 10, 5, 20, 42, 90");
checkRb("t.root", "36(10(5 20) 74(42 90))");
given("RedBlackTree t = new RedBlackTree(); for (int v = 10; v <= 50; v += 10) { t.add(v); }", "adding 10, 20, 30, 40, 50 (the 2-3 tree [20, 40] with the leaves [10] [30] [50])");
checkRb("t.root", "40(20r(10 30) 50)");
for (const [values, how] of [[shuffled(1000), "random"], [range(1000), "sorted"], [range(1000).reverse(), "reverse"]]) {
  given(`RedBlackTree t = new RedBlackTree(); for (int v : ${ints(values)}) { t.add(v); }`, `adding 1,000 values in ${how} order`);
  treeOf("t.root");
  const after = `After adding 1,000 values in ${how} order, `, red = (n) => n !== null && get(n, "red");
  const f = (n) => {
    if (n === null) return [0, -1];
    const l = get(n, "left"), r = get(n, "right");
    if (red(r)) fail(`${after}node ${get(r, "value")} is a red right child.`);
    if (red(n) && red(l)) fail(`${after}nodes ${get(n, "value")} and ${get(l, "value")} are two reds in a row.`);
    const [lb, lh] = f(l), [rb, rh] = f(r);
    if (lb !== rb) fail(`${after}the paths below node ${get(n, "value")} have different black heights: ${lb} and ${rb}.`);
    return [lb + (red(n) ? 0 : 1), 1 + Math.max(lh, rh)];
  };
  const top = f(raw("t.root"))[1];
  expect(!get(raw("t.root"), "red"), "The root should always be black.");
  expect(top <= 19, `A red-black tree of 1,000 values can't have a height over about 2 log₂ n, 19. Yours has ${top}.`);
}
```

Every path has the same number of black nodes, and red nodes never come two in a row, so the longest path is at most twice the shortest: the height is at most about 2 log₂ n. Red-black trees rotate less than AVL trees when adding, which is why Java's `TreeMap` and C++'s `std::map` use them.

```chart
(() => { const x = range(1, 21).map((i) => 50 * i), h = [], b = [];
const measure = () => { if (!h.length) for (const n of x) { given(`RedBlackTree t = new RedBlackTree(); for (int v : ${ints(shuffled(n))}) { t.add(v); }`); h.push(call("height(t.root)")); b.push(call("blackCount(t.root)")); } };
return {title: "Red-black tree, values added in random order", xlabel: "n (values added)", ylabel: "levels", x,
 series: [{name: "height", y: when(3, () => { measure(); return h; })}, {name: "black height (the 2-3 tree's height)", y: when(3, () => { measure(); return b; })},
          {name: "log₂ n", y: x.map((n) => Math.round(Math.log2(n) * 100) / 100), dashed: true}],
 note: "The black height is the height of the 2-3 tree it stands for. The real height is at most twice that."}; })()
```

```starter
class Node {
    int value;
    boolean red = true;     // new nodes are red
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

class RedBlackTree {
    Node root;

    void add(int value) {
        root = add(root, value);
        root.red = false;       // the root is always black
    }

    Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        // Step 3: the three checks

        return node;
    }

    boolean isRed(Node node) {
        return node != null && node.red;
    }

    void flipColors(Node node) {
        // Step 1

    }

    Node rotateLeft(Node x) {
        // Step 2
        return x;
    }

    Node rotateRight(Node x) {
        // Step 2
        return x;
    }
}

public class Main {

    static int height(Node node) {
        if (node == null) {
            return -1;
        }
        return 1 + Math.max(height(node.left), height(node.right));
    }

    // Black nodes on the leftmost path, not counting the root
    static int blackCount(Node node) {
        int count = 0;
        while (node != null) {
            node = node.left;
            if (node != null && !node.red) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        RedBlackTree t = new RedBlackTree();
        for (int v : new int[]{74, 36, 10, 5, 20, 42, 90, 25, 60}) {
            t.add(v);
            Viz.draw("added " + v);
        }
        System.out.println("height: " + height(t.root));
    }
}
```

```solution
class Node {
    int value;
    boolean red = true;     // new nodes are red
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

class RedBlackTree {
    Node root;

    void add(int value) {
        root = add(root, value);
        root.red = false;       // the root is always black
    }

    Node add(Node node, int value) {
        if (node == null) {
            return new Node(value);
        }
        if (value < node.value) {
            node.left = add(node.left, value);
        } else if (value > node.value) {
            node.right = add(node.right, value);
        }
        if (isRed(node.right) && !isRed(node.left)) {
            node = rotateLeft(node);
        }
        if (isRed(node.left) && isRed(node.left.left)) {
            node = rotateRight(node);
        }
        if (isRed(node.left) && isRed(node.right)) {
            flipColors(node);
        }
        return node;
    }

    boolean isRed(Node node) {
        return node != null && node.red;
    }

    void flipColors(Node node) {
        node.red = true;
        node.left.red = false;
        node.right.red = false;
    }

    Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        y.red = x.red;
        x.red = true;
        return y;
    }

    Node rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        y.right = x;
        y.red = x.red;
        x.red = true;
        return y;
    }
}

public class Main {

    static int height(Node node) {
        if (node == null) {
            return -1;
        }
        return 1 + Math.max(height(node.left), height(node.right));
    }

    // Black nodes on the leftmost path, not counting the root
    static int blackCount(Node node) {
        int count = 0;
        while (node != null) {
            node = node.left;
            if (node != null && !node.red) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        RedBlackTree t = new RedBlackTree();
        for (int v : new int[]{74, 36, 10, 5, 20, 42, 90, 25, 60}) {
            t.add(v);
            Viz.draw("added " + v);
        }
        System.out.println("height: " + height(t.root));
    }
}
```

## Quiz: Red-black trees
id: c10-quiz-rb

### Question
In a red-black tree, what does a **red** node mean?
- [ ] The node is about to be removed
- [x] It's part of the same 2-3 node as its parent
- [ ] Its subtree is out of balance
- [ ] Its value is larger than its parent's
> A black node plus its red child together stand for a 3-node.

### Question
A black node has two red children. What is it, in 2-3 terms, and what happens?
- [ ] A 2-node; nothing
- [ ] A 3-node; nothing
- [x] A 4-node; flip colors to split it (the children turn black, the node turns red)
- [ ] An error; remove a child
> Turning the node red sends it up into its parent, just like a 2-3 split moves the middle key up.

### Question
Every path from the root to a `null` has 4 black nodes. What is the longest any such path can be, in nodes?
- [ ] 4
- [ ] 5
- [x] 8
- [ ] 16
> Reds can't come two in a row, so at most one red can follow each black: 4 black + 4 red.

### Question
What color is a newly added node, before any fixing?
- [x] Red
- [ ] Black
- [ ] Whatever its parent is
- [ ] It depends on its value
> It joins an existing 2-3 node, the leaf where the search ended, rather than adding a new level.

### Question
Which tree corresponds exactly to a left-leaning red-black tree?
- [ ] An AVL tree
- [ ] A heap
- [x] A 2-3 tree
- [ ] A plain BST
> Each black node with its red left child is a 3-node; every black node alone is a 2-node.

## Quiz: Balanced trees wrap-up
id: c10-quiz-wrap

### Question
Which guarantees O(log n) search, add and remove, whatever order the values arrive in?
- [ ] A plain BST
- [x] 2-3 trees, AVL trees and red-black trees
- [ ] Only AVL trees
- [ ] None of them
> All three keep their height at O(log n). The plain BST can become a chain.

### Question
Which tree keeps the **strictest** balance, so its searches are usually a bit shorter?
- [x] AVL
- [ ] Red-black
- [ ] Plain BST
- [ ] They're all equally strict
> AVL heights stay within about 1.44 log₂ n; red-black within about 2 log₂ n. The price is more rotations when adding and removing.

### Question
How does a 2-3 tree keep every leaf at the same depth?
- [ ] By rotating after every add
- [ ] By rebuilding the tree when it gets lopsided
- [x] It only grows taller when the root splits, which adds a level above every leaf at once
- [ ] It doesn't: leaves can be at any depth
> New values go into existing leaves; splits push keys up, never down.

### Question
What is a rotation's cost?
- [x] O(1): it changes a few links
- [ ] O(log n): it walks a path
- [ ] O(n): it rebuilds the subtree
- [ ] O(n log n)
> That's what makes rebalancing cheap: at most a few rotations per level on the path back up.

### Question
Java's `TreeMap` and C++'s `std::map` are built on which structure?
- [ ] Hash tables
- [ ] AVL trees
- [x] Red-black trees
- [ ] Sorted arrays
> They fix balance with fewer rotations than AVL trees, which makes adding and removing cheap.

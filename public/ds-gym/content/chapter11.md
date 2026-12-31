---
chapter: 11
title: Heaps and Priority Queues
---

A **heap** is a binary tree with one rule, every parent is smaller than its children, and one shape, as full as possible. That's enough to find the smallest item instantly and to add or remove an item in O(log n). In this chapter you'll build heaps (stored, cleverly, in a plain array), use them to make **priority queues**, and finish with **heap sort**, an O(n log n) sort that needs no extra memory.

# Lesson: What is a heap?

A rule about values and a rule about shape.

## Exercise: The heap property
id: c11-heap-property
viz: tree

A **min-heap** is a binary tree where every node's value is **less than or equal to its children's**. Since that holds all the way down, every node is smaller than everything below it, and the smallest item of all is at the root. Every subtree of a heap is a heap too.

```output
           5
       ┌───┴───┐
       9       7
     ┌─┴─┐   ┌─┴─┐
    12   10  8   15
    │
    20
```

A **max-heap** flips the rule: every node is greater than or equal to its children, so the largest item is at the root. Nothing is said about left versus right: 9 is on the left of 7 here, and that's fine.

:::warn
The heap *data structure* has nothing to do with "the heap" where a program's objects live in memory. Same word, two unrelated ideas.
:::

### Step 1
Complete `isMinHeap(node)`: `true` if every node in the tree is less than or equal to each of its children. The empty tree (`null`) is a heap.

```hint
If `node == null`, return `true`. If there's a left child with a smaller value, return `false`; the same for the right. Otherwise return `isMinHeap(node.left) && isMinHeap(node.right)`.
```


```test
expect(isRecursive("isMinHeap"), "Write `isMinHeap` recursively: check this node against its children, then check both subtrees.");
check("isMinHeap(minHeap)", true);
check("isMinHeap(maxHeap)", false);
check("isMinHeap(null)", true);
check("isMinHeap(new Node(4))", true);
givenTree("t", [2, [5, 3, null], 4]);
check("isMinHeap(t)", false, "`isMinHeap` should be `false` when the problem is deeper down, as in the tree 2(5(3 -) 4): there, 3 is under 5.");
givenTree("t", [2, 4, 1]);
check("isMinHeap(t)", false, "`isMinHeap` should check the right child too: in the tree 2(4 1), 1 is under 2.");
givenTree("t", [3, 3, 3]);
check("isMinHeap(t)", true, "Equal values are allowed: a parent only has to be less than *or equal to* its children.");
```

### Step 2
Complete `isMaxHeap(node)` the same way, with the comparison flipped.

```hint
Copy `isMinHeap` and swap `<` and `>`. Don't forget to change the recursive calls too.
```


```test
expect(isRecursive("isMaxHeap"), "Write `isMaxHeap` recursively.");
check("isMaxHeap(maxHeap)", true);
check("isMaxHeap(minHeap)", false);
check("isMaxHeap(null)", true);
givenTree("t", [9, [5, 7, null], 4]);
check("isMaxHeap(t)", false);
```

### Step 3
A heap must also be a **complete** tree: every level is full, except maybe the last, which fills from the left. Here's a neat test. Number the nodes level by level, left to right: the root is 0, and node k's children are 2k + 1 and 2k + 2. A tree with `count` nodes is complete exactly when every number used is less than `count`, so there are no gaps.

Complete `isComplete(node, index, count)`: `node` has number `index`, and the whole tree has `count` nodes (use the given `size`). The starter calls it as `isComplete(root, 0, size(root))`.

```hint
`if (node == null) { return true; }`, `if (index >= count) { return false; }`, then both children, with indexes `2 * index + 1` and `2 * index + 2`.
```


```test
expect(isRecursive("isComplete"), "Write `isComplete` recursively, passing `2 * index + 1` and `2 * index + 2` to the children.");
check("isComplete(minHeap, 0, size(minHeap))", true);
check("isComplete(maxHeap, 0, size(maxHeap))", true);
check("isComplete(gappy, 0, size(gappy))", false, "`gappy` has a hole: 2 has no left child but has a right one. `isComplete` should say `false`.");
check("isComplete(new Node(1, null, new Node(2)), 0, 2)", false);
check("isComplete(new Node(1, new Node(2), null), 0, 2)", true);
check("isHeap(minHeap)", true);
check("isHeap(gappy)", false);
```

So a heap is a complete tree with the heap property. Completeness is what keeps it short: a complete tree with n nodes has height ⌊log₂ n⌋.

```starter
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

    static boolean isMinHeap(Node node) {
        // Step 1
        return false;
    }

    static boolean isMaxHeap(Node node) {
        // Step 2
        return false;
    }

    static int size(Node node) {
        if (node == null) {
            return 0;
        }
        return 1 + size(node.left) + size(node.right);
    }

    static boolean isComplete(Node node, int index, int count) {
        // Step 3
        return false;
    }

    static boolean isHeap(Node root) {
        return isComplete(root, 0, size(root)) && isMinHeap(root);
    }

    static Node minHeap = new Node(5,
            new Node(9, new Node(12, new Node(20), null), new Node(10)),
            new Node(7, new Node(8), new Node(15)));

    static Node maxHeap = new Node(50,
            new Node(30, new Node(10), new Node(20)),
            new Node(40, new Node(35), null));

    static Node gappy = new Node(1,
            new Node(2, null, new Node(4)),
            new Node(3));

    public static void main(String[] args) {
        System.out.println("minHeap is a min-heap: " + isMinHeap(minHeap));
        System.out.println("maxHeap is a max-heap: " + isMaxHeap(maxHeap));
        System.out.println("gappy is complete: "
                + isComplete(gappy, 0, size(gappy)));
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

    Node(int value, Node left, Node right) {
        this.value = value;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    static boolean isMinHeap(Node node) {
        if (node == null) {
            return true;
        }
        if (node.left != null && node.left.value < node.value) {
            return false;
        }
        if (node.right != null && node.right.value < node.value) {
            return false;
        }
        return isMinHeap(node.left) && isMinHeap(node.right);
    }

    static boolean isMaxHeap(Node node) {
        if (node == null) {
            return true;
        }
        if (node.left != null && node.left.value > node.value) {
            return false;
        }
        if (node.right != null && node.right.value > node.value) {
            return false;
        }
        return isMaxHeap(node.left) && isMaxHeap(node.right);
    }

    static int size(Node node) {
        if (node == null) {
            return 0;
        }
        return 1 + size(node.left) + size(node.right);
    }

    static boolean isComplete(Node node, int index, int count) {
        if (node == null) {
            return true;
        }
        if (index >= count) {
            return false;
        }
        return isComplete(node.left, 2 * index + 1, count)
                && isComplete(node.right, 2 * index + 2, count);
    }

    static boolean isHeap(Node root) {
        return isComplete(root, 0, size(root)) && isMinHeap(root);
    }

    static Node minHeap = new Node(5,
            new Node(9, new Node(12, new Node(20), null), new Node(10)),
            new Node(7, new Node(8), new Node(15)));

    static Node maxHeap = new Node(50,
            new Node(30, new Node(10), new Node(20)),
            new Node(40, new Node(35), null));

    static Node gappy = new Node(1,
            new Node(2, null, new Node(4)),
            new Node(3));

    public static void main(String[] args) {
        System.out.println("minHeap is a min-heap: " + isMinHeap(minHeap));
        System.out.println("maxHeap is a max-heap: " + isMaxHeap(maxHeap));
        System.out.println("gappy is complete: "
                + isComplete(gappy, 0, size(gappy)));
    }
}
```

## Exercise: A heap in an array
id: c11-heap-array
viz: heap

That numbering from the last step is the big trick. A complete tree has no gaps, so you can store it in a plain array, **level by level**, with no nodes and no links at all. The node numbered k goes at index k:

```output
           5           index 0
       ┌───┴───┐
       9       7       1, 2
     ┌─┴─┐   ┌─┴─┐
    12   10  8   15    3, 4, 5, 6
    │
    20                 7

[5, 9, 7, 12, 10, 8, 15, 20]
```

The links are now arithmetic:

| For index i | Root at index 0 | Root at index 1 |
|---|---|---|
| parent | (i - 1) / 2 | i / 2 |
| left child | 2i + 1 | 2i |
| right child | 2i + 2 | 2i + 1 |

Some books leave index 0 empty and start the heap at 1, which makes the math a little tidier. Our heaps start at 0, so you'll use the first column. The divisions are `int` divisions, which round down. Run the starter to see the array drawn both ways.

### Step 1
Complete `parent(i)`, `left(i)` and `right(i)`, which return indexes.

```hint
`return (i - 1) / 2;`, `return 2 * i + 1;` and `return 2 * i + 2;`.
```


```test
check("parent(1)", 0);
check("parent(2)", 0);
check("parent(7)", 3, "`parent(7)` should be 3: in the picture, 20 (index 7) hangs below 12 (index 3).");
check("parent(6)", 2);
check("left(0)", 1);
check("right(0)", 2);
check("left(3)", 7);
check("right(2)", 6);
const bad = range(1, 200).filter((i) => call(`parent(left(${i}))`) !== i || call(`parent(right(${i}))`) !== i);
expect(!bad.length, `Going to a child and back to its parent should land where you started. It doesn't for i = ${bad.slice(0, 3).join(", ")}.`);
```

### Step 2
Complete `isHeap(a)`: `true` if the array `a` is a min-heap. An array is always complete (it has no gaps), so you only need the heap property. And every item except the root has a parent, so it's enough to check each item against its parent.

```hint
For `i` from 1 up: `if (a[i] < a[parent(i)]) { return false; }`. If you get through the loop, return `true`.
```


```test
check("isHeap(new int[]{5, 9, 7, 12, 10, 8, 15, 20})", true);
check("isHeap(new int[]{5, 9, 7, 12, 10, 8, 15, 6})", false, "`isHeap` should be `false` for {5, 9, 7, 12, 10, 8, 15, 6}: the 6 at index 7 is under 12, at index 3.");
check("isHeap(new int[]{2, 5, 3, 9, 6, 4})", true);
check("isHeap(new int[]{2, 5, 1})", false);
check("isHeap(new int[]{})", true);
check("isHeap(new int[]{7})", true);
check(`isHeap(${ints(range(100))})`, true, "A sorted array is always a min-heap: every parent comes before its children.");
```

### Step 3
Complete `heapHeight(n)`: the height of a heap holding `n` items (n ≥ 1). Each level holds twice as many as the one above it (1, 2, 4, 8, ...), so the height is how many times you can halve n (with `int` division) before reaching 1. Don't use `Math.log`.

```hint
`int height = 0; while (n > 1) { n = n / 2; height++; } return height;`
```


```test
forbid("Math.log", "Math.log10");
for (const [n, h] of [[1, 0], [2, 1], [3, 1], [4, 2], [7, 2], [8, 3], [15, 3], [16, 4], [1000, 9], [1000000, 19]]) check(`heapHeight(${n})`, h);
```

A heap of a million items is only 19 levels tall. That's why the operations in the next lesson, which walk one path from top to bottom, take O(log n).

```starter
public class Main {

    static int parent(int i) {
        // Step 1
        return 0;
    }

    static int left(int i) {
        // Step 1
        return 0;
    }

    static int right(int i) {
        // Step 1
        return 0;
    }

    static boolean isHeap(int[] a) {
        // Step 2
        return false;
    }

    static int heapHeight(int n) {
        // Step 3
        return 0;
    }

    public static void main(String[] args) {
        int[] heap = {5, 9, 7, 12, 10, 8, 15, 20};
        int i = 4;
        System.out.println("index " + i + " holds " + heap[i]);
        System.out.println("its parent is index " + parent(i));
        System.out.println("is a heap: " + isHeap(heap));
        System.out.println("height: " + heapHeight(heap.length));
    }
}
```

```solution
public class Main {

    static int parent(int i) {
        return (i - 1) / 2;
    }

    static int left(int i) {
        return 2 * i + 1;
    }

    static int right(int i) {
        return 2 * i + 2;
    }

    static boolean isHeap(int[] a) {
        for (int i = 1; i < a.length; i++) {
            if (a[i] < a[parent(i)]) {
                return false;
            }
        }
        return true;
    }

    static int heapHeight(int n) {
        int height = 0;
        while (n > 1) {
            n = n / 2;
            height++;
        }
        return height;
    }

    public static void main(String[] args) {
        int[] heap = {5, 9, 7, 12, 10, 8, 15, 20};
        int i = 4;
        System.out.println("index " + i + " holds " + heap[i]);
        System.out.println("its parent is index " + parent(i));
        System.out.println("is a heap: " + isHeap(heap));
        System.out.println("height: " + heapHeight(heap.length));
    }
}
```

## Quiz: Heaps
id: c11-quiz-heaps

### Question
Which array is a **min-heap**?
- [x] [2, 5, 3, 9, 6, 4]
- [ ] [2, 5, 3, 4, 1, 6]
- [ ] [9, 5, 3, 1]
- [ ] [3, 2, 5]
> Check each item against its parent at (i - 1) / 2. In [2, 5, 3, 4, 1, 6], the 1 at index 4 is under the 5 at index 1. [9, 5, 3, 1] is a max-heap.

### Question
In a heap array with the root at index 0, what is the parent of index 9?
- [ ] 3
- [x] 4
- [ ] 5
- [ ] 18
> (9 - 1) / 2 = 4. Check: 4's children are 9 and 10.

### Question
What are the children of index 4?
- [ ] 8 and 9
- [x] 9 and 10
- [ ] 5 and 6
- [ ] 2 and 3
> 2 × 4 + 1 = 9 and 2 × 4 + 2 = 10.

### Question
What is the height of a heap with 100 items?
- [ ] 5
- [x] 6
- [ ] 7
- [ ] 50
> Levels hold 1, 2, 4, 8, 16, 32: that's 63 items in the first six levels (depths 0 to 5). The other 37 go on depth 6.

### Question
Where is the **largest** item in a min-heap?
- [ ] Always at the last index
- [ ] Always at index 1 or 2
- [x] At some leaf, but you can't say which without looking
- [ ] At the root
> It can't have children (they'd have to be bigger), so it's a leaf. But the heap rule says nothing about how leaves compare with each other.

### Question
Why can a heap be stored in an array with no links, when a general binary tree can't?
- [ ] Heaps only hold numbers
- [x] A heap is complete, so its nodes fill indexes 0 to n - 1 with no gaps
- [ ] Heaps are always sorted
- [ ] Arrays are faster than nodes
> A tree with gaps would leave holes in the array, or need much more space. Completeness makes the index arithmetic work.

# Lesson: Adding and removing

Up-heap and down-heap: O(log n) each.

## Exercise: Adding with up-heap
id: c11-upheap
viz: heap

To add an item, first keep the shape: put the item in the next free spot, which is just after the last item. The tree is still complete, but the new item might be smaller than its parent. So **up-heap** it: while it's smaller than its parent, swap the two, and keep going from the parent's position.

```pseudo
UP-HEAP(i)
  while i > 0
    p ← parent of i
    if items[p] ≤ items[i]: stop
    swap items[p] and items[i]
    i ← p
```

Each swap moves the item up a level, so up-heap takes at most the tree's height in steps: O(log n). Up-heap is also called **bubble-up**, **sift-up**, **percolate-up**, **heapify-up** and **cascade-up**: all the same thing.

The `MinHeap` class keeps its items in the array `items`. Only the first `size` places are used; when the array is full, `grow` moves everything to one twice as long. The starter calls `Viz.draw` in the loop, so you can watch each swap in both the tree and the array.

### Step 1
Complete `upHeap(i)`. Name the parent's index `parent`, so the picture can mark it.

```hint
`int parent = (i - 1) / 2;`. If `items[parent] <= items[i]`, `return`. Otherwise `swap(i, parent);` and `i = parent;`.
```


```test
given(makeHeap("h", [5, 9, 7, 12, 10, 8, 15, 20, 6]) + " h.upHeap(8);", "`upHeap(8)` on {5, 9, 7, 12, 10, 8, 15, 20, 6} (the 6 should rise past 12 and 9 and stop under 5)");
checkHeap("h", [5, 6, 7, 9, 10, 8, 15, 20, 12]);
given(makeHeap("h", [5, 9, 7, 12, 10, 8, 15, 20, 1]) + " h.upHeap(8);", "`upHeap(8)` on {5, 9, 7, 12, 10, 8, 15, 20, 1} (a new smallest item should rise to the root)");
checkHeap("h", [1, 5, 7, 9, 10, 8, 15, 20, 12]);
given(makeHeap("h", [5, 9, 7, 12, 10, 8, 15, 20, 30]) + " h.upHeap(8);", "`upHeap(8)` on {5, 9, 7, 12, 10, 8, 15, 20, 30} (nothing should move)");
checkHeap("h", [5, 9, 7, 12, 10, 8, 15, 20, 30]);
```

### Step 2
Complete `add(value)`: if the array is full, `grow()` first. Then put `value` in the first free place, make `size` one bigger, and up-heap the new item. Don't sort anything.

```hint
`if (size == items.length) { grow(); }`, `items[size] = value;`, `size++;`, `upHeap(size - 1);`.
```


```test
forbid(".sort");
given("MinHeap h = new MinHeap(); for (int v : new int[]{10, 4, 7, 1, 8, 3, 9, 2}) { h.add(v); }", "adding 10, 4, 7, 1, 8, 3, 9, 2 one at a time");
checkHeap("h", [1, 2, 3, 4, 8, 7, 9, 10]);
given(`MinHeap h = new MinHeap(); for (int v : ${ints(shuffled(300))}) { h.add(v); }`, "adding 300 items");
const all = heapItems("h");
expect(all.length === 300 && all[0] === 0 && isMinHeap(all), "After adding 300 items, `items` should be a min-heap with 0 at index 0.");
given(makeHeap("h", range(1, 1024)));
const n = compares("h.add(0)");
expect(n <= 10, `Adding 0 to a heap of 1,023 items should take at most 10 comparisons (one per level). Yours took ${n}.`);
```

```starter
class MinHeap {
    int[] items = new int[4];
    int size = 0;

    // Move items[i] up until its parent is no bigger
    void upHeap(int i) {
        while (i > 0) {
            // Step 1: set parent, stop if it's no bigger than items[i],
            //         otherwise swap them and move i up
            Viz.draw("compare index " + i + " with its parent");
            break;
        }
    }

    void add(int value) {
        // Step 2

    }

    void swap(int i, int j) {
        int temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    // Move everything to an array twice as long
    void grow() {
        int[] bigger = new int[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}

public class Main {
    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        h.items = new int[]{5, 9, 7, 12, 10, 8, 15, 20, 0, 0};
        h.size = 8;
        h.add(6);
        System.out.println("size " + h.size + ", smallest " + h.items[0]);
    }
}
```

```solution
class MinHeap {
    int[] items = new int[4];
    int size = 0;

    // Move items[i] up until its parent is no bigger
    void upHeap(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            Viz.draw("compare index " + i + " with its parent");
            if (items[parent] <= items[i]) {
                return;
            }
            swap(i, parent);
            i = parent;
        }
    }

    void add(int value) {
        if (size == items.length) {
            grow();
        }
        items[size] = value;
        size++;
        upHeap(size - 1);
    }

    void swap(int i, int j) {
        int temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    // Move everything to an array twice as long
    void grow() {
        int[] bigger = new int[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}

public class Main {
    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        h.items = new int[]{5, 9, 7, 12, 10, 8, 15, 20, 0, 0};
        h.size = 8;
        h.add(6);
        System.out.println("size " + h.size + ", smallest " + h.items[0]);
    }
}
```

## Exercise: Removing with down-heap
id: c11-downheap
viz: heap

The item you remove from a min-heap is always the root: it's the smallest. But taking it out leaves a hole at the top, and the tree must stay complete. So:

1. Save the root's value.
2. Move the **last** item (the right-most leaf) into the root's place. Now the tree is complete again, one item smaller.
3. That item is probably too big for the top. **Down-heap** it: while it's bigger than one of its children, swap it with the **smaller** child.

Why the smaller child? It moves up and becomes the parent of the other child, so it has to be the smaller of the two. Swap with the bigger one and the heap rule breaks right there.

Down-heap (also **bubble-down**, **sift-down**, **percolate-down**) also walks one path, so removing is O(log n) too.

### Step 1
Complete `smallerChild(i)`: the index of `i`'s smaller child, or -1 if `i` has no children. Careful: a node can have a left child but no right child, and places from `size` on don't count.

```hint
`int left = 2 * i + 1;`. If `left >= size`, return -1. If `left + 1 < size && items[left + 1] < items[left]`, return `left + 1`. Otherwise return `left`.
```


```test
given(makeHeap("h", [5, 9, 7, 12, 10, 8, 15, 20]));
check("h.smallerChild(0)", 2, "In the heap {5, 9, 7, 12, 10, 8, 15, 20}, `smallerChild(0)` should be 2: the children are 9 (index 1) and 7 (index 2).");
check("h.smallerChild(1)", 4);
check("h.smallerChild(3)", 7, "In the heap {5, 9, 7, 12, 10, 8, 15, 20}, `smallerChild(3)` should be 7: index 3 has a left child (index 7) but no right child.");
check("h.smallerChild(4)", -1, "In the heap {5, 9, 7, 12, 10, 8, 15, 20}, `smallerChild(4)` should be -1: index 4 is a leaf. Compare with `size`, not with `items.length`.");
check("h.smallerChild(7)", -1);
```

### Step 2
Complete `downHeap(i)`. Name the child's index `child`, so the picture can mark it.

```hint
`while (true)`: `int child = smallerChild(i);`. If `child == -1 || items[i] <= items[child]`, `return`. Otherwise `swap(i, child);` and `i = child;`.
```


```test
given(makeHeap("h", [12, 6, 7, 9, 10, 8, 15, 20]) + " h.downHeap(0);", "`downHeap(0)` on {12, 6, 7, 9, 10, 8, 15, 20}");
checkHeap("h", [6, 9, 7, 12, 10, 8, 15, 20]);
given(makeHeap("h", [30, 6, 7, 9, 10, 8, 15, 20]) + " h.downHeap(0);", "`downHeap(0)` on {30, 6, 7, 9, 10, 8, 15, 20} (the 30 belongs at the bottom)");
checkHeap("h", [6, 9, 7, 20, 10, 8, 15, 30]);
given(makeHeap("h", [9, 4, 3]) + " h.downHeap(0);", "`downHeap(0)` on {9, 4, 3} (swap with the *smaller* child)");
checkHeap("h", [3, 4, 9]);
```

### Step 3
Complete `removeMin()`: return the smallest item and remove it, using the three steps above. If the heap is empty, throw a `RuntimeException`.

```hint
`if (size == 0) { throw new RuntimeException("The heap is empty"); }`, `int min = items[0];`, `size--;`, `items[0] = items[size];`, `downHeap(0);`, `return min;`.
```


```test
forbid(".sort");
given("MinHeap h = new MinHeap(); for (int v : new int[]{10, 4, 7, 1, 8, 3, 9, 2}) { h.add(v); } int[] out = new int[8]; for (int i = 0; i < 8; i++) { out[i] = h.removeMin(); }", "adding 10, 4, 7, 1, 8, 3, 9, 2 and removing all eight");
check("out", [1, 2, 3, 4, 7, 8, 9, 10]);
check("h.size", 0);
also("h.add(5);", "adding 5");
check("h.removeMin()", 5, "`removeMin()` on a heap with one item should return it.");
throws("new MinHeap().removeMin()", "RuntimeException");
given(makeHeap("h", range(1023)));
const n = compares("h.removeMin()");
expect(n <= 20, `\`removeMin\` on a heap of 1,023 items should take at most 20 comparisons: two per level. Yours took ${n}.`);
```

```starter
class MinHeap {
    int[] items = new int[4];
    int size = 0;

    void upHeap(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (items[parent] <= items[i]) {
                return;
            }
            swap(i, parent);
            i = parent;
        }
    }

    void add(int value) {
        if (size == items.length) {
            grow();
        }
        items[size] = value;
        size++;
        upHeap(size - 1);
    }

    int smallerChild(int i) {
        // Step 1
        return -1;
    }

    // Move items[i] down until both children are at least as big
    void downHeap(int i) {
        // Step 2: find child, stop if there's none or if
        //         items[i] <= items[child]. Otherwise draw,
        //         swap them and move i down.

    }

    int removeMin() {
        // Step 3
        return 0;
    }

    void swap(int i, int j) {
        int temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    // Move everything to an array twice as long
    void grow() {
        int[] bigger = new int[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}

public class Main {
    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        h.items = new int[]{5, 6, 7, 9, 10, 8, 15, 20, 12};
        h.size = 9;
        System.out.println("removed " + h.removeMin());
        System.out.println("size " + h.size + ", smallest " + h.items[0]);
    }
}
```

```solution
class MinHeap {
    int[] items = new int[4];
    int size = 0;

    void upHeap(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (items[parent] <= items[i]) {
                return;
            }
            swap(i, parent);
            i = parent;
        }
    }

    void add(int value) {
        if (size == items.length) {
            grow();
        }
        items[size] = value;
        size++;
        upHeap(size - 1);
    }

    int smallerChild(int i) {
        int left = 2 * i + 1;
        if (left >= size) {
            return -1;
        }
        if (left + 1 < size && items[left + 1] < items[left]) {
            return left + 1;
        }
        return left;
    }

    // Move items[i] down until both children are at least as big
    void downHeap(int i) {
        while (true) {
            int child = smallerChild(i);
            if (child == -1 || items[i] <= items[child]) {
                return;
            }
            Viz.draw("swap index " + i + " with its smaller child");
            swap(i, child);
            i = child;
        }
    }

    int removeMin() {
        if (size == 0) {
            throw new RuntimeException("The heap is empty");
        }
        int min = items[0];
        size--;
        items[0] = items[size];
        downHeap(0);
        return min;
    }

    void swap(int i, int j) {
        int temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    // Move everything to an array twice as long
    void grow() {
        int[] bigger = new int[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}

public class Main {
    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        h.items = new int[]{5, 6, 7, 9, 10, 8, 15, 20, 12};
        h.size = 9;
        System.out.println("removed " + h.removeMin());
        System.out.println("size " + h.size + ", smallest " + h.items[0]);
    }
}
```

## Quiz: Up and down
id: c11-quiz-updown

### Question
You add 6 to the min-heap [5, 9, 7, 12, 10, 8, 15, 20]. What is the array afterwards?
- [ ] [5, 9, 7, 12, 10, 8, 15, 20, 6]
- [x] [5, 6, 7, 9, 10, 8, 15, 20, 12]
- [ ] [5, 6, 7, 12, 9, 8, 15, 20, 10]
- [ ] [6, 5, 7, 9, 10, 8, 15, 20, 12]
> 6 goes in at index 8, under 12 (index 3): swap. Now at index 3, under 9 (index 1): swap. Now under 5: stop.

### Question
You call `removeMin()` on [5, 6, 7, 9, 10, 8, 15, 20, 12]. What is the array afterwards?
- [x] [6, 9, 7, 12, 10, 8, 15, 20]
- [ ] [6, 7, 9, 10, 8, 15, 20, 12]
- [ ] [12, 6, 7, 9, 10, 8, 15, 20]
- [ ] [6, 12, 7, 9, 10, 8, 15, 20]
> 12 moves to the root. Its children are 6 and 7: swap with 6. Now at index 1, its children are 9 and 10: swap with 9. Now at index 3, its only child is 20: stop.

### Question
Why does `removeMin` move the **last** item to the root, rather than promoting one of the root's children?
- [ ] It's faster to read the last item
- [x] It keeps the tree complete: the only spot that disappears is the last one
- [ ] The last item is always the largest
- [ ] It keeps the heap sorted
> Promoting children would open a hole lower down, somewhere in the middle. Removing the last item keeps the shape, and down-heap fixes the order.

### Question
In a min-heap's down-heap, a node is swapped with which child?
- [ ] The left child, always
- [ ] The bigger child
- [x] The smaller child
- [ ] Either: it doesn't matter
> The child that moves up becomes the parent of the other child, so it has to be the smaller one.

### Question
A heap holds 1,000,000 items. About how many swaps can adding one more take, at most?
- [ ] 1
- [x] About 20
- [ ] About 1,000
- [ ] About 500,000
> One per level, and the heap is only ⌊log₂ 1,000,000⌋ = 19 levels tall.

### Question
Which of these is another name for **up-heap**?
- [ ] sift-down
- [x] percolate-up
- [ ] heapify-down
- [ ] cascade-down
> Bubble-up, sift-up, percolate-up, heapify-up and cascade-up all mean up-heap.

# Lesson: Priority queues

First in, least out.

## Exercise: One queue per rank
id: c11-triage
viz: array

A stack is last in, first out. A queue is first in, first out. A **priority queue** is **first in, least out**: every item has a priority, and the one removed next is the "least" (the most urgent), whenever it arrived. Items with the same priority leave in arrival order, like a normal queue.

| Operation | What it does |
|---|---|
| `add(item, priority)` | like enqueue |
| `removeLeast()` | like dequeue |
| `getLeast()` | like peek |
| `isEmpty()`, `size()` | as usual |

"Least" is whatever ranking the problem needs: the smallest number, the largest, or a category. In a hospital emergency room, patients are ranked by triage category: **0 = immediate**, **1 = delayed**, **2 = minor**.

When there are only a few priorities, there's a neat trick: keep **one ordinary queue per priority**, side by side. Adding goes on the back of its priority's queue. Removing takes the front of the first queue that isn't empty. Both are O(1). The starter uses Java's `ArrayDeque` from Chapter 3 for each queue: `add` puts an item at the back, `remove` takes the front one, and `peek` only looks at it.

### Step 1
Complete `add(patient, rank)`.

```hint
`queues.get(rank).add(patient);`
```


```test
given("TriageQueue er = new TriageQueue(); er.add(\"Ann\", 2); er.add(\"Bo\", 0); er.add(\"Cy\", 2);", "adding Ann (2), Bo (0) and Cy (2)");
check("er.queues", [["Bo"], [], ["Ann", "Cy"]]);
```

### Step 2
Complete `removeLeast()`: remove and return the front patient of the first queue that isn't empty. If every queue is empty, throw a `RuntimeException`.

```hint
Loop over `queues`: `if (!q.isEmpty()) { return q.remove(); }`. After the loop, `throw new RuntimeException("Nobody is waiting");`.
```


```test
const wait = [["Ann", 2], ["Bo", 1], ["Cy", 2], ["Di", 0], ["Ed", 1], ["Flo", 0]];
given(`TriageQueue er = new TriageQueue(); ${wait.map(([p, r]) => `er.add("${p}", ${r});`).join(" ")} String[] out = new String[6]; for (int i = 0; i < 6; i++) { out[i] = er.removeLeast(); }`, `adding ${wait.map(([p, r]) => `${p} (${r})`).join(", ")} and removing all six`);
check("out", ["Di", "Flo", "Bo", "Ed", "Ann", "Cy"]);
throws("new TriageQueue().removeLeast()", "RuntimeException");
```

### Step 3
Complete `getLeast()` (like `removeLeast`, but it doesn't remove anything; throw a `RuntimeException` when empty), `size()` and `isEmpty()`.

```hint
`getLeast` is the same loop with `q.peek()`. `size` adds up `q.size()` over the queues, and `isEmpty` returns `size() == 0`.
```


```test
given("TriageQueue er = new TriageQueue();");
check("er.isEmpty()", true);
check("er.size()", 0);
throws("new TriageQueue().getLeast()", "RuntimeException");
given("TriageQueue er = new TriageQueue(); er.add(\"Ann\", 2); er.add(\"Bo\", 1);", "adding Ann (2) and Bo (1)");
check("er.getLeast()", "Bo");
check("er.getLeast()", "Bo", "`getLeast` shouldn't remove anything: calling it twice should give the same patient.");
check("er.size()", 2);
check("er.isEmpty()", false);
```

This only works because there are just three ranks. If the priority were any `int`, you'd need billions of queues. For that you need a heap.

```starter
import java.util.*;

// Ranks: 0 = immediate, 1 = delayed, 2 = minor
class TriageQueue {
    ArrayList<ArrayDeque<String>> queues = new ArrayList<>();

    TriageQueue() {
        for (int rank = 0; rank < 3; rank++) {
            queues.add(new ArrayDeque<>());
        }
    }

    void add(String patient, int rank) {
        // Step 1

    }

    String removeLeast() {
        // Step 2
        return null;
    }

    String getLeast() {
        // Step 3
        return null;
    }

    int size() {
        // Step 3
        return 0;
    }

    boolean isEmpty() {
        // Step 3
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        TriageQueue er = new TriageQueue();
        er.add("Ann", 2);
        er.add("Bo", 1);
        er.add("Cy", 2);
        er.add("Di", 0);
        Viz.draw("four patients waiting");
        System.out.println("treat first: " + er.removeLeast());
        System.out.println("then: " + er.removeLeast());
    }
}
```

```solution
import java.util.*;

// Ranks: 0 = immediate, 1 = delayed, 2 = minor
class TriageQueue {
    ArrayList<ArrayDeque<String>> queues = new ArrayList<>();

    TriageQueue() {
        for (int rank = 0; rank < 3; rank++) {
            queues.add(new ArrayDeque<>());
        }
    }

    void add(String patient, int rank) {
        queues.get(rank).add(patient);
    }

    String removeLeast() {
        for (ArrayDeque<String> q : queues) {
            if (!q.isEmpty()) {
                return q.remove();
            }
        }
        throw new RuntimeException("Nobody is waiting");
    }

    String getLeast() {
        for (ArrayDeque<String> q : queues) {
            if (!q.isEmpty()) {
                return q.peek();
            }
        }
        throw new RuntimeException("Nobody is waiting");
    }

    int size() {
        int total = 0;
        for (ArrayDeque<String> q : queues) {
            total += q.size();
        }
        return total;
    }

    boolean isEmpty() {
        return size() == 0;
    }
}

public class Main {
    public static void main(String[] args) {
        TriageQueue er = new TriageQueue();
        er.add("Ann", 2);
        er.add("Bo", 1);
        er.add("Cy", 2);
        er.add("Di", 0);
        Viz.draw("four patients waiting");
        System.out.println("treat first: " + er.removeLeast());
        System.out.println("then: " + er.removeLeast());
    }
}
```

## Exercise: A priority queue on a heap
id: c11-heap-pq

What if priorities can be any number? Here's what the obvious structures cost:

| Built on | add | removeLeast |
|---|---|---|
| unsorted array | O(1) | O(n): search |
| sorted array | O(n): shift | O(1) |
| sorted linked list | O(n): find the spot | O(1) |
| **min-heap** | **O(log n)** | **O(log n)** |

In a priority queue, every item is added once and removed once, so being slow at either one hurts. A heap is fast at both. The root is the least item, `add` is up-heap, and `removeLeast` is remove-the-root and down-heap.

The starter has your heap from the last lesson, with one change: it holds `Item` objects instead of `int`s. An `Item` has a name and a priority. Wherever the heap used to compare two numbers with `<`, it now calls `before(a, b)`, which decides which of two items is less.

### Step 1
Complete `before(a, b)`: `true` if `a` has the smaller priority. Then complete `add(name, priority)`, which makes an `Item`, puts it at the end of the array and up-heaps it, like the last lesson's `add`.

```hint
`return a.priority < b.priority;`. In `add`: grow if the array is full, then `items[size] = new Item(name, priority);`, `size++;`, `upHeap(size - 1);`.
```


```test
const jobs = [["laundry", 5], ["fire", 1], ["homework", 3], ["dishes", 4], ["exam", 2]];
given(`PriorityQueue pq = new PriorityQueue(); ${jobs.map(([j, p]) => `pq.add("${j}", ${p});`).join(" ")} String[] out = new String[5]; for (int i = 0; i < 5; i++) { out[i] = pq.removeLeast(); }`, `adding ${jobs.map(([j, p]) => `${j} (${p})`).join(", ")} and removing all five`);
check("out", ["fire", "exam", "homework", "dishes", "laundry"]);
```

### Step 2
There's a problem with ties. When two priorities are equal, the item that comes out first is just the one that happens to be nearer the root, not the one that arrived first.

Fix it with a tie-breaker: give every item a **number** as it's added, 0 for the first, 1 for the second, and so on. `Item` has a field `number`, and the queue has a counter, `added`. When two priorities are equal, `before` compares the numbers. Two items never have the same number, so equal priorities come out in arrival order.

```hint
In `add`: `items[size].number = added;` and `added++;`. In `before`: `if (a.priority != b.priority) { return a.priority < b.priority; }`, then `return a.number < b.number;`.
```


```test
given(`PriorityQueue pq = new PriorityQueue(); ${["Zed", "Amy", "Kim", "Bea"].map((n) => `pq.add("${n}", 2);`).join(" ")} pq.add("Max", 1); String[] out = new String[5]; for (int i = 0; i < 5; i++) { out[i] = pq.removeLeast(); }`, "adding Zed, Amy, Kim and Bea (priority 2), then Max (priority 1), and removing all five");
check("out", ["Max", "Zed", "Amy", "Kim", "Bea"]);
given("PriorityQueue pq = new PriorityQueue(); for (int i = 0; i < 100; i++) { pq.add(\"job \" + i, i % 3); } String[] out = new String[100]; for (int i = 0; i < 100; i++) { out[i] = pq.removeLeast(); }", "adding 100 jobs with priorities 0, 1 and 2, and removing them all");
check("out", [0, 1, 2].flatMap((r) => range(100).filter((i) => i % 3 === r).map((i) => "job " + i)));
```

:::tip Java has one ready
`java.util.PriorityQueue` is a min-heap in an array, with the methods `add`, `poll` (remove the least item) and `peek` (look at it). Like your first version, it makes no promise about ties. You'll use it in the next exercise.
:::

```starter
class Item {
    String name;
    int priority;
    int number;     // how many items were added before this one

    Item(String name, int priority) {
        this.name = name;
        this.priority = priority;
    }
}

class PriorityQueue {
    Item[] items = new Item[4];
    int size = 0;
    int added = 0;      // how many items have been added so far

    // Does a come out before b?
    boolean before(Item a, Item b) {
        // Steps 1 and 2
        return false;
    }

    void add(String name, int priority) {
        // Steps 1 and 2

    }

    String removeLeast() {
        if (size == 0) {
            throw new RuntimeException("The queue is empty");
        }
        Item least = items[0];
        size--;
        items[0] = items[size];
        items[size] = null;
        downHeap(0);
        return least.name;
    }

    boolean isEmpty() {
        return size == 0;
    }

    void upHeap(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (!before(items[i], items[parent])) {
                return;
            }
            swap(i, parent);
            i = parent;
        }
    }

    void downHeap(int i) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size && before(items[child + 1], items[child])) {
                child++;
            }
            if (!before(items[child], items[i])) {
                return;
            }
            swap(i, child);
            i = child;
        }
    }

    void swap(int i, int j) {
        Item temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    void grow() {
        Item[] bigger = new Item[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}

public class Main {
    public static void main(String[] args) {
        PriorityQueue todo = new PriorityQueue();
        todo.add("laundry", 5);
        todo.add("fire", 1);
        todo.add("exam", 2);
        while (!todo.isEmpty()) {
            System.out.println(todo.removeLeast());
        }
    }
}
```

```solution
class Item {
    String name;
    int priority;
    int number;     // how many items were added before this one

    Item(String name, int priority) {
        this.name = name;
        this.priority = priority;
    }
}

class PriorityQueue {
    Item[] items = new Item[4];
    int size = 0;
    int added = 0;      // how many items have been added so far

    // Does a come out before b?
    boolean before(Item a, Item b) {
        if (a.priority != b.priority) {
            return a.priority < b.priority;
        }
        return a.number < b.number;
    }

    void add(String name, int priority) {
        if (size == items.length) {
            grow();
        }
        items[size] = new Item(name, priority);
        items[size].number = added;
        added++;
        size++;
        upHeap(size - 1);
    }

    String removeLeast() {
        if (size == 0) {
            throw new RuntimeException("The queue is empty");
        }
        Item least = items[0];
        size--;
        items[0] = items[size];
        items[size] = null;
        downHeap(0);
        return least.name;
    }

    boolean isEmpty() {
        return size == 0;
    }

    void upHeap(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (!before(items[i], items[parent])) {
                return;
            }
            swap(i, parent);
            i = parent;
        }
    }

    void downHeap(int i) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size && before(items[child + 1], items[child])) {
                child++;
            }
            if (!before(items[child], items[i])) {
                return;
            }
            swap(i, child);
            i = child;
        }
    }

    void swap(int i, int j) {
        Item temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    void grow() {
        Item[] bigger = new Item[2 * items.length];
        for (int i = 0; i < size; i++) {
            bigger[i] = items[i];
        }
        items = bigger;
    }
}

public class Main {
    public static void main(String[] args) {
        PriorityQueue todo = new PriorityQueue();
        todo.add("laundry", 5);
        todo.add("fire", 1);
        todo.add("exam", 2);
        while (!todo.isEmpty()) {
            System.out.println(todo.removeLeast());
        }
    }
}
```

## Exercise: The k largest
id: c11-top-k
viz: heap

A priority queue can find the **k largest** numbers in a long array without sorting it. Keep a min-heap of the best k seen so far. Its least item is the weakest of the k, the one to beat. For each number:

- if the heap holds fewer than k numbers, add it;
- otherwise, if the number is bigger than the heap's least, remove the least and add the number.

At the end, the heap holds the k largest. This time, use Java's own heap, a `PriorityQueue<Integer>` from `java.util`:

| Method | What it does |
|---|---|
| `heap.add(x)` | add x |
| `heap.poll()` | remove the least number and return it |
| `heap.peek()` | return the least number, but leave it in |
| `heap.size()` | how many numbers it holds |

### Step 1
Complete `keepLargest(scores, k)`: go through `scores` as described, and return the heap.

```hint
In the loop: `if (heap.size() < k) { heap.add(score); }`, `else if (score > heap.peek()) { heap.poll(); heap.add(score); }`.
```


```test
forbid(".sort", "Math.max");
const kept = (a, k) => { given(`PriorityQueue<Integer> h = keepLargest(${ints(a)}, ${k}); int[] left = new int[h.size()]; for (int i = 0; i < left.length; i++) { left[i] = h.poll(); }`, `\`keepLargest\` on ${a.length < 12 ? show(a) : `an array of ${a.length} numbers`} with k = ${k}, then polling the heap until it was empty`); return "left"; };
check(kept([40, 95, 12, 88, 67, 100, 3, 71], 3), [88, 95, 100]);
check(kept([5, 1, 4], 3), [1, 4, 5]);
check(kept([7, 7, 2, 7], 2), [7, 7]);
```

### Step 2
Complete `topK(scores, k)`: the k largest scores as an array, **largest first**. Call `keepLargest`, then empty the heap. `poll` gives the numbers smallest first, so fill the array from the back.

```hint
`int[] top = new int[heap.size()];`, then `for (int i = top.length - 1; i >= 0; i--) { top[i] = heap.poll(); }`.
```


```test
forbid(".sort", "Math.max");
check("topK(new int[]{40, 95, 12, 88, 67, 100, 3, 71}, 3)", [100, 95, 88]);
check("topK(new int[]{5, 1, 4}, 3)", [5, 4, 1]);
check("topK(new int[]{7, 7, 2, 7}, 2)", [7, 7]);
check(`topK(${ints(shuffled(500))}, 5)`, [499, 498, 497, 496, 495]);
```

The heap never holds more than k items, so each step costs O(log k), and the whole job is O(n log k). For the top 10 of a million scores, that beats sorting by a lot.

```starter
import java.util.*;

public class Main {

    static PriorityQueue<Integer> keepLargest(int[] scores, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int score : scores) {
            // Step 1

            Viz.draw("after " + score);
        }
        return heap;
    }

    static int[] topK(int[] scores, int k) {
        PriorityQueue<Integer> heap = keepLargest(scores, k);
        // Step 2
        return new int[0];
    }

    public static void main(String[] args) {
        int[] scores = {40, 95, 12, 88, 67, 100, 3, 71};
        System.out.println(Arrays.toString(topK(scores, 3)));
    }
}
```

```solution
import java.util.*;

public class Main {

    static PriorityQueue<Integer> keepLargest(int[] scores, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int score : scores) {
            if (heap.size() < k) {
                heap.add(score);
            } else if (score > heap.peek()) {
                heap.poll();
                heap.add(score);
            }
            Viz.draw("after " + score);
        }
        return heap;
    }

    static int[] topK(int[] scores, int k) {
        PriorityQueue<Integer> heap = keepLargest(scores, k);
        int[] top = new int[heap.size()];
        for (int i = top.length - 1; i >= 0; i--) {
            top[i] = heap.poll();
        }
        return top;
    }

    public static void main(String[] args) {
        int[] scores = {40, 95, 12, 88, 67, 100, 3, 71};
        System.out.println(Arrays.toString(topK(scores, 3)));
    }
}
```

## Quiz: Priority queues
id: c11-quiz-pq

### Question
A priority queue removes items in what order?
- [ ] First in, first out
- [ ] Last in, first out
- [x] First in, least out: the least (most urgent) item first, whenever it arrived
- [ ] Sorted by when they were added
> Arrival order only matters as a tie-breaker between equal priorities.

### Question
A priority queue is built on an **unsorted** array. What do `add` and `removeLeast` cost?
- [x] O(1) and O(n)
- [ ] O(n) and O(1)
- [ ] O(log n) and O(log n)
- [ ] O(1) and O(1)
> Adding appends at the end. Removing has to search the whole array for the least item.

### Question
The array-of-queues design makes `add` and `removeLeast` O(1). Why not use it everywhere?
- [ ] Queues can't hold strings
- [x] It needs one queue per possible priority, which is only practical when there are a few
- [ ] It doesn't keep arrival order
- [ ] It's O(n log n)
> With priorities that can be any 32-bit number, you'd need billions of queues.

### Question
A heap-based priority queue compares **only** the priorities. Two items with the same priority are added. Which comes out first?
- [ ] Always the one added first
- [ ] Always the one added last
- [x] You can't be sure: it depends on where they end up in the heap
- [ ] The one that comes first alphabetically

> The heap rule says nothing about equal items. Numbering the items as they arrive, and comparing the numbers when priorities tie, fixes this.

### Question
What does a heap-based priority queue cost for `add`, `removeLeast` and `getLeast`?
- [ ] O(1), O(1), O(1)
- [x] O(log n), O(log n), O(1)
- [ ] O(n), O(log n), O(1)
- [ ] O(log n), O(n), O(n)
> Up-heap and down-heap each walk one path. Peeking just reads index 0.

# Lesson: Heap sort

A max-heap, sorting in place.

## Exercise: Heapify
id: c11-heapify
viz: heap

**Heap sort** (J. W. J. Williams, 1964, the same paper that introduced the heap) sorts an array in place in O(n log n). It uses a **max-heap**, and works in two phases:

1. **Heapify**: rearrange the array into a max-heap. The largest item is now at index 0.
2. **Empty the heap**: repeatedly move the largest item to the end of the array, then shrink the heap by one. You'll do this in the next exercise.

Both phases need **down-heap** for a max-heap: a node swaps with its **bigger** child while that child is bigger than it. Heap sort's down-heap also takes `size`, the number of items in the heap, because part of the array will soon hold sorted items that aren't in the heap anymore.

### Step 1
Complete `downHeap(a, i, size)` for a max-heap made of `a[0]` to `a[size - 1]`. Name the child's index `child`. `swap(a, i, j)` is given.

```hint
`while (2 * i + 1 < size)`: start with `int child = 2 * i + 1;`, and `child++` if there's a right child and it's bigger. If `a[i] >= a[child]`, `return`. Otherwise swap, and `i = child;`.
```


```test
given("int[] a = {3, 50, 40, 10, 20, 35}; downHeap(a, 0, 6);", "`downHeap(a, 0, 6)` on {3, 50, 40, 10, 20, 35}");
check("a", [50, 20, 40, 10, 3, 35]);
given("int[] a = {3, 50, 40, 10, 20, 35}; downHeap(a, 0, 3);", "`downHeap(a, 0, 3)` on {3, 50, 40, 10, 20, 35} (only indexes 0 to 2 are in the heap)");
check("a", [50, 3, 40, 10, 20, 35]);
given("int[] a = {1, 5, 9}; downHeap(a, 0, 3);", "`downHeap(a, 0, 3)` on {1, 5, 9} (swap with the *bigger* child)");
check("a", [9, 5, 1]);
```

### Step 2
Complete `heapify(a)` the **bottom-up** way: down-heap every node that has a child, starting from the last one and working back to the root. Leaves are already tiny heaps on their own, and each down-heap merges a node with the two heaps below it. The last node with a child is at index `a.length / 2 - 1`.

```hint
`for (int i = a.length / 2 - 1; i >= 0; i--) { downHeap(a, i, a.length); }`
```


```test
given("int[] a = {4, 10, 3, 5, 1, 8, 7, 2, 9, 6}; heapify(a);", "`heapify` on {4, 10, 3, 5, 1, 8, 7, 2, 9, 6}");
check("a", [10, 9, 8, 5, 6, 3, 7, 2, 4, 1]);
for (const v of [[], [7], [2, 1], [1, 2], range(100), shuffled(200)]) {
  given(`int[] a = ${ints(v)}; heapify(a);`);
  const w = call("a");
  expect([...w].sort((x, y) => x - y).join() === [...v].sort((x, y) => x - y).join() && isMaxHeap(w), `\`heapify\` should leave a max-heap, but it didn't for ${v.length < 5 ? show(v) : `an array of ${v.length} items`}. Go from the last parent back to the root: a node can only be fixed once both subtrees below it are heaps.`);
}
given(`int[] a = ${ints(range(1000))};`);
const n = compares("heapify(a)");
expect(n <= 2000, `Bottom-up heapify on 1,000 items should take at most about 2n = 2,000 comparisons. Yours took ${n}.`);
```

### Step 3
There's also a **top-down** way: treat `a[0]` as a heap of one, then up-heap `a[1]`, then `a[2]`, and so on, growing the heap one item at a time. Complete `upHeap(a, i)` for a max-heap, then `heapifyTopDown(a)`.

```hint
`upHeap`: `while (i > 0)`, with `int parent = (i - 1) / 2;`, stop if `a[parent] >= a[i]`, otherwise swap and `i = parent;`. `heapifyTopDown`: `for (int i = 1; i < a.length; i++) { upHeap(a, i); }`.
```


```test
for (const v of [[4, 10, 3, 5, 1, 8, 7, 2, 9, 6], range(100)]) {
  given(`int[] a = ${ints(v)}; heapifyTopDown(a);`);
  const w = call("a");
  expect([...w].sort((x, y) => x - y).join() === [...v].sort((x, y) => x - y).join() && isMaxHeap(w), `\`heapifyTopDown\` should leave a max-heap, but it didn't for ${v.length < 12 ? show(v) : "the numbers 0 to 99 in order"}.`);
}
expect(uses("upHeap", "heapifyTopDown"), "`heapifyTopDown` should call `upHeap` for each new item.");
```

On an array that's already in ascending order, every new item has to climb all the way to the root, so top-down costs O(n log n). Bottom-up never costs more than about 2n comparisons: most nodes are near the bottom, and they only have a short way to go down.

```chart
(() => { const x = range(1, 21).map((i) => 100 * i), cost = (m, n) => { given(`int[] a = ${ints(range(n))};`); return compares(`${m}(a)`); };
return {title: "Heapify on ascending arrays", xlabel: "n (array length)", ylabel: "comparisons", x,
 series: [{name: "top-down (up-heap each item)", y: when(3, () => x.map((n) => cost("heapifyTopDown", n)))},
          {name: "bottom-up (down-heap each parent)", y: when(2, () => x.map((n) => cost("heapify", n)))}],
 note: "Bottom-up stays below 2n. Top-down grows like n log n."}; })()
```

```starter
import java.util.*;

public class Main {

    // Max-heap: move a[i] down. The heap is a[0] to a[size - 1].
    static void downHeap(int[] a, int i, int size) {
        // Step 1: while i has a child, find the bigger one. Stop if a[i]
        //         is at least as big. Otherwise draw, swap, move i down.

    }

    static void heapify(int[] a) {
        // Step 2

    }

    static void upHeap(int[] a, int i) {
        // Step 3

    }

    static void heapifyTopDown(int[] a) {
        // Step 3

    }

    static void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }

    public static void main(String[] args) {
        int[] values = {4, 10, 3, 5, 1, 8, 7, 2, 9, 6};
        heapify(values);
        System.out.println(Arrays.toString(values));
    }
}
```

```solution
import java.util.*;

public class Main {

    // Max-heap: move a[i] down. The heap is a[0] to a[size - 1].
    static void downHeap(int[] a, int i, int size) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size && a[child + 1] > a[child]) {
                child++;
            }
            if (a[i] >= a[child]) {
                return;
            }
            Viz.draw("swap index " + i + " with its bigger child");
            swap(a, i, child);
            i = child;
        }
    }

    static void heapify(int[] a) {
        for (int i = a.length / 2 - 1; i >= 0; i--) {
            downHeap(a, i, a.length);
        }
    }

    static void upHeap(int[] a, int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (a[parent] >= a[i]) {
                return;
            }
            swap(a, i, parent);
            i = parent;
        }
    }

    static void heapifyTopDown(int[] a) {
        for (int i = 1; i < a.length; i++) {
            upHeap(a, i);
        }
    }

    static void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }

    public static void main(String[] args) {
        int[] values = {4, 10, 3, 5, 1, 8, 7, 2, 9, 6};
        heapify(values);
        System.out.println(Arrays.toString(values));
    }
}
```

## Exercise: Heap sort
id: c11-heap-sort
viz: heap

After heapify, the largest item is at index 0. Swap it with the **last** item of the heap. It's now exactly where it belongs in the sorted array, so leave it there: the heap gets one item shorter, and you down-heap the new root to fix the rest. Now the root holds the second-largest. Repeat until the heap is down to one item.

```pseudo
HEAP-SORT(a)
  heapify(a)
  last ← a.length - 1
  while last > 0
    swap a[0] and a[last]
    down-heap a[0], in a heap
      of size last
    last ← last - 1
```

The heap shrinks from the right while the sorted part grows from the right, in the same array. No extra array is needed: heap sort uses O(1) extra space. In the picture, the grayed-out boxes are the sorted part; the tree shows only what's still in the heap.

### Step 1
Complete `heapSort(a)` using the given `downHeap` and `heapify`. The variable `size` is the size of the heap, which the picture uses. Call `Viz.draw` after each swap, so you can watch.

```hint
`for (int size = a.length - 1; size > 0; size--)`: `swap(a, 0, size);`, then `Viz.draw("moved " + a[size]);`, then `downHeap(a, 0, size);`.
```


```test
checkSort("heapSort");
given(`int[] a = ${ints(shuffled(1000))};`);
const n = compares("heapSort(a)");
expect(n <= 20000, `Heap sort on 1,000 items should take under 20,000 comparisons (about 2n log₂ n). Yours took ${n}. Heapify once, at the start: after that, each round needs only one down-heap from the root.`);
```

### Step 2
You don't always need the whole array sorted. Complete `kLargest(a, k)`: return the k largest values, **largest first**, by heapifying once and running only k rounds of phase 2. After k rounds, the last k places of `a` hold the k largest items in ascending order.

```hint
Run the same loop, but count rounds: `for (int round = 0; round < k; round++)`, with `int size = a.length - 1 - round;`. The value you swap to `a[size]` is `top[round]`.
```


```test
forbid(".sort", "Math.max");
check("kLargest(new int[]{4, 10, 3, 5, 1, 8, 7, 2, 9, 6}, 3)", [10, 9, 8]);
check("kLargest(new int[]{5, 2, 9}, 3)", [9, 5, 2]);
check("kLargest(new int[]{5, 2, 9}, 1)", [9]);
given(`int[] a = ${ints(shuffled(1000))};`);
const n = compares("kLargest(a, 10)");
expect(n <= 2600, `\`kLargest\` with k = 10 on 1,000 items should take about 2,000 comparisons to heapify plus about 20 per round: under 2,600 in all. Yours took ${n}.`);
```

Heapify is O(n), and each round is O(log n), so `kLargest` is O(n + k log n). For small k, that's barely more than reading the array once.

```chart
(() => { const x = range(1, 21).map((i) => 100 * i), cost = (v) => { given(`int[] a = ${ints(v)};`); return compares("heapSort(a)"); };
return {title: "Heap sort comparisons", xlabel: "n (array length)", ylabel: "comparisons", x,
 series: [{name: "shuffled", y: when(1, () => x.map((n) => cost(shuffled(n))))},
          {name: "already sorted", y: when(1, () => x.map((n) => cost(range(n))))},
          {name: "reversed", y: when(1, () => x.map((n) => cost(range(n).reverse())))}],
 note: "No good or bad inputs: heap sort is O(n log n) every time."}; })()
```

```starter
import java.util.*;

public class Main {

    static void heapSort(int[] a) {
        heapify(a);
        // Step 1

    }

    static int[] kLargest(int[] a, int k) {
        int[] top = new int[k];
        heapify(a);
        // Step 2

        return top;
    }

    // Max-heap: move a[i] down. The heap is a[0] to a[size - 1].
    static void downHeap(int[] a, int i, int size) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size && a[child + 1] > a[child]) {
                child++;
            }
            if (a[i] >= a[child]) {
                return;
            }
            swap(a, i, child);
            i = child;
        }
    }

    static void heapify(int[] a) {
        for (int i = a.length / 2 - 1; i >= 0; i--) {
            downHeap(a, i, a.length);
        }
    }

    static void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }

    public static void main(String[] args) {
        int[] values = {4, 10, 3, 5, 1, 8, 7, 2, 9, 6};
        heapSort(values);
        System.out.println(Arrays.toString(values));
    }
}
```

```solution
import java.util.*;

public class Main {

    static void heapSort(int[] a) {
        heapify(a);
        for (int size = a.length - 1; size > 0; size--) {
            swap(a, 0, size);
            Viz.draw("moved " + a[size]);
            downHeap(a, 0, size);
        }
    }

    static int[] kLargest(int[] a, int k) {
        int[] top = new int[k];
        heapify(a);
        for (int round = 0; round < k; round++) {
            int size = a.length - 1 - round;
            swap(a, 0, size);
            top[round] = a[size];
            downHeap(a, 0, size);
        }
        return top;
    }

    // Max-heap: move a[i] down. The heap is a[0] to a[size - 1].
    static void downHeap(int[] a, int i, int size) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size && a[child + 1] > a[child]) {
                child++;
            }
            if (a[i] >= a[child]) {
                return;
            }
            swap(a, i, child);
            i = child;
        }
    }

    static void heapify(int[] a) {
        for (int i = a.length / 2 - 1; i >= 0; i--) {
            downHeap(a, i, a.length);
        }
    }

    static void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }

    public static void main(String[] args) {
        int[] values = {4, 10, 3, 5, 1, 8, 7, 2, 9, 6};
        heapSort(values);
        System.out.println(Arrays.toString(values));
    }
}
```

## Quiz: Heap sort
id: c11-quiz-heapsort

### Question
Heap sort's two phases are:
- [ ] Split the array, then merge the halves
- [x] Turn the array into a max-heap, then repeatedly move the root to the end and shrink the heap
- [ ] Turn the array into a min-heap, then read it from left to right
- [ ] Partition around a pivot, then recurse
> A min-heap isn't sorted (only the root is known), so reading it in order doesn't work. Phase 2 does the real sorting.

### Question
Why does heap sort use a **max**-heap to sort into ascending order?
- [ ] Max-heaps are faster than min-heaps
- [x] Each round puts the largest remaining item at the end of the heap, which is exactly where the sorted part grows
- [ ] A min-heap can't be stored in an array
- [ ] It doesn't matter which kind
> The spot freed at the end of the heap is where the next-largest item belongs.

### Question
Which heapify is guaranteed O(n)?
- [ ] Top-down: up-heap each item in turn
- [x] Bottom-up: down-heap each node that has a child, from the last one back to the root
- [ ] Both
- [ ] Neither: heapify is always O(n log n)
> Most nodes are near the bottom and only move a little. Top-down can make every item climb the whole height.

### Question
What is heap sort's extra space and stability?
- [ ] O(n) extra space, stable
- [x] O(1) extra space, not stable
- [ ] O(1) extra space, stable
- [ ] O(log n) extra space, stable
> It sorts inside the array. The long-distance swaps (root to end) scramble equal items.

### Question
You need a sort that is guaranteed O(n log n) even in the worst case, using O(1) extra space. Which one?
- [ ] Quick sort
- [ ] Merge sort
- [x] Heap sort
- [ ] Insertion sort
> Quick sort can hit O(n²). Merge sort needs O(n) extra space. Insertion sort is O(n²).

### Question
When is merge sort a better choice than heap sort?
- [ ] When memory is very tight
- [x] When you need a stable sort, or the work is split across machines
- [ ] Never: heap sort is always better
- [ ] When the array is small
> Merge sort is stable and naturally splits into independent pieces. Heap sort needs the whole array in one place.

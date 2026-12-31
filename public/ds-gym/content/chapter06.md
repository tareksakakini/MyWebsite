---
chapter: 6
title: Recursive Sorting
---

The last chapter's sorts are all O(n²). In this chapter you'll break that barrier with recursion: divide the array, sort the pieces, and combine them. You'll build merge sort, which is O(n log n) on every input, and quick sort, which is usually even faster but has a dangerous worst case that you'll learn to avoid.

# Lesson: Merging sorted arrays

Two sorted arrays become one, in a single pass.

## Exercise: Merge two sorted arrays
id: c6-merge
viz: array

Combining two *unsorted* arrays is easy: put one after the other. Combining two **sorted** arrays into one sorted array is a little more work, but still only O(n).

Keep a counter for each array, starting at the front. Compare the two items the counters point at, and move the smaller one into the result. Advance the counter that lost an item. When one array runs out, everything left in the other is at least as big as what's in the result, so copy the rest of it.

```pseudo
MERGE(L, R)
  all ← array for all the items
  i ← 0,  j ← 0,  k ← 0
  while i < L.length and j < R.length
    if L[i] ≤ R[j]
      all[k] ← L[i]
      i ← i + 1
    else
      all[k] ← R[j]
      j ← j + 1
    k ← k + 1
  copy the rest of L, from i
  copy the rest of R, from j
  return all
```

Every item is moved once, so merging n items in total is O(n) time. But the result is a new array: O(n) **auxiliary space**.

Call `Viz.draw("moved one item")` at the end of each pass of your first loop, and step through the pictures: `i` points into `left`, `j` into `right`, and `k` is the next free slot in `all`.

:::tip A Java shortcut
`all[k++] = left[i++];` copies the item *and* moves both counters: `k++` means "use k, then add 1 to it". Three lines become one.
:::

### Step 1
Complete `merge(left, right)`. Don't change `left` or `right`.

```hint
The main loop needs both conditions: `while (i < left.length && j < right.length)`. After it, two small loops: `while (i < left.length)` copies the rest of `left`, and the same for `right`. Only one of them has anything to do.
```


```test
forbid("Arrays.sort", "Math.min", "System.arraycopy");
const m = (a, b, why) => check(`merge(${ints(a)}, ${ints(b)})`, [...a, ...b].sort((x, y) => x - y), why);
m([1, 4, 9], [2, 3, 10]);
m([1, 2], [5, 6, 7], "`merge(new int[]{1, 2}, new int[]{5, 6, 7})` should be `{1, 2, 5, 6, 7}`. When `left` runs out, copy everything left in `right`.");
m([5, 6, 7], [1, 2], "`merge(new int[]{5, 6, 7}, new int[]{1, 2})` should be `{1, 2, 5, 6, 7}`. When `right` runs out, copy everything left in `left`.");
m([], [3, 8]);
m([4], []);
m([], []);
m([1, 1, 2], [1, 3]);
check("int[] a = {2, 5, 8}; merge(a, new int[]{1, 6, 9}); a", [2, 5, 8], "`merge` shouldn't change its inputs.");
const n = compares(() => fn("merge")(range(20).map((v) => 2 * v), range(20).map((v) => 2 * v + 1)));
expect(n <= 39, `Merging two arrays of 20 items made ${n} comparisons. Each comparison moves one item into the result, so it should take at most 39.`);
```

### Step 2
Merge must be **stable**: when the two front items tie, take the one from `left`, because it came first. `mergeHands` merges two sorted hands of cards the same way, comparing ranks, but it gets ties wrong. Fix it. One character is enough.

```hint
Look at the comparison. With `<`, a tie goes to the `else` branch, which takes the card from `right`.
```


```test
given("Card[] all = mergeHands(new Card[]{new Card(2, \"♠\"), new Card(5, \"♠\")}, new Card[]{new Card(2, \"♥\"), new Card(5, \"♥\")});");
const got = range(4).map((i) => call(`all[${i}].rank`) + call(`all[${i}].suit`)).join(" ");
expect(got === "2♠ 2♥ 5♠ 5♥", `Merging 2♠ 5♠ with 2♥ 5♥ should give 2♠ 2♥ 5♠ 5♥: on a tie, the card from \`left\` goes first. Got ${got}.`);
```

### Step 3
The two-counter idea solves other problems too. Complete `countCommon(a, b)`: how many items are in **both** sorted arrays? (Neither array has duplicates.) Compare the front items: if they're equal, count it and advance both counters. Otherwise advance the counter at the smaller item, since that item can't be in the other array.

```hint
`while (i < a.length && j < b.length)` with three cases: `a[i] == b[j]`, `a[i] < b[j]` and `else`.
```


```test
check("countCommon(new int[]{1, 3, 4, 7, 9}, new int[]{2, 3, 7, 8, 9})", 3);
check("countCommon(new int[]{1, 2}, new int[]{3, 4})", 0);
check("countCommon(new int[]{}, new int[]{1, 2})", 0);
check("countCommon(new int[]{5, 10, 15, 20}, new int[]{20})", 1);
check("countCommon(new int[]{1, 2, 3}, new int[]{1, 2, 3})", 3);
const n = compares(() => fn("countCommon")(range(100).map((v) => 3 * v), range(150).map((v) => 2 * v)));
expect(n <= 500, `\`countCommon\` on arrays of 100 and 150 items made ${n} comparisons. With two counters that only move forward, it should take at most a few per item, not one for every pair.`);
```

```starter
class Card {
    int rank;
    String suit;

    Card(int rank, String suit) {
        this.rank = rank;
        this.suit = suit;
    }
}

public class Main {

    // Merge two sorted arrays into a new sorted array
    static int[] merge(int[] left, int[] right) {
        int[] all = new int[left.length + right.length];
        int i = 0;    // the front of left
        int j = 0;    // the front of right
        int k = 0;    // the next free slot in all
        // Step 1: take the smaller front item until one array runs out,
        //         with a Viz.draw after each one. Then copy the rest.

        return all;
    }

    // Step 2: this one takes ties from the wrong side
    static Card[] mergeHands(Card[] left, Card[] right) {
        Card[] all = new Card[left.length + right.length];
        int i = 0;
        int j = 0;
        for (int k = 0; k < all.length; k++) {
            if (j == right.length) {
                all[k] = left[i++];
            } else if (i == left.length) {
                all[k] = right[j++];
            } else if (left[i].rank < right[j].rank) {
                all[k] = left[i++];
            } else {
                all[k] = right[j++];
            }
        }
        return all;
    }

    // How many items are in both sorted arrays
    static int countCommon(int[] a, int[] b) {
        // Step 3
        return 0;
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        print(merge(new int[]{2, 5, 8, 11}, new int[]{1, 6, 9}));
    }
}
```

```solution
class Card {
    int rank;
    String suit;

    Card(int rank, String suit) {
        this.rank = rank;
        this.suit = suit;
    }
}

public class Main {

    // Merge two sorted arrays into a new sorted array
    static int[] merge(int[] left, int[] right) {
        int[] all = new int[left.length + right.length];
        int i = 0;    // the front of left
        int j = 0;    // the front of right
        int k = 0;    // the next free slot in all
        while (i < left.length && j < right.length) {
            if (left[i] <= right[j]) {
                all[k++] = left[i++];
            } else {
                all[k++] = right[j++];
            }
            Viz.draw("moved one item");
        }
        while (i < left.length) {
            all[k++] = left[i++];
        }
        while (j < right.length) {
            all[k++] = right[j++];
        }
        return all;
    }

    // Step 2: this one takes ties from the wrong side
    static Card[] mergeHands(Card[] left, Card[] right) {
        Card[] all = new Card[left.length + right.length];
        int i = 0;
        int j = 0;
        for (int k = 0; k < all.length; k++) {
            if (j == right.length) {
                all[k] = left[i++];
            } else if (i == left.length) {
                all[k] = right[j++];
            } else if (left[i].rank <= right[j].rank) {
                all[k] = left[i++];
            } else {
                all[k] = right[j++];
            }
        }
        return all;
    }

    // How many items are in both sorted arrays
    static int countCommon(int[] a, int[] b) {
        int count = 0;
        int i = 0;
        int j = 0;
        while (i < a.length && j < b.length) {
            if (a[i] == b[j]) {
                count++;
                i++;
                j++;
            } else if (a[i] < b[j]) {
                i++;
            } else {
                j++;
            }
        }
        return count;
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        print(merge(new int[]{2, 5, 8, 11}, new int[]{1, 6, 9}));
    }
}
```

# Lesson: Merge sort

Divide and conquer.

## Exercise: Merge sort
id: c6-merge-sort
viz: calls
trace: mergeSort

**Merge sort**, invented by John von Neumann in 1945, is recursion at its neatest:

1. An array of 0 or 1 items is already sorted. That's the base case.
2. Otherwise, cut the array in half.
3. Sort each half, recursively.
4. Merge the two sorted halves.

```output
       38 27 43 3 9 82 10
split  38 27 43 3|9 82 10
split  38 27|43 3|9 82|10
split  38|27|43|3|9|82|10
merge  27 38|3 43|9 82|10
merge  3 27 38 43|9 10 82
merge  3 9 10 27 38 43 82
```

Your `merge` from the last exercise is in the starter.

:::tip Copying half an array
`Arrays.copyOfRange(a, 0, mid)` is a new array with the items from index 0 up to, but not including, `mid`. `Arrays.copyOfRange(a, mid, a.length)` has the rest. Copying takes O(n) time and space. That's fine here: merge sort needs O(n) extra space anyway.
:::

### Step 1
Start with the base case. If `a` has 0 or 1 items, return it as it is.

```hint
`if (a.length <= 1) { return a; }`
```


```test
forbid("Arrays.sort");
check("mergeSort(new int[]{})", []);
check("mergeSort(new int[]{7})", [7]);
```

### Step 2
Now the recursive case. Find the middle, `int mid = a.length / 2;`, sort each half with `mergeSort`, then return `merge` of the two sorted halves. Run it and step through the call stack: every call splits its array until the pieces have one item, and the merges happen as the calls return.

```hint
`int[] left = mergeSort(Arrays.copyOfRange(a, 0, mid));`, the same for `right`, then `return merge(left, right);`.
```


```test
forbid("Arrays.sort");
expect(isRecursive("mergeSort"), "`mergeSort` should call itself on each half.");
expect(uses("merge", "mergeSort"), "`mergeSort` should combine the sorted halves with `merge`.");
for (const c of [[38, 27, 43, 3, 9, 82, 10], [2, 1], [3, 3, 1, 2, 1], range(12).reverse(), [1, 2, 3, 4], shuffled(40)]) check(`mergeSort(${ints(c)})`, [...c].sort((x, y) => x - y));
```

### Step 3
Why is merge sort O(n log n)? Count the work. Merging halves that hold n items in total moves n items. So sorting n items takes the work for each half, plus n for the merge. An array of 0 or 1 items takes no work at all.

Complete `work(n)` recursively. The halves have `n / 2` and `n - n / 2` items.

```hint
Base case: `if (n <= 1) { return 0; }`. Otherwise `return work(n / 2) + work(n - n / 2) + n;`.
```


```test
expect(isRecursive("work"), "Write `work` recursively: the work for each half, plus n.");
check("work(1)", 0);
check("work(0)", 0);
check("work(2)", 2);
check("work(3)", 5, "`work(3)` should be `5`: the halves have 1 and 2 items, which take 0 and 2, plus 3 to merge them.");
check("work(8)", 24);
check("work(1024)", 10240, "`work(1024)` should be `10240`. That's 1024 items moved on each of log₂ 1024 = 10 levels.");
```

For n = 8 that's 24 = 8 × 3: every level of splitting moves all n items once, and there are log₂ n levels. The chart compares merge sort with the last chapter's insertion sort on the same shuffled arrays.

```chart
(() => { const x = range(1, 21).map((i) => 10 * i), run = (f) => x.map((n) => compares(() => f(shuffled(n)))); return {title: "Comparisons on shuffled arrays", xlabel: "n (array size)", ylabel: "comparisons", x,
 series: [{name: "insertion sort (Chapter 5)", y: run(fn("insertionSort"))},
          {name: "your mergeSort", y: when(2, () => run(fn("mergeSort")))},
          {name: "work(n): items moved", y: when(3, () => x.map(fn("work"))), dashed: true}],
 note: "Insertion sort grows like n². Merge sort grows like n log n: at 200 items it makes about a tenth of the comparisons."}; })()
```

```starter
import java.util.*;

public class Main {

    // From the last exercise
    static int[] merge(int[] left, int[] right) {
        int[] all = new int[left.length + right.length];
        int i = 0;
        int j = 0;
        int k = 0;
        while (i < left.length && j < right.length) {
            if (left[i] <= right[j]) {
                all[k++] = left[i++];
            } else {
                all[k++] = right[j++];
            }
        }
        while (i < left.length) {
            all[k++] = left[i++];
        }
        while (j < right.length) {
            all[k++] = right[j++];
        }
        return all;
    }

    // Return a sorted array with the items of a
    static int[] mergeSort(int[] a) {
        // Step 1: base case

        // Step 2: split, sort each half, merge

        return null;
    }

    // How many items merge sort moves while sorting n items
    static int work(int n) {
        // Step 3
        return 0;
    }

    // From Chapter 5, for the chart
    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int value = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > value) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = value;
        }
    }

    public static void main(String[] args) {
        int[] data = {38, 27, 43, 3, 9, 82, 10};
        System.out.println(Arrays.toString(mergeSort(data)));
        System.out.println(work(8));
    }
}
```

```solution
import java.util.*;

public class Main {

    // From the last exercise
    static int[] merge(int[] left, int[] right) {
        int[] all = new int[left.length + right.length];
        int i = 0;
        int j = 0;
        int k = 0;
        while (i < left.length && j < right.length) {
            if (left[i] <= right[j]) {
                all[k++] = left[i++];
            } else {
                all[k++] = right[j++];
            }
        }
        while (i < left.length) {
            all[k++] = left[i++];
        }
        while (j < right.length) {
            all[k++] = right[j++];
        }
        return all;
    }

    // Return a sorted array with the items of a
    static int[] mergeSort(int[] a) {
        if (a.length <= 1) {
            return a;
        }
        int mid = a.length / 2;
        int[] left = mergeSort(Arrays.copyOfRange(a, 0, mid));
        int[] right = mergeSort(Arrays.copyOfRange(a, mid, a.length));
        return merge(left, right);
    }

    // How many items merge sort moves while sorting n items
    static int work(int n) {
        if (n <= 1) {
            return 0;
        }
        return work(n / 2) + work(n - n / 2) + n;
    }

    // From Chapter 5, for the chart
    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int value = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > value) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = value;
        }
    }

    public static void main(String[] args) {
        int[] data = {38, 27, 43, 3, 9, 82, 10};
        System.out.println(Arrays.toString(mergeSort(data)));
        System.out.println(work(8));
    }
}
```

## Exercise: Merge sort with one helper array
id: c6-merge-sort-help
viz: array

The version you just wrote makes new arrays at every level. The usual version sorts the array **in place** instead, working on index ranges `low..high`. It uses one **helper** array, the same size as the original, that every merge borrows: copy the range into `help`, then merge from `help` back into `a`.

```pseudo
MERGE(a, help, low, mid, high)
  copy a[low..high] to help[low..high]
  i ← low
  j ← mid + 1
  for k ← low to high
    if i > mid
      a[k] ← help[j];  j ← j + 1
    else if j > high
      a[k] ← help[i];  i ← i + 1
    else if help[j] < help[i]
      a[k] ← help[j];  j ← j + 1
    else
      a[k] ← help[i];  i ← i + 1
```

The four cases: the left half has run out, the right half has run out, the right item is smaller, or the left one is (or they tie, and left goes first, which keeps it stable).

### Step 1
Complete `merge(a, help, low, mid, high)`. `a[low..mid]` and `a[mid+1..high]` are each sorted; afterwards, all of `a[low..high]` is. Don't touch anything outside `low..high`.

```hint
First copy: `for (int k = low; k <= high; k++) { help[k] = a[k]; }`. Then a second loop over `k` with the four cases as `if / else if / else if / else`, in that order.
```


```test
forbid("Arrays", "System.arraycopy");
check("int[] a = {9, 2, 5, 7, 1, 3, 8, 0}; merge(a, new int[8], 1, 3, 6); a", [9, 1, 2, 3, 5, 7, 8, 0]);
check("int[] a = {4, 1}; merge(a, new int[2], 0, 0, 1); a", [1, 4]);
check("int[] a = {1, 2, 3, 4}; merge(a, new int[4], 0, 1, 3); a", [1, 2, 3, 4]);
```

### Step 2
Complete `sort(a, help, low, high)`, the recursion. If the range has fewer than 2 items (`low >= high`), it's sorted. Otherwise sort `low..mid` and `mid+1..high`, then merge them, and call `Viz.draw("merged " + low + ".." + high)` to watch the sorted runs grow.

```hint
`int mid = (low + high) / 2;`, then `sort(a, help, low, mid);`, `sort(a, help, mid + 1, high);`, `merge(a, help, low, mid, high);`.
```


```test
expect(isRecursive("sort"), "`sort` should call itself on each half of the range.");
expect(uses("merge", "sort"), "`sort` should combine the sorted halves with `merge`.");
checkSort("mergeSort", [[38, 27, 43, 3, 9, 82, 10], [], [7], [2, 1], [3, 3, 1, 2, 1], range(12).reverse(), shuffled(50)]);
```

```starter
public class Main {

    // a[low..mid] and a[mid+1..high] are sorted. Merge them, using help.
    static void merge(int[] a, int[] help, int low, int mid, int high) {
        // Step 1

    }

    // Sort a[low..high]
    static void sort(int[] a, int[] help, int low, int high) {
        // Step 2

    }

    static void mergeSort(int[] a) {
        int[] help = new int[a.length];    // one helper array, shared by every merge
        sort(a, help, 0, a.length - 1);
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {38, 27, 43, 3, 9, 82, 10};
        mergeSort(data);
        print(data);
    }
}
```

```solution
public class Main {

    // a[low..mid] and a[mid+1..high] are sorted. Merge them, using help.
    static void merge(int[] a, int[] help, int low, int mid, int high) {
        for (int k = low; k <= high; k++) {
            help[k] = a[k];
        }
        int i = low;
        int j = mid + 1;
        for (int k = low; k <= high; k++) {
            if (i > mid) {
                a[k] = help[j++];
            } else if (j > high) {
                a[k] = help[i++];
            } else if (help[j] < help[i]) {
                a[k] = help[j++];
            } else {
                a[k] = help[i++];
            }
        }
    }

    // Sort a[low..high]
    static void sort(int[] a, int[] help, int low, int high) {
        if (low >= high) {
            return;
        }
        int mid = (low + high) / 2;
        sort(a, help, low, mid);
        sort(a, help, mid + 1, high);
        merge(a, help, low, mid, high);
        Viz.draw("merged " + low + ".." + high);
    }

    static void mergeSort(int[] a) {
        int[] help = new int[a.length];    // one helper array, shared by every merge
        sort(a, help, 0, a.length - 1);
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {38, 27, 43, 3, 9, 82, 10};
        mergeSort(data);
        print(data);
    }
}
```

## Quiz: Merge sort
id: c6-quiz-merge

### Question
You merge `{2, 5, 8}` and `{1, 6, 9}`. What are the first three items of the result?
- [ ] `{2, 5, 8}`
- [x] `{1, 2, 5}`
- [ ] `{1, 2, 6}`
- [ ] `{1, 6, 9}`
> 1 beats 2; then 2 beats 6; then 5 beats 6. The counters move independently.

### Question
How many levels of splitting does merge sort do on 8 items?
- [ ] 2
- [x] 3
- [ ] 4
- [ ] 8
> 8 → 4 → 2 → 1: three halvings. In general, log₂ n levels.

### Question
On each level, how many items do all the merges together move?
- [ ] 1
- [ ] log n
- [x] n
- [ ] n²
> Each level's merges cover every item exactly once. n per level, log n levels: O(n log n).

### Question
What is merge sort's running time on an array that's already sorted?
- [ ] O(n)
- [x] O(n log n)
- [ ] O(n²)
- [ ] O(log n)
> Merge sort splits and merges the same way whatever the input. Its best, average and worst cases are all O(n log n).

### Question
What is merge sort's main drawback?
- [ ] It isn't stable
- [ ] Its worst case is O(n²)
- [x] It needs O(n) auxiliary space for merging
- [ ] It only works on linked lists
> Merging needs a helper array as big as the one being sorted.

# Lesson: Quick sort

Partition around a pivot, then recurse.

## Exercise: Partitioning
id: c6-partition
viz: array

**Quick sort**, invented by Tony Hoare in 1959, is also divide and conquer, but it does the hard work *before* recursing. It picks one item, the **pivot**, and **partitions** the array around it: smaller items to its left, larger items to its right. Then the pivot is in its final place, and each side can be sorted on its own.

```output
before:  40 20 10 80 60 50  7 30 100
after:    7 20 10 30 40 50 60 80 100
          ----------    -----------
          ≤ 40      pivot     > 40
```

Neither side is sorted yet. That's the recursion's job.

This partition takes the first item as the pivot and uses two pointers. `big` moves right, looking for an item that's too big for the left side. `small` moves left, looking for one that's too small for the right side. When both have found one, swap them. When the pointers cross, every item is on the correct side: swap the pivot into the middle, at `small`.

```pseudo
PARTITION(a, low, high)
  pivot ← a[low]
  big ← low + 1
  small ← high
  while big ≤ small
    while a[big] ≤ pivot
      big ← big + 1
    while a[small] > pivot
      small ← small - 1
    if big < small
      swap a[big] and a[small]
  swap a[low] and a[small]
  return small
```

### Step 1
Complete `partition(a, low, high)` from the pseudocode. It partitions `a[low..high]` around `a[low]` and returns the pivot's final index. Call `Viz.draw("one pass")` at the end of each pass of the outer loop, and step through the pictures to watch the pointers close in.

```hint
The pseudocode translates line by line: `while (big <= small) { … }` with two small `while` loops and an `if` inside. After it, `swap(a, low, small);` and `return small;`.
```


```test
forbid("Arrays", "Collections", "Math.min");
const run = (list, lo, hi) => {
  given(`int[] a = ${ints(list)}; int p = partition(a, ${lo}, ${hi});`);
  const p = call("p"), a = call("a"), v = list[lo], ok = p >= lo && p <= hi && a[p] === v && a.slice(lo, p).every((x) => x <= v) && a.slice(p + 1, hi + 1).every((x) => x > v) && a.slice(0, lo).join() === list.slice(0, lo).join() && a.slice(hi + 1).join() === list.slice(hi + 1).join() && [...a].sort().join() === [...list].sort().join();
  expect(ok, `\`partition(a, ${lo}, ${hi})\` on {${list.join(", ")}} gave {${a.join(", ")}} and returned ${p}. In that range, the pivot ${v} should end up at the index you return, with every item ≤ ${v} before it and every item > ${v} after it, and nothing outside the range should change.`);
};
for (const c of [[40, 20, 10, 80, 60, 50, 7, 30, 100], [3, 1, 5, 2], [6, 9, 2, 7, 1, 8, 3], [5, 5, 1, 9, 5, 2], [1, 2], [7]]) run(c, 0, c.length - 1);
run([9, 6, 9, 2, 7, 1, 8, 3, 0], 1, 7);
```

### Step 2
There's a bug in that pseudocode. Try it on `{5, 3, 1, 2}`: every item is ≤ the pivot, so `big` runs right off the end of the array and Java throws an `ArrayIndexOutOfBoundsException`. (`small` can't run off: it stops at the pivot, which isn't bigger than itself.) Fix it: `big` should only move while it's still `≤ high`.

```hint
`while (big <= high && a[big] <= pivot)`. The order matters: Java checks the left side first and skips the right side if it's false.
```


```test
const run = (list, lo, hi) => {
  given(`int[] a = ${ints(list)}; int p = partition(a, ${lo}, ${hi});`);
  const p = call("p"), a = call("a"), v = list[lo], ok = a[p] === v && a.slice(lo, p).every((x) => x <= v) && a.slice(p + 1, hi + 1).every((x) => x > v) && a.slice(hi + 1).join() === list.slice(hi + 1).join() && [...a].sort().join() === [...list].sort().join();
  expect(ok, `\`partition(a, ${lo}, ${hi})\` on {${list.join(", ")}} gave {${a.join(", ")}} and returned ${p}. The pivot ${v} should end up at the index you return, and nothing after index ${hi} should change.`);
};
for (const c of [[5, 3, 1, 2], [4, 4, 4], [2, 1], [9, 1, 8, 2, 7]]) run(c, 0, c.length - 1);
run([8, 6, 2, 3, 9], 0, 3);
```

```starter
public class Main {

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // Partition a[low..high] around a[low]. Return the pivot's final index.
    static int partition(int[] a, int low, int high) {
        int pivot = a[low];
        int big = low + 1;
        int small = high;
        // Step 1: while the pointers haven't crossed, move them and swap,
        //         with a Viz.draw at the end of each pass.
        //         Then swap the pivot into place and return its index.

        return low;
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {40, 20, 10, 80, 60, 50, 7, 30, 100};
        int p = partition(data, 0, data.length - 1);
        print(data);
        System.out.println("pivot at " + p);
    }
}
```

```solution
public class Main {

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // Partition a[low..high] around a[low]. Return the pivot's final index.
    static int partition(int[] a, int low, int high) {
        int pivot = a[low];
        int big = low + 1;
        int small = high;
        while (big <= small) {
            while (big <= high && a[big] <= pivot) {
                big++;
            }
            while (a[small] > pivot) {
                small--;
            }
            if (big < small) {
                swap(a, big, small);
            }
            Viz.draw("one pass");
        }
        swap(a, low, small);
        return small;
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {40, 20, 10, 80, 60, 50, 7, 30, 100};
        int p = partition(data, 0, data.length - 1);
        print(data);
        System.out.println("pivot at " + p);
    }
}
```

## Exercise: Quick sort
id: c6-quick-sort
viz: array

With `partition` done, quick sort is short: partition the range, then quick sort each side. The pivot is already where it belongs, so it's left out of both. A range with fewer than 2 items is the base case.

```pseudo
SORT(a, low, high)
  if low < high
    p ← PARTITION(a, low, high)
    SORT(a, low, p - 1)
    SORT(a, p + 1, high)
```

There's no merging step and no extra array: everything happens inside the original array.

### Step 1
Complete `sort(a, low, high)`. After partitioning, call `Viz.draw("pivot " + a[p] + " placed")` so you can watch each range get split (the gray items are outside the range).

```hint
`if (low >= high) { return; }`, then `int p = partition(a, low, high);`, the drawing, and two recursive calls that leave out index `p`.
```


```test
forbid("Arrays", "Collections");
expect(isRecursive("sort"), "`sort` should call itself on each side of the pivot.");
checkSort("quickSort", [[40, 20, 10, 80, 60, 50, 7, 30, 100], [], [7], [2, 1], [3, 3, 1, 2, 1], range(12).reverse(), shuffled(60)]);
```

### Step 2
Quick sort's weakness: on an array that's **already sorted**, the first item is the smallest, so every partition puts nothing on the left and everything else on the right. That's n levels of recursion instead of log n, and O(n²) comparisons. Look at the "already sorted" line in the chart.

One fix: pick a different pivot, and swap it to the front before partitioning. Use the **middle** item of the range: swap `a[low]` and `a[(low + high) / 2]` before calling `partition`.

```hint
Add one line just before `partition`: `swap(a, low, (low + high) / 2);`.
```


```test
const n = compares(() => fn("quickSort")(range(400)));
expect(n <= 6000, `Sorting an already sorted array of 400 items made ${n} comparisons. That's the O(n²) worst case. Swap the middle item to the front before partitioning.`);
checkSort("quickSort", [range(50), shuffled(60), range(30).reverse(), [5, 5, 5, 1, 5]]);
```

### Step 3
Another fix: **shuffle** the array before sorting, so no particular input can be slow. Complete `shuffle(a)`. For each index `i`, swap `a[i]` with a random item from `i` to the end. `random.nextInt(k)` gives a random number from 0 to `k - 1`, so that item's index is `i + random.nextInt(a.length - i)`. Picking from `i` onward, rather than from the whole array, makes every order equally likely.

```hint
`for (int i = 0; i < a.length; i++)`: `int j = i + random.nextInt(a.length - i);`, then `swap(a, i, j);`.
```


```test
forbid("Collections");
expect(uses(".nextInt", "shuffle"), "Use `random.nextInt(a.length - i)` to pick each item.");
const shuffle = fn("shuffle"), v = shuffle(range(20));
expect([...v].sort((x, y) => x - y).join() === range(20).join(), `\`shuffle\` should rearrange the items, not change them. Shuffling 0..19 gave ${v.join(", ")}.`);
expect(v.join() !== range(20).join(), "`shuffle` left the array 0..19 in order. Swap each item with a random one from `i` to the end.");
const seen = {};
for (let i = 0; i < 12000; i++) { const k = shuffle([1, 2, 3]).join(" "); seen[k] = (seen[k] || 0) + 1; }
const counts = Object.values(seen), list = Object.entries(seen).map(([k, c]) => `${k} (${c})`).join(", ");
expect(counts.length === 6, `Shuffling {1, 2, 3} should be able to give all 6 orders. Yours only gave ${list}.`);
expect(Math.max(...counts) - Math.min(...counts) < 420, `Shuffling {1, 2, 3} 12,000 times should give each of the 6 orders about 2,000 times. Yours gave ${list}: some orders are much more likely than others. Pick each item from \`i\` to the end, not from the whole array.`);
```

```chart
(() => { const x = range(1, 21).map((i) => 10 * i), run = (make) => x.map((n) => compares(() => fn("quickSort")(make(n)))); return {title: "Your quickSort: comparisons made", xlabel: "n (array size)", ylabel: "comparisons", x,
 series: [{name: "about n²/2: the worst case", y: x.map((n) => n * n / 2), dashed: true},
          {name: "already sorted", y: when(1, () => run((n) => range(n)))},
          {name: "shuffled", y: when(1, () => run((n) => shuffled(n)))}],
 note: "With the first item as pivot, sorted input is the worst case. After Step 2, both lines stay low."}; })()
```

```starter
import java.util.*;

public class Main {

    static Random random = new Random();

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // From the last exercise
    static int partition(int[] a, int low, int high) {
        int pivot = a[low];
        int big = low + 1;
        int small = high;
        while (big <= small) {
            while (big <= high && a[big] <= pivot) {
                big++;
            }
            while (a[small] > pivot) {
                small--;
            }
            if (big < small) {
                swap(a, big, small);
            }
        }
        swap(a, low, small);
        return small;
    }

    // Quick sort a[low..high]
    static void sort(int[] a, int low, int high) {
        // Step 1: partition, draw, then sort each side
        // Step 2: first swap the middle item to the front

    }

    static void quickSort(int[] a) {
        sort(a, 0, a.length - 1);
    }

    static void shuffle(int[] a) {
        // Step 3

    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {40, 20, 10, 80, 60, 50, 7, 30, 100};
        quickSort(data);
        print(data);

        int[] deck = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
        shuffle(deck);
        System.out.print("shuffled: ");
        print(deck);
    }
}
```

```solution
import java.util.*;

public class Main {

    static Random random = new Random();

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // From the last exercise
    static int partition(int[] a, int low, int high) {
        int pivot = a[low];
        int big = low + 1;
        int small = high;
        while (big <= small) {
            while (big <= high && a[big] <= pivot) {
                big++;
            }
            while (a[small] > pivot) {
                small--;
            }
            if (big < small) {
                swap(a, big, small);
            }
        }
        swap(a, low, small);
        return small;
    }

    // Quick sort a[low..high]
    static void sort(int[] a, int low, int high) {
        if (low >= high) {
            return;
        }
        swap(a, low, (low + high) / 2);
        int p = partition(a, low, high);
        Viz.draw("pivot " + a[p] + " placed");
        sort(a, low, p - 1);
        sort(a, p + 1, high);
    }

    static void quickSort(int[] a) {
        sort(a, 0, a.length - 1);
    }

    static void shuffle(int[] a) {
        for (int i = 0; i < a.length; i++) {
            int j = i + random.nextInt(a.length - i);
            swap(a, i, j);
        }
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {40, 20, 10, 80, 60, 50, 7, 30, 100};
        quickSort(data);
        print(data);

        int[] deck = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
        shuffle(deck);
        System.out.print("shuffled: ");
        print(deck);
    }
}
```

## Quiz: Quick sort
id: c6-quiz-quick

### Question
After one partition, what is guaranteed?
- [ ] Both sides are sorted
- [x] The pivot is in its final sorted position
- [ ] The two sides have the same number of items
- [ ] The smallest item is at the front
> Everything smaller is to the left and everything larger to the right, so the pivot never moves again. The sides still need sorting.

### Question
With the first item as pivot, which input gives quick sort its O(n²) worst case?
- [ ] A shuffled array
- [x] An array that's already sorted
- [ ] An array with no duplicates
- [ ] An array of length 2ⁿ
> The pivot is always the smallest item, so each partition peels off just one item, and the recursion goes n levels deep.

### Question
Why does using the middle item as pivot fix that case?
- [ ] The middle item is always the median
- [x] On sorted input the middle item splits the range in half, like merge sort
- [ ] It avoids comparing equal items
- [ ] It makes quick sort stable
> It doesn't make the worst case impossible, just much less likely on real data. Shuffling first does the same, with no input that's reliably slow.

### Question
Is quick sort stable?
- [ ] Yes
- [x] No
> The partition's long-distance swaps can jump an item over another with the same value.

### Question
Quick sort needs no extra array. What extra memory *does* it use?
- [ ] None at all
- [x] The call stack: about log n frames on average, and n in the worst case
- [ ] A copy of the array for each level
- [ ] An array of the pivots
> Each recursive call has a frame on the system stack. With good pivots the recursion is about log n deep.

## Quiz: Chapter 6 wrap-up
id: c6-quiz-wrap

Pick the right sort for the job.

### Question
You must sort records by date, and records with the same date have to stay in their current order. You also need a guaranteed O(n log n). Which sort?
- [x] Merge sort
- [ ] Quick sort
- [ ] Selection sort
- [ ] Shell sort
> Merge sort is stable and O(n log n) on every input. Quick sort is neither stable nor guaranteed.

### Question
Memory is tight and inputs are random. Which O(n log n)-on-average sort uses the least extra memory?
- [ ] Merge sort
- [x] Quick sort
- [ ] Insertion sort
- [ ] They all need O(n)
> Quick sort partitions in place. Merge sort needs an O(n) auxiliary array.

### Question
An array of 10,000 items is already sorted except for three items near the end. Which sort finishes fastest?
- [ ] Merge sort
- [ ] Quick sort with the first item as pivot
- [x] Insertion sort
- [ ] Selection sort
> Nearly sorted input is insertion sort's best case: close to O(n). Merge sort still does O(n log n), and first-item quick sort hits its worst case.

### Question
What do merge sort and quick sort have in common?
- [ ] Both are stable
- [ ] Both are O(n²) in the worst case
- [x] Both divide the array and sort the parts recursively
- [ ] Both need an auxiliary array
> Merge sort does its work after the recursive calls (merging); quick sort does it before (partitioning).

### Question
Merge sort runs on 1,024 items. How many times is each item moved during the merges?
- [ ] Once
- [x] 10 times, once per level
- [ ] 1,024 times
- [ ] It depends on the input
> log₂ 1024 = 10 levels, and every level's merges move every item once: 10,240 moves in all.

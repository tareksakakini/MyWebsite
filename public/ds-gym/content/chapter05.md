---
chapter: 5
title: Binary Search and Basic Sorting
---

Searching a sorted array is incredibly fast: a billion items take at most 30 looks. That's the payoff for keeping data in order, and keeping it in order is the job of a sorting algorithm. In this chapter you'll write binary search, learn what makes one sort better than another, and build the four classic simple sorts: bubble, selection, insertion and Shell sort.

# Lesson: Binary search

Cut the problem in half, then do it again.

## Exercise: The secret number game
id: c5-guess

I'm thinking of a number from 1 to 100. You guess, and I tell you "higher" or "lower." What's your best strategy?

Guess the **middle**. Whatever the answer, half of the numbers that were left are ruled out. Start at 50. If I say "higher," the secret is in 51–100, so guess 75. Then 88, and so on. You never need more than 7 guesses.

Keep track of the numbers that are still possible with two variables, `low` and `high`:

- the guess is `(low + high) / 2` (dividing two ints drops the fraction)
- if the guess is too low, the secret is above it: `low = guess + 1`
- if the guess is too high, the secret is below it: `high = guess - 1`

:::warn Plus one, minus one
It's tempting to write `low = guess`. Don't: the guess is already ruled out. Worse, when `low` and `high` are next to each other, the middle is `low` again, and the game gets stuck guessing the same number forever.
:::

### Step 1
Complete `countGuesses(secret, low, high)`. Play the game, always guessing the middle, and return how many guesses it took (counting the right one).

```hint
Loop `while (true)`: work out `guess`, do `guesses++;`, and return `guesses` if it's right. Otherwise move `low` or `high`.
```


```test
check("countGuesses(50, 1, 100)", 1, "`countGuesses(50, 1, 100)` should be `1`: the first guess, the middle of 1..100, is 50.");
check("countGuesses(1, 1, 100)", 6);
check("countGuesses(100, 1, 100)", 7);
check("countGuesses(26, 1, 100)", 6, "`countGuesses(26, 1, 100)` should be `6`: the guesses are 50, 25, 37, 31, 28, 26.");
check("countGuesses(7, 7, 7)", 1);
```

### Step 2
Complete `worstCase(high)`: the most guesses `countGuesses` needs for any secret from 1 to `high`. Try every secret and keep the largest count. Don't use `Math.max`.

```hint
It's FIND-MAX from Chapter 1: loop over every `secret`, and update `most` when `countGuesses(secret, 1, high)` is bigger.
```


```test
forbid("Math.max");
check("worstCase(100)", 7);
check("worstCase(1)", 1);
check("worstCase(7)", 3);
check("worstCase(8)", 4, "`worstCase(8)` should be `4`. With 8 numbers, one more guess is needed than with 7.");
check("worstCase(1000)", 10);
```

```starter
public class Main {

    // Play the game on low..high, always guessing the middle.
    // Return how many guesses it takes to hit secret.
    static int countGuesses(int secret, int low, int high) {
        int guesses = 0;
        // Step 1: loop until the guess is right

        return guesses;
    }

    // The most guesses countGuesses needs for any secret in 1..high
    static int worstCase(int high) {
        // Step 2
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(countGuesses(50, 1, 100));
        System.out.println(countGuesses(1, 1, 100));
        System.out.println(countGuesses(100, 1, 100));
        System.out.println("worst case for 1..100: " + worstCase(100));
        System.out.println("worst case for 1..1000: " + worstCase(1000));
    }
}
```

```solution
public class Main {

    // Play the game on low..high, always guessing the middle.
    // Return how many guesses it takes to hit secret.
    static int countGuesses(int secret, int low, int high) {
        int guesses = 0;
        while (true) {
            int guess = (low + high) / 2;
            guesses++;
            if (guess == secret) {
                return guesses;
            } else if (guess < secret) {
                low = guess + 1;
            } else {
                high = guess - 1;
            }
        }
    }

    // The most guesses countGuesses needs for any secret in 1..high
    static int worstCase(int high) {
        int most = 0;
        for (int secret = 1; secret <= high; secret++) {
            int guesses = countGuesses(secret, 1, high);
            if (guesses > most) {
                most = guesses;
            }
        }
        return most;
    }

    public static void main(String[] args) {
        System.out.println(countGuesses(50, 1, 100));
        System.out.println(countGuesses(1, 1, 100));
        System.out.println(countGuesses(100, 1, 100));
        System.out.println("worst case for 1..100: " + worstCase(100));
        System.out.println("worst case for 1..1000: " + worstCase(1000));
    }
}
```

## Exercise: Binary search
id: c5-binary-search
viz: array

A **binary search** plays the same game on a sorted array. Now `low` and `high` are the first and last **indexes** that could still hold the target. Look at the middle item:

- equal to the target? Found it.
- smaller than the target? The target must be to its right: `low = mid + 1`.
- bigger? It must be to its left: `high = mid - 1`.

If `low` passes `high`, there's nothing left to look at: the target isn't there.

```pseudo
BINARY-SEARCH(A, target)
  low ← 0
  high ← n - 1
  while low ≤ high
    mid ← ⌊(low + high) / 2⌋
    if A[mid] = target
      return mid
    else if A[mid] < target
      low ← mid + 1
    else
      high ← mid - 1
  return -1
```

This only works because the array is **sorted**: "smaller than the target" tells you everything to the left is smaller too. On an unsorted array, binary search gives wrong answers.

Call `Viz.draw("look at mid")` inside your loop, right after setting `mid`. Run it and step through the pictures: the grayed-out items have been ruled out.

### Step 1
Complete `search(a, target)` so it returns the index of `target` when it's in the array.

```hint
`int mid = (low + high) / 2;`, then three cases: `a[mid] == target` returns `mid`, `a[mid] < target` moves `low`, and `else` moves `high`.
```


```test
forbid("Arrays.binarySearch");
const nums = [3, 8, 12, 19, 25, 30, 41, 56];
nums.forEach((v, k) => check(`search(${ints(nums)}, ${v})`, k));
check("search(new int[]{7}, 7)", 0);
const evens = range(200).map((v) => 2 * v), search = fn("search");
for (const v of [0, 2, 198, 200, 254, 398]) expect(search(evens, v) === v / 2, `In the array 0, 2, 4, …, 398, \`search\` should find ${v} at index ${v / 2}. It returned ${search(evens, v)}.`);
const n = compares(() => search(range(1000), 999));
expect(n <= 25, `To find 999 in an array of 1000 items, your search compared ${n} items. Binary search needs about 10 looks. Are you halving the range each time, or checking items one by one?`);
```

### Step 2
Now the misses. When the target isn't in the array, the loop should end on its own and the method should return `-1`. That includes an empty array, and targets smaller or bigger than everything.

```hint
If your loop is `while (low <= high)` and every pass uses `mid + 1` or `mid - 1`, this already works. After the loop: `return -1;`.
```


```test
for (const v of [20, 1, 60, 4, 55]) check(`search(new int[]{3, 8, 12, 19, 25, 30, 41, 56}, ${v})`, -1);
check("search(new int[]{}, 5)", -1);
check("search(new int[]{5}, 4)", -1);
check("search(new int[]{5}, 6)", -1);
const n = compares(() => fn("search")(range(1000).map((v) => 2 * v), 501));
expect(n <= 25, `To find out that 501 isn't in an array of 1000 even numbers, your search compared ${n} items. It should need about 10 looks.`);
```

:::tip Very big arrays
Java programmers often write `low + (high - low) / 2`. It's the same middle, but with over a billion items `low + high` could be too big for an `int`.
:::

```starter
public class Main {

    // The index of target in the sorted array a, or -1 if it isn't there
    static int search(int[] a, int target) {
        int low = 0;
        int high = a.length - 1;
        // Step 1: loop while low <= high. On each pass:
        //   set mid, call Viz.draw("look at mid"), then compare a[mid] with target

        return -1;
    }

    public static void main(String[] args) {
        int[] numbers = {3, 8, 12, 19, 25, 30, 41, 56};
        System.out.println(search(numbers, 30));    // 5
        System.out.println(search(numbers, 3));     // 0
        System.out.println(search(numbers, 20));    // -1 (Step 2)
    }
}
```

```solution
public class Main {

    // The index of target in the sorted array a, or -1 if it isn't there
    static int search(int[] a, int target) {
        int low = 0;
        int high = a.length - 1;
        while (low <= high) {
            int mid = (low + high) / 2;
            Viz.draw("look at mid");
            if (a[mid] == target) {
                return mid;
            } else if (a[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] numbers = {3, 8, 12, 19, 25, 30, 41, 56};
        System.out.println(search(numbers, 30));    // 5
        System.out.println(search(numbers, 3));     // 0
        System.out.println(search(numbers, 20));    // -1 (Step 2)
    }
}
```

## Exercise: How fast is O(log n)?
id: c5-probes

Each look at the middle (a **probe**) that misses leaves at most half of the items: if there are `n` items left, the bigger side has `n / 2`. So the worst case is: probe, halve, probe, halve, … until nothing is left.

How many times can you halve `n` before you reach 0? About log₂ n times. That makes binary search **O(log n)**, and log n grows so slowly it's almost flat.

### Step 1
Complete `maxProbes(n)`: the most probes binary search can need on an array of `n` items. Simulate it: while there are items left, count a probe and keep `n / 2` of them. Don't use `Math.log`.

```hint
`while (n > 0) { probes++; n = n / 2; }`
```


```test
forbid("Math.log", "Math.log10", "Integer.numberOfLeadingZeros");
check("maxProbes(0)", 0);
check("maxProbes(1)", 1);
check("maxProbes(2)", 2);
check("maxProbes(3)", 2, "`maxProbes(3)` should be `2`. Probe the middle of 3 items; if it misses, 1 item is left (3 / 2 = 1), and one more probe settles it.");
check("maxProbes(7)", 3);
check("maxProbes(8)", 4);
check("maxProbes(1000)", 10);
check("maxProbes(1000000000)", 30);
```

### Step 2
Turn it around. With `p` probes, how big an array can binary search handle? One probe handles 1 item. Each extra probe handles the middle item plus a full array on either side: `n` becomes `2 * n + 1`. Complete `largestArray(p)`.

```hint
Start with `int n = 0;` and do `n = 2 * n + 1;` `p` times.
```


```test
check("largestArray(0)", 0);
check("largestArray(1)", 1);
check("largestArray(2)", 3);
check("largestArray(10)", 1023);
check("largestArray(30)", 1073741823, "`largestArray(30)` should be `1073741823`: 30 probes are enough for over a billion items.");
```

```chart
{title: "Worst case: looks needed to search n items", xlabel: "n (array size)", ylabel: "looks",
 x: range(1, 65),
 series: [{name: "sequential search: n", y: range(1, 65), dashed: true},
          {name: "binary search: maxProbes(n)", y: when(1, () => range(1, 65).map(fn("maxProbes")))}],
 note: "At 64 items it's 64 looks against 7. Double the array and binary search needs just one more."}
```

```starter
public class Main {

    // The most probes binary search needs on an array of n items
    static int maxProbes(int n) {
        // Step 1
        return 0;
    }

    // The biggest array binary search can always finish in p probes
    static int largestArray(int p) {
        // Step 2
        return 0;
    }

    public static void main(String[] args) {
        for (int n = 1000; n <= 100000000; n = n * 10) {
            System.out.println(n + " items: sequential " + n
                    + ", binary " + maxProbes(n));
        }
        System.out.println("20 probes are enough for "
                + largestArray(20) + " items");
    }
}
```

```solution
public class Main {

    // The most probes binary search needs on an array of n items
    static int maxProbes(int n) {
        int probes = 0;
        while (n > 0) {
            probes++;
            n = n / 2;
        }
        return probes;
    }

    // The biggest array binary search can always finish in p probes
    static int largestArray(int p) {
        int n = 0;
        for (int i = 0; i < p; i++) {
            n = 2 * n + 1;
        }
        return n;
    }

    public static void main(String[] args) {
        for (int n = 1000; n <= 100000000; n = n * 10) {
            System.out.println(n + " items: sequential " + n
                    + ", binary " + maxProbes(n));
        }
        System.out.println("20 probes are enough for "
                + largestArray(20) + " items");
    }
}
```

## Exercise: Where does it go?
id: c5-insert-position
viz: array

Binary search does more than find things. When the target *isn't* there, the loop still tells you something: it stops with `low` one past `high`, and everything left of `low` is smaller than the target, everything from `low` on is bigger. So `low` is exactly where the target **would go** to keep the array sorted.

```output
target: 15
index:   0  1   2   3   4
values:  3  8  12  19  25
                  ↑
         the loop ends with low = 3:
         3 8 12 | 15 goes here | 19 25
```

### Step 1
Complete `position(a, count, x)`: the index where `x` belongs in the first `count` items of the sorted array `a`. Search as before; if you find `x`, return `mid`. If the loop ends, return `low`.

```hint
Start with `high = count - 1`, because only the first `count` items are in use. Copy your binary search, and change the last line to `return low;`.
```


```test
forbid("Arrays.binarySearch");
const nums = [3, 8, 12, 19, 25];
for (const [x, want] of [[15, 3], [1, 0], [30, 5], [9, 2], [24, 4]]) check(`position(${ints(nums)}, 5, ${x})`, want);
for (const [v, x] of [[[], 5], [[4], 4], [[4], 9], [[2, 2, 2, 7], 2], [[1, 3, 3, 5], 4]]) {
  const r = call(`position(${ints(v)}, ${v.length}, ${x})`);
  expect(r >= 0 && r <= v.length && v.slice(0, r).every((q) => q <= x) && v.slice(r).every((q) => q >= x), `\`position(${ints(v)}, ${v.length}, ${x})\` returned ${r}. Putting ${x} at that index wouldn't keep the array sorted.`);
}
check("position(new int[]{3, 8, 12, 0, 0, 0}, 3, 20)", 3, "`position(new int[]{3, 8, 12, 0, 0, 0}, 3, 20)` should be `3`: only the first 3 items count, so start with `high = count - 1`.");
const n = compares(() => fn("position")(range(1000).map((v) => 2 * v), 1000, 777));
expect(n <= 25, `Your \`position\` compared ${n} items in an array of 1000. Use binary search: about 10 looks.`);
```

### Step 2
Now use it. `insertSorted(a, count, x)` puts `x` into an array whose first `count` items are in use and sorted, so that the first `count + 1` items are sorted afterwards. Find the position, shift everything from there onward one place right, working from the end, then put `x` in the gap.

```hint
`int p = position(a, count, x);`, then `for (int i = count; i > p; i--) { a[i] = a[i - 1]; }`, then `a[p] = x;`.
```


```test
forbid("Arrays", "System.arraycopy");
check("int[] a = new int[6]; insertSorted(a, 0, 42); insertSorted(a, 1, 17); insertSorted(a, 2, 99); insertSorted(a, 3, 8); insertSorted(a, 4, 63); insertSorted(a, 5, 17); a", [8, 17, 17, 42, 63, 99]);
check("int[] a = {1, 2, 3, 0}; insertSorted(a, 3, 0); a", [0, 1, 2, 3]);
check("int[] a = {1, 2, 3, 0}; insertSorted(a, 3, 9); a", [1, 2, 3, 9]);
```

You just sorted data **as it arrived**, one item at a time. Each insert finds the spot in O(log n) but shifts up to n items, so it's O(n) per item and O(n²) for the whole array. That sort has a name, insertion sort, and you'll meet it properly in Lesson 4.

```starter
public class Main {

    // The index where x belongs in the first count items of a
    static int position(int[] a, int count, int x) {
        int low = 0;
        int high = count - 1;
        // Step 1: binary search. Return mid if found, low if not

        return 0;
    }

    // Put x among the first count items of a, keeping them sorted
    static void insertSorted(int[] a, int count, int x) {
        // Step 2: find the spot, shift right, place x

    }

    public static void main(String[] args) {
        int[] numbers = {3, 8, 12, 19, 25};
        System.out.println(position(numbers, 5, 15));    // 3

        int[] arriving = {42, 17, 99, 8, 63, 17};
        int[] scores = new int[6];
        for (int i = 0; i < arriving.length; i++) {
            insertSorted(scores, i, arriving[i]);
            Viz.draw("after inserting " + arriving[i]);
        }
    }
}
```

```solution
public class Main {

    // The index where x belongs in the first count items of a
    static int position(int[] a, int count, int x) {
        int low = 0;
        int high = count - 1;
        while (low <= high) {
            int mid = (low + high) / 2;
            if (a[mid] == x) {
                return mid;
            } else if (a[mid] < x) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low;
    }

    // Put x among the first count items of a, keeping them sorted
    static void insertSorted(int[] a, int count, int x) {
        int p = position(a, count, x);
        for (int i = count; i > p; i--) {
            a[i] = a[i - 1];
        }
        a[p] = x;
    }

    public static void main(String[] args) {
        int[] numbers = {3, 8, 12, 19, 25};
        System.out.println(position(numbers, 5, 15));    // 3

        int[] arriving = {42, 17, 99, 8, 63, 17};
        int[] scores = new int[6];
        for (int i = 0; i < arriving.length; i++) {
            insertSorted(scores, i, arriving[i]);
            Viz.draw("after inserting " + arriving[i]);
        }
    }
}
```

## Quiz: Binary search
id: c5-quiz-search

### Question
What must be true before you can binary search an array?
- [ ] It must have an even number of items
- [x] It must be sorted
- [ ] It must have no duplicates
- [ ] It must be a linked list
> "The middle is too small" only tells you about everything to its left if the array is sorted.

### Question
About how many probes does binary search need, at most, on 1,000,000 sorted items?
- [ ] 6
- [x] 20
- [ ] 1,000
- [ ] 500,000
> 2²⁰ is about a million, so it takes about 20 halvings to get down to one item.

### Question
The array doubles in size. How many more probes does binary search need in the worst case?
- [x] One
- [ ] Twice as many
- [ ] Four times as many
- [ ] None
> The first probe cuts the doubled array back to the old size. That's what O(log n) feels like.

### Question
Why `low = mid + 1` rather than `low = mid`?
- [ ] It's faster to add 1
- [ ] Java arrays start at index 1
- [x] `a[mid]` is already ruled out, and with `low = mid` the loop can get stuck when `lo` and `hi` are neighbors
- [ ] It makes the search work on unsorted arrays
> With `low = 4` and `high = 5`, the middle is 4. If `low = mid` keeps `low` at 4, nothing changes and the loop never ends.

### Question
What's the Big-O of binary search in the worst case?
- [ ] O(1)
- [x] O(log n)
- [ ] O(n)
- [ ] O(n²)
> Each probe halves what's left, so the number of probes grows like log₂ n.

# Lesson: What makes a sort good

Four ways to compare sorting algorithms.

## Exercise: Sorted, and stable
id: c5-sort-attributes

Sorting puts data in order: scores from highest to lowest, file names alphabetically, students by ID. There are many sorting algorithms, and we compare them on four attributes:

| Attribute | The question it answers |
|---|---|
| **Time** | How does the work grow with n? (best, average and worst case) |
| **Auxiliary space** | How much *extra* memory does it need, beyond the array itself? |
| **Stable** | Do items that tie keep their original order? |
| **Online** | Can it sort data while more is still arriving? |

**Stability** matters when you sort records by one field. Say an array of students is already in alphabetical order, and you sort it by score. A *stable* sort keeps students with the same score in alphabetical order. An unstable sort might scramble them.

```output
before:   Ana 90  Ben 85  Cho 90  Dev 85
stable:   Ben 85  Dev 85  Ana 90  Cho 90
unstable: Dev 85  Ben 85  Ana 90  Cho 90
```

In this exercise, a record is a `Student` object with a `name` and a `score`.

### Step 1
Complete `isSorted(a)`: `true` if every item is less than or equal to the one after it.

```hint
Loop `for (int i = 1; i < a.length; i++)`. If `a[i - 1] > a[i]`, return `false`. Return `true` only after the loop.
```


```test
forbid("Arrays.sort");
check("isSorted(new int[]{1, 2, 2, 5})", true);
check("isSorted(new int[]{1, 3, 2})", false);
check("isSorted(new int[]{2, 1})", false);
check("isSorted(new int[]{})", true, "`isSorted(new int[]{})` should be `true`: there's nothing out of order in an empty array.");
check("isSorted(new int[]{4})", true);
check("isSorted(new int[]{1, 2, 3, 4, 0})", false, "`isSorted(new int[]{1, 2, 3, 4, 0})` should be `false`. Check every neighboring pair, all the way to the end.");
```

### Step 2
Complete `isStable(before, after)`. `after` holds the same students as `before`, sorted by score. Return `true` if every two students with the same score are in the same order in `after` as they were in `before`. The helper `indexOf(students, name)` tells you where a student is in an array.

```hint
In `after`, students with the same score are next to each other. For each `i` from 1: if `after[i - 1].score == after[i].score`, then `after[i - 1]` must also come first in `before`. Compare `indexOf(before, after[i - 1].name)` with `indexOf(before, after[i].name)`.
```


```test
const arr = (s) => `new Student[]{${s.map(([n, v]) => `new Student("${n}", ${v})`).join(", ")}}`, words = (s) => s.map(([n, v]) => `${n} ${v}`).join(", ");
const t = (b, a, want, why) => { given(`Student[] before = ${arr(b)}; Student[] after = ${arr(a)};`, `setting \`before\` to ${words(b) || "nothing"} and \`after\` to ${words(a) || "nothing"}`); check("isStable(before, after)", want, why); };
const b = [["Ana", 90], ["Ben", 85], ["Cho", 90], ["Dev", 85]];
t(b, [["Ben", 85], ["Dev", 85], ["Ana", 90], ["Cho", 90]], true);
t(b, [["Dev", 85], ["Ben", 85], ["Ana", 90], ["Cho", 90]], false, "Dev and Ben both scored 85, and Ben came first before sorting. With Dev first, the sort wasn't stable, so `isStable` should return `false`.");
t(b, [["Ben", 85], ["Dev", 85], ["Cho", 90], ["Ana", 90]], false, "Ana and Cho both scored 90, and Ana came first before sorting. With Cho first, `isStable` should return `false`. Check every tie, not just the first.");
t([["Eve", 70], ["Fay", 60]], [["Fay", 60], ["Eve", 70]], true, "With no ties at all, any sorted order is stable.");
t([], [], true);
t([["A", 1], ["B", 1], ["C", 1]], [["A", 1], ["C", 1], ["B", 1]], false);
```

```starter
class Student {
    String name;
    int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }
}

public class Main {

    // true if a is in order, smallest first
    static boolean isSorted(int[] a) {
        // Step 1
        return false;
    }

    // Where the student with this name is
    static int indexOf(Student[] students, String name) {
        for (int i = 0; i < students.length; i++) {
            if (students[i].name.equals(name)) {
                return i;
            }
        }
        return -1;
    }

    // true if students with equal scores kept their order
    static boolean isStable(Student[] before, Student[] after) {
        // Step 2
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isSorted(new int[]{1, 2, 2, 5}));
        System.out.println(isSorted(new int[]{1, 3, 2}));

        Student ana = new Student("Ana", 90);
        Student ben = new Student("Ben", 85);
        Student cho = new Student("Cho", 90);
        Student dev = new Student("Dev", 85);
        Student[] before = {ana, ben, cho, dev};
        Student[] stable = {ben, dev, ana, cho};
        Student[] unstable = {dev, ben, ana, cho};
        System.out.println(isStable(before, stable));
        System.out.println(isStable(before, unstable));
    }
}
```

```solution
class Student {
    String name;
    int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }
}

public class Main {

    // true if a is in order, smallest first
    static boolean isSorted(int[] a) {
        for (int i = 1; i < a.length; i++) {
            if (a[i - 1] > a[i]) {
                return false;
            }
        }
        return true;
    }

    // Where the student with this name is
    static int indexOf(Student[] students, String name) {
        for (int i = 0; i < students.length; i++) {
            if (students[i].name.equals(name)) {
                return i;
            }
        }
        return -1;
    }

    // true if students with equal scores kept their order
    static boolean isStable(Student[] before, Student[] after) {
        for (int i = 1; i < after.length; i++) {
            if (after[i - 1].score == after[i].score) {
                int first = indexOf(before, after[i - 1].name);
                int second = indexOf(before, after[i].name);
                if (first > second) {
                    return false;
                }
            }
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isSorted(new int[]{1, 2, 2, 5}));
        System.out.println(isSorted(new int[]{1, 3, 2}));

        Student ana = new Student("Ana", 90);
        Student ben = new Student("Ben", 85);
        Student cho = new Student("Cho", 90);
        Student dev = new Student("Dev", 85);
        Student[] before = {ana, ben, cho, dev};
        Student[] stable = {ben, dev, ana, cho};
        Student[] unstable = {dev, ben, ana, cho};
        System.out.println(isStable(before, stable));
        System.out.println(isStable(before, unstable));
    }
}
```

## Quiz: Sorting attributes
id: c5-quiz-attributes

### Question
A sort copies the array into a brand-new array of the same size as it works. What is its auxiliary space?
- [ ] O(1)
- [ ] O(log n)
- [x] O(n)
- [ ] O(n²)
> Auxiliary space is the *extra* memory. A second array as big as the first is O(n). A sort that only needs a few variables is O(1).

### Question
What does it mean for a sort to be **stable**?
- [ ] It never crashes
- [ ] It takes the same time on every input
- [x] Items that compare equal keep their original order
- [ ] It works on any type of data
> Sort an array of students by score with a stable sort, and students with the same score stay in the order they were in.

### Question
What does it mean for a sort to be **online**?
- [ ] It runs in a web browser
- [x] It can sort data as it arrives, without waiting for the whole array
- [ ] It sorts in O(n) time
- [ ] It needs no extra memory
> A sensor sends readings one at a time. An online sort keeps what's arrived so far in order as each reading comes in.

### Question
Why would you sort an array at all, if you only search it once?
- [ ] Binary search is always faster than sorting plus searching
- [x] You probably wouldn't: sorting costs more than one sequential search. Sorting pays off when you search many times
- [ ] Sorted arrays use less memory
- [ ] Sequential search doesn't work on unsorted arrays
> One O(n) sequential search beats sorting first. But sort once and every later search is O(log n).

# Lesson: Bubble sort and selection sort

Two simple O(n²) sorts: one swaps constantly, the other only once per pass.

## Exercise: Bubble sort
id: c5-bubble
viz: array

**Bubble sort** walks through the array comparing neighbors, and swaps any pair that's out of order. In this version, the inner loop starts at the **end** of the array and works toward the front, so the smallest item "bubbles up" to the front. After one pass, the smallest item is at index 0. After the next, the second smallest is at index 1, and so on.

```pseudo
BUBBLE-SORT(A)
  for i ← 0 to n - 2
    for j ← n - 1 down to i + 1
      if A[j - 1] > A[j]
        swap A[j - 1] and A[j]
```

:::warn Which way is "out of order"?
Swap when `A[j - 1] > A[j]`: the bigger item is in front, so they're out of order. Comparing with `<` instead would move bigger items forward and sort the array from largest to smallest.
:::

:::tip Swapping
Every sort in this chapter that swaps needs the same three lines, so the starter code puts them in a method: `swap(a, i, j)` swaps the items at indexes `i` and `j`.
:::

### Step 1
Complete `bubblePass(a, i)`: one pass of the inner loop. Walk `j` from the last index down to `i + 1`, swapping `a[j - 1]` and `a[j]` whenever they're out of order. Afterwards, the smallest item from index `i` on is at index `i`.

```hint
`for (int j = a.length - 1; j > i; j--)`, and inside it `if (a[j - 1] > a[j]) { swap(a, j - 1, j); }`.
```


```test
forbid("Arrays", "Collections", "Math.min");
check("int[] a = {5, 1, 4, 2, 8}; bubblePass(a, 0); a", [1, 5, 2, 4, 8]);
check("int[] a = {1, 2, 9, 7, 8}; bubblePass(a, 2); a", [1, 2, 7, 9, 8]);
check("int[] a = {3, 2, 1}; bubblePass(a, 0); a", [1, 3, 2]);
```

### Step 2
Complete `bubbleSort(a)`. Run `bubblePass` for every `i` from 0 to `a.length - 2`, and call `Viz.draw("after pass " + i)` after each pass to see the sorted part grow from the front.

```hint
`for (int i = 0; i < a.length - 1; i++)`, with the call and the `Viz.draw` inside.
```


```test
expect(uses("bubblePass", "bubbleSort"), "`bubbleSort` should call `bubblePass` once for each pass.");
checkSort("bubbleSort");
```

### Step 3
On an array that's already sorted, bubble sort still makes every comparison: O(n²) even in the best case. But if a pass makes **no swaps**, the array is sorted and you can stop. Make `bubblePass` return `true` if it swapped anything and `false` if not (so its return type becomes `boolean`), and make `bubbleSort` stop after a pass with no swaps.

```hint
In `bubblePass`: `boolean swapped = false;`, set it to `true` whenever you swap, and return it. In `bubbleSort`: `if (!swapped) { break; }`.
```


```test
const sort = fn("bubbleSort");
let n = compares(() => sort(range(30)));
expect(n === 29, `On a sorted array of 30 items, bubble sort should stop after one pass of 29 comparisons. Yours made ${n}.`);
n = compares(() => sort([1, 0, ...range(2, 30)]));
expect(n <= 29 + 28, `On an array that's sorted except for the first two items, bubble sort should be done after two passes. Yours made ${n} comparisons.`);
checkSort("bubbleSort", [range(12).reverse(), [4, 1, 3, 1, 2], shuffled(25)]);
```

```starter
public class Main {

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // Walk j from the end down to i + 1, swapping neighbors that are out of order
    static void bubblePass(int[] a, int i) {
        // Step 1

    }

    static void bubbleSort(int[] a) {
        // Step 2: one bubblePass for each i, with a Viz.draw after each

    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {29, 10, 14, 37, 13, 5, 41, 22};
        bubbleSort(data);
        print(data);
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

    // Walk j from the end down to i + 1, swapping neighbors that are out of order
    static boolean bubblePass(int[] a, int i) {
        boolean swapped = false;
        for (int j = a.length - 1; j > i; j--) {
            if (a[j - 1] > a[j]) {
                swap(a, j - 1, j);
                swapped = true;
            }
        }
        return swapped;
    }

    static void bubbleSort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            boolean swapped = bubblePass(a, i);
            Viz.draw("after pass " + i);
            if (!swapped) {
                break;
            }
        }
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {29, 10, 14, 37, 13, 5, 41, 22};
        bubbleSort(data);
        print(data);
    }
}
```

## Exercise: Selection sort
id: c5-selection
viz: array

**Selection sort** is how most people sort a hand of cards. Scan the whole unsorted part to find the smallest item, *then* swap it into place: one swap per pass, instead of bubble sort's many.

```pseudo
SELECTION-SORT(A)
  for i ← 0 to n - 2
    best ← i
    for j ← i + 1 to n - 1
      if A[j] < A[best]
        best ← j
    swap A[i] and A[best]
```

It still compares every remaining pair, so it's O(n²) in every case, but it does at most n - 1 swaps.

### Step 1
Complete `indexOfSmallest(a, start)`: the index of the smallest item from `start` to the end. On a tie, return the first one.

```hint
Keep an index, not a value: `int best = start;`. Loop `j` from `start + 1`, and if `a[j] < a[best]`, set `best = j;`.
```


```test
forbid("Arrays", "Math.min");
check("indexOfSmallest(new int[]{4, 2, 7, 2, 9}, 0)", 1, "`indexOfSmallest(new int[]{4, 2, 7, 2, 9}, 0)` should be `1`: there are two 2s, and on a tie it should return the first.");
check("indexOfSmallest(new int[]{4, 2, 7, 2, 9}, 2)", 3);
check("indexOfSmallest(new int[]{5}, 0)", 0);
check("indexOfSmallest(new int[]{3, 1, 2}, 1)", 1);
check("indexOfSmallest(new int[]{9, 8, 7, 6}, 0)", 3);
check("indexOfSmallest(new int[]{9, 8, 7, 6}, 3)", 3);
```

### Step 2
Complete `selectionSort(a)`. For each `i`, find the smallest item from `i` on with `indexOfSmallest`, swap it into index `i`, and call `Viz.draw("pass " + i)` so you can watch.

```hint
`int best = indexOfSmallest(a, i);`, then `swap(a, i, best);`.
```


```test
forbid("Arrays");
expect(uses("indexOfSmallest", "selectionSort"), "`selectionSort` should call `indexOfSmallest` to find each pass's smallest item.");
checkSort("selectionSort");
```

### Step 3
Selection sort is **not stable**: its long-distance swap can jump an item over another with the same value. Prove it. The starter has `sortByScore`, the same algorithm comparing students by score. Change the array `example` to students where it puts two with the **same score** in a different order than they started in.

```hint
Start with two students who have the same score, and put a smaller score last: `Ann 3, Bo 3, Cy 1`. The first swap sends Ann past Bo.
```


```test
given("Student[] sorted = new Student[example.length]; for (int i = 0; i < example.length; i++) { sorted[i] = example[i]; } sortByScore(sorted);");
const read = (x) => range(call(`${x}.length`)).map((i) => [call(`${x}[${i}].name`), call(`${x}[${i}].score`)]);
const ex = read("example"), after = read("sorted"), words = (s) => s.map((r) => r.join(" ")).join(", ");
expect(new Set(ex.map((r) => r[1])).size < ex.length, "`example` needs at least two students with the same score. Stability is only about ties.");
const stable = [...ex].sort((p, q) => p[1] - q[1]);
expect(words(after) !== words(stable), `\`sortByScore\` sorted your example to ${words(after)}, and every tie kept its original order. Try putting the smallest score last, so the first swap jumps far.`);
```

```starter
class Student {
    String name;
    int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }
}

public class Main {

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // The index of the smallest item from start to the end (the first, on a tie)
    static int indexOfSmallest(int[] a, int start) {
        // Step 1
        return start;
    }

    static void selectionSort(int[] a) {
        // Step 2: for each i, swap the smallest from i on into index i,
        // then Viz.draw("pass " + i)

    }

    // Step 3: students where two with the same score end up swapped
    static Student[] example = {
        new Student("Ann", 3), new Student("Bo", 1), new Student("Cy", 2)
    };

    // Selection sort on students, comparing scores
    static void sortByScore(Student[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int best = i;
            for (int j = i + 1; j < a.length; j++) {
                if (a[j].score < a[best].score) {
                    best = j;
                }
            }
            Student t = a[i];
            a[i] = a[best];
            a[best] = t;
        }
    }

    public static void main(String[] args) {
        int[] data = {29, 10, 14, 37, 13, 5, 41, 22};
        selectionSort(data);
        for (int v : data) {
            System.out.print(v + " ");
        }
        System.out.println();
    }
}
```

```solution
class Student {
    String name;
    int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }
}

public class Main {

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    // The index of the smallest item from start to the end (the first, on a tie)
    static int indexOfSmallest(int[] a, int start) {
        int best = start;
        for (int j = start + 1; j < a.length; j++) {
            if (a[j] < a[best]) {
                best = j;
            }
        }
        return best;
    }

    static void selectionSort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int best = indexOfSmallest(a, i);
            swap(a, i, best);
            Viz.draw("pass " + i);
        }
    }

    // Step 3: students where two with the same score end up swapped
    static Student[] example = {
        new Student("Ann", 3), new Student("Bo", 3), new Student("Cy", 1)
    };

    // Selection sort on students, comparing scores
    static void sortByScore(Student[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int best = i;
            for (int j = i + 1; j < a.length; j++) {
                if (a[j].score < a[best].score) {
                    best = j;
                }
            }
            Student t = a[i];
            a[i] = a[best];
            a[best] = t;
        }
    }

    public static void main(String[] args) {
        int[] data = {29, 10, 14, 37, 13, 5, 41, 22};
        selectionSort(data);
        for (int v : data) {
            System.out.print(v + " ");
        }
        System.out.println();
    }
}
```

# Lesson: Insertion sort

Build a sorted array one item at a time, like sorting a hand of cards.

## Exercise: Insertion sort
id: c5-insertion
viz: array

Pick up cards one at a time. Each new card slides left past every card bigger than it, and drops into the gap. The cards in your hand are always sorted.

**Insertion sort** does the same with an array. The part before index `i` is already sorted. Save `a[i]` in `value`, shift every bigger item in the sorted part one place right, and put `value` in the gap that's left.

```pseudo
INSERTION-SORT(A)
  for i ← 1 to n - 1
    value ← A[i]
    j ← i - 1
    while j ≥ 0 and A[j] > value
      A[j + 1] ← A[j]
      j ← j - 1
    A[j + 1] ← value
```

Notice there's no swapping. Each item moves one step, once, which is why insertion sort beats bubble and selection sort in practice even though all three are O(n²).

### Step 1
Complete the `while` loop and the last line in `insertionSort`. Run it and step through the pictures, one per pass: `value` is the card that was just placed, and `j` marks the item that stopped the while loop (the first one that wasn't bigger). `value` landed just after it.

```hint
`while (j >= 0 && a[j] > value) { a[j + 1] = a[j]; j--; }`, then `a[j + 1] = value;`. Check `j >= 0` first, so you never read `a[-1]`.
```


```test
forbid("Arrays", "Collections", "Math.min");
checkSort("insertionSort");
const n = compares(() => fn("insertionSort")(range(40)));
expect(n === 39, `On an array that's already sorted, insertion sort should make one comparison per item (39 for 40 items): the while loop stops right away. Yours made ${n}.`);
```

### Step 2
Insertion sort is **stable**, but only if the while loop stops at an item that's *equal* to `value`. `sortHand` is the same algorithm for a hand of cards, comparing ranks, and it isn't stable: in the hand 7♠ 3♥ 7♦ 3♣ 5♠, the 7♠ starts before the 7♦ but ends up after it. Fix it. One character is enough.

```hint
Look at the comparison in the `while` condition. With `>=`, a card slides past cards that are equal to it.
```


```test
given("Card[] hand = {new Card(7, \"♠\"), new Card(3, \"♥\"), new Card(7, \"♦\"), new Card(3, \"♣\"), new Card(5, \"♠\")}; sortHand(hand);");
const got = range(5).map((i) => call(`hand[${i}].rank`) + call(`hand[${i}].suit`)).join(" ");
expect(got === "3♥ 3♣ 5♠ 7♠ 7♦", `Sorting the hand 7♠ 3♥ 7♦ 3♣ 5♠ by rank should give 3♥ 3♣ 5♠ 7♠ 7♦, with tied cards in their original order. Got ${got}.`);
```

### Step 3
Insertion sort is **online**: it can sort items as they arrive. Complete `addSorted(a, count, x)`, which adds `x` to an array whose first `count` items are in use and already sorted. Start at the last item, `j = count - 1`, and slide with the same `while` loop.

```hint
It's one pass of insertion sort: `int j = count - 1;`, shift bigger items right, then `a[j + 1] = x;`.
```


```test
forbid("Arrays", "System.arraycopy");
check("int[] a = new int[6]; addSorted(a, 0, 5); addSorted(a, 1, 2); addSorted(a, 2, 8); a", [2, 5, 8, 0, 0, 0]);
check("int[] a = {2, 5, 8, 0, 0, 0}; addSorted(a, 3, 2); addSorted(a, 4, 1); addSorted(a, 5, 9); a", [1, 2, 2, 5, 8, 9]);
```

The chart counts the comparisons your `insertionSort` makes on three kinds of input. Sorted input is its best case, O(n). Reversed input is its worst, O(n²).

```chart
(() => { const x = range(1, 41), run = (make) => x.map((n) => compares(() => fn("insertionSort")(make(n)))); return {title: "Insertion sort: comparisons made", xlabel: "n (array size)", ylabel: "comparisons", x,
 series: [{name: "reversed (worst case)", y: when(1, () => run((n) => range(n).reverse()))},
          {name: "shuffled", y: when(1, () => run((n) => shuffled(n)))},
          {name: "already sorted (best case)", y: when(1, () => run((n) => range(n)))}],
 note: "On sorted input the while loop stops at once: n - 1 comparisons. Reversed, every item shifts all the way: n(n - 1)/2."}; })()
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

    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int value = a[i];
            int j = i - 1;
            // Step 1: shift bigger items right, then put value in the gap

            Viz.draw("i = " + i);
        }
    }

    // Step 2: this one isn't stable
    static void sortHand(Card[] hand) {
        for (int i = 1; i < hand.length; i++) {
            Card card = hand[i];
            int j = i - 1;
            while (j >= 0 && hand[j].rank >= card.rank) {
                hand[j + 1] = hand[j];
                j--;
            }
            hand[j + 1] = card;
        }
    }

    // Add x to the first count items of a, which are sorted
    static void addSorted(int[] a, int count, int x) {
        // Step 3

    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {29, 10, 14, 37, 13, 5, 41, 22};
        insertionSort(data);
        print(data);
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

    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int value = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > value) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = value;
            Viz.draw("i = " + i);
        }
    }

    // Step 2: this one isn't stable
    static void sortHand(Card[] hand) {
        for (int i = 1; i < hand.length; i++) {
            Card card = hand[i];
            int j = i - 1;
            while (j >= 0 && hand[j].rank > card.rank) {
                hand[j + 1] = hand[j];
                j--;
            }
            hand[j + 1] = card;
        }
    }

    // Add x to the first count items of a, which are sorted
    static void addSorted(int[] a, int count, int x) {
        int j = count - 1;
        while (j >= 0 && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {29, 10, 14, 37, 13, 5, 41, 22};
        insertionSort(data);
        print(data);
    }
}
```

## Quiz: Trace it by hand
id: c5-quiz-trace

Exams ask you to trace sorts by hand. Each question starts from `{6, 2, 9, 1, 5}`.

### Question
What is the array after the **first pass** of bubble sort (inner loop from the end toward the front)?
- [x] `{1, 6, 2, 9, 5}`
- [ ] `{2, 6, 1, 5, 9}`
- [ ] `{1, 2, 9, 6, 5}`
- [ ] `{1, 2, 5, 6, 9}`
> 1 and 5 stay; 9 and 1 swap; 2 and 1 swap; 6 and 1 swap. 1 has bubbled to the front, and nothing else is sorted yet.

### Question
What is the array after the **first pass** of selection sort?
- [ ] `{1, 6, 2, 9, 5}`
- [x] `{1, 2, 9, 6, 5}`
- [ ] `{2, 6, 9, 1, 5}`
- [ ] `{1, 2, 5, 6, 9}`
> The smallest item, 1 at index 3, swaps with the 6 at index 0. One swap, and nothing else moves.

### Question
Insertion sort has just placed the item at index 3. What is the array now?
- [ ] `{2, 6, 9, 1, 5}`
- [x] `{1, 2, 6, 9, 5}`
- [ ] `{1, 2, 5, 6, 9}`
- [ ] `{1, 6, 2, 9, 5}`
> After i = 1, 2 and 3, the first four items are sorted: 1 slid left past 9, 6 and 2. The 5 hasn't been looked at yet.

### Question
How many swaps does selection sort make, in total, on an array of n items?
- [ ] Exactly n(n - 1)/2
- [x] At most n - 1
- [ ] Exactly n²
- [ ] It depends on n log n
> One swap per pass, and there are n - 1 passes. Some "swaps" may swap an item with itself.

### Question
Insertion sort runs on an array that's already sorted. How many comparisons does it make?
- [ ] 0
- [x] n - 1
- [ ] n(n - 1)/2
- [ ] n²
> Each item is compared once with the item before it, which isn't bigger, so the while loop stops at once. That's insertion sort's O(n) best case.

# Lesson: Shell sort

Insertion sort, but items can move a long way at once.

## Exercise: Shell sort
id: c5-shell
viz: array

Insertion sort moves items one place at a time. A small item near the end has to be shifted past every item in front of it. **Shell sort**, invented by Donald Shell in 1959, fixes that: it first insertion-sorts items that are a **gap** apart, so items can jump a long way at once. Then it shrinks the gap. The last pass uses gap 1, which is plain insertion sort, but by then the array is nearly sorted, and that's insertion sort's best case.

With gap 4, the array is really four arrays woven together, and each one gets sorted:

```output
index:     0   1   2   3   4   5   6   7
before:   73  42  11  58   5  21   7  90
gap 4:     5  21   7  58  73  42  11  90
  0 & 4:   5 . . . 73
  1 & 5:      21 . . . 42
  2 & 6:          7 . . . 11
  3 & 7:             58 . . . 90
```

Shell's original gaps start at n / 2 and halve each time. In pseudocode:

```pseudo
SHELL-SORT(A)
  gap ← ⌊n / 2⌋
  while gap > 0
    for i ← gap to n - 1
      value ← A[i]
      j ← i
      while j ≥ gap and A[j-gap] > value
        A[j] ← A[j-gap]
        j ← j - gap
      A[j] ← value
    gap ← ⌊gap / 2⌋
```

### Step 1
Complete `gapSort(a, gap)`: the `for` loop from the pseudocode, for one gap. It's insertion sort with every 1 replaced by `gap`.

```hint
`for (int i = gap; i < a.length; i++)`, with `int value = a[i];` and `int j = i;`. Then `while (j >= gap && a[j - gap] > value)`: `a[j] = a[j - gap];` and `j = j - gap;`. After it, `a[j] = value;`.
```


```test
forbid("Arrays", "Collections", "Math.min");
check("int[] a = {73, 42, 11, 58, 5, 21, 7, 90}; gapSort(a, 4); a", [5, 21, 7, 58, 73, 42, 11, 90]);
check("int[] a = {5, 21, 7, 58, 73, 42, 11, 90}; gapSort(a, 2); a", [5, 21, 7, 42, 11, 58, 73, 90]);
checkSort("gapSort", [[3, 1, 2], [29, 10, 14, 37, 13, 5, 41, 22], [], [4]], () => "gapSort(a, 1);");
```

### Step 2
Complete `shellSort(a)`. Start with `gap = a.length / 2`, and while `gap > 0`, run `gapSort`, call `Viz.draw("gap " + gap + " done")`, then halve the gap.

```hint
`for (int gap = a.length / 2; gap > 0; gap = gap / 2)` does the starting value, the condition and the halving in one line.
```


```test
expect(uses("gapSort", "shellSort"), "`shellSort` should call `gapSort` once for each gap.");
checkSort("shellSort", [[73, 42, 11, 58, 5, 21, 7, 90], [], [7], [3, 3, 1, 2, 1], range(15).reverse(), shuffled(30)]);
```

### Step 3
Which gaps work best is still being researched. Donald Knuth's sequence is 1, 4, 13, 40, 121, …, where each gap is 3 times the last plus 1. Complete `knuthSort(a)`: find the largest gap in that sequence that's less than `a.length` (or 1 for tiny arrays), then sort with that gap and every smaller one, down to 1.

```hint
`int gap = 1;`, then `while (3 * gap + 1 < a.length) { gap = 3 * gap + 1; }`. To go back down the sequence, `gap = gap / 3` works: 40 / 3 is 13, 13 / 3 is 4, 4 / 3 is 1, and 1 / 3 is 0, which ends the loop.
```


```test
expect(uses("gapSort", "knuthSort"), "`knuthSort` should call `gapSort` once for each gap.");
checkSort("knuthSort", [[73, 42, 11, 58, 5, 21, 7, 90], shuffled(50), [], [2, 1]]);
const n = compares(() => fn("knuthSort")(shuffled(200))), plain = compares(() => fn("gapSort")(shuffled(200), 1));
expect(n < plain / 3, `On a shuffled array of 200 items, \`knuthSort\` made ${n} comparisons, and plain insertion sort makes ${plain}. Are you starting with the biggest gap (121 here), then 40, 13, 4 and 1?`);
```

```chart
(() => { const x = range(1, 21).map((i) => 10 * i), run = (f) => x.map((n) => compares(() => f(shuffled(n)))); return {title: "Comparisons on shuffled arrays", xlabel: "n (array size)", ylabel: "comparisons", x,
 series: [{name: "insertion sort", y: when(1, () => run((a) => fn("gapSort")(a, 1)))},
          {name: "shellSort (gaps n/2, n/4, ..., 1)", y: when(2, () => run(fn("shellSort")))},
          {name: "knuthSort", y: when(3, () => run(fn("knuthSort")))}],
 note: "Same shuffled arrays for all three. Insertion sort grows like n²; Shell sort grows much more slowly."}; })()
```

```starter
public class Main {

    // Insertion sort on the items that are gap apart
    static void gapSort(int[] a, int gap) {
        // Step 1

    }

    static void shellSort(int[] a) {
        // Step 2: gaps n / 2, n / 4, ..., 1, with a Viz.draw after each

    }

    static void knuthSort(int[] a) {
        // Step 3: gaps ..., 40, 13, 4, 1

    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {73, 42, 11, 58, 5, 21, 7, 90};
        shellSort(data);
        print(data);
    }
}
```

```solution
public class Main {

    // Insertion sort on the items that are gap apart
    static void gapSort(int[] a, int gap) {
        for (int i = gap; i < a.length; i++) {
            int value = a[i];
            int j = i;
            while (j >= gap && a[j - gap] > value) {
                a[j] = a[j - gap];
                j = j - gap;
            }
            a[j] = value;
        }
    }

    static void shellSort(int[] a) {
        for (int gap = a.length / 2; gap > 0; gap = gap / 2) {
            gapSort(a, gap);
            Viz.draw("gap " + gap + " done");
        }
    }

    static void knuthSort(int[] a) {
        int gap = 1;
        while (3 * gap + 1 < a.length) {
            gap = 3 * gap + 1;
        }
        while (gap > 0) {
            gapSort(a, gap);
            gap = gap / 3;
        }
    }

    static void print(int[] a) {
        for (int v : a) {
            System.out.print(v + " ");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] data = {73, 42, 11, 58, 5, 21, 7, 90};
        shellSort(data);
        print(data);
    }
}
```

## Quiz: Chapter 5 wrap-up
id: c5-quiz-wrap

### Question
Which of these sorts is **online**: it can keep sorting as new items arrive?
- [ ] Bubble sort
- [ ] Selection sort
- [x] Insertion sort
- [ ] Shell sort
> A new item is just one more pass of insertion sort's outer loop: slide it left into place.

### Question
Which of these sorts is **not** stable?
- [ ] Bubble sort
- [x] Selection sort
- [ ] Insertion sort
- [ ] All of them are stable
> Selection sort's long-distance swap can jump an item past its equal twin. Bubble and insertion sort only move neighbors past each other, and never past an equal one. Shell sort isn't stable either, for the same reason as selection sort: gap moves jump over items.

### Question
Which sort is O(n) on an array that's already sorted?
- [ ] Selection sort
- [x] Insertion sort
- [ ] Bubble sort without the early stop
- [ ] None of them
> Insertion sort's while loop stops at once on sorted input. Selection sort always scans the whole unsorted part.

### Question
In Shell sort, what is the last gap always?
- [x] 1
- [ ] 0
- [ ] n / 2
- [ ] It depends on the sequence
> The last pass with gap 1 is plain insertion sort, which guarantees the array ends up sorted. The earlier gaps just make that pass fast.

### Question
Why is Shell sort faster than insertion sort?
- [ ] It uses binary search to find each item's place
- [ ] It needs an extra array
- [x] Big gaps move items most of the way home in a few long jumps, so the final insertion sort has little left to do
- [ ] It skips half of the items
> Insertion sort's best case is a nearly sorted array. Shell sort makes the array nearly sorted cheaply, then finishes with insertion sort.

### Question
What is the auxiliary space of bubble, selection, insertion and Shell sort?
- [x] O(1): they sort in place with a few extra variables
- [ ] O(n): they each need a second array
- [ ] O(log n)
- [ ] O(n²)
> All four rearrange the array itself. Merge sort, in the next chapter, is faster, but needs O(n) extra space.

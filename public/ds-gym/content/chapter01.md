---
chapter: 1
title: Algorithm Analysis
---

How do we decide whether an algorithm is any good? In this chapter you'll write small algorithms and then measure them: count their basic operations, compare best and worst cases, and see why Big-O matters.

# Lesson: What makes a good algorithm

An algorithm is a recipe for solving a problem. Before we use one, we ask four questions: is it correct, is it unambiguous, is it efficient, and does it finish?

## Exercise: Algorithms and instances
id: c1-find-max

An **algorithm** is a sequence of unambiguous instructions that solves a problem. You can write the same algorithm in English, in pseudocode, in Java or in any other language. The language is only how it's written down. The logic is the algorithm.

Each specific input you give an algorithm is an **instance** of the problem. "Find the largest number in an array" is the problem. Finding the largest number in `{4, 9, 2}` is one instance of it.

Here's an algorithm for that problem, written in pseudocode:

```pseudo
FIND-MAX(values)
    largest ← values[0]
    for each v in values
        if v > largest
            largest ← v
    return largest
```

In every chapter you'll read algorithms like this one and then write them in Java.

:::tip From pseudocode to Java
`←` becomes `=`, and `for each v in values` becomes `for (int v : values)`. Every variable needs a type, and `{ }` shows what's inside a loop or an `if`.
:::

Your program starts in `main`, at the bottom of the class. That's where you call your methods.

### Step 1
Finish `findMax(values)` so it returns the largest value in the array. Translate the loop from the pseudocode. Don't use `Math.max`, and don't sort.

```hint
Inside the method, write a loop `for (int v : values)` and inside it an `if (v > largest)` that sets `largest = v;`. The update goes inside the `if`, and the `if` goes inside the loop.
```

```test
forbid("Math.max", "Arrays", "Collections");
check("findMax(new int[]{4, 9, 2})", 9);
check("findMax(new int[]{7})", 7);
check("findMax(new int[]{1, 2, 3, 10})", 10, "`findMax(new int[]{1, 2, 3, 10})` should return `10`. Does your loop look at every item, including the last one?");
check("findMax(new int[]{-5, -1, -8})", -1);
```

### Step 2
Run your algorithm on two different instances. In `main`, print `findMax` of `{4, 9, 2}` and then of `{-5, -1, -8}`.

```hint
`System.out.println(findMax(new int[]{4, 9, 2}));` calls the method and prints what it returns. `new int[]{...}` makes an array right where you need it.
```

```test
expect(lines().slice(-2).join() === "9,-1", "Your output should end with two lines: `9` and then `-1`. Print `findMax(new int[]{4, 9, 2})` first, then `findMax(new int[]{-5, -1, -8})`.");
```

```starter
public class Main {

    static int findMax(int[] values) {
        int largest = values[0];
        // Loop over every value. Update largest when you find a bigger one.

        return largest;
    }

    public static void main(String[] args) {
        // Step 2: print findMax for two different instances.
    }
}
```

```solution
public class Main {

    static int findMax(int[] values) {
        int largest = values[0];
        for (int v : values) {
            if (v > largest) {
                largest = v;
            }
        }
        return largest;
    }

    public static void main(String[] args) {
        System.out.println(findMax(new int[]{4, 9, 2}));
        System.out.println(findMax(new int[]{-5, -1, -8}));
    }
}
```

## Exercise: Correctness: break it with one input
id: c1-counterexample

An algorithm is **correct** if it gives the required output for every valid input. Proving that an algorithm is correct can be hard. Proving that it's *incorrect* is easy: find one valid input where it gives the wrong answer. That input is a **counterexample**.

A classmate wrote this version of find-max. It looks reasonable, and it works on `{3, 7, 5}`:

```java
static int buggyMax(int[] values) {
    int largest = 0;
    for (int v : values) {
        if (v > largest) {
            largest = v;
        }
    }
    return largest;
}
```

### Step 1
Change the array `counterexample` so that `buggyMax` returns the wrong answer for it. It has to be valid: at least one number.

```hint
Where does `largest` start? Think of an array where no number is bigger than that starting value.
```

```test
const c = call("counterexample");
expect(c.length > 0, "`counterexample` should have at least one number, like `{3, 7, 5}`.");
const buggy = Math.max(0, ...c), right = Math.max(...c);
expect(buggy !== right, `On {${c.join(", ")}} the buggy version returns ${buggy}, which is the right answer. Find an array where it's wrong.`);
```

### Step 2
Now fix `buggyMax` so it's correct on every valid (non-empty) input, including your counterexample.

```hint
Start `largest` at a value that's actually in the array, such as `values[0]`.
```

```test
forbid("Math.max", "Arrays", "Collections");
check("buggyMax(new int[]{-4, -2, -9})", -2);
check("buggyMax(new int[]{3, 7, 5})", 7);
check("buggyMax(new int[]{0})", 0);
check("buggyMax(counterexample)", Math.max(...call("counterexample")));
```

```starter
public class Main {

    // Step 1: change this array so buggyMax gets it wrong.
    static int[] counterexample = {3, 7, 5};

    static int buggyMax(int[] values) {
        int largest = 0;
        for (int v : values) {
            if (v > largest) {
                largest = v;
            }
        }
        return largest;
    }

    public static void main(String[] args) {
        System.out.println("buggyMax says: " + buggyMax(counterexample));
    }
}
```

```solution
public class Main {

    static int[] counterexample = {-3, -7, -5};

    static int buggyMax(int[] values) {
        int largest = values[0];
        for (int v : values) {
            if (v > largest) {
                largest = v;
            }
        }
        return largest;
    }

    public static void main(String[] args) {
        System.out.println("buggyMax says: " + buggyMax(counterexample));
    }
}
```

## Exercise: Termination
id: c1-termination
allow: error

A correct answer is no use if it never arrives. An algorithm must **terminate**: it has to finish after a finite number of steps. A loop ends only if every pass makes progress toward its stopping condition.

`countdown(n)` below is supposed to print `n` down to 1, but it never stops. Run it as it is and see what happens. (The page stops runaway programs for you.)

### Step 1
Fix `countdown(n)` so it prints `n`, `n - 1`, …, `1`, one per line, and then stops.

```hint
Nothing inside the loop changes `n`, so `n > 0` stays true forever. Add `n = n - 1;` inside the loop, after the print.
```

```test
let out = lines("countdown(3)");
expect(out.join() === "3,2,1", `\`countdown(3)\` should print 3, 2 and 1 on separate lines. It printed: ${out.join(", ") || "nothing"}`);
out = lines("countdown(1)");
expect(out.join() === "1", `\`countdown(1)\` should print just 1. It printed: ${out.join(", ") || "nothing"}`);
```

### Step 2
Write `digits(n)`, which returns how many digits a positive whole number has. Use a `while` loop, and don't convert the number to text. For example, `digits(7)` is `1` and `digits(2026)` is `4`.

```hint
On each pass, chop off the last digit with `n = n / 10;` and add 1 to `count`. Stop when `n` reaches 0. Dividing two ints drops the remainder: `2026 / 10` is `202`.
```

```test
forbid(".length", "Math.log10", "Math.log", "String.valueOf", "Integer.toString");
expect(hasWhile("digits"), "Use a `while` loop inside `digits`.");
check("digits(7)", 1);
check("digits(10)", 2);
check("digits(2026)", 4);
check("digits(1000000)", 7);
```

:::key Keep this in mind
`digits` makes only one more pass each time `n` gets 10 times bigger. Loops that shrink their input by a constant factor are very fast. You'll see this again as *logarithmic* growth.
:::

```starter
public class Main {

    static void countdown(int n) {
        while (n > 0) {
            System.out.println(n);
        }
    }

    static int digits(int n) {
        int count = 0;
        // Step 2: your while loop goes here

        return count;
    }

    public static void main(String[] args) {
        countdown(3);
        System.out.println(digits(2026));
    }
}
```

```solution
public class Main {

    static void countdown(int n) {
        while (n > 0) {
            System.out.println(n);
            n = n - 1;
        }
    }

    static int digits(int n) {
        int count = 0;
        while (n > 0) {
            n = n / 10;
            count++;
        }
        return count;
    }

    public static void main(String[] args) {
        countdown(3);
        System.out.println(digits(2026));
    }
}
```

## Quiz: Check your understanding
id: c1-quiz-good

Four quick questions on what makes an algorithm good.

### Question
You run FIND-MAX on `{5, 2, 9}`. What is `{5, 2, 9}`?
- [ ] The algorithm
- [x] An instance of the problem
- [ ] A data structure
- [ ] The basic operation
> The algorithm is the method. Each specific input you run it on is an instance.

### Question
A classmate claims their sorting algorithm always works. What's the least you need to prove them wrong?
- [ ] A formal proof
- [ ] Tests on 100 random arrays
- [x] One valid input that it sorts incorrectly
- [ ] Its Big-O
> One counterexample on valid input is enough to show an algorithm is incorrect.

### Question
An algorithm gives the right answer whenever it finishes, but on some inputs it runs forever. Which property does it fail?
- [ ] Correctness of its output
- [ ] Unambiguity
- [x] Termination
- [ ] Space efficiency
> Every algorithm has to finish in a finite amount of time on every valid input.

### Question
When we judge how *effective* an algorithm is, what do we care about most?
- [ ] How short the code is
- [x] How its time and memory grow as the input gets bigger
- [ ] Which programming language it's written in
- [ ] Whether it uses recursion
> Time efficiency and space efficiency, and especially how they react as the data set grows.

# Lesson: Counting the basic operation

Instead of timing code with a stopwatch, count how many times its most important step runs. That count tells you how the running time grows.

## Exercise: The basic operation
id: c1-count-comparisons

How long will an algorithm take? A stopwatch gives a different answer on every computer, so instead we find the algorithm's **basic operation**: the step that's repeated the most (usually inside a loop) and contributes the most to the running time.

For FIND-MAX, the basic operation is the comparison `values[i] > largest`. If one comparison takes time c<sub>op</sub> and the algorithm makes C(n) comparisons on an array of n items, the total time is about:

```pseudo
T(n) ≈ c_op × C(n)
```

We can't change c<sub>op</sub> (that's the hardware), but we *can* count C(n). Counting is the heart of algorithm analysis.

### Step 1
Complete `countComparisons(values)`. Add 1 to `comparisons` every time the comparison `values[i] > largest` runs, then return `comparisons`.

```hint
Put `comparisons++;` inside the loop, just before the `if`. It has to run on every pass, not only when the `if` is true.
```

```test
check("countComparisons(new int[]{8})", 0);
check("countComparisons(new int[]{1, 2, 3, 4})", 3);
check("countComparisons(new int[]{4, 3, 2, 1})", 3, "`countComparisons(new int[]{4, 3, 2, 1})` should be `3`. Count every comparison, not just the ones where a bigger value turns up.");
check("countComparisons(numbers(50))", 49);
```

### Step 2
Print the count for arrays of 10, 100 and 1000 items. (`numbers(n)` makes an array of `n` numbers.) Then look at the chart: how does C(n) grow with n?

```hint
`System.out.println(countComparisons(numbers(10)));`, then the same with 100 and 1000.
```

```test
for (const want of ["9", "99", "999"]) expect(lines().includes(want), `Print \`countComparisons(numbers(10))\`, then the same for 100 and 1000. I didn't see ${want} on its own line in your output.`);
```

```chart
{title: "Comparisons made by FIND-MAX", xlabel: "n (array size)", ylabel: "comparisons",
 x: range(1, 41),
 series: [{name: "C(n) from your countComparisons", y: when(1, () => range(1, 41).map((n) => fn("countComparisons")(range(n))))}],
 note: "A straight line: double the array, double the work. C(n) = n - 1, no matter what the values are."}
```

```starter
public class Main {

    static int countComparisons(int[] values) {
        int comparisons = 0;
        int largest = values[0];
        for (int i = 1; i < values.length; i++) {
            // count the basic operation here
            if (values[i] > largest) {
                largest = values[i];
            }
        }
        return comparisons;
    }

    // An array with the numbers 0 to n - 1
    static int[] numbers(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = i;
        }
        return a;
    }

    public static void main(String[] args) {
        // Step 2: print the counts for n = 10, 100 and 1000
    }
}
```

```solution
public class Main {

    static int countComparisons(int[] values) {
        int comparisons = 0;
        int largest = values[0];
        for (int i = 1; i < values.length; i++) {
            comparisons++;
            if (values[i] > largest) {
                largest = values[i];
            }
        }
        return comparisons;
    }

    // An array with the numbers 0 to n - 1
    static int[] numbers(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = i;
        }
        return a;
    }

    public static void main(String[] args) {
        System.out.println(countComparisons(numbers(10)));
        System.out.println(countComparisons(numbers(100)));
        System.out.println(countComparisons(numbers(1000)));
    }
}
```

## Exercise: Best case and worst case
id: c1-best-worst

For FIND-MAX, the count depended only on n. Many algorithms aren't like that: two inputs of the same size can take very different amounts of work.

**Linear search** checks items one by one until it finds the target:

```pseudo
LINEAR-SEARCH(values, target)
    for i ← 0 to n - 1
        if values[i] = target
            return i
    return -1
```

- The **worst case**, C<sub>worst</sub>(n), is the most comparisons over all inputs of size n.
- The **best case**, C<sub>best</sub>(n), is the fewest comparisons over all inputs of size n.

Either one can be rare in practice, but together they bracket the cost.

### Step 1
Write `linearSearch(values, target)`, which returns the index where `target` is, or `-1` if it isn't there. Add 1 to the variable `comparisons` each time you compare an item with `target`. (It's declared at the top of the class, so it keeps its value after the method returns. `search` sets it back to 0 and prints it.)

```hint
Loop over the indexes. Do `comparisons++;` just before each `if (values[i] == target)`, and `return i;` as soon as you find it. After the loop, `return -1;`.
```

```test
const run = (a, t, at, n) => { given(`comparisons = 0; int at = linearSearch(${ints(a)}, ${t});`, `\`linearSearch(${ints(a)}, ${t})\``); check("at", at, `\`linearSearch(${ints(a)}, ${t})\` should return \`${at}\`, but it returned \`${call("at")}\`.`); check("comparisons", n, `\`linearSearch(${ints(a)}, ${t})\` should make ${n} comparison${n === 1 ? "" : "s"}, but you counted ${call("comparisons")}. Count each item you compare with the target.`); };
run([5, 3, 8], 5, 0, 1);
run([5, 3, 8], 8, 2, 3);
run([5, 3, 8], 4, -1, 3);
run([], 4, -1, 0);
```

### Step 2
The array is always `numbers(n)`, which holds 0, 1, …, n − 1. Write `bestTarget(n)` and `worstTarget(n)`. Each returns a target to look for: the one that takes the fewest comparisons, and one that takes the most.

```hint
For the best case, the target should be the very first item. For the worst case, take the last item, or a value that isn't in the array at all.
```

```test
for (const n of [1, 5, 40]) {
  const cost = (t) => { given(`comparisons = 0; linearSearch(numbers(${n}), ${t});`); return call("comparisons"); };
  const b = cost(call(`bestTarget(${n})`)), w = cost(call(`worstTarget(${n})`));
  expect(b === 1, `With \`bestTarget(${n})\`, linear search makes ${b} comparisons. The best case is 1.`);
  expect(w === n, `With \`worstTarget(${n})\`, linear search makes ${w} comparison${w === 1 ? "" : "s"}. The worst case is ${n}.`);
}
```

```chart
(() => {
  const cost = (n, which) => { given(`comparisons = 0; linearSearch(numbers(${n}), ${which}(${n}));`); return call("comparisons"); };
  return {title: "Linear search: best case vs worst case", xlabel: "n (array size)", ylabel: "comparisons",
    x: range(1, 31),
    series: [{name: "worst case", y: when(2, () => range(1, 31).map((n) => cost(n, "worstTarget")))},
             {name: "best case", y: when(2, () => range(1, 31).map((n) => cost(n, "bestTarget")))}],
    note: "Same algorithm, same n, very different amounts of work."};
})()
```

```starter
public class Main {

    static int comparisons;

    static int linearSearch(int[] values, int target) {
        // Step 1: look for target, counting each comparison

        return -1;
    }

    static int bestTarget(int n) {
        // Step 2: which target in numbers(n) is found the fastest?
        return n / 2;
    }

    static int worstTarget(int n) {
        // Step 2: which target takes the longest?
        return n / 2;
    }

    // An array with the numbers 0 to n - 1
    static int[] numbers(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = i;
        }
        return a;
    }

    static void search(int[] values, int target) {
        comparisons = 0;
        int index = linearSearch(values, target);
        System.out.println("index " + index + ", " + comparisons + " comparisons");
    }

    public static void main(String[] args) {
        search(new int[]{5, 3, 8}, 8);
    }
}
```

```solution
public class Main {

    static int comparisons;

    static int linearSearch(int[] values, int target) {
        for (int i = 0; i < values.length; i++) {
            comparisons++;
            if (values[i] == target) {
                return i;
            }
        }
        return -1;
    }

    static int bestTarget(int n) {
        return 0;
    }

    static int worstTarget(int n) {
        return -1;    // not in the array at all
    }

    // An array with the numbers 0 to n - 1
    static int[] numbers(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = i;
        }
        return a;
    }

    static void search(int[] values, int target) {
        comparisons = 0;
        int index = linearSearch(values, target);
        System.out.println("index " + index + ", " + comparisons + " comparisons");
    }

    public static void main(String[] args) {
        search(new int[]{5, 3, 8}, 8);
    }
}
```

## Exercise: The average case
id: c1-average

The **average case**, C<sub>avg</sub>(n), is the cost on *typical* data: the kind of input the algorithm normally sees. It's **not** just the average of the best and worst cases. It depends on what typical inputs look like.

Suppose every item is equally likely to be the one we look for. Then we can find the average by searching once for each item and averaging the counts. Linear search is already in the editor, as `cost(values, target)`: it returns only the number of comparisons.

:::tip Two kinds of division
Between two ints, `/` drops the remainder: `5 / 2` is `2`. If one side is a `double`, you get the exact answer: `(double) 5 / 2` is `2.5`.
:::

### Step 1
Write `averageHit(n)`. Search an array of `n` items once for each item in it, and return the average number of comparisons.

```hint
Loop `for (int target : values)` and add `cost(values, target)` to `total`. The starter already divides by `n` at the end.
```

```test
check("averageHit(1)", 1);
check("averageHit(4)", 2.5);
check("averageHit(9)", 5);
check("averageHit(100)", 50.5);
```

### Step 2
Now suppose typical searches look different: half of them are for a value that **isn't** in the array. Write `averageMixed(n)`, which averages over `2n` searches: one for each of the `n` items, plus `n` searches for a missing value.

```hint
The `n` hits cost the same as in Step 1. Each miss costs `n` comparisons, because it checks everything. A target like `-1` is never in `numbers(n)`. Add both totals and return `(double) total / (2 * n)`.
```

```test
check("averageMixed(1)", 1);
check("averageMixed(4)", 3.25);
check("averageMixed(10)", 7.75);
```

```chart
{title: "The average depends on what typical data looks like", xlabel: "n (array size)", ylabel: "average comparisons",
 x: range(1, 31),
 series: [{name: "worst case (n)", y: range(1, 31), dashed: true},
          {name: "averageMixed(n)", y: when(2, () => range(1, 31).map(fn("averageMixed")))},
          {name: "averageHit(n)", y: when(1, () => range(1, 31).map(fn("averageHit")))}]}
```

```starter
public class Main {

    // Linear search: how many comparisons does it take to look for target?
    static int cost(int[] values, int target) {
        int comparisons = 0;
        for (int v : values) {
            comparisons++;
            if (v == target) {
                break;
            }
        }
        return comparisons;
    }

    // An array with the numbers 0 to n - 1
    static int[] numbers(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = i;
        }
        return a;
    }

    static double averageHit(int n) {
        int[] values = numbers(n);
        int total = 0;
        // Step 1: search once for every item, adding up the comparisons

        return (double) total / n;
    }

    static double averageMixed(int n) {
        // Step 2
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(averageHit(4));
        System.out.println(averageMixed(4));
    }
}
```

```solution
public class Main {

    // Linear search: how many comparisons does it take to look for target?
    static int cost(int[] values, int target) {
        int comparisons = 0;
        for (int v : values) {
            comparisons++;
            if (v == target) {
                break;
            }
        }
        return comparisons;
    }

    // An array with the numbers 0 to n - 1
    static int[] numbers(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = i;
        }
        return a;
    }

    static double averageHit(int n) {
        int[] values = numbers(n);
        int total = 0;
        for (int target : values) {
            total += cost(values, target);
        }
        return (double) total / n;
    }

    static double averageMixed(int n) {
        int[] values = numbers(n);
        int total = 0;
        for (int target : values) {
            total += cost(values, target);
        }
        for (int i = 0; i < n; i++) {
            total += cost(values, -1);
        }
        return (double) total / (2 * n);
    }

    public static void main(String[] args) {
        System.out.println(averageHit(4));
        System.out.println(averageMixed(4));
    }
}
```

# Lesson: Order of growth and Big-O

What matters is how the cost grows as n gets large. Big-O is the shorthand for that growth.

## Exercise: Growth functions
id: c1-growth

The most useful question about an algorithm is how its cost **grows** as n gets large. How long does it take with twice the input? Ten times the input?

These are the common growth functions, from slowest-growing to fastest:

| Name | Function | Example |
|---|---|---|
| Constant | 1 | reading `values[i]` |
| Logarithmic | log n | binary search |
| Linear | n | linear search |
| Log-linear | n log n | merge sort |
| Quadratic | n² | bubble sort |
| Exponential | 2ⁿ | Towers of Hanoi |

You've met some already: FIND-MAX is linear, and `digits(n)` was logarithmic. Here you'll write loops that take exactly log n, n, n log n and n² steps, and chart them side by side.

### Step 1
Write `logSteps(n)`: count how many times you can halve `n` (with `n / 2`) before it reaches 1. For example, `logSteps(16)` is `4`, because 16 → 8 → 4 → 2 → 1.

```hint
`while (n > 1)`: halve `n` and add 1 to `count`. It's the same pattern as `digits`, dividing by 2 instead of 10.
```

```test
forbid("Math.log", "Math.log10", "Integer.numberOfLeadingZeros");
expect(hasLoop("logSteps"), "Use a loop in `logSteps` that halves `n` each time.");
check("logSteps(1)", 0);
check("logSteps(2)", 1);
check("logSteps(16)", 4);
check("logSteps(1024)", 10);
```

### Step 2
Write `linearSteps(n)`, with one loop that runs `n` times and counts its passes, and `quadraticSteps(n)`, with a loop inside a loop (each running `n` times) that counts every pass of the inner loop.

```hint
For `quadraticSteps`: `for (int i = 0; i < n; i++)`, and inside it the same loop with `j`, with `count++;` in the inner loop.
```

```test
for (const name of ["linearSteps", "quadraticSteps"]) expect(hasLoop(name), `Use loops in \`${name}\`. The point is to count passes, not to compute a formula.`);
check("linearSteps(0)", 0);
check("linearSteps(16)", 16);
check("quadraticSteps(4)", 16);
check("quadraticSteps(16)", 256);
```

### Step 3
Write `nLogNSteps(n)`: a loop that runs `n` times and, on every pass, does all the halving steps of `logSteps(n)`. Count those inner steps. `nLogNSteps(16)` is `64`.

```hint
On every pass of a loop that runs `n` times, add `logSteps(n)` to `count`.
```

```test
check("nLogNSteps(1)", 0);
check("nLogNSteps(2)", 2);
check("nLogNSteps(8)", 24);
check("nLogNSteps(16)", 64);
```

```chart
(() => { const x = [1, 2, 4, 8, 16, 32, 64]; return {title: "How the step counts grow", shapes: true, xlabel: "n", ylabel: "steps", x,
 series: [{name: "n²", y: when(2, () => x.map(fn("quadraticSteps"))), shape: "Steeper and steeper. Double n, and it takes 4 times the steps."},
          {name: "n log n", y: when(3, () => x.map(fn("nLogNSteps"))), shape: "Almost straight, but bends up a little. Double n, and it takes a bit more than double."},
          {name: "n", y: when(2, () => x.map(fn("linearSteps"))), shape: "A straight line. Double n, and it takes double the steps."},
          {name: "log n", y: when(1, () => x.map(fn("logSteps"))), shape: "Rises at first, then flattens out. Double n, and it takes just 1 more step."}],
 note: "At n = 64, n² takes 4,096 steps and log n takes 6. Hide n² to see the other three better."}; })()
```

```starter
public class Main {

    static int logSteps(int n) {
        int count = 0;
        // Step 1: halve n until it reaches 1, counting the halvings

        return count;
    }

    static int linearSteps(int n) {
        int count = 0;
        // Step 2
        return count;
    }

    static int quadraticSteps(int n) {
        int count = 0;
        // Step 2
        return count;
    }

    static int nLogNSteps(int n) {
        int count = 0;
        // Step 3
        return count;
    }

    public static void main(String[] args) {
        System.out.println("n: log n, n, n log n, n^2");
        for (int n = 1; n <= 16; n = n * 2) {
            System.out.println(n + ": " + logSteps(n) + ", " + linearSteps(n)
                    + ", " + nLogNSteps(n) + ", " + quadraticSteps(n));
        }
    }
}
```

```solution
public class Main {

    static int logSteps(int n) {
        int count = 0;
        while (n > 1) {
            n = n / 2;
            count++;
        }
        return count;
    }

    static int linearSteps(int n) {
        int count = 0;
        for (int i = 0; i < n; i++) {
            count++;
        }
        return count;
    }

    static int quadraticSteps(int n) {
        int count = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                count++;
            }
        }
        return count;
    }

    static int nLogNSteps(int n) {
        int count = 0;
        for (int i = 0; i < n; i++) {
            count += logSteps(n);
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println("n: log n, n, n log n, n^2");
        for (int n = 1; n <= 16; n = n * 2) {
            System.out.println(n + ": " + logSteps(n) + ", " + linearSteps(n)
                    + ", " + nLogNSteps(n) + ", " + quadraticSteps(n));
        }
    }
}
```

## Exercise: Drop the constants
id: c1-drop-constants

To classify an algorithm we do **asymptotic analysis**:

1. Count the basic operations in the worst case, as a function of n.
2. Drop the constant factors and the lower-order terms. For large n they stop mattering.

If an algorithm does `12n - 1` operations, it's **O(n)**. A few more:

| Exact count | Big-O |
|---|---|
| 3000n + 7 | O(n) |
| 2n⁵ + 3n³ + 5 | O(n⁵) |
| 7n³ − 2n + 3 | O(n³) |

Let's count two common loop patterns exactly, and then see why the details don't matter.

### Step 1
Write `twoLoops(n)`, which returns how many times the loop bodies below run in total (count both loops):

```java
for (int x = 0; x < n; x++) {
    total += values[x];
}
for (int x = 0; x < n; x++) {
    total -= values[x];
}
```

```hint
Copy the two loops into `twoLoops`, replacing each body with `count++;`.
```

```test
expect(hasLoop("twoLoops"), "Use the loops in `twoLoops` and count their passes.");
check("twoLoops(0)", 0);
check("twoLoops(5)", 10);
check("twoLoops(100)", 200);
```

### Step 2
Write `triangle(n)`, which counts how many times the inner line runs here. For `n = 4` that's 0 + 1 + 2 + 3 = 6.

```java
for (int x = 0; x < n; x++) {
    for (int y = 0; y < x; y++) {
        total += x - y;
    }
}
```

```hint
The inner loop stops at `y < x`, not `y < n`, so it runs 0 times, then 1, then 2, and so on.
```

```test
expect(hasLoop("triangle"), "Use the nested loops in `triangle` and count the inner passes.");
check("triangle(1)", 0);
check("triangle(4)", 6);
check("triangle(10)", 45);
check("triangle(100)", 4950);
```

### Step 3
Exact counts are messy, but their growth isn't. In `main`, print `triangle(n) / (double) (n * n)` for `n = 10`, `100` and `1000`. What number does it settle toward?

If the ratio settles to a constant c, then triangle(n) ≈ c · n². The constant is dropped, so the nested loop is **O(n²)**, and `twoLoops` (2n) is **O(n)**.

```hint
`for (int n = 10; n <= 1000; n = n * 10)`, and inside it print `triangle(n) / (double) (n * n)`. Without `(double)` you'd divide two ints and always get 0.
```

```test
const vals = lines().map((l) => parseFloat(l.split(" ").pop()));
expect(vals.some((v) => Math.abs(v - 0.4995) < 1e-9), "Print `triangle(n) / (double) (n * n)` for n = 10, 100 and 1000. For n = 1000 I expected to see `0.4995`.");
```

```chart
{title: "Exact counts vs. their growth", xlabel: "n", ylabel: "steps",
 x: range(1, 41),
 series: [{name: "n² (for reference)", y: range(1, 41).map((n) => n * n), dashed: true},
          {name: "triangle(n)", y: when(2, () => range(1, 41).map(fn("triangle")))},
          {name: "twoLoops(n)", y: when(1, () => range(1, 41).map(fn("twoLoops")))}],
 note: "triangle(n) is always about half of n², so it grows like n². twoLoops is a straight line."}
```

```starter
public class Main {

    static int twoLoops(int n) {
        int count = 0;
        // Step 1: count the passes of both loops

        return count;
    }

    static int triangle(int n) {
        int count = 0;
        // Step 2: count the passes of the inner loop

        return count;
    }

    public static void main(String[] args) {
        // Step 3: print triangle(n) / (double) (n * n) for n = 10, 100 and 1000
    }
}
```

```solution
public class Main {

    static int twoLoops(int n) {
        int count = 0;
        for (int x = 0; x < n; x++) {
            count++;
        }
        for (int x = 0; x < n; x++) {
            count++;
        }
        return count;
    }

    static int triangle(int n) {
        int count = 0;
        for (int x = 0; x < n; x++) {
            for (int y = 0; y < x; y++) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        for (int n = 10; n <= 1000; n = n * 10) {
            System.out.println(n + " " + triangle(n) / (double) (n * n));
        }
    }
}
```

## Quiz: Big-O at a glance
id: c1-quiz-bigo

Classify each of these. Remember: drop the constants and keep only the fastest-growing term.

### Question
An algorithm does exactly `3000n + 7` operations. What is its Big-O?
- [ ] O(1)
- [x] O(n)
- [ ] O(3000n)
- [ ] O(n²)
> The constant factor 3000 and the `+ 7` are dropped. What's left grows like n.

### Question
What is the Big-O of `2n⁵ + 3n³ + 5`?
- [ ] O(n³)
- [x] O(n⁵)
- [ ] O(n⁸)
- [ ] O(2n⁵)
> Keep the fastest-growing term (n⁵) and drop its constant.

### Question
What is the Big-O of this code, where `values` has n items?

```java
for (int i = 0; i < 100; i++) {
    total += values[i];
}
```
- [x] O(1)
- [ ] O(n)
- [ ] O(100n)
- [ ] O(log n)
> It always runs 100 times, however big the array is. A fixed number of steps is constant time.

### Question
Two loops run one after the other, each over all n items. What is the Big-O?
- [ ] O(n²)
- [ ] O(2n)
- [x] O(n)
- [ ] O(n log n)
> 2n operations, and the constant 2 is dropped. Loops *one after another* add; loops *inside each other* multiply.

### Question
What does it mean to say f(n) is O(n)?
- [ ] f(n) grows at least as fast as n
- [x] f(n) grows no faster than n
- [ ] f(n) is exactly n
- [ ] f(n) is the average-case cost
> Big-O is an upper bound on growth. (Big-Omega is the lower bound, and Big-Theta means "grows at the same rate".)

### Question
Each basic operation takes one microsecond. With n = 1,000,000, about how long does an O(n²) algorithm take?
- [ ] About 1 second
- [ ] About 20 seconds
- [ ] About 2.8 hours
- [x] About 11.6 days
> (10⁶)² = 10¹² microseconds = 10⁶ seconds, which is about 11.6 days. An O(n log n) algorithm would take about 20 seconds.

# Lesson: Towers of Hanoi

A classic puzzle with a short recursive solution, and your first exponential algorithm.

## Exercise: Solve the puzzle
id: c1-hanoi
viz: hanoi

The **Towers of Hanoi** puzzle was invented by the mathematician Édouard Lucas in 1883. There are three pegs and a stack of discs of different sizes, all starting on one peg. The goal is to move the whole stack to another peg, following two rules:

- Only one disc can move at a time.
- A disc can never be placed on top of a smaller disc.

The trick is to think recursively. To move `n` discs from `source` to `dest`:

1. Move the top n − 1 discs out of the way, onto `temp`.
2. Move the biggest disc straight to `dest`.
3. Move the n − 1 discs from `temp` onto `dest`, on top of the biggest one.

Discs are numbered from 1 (the smallest) up to n (the largest):

```pseudo
HANOI(disc, source, temp, dest)
  if disc = 1
    print "1: source to dest"
  else
    HANOI(disc - 1, source, dest, temp)
    print "disc: source to dest"
    HANOI(disc - 1, temp, source, dest)
```

The pegs are characters, so the parameters have the type `char`. Joining them to text with `+` works as usual: `disc + ": " + source + " to " + dest` gives something like `2: A to C`.

### Step 1
Base case: when `disc` is 1, print the move in the form `1: A to C`, using `source` and `dest`.

```hint
In the first block, write `System.out.println("1: " + source + " to " + dest);`.
```

```test
const one = (call, want) => { const out = lines(call).join(" / "); expect(out === want, `\`${call}\` should print \`${want}\`. ${out ? `It printed: ${out}` : "It printed nothing."}${call.includes("'B', 'A'") ? " Use the parameters source and dest, not fixed letters." : ""}`); };
one("hanoi(1, 'A', 'B', 'C')", "1: A to C");
one("hanoi(1, 'B', 'A', 'C')", "1: B to C");
```

### Step 2
Recursive case: fill in the `else` with the three lines from the pseudocode.

```hint
Order matters. First `hanoi(disc - 1, source, dest, temp);`, then print this disc's move, then `hanoi(disc - 1, temp, source, dest);`.
```

```test
expect(isRecursive("hanoi"), "`hanoi` should call itself in the `else` branch.");
let out = lines("hanoi(2, 'A', 'B', 'C')").join(", ");
expect(out === "1: A to B, 2: A to C, 1: B to C", `\`hanoi(2, 'A', 'B', 'C')\` should print \`1: A to B\`, \`2: A to C\`, \`1: B to C\`. It printed: ${out}`);
out = lines("hanoi(3, 'A', 'B', 'C')").join(", ");
expect(out === "1: A to C, 2: A to B, 1: C to B, 3: A to C, 1: B to A, 2: B to C, 1: A to C", "`hanoi(3, 'A', 'B', 'C')` doesn't print the right 7 moves yet. Check the order of the arguments in your two recursive calls.");
```

### Step 3
In `main`, call `hanoi(3, 'A', 'B', 'C')` and watch the animation. Then try 4 or 5 discs.

```hint
`hanoi(3, 'A', 'B', 'C');` inside `main`. A `char` is written with single quotes.
```

```test
expect(lines().length >= 7, "Call `hanoi(3, 'A', 'B', 'C')` in `main`.");
```

```starter
public class Main {

    static void hanoi(int disc, char source, char temp, char dest) {
        if (disc == 1) {
            // Step 1: print the move for disc 1

        } else {
            // Step 2: move the smaller discs away, move this disc,
            // move them back on top

        }
    }

    public static void main(String[] args) {
        // Step 3: solve the puzzle for 3 discs
    }
}
```

```solution
public class Main {

    static void hanoi(int disc, char source, char temp, char dest) {
        if (disc == 1) {
            System.out.println("1: " + source + " to " + dest);
        } else {
            hanoi(disc - 1, source, dest, temp);
            System.out.println(disc + ": " + source + " to " + dest);
            hanoi(disc - 1, temp, source, dest);
        }
    }

    public static void main(String[] args) {
        hanoi(3, 'A', 'B', 'C');
    }
}
```

## Exercise: How many moves?
id: c1-hanoi-moves

How much work is HANOI? Count its moves. One disc takes 1 move. For n discs, HANOI moves n − 1 discs, then 1 disc, then n − 1 discs again:

```pseudo
MOVES(n)
  if n = 1
    return 1
  return MOVES(n - 1) + 1 + MOVES(n - 1)
```

### Step 1
Write `moves(n)` recursively, following the pseudocode. It returns the number of moves HANOI makes for `n` discs, without printing anything.

```hint
Base case: `if (n == 1) return 1;`. Otherwise `return moves(n - 1) + 1 + moves(n - 1);`.
```

```test
expect(isRecursive("moves"), "Write `moves` recursively, with the same shape as `hanoi`.");
check("moves(1)", 1);
check("moves(2)", 3);
check("moves(3)", 7);
check("moves(10)", 1023);
```

### Step 2
Print `moves(n)` and 2ⁿ − 1 side by side for `n` from 1 to 10. Do they always match? (Java has no operator for powers. `Math.pow(2, n)` gives 2ⁿ as a `double`.)

```hint
`for (int n = 1; n <= 10; n++)`, and inside it `System.out.println(n + " " + moves(n) + " " + (Math.pow(2, n) - 1));`.
```

```test
const words = lines().join(" ").split(/[\s,]+/);
expect(words.filter((w) => parseFloat(w) === 1023).length >= 2, "Print `moves(n)` and `Math.pow(2, n) - 1` for n = 1 to 10 (a `for` loop helps). For n = 10, both should be 1023.");
```

### Step 3
The legend says priests are moving a stack of **64** discs, one disc per second, and the world ends when they finish. Make `years()` return how long that takes: the number of moves for 64 discs, divided by the number of seconds in a year, `60 * 60 * 24 * 365.25`.

Careful: don't call `moves(64)`. Your `moves` calls itself twice each time, so it would take about 2⁶⁴ steps itself. Use the formula you just checked instead.

```hint
`return (Math.pow(2, 64) - 1) / (60 * 60 * 24 * 365.25);`. To print it with commas, use `System.out.printf("%,.0f years%n", years());`.
```

```test
expect(!uses("moves", "years"), "Don't call `moves` in `years`: it would take far too long. Use the formula 2ⁿ − 1.");
const y = call("years()");
expect(Math.abs(y - 584542046090.6263) / 584542046090 < 1e-6, `\`years()\` should be about 584,542,046,090. Yours is ${y.toLocaleString("en-US")}. Try \`(Math.pow(2, 64) - 1) / (60 * 60 * 24 * 365.25)\`.`);
```

:::key O(2ⁿ): exponential
Each extra disc doubles the work, so HANOI is O(2ⁿ). Even a computer making one move per microsecond would need about 584,542 years for 64 discs. Exponential algorithms are only usable for very small n.
:::

```chart
{title: "Exponential vs. polynomial growth", shapes: true, xlabel: "n (discs)", ylabel: "steps",
 x: range(1, 13),
 series: [{name: "moves(n) = 2ⁿ − 1", y: when(1, () => range(1, 13).map(fn("moves")))},
          {name: "n²", y: range(1, 13).map((n) => n * n), dashed: true},
          {name: "n", y: range(1, 13), dashed: true}],
 note: "By n = 12, 2ⁿ is already about 4,000 while n² is 144."}
```

```starter
public class Main {

    static int moves(int n) {
        // Step 1: same shape as hanoi, but return a count
        return 0;
    }

    static double years() {
        // Step 3
        return 0;
    }

    public static void main(String[] args) {
        // Step 2: compare moves(n) with Math.pow(2, n) - 1 for n = 1 to 10


        System.out.println(years() + " years");
    }
}
```

```solution
public class Main {

    static int moves(int n) {
        if (n == 1) {
            return 1;
        }
        return moves(n - 1) + 1 + moves(n - 1);
    }

    static double years() {
        return (Math.pow(2, 64) - 1) / (60 * 60 * 24 * 365.25);
    }

    public static void main(String[] args) {
        for (int n = 1; n <= 10; n++) {
            System.out.println(n + " " + moves(n) + " " + (Math.pow(2, n) - 1));
        }

        System.out.printf("%,.0f years%n", years());
    }
}
```

## Quiz: Chapter 1 wrap-up
id: c1-quiz-wrap

A last check before linked lists.

### Question
What is the time complexity of solving the Towers of Hanoi with n discs?
- [ ] O(n)
- [ ] O(n²)
- [ ] O(n log n)
- [x] O(2ⁿ)
> It takes 2ⁿ − 1 moves, so it's exponential.

### Question
What is the best case for linear search on an array of n items?
- [x] 1 comparison: the target is the first item
- [ ] n comparisons: the target is the last item
- [ ] n / 2 comparisons
- [ ] 0 comparisons
> In the best case, the very first comparison finds the target.

### Question
Which of these grows the fastest as n gets large?
- [ ] n²
- [ ] n log n
- [x] 2ⁿ
- [ ] 1000n
> Exponential growth beats every polynomial eventually, no matter the constants.

### Question
`digits(n)` makes one more pass each time n gets 10 times bigger. What's its order of growth?
- [x] O(log n)
- [ ] O(n)
- [ ] O(1)
- [ ] O(n²)
> Shrinking the input by a constant factor on each pass gives logarithmic growth.

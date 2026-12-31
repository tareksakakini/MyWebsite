---
chapter: 4
title: Recursion
---

Before recursion makes sense, you need to see what happens behind the scenes when a method runs. This chapter starts with scope and memory: the system stack, the heap, and how unused objects get cleaned up. Then you'll write recursive methods and watch every call push and pop its own frame on the call stack.

# Lesson: Methods and scope

Where a variable lives decides who can see it, and how long it lasts.

## Exercise: Parameters and local variables
id: c4-scope

When you call a method, the values you pass are **arguments**. They're handed to the method's **parameters** in order, one to one: the first argument goes to the first parameter, and so on.

A variable's **scope** is where it can be seen:

- A **static** variable is declared in the class, outside every method, and every method of the class can see it. That's handy, but risky: any method can change it, and those side effects are hard to track down.
- A **local** variable is declared inside a method, and only that method can see it. Parameters are local variables too. Two methods can each have a local `x`: they're different variables that never meet.

The usual advice: prefer local variables, and pass values to other methods as arguments.

:::warn Java passes copies
A parameter gets a *copy* of the argument. In the starter code, `addToTotal` changes its own `total`, and the `total` in `main` never notices. Run it: it prints 0.
:::

### Step 1
Fix it. Make `addToTotal` **return** the new total (so its return type becomes `int`), and in `main` keep what it returns: `total = addToTotal(total, 5);` and so on. The program should print 15. Don't use a static variable.

```hint
Change `void` to `int`, and make the body `return total + amount;`.
```


```test
check("addToTotal(0, 5)", 5);
check("addToTotal(5, 10)", 15);
check("addToTotal(100, -1)", 99);
expect(!/static\s+int\s+total/.test(source()), "Don't use a static variable. Pass `total` in as an argument and return the new value.");
expect(lines().slice(-1)[0] === "15", "Your program should print 15: start with `total = 0`, add 5, then add 10, keeping each returned total.");
```

### Step 2
Write `average(a, b)`. Store the result in a local variable `avg`, then return it. `a`, `b` and `avg` all exist only while `average` runs.

```hint
`double avg = (a + b) / 2;`, then `return avg;`. The parameters are `double`, so nothing gets rounded.
```


```test
check("average(2, 4)", 3);
check("average(1, 2)", 1.5);
check("average(-3, 3)", 0);
```

```starter
public class Main {

    static void addToTotal(int total, int amount) {
        total = total + amount;
    }

    static double average(double a, double b) {
        // Step 2
        return 0;
    }

    public static void main(String[] args) {
        int total = 0;
        addToTotal(total, 5);
        addToTotal(total, 10);
        System.out.println(total);
    }
}
```

```solution
public class Main {

    static int addToTotal(int total, int amount) {
        return total + amount;
    }

    static double average(double a, double b) {
        double avg = (a + b) / 2;
        return avg;
    }

    public static void main(String[] args) {
        int total = 0;
        total = addToTotal(total, 5);
        total = addToTotal(total, 10);
        System.out.println(total);
    }
}
```

## Quiz: Scope
id: c4-quiz-scope

Read each program carefully. Which variable is each line using?

### Question
What does this program print?

```java
static int x = 10;

static void change() {
    int x = 99;
}

public static void main(String[] args) {
    change();
    System.out.println(x);
}
```
- [x] 10
- [ ] 99
- [ ] Nothing: it crashes
 - [ ] 0
> `int x = 99;` declares a *local* `x` inside `change`. The static `x` is never touched.

### Question
What does this print?

```java
static int subtract(int a, int b) {
    return a - b;
}

public static void main(String[] args) {
    System.out.println(subtract(3, 10));
}
```
- [ ] 7
- [x] -7
- [ ] 13
- [ ] An error
> Arguments go to parameters in order: `a` is 3 and `b` is 10.

### Question
After `average(2, 4)` returns, what happens to its local variable `avg`?
- [ ] It becomes a static variable
- [ ] It keeps its value until the next call to `average`
- [x] It's gone: only the returned value made it back to the caller
- [ ] It's set to 0
> A method's locals live in its activation record, which is thrown away when the method returns.

### Question
Why are local variables usually better than static ones?
- [ ] Static variables are slower to read
- [x] Any method in the class can change a static variable, and those side effects are hard to track
- [ ] Java doesn't let methods read static variables
- [ ] Local variables use less memory
> Passing values in and returning results makes it clear what each method reads and changes.

# Lesson: The system stack and the heap

Every running program uses two areas of memory: the stack for method calls, and the heap for objects.

## Exercise: Activation records
id: c4-call-stack
viz: calls

A running program keeps a **system stack** (also called the call stack). Every time a method is called, an **activation record** (a *frame*) is pushed onto it. The frame holds that call's:

- parameters
- local variables
- return address: where to carry on in the caller when it finishes

When the method returns, its frame is **popped** and thrown away. Only the return value goes back to the caller. Because the most recent call always finishes first, it really is a stack: last in, first out.

This exercise's output panel shows the call stack. Every call your program makes pushes a frame, and every return pops one. Press **Play** to watch.

### Step 1
Make `a` call `b`, `b` call `c`, and `c` call `d`. Then the program should print:

```output
a starts
b starts
c starts
d starts
d ends
c ends
b ends
a ends
```

```hint
A method can call any other method in the class. Put `b();` between the two prints in `a`, and so on.
```


```test
const want = ["a starts", "b starts", "c starts", "d starts", "d ends", "c ends", "b ends", "a ends"], got = lines("a()");
expect(got.join() === want.join(), `\`a()\` should print the 8 lines shown, in that order. It printed: ${got.join(", ")}.`);
```

### Step 2
Frames come and go. Write `square(n)`, which returns `n * n`, and `sumOfSquares(a, b)`, which returns `square(a) + square(b)`. Run it and step through the call stack: `square`'s frame is pushed and popped twice while `sumOfSquares` waits underneath.

```hint
`sumOfSquares` is one line: `return square(a) + square(b);`.
```


```test
check("square(5)", 25);
check("square(-3)", 9);
check("sumOfSquares(3, 4)", 25);
expect(uses("square", "sumOfSquares"), "`sumOfSquares` should call `square` (twice) rather than multiplying itself.");
```

```starter
public class Main {

    static void a() {
        System.out.println("a starts");
        // call b here
        System.out.println("a ends");
    }

    static void b() {
        System.out.println("b starts");
        // call c here
        System.out.println("b ends");
    }

    static void c() {
        System.out.println("c starts");
        // call d here
        System.out.println("c ends");
    }

    static void d() {
        System.out.println("d starts");
        System.out.println("d ends");
    }

    static int square(int n) {
        // Step 2
        return 0;
    }

    static int sumOfSquares(int a, int b) {
        // Step 2
        return 0;
    }

    public static void main(String[] args) {
        a();
        System.out.println(sumOfSquares(3, 4));
    }
}
```

```solution
public class Main {

    static void a() {
        System.out.println("a starts");
        b();
        System.out.println("a ends");
    }

    static void b() {
        System.out.println("b starts");
        c();
        System.out.println("b ends");
    }

    static void c() {
        System.out.println("c starts");
        d();
        System.out.println("c ends");
    }

    static void d() {
        System.out.println("d starts");
        System.out.println("d ends");
    }

    static int square(int n) {
        return n * n;
    }

    static int sumOfSquares(int a, int b) {
        return square(a) + square(b);
    }

    public static void main(String[] args) {
        a();
        System.out.println(sumOfSquares(3, 4));
    }
}
```

## Exercise: Loitering
id: c4-loitering
viz: array

Frames on the stack disappear when a method returns. Objects you create with `new`, like nodes and arrays, live somewhere else: the **heap**. They stay as long as the program can still reach them. A local variable on the stack only holds a *reference* to the object on the heap.

Who cleans up the heap? Java's **garbage collector**. Starting from the variables on the stack and the static variables, it follows every reference it can find. Whatever it can reach is alive. Everything else is garbage, and its memory is reclaimed.

That leads to a subtle bug. If a data structure "removes" an item but still refers to it, the item can never be reclaimed. It **loiters**: it stays in memory with no purpose.

| index | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| data | Harry | Ginny | Hermione | Ron | Dobby |

If removing the last name just moves `end` back from 5 to 4, the roster no longer counts Dobby, but slot 4 still refers to him. Dobby loiters.

### Step 1
Fix `removeLast` so the removed item doesn't loiter: after taking the item, set its slot back to `null`. Run your code and compare the diagram before and after.

```hint
Save the item first: `String name = items[end];`. Then `items[end] = null;`, and return `name`.
```


```test
const start = "Roster r = new Roster(6); r.add(\"Harry\"); r.add(\"Ginny\"); r.add(\"Hermione\"); r.add(\"Ron\"); r.add(\"Dobby\");";
given(start, "adding the five names to `r`");
check("r.removeLast()", "Dobby");
check("r.end", 4);
check("r.items[4]", null, "Slot 4 still refers to \"Dobby\". The roster no longer uses that slot, but the array still holds a reference, so the name can never be reclaimed: it loiters. Set the slot to `null`.");
check("r.removeLast()", "Ron");
check("r.items[3]", null);
check("new Roster(2).removeLast()", null);
```

### Step 2
Write `removeAt(i)`: remove and return the name at index `i`, shifting every later name one slot left to close the gap. Shifting leaves a second copy of the last name behind, in the slot just past the new end. Clear it, or it loiters.

```hint
Save `items[i]`. Then `for (int j = i; j < end - 1; j++)` do `items[j] = items[j + 1];`. Finally `end--;` and `items[end] = null;`.
```


```test
const start = "Roster r = new Roster(6); r.add(\"Harry\"); r.add(\"Ginny\"); r.add(\"Hermione\"); r.add(\"Ron\"); r.add(\"Dobby\");";
forbid("System.arraycopy", "Arrays");
given(start, "adding the five names to `r`");
check("r.removeAt(1)", "Ginny");
expect(call("r.items").slice(0, 4).join() === "Harry,Hermione,Ron,Dobby" && call("r.end") === 4, `After \`removeAt(1)\`, the first 4 slots should be Harry, Hermione, Ron, Dobby, and \`end\` should be 4. Got ${show(raw("r.items"))} with end = ${call("r.end")}.`);
check("r.items[4]", null, "Slot 4 still holds a leftover copy of \"Dobby\" from the shift. It loiters: set it to `null`.");
check("r.removeAt(3)", "Dobby");
check("r.items", ["Harry", "Hermione", "Ron", null, null, null]);
```

```starter
class Roster {
    String[] items;
    int end = 0;

    Roster(int capacity) {
        items = new String[capacity];
    }

    void add(String name) {
        items[end] = name;
        end++;
    }

    String removeLast() {
        if (end == 0) {
            return null;
        }
        end--;
        return items[end];    // Step 1: the removed name loiters
    }

    String removeAt(int i) {
        // Step 2
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        Roster roster = new Roster(6);
        String[] names = {"Harry", "Ginny", "Hermione", "Ron", "Dobby"};
        for (String name : names) {
            roster.add(name);
        }
        roster.removeLast();
        Viz.draw("after removeLast()");
        roster.removeAt(1);
    }
}
```

```solution
class Roster {
    String[] items;
    int end = 0;

    Roster(int capacity) {
        items = new String[capacity];
    }

    void add(String name) {
        items[end] = name;
        end++;
    }

    String removeLast() {
        if (end == 0) {
            return null;
        }
        end--;
        String name = items[end];
        items[end] = null;
        return name;
    }

    String removeAt(int i) {
        String name = items[i];
        for (int j = i; j < end - 1; j++) {
            items[j] = items[j + 1];
        }
        end--;
        items[end] = null;
        return name;
    }
}

public class Main {
    public static void main(String[] args) {
        Roster roster = new Roster(6);
        String[] names = {"Harry", "Ginny", "Hermione", "Ron", "Dobby"};
        for (String name : names) {
            roster.add(name);
        }
        roster.removeLast();
        Viz.draw("after removeLast()");
        roster.removeAt(1);
    }
}
```

## Exercise: A pool of nodes
id: c4-pool
viz: ll

Creating and destroying objects on the heap takes work. A linked list that adds and removes nodes constantly makes a lot of that work. One fix is a **pool**: a recycling bin of spare nodes.

- When a node is removed from the list, clear its data and put it in the pool.
- When a node is needed, take one from the pool. Only create a new one if the pool is empty.
- Limit the pool's size, or it can grow forever. Keep a count.

Here the pool is itself a chain of nodes, so the diagram shows two chains: the list (from `head`) and the pool (from `pool`).

### Step 1
Write `removeHead()`. If the list is empty, return `null`. Otherwise unlink the head node (if that empties the list, set `tail` to `null` too), clear the node's data to `null`, push the node onto the front of the pool, add 1 to `poolCount`, and return the removed data.

```hint
Save the node and its data first. Move `head` forward. Then push the node onto the pool the way you'd push onto a linked stack: `node.next = pool; pool = node;`.
```


```test
const fill = (max, ...xs) => `PooledList list = new PooledList(${max}); ${xs.map((x) => `list.addTail("${x}");`).join(" ")}`;
given(fill(5, "A", "B", "C", "D") + " Node first = list.head; String gone = list.removeHead();", "removing the head of \"A\" → \"B\" → \"C\" → \"D\"");
check("gone", "A", `\`removeHead()\` should return the removed data, "A". Got ${show(raw("gone"))}.`);
checkList("list.head", ["B", "C", "D"]);
check("list.pool == first", true, "The removed node itself should now be at the front of `pool`.");
check("first.data", null, "Clear the removed node's data (set it to `null`) so the old value doesn't loiter in the pool.");
check("list.poolCount", 1);
also("list.removeHead();", "removing another one");
checkList("list.pool", [null, null]);
check("list.poolCount", 2);
given(fill(5, "A") + " list.removeHead();", "removing the only node");
check("list.head == null && list.tail == null", true, "Removing the only node should leave `head` and `tail` both `null`.");
check("new PooledList(5).removeHead()", null);
```

### Step 2
Write `takeNode(data)`, which `addHead` and `addTail` already use. If the pool has a node, unlink it from the front of the pool, subtract 1 from `poolCount`, set its data, set its `next` to `null`, and return it. Only if the pool is empty, create a new `Node`.

```hint
`Node node = pool;`, `pool = pool.next;`, `poolCount--;`, then set `node.data` and `node.next`.
```


```test
const fill = (max, ...xs) => `PooledList list = new PooledList(${max}); ${xs.map((x) => `list.addTail("${x}");`).join(" ")}`;
given(fill(5, "A", "B", "C") + " Node a = list.head; list.removeHead(); list.addHead(\"Z\");", "removing \"A\" and adding \"Z\" at the head");
check("list.head == a", true, "`addHead` should reuse the node waiting in the pool instead of creating a new one. Check `takeNode`.");
check("list.pool", null);
check("list.poolCount", 0);
checkList("list.head", ["Z", "B", "C"]);
also("list.addHead(\"Y\");", "adding \"Y\" with the pool empty");
checkList("list.head", ["Y", "Z", "B", "C"]);
also("list.removeHead(); list.addTail(\"W\");", "removing \"Y\" and adding \"W\" at the tail");
checkList("list.head", ["Z", "B", "C", "W"]);
```

### Step 3
Limit the pool. In `removeHead`, only put the node in the pool if `poolCount < maxPool`. Otherwise just let it go: when nothing refers to it any more, the garbage collector reclaims it.

```hint
Wrap the lines that push onto the pool in `if (poolCount < maxPool) { … }`.
```


```test
const fill = (max, ...xs) => `PooledList list = new PooledList(${max}); ${xs.map((x) => `list.addTail("${x}");`).join(" ")}`;
given(fill(2, "A", "B", "C", "D", "E") + " list.removeHead(); list.removeHead(); list.removeHead(); list.removeHead();", "four removals with `maxPool` = 2");
expect(call("list.poolCount") === 2 && nodesOf("list.pool").length === 2, `With \`maxPool\` = 2, the pool should keep at most 2 spare nodes. Got poolCount = ${call("list.poolCount")} and ${nodesOf("list.pool").length} nodes in the pool.`);
checkList("list.head", ["E"]);
```

```starter
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class PooledList {
    Node head;
    Node tail;
    Node pool;            // a chain of spare nodes
    int poolCount = 0;
    int maxPool;

    PooledList(int maxPool) {
        this.maxPool = maxPool;
    }

    Node takeNode(String data) {
        // Step 2: reuse a node from the pool if there is one

        return new Node(data);
    }

    void addHead(String data) {
        Node node = takeNode(data);
        node.next = head;
        head = node;
        if (tail == null) {
            tail = node;
        }
    }

    void addTail(String data) {
        Node node = takeNode(data);
        if (tail == null) {
            head = node;
        } else {
            tail.next = node;
        }
        tail = node;
    }

    String removeHead() {
        // Step 1 (and Step 3: only keep the node if the pool has room)

        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        PooledList names = new PooledList(3);
        names.addTail("A");
        names.addTail("B");
        names.addTail("C");
        names.addTail("D");
        names.removeHead();
        names.removeHead();
        Viz.draw("two nodes moved to the pool");
        names.addHead("E");
    }
}
```

```solution
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class PooledList {
    Node head;
    Node tail;
    Node pool;            // a chain of spare nodes
    int poolCount = 0;
    int maxPool;

    PooledList(int maxPool) {
        this.maxPool = maxPool;
    }

    Node takeNode(String data) {
        if (pool != null) {
            Node node = pool;
            pool = pool.next;
            poolCount--;
            node.data = data;
            node.next = null;
            return node;
        }
        return new Node(data);
    }

    void addHead(String data) {
        Node node = takeNode(data);
        node.next = head;
        head = node;
        if (tail == null) {
            tail = node;
        }
    }

    void addTail(String data) {
        Node node = takeNode(data);
        if (tail == null) {
            head = node;
        } else {
            tail.next = node;
        }
        tail = node;
    }

    String removeHead() {
        if (head == null) {
            return null;
        }
        Node node = head;
        String data = node.data;
        head = head.next;
        if (head == null) {
            tail = null;
        }
        node.data = null;
        node.next = null;
        if (poolCount < maxPool) {
            node.next = pool;
            pool = node;
            poolCount++;
        }
        return data;
    }
}

public class Main {
    public static void main(String[] args) {
        PooledList names = new PooledList(3);
        names.addTail("A");
        names.addTail("B");
        names.addTail("C");
        names.addTail("D");
        names.removeHead();
        names.removeHead();
        Viz.draw("two nodes moved to the pool");
        names.addHead("E");
    }
}
```

## Quiz: Stack and heap
id: c4-quiz-memory

Where does everything live, and when does it go away?

### Question
Where do a method's parameters and local variables live while it runs?
- [x] In its activation record on the system stack
- [ ] On the heap, with the objects
- [ ] In global memory, shared by every method
- [ ] In the garbage collector
> Each call gets its own frame on the stack. That's why two calls can each have their own `n`.

### Question
Inside a method, you write `Node n = new Node(5);`. Where are `n` and the node?
- [ ] Both on the stack
- [ ] Both on the heap
- [x] The node is on the heap; `n`, a reference to it, is on the stack
- [ ] The node is on the stack; `n` is on the heap
> Local variables are on the stack, but they refer to objects on the heap. If the method returns the node, the node outlives the frame.

### Question
`main` calls `a`, `a` calls `b`, and `b` calls `c`. Which activation record is popped first?
- [ ] `main`'s
- [ ] `a`'s
- [ ] `b`'s
- [x] `c`'s
> The last call pushed is the first to finish: last in, first out.

### Question
When can Java's garbage collector reclaim an object?
- [ ] As soon as the method that created it returns
- [x] When the program has no way to reach it any more
- [ ] When it's been in memory for a while
- [ ] Only when the program ends
> A node that a list still refers to can be reached, so it stays alive. That's exactly why loitering references are a problem.

### Question
Why might a linked list keep a pool of spare nodes?
- [ ] To make searching faster
- [ ] To sort the list automatically
- [x] To reuse nodes instead of creating and destroying them on the heap
- [ ] To avoid needing a `next` link
> Reusing a node skips the cost of allocating a new one and of collecting the old one.

### Question
What goes wrong if the pool has no size limit?
- [ ] Nodes get lost
- [x] It can grow forever, holding on to memory the program no longer needs
- [ ] The list becomes circular
- [ ] Nothing: bigger is always better
> After a burst of removals, an unlimited pool keeps every node. A `pool_count` and a maximum keep it in check.

# Lesson: Thinking recursively

A recursive method solves a problem by calling itself on a smaller version of the same problem.

## Exercise: To infinity
id: c4-infinity
viz: calls
allow: error

**Recursion** is when a method calls itself, directly or through other methods. It's a loop without `for` or `while`. Each call should work on a smaller version of the problem, until it reaches a **base case** that needs no more calls.

You've seen one already: in Chapter 1, `hanoi` moved n discs by calling itself to move n − 1.

Forget the base case and the method calls itself forever. Each call pushes another frame, until the stack runs out of room: a **stack overflow**. Java stops the program with a `StackOverflowError`.

**Run the starter code first.** "and beyond!" never prints, because no call ever returns. Look at the call stack too.

### Step 1
Delete the `toInfinity();` call in `main`. Then write `countdown(n)` recursively: if `n` is 0, print `Liftoff!` and stop. Otherwise print `n` and call `countdown(n - 1)`. No loops.

```output
3
2
1
Liftoff!
```

```hint
`if (n == 0) { … } else { … }`. In the `else`, the print comes before the recursive call.
```


```test
expect(!hasLoop("countdown"), "Write `countdown` without a loop: it should call itself.");
expect(isRecursive("countdown"), "`countdown` should call itself with `n - 1`.");
let out = lines("countdown(3)");
expect(out.join() === "3,2,1,Liftoff!", `\`countdown(3)\` should print 3, 2, 1, Liftoff! on four lines. It printed: ${out.join(", ") || "nothing"}.`);
expect(lines("countdown(0)").join() === "Liftoff!", "`countdown(0)` should just print Liftoff!");
```

### Step 2
Code after the recursive call runs as the frames are popped, in reverse order. That's the "and beyond!" part, and it can be useful. Write `countUp(n)`, which prints 1 up to `n`, by printing *after* the recursive call. When `n` is 0, print nothing.

```hint
The base case is `if (n == 0) { return; }`. Then `countUp(n - 1);`, and only then the print.
```


```test
expect(!hasLoop("countUp"), "Write `countUp` without a loop.");
expect(isRecursive("countUp"), "`countUp` should call itself with `n - 1`.");
let out = lines("countUp(3)");
expect(out.join() === "1,2,3", `\`countUp(3)\` should print 1, 2, 3 on three lines. It printed: ${out.join(", ") || "nothing"}.`);
expect(!lines("countUp(0)").length, "`countUp(0)` should print nothing.");
```

```starter
public class Main {

    static void toInfinity() {
        System.out.println("To infinity!");
        toInfinity();
        System.out.println("and beyond!");
    }

    static void countdown(int n) {
        // Step 1

    }

    static void countUp(int n) {
        // Step 2

    }

    public static void main(String[] args) {
        toInfinity();    // run this once, then delete this line
        countdown(3);
        countUp(3);
    }
}
```

```solution
public class Main {

    static void toInfinity() {
        System.out.println("To infinity!");
        toInfinity();
        System.out.println("and beyond!");
    }

    static void countdown(int n) {
        if (n == 0) {
            System.out.println("Liftoff!");
        } else {
            System.out.println(n);
            countdown(n - 1);
        }
    }

    static void countUp(int n) {
        if (n == 0) {
            return;
        }
        countUp(n - 1);
        System.out.println(n);
    }

    public static void main(String[] args) {
        countdown(3);
        countUp(3);
    }
}
```

## Exercise: Factorial
id: c4-factorial
viz: calls

The factorial of n is n multiplied by every positive whole number below it: 5! = 5 × 4 × 3 × 2 × 1 = 120. Notice that 5! = 5 × 4!, and in general **n! = n × (n − 1)!**. That's a smaller version of the same problem, so recursion fits.

```pseudo
FACTORIAL(n)
    if n = 1
        return 1          // base case
    else
        return n × FACTORIAL(n - 1)
```

```output
factorial(4) = 4 * factorial(3)
factorial(3) = 3 * factorial(2)
factorial(2) = 2 * factorial(1)
factorial(1) = 1
```

Each call waits for the one below it, so the multiplications happen as the frames are popped: 1, then 2 × 1, then 3 × 2, then 4 × 6 = 24.

### Step 1
Write `factorial(n)` recursively, like the pseudocode. No loops. Then run it and step through the call stack.

```hint
`if (n == 1) { return 1; }`, then `return n * factorial(n - 1);`.
```


```test
expect(!hasLoop("factorial"), "Write `factorial` without a loop: it should call itself.");
expect(isRecursive("factorial"), "`factorial` should call itself with `n - 1`.");
check("factorial(1)", 1);
check("factorial(4)", 24);
check("factorial(5)", 120);
check("factorial(10)", 3628800);
```

### Step 2
0! is defined to be 1. Try `factorial(0)` with your code: 0 never equals 1, so it calls `factorial(-1)`, then `factorial(-2)`, and never stops. Fix the base case so that every path reaches it.

```hint
Use `if (n <= 1)` instead of `if (n == 1)`.
```


```test
check("factorial(0)", 1);
check("factorial(6)", 720);
```

### Step 3
Anything you can write recursively you can also write with a loop. Write `factorialLoop(n)` with a `for` loop instead. The recursive version is often shorter to read, but it's rarely faster: every call pays to push and pop a frame.

```hint
Start with `int result = 1;`, then multiply by every `i` from 2 to `n`.
```


```test
expect(hasLoop("factorialLoop"), "`factorialLoop` should use a loop.");
expect(!isRecursive("factorialLoop"), "`factorialLoop` shouldn't call itself.");
check("factorialLoop(0)", 1);
check("factorialLoop(1)", 1);
check("factorialLoop(5)", 120);
check("factorialLoop(10)", 3628800);
```

:::warn An `int` is only so big
13! is more than 2,147,483,647, the largest `int`, so `factorial(13)` comes out wrong without any error. A `long` gets you as far as 20!.
:::

```starter
public class Main {

    static int factorial(int n) {
        // Step 1: the base case, then the recursive case
        return 1;
    }

    static int factorialLoop(int n) {
        // Step 3
        return 1;
    }

    public static void main(String[] args) {
        System.out.println(factorial(4));
    }
}
```

```solution
public class Main {

    static int factorial(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * factorial(n - 1);
    }

    static int factorialLoop(int n) {
        int result = 1;
        for (int i = 2; i <= n; i++) {
            result = result * i;
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(factorial(4));
    }
}
```

## Exercise: Recursion on linked lists
id: c4-recursive-list
viz: calls

A linked list is a recursive structure: it's either empty (`null`), or a node followed by a shorter linked list. Recursive methods fit it naturally:

```pseudo
LENGTH(node)
    if node = null
        return 0   // the empty list
    // this node, plus the rest
    return 1 + LENGTH(node.next)
```

### Step 1
Write `length(node)` recursively, as above. No loops.

```hint
`if (node == null) { return 0; }`, then `return 1 + length(node.next);`.
```


```test
expect(!hasLoop("length"), "Write `length` without a loop: it should call itself.");
expect(isRecursive("length"), "`length` should call itself on `node.next`.");
for (const a of [[], [4, 8, 15], range(50)]) { givenList("h", a); check("length(h)", a.length); }
```

### Step 2
Write `contains(node, target)` recursively. It needs two base cases: the empty list (not found), and a node whose data is `target` (found). Otherwise, search the rest of the list.

```hint
Check `node == null` first, so that `node.data` is safe to read. The recursive case is `return contains(node.next, target);`.
```


```test
expect(!hasLoop("contains"), "Write `contains` without a loop.");
expect(isRecursive("contains"), "`contains` should call itself on `node.next`.");
givenList("h", [4, 8, 15]);
check("contains(h, 15)", true);
check("contains(h, 4)", true);
check("contains(h, 16)", false);
check("contains(null, 4)", false);
```

### Step 3
Here's something recursion makes easy. Write `printBackward(node)`, which prints a singly linked list from the last node to the first. Nodes only point forward, but if you print *after* the recursive call, the call stack remembers the way back.

```hint
`if (node == null) { return; }`, then `printBackward(node.next);`, then print `node.data`.
```


```test
expect(!hasLoop("printBackward"), "Write `printBackward` without a loop.");
expect(isRecursive("printBackward"), "`printBackward` should call itself on `node.next`.");
givenList("h", [1, 2, 3]);
const out = lines("printBackward(h)");
expect(out.join() === "3,2,1", `\`printBackward\` on 1 → 2 → 3 should print 3, 2, 1 on three lines. It printed: ${out.join(", ") || "nothing"}.`);
expect(!lines("printBackward(null)").length, "`printBackward(null)` should print nothing.");
```

```starter
class Node {
    int data;
    Node next;

    Node(int data) {
        this.data = data;
    }

    Node(int data, Node next) {
        this.data = data;
        this.next = next;
    }
}

public class Main {

    static int length(Node node) {
        // Step 1
        return 0;
    }

    static boolean contains(Node node, int target) {
        // Step 2
        return false;
    }

    static void printBackward(Node node) {
        // Step 3

    }

    public static void main(String[] args) {
        Node nums = new Node(4, new Node(8, new Node(15)));
        System.out.println(length(nums));
        System.out.println(contains(nums, 8));
        printBackward(nums);
    }
}
```

```solution
class Node {
    int data;
    Node next;

    Node(int data) {
        this.data = data;
    }

    Node(int data, Node next) {
        this.data = data;
        this.next = next;
    }
}

public class Main {

    static int length(Node node) {
        if (node == null) {
            return 0;
        }
        return 1 + length(node.next);
    }

    static boolean contains(Node node, int target) {
        if (node == null) {
            return false;
        }
        if (node.data == target) {
            return true;
        }
        return contains(node.next, target);
    }

    static void printBackward(Node node) {
        if (node == null) {
            return;
        }
        printBackward(node.next);
        System.out.println(node.data);
    }

    public static void main(String[] args) {
        Node nums = new Node(4, new Node(8, new Node(15)));
        System.out.println(length(nums));
        System.out.println(contains(nums, 8));
        printBackward(nums);
    }
}
```

## Exercise: Palindromes, recursively
id: c4-palindrome
viz: calls

In the last chapter you checked palindromes with a deque. Here's the recursive way of thinking: a word is a palindrome if its first and last letters match *and* everything between them is a palindrome. Anything with 0 or 1 letters is a palindrome.

Instead of cutting the string (`substring` makes a copy, which costs O(n) every call), pass two indexes: `lo` and `hi` mark the part still to check.

```pseudo
IS-PALINDROME(text, lo, hi)
    if lo ≥ hi
        return true  // 0 or 1 letters
    if letters at lo, hi differ
        return false
    return IS-PALINDROME(text,
                         lo + 1, hi - 1)
```

`palindrome(text)` is already written: it starts the recursion with the whole string.

### Step 1
Write `isPalindrome(text, lo, hi)` as in the pseudocode. No loops, and no `substring`.

```hint
`text.charAt(lo)` is the letter at index `lo`. The recursive case is `return isPalindrome(text, lo + 1, hi - 1);`.
```


```test
forbid(".substring", ".reverse");
for (const [w, want] of [["rocket", false], ["racecar", true], ["abba", true], ["abca", false], ["a", true], ["", true]]) check(`palindrome("${w}")`, want);
expect(!hasLoop("isPalindrome"), "Write `isPalindrome` without a loop.");
expect(isRecursive("isPalindrome"), "`isPalindrome` should call itself with `lo + 1` and `hi - 1`.");
```

### Step 2
Phrases like "Never odd or even" are palindromes too, if you ignore spaces and capital letters. Add two more cases before the comparison: if the letter at `lo` is a space, skip it by recursing with `lo + 1`; if the letter at `hi` is a space, recurse with `hi - 1`. And compare the letters in lowercase.

```hint
`if (text.charAt(lo) == ' ') { return isPalindrome(text, lo + 1, hi); }`. For lowercase, use `Character.toLowerCase(text.charAt(lo))`.
```


```test
for (const [w, want] of [["never odd or even", true], ["Never odd or even", true], ["Step on no pets", true], ["A man a plan a canal Panama", true], ["not a palindrome", false], ["race car", true]]) check(`palindrome("${w}")`, want);
```

```starter
public class Main {

    static boolean isPalindrome(String text, int lo, int hi) {
        // Step 1: the base case, the mismatch case, then the recursive case

        return true;
    }

    static boolean palindrome(String text) {
        return isPalindrome(text, 0, text.length() - 1);
    }

    public static void main(String[] args) {
        System.out.println(palindrome("racecar"));
        System.out.println(palindrome("rocket"));
    }
}
```

```solution
public class Main {

    static boolean isPalindrome(String text, int lo, int hi) {
        if (lo >= hi) {
            return true;
        }
        if (text.charAt(lo) == ' ') {
            return isPalindrome(text, lo + 1, hi);
        }
        if (text.charAt(hi) == ' ') {
            return isPalindrome(text, lo, hi - 1);
        }
        char first = Character.toLowerCase(text.charAt(lo));
        char last = Character.toLowerCase(text.charAt(hi));
        if (first != last) {
            return false;
        }
        return isPalindrome(text, lo + 1, hi - 1);
    }

    static boolean palindrome(String text) {
        return isPalindrome(text, 0, text.length() - 1);
    }

    public static void main(String[] args) {
        System.out.println(palindrome("racecar"));
        System.out.println(palindrome("rocket"));
    }
}
```

## Quiz: Recursion
id: c4-quiz-recursion

Trace each one on paper, one frame at a time.

### Question
What must every recursive method have?
- [ ] A loop around the recursive call
- [ ] A static variable to count the calls
- [x] A base case that returns without recursing, and recursive calls that move toward it
- [ ] Exactly two recursive calls
> Without a base case that every path eventually reaches, the calls never stop.

### Question
What does this print?

```java
static void f(int n) {
    if (n == 0) {
        return;
    }
    f(n - 1);
    System.out.println(n);
}

public static void main(String[] args) {
    f(3);
}
```
- [ ] 3, 2, 1
- [x] 1, 2, 3
- [ ] 3 only
- [ ] Nothing
> Each print runs after its recursive call returns. `f(1)` prints first, then `f(2)`, then `f(3)`.

### Question
At the deepest point of `factorial(4)` (with base case `n <= 1`), how many `factorial` frames are on the stack?
- [ ] 1
- [ ] 3
- [x] 4
- [ ] 24
> `factorial(4)`, `factorial(3)`, `factorial(2)` and `factorial(1)` are all on the stack when the base case is reached.

### Question
What happens in Java when a method recurses forever?
- [ ] It runs until you close the browser
- [x] It stops with a `StackOverflowError` once the stack is full
- [ ] It returns `null`
- [ ] It switches to a loop automatically
> Every call pushes a frame, and none is ever popped. The stack has a limit, so the program can't go on forever.

### Question
Which statement about recursion and iteration is true?
- [ ] Some problems can only be solved with recursion
- [ ] Recursion is always faster than a loop
- [x] A recursive solution is often simpler to read, but usually a little slower, because every call has overhead
- [ ] A loop always needs more code than recursion
> Anything recursive can be written with a loop. Recursion wins on clarity, not speed.

# Lesson: Famous recursive algorithms

Two classics: Fibonacci's rabbits and Euclid's greatest common divisor.

## Exercise: Fibonacci's rabbits
id: c4-fib
viz: calls

Fibonacci asked how fast rabbits multiply. Start with one pair. From their second month, every pair has a new pair each month, and the babies do the same once they're old enough. The number of pairs each month follows the **Fibonacci sequence**:

```output
1, 1, 2, 3, 5, 8, 13, 21, 34, ...
```

Each number is the sum of the two before it:

```pseudo
FIB(n)
    if n = 1 or n = 2
        return 1
    return FIB(n - 2) + FIB(n - 1)
```

That's a clean recursive definition, but it has a hidden cost. Run your `fib(5)` and look at the call tree: `fib(3)` is computed twice, and `fib(2)` three times.

### Step 1
Write `fib(n)` recursively, as in the pseudocode.

```hint
`if (n == 1 || n == 2) { return 1; }`, then `return fib(n - 2) + fib(n - 1);`.
```


```test
expect(!hasLoop("fib"), "Write `fib` without a loop: it should call itself.");
expect(isRecursive("fib"), "`fib` should call itself.");
[1, 1, 2, 3, 5, 8, 13, 21, 34, 55].forEach((v, i) => check(`fib(${i + 1})`, v));
```

### Step 2
How much work is that? Write `fibCalls(n)`, which returns how many calls `fib(n)` makes in total, counting itself. It has the same shape as `fib`: for n of 1 or 2, it's 1 call. Otherwise it's this call, plus all the calls made by `fib(n - 1)` and `fib(n - 2)`.

```hint
The recursive case is `return 1 + fibCalls(n - 1) + fibCalls(n - 2);`.
```


```test
[1, 1, 3, 5, 9, 15, 25].forEach((v, i) => check(`fibCalls(${i + 1})`, v));
check("fibCalls(20)", 13529);
```

### Step 3
The chart shows the problem: the number of calls grows exponentially. A loop that remembers the last two numbers needs only about n steps. Write `fibLoop(n)` that way. (It returns a `long`, because these numbers get too big for an `int`.)

```hint
Keep `long a = 1;` and `long b = 1;`. On each pass, `long next = a + b;`, then `a = b;` and `b = next;`. For `n`, loop `n - 2` times and return `b`.
```


```test
expect(hasLoop("fibLoop"), "`fibLoop` should use a loop.");
expect(!isRecursive("fibLoop"), "`fibLoop` shouldn't call itself.");
[1, 1, 2, 3, 5, 8, 13, 21, 34, 55].forEach((v, i) => check(`fibLoop(${i + 1})`, v));
check("fibLoop(50)", 12586269025);
```

```chart
{title: "Recursive fib: calls made", xlabel: "n", ylabel: "work",
 x: range(1, 21),
 series: [{name: "fibCalls(n): calls made by the recursive fib", y: when(2, () => range(1, 21).map(fn("fibCalls")))},
          {name: "about n steps for the loop", y: range(1, 21), dashed: true}],
 note: "fib(20) makes 13,529 calls; the loop takes about 20 steps. Each step up in n multiplies the recursive work by about 1.6."}
```

```starter
public class Main {

    static int fib(int n) {
        // Step 1
        return 0;
    }

    static int fibCalls(int n) {
        // Step 2
        return 0;
    }

    static long fibLoop(int n) {
        // Step 3
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(fib(5));
    }
}
```

```solution
public class Main {

    static int fib(int n) {
        if (n == 1 || n == 2) {
            return 1;
        }
        return fib(n - 2) + fib(n - 1);
    }

    static int fibCalls(int n) {
        if (n == 1 || n == 2) {
            return 1;
        }
        return 1 + fibCalls(n - 1) + fibCalls(n - 2);
    }

    static long fibLoop(int n) {
        long a = 1;
        long b = 1;
        for (int i = 3; i <= n; i++) {
            long next = a + b;
            a = b;
            b = next;
        }
        return b;
    }

    public static void main(String[] args) {
        System.out.println(fib(5));
    }
}
```

## Exercise: Euclid's algorithm
id: c4-gcd
viz: calls

The **greatest common divisor** (GCD) of two whole numbers is the largest number that divides both. The GCD of 64 and 40 is 8.

Over two thousand years ago, Euclid found a recursive way to compute it. Keep replacing the pair with a smaller one, until the second number is 0. Then the first number is the GCD.

```pseudo
GCD(n, m)
    if m = 0
        return n
    return GCD(m, n mod m)
```

For example, gcd(60, 24) → gcd(24, 12) → gcd(12, 0), so the GCD is 12. In Java, `n mod m` is `n % m`.

It looks simple, but it's fast even for huge numbers, because the numbers shrink quickly.

### Step 1
Write `gcd(n, m)` recursively.

```hint
`if (m == 0) { return n; }`, then `return gcd(m, n % m);`.
```


```test
expect(!hasLoop("gcd"), "Write `gcd` without a loop: it should call itself.");
expect(isRecursive("gcd"), "`gcd` should call itself with `m` and `n % m`.");
for (const [a, b, g] of [[60, 24, 12], [84, 20, 4], [64, 40, 8], [17, 5, 1], [9, 0, 9], [24, 60, 12], [1234567890, 987654320, 10]]) check(`gcd(${a}, ${b})`, g);
```

### Step 2
Use it. Write `simplify(num, den)`, which returns the fraction num/den in lowest terms as text, like `"21/5"`. Divide both by their GCD.

```hint
`int g = gcd(num, den);`, then `return (num / g) + "/" + (den / g);`.
```


```test
check("simplify(84, 20)", "21/5");
check("simplify(64, 40)", "8/5");
check("simplify(3, 7)", "3/7");
check("simplify(10, 5)", "2/1");
expect(uses("gcd", "simplify"), "`simplify` should call your `gcd`.");
```

```starter
public class Main {

    static int gcd(int n, int m) {
        // Step 1
        return 1;
    }

    static String simplify(int num, int den) {
        // Step 2: num/den in lowest terms, such as "21/5"
        return num + "/" + den;
    }

    public static void main(String[] args) {
        System.out.println(gcd(60, 24));
        System.out.println(gcd(84, 20));
        System.out.println(simplify(84, 20));
    }
}
```

```solution
public class Main {

    static int gcd(int n, int m) {
        if (m == 0) {
            return n;
        }
        return gcd(m, n % m);
    }

    static String simplify(int num, int den) {
        int g = gcd(num, den);
        return (num / g) + "/" + (den / g);
    }

    public static void main(String[] args) {
        System.out.println(gcd(60, 24));
        System.out.println(gcd(84, 20));
        System.out.println(simplify(84, 20));
    }
}
```

## Quiz: Chapter 4 wrap-up
id: c4-quiz-wrap

A last look at memory and recursion.

### Question
How many calls does the recursive `fib(5)` make in total, counting itself?
- [ ] 5
- [x] 9
- [ ] 15
- [ ] 25
> `fib(5)` calls `fib(3)` and `fib(4)`, and so on. That's 9 calls, including repeats.

### Question
Why is the recursive `fib` so slow for large n?
- [ ] The call stack overflows
- [x] It computes the same smaller values over and over
- [ ] Adding big numbers is expensive
- [ ] The base case is wrong
> `fib(n - 1)` and `fib(n - 2)` each redo most of the other's work, so the calls grow exponentially.

### Question
Which call comes right after `gcd(84, 20)` in Euclid's algorithm?
- [ ] `gcd(84, 4)`
- [x] `gcd(20, 4)`
- [ ] `gcd(20, 84)`
- [ ] `gcd(4, 0)`
> 84 mod 20 = 4, so `gcd(84, 20)` becomes `gcd(20, 4)`, then `gcd(4, 0)`, which returns 4.

### Question
Which of these is NOT stored in a method's activation record?
- [ ] Its parameters
- [ ] Its local variables
- [ ] The return address
- [x] The objects it created with `new Node(…)`
> Objects live on the heap. The frame only holds references to them.

### Question
`toInfinity()` prints "To infinity!" and then calls itself. Why is "and beyond!" never printed?
- [ ] Java skips lines after a recursive call
- [x] No call ever returns, so the code after the recursive call never runs
- [ ] `System.out.println` doesn't work inside recursive methods
- [ ] It is printed, but at the very end
> Every frame is still waiting on the call it made when the stack overflows.

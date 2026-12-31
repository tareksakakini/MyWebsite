---
chapter: 2
title: Linked Lists
---

Arrays and linked lists both store a collection, in very different ways. In this chapter you'll see the math hidden inside arrays, then build linked lists node by node and find out which operations each one is good at.

# Lesson: Arrays behind the scenes

An array is one block of memory. That makes reading any item instant, and growing the array expensive.

## Exercise: Array address math
id: c2-address

A **data structure** is a way of storing and organizing data. Depending on how the data is used, a data structure can shine or struggle. Arrays and linked lists are two of the most basic ones, and we'll compare them throughout this chapter.

An **array** is a continuous block of memory that holds items of the same type, side by side. Say an array of 64-bit integers (`long` in Java) starts at memory address 2000. Each integer takes 8 bytes, so:

| Element | Address |
|---|---|
| `array[0]` | 2000 |
| `array[1]` | 2008 |
| `array[2]` | 2016 |
| `array[3]` | 2024 |

To read `array[i]`, the computer doesn't search for it. It calculates where it is:

```pseudo
address ← start + index × element_size
```

That's one multiplication and one addition, however big the array is, so reading any element is **O(1)**. It's also why indexes start at 0: index 0 lands exactly on the start.

### Step 1
Write `addressOf(start, index, elementSize)`, which returns the memory address of element `index`.

```hint
Translate the formula: `return start + index * elementSize;`.
```


```test
check("addressOf(2000, 0, 8)", 2000);
check("addressOf(2000, 3, 8)", 2024);
check("addressOf(5000, 10, 4)", 5040);
```

### Step 2
Now go the other way. Write `indexOf(start, address, elementSize)`, which returns the index stored at `address`. For example, `indexOf(2000, 2032, 8)` is `4`.

```hint
Undo the formula: subtract the start, then divide by the element size.
```


```test
check("indexOf(2000, 2032, 8)", 4);
check("indexOf(2000, 2000, 8)", 0);
check("indexOf(100, 160, 4)", 15);
```

```starter
public class Main {

    static int addressOf(int start, int index, int elementSize) {
        // Step 1
        return 0;
    }

    static int indexOf(int start, int address, int elementSize) {
        // Step 2
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(addressOf(2000, 3, 8));
    }
}
```

```solution
public class Main {

    static int addressOf(int start, int index, int elementSize) {
        return start + index * elementSize;
    }

    static int indexOf(int start, int address, int elementSize) {
        return (address - start) / elementSize;
    }

    public static void main(String[] args) {
        System.out.println(addressOf(2000, 3, 8));
    }
}
```

## Exercise: Resizing is O(n)
id: c2-resize

A Java array never changes size. A **dynamic array**, like Java's `ArrayList`, grows when it runs out of room. How? An array has to be one continuous block, and the memory right after it is usually already in use by something else. So to grow, the program has to:

1. Allocate a new, bigger block somewhere else.
2. Copy every item from the old block into the new one.
3. Put the new item at the end.

Reading or writing one item is O(1), but every resize copies all n items: **O(n)**.

### Step 1
Finish `grow(old)`. It already makes an array one slot bigger than `old`. Copy every item across with a loop and return the new array. (Its last slot stays `0`.)

```hint
`for (int i = 0; i < old.length; i++)`, and inside it `bigger[i] = old[i];`.
```


```test
forbid("Arrays", "System.arraycopy", ".clone", "ArrayList");
check("grow(new int[]{7, 8, 9})", [7, 8, 9, 0]);
check("grow(new int[]{})", [0]);
check("int[] old = {1, 2}; grow(old) == old", false, "`grow` should return a new array, not the old one.");
```

### Step 2
Measure the cost. Write `copiesToBuild(n)`: start with an empty array and add `n` items one at a time, calling `grow` for each one. Return how many item copies all those `grow` calls made in total.

```hint
Each time, `grow` copies everything already in the array. So add `block.length` to `copies`, then do `block = grow(block);`. Repeat `n` times.
```


```test
forbid("ArrayList");
check("copiesToBuild(1)", 0);
check("copiesToBuild(4)", 6);
check("copiesToBuild(100)", 4950);
```

:::key Growing one slot at a time is O(n²)
Adding n items copies 0 + 1 + 2 + … + (n − 1) items, which is about n²/2. Real dynamic arrays grow by a factor instead: Java's `ArrayList` makes its array about 50% bigger when it fills up, so copies are rare.
:::

```chart
{title: "Total copies to add n items, growing one slot at a time", xlabel: "n (items added)", ylabel: "items copied",
 x: range(1, 61),
 series: [{name: "copiesToBuild(n)", y: when(2, () => range(1, 61).map(fn("copiesToBuild")))},
          {name: "n (for reference)", y: range(1, 61), dashed: true}]}
```

```starter
public class Main {

    static int[] grow(int[] old) {
        int[] bigger = new int[old.length + 1];
        // Step 1: copy every item from old into bigger

        return bigger;
    }

    static int copiesToBuild(int n) {
        int[] block = new int[0];
        int copies = 0;
        // Step 2: add n items one at a time using grow, counting the copies

        return copies;
    }

    public static void main(String[] args) {
        int[] bigger = grow(new int[]{7, 8, 9});
        for (int v : bigger) {
            System.out.println(v);
        }
    }
}
```

```solution
public class Main {

    static int[] grow(int[] old) {
        int[] bigger = new int[old.length + 1];
        for (int i = 0; i < old.length; i++) {
            bigger[i] = old[i];
        }
        return bigger;
    }

    static int copiesToBuild(int n) {
        int[] block = new int[0];
        int copies = 0;
        for (int i = 0; i < n; i++) {
            copies += block.length;
            block = grow(block);
            block[i] = i;
        }
        return copies;
    }

    public static void main(String[] args) {
        int[] bigger = grow(new int[]{7, 8, 9});
        for (int v : bigger) {
            System.out.println(v);
        }
    }
}
```

## Exercise: Partially filled arrays
id: c2-partial
viz: array

One way around resizing: allocate an array with a fixed **capacity** and fill it only partly. An **end** index remembers where the used part stops, which is also where the next item goes.

| index | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| data | Rat | Owl | Cat | | |

Here `end` is 3. Adding at the end is O(1), and nothing is ever copied. The price is a hard limit: once `end` reaches the capacity, the array is full.

In Java, a new `String[]` starts out with `null` in every slot, so `null` is what an empty slot looks like.

### Step 1
In `PartialArray`, write `add(value)`. If the array is full, return `false`. Otherwise put `value` at index `end`, move `end` forward by one, and return `true`.

```hint
The array is full when `end == data.length`. Check that first, then `data[end] = value;`, then `end++;`.
```


```test
given("PartialArray a = new PartialArray(3); boolean ok = a.add(\"Rat\");", "`a = new PartialArray(3)` and `a.add(\"Rat\")`");
check("ok", true, "`add` should return `true` when there's room.");
check("a.data", ["Rat", null, null]);
check("a.end", 1);
also("a.add(\"Owl\"); a.add(\"Cat\");");
check("a.data", ["Rat", "Owl", "Cat"]);
check("a.end", 3);
check("a.add(\"Dog\")", false, "When the array is full, `add` should return `false`.");
expect(call("a.end") === 3 && call("a.data").join() === "Rat,Owl,Cat", "A failed `add` shouldn't change anything.");
```

### Step 2
Write `removeLast()`. If the array is empty, return `null`. Otherwise move `end` back by one, take the value there, set that slot back to `null`, and return the value.

```hint
Do `end--;` first. Then the item to remove is `data[end]`. Save it, set `data[end] = null;`, and return what you saved.
```


```test
given("PartialArray a = new PartialArray(3);", "`a = new PartialArray(3)`");
check("a.removeLast()", null, "`removeLast()` on an empty array should return `null`.");
given("PartialArray a = new PartialArray(3); a.add(\"Rat\"); a.add(\"Owl\"); String gone = a.removeLast();", "adding \"Rat\" and \"Owl\" and calling `removeLast()`");
check("gone", "Owl", `After adding "Rat" and "Owl", \`removeLast()\` should return "Owl". Got ${show(raw("gone"))}.`);
check("a.end", 1);
check("a.data", ["Rat", null, null]);
check("a.add(\"Cat\")", true);
check("a.data", ["Rat", "Cat", null]);
```

```starter
class PartialArray {
    String[] data;
    int end;

    PartialArray(int capacity) {
        data = new String[capacity];
        end = 0;
    }

    boolean add(String value) {
        // Step 1
        return false;
    }

    String removeLast() {
        // Step 2
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        PartialArray a = new PartialArray(5);
        a.add("Rat");
        a.add("Owl");
        a.add("Cat");
    }
}
```

```solution
class PartialArray {
    String[] data;
    int end;

    PartialArray(int capacity) {
        data = new String[capacity];
        end = 0;
    }

    boolean add(String value) {
        if (end == data.length) {
            return false;
        }
        data[end] = value;
        end++;
        return true;
    }

    String removeLast() {
        if (end == 0) {
            return null;
        }
        end--;
        String value = data[end];
        data[end] = null;
        return value;
    }
}

public class Main {
    public static void main(String[] args) {
        PartialArray a = new PartialArray(5);
        a.add("Rat");
        a.add("Owl");
        a.add("Cat");
    }
}
```

## Exercise: Wrapping around
id: c2-circular
viz: array

What if you also need to remove from the **front**, like a line of people? Shifting every item left would be O(n). Instead, keep a **start** index as well as a count, and let the array **wrap around**: when you run off the end, carry on at index 0.

The *logical* index counts from the first item (0 is the front of the line). The *actual* index is where it really lives in the array:

```pseudo
actual ← (logical + start) % capacity
```

There's no loop: `%` (the remainder) does the wrapping. With capacity 6 and start 4, logical 0 is at 4, logical 1 is at 5, and logical 2 wraps to (2 + 4) % 6 = 0.

### Step 1
Write `actualIndex(logical, start, capacity)`.

```hint
`return (logical + start) % capacity;`
```


```test
check("actualIndex(0, 4, 6)", 4);
check("actualIndex(1, 4, 6)", 5);
check("actualIndex(2, 4, 6)", 0);
check("actualIndex(5, 0, 6)", 5);
check("actualIndex(3, 5, 8)", 0);
```

### Step 2
In `CircularArray`, write `addLast(value)` and `get(i)`.

- `addLast` returns `false` if the array is full. Otherwise it stores `value` at the actual index of logical position `count`, adds 1 to `count`, and returns `true`.
- `get(i)` returns the item at logical index `i`, or `null` if `i` isn't between 0 and `count - 1`.

```hint
`Main.actualIndex(count, start, data.length)` is where the new item goes. (`actualIndex` is a static method of `Main`, so other classes call it with `Main.` in front.) In `get`, check `i < 0 || i >= count` first.
```


```test
given("CircularArray r = new CircularArray(4); r.addLast(\"A\"); r.addLast(\"B\"); r.addLast(\"C\");", "adding \"A\", \"B\", \"C\" to `r = new CircularArray(4)`");
check("r.data", ["A", "B", "C", null]);
check("r.count", 3);
check("r.get(0)", "A");
check("r.get(2)", "C");
check("r.get(3)", null);
check("r.get(-1)", null);
check("r.addLast(\"D\")", true, "`addLast` should return `true` when there's room.");
check("r.addLast(\"E\")", false, "A capacity-4 array should take 4 items, then `addLast` should return `false`.");
given("CircularArray w = new CircularArray(4); w.start = 3; w.addLast(\"A\"); w.addLast(\"B\");");
check("w.data", ["B", null, null, "A"]);
check("w.get(0)", "A");
check("w.get(1)", "B", "`get` should use the actual index, so with `start = 3`, `get(1)` is the item in slot 0.");
```

### Step 3
Write `removeFirst()`. Return `null` if the array is empty. Otherwise take the item at `start`, set that slot to `null`, move `start` forward by one (wrapping with `%`), subtract 1 from `count`, and return the item.

```hint
Moving forward with wrapping is `start = (start + 1) % data.length;`.
```


```test
given("CircularArray r = new CircularArray(3); r.addLast(\"A\"); r.addLast(\"B\"); r.addLast(\"C\"); String first = r.removeFirst();", "adding \"A\", \"B\", \"C\" to `r = new CircularArray(3)` and calling `r.removeFirst()` once");
check("first", "A", `\`removeFirst()\` should return the front item, "A". Got ${show(raw("first"))}.`);
check("r.start", 1);
check("r.count", 2);
check("r.data", [null, "B", "C"]);
also("r.addLast(\"D\");");
check("r.data", ["D", "B", "C"]);
expect(["B", "C", "D"].every((v) => call("r.removeFirst()") === v), "Removing three more times should give \"B\", \"C\", then \"D\".");
check("r.removeFirst()", null, "`removeFirst()` on an empty array should return `null`.");
```

```starter
class CircularArray {
    String[] data;
    int start;
    int count;

    CircularArray(int capacity) {
        data = new String[capacity];
    }

    boolean addLast(String value) {
        // Step 2: store value after the last item, wrapping around
        return false;
    }

    String get(int i) {
        // Step 2: the item at logical index i
        return null;
    }

    String removeFirst() {
        // Step 3
        return null;
    }
}

public class Main {

    static int actualIndex(int logical, int start, int capacity) {
        // Step 1
        return 0;
    }

    public static void main(String[] args) {
        CircularArray line = new CircularArray(5);
        line.addLast("A");
        line.addLast("B");
        line.addLast("C");
        line.addLast("D");
        line.removeFirst();
        line.removeFirst();
        line.addLast("E");
        line.addLast("F");
    }
}
```

```solution
class CircularArray {
    String[] data;
    int start;
    int count;

    CircularArray(int capacity) {
        data = new String[capacity];
    }

    boolean addLast(String value) {
        if (count == data.length) {
            return false;
        }
        data[Main.actualIndex(count, start, data.length)] = value;
        count++;
        return true;
    }

    String get(int i) {
        if (i < 0 || i >= count) {
            return null;
        }
        return data[Main.actualIndex(i, start, data.length)];
    }

    String removeFirst() {
        if (count == 0) {
            return null;
        }
        String value = data[start];
        data[start] = null;
        start = (start + 1) % data.length;
        count--;
        return value;
    }
}

public class Main {

    static int actualIndex(int logical, int start, int capacity) {
        return (logical + start) % capacity;
    }

    public static void main(String[] args) {
        CircularArray line = new CircularArray(5);
        line.addLast("A");
        line.addLast("B");
        line.addLast("C");
        line.addLast("D");
        line.removeFirst();
        line.removeFirst();
        line.addLast("E");
        line.addLast("F");
    }
}
```

# Lesson: Nodes and chains

A linked list stores each item in its own object, called a node, and each node points to the next one.

## Exercise: A chain of books
id: c2-books
viz: ll

An array needs one continuous block of memory. A **linked list** takes a different approach: each item lives in its own object, and each object holds a **reference** to the next one. Follow the references and you visit the whole collection.

This works because an object can hold a reference to another object of the *same* class. Here's a book that knows its sequel:

```java
class Book {
    String name;
    Book sequel;

    Book(String name) {
        this.name = name;
    }
}
```

The constructor doesn't set `sequel`, so it starts out as `null`: no sequel.

### Step 1
In `main`, create three books: `fellowship`, named `"The Fellowship of the Ring"`; `towers`, named `"The Two Towers"`; and `king`, named `"The Return of the King"`.

```hint
The first one is `Book fellowship = new Book("The Fellowship of the Ring");`.
```


```test
const made = mainVars(), names = ["The Fellowship of the Ring", "The Two Towers", "The Return of the King"];
["fellowship", "towers", "king"].forEach((v, i) => {
  expect(v in made, `I couldn't find a variable \`${v}\` in \`main\`. Create it with \`Book ${v} = new Book("${names[i]}");\`.`);
  const b = made[v]; expect(b !== null, `\`${v}\` should be a \`Book\`, not \`null\`.`);
  expect(get(b, "name") === names[i], `\`${v}.name\` should be "${names[i]}". Got ${JSON.stringify(get(b, "name"))}.`);
});
```

### Step 2
Link them: set `fellowship.sequel` to `towers`, and `towers.sequel` to `king`. Leave `king.sequel` as `null`. Then look at the diagram.

```hint
`fellowship.sequel = towers;`, then the same idea for `towers`.
```


```test
const { fellowship: f, towers: t, king: k } = mainVars();
expect(f && f === nodesOf(f, "sequel")[0] && nodesOf(f, "sequel")[1] === t, "`fellowship.sequel` should be `towers`.");
expect(nodesOf(t, "sequel")[1] === k, "`towers.sequel` should be `king`.");
expect(nodesOf(k, "sequel").length === 1, "`king.sequel` should still be `null`: it's the end of the chain.");
```

### Step 3
Follow the chain: print the name of the book two sequels after `fellowship`, using only the variable `fellowship` (not `king`).

```hint
`fellowship.sequel` is the second book, so `fellowship.sequel.sequel` is the third. Print its `name`.
```


```test
const out = lines();
expect(out[out.length - 1] === "The Return of the King", "The last line printed should be `The Return of the King`.");
expect(source().replace(/\s/g, "").includes("fellowship.sequel.sequel"), "Reach the third book through `fellowship.sequel.sequel`, without using `king`.");
```

```starter
class Book {
    String name;
    Book sequel;

    Book(String name) {
        this.name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        // Step 1: create the three books

        // Step 2: link each book to its sequel

        // Step 3: print the name two sequels after fellowship

    }
}
```

```solution
class Book {
    String name;
    Book sequel;

    Book(String name) {
        this.name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        Book fellowship = new Book("The Fellowship of the Ring");
        Book towers = new Book("The Two Towers");
        Book king = new Book("The Return of the King");

        fellowship.sequel = towers;
        towers.sequel = king;

        System.out.println(fellowship.sequel.sequel.name);
    }
}
```

## Exercise: The Node class
id: c2-node
viz: ll

The books stored names, but the idea works for any data. Each link in the chain is called a **node**, and a node is just two things: some **data**, and a reference to the **next** node.

```pseudo
class NODE
    data
    next  // the next node, or null
```

A Java class can have more than one constructor, as long as their parameters differ. That's handy here: one constructor takes only the data and leaves `next` as `null`, and the other takes the data *and* the next node.

### Step 1
The class `Node` already has its two fields. Write its two constructors: `Node(String data)`, and `Node(String data, Node next)`.

```hint
A constructor has the same name as the class and no return type. Inside, `this.data = data;` copies the parameter into the field. The second one also needs `this.next = next;`.
```


```test
given("Node a = new Node(\"cat\"); Node b = new Node(\"owl\", a);", "`Node a = new Node(\"cat\")` and `Node b = new Node(\"owl\", a)`");
check("a.data", "cat");
check("a.next", null, "`new Node(\"cat\").next` should be `null`: no next node was given.");
check("b.data", "owl");
check("b.next == a", true, "`new Node(\"owl\", a).next` should be the node `a`.");
```

### Step 2
In `main`, build the list rat → owl → cat in one statement by nesting constructor calls, and store the first node in `head`.

```hint
The next node is the second argument: `new Node("rat", new Node("owl", new Node("cat")))`.
```


```test
const h = mainVars().head;
expect(h, "Set `head` to the first node of rat → owl → cat.");
checkVals(valuesOf(h), ["rat", "owl", "cat"], "Starting from `head`, the list");
```

### Step 3
Build the same list a second way. Make three variables, `rat`, `owl` and `cat`, each a `Node` with no next. Then link them with `rat.next = owl;` and `owl.next = cat;`. The diagram should now show two separate chains.

```hint
Make them with the one-argument constructor, `Node rat = new Node("rat");`, and link them afterwards.
```


```test
const v = mainVars();
for (const name of ["rat", "owl", "cat"]) expect(v[name], `Create a \`Node\` variable named \`${name}\` in \`main\`.`);
checkVals(valuesOf(v.rat), ["rat", "owl", "cat"], "Starting from `rat`, the list");
expect(v.rat !== v.head, "Build new nodes for Step 3, separate from the `head` list.");
```

```starter
class Node {
    String data;
    Node next;

    // Step 1: write the two constructors here

}

public class Main {
    public static void main(String[] args) {
        // Step 2: rat -> owl -> cat in one statement
        Node head = null;

        // Step 3: the same list, built one node at a time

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

    Node(String data, Node next) {
        this.data = data;
        this.next = next;
    }
}

public class Main {
    public static void main(String[] args) {
        Node head = new Node("rat", new Node("owl", new Node("cat")));

        Node rat = new Node("rat");
        Node owl = new Node("owl");
        Node cat = new Node("cat");
        rat.next = owl;
        owl.next = cat;
    }
}
```

## Exercise: Traversing a list
id: c2-traverse
viz: ll

With an array you can jump straight to any element. With a linked list you can't. To reach the items, you **traverse** the list: start at the **head** and follow `next` links until you reach `null`.

```pseudo
current ← head
while current ≠ null
    visit current.data
    current ← current.next  // move on
```

`current` is a reference that walks along the list. The list itself never changes.

:::key Watch it happen
Call `Viz.draw("some label")` anywhere in your code, for example inside the loop. Each call adds a picture to the diagram, and you can step through them to watch `current` move.
:::

### Step 1
Write `printList(head)`, which prints each node's data on its own line.

```hint
`while (current != null)`: print `current.data`, then move on with `current = current.next;`.
```


```test
givenList("h", [3, 1, 4]);
let out = lines("printList(h)");
expect(out.join() === "3,1,4", `For the list 3 → 1 → 4, \`printList\` should print 3, 1 and 4 on separate lines. It printed: ${out.join(", ") || "nothing"}`);
out = lines("printList(null)");
expect(!out.length, `For an empty list (\`null\`), \`printList\` shouldn't print anything. It printed: ${out.join(", ")}`);
```

### Step 2
Write `length(head)`, which returns the number of nodes.

```hint
The same loop, but count instead of printing. Start `count` at 0 and add 1 for each node.
```


```test
for (const a of [[], [5], [4, 8, 15, 16, 23, 42]]) { givenList("h", a); check("length(h)", a.length); }
```

### Step 3
Write `contains(head, target)`, which returns `true` if any node's data equals `target`, and `false` otherwise.

```hint
Return `true` as soon as you find a match. Return `false` only after the loop, once you've seen every node.
```


```test
givenList("h", [3, 1, 4]);
check("contains(h, 4)", true);
check("contains(h, 3)", true);
check("contains(h, 9)", false);
check("contains(null, 9)", false);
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

    static void printList(Node head) {
        Node current = head;
        // Step 1: walk the list, printing each node's data

    }

    static int length(Node head) {
        // Step 2
        return 0;
    }

    static boolean contains(Node head, int target) {
        // Step 3
        return false;
    }

    public static void main(String[] args) {
        Node head = new Node(3, new Node(1, new Node(4)));
        printList(head);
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

    static void printList(Node head) {
        Node current = head;
        while (current != null) {
            System.out.println(current.data);
            current = current.next;
        }
    }

    static int length(Node head) {
        int count = 0;
        Node current = head;
        while (current != null) {
            count++;
            current = current.next;
        }
        return count;
    }

    static boolean contains(Node head, int target) {
        Node current = head;
        while (current != null) {
            if (current.data == target) {
                return true;
            }
            current = current.next;
        }
        return false;
    }

    public static void main(String[] args) {
        Node head = new Node(3, new Node(1, new Node(4)));
        printList(head);
    }
}
```

## Exercise: Getting the i-th item
id: c2-get-index
viz: ll

In an array, `values[i]` is O(1): one calculation. In a linked list, the only way to reach item i is to walk i steps from the head, so getting an item by index is **O(n)**.

That has a nasty consequence. Look at this loop:

```java
int total = 0;
for (int i = 0; i < n; i++) {
    total += get(head, i).data;
}
```

Each `get` walks up to n nodes, and the loop calls it n times, so this innocent-looking loop is **O(n²)**. One traversal does the same job in O(n). (That's why Java's `LinkedList` has an *iterator*: `for (int v : list)` walks the list just once.)

### Step 1
Write `get(head, i)`, which returns the node at index `i` (the head is index 0), or `null` if the list has fewer than `i + 1` nodes.

```hint
Loop `for (int k = 0; k < i; k++)` and move `current` forward each time. If `current` becomes `null` along the way, the list is too short, so return `null`.
```


```test
givenList("h", [10, 20, 30]);
check("get(h, 0).data", 10);
check("get(h, 2).data", 30);
check("get(h, 3)", null, "`get(h, 3)` should return `null`: the list only has indexes 0 to 2.");
check("get(null, 0)", null, "`get(null, 0)` should return `null` for an empty list.");
check("get(h, 9)", null);
```

### Step 2
Write `total(head)`, which adds up all the data in **one** traversal. Don't call `get` inside it.

```hint
It's the traversal loop again, with `sum += current.data;` for each node.
```


```test
expect(!uses("get", "total"), "Don't call `get` inside `total`: that makes it O(n²). Walk the list once instead.");
for (const a of [[1, 2, 3, 4], [], range(100)]) { givenList("h", a); check("total(h)", a.reduce((x, y) => x + y, 0)); }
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

    static Node get(Node head, int i) {
        Node current = head;
        // Step 1: walk forward i steps

        return null;
    }

    static int total(Node head) {
        // Step 2: one traversal, no get()
        return 0;
    }

    public static void main(String[] args) {
        Node head = new Node(10, new Node(20, new Node(30)));
        Node found = get(head, 1);
        if (found != null) {
            System.out.println(found.data);
        }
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

    static Node get(Node head, int i) {
        Node current = head;
        for (int k = 0; k < i; k++) {
            if (current == null) {
                return null;
            }
            current = current.next;
        }
        return current;
    }

    static int total(Node head) {
        int sum = 0;
        Node current = head;
        while (current != null) {
            sum += current.data;
            current = current.next;
        }
        return sum;
    }

    public static void main(String[] args) {
        Node head = new Node(10, new Node(20, new Node(30)));
        Node found = get(head, 1);
        if (found != null) {
            System.out.println(found.data);
        }
    }
}
```

# Lesson: Adding and removing nodes

Changing a linked list means changing its links, and the order you change them in matters.

## Exercise: Add to the head
id: c2-add-head
viz: ll

The first node is the **head**. The last node, whose `next` is `null`, is the **tail**. Adding a new node at the head takes two steps, in this order:

1. Link the new node to the current head: `add.next = head`
2. Make the new node the head: `head = add`

Do them the other way round and you lose the list: after `head = add`, nothing refers to the old first node any more.

Our methods take the head as a parameter and **return the new head**, because a Java method can't change the caller's `head` variable. You use them like this: `head = addHead(head, new Node(5));`.

### Step 1
Write `addHead(head, add)`: link the node `add` in front of `head`, and return the new head. It should also work for an empty list, where `head` is `null`.

```hint
`add.next = head;`, then `return add;`. That works for an empty list too, because `head` is then `null`.
```


```test
given("Node one = new Node(1); Node r = addHead(null, one);", "`Node r = addHead(null, new Node(1))`");
checkList("r", [1]);
givenList("h", [2, 3]);
also("Node one = new Node(1); Node r = addHead(h, one);", "`Node r = addHead(h, new Node(1))`");
checkList("r", [1, 2, 3]);
check("r == one", true, "`addHead` should return the node it was given, which is the new head.");
```

### Step 2
In `main`, build the list 1 → 2 → 3: start with `head = null` and call `addHead` three times. Which number do you add first?

```hint
Each new node goes in *front*, so add them in reverse: 3, then 2, then 1. Remember `head = addHead(head, …);`.
```


```test
const h = mainVars().head;
checkVals(h ? valuesOf(h) : [], [1, 2, 3], "`head`");
expect((source().match(/addHead\(/g) || []).length >= 4, "Build the list with three calls to `addHead`.");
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

    static Node addHead(Node head, Node add) {
        // Step 1: link add in front of head, then return the new head

        return head;
    }

    public static void main(String[] args) {
        Node head = null;
        // Step 2: build 1 -> 2 -> 3 with addHead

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

    static Node addHead(Node head, Node add) {
        add.next = head;
        return add;
    }

    public static void main(String[] args) {
        Node head = null;
        head = addHead(head, new Node(3));
        head = addHead(head, new Node(2));
        head = addHead(head, new Node(1));
    }
}
```

## Exercise: Add to the tail
id: c2-add-tail
viz: ll

To add at the tail, link the tail node to the new node: `tail.next = add`. But all we have is `head`. To find the tail, walk the list until you reach the node whose `next` is `null`:

```pseudo
current ← head
while current.next ≠ null
    current ← current.next
// current is the tail now
current.next ← add
```

The loop condition is `current.next`, not `current`. We want to stop *on* the last node, not walk past it.

### Step 1
Write `addTail(head, add)` for a non-empty list: walk to the tail, link `add` after it, and return `head` (the head doesn't change).

```hint
`Node current = head;`, then `while (current.next != null)` move forward. After the loop, `current.next = add;`.
```


```test
givenList("h", [1, 2]);
also("Node r = addTail(h, new Node(3));");
checkList("h", [1, 2, 3]);
check("r == h", true, "`addTail` should return the same head it was given.");
givenList("h", [5]);
checkList("addTail(h, new Node(6)); h", [5, 6]);
```

### Step 2
Now handle the empty list. If `head` is `null`, there's no tail to walk to: the new node becomes the whole list, so return it.

```hint
Before the walk: `if (head == null) { return add; }`.
```


```test
checkList("addTail(null, new Node(7))", [7]);
checkList("Node h = null; h = addTail(h, new Node(1)); h = addTail(h, new Node(2)); h = addTail(h, new Node(3)); h", [1, 2, 3]);
```

:::key This is O(n)
Every `addTail` walks the whole list. In the next lesson you'll keep a reference to the tail, and adding at the end becomes O(1).
:::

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

    static Node addTail(Node head, Node add) {
        // Step 2: handle an empty list

        // Step 1: walk to the tail, then link it to add

        return head;
    }

    public static void main(String[] args) {
        Node head = new Node(1, new Node(2));
        head = addTail(head, new Node(3));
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

    static Node addTail(Node head, Node add) {
        if (head == null) {
            return add;
        }
        Node current = head;
        while (current.next != null) {
            current = current.next;
        }
        current.next = add;
        return head;
    }

    public static void main(String[] args) {
        Node head = new Node(1, new Node(2));
        head = addTail(head, new Node(3));
    }
}
```

## Exercise: Insert in the middle
id: c2-insert
viz: ll

To insert a new node after an existing node `prev`:

1. Link the new node to whatever comes after `prev`: `add.next = prev.next`
2. Link `prev` to the new node: `prev.next = add`

Order matters here too. The starter code does these two lines the wrong way round. Run it and look at the diagram: node 3 is gone, and the new node points to itself!

### Step 1
Fix `insertAfter(prev, add)` so it inserts the new node correctly.

```hint
Swap the two lines. `add.next` has to take `prev.next` while it still refers to the rest of the list.
```


```test
givenList("h", [1, 3]);
checkList("insertAfter(h, new Node(2)); h", [1, 2, 3]);
givenList("h", [1]);
checkList("insertAfter(h, new Node(2)); h", [1, 2]);
```

### Step 2
Write `insertAt(head, index, add)`. Insert `add` so it ends up at position `index`, and return the head. Index 0 means a new head. For any other index, walk to the node at `index - 1` and call `insertAfter` on it. You can assume `index` is between 0 and the length of the list.

```hint
For index 0: `add.next = head; return add;`. Otherwise walk `index - 1` steps from the head, call `insertAfter(current, add);`, and return `head`.
```


```test
const ins = (list, i, v, want) => { givenList("h", list); checkList(`h = insertAt(h, ${i}, new Node(${v})); h`, want); };
ins([10, 30], 1, 20, [10, 20, 30]);
ins([10, 20, 30], 0, 5, [5, 10, 20, 30]);
ins([5, 10, 20, 30], 4, 40, [5, 10, 20, 30, 40]);
ins([], 0, 1, [1]);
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

    static void insertAfter(Node prev, Node add) {
        prev.next = add;        // these two lines are in the wrong order
        add.next = prev.next;
    }

    static Node insertAt(Node head, int index, Node add) {
        // Step 2
        return head;
    }

    public static void main(String[] args) {
        Node head = new Node(1, new Node(3));
        insertAfter(head, new Node(2));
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

    static void insertAfter(Node prev, Node add) {
        add.next = prev.next;
        prev.next = add;
    }

    static Node insertAt(Node head, int index, Node add) {
        if (index == 0) {
            add.next = head;
            return add;
        }
        Node current = head;
        for (int k = 0; k < index - 1; k++) {
            current = current.next;
        }
        insertAfter(current, add);
        return head;
    }

    public static void main(String[] args) {
        Node head = new Node(1, new Node(3));
        insertAfter(head, new Node(2));
    }
}
```

# Lesson: A linked list class

Keep the head and tail together in one object, so every method can update them, and adding at the end becomes O(1).

## Exercise: Head and tail
id: c2-ll-add
viz: ll

Passing `head` around and returning a new one gets clumsy. A real linked list wraps its references in a class. Well-written linked lists also keep a reference to the **tail**, because that turns adding at the end from O(n) into O(1):

```pseudo
tail.next ← add
tail ← add
```

The tricky part is the **empty list**. Head and tail are both `null`, so there's no tail to link from: adding the first node must set *both* head and tail to it.

```java
class LinkedList {
    Node head;
    Node tail;
}
```

### Step 1
Write `addTail(add)`. If the list is empty, the new node becomes both head and tail. Otherwise, link the tail to it and make it the new tail. No loops: this should be O(1).

```hint
`if (head == null) { head = add; tail = add; }`, and in the `else`: `tail.next = add;`, then `tail = add;`.
```


```test
expect(!hasLoop("LinkedList.addTail"), "`addTail` shouldn't need a loop. Use `tail`.");
given("LinkedList list = new LinkedList(); list.addTail(new Node(\"A\"));");
checkList("list.head", ["A"]);
check("list.head == list.tail", true, "After adding to an empty list, `head` and `tail` should both be the new node.");
also("list.addTail(new Node(\"B\")); list.addTail(new Node(\"C\"));");
checkList("list.head", ["A", "B", "C"]);
check("list.tail.data", "C");
```

### Step 2
Write `addHead(add)`. Same empty-list case. Otherwise link the new node to the head and make it the new head.

```hint
In the `else`: `add.next = head;`, then `head = add;`.
```


```test
given("LinkedList list = new LinkedList(); list.addHead(new Node(\"B\"));");
checkList("list.head", ["B"]);
check("list.head == list.tail", true, "After `addHead` on an empty list, `head` and `tail` should both be the new node.");
also("list.addHead(new Node(\"A\")); list.addTail(new Node(\"C\"));");
checkList("list.head", ["A", "B", "C"]);
check("list.tail.data", "C");
```

```starter
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class LinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        // Step 1

    }

    void addHead(Node add) {
        // Step 2

    }
}

public class Main {
    public static void main(String[] args) {
        LinkedList list = new LinkedList();
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.addHead(new Node("A"));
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

class LinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
    }

    void addHead(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            add.next = head;
            head = add;
        }
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedList list = new LinkedList();
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.addHead(new Node("A"));
    }
}
```

## Exercise: Remove the head: three cases
id: c2-ll-remove-head
viz: ll

Removing the head takes three steps:

1. Save a reference to the old head: `Node result = head;`
2. Move the head to the next node: `head = head.next;`
3. Unlink the old head from the list: `result.next = null;`

The list works without step 3, but it's good practice: a removed node shouldn't keep pointing into a list it's no longer part of.

There are three cases to handle:

- **2 or more nodes**: head and tail are different nodes. The three steps above are all you need.
- **Exactly 1 node**: head and tail are the *same* node. After removing it the list is empty, so set *both* to `null`.
- **No nodes**: there's nothing to remove. Return `null`.

Forgetting the one-node case is a classic bug: the head becomes `null`, but the tail still refers to the node you removed.

### Step 1
Write `removeHead()` for a list with 2 or more nodes: save the old head, move the head forward, unlink the old node, and return it.

```hint
`Node result = head;`, `head = head.next;`, `result.next = null;`, `return result;`.
```


```test
given("LinkedList list = new LinkedList(); list.addTail(new Node(\"A\")); list.addTail(new Node(\"B\")); list.addTail(new Node(\"C\")); Node gone = list.removeHead();", "calling `removeHead()` on \"A\" → \"B\" → \"C\"");
check("gone != null && gone.data.equals(\"A\")", true, "`removeHead()` on \"A\" → \"B\" → \"C\" should return the node \"A\".");
checkList("list.head", ["B", "C"]);
check("gone.next", null, "Unlink the removed node: set its `next` to `null`.");
check("list.tail.data", "C", "The tail shouldn't change.");
```

### Step 2
Handle exactly one node: when `head` and `tail` are the same node, set both to `null`.

```hint
`if (head == tail)`: save the node, set `head = null;` and `tail = null;`, and return the node.
```


```test
given("LinkedList list = new LinkedList(); list.addTail(new Node(\"A\")); Node gone = list.removeHead();", "calling `removeHead()` on a list that holds just \"A\"");
check("gone != null && gone.data.equals(\"A\")", true, "Removing the only node should return that node.");
check("list.head == null && list.tail == null", true, "After removing the only node, `head` and `tail` should both be `null`.");
```

### Step 3
Handle the empty list: return `null` without crashing.

```hint
This check has to come first: `if (head == null) { return null; }`.
```


```test
check("LinkedList list = new LinkedList(); list.removeHead()", null);
check("LinkedList list = new LinkedList(); list.addTail(new Node(\"A\")); list.addTail(new Node(\"B\")); list.removeHead(); list.removeHead(); list.head == null && list.tail == null && list.removeHead() == null", true, "Removing every node and then once more should leave an empty list and return `null`.");
```

```starter
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class LinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
    }

    Node removeHead() {
        // Step 3: empty list

        // Step 2: exactly one node

        // Step 1: two or more nodes

        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedList list = new LinkedList();
        list.addTail(new Node("A"));
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.removeHead();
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

class LinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
    }

    Node removeHead() {
        if (head == null) {
            return null;
        }
        Node result = head;
        if (head == tail) {
            head = null;
            tail = null;
        } else {
            head = head.next;
            result.next = null;
        }
        return result;
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedList list = new LinkedList();
        list.addTail(new Node("A"));
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.removeHead();
    }
}
```

## Exercise: Remove the tail
id: c2-ll-remove-tail
viz: ll

With a tail reference we can *find* the last node instantly. But after removing it, the **second-to-last** node becomes the new tail, and in a singly linked list nodes only point forward. The only way to find the node before the tail is to walk from the head:

```pseudo
current ← head
while current.next ≠ tail
    current ← current.next
// current is second-to-last now
```

So in a singly linked list, removing the tail is **O(n)**, even with a tail reference.

### Step 1
Write `removeTail()` for a list with 2 or more nodes. Find the second-to-last node, make it the tail, set its `next` to `null`, and return the old tail.

```hint
After the walk, save the old tail with `Node result = tail;`. Then `current.next = null;`, `tail = current;`, and return `result`.
```


```test
given("LinkedList list = new LinkedList(); list.addTail(new Node(\"A\")); list.addTail(new Node(\"B\")); list.addTail(new Node(\"C\")); Node gone = list.removeTail();", "calling `removeTail()` on \"A\" → \"B\" → \"C\"");
check("gone != null && gone.data.equals(\"C\")", true, "`removeTail()` on \"A\" → \"B\" → \"C\" should return the node \"C\".");
checkList("list.head", ["A", "B"]);
check("list.tail.data", "B");
also("list.removeTail();", "removing the tail once more");
checkList("list.head", ["A"]);
check("list.head == list.tail", true, "With one node left, it should be both `head` and `tail`.");
```

### Step 2
Handle one node (set both `head` and `tail` to `null`) and the empty list (return `null`), as you did for `removeHead`.

```hint
First `if (head == null)`, then `if (head == tail)`. Both have to come before the walk.
```


```test
check("LinkedList list = new LinkedList(); list.removeTail()", null);
given("LinkedList list = new LinkedList(); list.addTail(new Node(\"A\")); Node gone = list.removeTail();", "calling `removeTail()` on a list that holds just \"A\"");
check("gone != null && gone.data.equals(\"A\") && list.head == null && list.tail == null", true, "Removing the only node should return it and leave `head` and `tail` as `null`.");
```

```starter
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class LinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
    }

    Node removeTail() {
        // Step 2: empty list and one node

        // Step 1: walk to the second-to-last node

        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedList list = new LinkedList();
        list.addTail(new Node("A"));
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.removeTail();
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

class LinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
    }

    Node removeTail() {
        if (head == null) {
            return null;
        }
        Node result = tail;
        if (head == tail) {
            head = null;
            tail = null;
            return result;
        }
        Node current = head;
        while (current.next != tail) {
            current = current.next;
        }
        current.next = null;
        tail = current;
        return result;
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedList list = new LinkedList();
        list.addTail(new Node("A"));
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.removeTail();
    }
}
```

# Lesson: Doubly linked lists

Give every node a second link, pointing back, and removing from either end becomes O(1).

## Exercise: Two-way links
id: c2-dll-add
viz: ll

In a **doubly linked list**, each node has two links: `next` points forward and `prev` points back. That costs one extra reference per node, but you can walk in both directions, and (next exercise) removing the tail becomes O(1).

```java
class Node {
    String data;
    Node prev;
    Node next;
}
```

Adding at the head now takes three steps:

1. Link the new node to the head: `add.next = head;`
2. Link the head back to the new node: `head.prev = add;`
3. Make the new node the head: `head = add;`

Adding at the tail is the mirror image: `tail.next = add;`, then `add.prev = tail;`, then `tail = add;`. And, as before, the empty list needs its own case.

### Step 1
Write `addTail(add)` in `DoublyLinkedList`.

```hint
Start with the empty case, like before. In the `else`, link both ways: `tail.next = add;` and `add.prev = tail;`, then move the tail.
```


```test
given("DoublyLinkedList list = new DoublyLinkedList(); list.addTail(new Node(\"A\")); list.addTail(new Node(\"B\")); list.addTail(new Node(\"C\"));", "using `addTail` with \"A\", \"B\" and \"C\"");
checkList("list.head", ["A", "B", "C"]);
checkList("list.tail", ["C", "B", "A"], "prev");
```

### Step 2
Write `addHead(add)`.

```hint
In the `else`: `add.next = head;`, `head.prev = add;`, `head = add;`.
```


```test
given("DoublyLinkedList list = new DoublyLinkedList(); list.addHead(new Node(\"B\"));");
checkList("list.head", ["B"]);
check("list.head == list.tail", true, "After `addHead` on an empty list, `head` and `tail` should both be the new node.");
also("list.addHead(new Node(\"A\")); list.addTail(new Node(\"C\"));");
checkList("list.head", ["A", "B", "C"]);
checkList("list.tail", ["C", "B", "A"], "prev");
```

```starter
class Node {
    String data;
    Node prev;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class DoublyLinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        // Step 1

    }

    void addHead(Node add) {
        // Step 2

    }
}

public class Main {
    public static void main(String[] args) {
        DoublyLinkedList list = new DoublyLinkedList();
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.addHead(new Node("A"));
    }
}
```

```solution
class Node {
    String data;
    Node prev;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class DoublyLinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            add.prev = tail;
            tail = add;
        }
    }

    void addHead(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            add.next = head;
            head.prev = add;
            head = add;
        }
    }
}

public class Main {
    public static void main(String[] args) {
        DoublyLinkedList list = new DoublyLinkedList();
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.addHead(new Node("A"));
    }
}
```

## Exercise: O(1) removal at both ends
id: c2-dll-remove
viz: ll

Removing the head of a doubly linked list:

```pseudo
result ← head
head ← head.next
head.prev ← null
result.next ← null
```

Removing the tail is the mirror image, and this is where `prev` pays off:

```pseudo
result ← tail
tail ← tail.prev   // no walk needed!
tail.next ← null
result.prev ← null
```

There's no loop anywhere, so both are **O(1)**. The one-node and empty cases still need care: with one node, `head.next` is `null`, so `head.prev ← null` would crash.

### Step 1
Write `removeHead()`. It returns the removed node, or `null` if the list is empty. Handle the one-node case.

```hint
The same three cases as before: empty, `head == tail`, and the general one, where you also set `head.prev = null;` after moving the head.
```


```test
const make = "DoublyLinkedList list = new DoublyLinkedList(); list.addTail(new Node(\"A\")); list.addTail(new Node(\"B\")); list.addTail(new Node(\"C\"));";
given(make + " Node gone = list.removeHead();", "calling `removeHead()` on \"A\" ⇄ \"B\" ⇄ \"C\"");
check("gone != null && gone.data.equals(\"A\")", true, "`removeHead()` on \"A\" ⇄ \"B\" ⇄ \"C\" should return the node \"A\".");
checkList("list.head", ["B", "C"]);
checkList("list.tail", ["C", "B"], "prev");
check("gone.next", null, "Unlink the removed node: set its `next` to `null`.");
check("new DoublyLinkedList().removeHead()", null);
given("DoublyLinkedList list = new DoublyLinkedList(); list.addTail(new Node(\"A\")); Node gone = list.removeHead();", "calling `removeHead()` on a list that holds just \"A\"");
check("gone != null && list.head == null && list.tail == null", true, "Removing the only node should return it and leave `head` and `tail` as `null`.");
```

### Step 2
Write `removeTail()` the same way, without any loops.

```hint
Mirror `removeHead`: `tail = tail.prev;`, `tail.next = null;`, `result.prev = null;`.
```


```test
expect(!hasLoop("DoublyLinkedList.removeTail"), "`removeTail` shouldn't need a loop. Use `tail.prev`.");
given("DoublyLinkedList list = new DoublyLinkedList(); list.addTail(new Node(\"A\")); list.addTail(new Node(\"B\")); list.addTail(new Node(\"C\")); Node gone = list.removeTail();", "calling `removeTail()` on \"A\" ⇄ \"B\" ⇄ \"C\"");
check("gone != null && gone.data.equals(\"C\")", true, "`removeTail()` on \"A\" ⇄ \"B\" ⇄ \"C\" should return the node \"C\".");
checkList("list.head", ["A", "B"]);
checkList("list.tail", ["B", "A"], "prev");
check("gone.prev", null, "Unlink the removed node: set its `prev` to `null`.");
check("new DoublyLinkedList().removeTail()", null);
given("DoublyLinkedList list = new DoublyLinkedList(); list.addTail(new Node(\"A\")); Node gone = list.removeTail();", "calling `removeTail()` on a list that holds just \"A\"");
check("gone != null && list.head == null && list.tail == null", true, "Removing the only node should return it and leave `head` and `tail` as `null`.");
```

```starter
class Node {
    String data;
    Node prev;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class DoublyLinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            add.prev = tail;
            tail = add;
        }
    }

    Node removeHead() {
        // Step 1
        return null;
    }

    Node removeTail() {
        // Step 2
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        DoublyLinkedList list = new DoublyLinkedList();
        list.addTail(new Node("A"));
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.addTail(new Node("D"));
        list.removeHead();
        list.removeTail();
    }
}
```

```solution
class Node {
    String data;
    Node prev;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class DoublyLinkedList {
    Node head;
    Node tail;

    void addTail(Node add) {
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            add.prev = tail;
            tail = add;
        }
    }

    Node removeHead() {
        if (head == null) {
            return null;
        }
        Node result = head;
        if (head == tail) {
            head = null;
            tail = null;
        } else {
            head = head.next;
            head.prev = null;
            result.next = null;
        }
        return result;
    }

    Node removeTail() {
        if (head == null) {
            return null;
        }
        Node result = tail;
        if (head == tail) {
            head = null;
            tail = null;
        } else {
            tail = tail.prev;
            tail.next = null;
            result.prev = null;
        }
        return result;
    }
}

public class Main {
    public static void main(String[] args) {
        DoublyLinkedList list = new DoublyLinkedList();
        list.addTail(new Node("A"));
        list.addTail(new Node("B"));
        list.addTail(new Node("C"));
        list.addTail(new Node("D"));
        list.removeHead();
        list.removeTail();
    }
}
```

## Quiz: Arrays vs. linked lists
id: c2-quiz-compare

This table sums up the chapter. Use it, and what you built, to answer the questions.

| Operation | Dynamic array | Singly linked list | Doubly linked list |
|---|---|---|---|
| Get item i | O(1) | O(n) | O(n) |
| Insert at a random position | O(n) | O(n) | O(n) |
| Add first | O(n) | O(1) | O(1) |
| Add last | O(n) | O(1) | O(1) |
| Remove first | O(n) | O(1) | O(1) |
| Remove last | O(n) | O(n) | O(1) |
| Extra storage | O(1) | O(n) | O(n) |

(The linked lists keep a tail reference.)

### Question
Why is getting item i O(1) in an array but O(n) in a linked list?
- [x] The array calculates the address; the linked list has to walk i nodes from the head
- [ ] Arrays are sorted and linked lists aren't
- [ ] Linked lists store their items in reverse
- [ ] Arrays use less memory per item
> `start + index × element_size` is one calculation. A linked list has no formula: you follow links.

### Question
A singly linked list keeps both a head and a tail reference. Why is removing the last item still O(n)?
- [ ] Because the tail reference has to be recomputed with a formula
- [x] Because you have to walk from the head to find the second-to-last node
- [ ] Because every node has to be copied
- [ ] It isn't: it's O(1)
> Nodes only point forward, so the node before the tail can only be found by walking the list.

### Question
What does the `prev` link buy you in a doubly linked list?
- [ ] O(1) access to item i
- [ ] Less memory per node
- [x] O(1) removal of the last item
- [ ] Automatic sorting
> `tail.prev` is the new tail, so there's no walk.

### Question
What is the Big-O of this loop over a linked list with n nodes?

```java
int total = 0;
for (int i = 0; i < n; i++) {
    total += get(head, i).data;
}
```
- [ ] O(n)
- [x] O(n²)
- [ ] O(log n)
- [ ] O(1)
> Each `get` walks up to n nodes, and it's called n times. One traversal (or an iterator) does it in O(n).

### Question
Why does a linked list need O(n) extra storage, while an array needs only O(1)?
- [ ] Linked lists store every item twice
- [x] Every node stores a reference to the next node (8 bytes each on a 64-bit system)
- [ ] Arrays compress their data
- [ ] Linked lists keep a copy of the array
> An array's positions are calculated. A linked list stores its links, one (or two) per node.

### Question
A circular array has capacity 8 and `start` = 6. Which actual index holds logical item 3?
- [ ] 9
- [ ] 3
- [x] 1
- [ ] 6
> (3 + 6) % 8 = 1. The array wrapped around.

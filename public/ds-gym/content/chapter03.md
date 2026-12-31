---
chapter: 3
title: Stacks and Queues
---

A stack and a queue are both lists that only let you in and out at certain ends. That restriction is exactly what makes them useful. In this chapter you'll learn what an abstract data type is, build stacks and queues on arrays and linked lists, and then put stacks to work checking brackets, matching HTML tags and evaluating arithmetic.

# Lesson: Abstract data types

An abstract data type says *what* a type does. A data structure is *how* it does it.

## Exercise: An ADT is a promise
id: c3-adt

An **abstract data type** (ADT) is defined by what it promises, not by how it's built. An ADT specifies three things:

1. the **values** it can hold
2. the **operations** you can call on it
3. the **errors** each operation can cause

The code that uses an ADT (the *client*) only ever calls the operations. It never looks inside. That separation is the point: you can swap the data structure underneath without breaking any client code.

Here's an example, a cheese trader. This is its interface. Notice that it says nothing about arrays or anything else inside:

| Operation | Returns | What it does |
|---|---|---|
| `buy(name, count)` | order number | buy `count` of a cheese and pay for it |
| `sell(name, count)` | order number | sell `count` of a cheese you have |
| `balance()` | funds | how much money the trader has |

And these are its error conditions: a cheese that doesn't exist, selling cheese you don't have, and a count that isn't greater than 0.

Inside, the cheese at index `i` has the name `names[i]`, the price `prices[i]` and the stock `stock[i]`. The helper `find(name)` gives you that index, or `-1` if there's no such cheese.

:::tip Exceptions
`throw new IllegalArgumentException("No such cheese");` stops the method right there and reports the problem to whoever called it. The caller can deal with it in a `try { … } catch (IllegalArgumentException e) { … }`, as `main` does here.
:::

### Step 1
Errors first. In `buy`, throw an `IllegalArgumentException` if there's no cheese called `name`, or if `count` isn't greater than 0. Check before changing anything.

```hint
`int i = find(name);`, then `if (i == -1) { throw new IllegalArgumentException("No such cheese"); }`. Do the same for `count <= 0`.
```


```test
throws("CheeseTrader t = new CheeseTrader(100); t.buy(\"feta\", 2)", "IllegalArgumentException");
throws("CheeseTrader t = new CheeseTrader(100); t.buy(\"brie\", 0)", "IllegalArgumentException");
throws("CheeseTrader t = new CheeseTrader(100); t.buy(\"brie\", -3)", "IllegalArgumentException");
```

### Step 2
Now the normal case. `buy` should take `prices[i] * count` from `funds`, add `count` to `stock[i]`, and return a new order number from `newOrder()`.

```hint
After the checks: `funds -= prices[i] * count;`, `stock[i] += count;`, `return newOrder();`.
```


```test
given("CheeseTrader t = new CheeseTrader(100); int first = t.buy(\"brie\", 2); int second = t.buy(\"gouda\", 5);", "buying 2 brie at 6 and 5 gouda at 4, starting with 100 in funds");
expect(call("first") === 1 && call("second") === 2, `Order numbers should count up from 1. The first two \`buy\` calls returned ${call("first")} and ${call("second")}. Use \`newOrder()\`.`);
check("t.balance()", 68);
check("t.stock", [2, 5, 0]);
also("t.buy(\"brie\", 1);", "buying 1 more brie");
check("t.stock", [3, 5, 0]);
```

### Step 3
Write `sell(name, count)`. It throws an `IllegalArgumentException` for an unknown cheese, a count that isn't greater than 0, or a count bigger than what's in stock. Otherwise it adds `prices[i] * count` to the funds (a very generous trader: no profit), takes the cheese out of stock and returns a new order number.

```hint
The same shape as `buy`, with one extra check: `if (count > stock[i])`. Then `funds +=` and `stock[i] -=`.
```


```test
given("CheeseTrader t = new CheeseTrader(100); t.buy(\"cheddar\", 4);", "buying 4 cheddar");
throws("t.sell(\"cheddar\", 5)", "IllegalArgumentException");
throws("t.sell(\"brie\", 1)", "IllegalArgumentException");
throws("t.sell(\"feta\", 1)", "IllegalArgumentException");
throws("t.sell(\"cheddar\", 0)", "IllegalArgumentException");
expect(call("t.balance()") === 88 && call("t.stock")[2] === 4, "A `sell` that throws an exception shouldn't change the funds or the stock.");
check("t.sell(\"cheddar\", 3)", 2);
check("t.balance()", 97);
check("t.stock", [0, 0, 1]);
```

```starter
class CheeseTrader {
    String[] names = {"brie", "gouda", "cheddar"};
    int[] prices = {6, 4, 3};
    int[] stock = {0, 0, 0};    // how many of each we have
    int funds;
    int lastOrder = 0;

    CheeseTrader(int funds) {
        this.funds = funds;
    }

    // The index of a cheese, or -1 if there isn't one with that name
    int find(String name) {
        for (int i = 0; i < names.length; i++) {
            if (names[i].equals(name)) {
                return i;
            }
        }
        return -1;
    }

    // Hands out order numbers 1, 2, 3, ...
    int newOrder() {
        lastOrder++;
        return lastOrder;
    }

    int buy(String name, int count) {
        // Step 1: throw an exception for an unknown cheese or a count <= 0

        // Step 2: pay, add to stock, return an order number
        return 0;
    }

    int sell(String name, int count) {
        // Step 3
        return 0;
    }

    int balance() {
        return funds;
    }
}

public class Main {
    public static void main(String[] args) {
        CheeseTrader trader = new CheeseTrader(100);
        System.out.println("order " + trader.buy("brie", 2));
        System.out.println("order " + trader.buy("gouda", 5));
        System.out.println("order " + trader.sell("brie", 1));
        System.out.println("balance: " + trader.balance());
        try {
            trader.sell("feta", 1);
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
```

```solution
class CheeseTrader {
    String[] names = {"brie", "gouda", "cheddar"};
    int[] prices = {6, 4, 3};
    int[] stock = {0, 0, 0};    // how many of each we have
    int funds;
    int lastOrder = 0;

    CheeseTrader(int funds) {
        this.funds = funds;
    }

    // The index of a cheese, or -1 if there isn't one with that name
    int find(String name) {
        for (int i = 0; i < names.length; i++) {
            if (names[i].equals(name)) {
                return i;
            }
        }
        return -1;
    }

    // Hands out order numbers 1, 2, 3, ...
    int newOrder() {
        lastOrder++;
        return lastOrder;
    }

    int buy(String name, int count) {
        int i = find(name);
        if (i == -1) {
            throw new IllegalArgumentException("No such cheese");
        }
        if (count <= 0) {
            throw new IllegalArgumentException("The count must be more than 0");
        }
        funds -= prices[i] * count;
        stock[i] += count;
        return newOrder();
    }

    int sell(String name, int count) {
        int i = find(name);
        if (i == -1) {
            throw new IllegalArgumentException("No such cheese");
        }
        if (count <= 0) {
            throw new IllegalArgumentException("The count must be more than 0");
        }
        if (count > stock[i]) {
            throw new IllegalArgumentException("Not enough in stock");
        }
        funds += prices[i] * count;
        stock[i] -= count;
        return newOrder();
    }

    int balance() {
        return funds;
    }
}

public class Main {
    public static void main(String[] args) {
        CheeseTrader trader = new CheeseTrader(100);
        System.out.println("order " + trader.buy("brie", 2));
        System.out.println("order " + trader.buy("gouda", 5));
        System.out.println("order " + trader.sell("brie", 1));
        System.out.println("balance: " + trader.balance());
        try {
            trader.sell("feta", 1);
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
```

## Quiz: ADTs and data structures
id: c3-quiz-adt

Check that the difference between an ADT and a data structure is clear before we build some.

### Question
Which three things does an abstract data type specify?
- [ ] The programming language, the class name and the file it's in
- [x] Its possible values, its operations, and the errors those operations can cause
- [ ] Whether it uses an array or a linked list, and how big it is
- [ ] Its Big-O, its memory use and its loops
> How it's stored isn't part of an ADT. That's the data structure's job.

### Question
A program uses a stack only through `push`, `pop` and `peek`. You change the stack's insides from an array to a linked list, and the operations behave the same. What has to change in the client code?
- [x] Nothing
- [ ] Every call to `push`
- [ ] Every loop that uses the stack
- [ ] The client now has to follow the `next` links itself
> That's the payoff of an ADT: clients depend on the operations, not on how they're implemented.

### Question
Is a linked list an ADT or a data structure?
- [ ] An ADT, because it has operations
- [x] A data structure: it's one way to implement ADTs like a list, a stack or a queue
- [ ] Neither
- [ ] Both, and the two words mean the same thing
> A linked list describes *how* items are stored: in nodes joined by links. A stack is an ADT that a linked list can implement.

### Question
`sell("brie", 0)` throws an `IllegalArgumentException`. Which part of the ADT's specification covers that?
- [ ] Its values
- [ ] Its operations
- [x] Its error conditions
- [ ] Its data structure
> "Count is not greater than 0" is one of the error conditions listed in the specification.

# Lesson: Stacks

A stack only lets you touch the top. The last thing in is the first thing out.

## Exercise: A stack in an array
id: c3-array-stack
viz: array

A **stack** is like a stack of plates: you can only add a plate to the top, or take the top one off. That gives **last-in, first-out** (LIFO) order. Its interface:

| Operation | What it does |
|---|---|
| `push(item)` | put `item` on top, covering the rest |
| `pop()` | remove the top item and return it |
| `peek()` | return the top item without removing it |
| `isEmpty()` | `true` if there are no items |
| `size()` | how many items there are |

`pop` and `peek` can't work on an empty stack, so that's an error condition. In Java we report it with `throw new RuntimeException("The stack is empty")`.

A **fixed-capacity array** is a great fit: keep a `count`, and the top item is always at index `count - 1`. Pushing and popping only touch the end, so both are O(1). When the array is full, the simplest option is to throw an exception too:

```pseudo
PUSH(item)
    if count = capacity
        error "The stack is full"
    items[count] ← item
    count ← count + 1

POP()
    if count = 0
        error "The stack is empty"
    count ← count - 1
    item ← items[count]
    items[count] ← null
    return item
```

### Step 1
Write `isEmpty`, `size` and `push`. When the stack is full, `push` should `throw new RuntimeException("The stack is full")`.

```hint
In `push`: check `count == items.length` first. Then `items[count] = item;` and `count++;`.
```


```test
check("new ArrayStack(3).isEmpty()", true);
check("new ArrayStack(3).size()", 0);
given("ArrayStack s = new ArrayStack(3); s.push(\"A\"); s.push(\"B\");");
check("s.items", ["A", "B", null]);
check("s.count", 2);
check("s.size()", 2);
check("s.isEmpty()", false);
also("s.push(\"C\");");
throws("s.push(\"D\")", "RuntimeException");
expect(call("s.items").join() === "A,B,C" && call("s.count") === 3, "A push that fails shouldn't change the stack.");
```

### Step 2
Write `pop`. Throw a `RuntimeException` with the message `"The stack is empty"` if there's nothing on the stack. Otherwise move `count` back, take the item, set its slot back to `null`, and return it.

```hint
After `count--;`, the top item is `items[count]`. Save it in a variable, set `items[count] = null;`, and return the variable.
```


```test
throws("new ArrayStack(3).pop()", "RuntimeException");
given("ArrayStack s = new ArrayStack(3); s.push(\"A\"); s.push(\"B\"); s.push(\"C\"); String one = s.pop(); String two = s.pop();", "pushing \"A\", \"B\", \"C\" and popping twice");
expect(call("one") === "C" && call("two") === "B", `Push "A", "B", "C", then pop twice: you should get "C", then "B" (last in, first out). Got ${show(raw("one"))}, then ${show(raw("two"))}.`);
check("s.count", 1);
check("s.items", ["A", null, null]);
also("s.push(\"D\");");
check("s.pop()", "D");
check("s.pop()", "A");
check("s.isEmpty()", true);
```

### Step 3
Write `peek`: return the top item without removing it. Throw the same exception if the stack is empty.

```hint
The top item is `items[count - 1]`. Don't change `count`.
```


```test
throws("new ArrayStack(2).peek()", "RuntimeException");
given("ArrayStack s = new ArrayStack(2); s.push(\"A\"); s.push(\"B\");");
check("s.peek()", "B");
check("s.peek()", "B", "Calling `peek()` twice should give the same item.");
check("s.size()", 2);
```

```starter
class ArrayStack {
    String[] items;
    int count = 0;

    ArrayStack(int capacity) {
        items = new String[capacity];
    }

    boolean isEmpty() {
        // Step 1
        return false;
    }

    int size() {
        // Step 1
        return -1;
    }

    void push(String item) {
        // Step 1

    }

    String pop() {
        // Step 2
        return null;
    }

    String peek() {
        // Step 3
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        ArrayStack plates = new ArrayStack(5);
        plates.push("red");
        plates.push("green");
        plates.push("blue");
        plates.pop();
    }
}
```

```solution
class ArrayStack {
    String[] items;
    int count = 0;

    ArrayStack(int capacity) {
        items = new String[capacity];
    }

    boolean isEmpty() {
        return count == 0;
    }

    int size() {
        return count;
    }

    void push(String item) {
        if (count == items.length) {
            throw new RuntimeException("The stack is full");
        }
        items[count] = item;
        count++;
    }

    String pop() {
        if (count == 0) {
            throw new RuntimeException("The stack is empty");
        }
        count--;
        String item = items[count];
        items[count] = null;
        return item;
    }

    String peek() {
        if (count == 0) {
            throw new RuntimeException("The stack is empty");
        }
        return items[count - 1];
    }
}

public class Main {
    public static void main(String[] args) {
        ArrayStack plates = new ArrayStack(5);
        plates.push("red");
        plates.push("green");
        plates.push("blue");
        plates.pop();
    }
}
```

## Exercise: When the stack is full
id: c3-history
viz: array

Throwing an exception isn't the only option when a fixed-size stack fills up. A second option: **discard the bottom item** to make room. Your browser's history works this way. It only remembers so many pages, and when it's full the oldest one is forgotten.

The bottom of the stack is index 0, so discarding it means shifting every other item down one slot. That's O(n), the price of this choice. (A circular array, from the last chapter, would make it O(1).)

Pushing when there's room is the same as before, so that part is done for you.

### Step 1
Finish `visit(url)` for when the history is full: remember the oldest page (index 0), shift every item down one slot, put `url` in the top slot, and return the page you discarded. Write the shifting loop yourself.

```hint
Save `items[0]` first. Then `for (int i = 1; i < items.length; i++)` do `items[i - 1] = items[i];`. The new page goes at `items.length - 1`, and `count` doesn't change.
```


```test
forbid("System.arraycopy", "Arrays");
given("BrowserHistory h = new BrowserHistory(3); h.visit(\"a.com\"); h.visit(\"b.com\"); h.visit(\"c.com\"); String gone = h.visit(\"d.com\");", "visiting a.com, b.com, c.com and d.com with room for 3 pages");
check("gone", "a.com", `A 4th visit to a full history with room for 3 should discard the oldest page, "a.com", and return it. Got ${show(raw("gone"))}.`);
check("h.items", ["b.com", "c.com", "d.com"]);
check("h.count", 3);
check("h.visit(\"e.com\")", "b.com");
check("h.items", ["c.com", "d.com", "e.com"]);
```

### Step 2
Write `back()`: pop and return the most recent page. A browser's back button just does nothing when there's no history, so return `null` (no exception) when it's empty. Clear the slot you pop from.

```hint
It's the same `pop` as before, except that the empty case is `return null;`.
```


```test
check("new BrowserHistory(2).back()", null);
given("BrowserHistory h = new BrowserHistory(2); h.visit(\"a\"); h.visit(\"b\"); h.visit(\"c\");", "visiting a, b and c with room for 2 pages");
check("h.back()", "c");
check("h.back()", "b");
check("h.back()", null, "After going back past the oldest page that's still remembered, `back()` should return `null`.");
check("h.items", [null, null]);
check("h.count", 0);
```

```starter
class BrowserHistory {
    String[] items;
    int count = 0;

    BrowserHistory(int capacity) {
        items = new String[capacity];
    }

    // Returns the page that was discarded, or null if there was room
    String visit(String url) {
        if (count < items.length) {    // there's room: an ordinary push
            items[count] = url;
            count++;
            return null;
        }
        // Step 1: full. Discard the oldest page (the bottom, index 0),
        // shift everything down one slot, and put url on top.

        return null;
    }

    String back() {
        // Step 2
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        BrowserHistory history = new BrowserHistory(4);
        String[] pages = {"home", "news", "sports", "weather", "comics", "games"};
        for (String page : pages) {
            history.visit(page);
        }
        history.back();
    }
}
```

```solution
class BrowserHistory {
    String[] items;
    int count = 0;

    BrowserHistory(int capacity) {
        items = new String[capacity];
    }

    // Returns the page that was discarded, or null if there was room
    String visit(String url) {
        if (count < items.length) {    // there's room: an ordinary push
            items[count] = url;
            count++;
            return null;
        }
        String oldest = items[0];
        for (int i = 1; i < items.length; i++) {
            items[i - 1] = items[i];
        }
        items[items.length - 1] = url;
        return oldest;
    }

    String back() {
        if (count == 0) {
            return null;
        }
        count--;
        String url = items[count];
        items[count] = null;
        return url;
    }
}

public class Main {
    public static void main(String[] args) {
        BrowserHistory history = new BrowserHistory(4);
        String[] pages = {"home", "news", "sports", "weather", "comics", "games"};
        for (String page : pages) {
            history.visit(page);
        }
        history.back();
    }
}
```

## Exercise: A linked stack
id: c3-linked-stack
viz: ll

Arrays have a capacity. A **linked list** doesn't, and a stack only ever touches one end, which is exactly what a singly linked list does in O(1): the top of the stack is the head of the list.

- `push` is the last chapter's "add to the head".
- `pop` is "remove the head".

| Operation | Fixed array | Resizable array | Linked list |
|---|---|---|---|
| `push()` | O(1) | O(n) | O(1) |
| `pop()` | O(1) | O(n) | O(1) |
| `peek()` | O(1) | O(1) | O(1) |

(This resizable array grows or shrinks by one slot on every push and pop, which is why it's O(n).)

:::key Same ADT, different data structure
`ArrayStack` and `LinkedStack` have the same operations, so code that only calls `push`, `pop` and `peek` works with either one, unchanged. You could swap one for the other and no client would notice, except that the linked one never fills up.
:::

### Step 1
Write `push(item)`: make a new node that links to the current top, then make it the new top. Add 1 to `count`. No loops.

```hint
`Node add = new Node(item);`, `add.next = top;`, `top = add;`, `count++;`.
```


```test
expect(!hasLoop("LinkedStack.push"), "`push` shouldn't need a loop: it only touches the top.");
given("LinkedStack s = new LinkedStack(); s.push(\"A\"); s.push(\"B\"); s.push(\"C\");");
checkList("s.top", ["C", "B", "A"]);
check("s.size()", 3);
check("s.isEmpty()", false);
```

### Step 2
Write `pop` and `peek`. Both throw a `RuntimeException` on an empty stack. `pop` returns the top node's data and makes the next node the new top. Neither needs a loop.

```hint
In `pop`: save `top.data`, then `top = top.next;` and `count--;`, and return what you saved. `peek` just returns `top.data`.
```


```test
throws("new LinkedStack().pop()", "RuntimeException");
throws("new LinkedStack().peek()", "RuntimeException");
given("LinkedStack s = new LinkedStack(); s.push(\"A\"); s.push(\"B\"); s.push(\"C\");");
check("s.peek()", "C");
check("s.size()", 3);
check("s.pop()", "C");
check("s.pop()", "B");
check("s.pop()", "A");
check("s.top", null);
check("s.size()", 0);
expect(!hasLoop("LinkedStack.pop"), "`pop` shouldn't need a loop.");
```

```starter
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class LinkedStack {
    Node top;
    int count = 0;

    boolean isEmpty() {
        return top == null;
    }

    int size() {
        return count;
    }

    void push(String item) {
        // Step 1

    }

    String pop() {
        // Step 2
        return null;
    }

    String peek() {
        // Step 2
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedStack words = new LinkedStack();
        words.push("to");
        words.push("be");
        words.push("or");
        words.push("not");
        words.pop();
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

class LinkedStack {
    Node top;
    int count = 0;

    boolean isEmpty() {
        return top == null;
    }

    int size() {
        return count;
    }

    void push(String item) {
        Node add = new Node(item);
        add.next = top;
        top = add;
        count++;
    }

    String pop() {
        if (top == null) {
            throw new RuntimeException("The stack is empty");
        }
        String item = top.data;
        top = top.next;
        count--;
        return item;
    }

    String peek() {
        if (top == null) {
            throw new RuntimeException("The stack is empty");
        }
        return top.data;
    }
}

public class Main {
    public static void main(String[] args) {
        LinkedStack words = new LinkedStack();
        words.push("to");
        words.push("be");
        words.push("or");
        words.push("not");
        words.pop();
    }
}
```

# Lesson: Queues and deques

A queue is a line: first come, first served. A deque lets you in and out at both ends.

## Exercise: A linked queue
id: c3-linked-queue
viz: ll

A **queue** is a line at the grocery store. New items join at the **back**, and they leave from the **front** once everyone ahead of them has gone. That's **first-in, first-out** (FIFO).

| Operation | What it does |
|---|---|
| `enqueue(item)` | add `item` at the back |
| `dequeue()` | remove the front item and return it |
| `peek()` | return the front item without removing it |
| `isEmpty()`, `size()` | as for the stack |

A singly linked list with a head and a tail does both in O(1): the front is the head, so `dequeue` is "remove the head", and the back is the tail, so `enqueue` is "add to the tail".

| Operation | Fixed (circular) array | Resizable array | Linked list |
|---|---|---|---|
| `enqueue()` | O(1) | O(n) | O(1) |
| `dequeue()` | O(1) | O(n) | O(1) |
| `peek()` | O(1) | O(1) | O(1) |

Watch the two empty cases: the **first** `enqueue` sets both `head` and `tail`, and dequeuing the **last** item has to set both back to `null`.

### Step 1
Write `enqueue(item)`. If the queue is empty, the new node becomes both `head` and `tail`. Otherwise link the current tail to it and make it the new tail. Add 1 to `count`.

```hint
This is `addTail` from the last chapter: `if (head == null)` set both, `else` do `tail.next = add;` and `tail = add;`. Then `count++;`.
```


```test
expect(!hasLoop("Queue.enqueue"), "`enqueue` shouldn't need a loop. Use `tail`.");
given("Queue q = new Queue(); q.enqueue(\"A\");");
checkList("q.head", ["A"]);
check("q.head == q.tail", true, "After the first `enqueue`, `head` and `tail` should both be the new node.");
also("q.enqueue(\"B\"); q.enqueue(\"C\");");
checkList("q.head", ["A", "B", "C"]);
check("q.tail.data", "C");
check("q.size()", 3);
```

### Step 2
Write `dequeue` and `peek`. Both throw a `RuntimeException` on an empty queue. `dequeue` removes and returns the front item. If that empties the queue, set `tail` to `null` too.

```hint
Save `head.data`, then `head = head.next;`. If `head` is now `null`, do `tail = null;` as well. Then `count--;`.
```


```test
throws("new Queue().dequeue()", "RuntimeException");
throws("new Queue().peek()", "RuntimeException");
given("Queue q = new Queue(); q.enqueue(\"A\"); q.enqueue(\"B\"); q.enqueue(\"C\");");
check("q.peek()", "A");
check("q.size()", 3);
check("q.dequeue()", "A");
check("q.dequeue()", "B");
check("q.dequeue()", "C");
check("q.head", null);
check("q.tail", null, "After the last item leaves, `tail` should be `null` too. Right now it still points at the removed node.");
check("q.size()", 0);
also("q.enqueue(\"D\");");
check("q.head == q.tail && q.head.data.equals(\"D\")", true, "After emptying the queue, `enqueue` should work again.");
```

```starter
class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class Queue {
    Node head;    // the front
    Node tail;    // the back
    int count = 0;

    boolean isEmpty() {
        return head == null;
    }

    int size() {
        return count;
    }

    void enqueue(String item) {
        Node add = new Node(item);
        // Step 1

    }

    String dequeue() {
        // Step 2
        return null;
    }

    String peek() {
        // Step 2
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        Queue line = new Queue();
        line.enqueue("Ana");
        line.enqueue("Ben");
        line.enqueue("Cho");
        line.enqueue("Dev");
        line.dequeue();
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

class Queue {
    Node head;    // the front
    Node tail;    // the back
    int count = 0;

    boolean isEmpty() {
        return head == null;
    }

    int size() {
        return count;
    }

    void enqueue(String item) {
        Node add = new Node(item);
        if (head == null) {
            head = add;
            tail = add;
        } else {
            tail.next = add;
            tail = add;
        }
        count++;
    }

    String dequeue() {
        if (head == null) {
            throw new RuntimeException("The queue is empty");
        }
        String item = head.data;
        head = head.next;
        if (head == null) {
            tail = null;
        }
        count--;
        return item;
    }

    String peek() {
        if (head == null) {
            throw new RuntimeException("The queue is empty");
        }
        return head.data;
    }
}

public class Main {
    public static void main(String[] args) {
        Queue line = new Queue();
        line.enqueue("Ana");
        line.enqueue("Ben");
        line.enqueue("Cho");
        line.enqueue("Dev");
        line.dequeue();
    }
}
```

## Exercise: The deque
id: c3-deque
viz: array

A **deque** (say "deck") is a **d**ouble-**e**nded **que**ue: you can add and remove at both ends. It's a stack and a queue merged, so it can act as either one.

The doubly linked list from the last chapter, with O(1) add and remove at both ends, *is* a deque. A singly linked list isn't enough: removing from the back would be O(n).

Java has one built in, called `ArrayDeque`. It lives in a circular array, like the one you wrote in the last chapter. Every language names the operations a little differently. Here are Java's names:

| Operation | Java's `ArrayDeque` |
|---|---|
| addFront | `d.addFirst(x)` |
| addBack | `d.addLast(x)` |
| removeFront | `d.removeFirst()` |
| removeBack | `d.removeLast()` |
| size | `d.size()` |

`ArrayDeque` is a fine queue from now on: `addLast` to enqueue and `removeFirst` to dequeue, both O(1).

:::tip What's `<Character>`?
A collection in `java.util` needs to know what it holds, written in angle brackets: `ArrayDeque<String>` holds strings. It has to be a class, so for `char` you write `Character`, and for `int` you write `Integer`. Java converts back and forth for you.
:::

### Step 1
Build this example in `main`, in the deque `example`: addFront 'N', addBack 'E', addFront 'W', addBack 'D', addFront 'P'. Write one line for each operation, then run your code and look at the diagram.

```hint
The first two lines are `example.addFirst('N');` and `example.addLast('E');`.
```


```test
const ex = mainVars().example;
expect(ex, "`main` should still have the deque `example`.");
const got = show(ex);
expect(got.replace(/'/g, "") === "[P, W, N, E, D]", `After the five operations, \`example\` should hold P, W, N, E, D from front to back. Got ${got}.`);
```

### Step 2
A word is a **palindrome** if it reads the same both ways. A deque makes this easy to check: while at least 2 letters are left, remove one from each end and compare them. Finish `isPalindrome(word)`.

```hint
`while (letters.size() >= 2)`: take `char a = letters.removeFirst();` and `char b = letters.removeLast();`. If `a != b`, return `false`.
```


```test
forbid(".reverse", ".charAt", { where: "isPalindrome" });
expect(uses(".removeFirst", "isPalindrome") && uses(".removeLast", "isPalindrome"), "Use the deque: `removeFirst()` takes a letter off the front and `removeLast()` takes one off the back.");
for (const [w, want] of [["racecar", true], ["rocket", false], ["abba", true], ["abca", false], ["a", true], ["", true]]) check(`isPalindrome("${w}")`, want);
```

### Step 3
Now use a deque as a queue. In the game of **hot potato**, players stand in a circle. The potato is passed `passes` times, and whoever holds it then is out. Repeat until one player is left, and return that winner.

Passing the potato once means the person at the front goes to the back: `circle.addLast(circle.removeFirst());`.

```hint
`while (circle.size() > 1)`: loop `passes` times moving the front person to the back, then `circle.removeFirst();` to put the front person out. At the end, return `circle.removeFirst()`.
```


```test
expect(uses(".removeFirst", "hotPotato") && uses(".addLast", "hotPotato"), "Use the deque as a queue: `removeFirst()` and `addLast()`.");
check('hotPotato(new String[]{"Ana", "Ben", "Cho", "Dev", "Eli"}, 3)', "Ana");
check('hotPotato(new String[]{"Ana", "Ben", "Cho", "Dev", "Eli"}, 1)', "Cho");
check('hotPotato(new String[]{"Ana", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus"}, 4)', "Fay");
check('hotPotato(new String[]{"Ana", "Ben", "Cho"}, 0)', "Cho", "With 0 passes, the front player is out every time, so the last name in the array wins.");
check('hotPotato(new String[]{"Solo"}, 5)', "Solo");
```

```starter
import java.util.*;

public class Main {

    static boolean isPalindrome(String word) {
        ArrayDeque<Character> letters = new ArrayDeque<>();
        for (char ch : word.toCharArray()) {
            letters.addLast(ch);
        }
        // Step 2: while 2 or more letters are left, compare the two ends

        return true;
    }

    static String hotPotato(String[] names, int passes) {
        ArrayDeque<String> circle = new ArrayDeque<>();
        for (String name : names) {
            circle.addLast(name);
        }
        // Step 3

        return null;
    }

    public static void main(String[] args) {
        ArrayDeque<Character> example = new ArrayDeque<>();
        // Step 1: addFront 'N', addBack 'E', addFront 'W', addBack 'D', addFront 'P'

        System.out.println(isPalindrome("racecar"));
        System.out.println(isPalindrome("rocket"));
        String[] players = {"Ana", "Ben", "Cho", "Dev", "Eli"};
        System.out.println(hotPotato(players, 3));
    }
}
```

```solution
import java.util.*;

public class Main {

    static boolean isPalindrome(String word) {
        ArrayDeque<Character> letters = new ArrayDeque<>();
        for (char ch : word.toCharArray()) {
            letters.addLast(ch);
        }
        while (letters.size() >= 2) {
            char a = letters.removeFirst();
            char b = letters.removeLast();
            if (a != b) {
                return false;
            }
        }
        return true;
    }

    static String hotPotato(String[] names, int passes) {
        ArrayDeque<String> circle = new ArrayDeque<>();
        for (String name : names) {
            circle.addLast(name);
        }
        while (circle.size() > 1) {
            for (int i = 0; i < passes; i++) {
                circle.addLast(circle.removeFirst());
            }
            circle.removeFirst();
        }
        return circle.removeFirst();
    }

    public static void main(String[] args) {
        ArrayDeque<Character> example = new ArrayDeque<>();
        example.addFirst('N');
        example.addLast('E');
        example.addFirst('W');
        example.addLast('D');
        example.addFirst('P');

        System.out.println(isPalindrome("racecar"));
        System.out.println(isPalindrome("rocket"));
        String[] players = {"Ana", "Ben", "Cho", "Dev", "Eli"};
        System.out.println(hotPotato(players, 3));
    }
}
```

## Quiz: Stacks, queues and deques
id: c3-quiz-sq

Trace these by hand. Drawing the structure on paper helps.

| Operation | Fixed array | Resizable array | Singly linked list | Doubly linked list |
|---|---|---|---|---|
| addFront | O(1) | O(n) | O(1) | O(1) |
| addBack | O(1) | O(n) | O(1) | O(1) |
| removeFront | O(1) | O(n) | O(1) | O(1) |
| removeBack | O(1) | O(n) | O(n) | O(1) |

### Question
Starting with an empty stack: push 1, push 2, push 3, pop, push 4, pop. What did the second pop return?
- [ ] 1
- [ ] 2
- [ ] 3
- [x] 4
> The first pop returned 3. Then 4 went on top, so the second pop returned 4.

### Question
Starting with an empty queue: enqueue A, enqueue B, enqueue C, dequeue, enqueue D, dequeue. What did the second dequeue return?
- [ ] A
- [x] B
- [ ] C
- [ ] D
> The first dequeue returned A. B was next in line.

### Question
Starting with an empty deque: addBack 1, addFront 2, addBack 3, removeFront. What's left, from front to back?
- [ ] 2, 1
- [x] 1, 3
- [ ] 2, 3
- [ ] 3, 1
> After the adds it's 2, 1, 3. Removing the front takes the 2.

### Question
Which stack has O(1) push and pop *and* never fills up?
- [ ] A fixed-capacity array
- [ ] A resizable array that resizes on every push
- [x] A linked list
- [ ] None of them
> A fixed array is O(1) but has a capacity. A linked list grows one node at a time.

### Question
Why is removeBack O(n) on a deque built from a singly linked list, even with a tail reference?
- [ ] Because the tail has to be copied
- [x] Because finding the node before the tail means walking from the front
- [ ] Because singly linked lists can't have a tail
- [ ] It isn't: it's O(1)
> The node before the tail becomes the new tail, and only a `prev` link reaches it in O(1).

### Question
With Java's `ArrayDeque`, which call is a queue's dequeue?
- [ ] `d.removeLast()`
- [x] `d.removeFirst()`
- [ ] `d.addFirst()`
- [ ] `d.addLast()`
> Items join at the back with `addLast` and leave from the front with `removeFirst`.

# Lesson: Stacks at work

Brackets, HTML tags and function calls all nest, and whenever things nest, a stack can check them.

## Exercise: Balanced brackets
id: c3-balanced
viz: array

Is `(a + (b + 1) * c) / e` correctly bracketed? The rule: every opening bracket needs a closing one, and they must nest properly. A stack checks it in one pass:

```pseudo
BALANCED(text)
    stack ← empty stack
    for each ch in text
        if ch is an opening bracket
            push ch
        else if ch is a closing bracket
            if stack is empty
                return false
            if pop isn't ch's partner
                return false
    return stack is empty
```

There are three ways to fail: a closing bracket with nothing open, a closing bracket that doesn't match the most recent opener, and openers left over at the end.

:::key Java's own stack
Now that you've built stacks yourself, you can use the one in `java.util`. It has the operations you know: `push(x)`, `pop()`, `peek()`, `isEmpty()` and `size()`. It's an array underneath, but it leaves spare room and doubles when it fills up, so `push` is O(1) on average.

Like your own stacks, `pop()` on an empty stack throws an exception, so check first.
:::

The `Viz.draw(…)` line in the starter takes a picture of `stack` after every character. Run your code and step through the diagram.

### Step 1
Handle `(` and `)`. Push each `(`. For each `)`, return `false` if the stack is empty, otherwise pop. At the end, the text is balanced only if the stack is empty.

```hint
For `)`: `if (stack.isEmpty()) { return false; }`, then `stack.pop();`. The last line becomes `return stack.isEmpty();`.
```


```test
for (const [t, want] of [["(a + b)", true], ["(a + b))", false], [") a + b (", false], ["(a + (b + 1) * c) / e", true], ["(a * (b + ((d + e) * f))", false], ["", true]]) check(`balanced("${t}")`, want);
expect(uses(".push", "balanced") && uses(".pop", "balanced"), "Use `stack`: `push` each opening bracket and `pop` when a closing one arrives.");
```

### Step 2
Couldn't you just count brackets instead? Not once `[ ]` and `{ }` join in: `{[ a + b }]` has the right number of each, but they cross. A stack can check that each closing bracket matches the one it pops.

Handle all three kinds. Push any opening bracket. For a closing bracket, pop and compare with `partner(ch)`. If they don't match, return `false`.

```hint
Push when `ch == '(' || ch == '[' || ch == '{'`. For the closing ones, after the empty check: `if (stack.pop() != partner(ch)) { return false; }`.
```


```test
for (const [t, want] of [["[a + b]", true], ["(a + b}", false], ["{[ a + b }]", false], ["(a + (b + 1) * c / e", false], ["(a * [b + {c + d} * e])", true], ["]", false], ["{}[]()", true]]) check(`balanced("${t}")`, want);
```

```starter
import java.util.*;

public class Main {

    // Step 2: the opening bracket that goes with a closing one
    static char partner(char closing) {
        if (closing == ')') return '(';
        if (closing == ']') return '[';
        return '{';
    }

    static boolean balanced(String text) {
        Stack<Character> stack = new Stack<>();
        for (char ch : text.toCharArray()) {
            if (ch == '(') {
                // Step 1: push it

            } else if (ch == ')') {
                // Step 1: pop its partner (but what if the stack is empty?)

            }
            Viz.draw("after " + ch);
        }
        return true;    // Step 1: balanced only if nothing is left on the stack
    }

    public static void main(String[] args) {
        System.out.println(balanced("{[()]}"));
        System.out.println(balanced("([)]"));
    }
}
```

```solution
import java.util.*;

public class Main {

    // Step 2: the opening bracket that goes with a closing one
    static char partner(char closing) {
        if (closing == ')') return '(';
        if (closing == ']') return '[';
        return '{';
    }

    static boolean balanced(String text) {
        Stack<Character> stack = new Stack<>();
        for (char ch : text.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') {
                stack.push(ch);
            } else if (ch == ')' || ch == ']' || ch == '}') {
                if (stack.isEmpty()) {
                    return false;
                }
                if (stack.pop() != partner(ch)) {
                    return false;
                }
            }
            Viz.draw("after " + ch);
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(balanced("{[()]}"));
        System.out.println(balanced("([)]"));
    }
}
```

## Exercise: Matching HTML tags
id: c3-html
viz: array

A web page is made of nested tags: `<b>bold</b>` makes text bold, and tags can sit inside other tags. Browsers check them the same way you checked brackets: push each start tag, and pop when its end tag arrives. The names must match.

```output
<html>
  <body>
    <h1> </h1>
    <p> <br> </p>
  </body>
</html>
```

The exception is **unary** tags like `<br>` (a line break). They never get an end tag, so they never go on the stack.

The starter gives you two helpers: `getTags(html)` returns every tag in order, and `tagName(tag)` turns both `<b>` and `</b>` into `b`.

### Step 1
Finish `tagsMatch(html)` without worrying about unary tags yet. Push the name of each start tag. For an end tag, return `false` if the stack is empty or the popped name doesn't match. At the end, every tag must have been closed.

```hint
Compare strings with `equals`, not `==`: `if (!stack.pop().equals(name)) { return false; }`. Check `stack.isEmpty()` before you pop.
```


```test
check('tagsMatch("<b>bold</b>")', true);
check('tagsMatch("<html><body><h1>Hi</h1></body></html>")', true);
check('tagsMatch("<b><i>oops</b></i>")', false, "`<b><i>oops</b></i>` closes `b` while `i` is still open, so it should return `false`.");
check('tagsMatch("<p>never closed")', false);
check('tagsMatch("text</p>")', false, "`text</p>` closes a tag that was never opened, so it should return `false`.");
check('tagsMatch("no tags at all")', true);
expect(uses(".push", "tagsMatch") && uses(".pop", "tagsMatch"), "Use `stack`: `push` each start tag's name and `pop` when an end tag arrives.");
```

### Step 2
Now skip unary tags: if `isUnary(name)` is true, go straight to the next tag without pushing or popping.

```hint
Right after you get `name`: `if (isUnary(name)) { continue; }`. `continue` jumps to the next pass of the loop.
```


```test
check('tagsMatch("line one<br>line two<br>")', true);
check('tagsMatch("<p>a<br>b</p><hr>")', true);
check('tagsMatch("<html><body><h1>Pets</h1><p>Cats<br>and dogs</p></body></html>")', true);
check('tagsMatch("<p><br></b>")', false);
```

```starter
import java.util.*;

public class Main {

    // Tags that never get an end tag
    static boolean isUnary(String name) {
        return name.equals("br") || name.equals("hr") || name.equals("img");
    }

    // Every tag in the text, in order: "<b>", "</b>", ...
    static ArrayList<String> getTags(String html) {
        ArrayList<String> tags = new ArrayList<>();
        int i = html.indexOf("<");
        while (i != -1) {
            int j = html.indexOf(">", i);
            if (j == -1) {
                break;
            }
            tags.add(html.substring(i, j + 1));
            i = html.indexOf("<", j);
        }
        return tags;
    }

    // "<b>" gives "b", and "</b>" gives "b"
    static String tagName(String tag) {
        return tag.replace("<", "").replace("/", "").replace(">", "");
    }

    static boolean tagsMatch(String html) {
        Stack<String> stack = new Stack<>();
        for (String tag : getTags(html)) {
            String name = tagName(tag);
            // Step 2: skip unary tags like <br>

            if (tag.startsWith("</")) {
                // Step 1: an end tag. Pop and compare names

            } else {
                // Step 1: a start tag. Push its name

            }
            Viz.draw("after " + tag);
        }
        return true;    // Step 1
    }

    public static void main(String[] args) {
        String page = "<html><body><h1>Pets</h1>"
                + "<p>Cats<br>and dogs</p></body></html>";
        System.out.println(tagsMatch(page));
    }
}
```

```solution
import java.util.*;

public class Main {

    // Tags that never get an end tag
    static boolean isUnary(String name) {
        return name.equals("br") || name.equals("hr") || name.equals("img");
    }

    // Every tag in the text, in order: "<b>", "</b>", ...
    static ArrayList<String> getTags(String html) {
        ArrayList<String> tags = new ArrayList<>();
        int i = html.indexOf("<");
        while (i != -1) {
            int j = html.indexOf(">", i);
            if (j == -1) {
                break;
            }
            tags.add(html.substring(i, j + 1));
            i = html.indexOf("<", j);
        }
        return tags;
    }

    // "<b>" gives "b", and "</b>" gives "b"
    static String tagName(String tag) {
        return tag.replace("<", "").replace("/", "").replace(">", "");
    }

    static boolean tagsMatch(String html) {
        Stack<String> stack = new Stack<>();
        for (String tag : getTags(html)) {
            String name = tagName(tag);
            if (isUnary(name)) {
                continue;
            }
            if (tag.startsWith("</")) {
                if (stack.isEmpty()) {
                    return false;
                }
                if (!stack.pop().equals(name)) {
                    return false;
                }
            } else {
                stack.push(name);
            }
            Viz.draw("after " + tag);
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        String page = "<html><body><h1>Pets</h1>"
                + "<p>Cats<br>and dogs</p></body></html>";
        System.out.println(tagsMatch(page));
    }
}
```

# Lesson: Evaluating expressions

Computers evaluate arithmetic with a stack and a queue working together.

## Exercise: Postfix notation
id: c3-postfix
viz: array

We normally write **infix** notation: the operator goes *between* its operands, as in `a + b`. There are two other ways:

| Infix | Prefix (Polish) | Postfix (Reverse Polish) |
|---|---|---|
| `a + b` | `+ a b` | `a b +` |
| `a + b * c` | `+ a * b c` | `a b c * +` |
| `a / (b - c) + d` | `+ / a - b c d` | `a b c - / d +` |

Only infix needs parentheses. In prefix and postfix, the order of the operators already says what happens first. And postfix is stack-friendly: an operator is a trigger to do math on the two numbers before it.

```pseudo
POSTFIX(tokens)
    while there are tokens left
        take the next token
        if it's a number
            push it
        else
            right ← pop
            left ← pop
            push (left operator right)
    the result is on the stack
```

`24 / (10 - 7) + 34` in postfix is `24 10 7 - / 34 +`. The `Viz.draw(…)` line in the starter takes a picture of the stack after every token, so once your code works you can step through the diagram and watch the stack grow and shrink.

:::warn Order matters
The first number you pop is the **right** operand. `10 7 -` means 10 − 7, not 7 − 10.
:::

### Step 1
Handle `+` and `*`: pop two numbers, apply the operator, and push the result.

```hint
`double right = stack.pop();`, then `double left = stack.pop();`. Then `if (token.equals("+")) { stack.push(left + right); }`, and so on.
```


```test
check('evaluatePostfix("2 3 +")', 5);
check('evaluatePostfix("2 3 4 * +")', 14);
check('evaluatePostfix("5 1 2 + 4 * + 3 +")', 20);
check('evaluatePostfix("7")', 7);
```

### Step 2
Add `-` and `/`. These are where the order matters. Then uncomment the last line of `main` to evaluate the bigger example, and step through its diagram.

```hint
`left - right` and `left / right`, where `right` is the number you popped first.
```


```test
check('evaluatePostfix("10 7 -")', 3, "`evaluatePostfix(\"10 7 -\")` should be 10 − 7 = 3.0. Remember: the first number you pop is the *right* operand.");
check('evaluatePostfix("2 8 /")', 0.25, "`evaluatePostfix(\"2 8 /\")` should be 2 / 8 = 0.25. The first number you pop is the *right* operand.");
check('evaluatePostfix("24 10 7 - / 34 +")', 42);
check('evaluatePostfix("6 2 / 1 +")', 4);
```

### Step 3
Some strings aren't valid postfix. `1 +` doesn't have two numbers for the `+`, and `1 2` has nothing to combine them. Throw an `IllegalArgumentException` in both cases: when an operator finds fewer than 2 numbers on the stack, and when the stack doesn't hold exactly 1 number at the end.

```hint
Before popping: `if (stack.size() < 2) { throw new IllegalArgumentException("Not valid postfix"); }`. After the loop, check `stack.size() != 1` the same way.
```


```test
throws('evaluatePostfix("1 +")', "IllegalArgumentException");
throws('evaluatePostfix("+")', "IllegalArgumentException");
throws('evaluatePostfix("1 2")', "IllegalArgumentException");
throws('evaluatePostfix("1 2 3 +")', "IllegalArgumentException");
check('evaluatePostfix("3 4 * 2 -")', 10);
```

```starter
import java.util.*;

public class Main {

    static boolean isOperator(String token) {
        return token.equals("+") || token.equals("-")
                || token.equals("*") || token.equals("/");
    }

    static double evaluatePostfix(String expr) {
        Stack<Double> stack = new Stack<>();
        for (String token : expr.split(" ")) {
            if (isOperator(token)) {
                // Steps 1 and 2: pop two numbers, apply the operator, push the result

            } else {
                stack.push(Double.parseDouble(token));
            }
            Viz.draw("after " + token);
        }
        return stack.pop();
    }

    public static void main(String[] args) {
        System.out.println(evaluatePostfix("2 3 4 * +"));
        // System.out.println(evaluatePostfix("24 10 7 - / 34 +"));    // Step 2
    }
}
```

```solution
import java.util.*;

public class Main {

    static boolean isOperator(String token) {
        return token.equals("+") || token.equals("-")
                || token.equals("*") || token.equals("/");
    }

    static double evaluatePostfix(String expr) {
        Stack<Double> stack = new Stack<>();
        for (String token : expr.split(" ")) {
            if (isOperator(token)) {
                if (stack.size() < 2) {
                    throw new IllegalArgumentException("Not valid postfix");
                }
                double right = stack.pop();
                double left = stack.pop();
                if (token.equals("+")) {
                    stack.push(left + right);
                } else if (token.equals("-")) {
                    stack.push(left - right);
                } else if (token.equals("*")) {
                    stack.push(left * right);
                } else {
                    stack.push(left / right);
                }
            } else {
                stack.push(Double.parseDouble(token));
            }
            Viz.draw("after " + token);
        }
        if (stack.size() != 1) {
            throw new IllegalArgumentException("Not valid postfix");
        }
        return stack.pop();
    }

    public static void main(String[] args) {
        System.out.println(evaluatePostfix("2 3 4 * +"));
        System.out.println(evaluatePostfix("24 10 7 - / 34 +"));
    }
}
```

## Quiz: Converting by hand
id: c3-quiz-notation

To convert infix by hand:

1. Fully parenthesize it: one pair of parentheses around each operator and its two operands.
2. Move each operator to the end of its parentheses (postfix) or the start (prefix).
3. Remove the parentheses.

```output
   a / (b - c) + d
1. ( ( a / ( b - c ) ) + d )
2. ( ( a ( b c - ) / ) d + )
3. a b c - / d +
```

The operands never change order. Only the operators move.

### Question
What is `a + b * c` in postfix?
- [ ] `a b + c *`
- [x] `a b c * +`
- [ ] `+ a * b c`
- [ ] `a b c + *`
> Fully parenthesized it's `(a + (b * c))`. The `*` moves to the end of its parentheses, then the `+`.

### Question
What is `(a - b) * c` in postfix?
- [x] `a b - c *`
- [ ] `a b c - *`
- [ ] `a - b c *`
- [ ] `* - a b c`
> `((a - b) * c)`: the `-` goes after `a b`, then the `*` after `c`. (`* - a b c` is its prefix form.)

### Question
What is `a + b * c` in prefix?
- [ ] `+ * a b c`
- [x] `+ a * b c`
- [ ] `a b c * +`
- [ ] `* + a b c`
> `(a + (b * c))`: each operator moves to the *start* of its parentheses.

### Question
What does the postfix expression `6 2 / 1 +` evaluate to?
- [ ] 2
- [ ] 7
- [x] 4
- [ ] 0.5
> Push 6, push 2. `/` pops 2 then 6 and pushes 6 / 2 = 3. Push 1. `+` gives 3 + 1 = 4.

### Question
Which notation needs parentheses to change the order of operations?
- [x] Infix
- [ ] Prefix
- [ ] Postfix
- [ ] All three
> In prefix and postfix, the operators' order already decides what happens first.

## Exercise: The shunting-yard algorithm
id: c3-shunting
viz: array

Converting infix to postfix by hand is easy. To let the computer do it, Edsger Dijkstra (a Turing Award winner) invented the **shunting-yard algorithm**, named after the railroad yards where cars get moved onto different tracks. It uses an input queue of tokens, an **operator stack** and an **output queue**.

The simplest version works on fully parenthesized expressions (FPEs):

```pseudo
TO-POSTFIX(tokens)
    for each token
        if it's an operand
            add it to the output
        else if it's an operator or "("
            push it
        else if it's ")"
            until the top is "("
                pop, add to output
            pop and discard the "("
```

Here `output` is a list used as a queue (you only ever `add` at the end), and `stack` is the operator stack. Tokens are separated by spaces.

### Step 1
Write the version above, for fully parenthesized expressions.

```hint
For `)`: `while (!stack.peek().equals("(")) { output.add(stack.pop()); }`, then one more `stack.pop();` to throw away the `(`.
```


```test
check('toPostfix("( a + b )")', "a b +");
check('toPostfix("( ( a * ( b + c ) ) / d )")', "a b c + * d /");
check('toPostfix("( ( a - b ) * c )")', "a b - c *");
check('toPostfix("( a + ( b / ( c - d ) ) )")', "a b c d - / +");
```

### Step 2
Real expressions skip most parentheses and rely on **precedence** instead: `*` and `/` before `+` and `-`. The helper `level(op)` gives an operator's precedence as a number. Only the operator rule changes. Before pushing an operator, pop any operators on the stack that should happen first:

```pseudo
while the top is an operator
      with precedence ≥ this one's
    pop it and add it to the output
push this operator
```

("The top is an operator" means the stack isn't empty and the top isn't a `(`. Because `level("(")` is 0, the precedence check takes care of the `(` for you.)

And after the last token, pop everything left on the stack into the output.

```hint
`while (!stack.isEmpty() && level(stack.peek()) >= level(token))`: `output.add(stack.pop());`. Then `stack.push(token);`. After the `for` loop: `while (!stack.isEmpty()) { output.add(stack.pop()); }`.
```


```test
check('toPostfix("a - b * c + d")', "a b c * - d +");
check('toPostfix("a + b * c")', "a b c * +");
check('toPostfix("a * b + c")', "a b * c +");
check('toPostfix("( a - b ) * c")', "a b - c *");
check('toPostfix("a - b - c")', "a b - c -", "`a - b - c` means (a − b) − c, so its postfix is `a b - c -`. Pop operators of *equal* precedence too.");
check('toPostfix("a / ( b - c ) + d")', "a b c - / d +");
```

### Step 3
`+ - * /` are **left-associative**: `a - b - c` means `(a - b) - c`. The exponent `^` is **right-associative**: `a ^ b ^ c` means `a ^ (b ^ c)`. For a right-associative operator, pop only operators with strictly *greater* precedence (`>` instead of `≥`).

Move the decision into the helper `goesFirst(top, token)`: should the operator on top of the stack go to the output before `token` is pushed?

```hint
In `goesFirst`: `if (token.equals("^")) { return level(top) > level(token); }`, and otherwise `return level(top) >= level(token);`. Then use it as your loop condition: `while (!stack.isEmpty() && goesFirst(stack.peek(), token))`.
```


```test
check('toPostfix("a ^ b ^ c")', "a b c ^ ^", "`a ^ b ^ c` means a ^ (b ^ c), so its postfix is `a b c ^ ^`. A right-associative operator doesn't pop an equal one.");
check('toPostfix("a * b ^ c")', "a b c ^ *");
check('toPostfix("a ^ b * c")', "a b ^ c *");
check('toPostfix("( a + b ) ^ 2 ^ c")', "a b + 2 c ^ ^");
check('toPostfix("a - b * c + d")', "a b c * - d +");
```

:::key A calculator
Put this together with the evaluator from "Postfix notation" and you have a calculator: `toPostfix("24 / ( 10 - 7 ) + 34")` gives `24 10 7 - / 34 +`, and `evaluatePostfix` turns that into 42.
:::

```starter
import java.util.*;

public class Main {

    // An operator's precedence, or 0 for anything else, such as "("
    static int level(String op) {
        if (op.equals("+") || op.equals("-")) return 1;
        if (op.equals("*") || op.equals("/")) return 2;
        if (op.equals("^")) return 3;
        return 0;
    }

    static boolean goesFirst(String top, String token) {
        // Step 3
        return false;
    }

    static String toPostfix(String expr) {
        ArrayList<String> output = new ArrayList<>();    // the output queue
        Stack<String> stack = new Stack<>();             // the operator stack
        for (String token : expr.split(" ")) {
            if (token.equals("(")) {
                // Step 1

            } else if (token.equals(")")) {
                // Step 1

            } else if (level(token) > 0) {
                // Step 1: push it. Step 2: first pop operators that go first

            } else {
                // Step 1: an operand goes straight to the output

            }
            Viz.draw("after " + token);
        }
        // Step 2: move any operators left on the stack to the output

        return String.join(" ", output);
    }

    public static void main(String[] args) {
        System.out.println(toPostfix("( ( a * ( b + c ) ) / d )"));
        System.out.println(toPostfix("a - b * c + d"));
    }
}
```

```solution
import java.util.*;

public class Main {

    // An operator's precedence, or 0 for anything else, such as "("
    static int level(String op) {
        if (op.equals("+") || op.equals("-")) return 1;
        if (op.equals("*") || op.equals("/")) return 2;
        if (op.equals("^")) return 3;
        return 0;
    }

    static boolean goesFirst(String top, String token) {
        if (token.equals("^")) {
            return level(top) > level(token);
        }
        return level(top) >= level(token);
    }

    static String toPostfix(String expr) {
        ArrayList<String> output = new ArrayList<>();    // the output queue
        Stack<String> stack = new Stack<>();             // the operator stack
        for (String token : expr.split(" ")) {
            if (token.equals("(")) {
                stack.push(token);
            } else if (token.equals(")")) {
                while (!stack.peek().equals("(")) {
                    output.add(stack.pop());
                }
                stack.pop();
            } else if (level(token) > 0) {
                while (!stack.isEmpty() && goesFirst(stack.peek(), token)) {
                    output.add(stack.pop());
                }
                stack.push(token);
            } else {
                output.add(token);
            }
            Viz.draw("after " + token);
        }
        while (!stack.isEmpty()) {
            output.add(stack.pop());
        }
        return String.join(" ", output);
    }

    public static void main(String[] args) {
        System.out.println(toPostfix("( ( a * ( b + c ) ) / d )"));
        System.out.println(toPostfix("a - b * c + d"));
    }
}
```

## Quiz: Chapter 3 wrap-up
id: c3-quiz-wrap

One last look at the chapter: which structure fits which job, and how the algorithms use them.

### Question
A text editor's "undo" should reverse your most recent change first. Which ADT fits?
- [x] A stack
- [ ] A queue
- [ ] A sorted list
- [ ] An array of fixed size, searched from the start
> The most recent change is undone first: last in, first out.

### Question
A printer should print jobs in the order they were sent. Which ADT fits?
- [ ] A stack
- [x] A queue
- [ ] A deque used only at the front
- [ ] None of them
> The first job sent is printed first: first in, first out.

### Question
Why does checking `{[ a + b }]` need a stack rather than a counter?
- [ ] A counter can't count past 1
- [x] The counts are fine, but the brackets cross, and only a stack knows which kind was opened last
- [ ] Stacks are faster than counters
- [ ] Counters can't handle letters in the text
> Each closing bracket must match the *most recent* unclosed opener. That's exactly what's on top of the stack.

### Question
The shunting-yard algorithm is converting `a - b * c + d`. Just after reading `c`, the operator stack holds `-` and `*` (with `*` on top). What happens when `+` arrives?
- [ ] `+` is pushed on top of `*`
- [ ] Only `*` is popped to the output, then `+` is pushed
- [x] `*` and then `-` are popped to the output, then `+` is pushed
- [ ] Everything is discarded
> Both `*` and `-` have precedence ≥ `+`, so both go first. That's how you get `a b c * - d +`.

### Question
In the shunting-yard algorithm, where does an operand like `b` go?
- [ ] Onto the operator stack
- [x] Straight to the output queue
- [ ] Back to the input queue
- [ ] It's thrown away
> Operands never wait. In postfix they keep the order they had in infix.

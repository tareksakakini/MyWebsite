---
chapter: 8
title: Trees
---

Lists are lines: every node has one successor. A **tree** lets a node have many, which makes it the natural shape for anything hierarchical: an org chart, folders on a disk, the structure of a program or of an arithmetic expression. In this chapter you'll build trees, learn their vocabulary, walk them in every order, and use binary trees to store and evaluate expressions.

# Lesson: Trees and their vocabulary

Nodes with children.

## Exercise: Nodes with children
id: c8-general-tree
viz: tree

A **tree** is made of nodes, like a linked list. But where a list node has one `next`, a tree node can have any number of **children**. Every node except one has exactly one **parent**. The one with no parent is the **root**, the top of the tree.

```output
Cheese Inc
├── Retail
│   ├── US
│   └── International
│       ├── Europe
│       ├── Asia
│       └── Africa
└── Manufacturing
    ├── Wheels
    └── Slices
```

Trees are **recursive**: each child is the root of a smaller tree, its **subtree**. That's why recursion is the natural way to work with them, just like it was for linked lists.

Here's a general tree node. The number of children varies, so they go in an `ArrayList`:

```java
class Node {
    String value;
    ArrayList<Node> children =
            new ArrayList<>();
}
```

### Step 1
Complete the method `addChild(child)`, which adds `child` to the end of this node's children. The starter then builds a tree with root A; run it to see the tree.

```hint
One line: `children.add(child);`.
```


```test
const kids = (x) => range(call(`${x}.children.size()`)).map((i) => call(`${x}.children.get(${i}).value`)).join(", ");
const say = (x, name, want) => { const got = kids(x); expect(got === want, `${name} should have the children ${want}. It has ${got || "none"}.`); };
say("Main.root", "The root A", "B, C, D");
say("Main.root.children.get(0)", "B", "E, F");
say("Main.root.children.get(1).children.get(0)", "G (C's child)", "H, I, J");
```

### Step 2
Complete `size(node)`: how many nodes are in the tree rooted at `node`. A tree's size is 1 (the node itself) plus the sizes of all its children's subtrees.

```hint
`int count = 1;`, then `for (Node child : node.children) { count += size(child); }`.
```


```test
expect(isRecursive("size"), "Write `size` recursively: 1 plus the size of each child's subtree.");
check("size(root)", 10);
check("size(root.children.get(0))", 3, "`size` of B's subtree should be 3: B, E and F.");
check("size(root.children.get(2))", 1, "`size` of a leaf (D) should be 1.");
```

### Step 3
Complete `height(node)`: the most branches on any path from `node` down to a leaf. A leaf has height 0. Otherwise it's 1 more than the tallest child's height.

```hint
Start with `int tallest = -1;`. For each child, if `height(child) > tallest`, update it. Then return `tallest + 1`. For a leaf the loop does nothing, so it returns 0.
```


```test
forbid("Math.max", "Collections");
expect(isRecursive("height"), "Write `height` recursively: 1 more than the tallest child's height.");
check("height(root)", 3, "`height(root)` should be 3: A → C → G → H is the longest path down, with 3 branches.");
check("height(root.children.get(0))", 1);
check("height(root.children.get(2))", 0, "A leaf has height 0.");
```

```starter
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }

    void addChild(Node child) {
        // Step 1

    }
}

public class Main {

    static Node root = buildTree();

    // How many nodes are in the tree rooted at node
    static int size(Node node) {
        // Step 2
        return 0;
    }

    // Branches on the longest path from node down to a leaf
    static int height(Node node) {
        // Step 3
        return 0;
    }

    static Node buildTree() {
        Node a = new Node("A"), b = new Node("B"), c = new Node("C");
        Node g = new Node("G");
        a.addChild(b);
        a.addChild(c);
        a.addChild(new Node("D"));
        b.addChild(new Node("E"));
        b.addChild(new Node("F"));
        c.addChild(g);
        g.addChild(new Node("H"));
        g.addChild(new Node("I"));
        g.addChild(new Node("J"));
        return a;
    }

    public static void main(String[] args) {
        System.out.println("size: " + size(root));
        System.out.println("height: " + height(root));
    }
}
```

```solution
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }

    void addChild(Node child) {
        children.add(child);
    }
}

public class Main {

    static Node root = buildTree();

    // How many nodes are in the tree rooted at node
    static int size(Node node) {
        int count = 1;
        for (Node child : node.children) {
            count += size(child);
        }
        return count;
    }

    // Branches on the longest path from node down to a leaf
    static int height(Node node) {
        int tallest = -1;
        for (Node child : node.children) {
            int h = height(child);
            if (h > tallest) {
                tallest = h;
            }
        }
        return tallest + 1;
    }

    static Node buildTree() {
        Node a = new Node("A"), b = new Node("B"), c = new Node("C");
        Node g = new Node("G");
        a.addChild(b);
        a.addChild(c);
        a.addChild(new Node("D"));
        b.addChild(new Node("E"));
        b.addChild(new Node("F"));
        c.addChild(g);
        g.addChild(new Node("H"));
        g.addChild(new Node("I"));
        g.addChild(new Node("J"));
        return a;
    }

    public static void main(String[] args) {
        System.out.println("size: " + size(root));
        System.out.println("height: " + height(root));
    }
}
```

## Exercise: Leaves, depth and ancestors
id: c8-tree-terms
viz: tree

More vocabulary, using the same tree:

- A **leaf** (or external node) has no children: D, E, F, H, I and J. An **internal node** has at least one: A, B, C and G.
- A node's **ancestors** are its parent, its parent's parent, and so on up to the root. Its **descendants** are its children, their children, and so on down.
- The **depth** of a node is how many ancestors it has. The root's depth is 0; F's is 2.
- The **height** of the tree is the greatest depth of any node: 3 here. Its **size** is the number of nodes: 10.

### Step 1
Complete `countLeaves(node)`: how many leaves are in the tree rooted at `node`. A leaf counts 1; any other node's count is the sum of its children's counts.

```hint
A leaf has no children: `if (node.children.isEmpty()) { return 1; }`. Otherwise add up `countLeaves(child)` over the children.
```


```test
expect(isRecursive("countLeaves"), "Write `countLeaves` recursively.");
check("countLeaves(root)", 6);
check("countLeaves(root.children.get(1).children.get(0))", 3);
check("countLeaves(root.children.get(2))", 1);
```

### Step 2
Complete `depthOf(node, target, depth)`: the depth of the node whose value is `target`, searching the tree rooted at `node`, which is itself at depth `depth`. If `target` isn't in that tree, return -1. The starter calls it as `depthOf(root, "F", 0)`.

```hint
If `node.value.equals(target)`, return `depth`. Otherwise, for each child: `int d = depthOf(child, target, depth + 1);`, and if `d != -1`, return it. After the loop, return -1.
```


```test
expect(isRecursive("depthOf"), "Write `depthOf` recursively, searching each child with `depth + 1`.");
for (const [t, d] of [["A", 0], ["F", 2], ["D", 1], ["J", 3], ["G", 2], ["Z", -1]]) check(`depthOf(root, "${t}", 0)`, d);
```

### Step 3
Complete `pathTo(node, target)`: the list of values from `node` down to the node with value `target`, or `null` if it's not in the tree. Every value on the path before the target is one of the target's ancestors.

```hint
If this is the target, make a new list holding just its value. Otherwise ask each child: if `pathTo(child, target)` isn't `null`, put this node's value in front with `path.add(0, node.value);` and return it.
```


```test
expect(isRecursive("pathTo"), "Write `pathTo` recursively.");
check('pathTo(root, "J")', ["A", "C", "G", "J"]);
check('pathTo(root, "E")', ["A", "B", "E"]);
check('pathTo(root, "A")', ["A"]);
check('pathTo(root, "Z")', null);
```

```starter
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }
}

public class Main {

    static Node root = buildTree("AB AC AD BE BF CG GH GI GJ");

    static int countLeaves(Node node) {
        // Step 1
        return 0;
    }

    // The depth of the node with value target, or -1. node itself is at depth depth.
    static int depthOf(Node node, String target, int depth) {
        // Step 2
        return -1;
    }

    // The values from node down to target, or null
    static ArrayList<String> pathTo(Node node, String target) {
        // Step 3
        return null;
    }

    // Builds a tree from its links: "AB" makes B a child of A
    static Node buildTree(String links) {
        Node[] nodes = new Node[26];
        for (String link : links.split(" ")) {
            for (char name : link.toCharArray()) {
                if (nodes[name - 'A'] == null) {
                    nodes[name - 'A'] = new Node("" + name);
                }
            }
            Node parent = nodes[link.charAt(0) - 'A'];
            parent.children.add(nodes[link.charAt(1) - 'A']);
        }
        return nodes[0];
    }

    public static void main(String[] args) {
        System.out.println("leaves: " + countLeaves(root));
        System.out.println("depth of F: " + depthOf(root, "F", 0));
        System.out.println("path to J: " + pathTo(root, "J"));
    }
}
```

```solution
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }
}

public class Main {

    static Node root = buildTree("AB AC AD BE BF CG GH GI GJ");

    static int countLeaves(Node node) {
        if (node.children.isEmpty()) {
            return 1;
        }
        int count = 0;
        for (Node child : node.children) {
            count += countLeaves(child);
        }
        return count;
    }

    // The depth of the node with value target, or -1. node itself is at depth depth.
    static int depthOf(Node node, String target, int depth) {
        if (node.value.equals(target)) {
            return depth;
        }
        for (Node child : node.children) {
            int d = depthOf(child, target, depth + 1);
            if (d != -1) {
                return d;
            }
        }
        return -1;
    }

    // The values from node down to target, or null
    static ArrayList<String> pathTo(Node node, String target) {
        if (node.value.equals(target)) {
            ArrayList<String> path = new ArrayList<>();
            path.add(node.value);
            return path;
        }
        for (Node child : node.children) {
            ArrayList<String> path = pathTo(child, target);
            if (path != null) {
                path.add(0, node.value);
                return path;
            }
        }
        return null;
    }

    // Builds a tree from its links: "AB" makes B a child of A
    static Node buildTree(String links) {
        Node[] nodes = new Node[26];
        for (String link : links.split(" ")) {
            for (char name : link.toCharArray()) {
                if (nodes[name - 'A'] == null) {
                    nodes[name - 'A'] = new Node("" + name);
                }
            }
            Node parent = nodes[link.charAt(0) - 'A'];
            parent.children.add(nodes[link.charAt(1) - 'A']);
        }
        return nodes[0];
    }

    public static void main(String[] args) {
        System.out.println("leaves: " + countLeaves(root));
        System.out.println("depth of F: " + depthOf(root, "F", 0));
        System.out.println("path to J: " + pathTo(root, "J"));
    }
}
```

## Quiz: Tree vocabulary
id: c8-quiz-terms

All questions are about this tree:

```output
         A
    ┌────┼────┐
    B    C    D
   ┌┴┐   │
   E F   G
       ┌─┼─┐
       H I J
```

### Question
Which nodes are **internal** nodes?
- [ ] D, E, F, H, I, J
- [x] A, B, C, G
- [ ] Only A
- [ ] B, C, D
> An internal node has at least one child. The rest are leaves.

### Question
What is the **depth** of G?
- [ ] 1
- [x] 2
- [ ] 3
- [ ] 4
> G has two ancestors, C and A.

### Question
What is the tree's **height**?
- [ ] 2
- [x] 3
- [ ] 4
- [ ] 10
> The deepest nodes, H, I and J, are at depth 3.

### Question
What are the **ancestors** of I?
- [ ] H and J
- [x] G, C and A
- [ ] Only G
- [ ] All the other nodes
> Parent, grandparent, great-grandparent: G, C, A. H and J are I's siblings.

### Question
What is the **branching factor** of this tree (the most children any node has)?
- [ ] 2
- [x] 3
- [ ] 6
- [ ] 10
> A and G each have 3 children.

### Question
How is a tree different from a linked list?
- [ ] Tree nodes can't hold data
- [x] A tree node can have several successors, but still only one predecessor
- [ ] A tree node can have several predecessors
- [ ] There's no difference
> A list is linear: one successor each. A tree branches, but every node still has exactly one parent (except the root).

# Lesson: Traversals

Visit every node, in a systematic order.

## Exercise: Preorder and postorder
id: c8-traversals
viz: tree

A **traversal** visits every node of a tree once. A **depth-first** traversal follows one branch all the way down before backing up to try the next. On the way, it passes each node twice: once going down, before its children, and once coming back up, after them. *When* you visit the node makes all the difference:

- **Preorder**: visit the node, *then* its children's subtrees. Every parent comes before its children.
- **Postorder**: visit the children's subtrees, *then* the node. Every parent comes after its children.

```pseudo
PREORDER(node)
  visit node
  for each child c of node
    PREORDER(c)

POSTORDER(node)
  for each child c of node
    POSTORDER(c)
  visit node
```

Here, to "visit" a node means to call `visit(node, order)`. The starter code has that method: it adds the node's value to the list `order` and takes a picture, so you can watch the traversal move through the tree. This is the tree:

```output
         A
    ┌────┼────┐
    B    C    D
    │  ┌─┼─┐
    E  F G H
      ┌┴┐
      I J
```

### Step 1
Complete `preorder(node, order)`.

```hint
First `visit(node, order);`, then `for (Node child : node.children) { preorder(child, order); }`.
```


```test
expect(isRecursive("preorder"), "Write `preorder` recursively.");
given("ArrayList<String> order = new ArrayList<>(); preorder(root, order);");
const got = call('String.join(" ", order)');
expect(got === "A B E C F I J G H D", `Preorder on this tree should visit A B E C F I J G H D. Got ${got || "nothing"}.`);
```

### Step 2
Complete `postorder(node, order)`.

```hint
The same two parts, the other way round: the loop first, then `visit(node, order);`.
```


```test
expect(isRecursive("postorder"), "Write `postorder` recursively.");
given("ArrayList<String> order = new ArrayList<>(); postorder(root, order);");
const got = call('String.join(" ", order)');
expect(got === "E B I J F G H C D A", `Postorder on this tree should visit E B I J F G H C D A. Got ${got || "nothing"}.`);
```

```starter
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }
}

public class Main {

    static Node root = buildTree("AB AC AD BE CF CG CH FI FJ");

    static void visit(Node node, ArrayList<String> order) {
        order.add(node.value);
        Viz.draw("visit " + node.value);
    }

    static void preorder(Node node, ArrayList<String> order) {
        // Step 1: visit node, then each child's subtree

    }

    static void postorder(Node node, ArrayList<String> order) {
        // Step 2: each child's subtree, then visit node

    }

    // Builds a tree from its links: "AB" makes B a child of A
    static Node buildTree(String links) {
        Node[] nodes = new Node[26];
        for (String link : links.split(" ")) {
            for (char name : link.toCharArray()) {
                if (nodes[name - 'A'] == null) {
                    nodes[name - 'A'] = new Node("" + name);
                }
            }
            Node parent = nodes[link.charAt(0) - 'A'];
            parent.children.add(nodes[link.charAt(1) - 'A']);
        }
        return nodes[0];
    }

    public static void main(String[] args) {
        ArrayList<String> order = new ArrayList<>();
        preorder(root, order);
        System.out.println("preorder:  " + String.join(" ", order));

        order = new ArrayList<>();
        postorder(root, order);
        System.out.println("postorder: " + String.join(" ", order));
    }
}
```

```solution
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }
}

public class Main {

    static Node root = buildTree("AB AC AD BE CF CG CH FI FJ");

    static void visit(Node node, ArrayList<String> order) {
        order.add(node.value);
        Viz.draw("visit " + node.value);
    }

    static void preorder(Node node, ArrayList<String> order) {
        visit(node, order);
        for (Node child : node.children) {
            preorder(child, order);
        }
    }

    static void postorder(Node node, ArrayList<String> order) {
        for (Node child : node.children) {
            postorder(child, order);
        }
        visit(node, order);
    }

    // Builds a tree from its links: "AB" makes B a child of A
    static Node buildTree(String links) {
        Node[] nodes = new Node[26];
        for (String link : links.split(" ")) {
            for (char name : link.toCharArray()) {
                if (nodes[name - 'A'] == null) {
                    nodes[name - 'A'] = new Node("" + name);
                }
            }
            Node parent = nodes[link.charAt(0) - 'A'];
            parent.children.add(nodes[link.charAt(1) - 'A']);
        }
        return nodes[0];
    }

    public static void main(String[] args) {
        ArrayList<String> order = new ArrayList<>();
        preorder(root, order);
        System.out.println("preorder:  " + String.join(" ", order));

        order = new ArrayList<>();
        postorder(root, order);
        System.out.println("postorder: " + String.join(" ", order));
    }
}
```

## Exercise: Putting traversals to work
id: c8-traversal-uses

Which order you need depends on the job.

**Preorder** handles a parent before its children. That's what you want for printing a tree as an outline, or exporting it as a document (XML is written this way): each heading is printed before what's under it.

**Postorder** handles the children first. That's what you want when a node's answer depends on its children's answers, like the space a folder takes on disk: you can only total a folder once you've totalled every folder inside it.

### Step 1
Complete `outline(node, depth)`: print the tree as an outline, one value per line, indented by two spaces per level of depth. The root is at depth 0.

```hint
`"  ".repeat(depth)` makes the indent. Print this node's line first, then call `outline(child, depth + 1)` for each child.
```


```test
expect(isRecursive("outline"), "Write `outline` recursively, with `depth + 1` for the children.");
const want = ["Cheese Inc", "  Retail", "    US", "    International", "      Europe", "      Asia", "      Africa", "  Manufacturing", "    Wheels", "    Slices"], got = lines("outline(company(), 0)");
expect(got.join("\n") === want.join("\n"), "`outline(company(), 0)` should print:\n" + want.join("\n") + "\nIt printed:\n" + (got.join("\n") || "nothing"));
```

### Step 2
Each `Folder` has a `name`, its own files' `size` in MB, and `children` (the folders inside it). Complete `totalSize(folder)`: the folder's own size plus the total sizes of everything inside it.

```hint
`int total = folder.size;`, then add `totalSize(child)` for each child.
```


```test
expect(isRecursive("totalSize"), "Write `totalSize` recursively: postorder, children first.");
check("totalSize(disk())", 1340);
check("totalSize(disk().children.get(0))", 860, "`totalSize` of the `photos` folder should be 860: its own 40, plus 300 in 2025 and 520 in 2026.");
check("totalSize(disk().children.get(1))", 380);
```

```starter
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }

    // Adds a child with this value, and returns it
    Node add(String value) {
        Node child = new Node(value);
        children.add(child);
        return child;
    }
}

class Folder {
    String name;
    int size;    // MB of files directly in this folder
    ArrayList<Folder> children = new ArrayList<>();

    Folder(String name, int size) {
        this.name = name;
        this.size = size;
    }

    Folder add(String name, int size) {
        Folder child = new Folder(name, size);
        children.add(child);
        return child;
    }
}

public class Main {

    // Print the tree as an outline: two spaces per level
    static void outline(Node node, int depth) {
        // Step 1

    }

    // MB in this folder and everything inside it
    static int totalSize(Folder folder) {
        // Step 2
        return 0;
    }

    static Node company() {
        Node top = new Node("Cheese Inc");
        Node retail = top.add("Retail");
        retail.add("US");
        Node world = retail.add("International");
        world.add("Europe");
        world.add("Asia");
        world.add("Africa");
        Node factory = top.add("Manufacturing");
        factory.add("Wheels");
        factory.add("Slices");
        return top;
    }

    static Folder disk() {
        Folder home = new Folder("home", 100);
        Folder photos = home.add("photos", 40);
        photos.add("2025", 300);
        photos.add("2026", 520);
        home.add("code", 80).add("java", 300);
        return home;
    }

    public static void main(String[] args) {
        outline(company(), 0);
        System.out.println("home uses " + totalSize(disk()) + " MB");
    }
}
```

```solution
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }

    // Adds a child with this value, and returns it
    Node add(String value) {
        Node child = new Node(value);
        children.add(child);
        return child;
    }
}

class Folder {
    String name;
    int size;    // MB of files directly in this folder
    ArrayList<Folder> children = new ArrayList<>();

    Folder(String name, int size) {
        this.name = name;
        this.size = size;
    }

    Folder add(String name, int size) {
        Folder child = new Folder(name, size);
        children.add(child);
        return child;
    }
}

public class Main {

    // Print the tree as an outline: two spaces per level
    static void outline(Node node, int depth) {
        System.out.println("  ".repeat(depth) + node.value);
        for (Node child : node.children) {
            outline(child, depth + 1);
        }
    }

    // MB in this folder and everything inside it
    static int totalSize(Folder folder) {
        int total = folder.size;
        for (Folder child : folder.children) {
            total += totalSize(child);
        }
        return total;
    }

    static Node company() {
        Node top = new Node("Cheese Inc");
        Node retail = top.add("Retail");
        retail.add("US");
        Node world = retail.add("International");
        world.add("Europe");
        world.add("Asia");
        world.add("Africa");
        Node factory = top.add("Manufacturing");
        factory.add("Wheels");
        factory.add("Slices");
        return top;
    }

    static Folder disk() {
        Folder home = new Folder("home", 100);
        Folder photos = home.add("photos", 40);
        photos.add("2025", 300);
        photos.add("2026", 520);
        home.add("code", 80).add("java", 300);
        return home;
    }

    public static void main(String[] args) {
        outline(company(), 0);
        System.out.println("home uses " + totalSize(disk()) + " MB");
    }
}
```

## Exercise: Breadth-first traversal
id: c8-breadth-first
viz: tree

A **breadth-first** traversal visits the tree level by level: the root, then everything at depth 1, then depth 2, and so on. Recursion won't do that, because recursion always goes deep first. Instead, use a **queue**:

```pseudo
BREADTH-FIRST(root)
  queue ← a queue holding just root
  while queue isn't empty
    node ← dequeue
    visit node
    enqueue each child of node
```

Children join the back of the queue, so they wait until everything already in it, the rest of the current level, has been visited. The starter uses Java's `ArrayDeque` from Chapter 3. Call `Viz.draw("visit " + node.value)` at each visit to watch the queue.

### Step 1
Complete `breadthFirst(root)`: return the values in breadth-first order.

```hint
`while (!queue.isEmpty())`: `Node node = queue.removeFirst();`, `order.add(node.value);`, the drawing, then `for (Node child : node.children) { queue.addLast(child); }`.
```


```test
check("breadthFirst(root)", [..."ABCDEFGHIJ"]);
check("breadthFirst(root.children.get(1))", [..."CFGHIJ"]);
check("breadthFirst(root.children.get(2))", ["D"]);
```

### Step 2
Complete `levels(root)`: a list with one list of values per level. Process the queue one level at a time: at the start of each level, the queue holds exactly that level's nodes, so `queue.size()` tells you how many to take.

```hint
Inside the `while` loop: `int count = queue.size();` and a new list for this level. Then loop `count` times, taking a node, adding its value to the level, and adding its children to the queue. After that, `result.add(level);`.
```


```test
check("levels(root)", [["A"], ["B", "C", "D"], ["E", "F", "G", "H"], ["I", "J"]]);
check("levels(root.children.get(1))", [["C"], ["F", "G", "H"], ["I", "J"]]);
```

### Step 3
Complete `widest(root)`: the most nodes on any one level. Use `levels`.

```hint
Loop over `levels(root)` and keep the largest `level.size()`.
```


```test
forbid("Math.max", "Collections");
check("widest(root)", 4);
check("widest(root.children.get(2))", 1);
```

```starter
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }
}

public class Main {

    static Node root = buildTree("AB AC AD BE CF CG CH FI FJ");

    static ArrayList<String> breadthFirst(Node root) {
        ArrayList<String> order = new ArrayList<>();
        ArrayDeque<Node> queue = new ArrayDeque<>();
        queue.addLast(root);
        // Step 1: while the queue isn't empty, take a node from the front,
        //         visit it, and add its children at the back

        return order;
    }

    static ArrayList<ArrayList<String>> levels(Node root) {
        ArrayList<ArrayList<String>> result = new ArrayList<>();
        ArrayDeque<Node> queue = new ArrayDeque<>();
        queue.addLast(root);
        // Step 2

        return result;
    }

    static int widest(Node root) {
        // Step 3
        return 0;
    }

    // Builds a tree from its links: "AB" makes B a child of A
    static Node buildTree(String links) {
        Node[] nodes = new Node[26];
        for (String link : links.split(" ")) {
            for (char name : link.toCharArray()) {
                if (nodes[name - 'A'] == null) {
                    nodes[name - 'A'] = new Node("" + name);
                }
            }
            Node parent = nodes[link.charAt(0) - 'A'];
            parent.children.add(nodes[link.charAt(1) - 'A']);
        }
        return nodes[0];
    }

    public static void main(String[] args) {
        System.out.println(String.join(" ", breadthFirst(root)));
        System.out.println(levels(root));
        System.out.println("widest level: " + widest(root));
    }
}
```

```solution
import java.util.*;

class Node {
    String value;
    ArrayList<Node> children = new ArrayList<>();

    Node(String value) {
        this.value = value;
    }
}

public class Main {

    static Node root = buildTree("AB AC AD BE CF CG CH FI FJ");

    static ArrayList<String> breadthFirst(Node root) {
        ArrayList<String> order = new ArrayList<>();
        ArrayDeque<Node> queue = new ArrayDeque<>();
        queue.addLast(root);
        while (!queue.isEmpty()) {
            Node node = queue.removeFirst();
            order.add(node.value);
            Viz.draw("visit " + node.value);
            for (Node child : node.children) {
                queue.addLast(child);
            }
        }
        return order;
    }

    static ArrayList<ArrayList<String>> levels(Node root) {
        ArrayList<ArrayList<String>> result = new ArrayList<>();
        ArrayDeque<Node> queue = new ArrayDeque<>();
        queue.addLast(root);
        while (!queue.isEmpty()) {
            int count = queue.size();
            ArrayList<String> level = new ArrayList<>();
            for (int i = 0; i < count; i++) {
                Node node = queue.removeFirst();
                level.add(node.value);
                for (Node child : node.children) {
                    queue.addLast(child);
                }
            }
            result.add(level);
        }
        return result;
    }

    static int widest(Node root) {
        int most = 0;
        for (ArrayList<String> level : levels(root)) {
            if (level.size() > most) {
                most = level.size();
            }
        }
        return most;
    }

    // Builds a tree from its links: "AB" makes B a child of A
    static Node buildTree(String links) {
        Node[] nodes = new Node[26];
        for (String link : links.split(" ")) {
            for (char name : link.toCharArray()) {
                if (nodes[name - 'A'] == null) {
                    nodes[name - 'A'] = new Node("" + name);
                }
            }
            Node parent = nodes[link.charAt(0) - 'A'];
            parent.children.add(nodes[link.charAt(1) - 'A']);
        }
        return nodes[0];
    }

    public static void main(String[] args) {
        System.out.println(String.join(" ", breadthFirst(root)));
        System.out.println(levels(root));
        System.out.println("widest level: " + widest(root));
    }
}
```

## Quiz: Traversal orders
id: c8-quiz-traversal

All questions are about this tree:

```output
         1
     ┌───┴───┐
     2       3
   ┌─┴─┐   ┌─┴─┐
   4   5   6   7
       │
       8
```

### Question
What is the **preorder** traversal?
- [x] 1 2 4 5 8 3 6 7
- [ ] 4 8 5 2 6 7 3 1
- [ ] 1 2 3 4 5 6 7 8
- [ ] 4 2 8 5 1 6 3 7
> Each node, then its subtrees left to right: 1, then all of 2's subtree (2 4 5 8), then 3's (3 6 7).

### Question
What is the **postorder** traversal?
- [ ] 1 2 4 5 8 3 6 7
- [x] 4 8 5 2 6 7 3 1
- [ ] 8 7 6 5 4 3 2 1
- [ ] 4 5 8 2 6 7 3 1
> Each node comes after everything below it. 5 waits for 8; 2 waits for 4, 8 and 5; the root comes last.

### Question
What is the **breadth-first** traversal?
- [ ] 1 2 4 5 8 3 6 7
- [x] 1 2 3 4 5 6 7 8
- [ ] 1 3 2 7 6 5 4 8
- [ ] 8 4 5 6 7 2 3 1
> Level by level, left to right: depth 0, then 1, then 2, then 3.

### Question
You need to delete every node of a tree, and a node may only be deleted once nothing below it is left. Which traversal?
- [ ] Preorder
- [x] Postorder
- [ ] Breadth-first
- [ ] Any of them
> Postorder handles every child before its parent.

### Question
What data structure does a breadth-first traversal use?
- [ ] A stack
- [x] A queue
- [ ] A sorted list
- [ ] Nothing: it's recursive
> First in, first out: nodes are visited in the order they were discovered, level by level.

# Lesson: Binary trees

Every node has at most two children: left and right.

## Exercise: Binary tree basics
id: c8-binary-basics
viz: tree

In a **binary tree**, every node has at most two children, called its **left child** and **right child**. Instead of a list of children, each node has two fields, either of which can be `null`:

```java
class Node {
    int value;
    Node left;
    Node right;
}
```

Binary trees are the most common trees in data structures: they store arithmetic expressions, model yes/no decisions, and (from the next chapter on) make searching and sorting fast.

With a binary tree, recursive methods usually take `null` as the base case: the empty tree. Then a leaf needs no special treatment, because both its children are `null`.

### Step 1
Complete `size(node)`: the number of nodes in the tree rooted at `node`, where `null` is an empty tree of size 0.

```hint
`if (node == null) { return 0; }`, then `return 1 + size(node.left) + size(node.right);`.
```


```test
expect(isRecursive("size"), "Write `size` recursively.");
check("size(root)", 9);
check("size(null)", 0);
check("size(root.right)", 3, "`size(root.right)` should be 3: 10, 14 and 13.");
```

### Step 2
Complete `height(node)`. A single node has height 0, so the empty tree has height -1. That makes the rule simple: `1 + ` the taller of the two subtrees' heights.

```hint
Save both heights in variables first: `int l = height(node.left);` and `int r = height(node.right);`. Then return 1 more than the bigger one.
```


```test
forbid("Math.max");
expect(isRecursive("height"), "Write `height` recursively.");
check("height(root)", 3);
check("height(null)", -1);
check("height(new Node(5))", 0);
check("height(root.left)", 2);
```

### Step 3
A binary tree is **proper** (or full) if every node has either 0 or 2 children, never exactly one. Complete `isProper(node)`. The empty tree counts as proper.

```hint
Three cases: `node == null` is proper. If exactly one child is `null`, that is `(node.left == null) != (node.right == null)`, it isn't. Otherwise both subtrees have to be proper.
```


```test
expect(isRecursive("isProper"), "Write `isProper` recursively.");
check("isProper(root)", false, "`isProper(root)` should be `false`: node 10 has only a right child.");
check("isProper(null)", true);
for (const [t, want] of [[[1, 2, 3], true], [[1, [2, 4, 5], 3], true], [[1, [2, 4, 5], [3, 6, null]], false], [[1, [2, 4, null], 3], false]]) { givenTree("t", t); check("isProper(t)", want); }
```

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

    static Node root = new Node(8,
            new Node(3,
                    new Node(1),
                    new Node(6, new Node(4), new Node(7))),
            new Node(10,
                    null,
                    new Node(14, new Node(13), null)));

    static int size(Node node) {
        // Step 1
        return 0;
    }

    static int height(Node node) {
        // Step 2
        return 0;
    }

    static boolean isProper(Node node) {
        // Step 3
        return false;
    }

    public static void main(String[] args) {
        System.out.println("size: " + size(root));
        System.out.println("height: " + height(root));
        System.out.println("proper: " + isProper(root));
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

    static Node root = new Node(8,
            new Node(3,
                    new Node(1),
                    new Node(6, new Node(4), new Node(7))),
            new Node(10,
                    null,
                    new Node(14, new Node(13), null)));

    static int size(Node node) {
        if (node == null) {
            return 0;
        }
        return 1 + size(node.left) + size(node.right);
    }

    static int height(Node node) {
        if (node == null) {
            return -1;
        }
        int l = height(node.left);
        int r = height(node.right);
        return 1 + (l > r ? l : r);
    }

    static boolean isProper(Node node) {
        if (node == null) {
            return true;
        }
        if ((node.left == null) != (node.right == null)) {
            return false;
        }
        return isProper(node.left) && isProper(node.right);
    }

    public static void main(String[] args) {
        System.out.println("size: " + size(root));
        System.out.println("height: " + height(root));
        System.out.println("proper: " + isProper(root));
    }
}
```

## Exercise: Three depth-first orders
id: c8-binary-traversals
viz: tree

A binary node has just two subtrees, so there are three places to visit it in a depth-first traversal:

| Order | Steps |
|---|---|
| **Preorder** | visit, left, right |
| **Inorder** | left, visit, right |
| **Postorder** | left, right, visit |

Inorder is new: it only makes sense when there's a left and a right. As before, `visit(node, order)` adds the node's value to the list `order` and takes a picture.

### Step 1
Complete `preorder(node, order)`. An empty tree (`null`) has nothing to visit.

```hint
`if (node == null) { return; }`, then `visit(node, order);`, `preorder(node.left, order);`, `preorder(node.right, order);`.
```


```test
check("ArrayList<Integer> order = new ArrayList<>(); preorder(root, order); order", [8, 3, 1, 6, 4, 7, 10, 14, 13]);
```

### Step 2
Complete `inorder(node, order)`.

```hint
The visit goes between the two recursive calls.
```


```test
check("ArrayList<Integer> order = new ArrayList<>(); inorder(root, order); order", [1, 3, 4, 6, 7, 8, 10, 13, 14]);
```

### Step 3
Complete `postorder(node, order)`.

```hint
The visit goes last.
```


```test
check("ArrayList<Integer> order = new ArrayList<>(); postorder(root, order); order", [1, 4, 7, 6, 3, 13, 14, 10, 8]);
```

Look at the inorder result: the values come out **sorted**. That's no accident. In this tree, everything in a node's left subtree is smaller than it, and everything in its right subtree is bigger. It's a *binary search tree*, and you'll build them in the next chapter.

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

    static Node root = new Node(8,
            new Node(3,
                    new Node(1),
                    new Node(6, new Node(4), new Node(7))),
            new Node(10,
                    null,
                    new Node(14, new Node(13), null)));

    static void visit(Node node, ArrayList<Integer> order) {
        order.add(node.value);
        Viz.draw("visit " + node.value);
    }

    static void preorder(Node node, ArrayList<Integer> order) {
        // Step 1: visit, left, right

    }

    static void inorder(Node node, ArrayList<Integer> order) {
        // Step 2: left, visit, right

    }

    static void postorder(Node node, ArrayList<Integer> order) {
        // Step 3: left, right, visit

    }

    public static void main(String[] args) {
        ArrayList<Integer> order = new ArrayList<>();
        preorder(root, order);
        System.out.println("preorder:  " + order);

        order = new ArrayList<>();
        inorder(root, order);
        System.out.println("inorder:   " + order);

        order = new ArrayList<>();
        postorder(root, order);
        System.out.println("postorder: " + order);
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

    static Node root = new Node(8,
            new Node(3,
                    new Node(1),
                    new Node(6, new Node(4), new Node(7))),
            new Node(10,
                    null,
                    new Node(14, new Node(13), null)));

    static void visit(Node node, ArrayList<Integer> order) {
        order.add(node.value);
        Viz.draw("visit " + node.value);
    }

    static void preorder(Node node, ArrayList<Integer> order) {
        if (node == null) {
            return;
        }
        visit(node, order);
        preorder(node.left, order);
        preorder(node.right, order);
    }

    static void inorder(Node node, ArrayList<Integer> order) {
        if (node == null) {
            return;
        }
        inorder(node.left, order);
        visit(node, order);
        inorder(node.right, order);
    }

    static void postorder(Node node, ArrayList<Integer> order) {
        if (node == null) {
            return;
        }
        postorder(node.left, order);
        postorder(node.right, order);
        visit(node, order);
    }

    public static void main(String[] args) {
        ArrayList<Integer> order = new ArrayList<>();
        preorder(root, order);
        System.out.println("preorder:  " + order);

        order = new ArrayList<>();
        inorder(root, order);
        System.out.println("inorder:   " + order);

        order = new ArrayList<>();
        postorder(root, order);
        System.out.println("postorder: " + order);
    }
}
```

## Exercise: Expression trees
id: c8-expression-tree
viz: tree

An arithmetic expression is a binary tree: each **internal node is an operator**, and its two subtrees are its operands. The **leaves are the numbers and variables**. Here is `a * (b - 5) + 3 / c`:

```output
            +
        ┌───┴───┐
        *       /
      ┌─┴─┐   ┌─┴─┐
      a   -   3   c
        ┌─┴─┐
        b   5
```

No parentheses needed: the tree's shape says what's computed first. The traversals each do a job:

- **Inorder** prints the expression in normal (infix) form, with a parenthesis around each operator's piece.
- **Postorder** evaluates it: a node can only compute once both its children have.

In this exercise every node's value is a `String`: an operator, a number like `"5"`, or a variable name like `"a"`. The map `env` holds each variable's value, such as a = 2, b = 7 and c = 4.

### Step 1
Complete `toInfix(node)`: a leaf is just `node.value`; any other node is `"("` + its left side + `" "` + its operator + `" "` + its right side + `")"`.

```hint
A leaf has no left child: `if (node.left == null) { return node.value; }`. Then one `return` with two recursive calls.
```


```test
expect(isRecursive("toInfix"), "Write `toInfix` recursively.");
check("toInfix(expr)", "((a * (b - 5)) + (3 / c))");
check('toInfix(new Node("7"))', "7");
check('toInfix(new Node("-", new Node("10"), new Node("x")))', "(10 - x)");
```

### Step 2
Complete `evaluate(node, env)`. A leaf that's a number is its own value; a leaf that's a name is `env.get(name)`. An operator node evaluates its left and right sides, then applies `+`, `-`, `*` or `/`.

```hint
For a leaf: `if (Character.isDigit(node.value.charAt(0))) { return Double.parseDouble(node.value); }`, else `return env.get(node.value);`. For an operator, first `double left = evaluate(node.left, env);` and the same for `right`.
```


```test
expect(isRecursive("evaluate"), "Write `evaluate` recursively: both sides first, then the operator.");
const env = (o) => given(`HashMap<String, Double> env = new HashMap<>(); ${Object.entries(o).map(([k, v]) => `env.put("${k}", ${v}.0);`).join(" ")}`, `setting ${Object.entries(o).map(([k, v]) => `${k} = ${v}`).join(", ")}`);
env({ a: 2, b: 7, c: 4 });
check("evaluate(expr, env)", 4.75, "With a = 2, b = 7, c = 4: 2 * (7 - 5) + 3 / 4 = 4.75.");
env({ a: 1, b: 5, c: 3 });
check("evaluate(expr, env)", 1);
env({ x: 4 });
check('evaluate(new Node("9"), env)', 9);
check('evaluate(new Node("-", new Node("10"), new Node("x")), env)', 6);
```

### Step 3
Build expression trees from **postfix**, with a stack, as in Chapter 3. Complete `build(postfix)`. For each token: an operator pops its right operand, then its left, and pushes a new node joining them. Anything else is a leaf: push a node for it. At the end, the stack holds the whole tree.

```hint
For an operator: `Node right = stack.pop();`, `Node left = stack.pop();`, `stack.push(new Node(token, left, right));`. For the rest: `stack.push(new Node(token));`. Return `stack.pop()`.
```


```test
check('build("a b 5 - * 3 c / +") == null', false, "`build` should return the root of the tree.");
check('toInfix(build("a b 5 - * 3 c / +"))', "((a * (b - 5)) + (3 / c))");
check('evaluate(build("2 3 4 * +"), new HashMap<>())', 14);
check('evaluate(build("24 10 7 - / 34 +"), new HashMap<>())', 42);
```

Postorder is postfix, preorder is prefix, and inorder (with parentheses) is infix: the three notations from Chapter 3 are three traversals of the same tree.

```starter
import java.util.*;

class Node {
    String value;
    Node left;
    Node right;

    Node(String value) {
        this.value = value;
    }

    Node(String value, Node left, Node right) {
        this.value = value;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    // a * (b - 5) + 3 / c
    static Node expr = new Node("+",
            new Node("*",
                    new Node("a"),
                    new Node("-", new Node("b"), new Node("5"))),
            new Node("/", new Node("3"), new Node("c")));

    static boolean isOperator(String s) {
        return s.equals("+") || s.equals("-") || s.equals("*") || s.equals("/");
    }

    static String toInfix(Node node) {
        // Step 1
        return "";
    }

    static double evaluate(Node node, HashMap<String, Double> env) {
        // Step 2
        return 0;
    }

    static Node build(String postfix) {
        // Step 3
        return null;
    }

    public static void main(String[] args) {
        HashMap<String, Double> env = new HashMap<>();
        env.put("a", 2.0);
        env.put("b", 7.0);
        env.put("c", 4.0);
        System.out.println(toInfix(expr));
        System.out.println(evaluate(expr, env));
    }
}
```

```solution
import java.util.*;

class Node {
    String value;
    Node left;
    Node right;

    Node(String value) {
        this.value = value;
    }

    Node(String value, Node left, Node right) {
        this.value = value;
        this.left = left;
        this.right = right;
    }
}

public class Main {

    // a * (b - 5) + 3 / c
    static Node expr = new Node("+",
            new Node("*",
                    new Node("a"),
                    new Node("-", new Node("b"), new Node("5"))),
            new Node("/", new Node("3"), new Node("c")));

    static boolean isOperator(String s) {
        return s.equals("+") || s.equals("-") || s.equals("*") || s.equals("/");
    }

    static String toInfix(Node node) {
        if (node.left == null) {
            return node.value;
        }
        return "(" + toInfix(node.left) + " " + node.value + " "
                + toInfix(node.right) + ")";
    }

    static double evaluate(Node node, HashMap<String, Double> env) {
        if (node.left == null) {
            if (Character.isDigit(node.value.charAt(0))) {
                return Double.parseDouble(node.value);
            }
            return env.get(node.value);
        }
        double left = evaluate(node.left, env);
        double right = evaluate(node.right, env);
        if (node.value.equals("+")) {
            return left + right;
        } else if (node.value.equals("-")) {
            return left - right;
        } else if (node.value.equals("*")) {
            return left * right;
        } else {
            return left / right;
        }
    }

    static Node build(String postfix) {
        Stack<Node> stack = new Stack<>();
        for (String token : postfix.split(" ")) {
            if (isOperator(token)) {
                Node right = stack.pop();
                Node left = stack.pop();
                stack.push(new Node(token, left, right));
            } else {
                stack.push(new Node(token));
            }
        }
        return stack.pop();
    }

    public static void main(String[] args) {
        HashMap<String, Double> env = new HashMap<>();
        env.put("a", 2.0);
        env.put("b", 7.0);
        env.put("c", 4.0);
        System.out.println(toInfix(expr));
        System.out.println(evaluate(expr, env));
    }
}
```

## Quiz: Binary trees
id: c8-quiz-binary

For a **proper** binary tree (every node has 0 or 2 children), with n nodes, i internal nodes, v leaves and height h:

| Fact | Meaning |
|---|---|
| v = i + 1 | one more leaf than internal nodes |
| n = 2v - 1 | so n is always odd |
| v ≤ 2ʰ | at most 2ʰ leaves at height h |
| h ≥ log₂(n + 1) - 1 | the shortest it can be |

### Question
A proper binary tree has 7 internal nodes. How many leaves does it have?
- [ ] 7
- [x] 8
- [ ] 14
- [ ] 15
> v = i + 1 = 8. Every internal node has 2 children, and every node but the root is someone's child.

### Question
What is the most nodes a binary tree of height 3 can have?
- [ ] 8
- [ ] 9
- [x] 15
- [ ] 16
> Full levels: 1 + 2 + 4 + 8 = 15, which is 2^(h+1) - 1.

### Question
A binary tree holds 1,000 nodes. What is the smallest height it can have?
- [ ] 3
- [x] 9
- [ ] 10
- [ ] 999
> Height 9 holds up to 2¹⁰ - 1 = 1023 nodes. Height 8 holds only 511. That shortest-possible height is what makes balanced trees fast (Chapter 10).

### Question
Which traversal of an expression tree gives its **postfix** form?
- [ ] Preorder
- [ ] Inorder
- [x] Postorder
- [ ] Breadth-first
> Both operands, then the operator: exactly postfix.

### Question
In which order does an **inorder** traversal visit a node?
- [ ] Before both subtrees
- [x] After its left subtree, before its right subtree
- [ ] After both subtrees
- [ ] Level by level
> Left, visit, right.

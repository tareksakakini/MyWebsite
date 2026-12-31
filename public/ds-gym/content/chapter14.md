---
chapter: 14
title: Minimum Spanning Trees
---

You need to connect a set of buildings with network cable, or towns with roads, or circuit pins with wire. Every connection has a cost. What's the cheapest set of connections that links everything? That's a **minimum spanning tree**. In this chapter you'll see why trying every possibility is hopeless, then write the two classic greedy algorithms that solve it fast: **Kruskal's**, which uses union-find, and **Prim's**, which grows one tree. Along the way, you'll use Kruskal's algorithm to build mazes.

# Lesson: Spanning trees

Connecting every vertex, as cheaply as possible.

## Exercise: Spanning trees
id: c14-spanning
viz: graph

A **spanning tree** of a connected graph is a set of its edges that connects **every** vertex, with no cycles. Any connected graph has one, and usually many. A spanning tree of n vertices always has exactly **n − 1** edges: one fewer and something is cut off, one more and there's a cycle.

In a weighted graph, some spanning trees cost more than others. The one with the smallest total weight is the **minimum spanning tree** (MST).

Edges here are objects with the fields `from`, `to` and `weight`. They print like `A-B 7`: the vertices 0, 1, 2, ... are shown as letters. A graph is an array of edges, and a tree is an `ArrayList` of them.

### Step 1
Complete `isSpanningTree(n, tree)`: `true` if the edges in `tree` connect all `n` vertices without a cycle. Use Chapter 12's `UnionFind`: go through the edges, and if an edge joins two vertices that are already connected, it closes a cycle. A set of edges with no cycle is a spanning tree exactly when there are `n - 1` of them.

```hint
`if (tree.size() != n - 1) { return false; }`. Then for each `Edge e`: `if (sets.connected(e.from, e.to)) { return false; }`, and `sets.union(e.from, e.to);`.
```


```test
const tree = (...es) => `ArrayList<Edge> t = new ArrayList<>(); ${es.map((e) => `t.add(new Edge(${e}));`).join(" ")}`;
given(tree("0, 1, 1", "1, 2, 2", "2, 3, 3"), "making the tree A-B, B-C, C-D");
check("isSpanningTree(4, t)", true);
given(tree("0, 1, 1", "1, 2, 2"), "making the tree A-B, B-C");
check("isSpanningTree(4, t)", false, "Only 2 edges for 4 vertices: D isn't connected.");
given(tree("0, 1, 1", "1, 2, 2", "0, 2, 4"));
check("isSpanningTree(4, t)", false, "With the edges A-B, B-C and A-C, there are 3 edges, but A, B, C form a cycle and D is left out.");
given(tree("0, 1, 1", "1, 2, 2", "2, 3, 3", "0, 2, 4"));
check("isSpanningTree(4, t)", false, "4 edges for 4 vertices is one too many.");
check("isSpanningTree(1, new ArrayList<Edge>())", true, "A single vertex needs no edges: `isSpanningTree(1, ...)` with an empty list should be `true`.");
```

### Step 2
If every edge has the same weight, every spanning tree costs the same, so **any** spanning tree is a minimum one, and BFS finds one: each time BFS reaches a new vertex, the edge it came along joins the tree. Complete `bfsTree(weight, start)`, returning those edges in the order BFS finds them. The graph is given as an adjacency matrix: there's an edge from `v` to `w` if `weight[v][w] > 0`.

```hint
The BFS of Chapter 13, with `for (int w = 0; w < weight.length; w++)` and `if (weight[v][w] > 0 && !visited[w])`: mark `w`, `tree.add(new Edge(v, w, weight[v][w]));`, and add `w` to the queue.
```


```test
check("bfsTree(matrix(4, small), A).toString()", "[A-B 1, A-C 4, B-D 5]");
check("isSpanningTree(8, bfsTree(matrix(8, edges), A))", true);
check("bfsTree(new int[1][1], 0).toString()", "[]");
```

### Step 3
Complete `treeWeight(tree)`: the total weight of the edges in a tree. Then look at the output: on a weighted graph, the BFS tree is a spanning tree, but not the cheapest. The next lessons find the real minimum, which weighs 23.

```hint
`for (Edge e : tree) { total += e.weight; }`
```


```test
given("ArrayList<Edge> t = new ArrayList<>(); t.add(new Edge(0, 1, 1)); t.add(new Edge(1, 2, 2)); t.add(new Edge(2, 3, 3));", "making a tree with the weights 1, 2 and 3");
check("treeWeight(t)", 6);
check("treeWeight(new ArrayList<Edge>())", 0);
check("treeWeight(bfsTree(matrix(8, edges), A))", 33);
```

```starter
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    // A smaller graph, with 4 vertices
    static Edge[] small = {
        new Edge(A, B, 1), new Edge(A, C, 4), new Edge(B, C, 2),
        new Edge(B, D, 5), new Edge(C, D, 3),
    };

    // The adjacency matrix with the weights, 0 where there's no edge
    static int[][] matrix(int n, Edge[] edges) {
        int[][] weight = new int[n][n];
        for (Edge e : edges) {
            weight[e.from][e.to] = e.weight;
            weight[e.to][e.from] = e.weight;
        }
        return weight;
    }

    static boolean isSpanningTree(int n, ArrayList<Edge> tree) {
        UnionFind sets = new UnionFind(n);
        // Step 1
        return false;
    }

    static ArrayList<Edge> bfsTree(int[][] weight, int start) {
        ArrayList<Edge> tree = new ArrayList<>();
        // Step 2

        return tree;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        // Step 3
        return 0;
    }

    public static void main(String[] args) {
        ArrayList<Edge> tree = bfsTree(matrix(8, edges), A);
        System.out.println("BFS tree: " + tree);
        System.out.println("weight: " + treeWeight(tree));
    }
}
```

```solution
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    // A smaller graph, with 4 vertices
    static Edge[] small = {
        new Edge(A, B, 1), new Edge(A, C, 4), new Edge(B, C, 2),
        new Edge(B, D, 5), new Edge(C, D, 3),
    };

    // The adjacency matrix with the weights, 0 where there's no edge
    static int[][] matrix(int n, Edge[] edges) {
        int[][] weight = new int[n][n];
        for (Edge e : edges) {
            weight[e.from][e.to] = e.weight;
            weight[e.to][e.from] = e.weight;
        }
        return weight;
    }

    static boolean isSpanningTree(int n, ArrayList<Edge> tree) {
        UnionFind sets = new UnionFind(n);
        if (tree.size() != n - 1) {
            return false;
        }
        for (Edge e : tree) {
            if (sets.connected(e.from, e.to)) {
                return false;
            }
            sets.union(e.from, e.to);
        }
        return true;
    }

    static ArrayList<Edge> bfsTree(int[][] weight, int start) {
        ArrayList<Edge> tree = new ArrayList<>();
        boolean[] visited = new boolean[weight.length];
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        visited[start] = true;
        queue.add(start);
        while (!queue.isEmpty()) {
            int v = queue.remove();
            for (int w = 0; w < weight.length; w++) {
                if (weight[v][w] > 0 && !visited[w]) {
                    visited[w] = true;
                    tree.add(new Edge(v, w, weight[v][w]));
                    queue.add(w);
                }
            }
        }
        return tree;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        ArrayList<Edge> tree = bfsTree(matrix(8, edges), A);
        System.out.println("BFS tree: " + tree);
        System.out.println("weight: " + treeWeight(tree));
    }
}
```

## Exercise: Brute force
id: c14-brute-force
viz: graph

One way to find the minimum spanning tree: try them all. Pick every possible set of n − 1 edges, keep the ones that are spanning trees, and remember the lightest.

How do you go through every set of edges? With Chapter 12's **bit vectors**: number the edges, and let bit i say whether edge i is in the set. With m edges, the sets are simply the numbers from 0 to 2ᵐ − 1. The given `pick(edges, set)` returns the edges whose bit is set, and `Integer.bitCount(set)` is Java's own method for counting them.

The small graph from the last exercise has 8 spanning trees. How many does a bigger graph have? For a **complete** graph on n vertices, the answer is n<sup>n−2</sup> (Cayley's formula):

```output
 n    spanning trees
 6             1,296
 8           262,144
10       100,000,000
12    61,917,364,224
```

### Step 1
Complete `countSpanningTrees(n, edges)`: go through every set of edges, and count the ones that have `n - 1` edges and are spanning trees (`isSpanningTree` is given). The tests check Cayley's formula on complete graphs.

```hint
`for (int set = 0; set < (1 << edges.length); set++)`: `if (Integer.bitCount(set) == n - 1 && isSpanningTree(n, pick(edges, set))) { count++; }`.
```


```test
check("countSpanningTrees(4, small)", 8);
for (const n of [2, 3, 4, 5]) check(`countSpanningTrees(${n}, completeGraph(${n}))`, n ** (n - 2), `A complete graph on ${n} vertices has ${n ** (n - 2)} spanning trees (${n} to the power ${n - 2}), but \`countSpanningTrees\` found ${call(`countSpanningTrees(${n}, completeGraph(${n}))`)}.`);
```

### Step 2
Complete `bruteForce(n, edges)`: the spanning tree with the smallest total weight, as a list of edges. (If several tie, return the first one found.)

```hint
The same loop, keeping `best`, which starts as `null`: if a spanning tree `tree` is found and `best == null || treeWeight(tree) < treeWeight(best)`, then `best = tree;`.
```


```test
check("bruteForce(4, small).toString()", "[A-B 1, B-C 2, C-D 3]");
check("treeWeight(bruteForce(8, edges))", 23, "The network's minimum spanning tree weighs 23.");
check("bruteForce(1, new Edge[0]).toString()", "[]");
```

That's the right answer, but how long does it take? Checking one tree takes about n steps, and a complete graph has n<sup>n−2</sup> of them: O(n<sup>n−1</sup>). For just 20 vertices, that's 20<sup>19</sup> ≈ 5 × 10<sup>24</sup> steps; a computer doing a billion per second would need about 160 million years. Even the network above, with only 12 edges, has 792 sets of 7 edges to check.

```starter
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    // A smaller graph, with 4 vertices
    static Edge[] small = {
        new Edge(A, B, 1), new Edge(A, C, 4), new Edge(B, C, 2),
        new Edge(B, D, 5), new Edge(C, D, 3),
    };

    // The edges whose bit is set
    static ArrayList<Edge> pick(Edge[] edges, int set) {
        ArrayList<Edge> chosen = new ArrayList<>();
        for (int i = 0; i < edges.length; i++) {
            if ((set & (1 << i)) != 0) {
                chosen.add(edges[i]);
            }
        }
        return chosen;
    }

    static int countSpanningTrees(int n, Edge[] edges) {
        int count = 0;
        // Step 1

        return count;
    }

    static ArrayList<Edge> bruteForce(int n, Edge[] edges) {
        ArrayList<Edge> best = new ArrayList<>();
        // Step 2

        return best;
    }

    static boolean isSpanningTree(int n, ArrayList<Edge> tree) {
        if (tree.size() != n - 1) {
            return false;
        }
        UnionFind sets = new UnionFind(n);
        for (Edge e : tree) {
            if (sets.connected(e.from, e.to)) {
                return false;
            }
            sets.union(e.from, e.to);
        }
        return true;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    // n vertices, every pair joined by an edge of weight 1
    static Edge[] completeGraph(int n) {
        Edge[] all = new Edge[n * (n - 1) / 2];
        int count = 0;
        for (int a = 0; a < n; a++) {
            for (int b = a + 1; b < n; b++) {
                all[count++] = new Edge(a, b, 1);
            }
        }
        return all;
    }

    public static void main(String[] args) {
        System.out.println("spanning trees of the small graph: "
                + countSpanningTrees(4, small));
        ArrayList<Edge> tree = bruteForce(8, edges);
        System.out.println("cheapest: " + treeWeight(tree));
    }
}
```

```solution
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    // A smaller graph, with 4 vertices
    static Edge[] small = {
        new Edge(A, B, 1), new Edge(A, C, 4), new Edge(B, C, 2),
        new Edge(B, D, 5), new Edge(C, D, 3),
    };

    // The edges whose bit is set
    static ArrayList<Edge> pick(Edge[] edges, int set) {
        ArrayList<Edge> chosen = new ArrayList<>();
        for (int i = 0; i < edges.length; i++) {
            if ((set & (1 << i)) != 0) {
                chosen.add(edges[i]);
            }
        }
        return chosen;
    }

    static int countSpanningTrees(int n, Edge[] edges) {
        int count = 0;
        for (int set = 0; set < (1 << edges.length); set++) {
            if (Integer.bitCount(set) == n - 1
                    && isSpanningTree(n, pick(edges, set))) {
                count++;
            }
        }
        return count;
    }

    static ArrayList<Edge> bruteForce(int n, Edge[] edges) {
        ArrayList<Edge> best = null;
        for (int set = 0; set < (1 << edges.length); set++) {
            if (Integer.bitCount(set) == n - 1) {
                ArrayList<Edge> tree = pick(edges, set);
                if (isSpanningTree(n, tree)
                        && (best == null || treeWeight(tree) < treeWeight(best))) {
                    best = tree;
                }
            }
        }
        return best;
    }

    static boolean isSpanningTree(int n, ArrayList<Edge> tree) {
        if (tree.size() != n - 1) {
            return false;
        }
        UnionFind sets = new UnionFind(n);
        for (Edge e : tree) {
            if (sets.connected(e.from, e.to)) {
                return false;
            }
            sets.union(e.from, e.to);
        }
        return true;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    // n vertices, every pair joined by an edge of weight 1
    static Edge[] completeGraph(int n) {
        Edge[] all = new Edge[n * (n - 1) / 2];
        int count = 0;
        for (int a = 0; a < n; a++) {
            for (int b = a + 1; b < n; b++) {
                all[count++] = new Edge(a, b, 1);
            }
        }
        return all;
    }

    public static void main(String[] args) {
        System.out.println("spanning trees of the small graph: "
                + countSpanningTrees(4, small));
        ArrayList<Edge> tree = bruteForce(8, edges);
        System.out.println("cheapest: " + treeWeight(tree));
    }
}
```

## Quiz: Spanning trees
id: c14-quiz-spanning

### Question
How many edges does a spanning tree of a 10-vertex graph have?
- [ ] 10
- [x] 9
- [ ] 45
- [ ] It depends on the graph
> Always n − 1: every tree on n vertices has n − 1 edges.

### Question
How many spanning trees does a complete graph on 5 vertices have?
- [ ] 5
- [ ] 25
- [x] 125
- [ ] 3,125
> Cayley's formula: n<sup>n−2</sup> = 5³ = 125.

### Question
When is a breadth-first search tree also a minimum spanning tree?
- [x] When every edge has the same weight
- [ ] Always
- [ ] Never
- [ ] When the graph is complete
> With equal weights, every spanning tree has the same total, so any one is minimum. With different weights, BFS ignores them.

### Question
Why is trying every spanning tree hopeless for large graphs?
- [ ] It might give the wrong answer
- [x] There can be n<sup>n−2</sup> spanning trees: the work grows faster than exponentially
- [ ] It needs a union-find
- [ ] Java can't count that far
> For 20 vertices, that's over 10<sup>22</sup> trees.

### Question
In a graph where all edge weights are different, how many minimum spanning trees are there?
- [x] Exactly one
- [ ] Always at least two
- [ ] n − 1
- [ ] It depends on where you start
> With distinct weights the MST is unique. With ties there can be several, all with the same total weight.

# Lesson: Kruskal's algorithm

The cheapest edges first.

## Exercise: Kruskal's algorithm
id: c14-kruskal
viz: graph

Joseph Kruskal's algorithm (1956) is beautifully simple. Start with every vertex as its own tiny tree: a forest. Then go through the edges from **lightest to heaviest**. Take each edge that joins two **different** trees, merging them into one. Skip any edge whose ends are already in the same tree, because it would make a cycle.

How do you tell whether two vertices are already in the same tree, quickly? That's exactly what Chapter 12's **union-find** does: `connected(a, b)` tells whether they're in the same tree, and `union(a, b)` merges two trees.

```pseudo
sort the edges by weight
make a union-find with n vertices
for each edge, lightest first:
    if its ends aren't connected:
        add the edge to the tree
        union its ends
```

`Edge` implements `Comparable<Edge>`: its `compareTo` says which of two edges is lighter. That's all Java needs to sort an array of edges with `Arrays.sort`. Sort a copy (`edges.clone()`), so that the caller's array keeps its order.

### Step 1
Complete `kruskal(n, edges)`, returning the list `mst` of the edges taken, in the order they're taken. Call `Viz.draw("add " + e)` after adding an edge and `Viz.draw("skip " + e)` after skipping one, to watch it work.

```hint
`Edge[] sorted = edges.clone(); Arrays.sort(sorted);`. Then for each `Edge e : sorted`: if `!sets.connected(e.from, e.to)`, `sets.union(e.from, e.to);` and `mst.add(e);`.
```


```test
check("kruskal(8, edges).toString()", "[A-B 1, G-H 1, C-F 2, F-G 3, C-D 4, E-G 5, A-E 7]");
check("kruskal(1, new Edge[0]).toString()", "[]");
given("Edge[] mixed = {new Edge(0, 1, 3), new Edge(1, 2, 1), new Edge(0, 2, 2)};", "making the edges A-B 3, B-C 1, A-C 2");
check("kruskal(3, mixed).toString()", "[B-C 1, A-C 2]", "The edges aren't given in order: sort them by weight first.");
check("mixed[0].weight", 3, "`kruskal` changed the order of the array it was given. Sort a copy: `edges.clone()`.");
```

### Step 2
A spanning tree has n − 1 edges, so once `mst` has that many, the tree is done: every remaining edge would be skipped anyway. Stop the loop there (`break`).

```hint
Right after `mst.add(e);`: `if (mst.size() == n - 1) { break; }`. (Or put the check at the top of the loop.)
```


```test
given("Edge[] more = new Edge[13]; for (int i = 0; i < 12; i++) { more[i] = edges[i]; } more[12] = new Edge(20, 21, 99);", "adding a 13th edge between two vertices that don't exist");
let ok = true;
try { raw("kruskal(8, more)"); } catch (e) { ok = false; }
expect(ok, "After the 7th edge the tree is complete, but your loop kept going: it reached an extra, very heavy edge whose vertices aren't even in the graph. Stop as soon as `mst` has `n - 1` edges.");
check("treeWeight(kruskal(8, edges))", 23);
```

### Step 3
Kruskal's algorithm also **clusters**. Stop it early, when there are `k` trees left instead of 1 (that's after n − k edges), and each tree is a group of vertices that are close to each other. That's how you'd split cities into k delivery regions, or group similar documents.

Complete `clusters(n, edges, k)`: run Kruskal until it has added `n - k` edges. Return an array that gives each vertex the number of its group: vertex 0's group is number 0, the next new group you meet is number 1, and so on.

```hint
Count the edges you take, and stop at `n - k`. Then number the groups: keep `int[] number`, one per root, filled with -1. For each vertex `v`: `int r = sets.find(v);`, and `if (number[r] == -1) { number[r] = groups++; }`. Then `group[v] = number[r];`.
```


```test
check("clusters(8, edges, 2)", [0, 0, 1, 1, 1, 1, 1, 1], "Stopping with 2 trees left gives the groups {A, B} and {C, D, E, F, G, H}: `clusters(8, edges, 2)` should be {0, 0, 1, 1, 1, 1, 1, 1}.");
check("clusters(8, edges, 3)", [0, 0, 1, 1, 2, 1, 1, 1], "Stopping with 3 trees left gives the groups {A, B}, {C, D, F, G, H} and {E}: `clusters(8, edges, 3)` should be {0, 0, 1, 1, 2, 1, 1, 1}.");
check("clusters(8, edges, 1)", [0, 0, 0, 0, 0, 0, 0, 0]);
check("clusters(8, edges, 8)", [0, 1, 2, 3, 4, 5, 6, 7], "With k equal to the number of vertices, no edges are added: every vertex is its own group.");
```

```starter
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static ArrayList<Edge> kruskal(int n, Edge[] edges) {
        UnionFind sets = new UnionFind(n);
        ArrayList<Edge> mst = new ArrayList<>();
        // Steps 1 and 2

        return mst;
    }

    static int[] clusters(int n, Edge[] edges, int k) {
        UnionFind sets = new UnionFind(n);
        int[] group = new int[n];
        // Step 3

        return group;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        ArrayList<Edge> mst = kruskal(8, edges);
        System.out.println("MST: " + mst);
        System.out.println("weight: " + treeWeight(mst));
        System.out.println("2 clusters: "
                + Arrays.toString(clusters(8, edges, 2)));
    }
}
```

```solution
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static ArrayList<Edge> kruskal(int n, Edge[] edges) {
        UnionFind sets = new UnionFind(n);
        ArrayList<Edge> mst = new ArrayList<>();
        Edge[] sorted = edges.clone();
        Arrays.sort(sorted);
        for (Edge e : sorted) {
            if (sets.connected(e.from, e.to)) {
                Viz.draw("skip " + e);
                continue;
            }
            sets.union(e.from, e.to);
            mst.add(e);
            Viz.draw("add " + e);
            if (mst.size() == n - 1) {
                break;
            }
        }
        return mst;
    }

    static int[] clusters(int n, Edge[] edges, int k) {
        UnionFind sets = new UnionFind(n);
        int[] group = new int[n];
        Edge[] sorted = edges.clone();
        Arrays.sort(sorted);
        int taken = 0;
        for (Edge e : sorted) {
            if (taken == n - k) {
                break;
            }
            if (!sets.connected(e.from, e.to)) {
                sets.union(e.from, e.to);
                taken++;
            }
        }
        int[] number = new int[n];
        Arrays.fill(number, -1);
        int groups = 0;
        for (int v = 0; v < n; v++) {
            int r = sets.find(v);
            if (number[r] == -1) {
                number[r] = groups++;
            }
            group[v] = number[r];
        }
        return group;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        ArrayList<Edge> mst = kruskal(8, edges);
        System.out.println("MST: " + mst);
        System.out.println("weight: " + treeWeight(mst));
        System.out.println("2 clusters: "
                + Arrays.toString(clusters(8, edges, 2)));
    }
}
```

## Exercise: Building a maze
id: c14-maze

Here's a fun use of spanning trees: mazes. Take a grid of cells, where neighboring cells are separated by walls. Give every wall a **random** weight, and run Kruskal's algorithm on the grid: each edge it takes is a wall to knock down. Since the result is a spanning tree, every cell can be reached (the maze is solvable), and there's exactly **one** path between any two cells (no loops).

```output
+--+--+--+--+--+--+--+--+
| *  *|     |     |  |  |
+--+  +  +--+  +--+  +  +
| *  *| *  *  *  *  *   |
+  +--+  +--+  +  +  +--+
| *  *  *   |  |  | *   |
+  +  +  +--+  +--+  +--+
|  |  |     |  |    *  *|
+--+--+--+--+--+--+--+--+
```

Cells are numbered row by row: in a grid with `cols` columns, the cell in row `r`, column `c` is number `r * cols + c`. The given `kruskal` and `render` do the rest of the work.

### Step 1
Complete `gridEdges(rows, cols, random)`: one edge for each pair of side-by-side or above-and-below cells, with a random weight, `random.nextInt(1000)`. Go through the cells in order; for each one, first add the edge to its right neighbor (if it has one), then the edge to the cell below (if there is one).

```hint
Two nested loops over `r` and `c`, with `int cell = r * cols + c;`. `if (c + 1 < cols)`, add an edge from `cell` to `cell + 1`. `if (r + 1 < rows)`, add one from `cell` to `cell + cols`.
```


```test
const g = "ArrayList<Edge> e = gridEdges(2, 3, new Random(1)); int[][] pairs = new int[e.size()][]; int[] w = new int[e.size()]; for (int i = 0; i < e.size(); i++) { pairs[i] = new int[]{e.get(i).from, e.get(i).to}; w[i] = e.get(i).weight; }";
given(g, "calling `gridEdges(2, 3, new Random(1))` and taking the two ends of each edge");
check("pairs", [[0, 1], [0, 3], [1, 2], [1, 4], [2, 5], [3, 4], [4, 5]], "In a 2 × 3 grid, cell 0's edges go to 1 (right) and 3 (below), then cell 1's to 2 and 4, and so on.");
const w = call("w");
expect(new Set(w).size > 3 && w.every((x) => x >= 0 && x < 1000), "Each edge's weight should be a fresh `random.nextInt(1000)`.");
check("gridEdges(5, 8, new Random(0)).size()", 67, "A 5 × 8 grid has 5 × 7 side-by-side pairs and 4 × 8 above-and-below pairs: 67 edges.");
```

### Step 2
Complete `solve(n, tree, start, goal)`: the path of cells from `start` to `goal` through a maze of `n` cells, as a list. The open passages are the edges in `tree`. First collect each cell's neighbors: the starter makes a list for each cell. Then run BFS with an array `from`, and walk back from `goal`, like the last chapter's `route`. If the goal can't be reached, return an empty list.

```hint
For each `Edge e : tree`: `next.get(e.from).add(e.to);` and `next.get(e.to).add(e.from);`. Then BFS from `start`, with `from` filled with -1 and `from[start] = start;`. If `from[goal] == -1`, return the empty `path`. Otherwise walk back with `path.add(0, v);`.
```


```test
given("Random random = new Random(7); ArrayList<Edge> t = kruskal(40, gridEdges(5, 8, random)); ArrayList<Integer> p = solve(40, t, 0, 39); boolean[][] open = new boolean[40][40]; for (Edge e : t) { open[e.from][e.to] = true; open[e.to][e.from] = true; }", "making a 5 × 8 maze and solving it from cell 0 to cell 39");
const p = call("p"), open = call("open");
expect(p.length > 0 && p[0] === 0 && p[p.length - 1] === 39, `The path should start at cell 0 and end at the last cell, 39. Yours is [${p.join(", ")}].`);
expect(p.every((x, i) => !i || open[p[i - 1]][x]), "Each step of the path must go through an open passage (an edge in `tree`), not through a wall.");
given("ArrayList<Edge> t = new ArrayList<>(); t.add(new Edge(0, 1, 5)); t.add(new Edge(1, 2, 2));", "opening the passages 0-1 and 1-2");
check("solve(3, t, 0, 2)", [0, 1, 2]);
check("solve(4, t, 0, 3)", [], "If the goal can't be reached, return an empty list.");
```

### Step 3
Complete `deadEnds(n, tree)`: how many cells have exactly **one** open passage, so a walker who enters has to turn back. That's a cell whose degree in the tree is 1.

```hint
`int[] degree = new int[n];`, and for each edge `degree[e.from]++; degree[e.to]++;`. Then count the 1s.
```


```test
given("ArrayList<Edge> t = new ArrayList<>(); t.add(new Edge(0, 1, 5)); t.add(new Edge(1, 2, 2));", "opening the passages 0-1 and 1-2");
check("deadEnds(3, t)", 2);
given("ArrayList<Edge> t = new ArrayList<>(); t.add(new Edge(0, 1, 1)); t.add(new Edge(0, 2, 2)); t.add(new Edge(0, 3, 3));", "opening the passages 0-1, 0-2 and 0-3");
check("deadEnds(4, t)", 3, "Cell 0 has 3 passages; cells 1, 2 and 3 have one each.");
check("deadEnds(1, new ArrayList<Edge>())", 0);
```

```starter
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static ArrayList<Edge> gridEdges(int rows, int cols, Random random) {
        ArrayList<Edge> edges = new ArrayList<>();
        // Step 1

        return edges;
    }

    static ArrayList<Integer> solve(int n, ArrayList<Edge> tree,
                                    int start, int goal) {
        ArrayList<Integer> path = new ArrayList<>();
        ArrayList<ArrayList<Integer>> next = new ArrayList<>();
        for (int cell = 0; cell < n; cell++) {
            next.add(new ArrayList<>());
        }
        // Step 2

        return path;
    }

    static int deadEnds(int n, ArrayList<Edge> tree) {
        // Step 3
        return 0;
    }

    static ArrayList<Edge> kruskal(int n, ArrayList<Edge> edges) {
        ArrayList<Edge> sorted = new ArrayList<>(edges);
        Collections.sort(sorted);
        UnionFind sets = new UnionFind(n);
        ArrayList<Edge> tree = new ArrayList<>();
        for (Edge e : sorted) {
            if (!sets.connected(e.from, e.to)) {
                sets.union(e.from, e.to);
                tree.add(e);
            }
        }
        return tree;
    }

    // Print the maze: walls, open passages and the path (*)
    static void print(int rows, int cols, ArrayList<Edge> tree,
                      ArrayList<Integer> path) {
        boolean[] right = new boolean[rows * cols];     // open to the right?
        boolean[] below = new boolean[rows * cols];     // open below?
        for (Edge e : tree) {
            int cell = Math.min(e.from, e.to);
            if (cols > 1 && Math.abs(e.from - e.to) == 1) {
                right[cell] = true;
            } else {
                below[cell] = true;
            }
        }
        System.out.println("+" + "--+".repeat(cols));
        for (int r = 0; r < rows; r++) {
            String middle = "|";
            String bottom = "+";
            for (int c = 0; c < cols; c++) {
                int cell = r * cols + c;
                middle += path.contains(cell) ? " *" : "  ";
                middle += right[cell] ? " " : "|";
                bottom += below[cell] ? "  +" : "--+";
            }
            System.out.println(middle);
            System.out.println(bottom);
        }
    }

    public static void main(String[] args) {
        int rows = 6;
        int cols = 12;
        int n = rows * cols;
        // Change the 130 for another maze
        ArrayList<Edge> tree = kruskal(n, gridEdges(rows, cols, new Random(130)));
        ArrayList<Integer> path = solve(n, tree, 0, n - 1);
        print(rows, cols, tree, path);
        System.out.println(path.size() + " cells on the path, "
                + deadEnds(n, tree) + " dead ends");
    }
}
```

```solution
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

class UnionFind {
    int[] parent;
    int[] size;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    int find(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
    }

    boolean connected(int a, int b) {
        return find(a) == find(b);
    }
}

public class Main {

    static ArrayList<Edge> gridEdges(int rows, int cols, Random random) {
        ArrayList<Edge> edges = new ArrayList<>();
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                int cell = r * cols + c;
                if (c + 1 < cols) {
                    edges.add(new Edge(cell, cell + 1, random.nextInt(1000)));
                }
                if (r + 1 < rows) {
                    edges.add(new Edge(cell, cell + cols, random.nextInt(1000)));
                }
            }
        }
        return edges;
    }

    static ArrayList<Integer> solve(int n, ArrayList<Edge> tree,
                                    int start, int goal) {
        ArrayList<Integer> path = new ArrayList<>();
        ArrayList<ArrayList<Integer>> next = new ArrayList<>();
        for (int cell = 0; cell < n; cell++) {
            next.add(new ArrayList<>());
        }
        for (Edge e : tree) {
            next.get(e.from).add(e.to);
            next.get(e.to).add(e.from);
        }
        int[] from = new int[n];
        Arrays.fill(from, -1);
        from[start] = start;
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(start);
        while (!queue.isEmpty()) {
            int v = queue.remove();
            for (int w : next.get(v)) {
                if (from[w] == -1) {
                    from[w] = v;
                    queue.add(w);
                }
            }
        }
        if (from[goal] == -1) {
            return path;
        }
        for (int v = goal; v != start; v = from[v]) {
            path.add(0, v);
        }
        path.add(0, start);
        return path;
    }

    static int deadEnds(int n, ArrayList<Edge> tree) {
        int[] degree = new int[n];
        for (Edge e : tree) {
            degree[e.from]++;
            degree[e.to]++;
        }
        int count = 0;
        for (int d : degree) {
            if (d == 1) {
                count++;
            }
        }
        return count;
    }

    static ArrayList<Edge> kruskal(int n, ArrayList<Edge> edges) {
        ArrayList<Edge> sorted = new ArrayList<>(edges);
        Collections.sort(sorted);
        UnionFind sets = new UnionFind(n);
        ArrayList<Edge> tree = new ArrayList<>();
        for (Edge e : sorted) {
            if (!sets.connected(e.from, e.to)) {
                sets.union(e.from, e.to);
                tree.add(e);
            }
        }
        return tree;
    }

    // Print the maze: walls, open passages and the path (*)
    static void print(int rows, int cols, ArrayList<Edge> tree,
                      ArrayList<Integer> path) {
        boolean[] right = new boolean[rows * cols];     // open to the right?
        boolean[] below = new boolean[rows * cols];     // open below?
        for (Edge e : tree) {
            int cell = Math.min(e.from, e.to);
            if (cols > 1 && Math.abs(e.from - e.to) == 1) {
                right[cell] = true;
            } else {
                below[cell] = true;
            }
        }
        System.out.println("+" + "--+".repeat(cols));
        for (int r = 0; r < rows; r++) {
            String middle = "|";
            String bottom = "+";
            for (int c = 0; c < cols; c++) {
                int cell = r * cols + c;
                middle += path.contains(cell) ? " *" : "  ";
                middle += right[cell] ? " " : "|";
                bottom += below[cell] ? "  +" : "--+";
            }
            System.out.println(middle);
            System.out.println(bottom);
        }
    }

    public static void main(String[] args) {
        int rows = 6;
        int cols = 12;
        int n = rows * cols;
        // Change the 130 for another maze
        ArrayList<Edge> tree = kruskal(n, gridEdges(rows, cols, new Random(130)));
        ArrayList<Integer> path = solve(n, tree, 0, n - 1);
        print(rows, cols, tree, path);
        System.out.println(path.size() + " cells on the path, "
                + deadEnds(n, tree) + " dead ends");
    }
}
```

## Quiz: Kruskal's algorithm
id: c14-quiz-kruskal

### Question
In what order does Kruskal's algorithm consider the edges?
- [ ] In the order they were given
- [x] From lightest to heaviest
- [ ] From heaviest to lightest
- [ ] Starting from the edges of one vertex
> It's greedy: always the cheapest edge that's still useful.

### Question
When does Kruskal's algorithm skip an edge (u, v)?
- [ ] When it's heavier than the last edge
- [x] When u and v are already in the same tree: they have the same root, so the edge would make a cycle
- [ ] When u or v has been visited
- [ ] Never
> In the network, F–H (weight 4) is skipped: F and H were already joined through G.

### Question
Why does Kruskal's algorithm use a union-find?
- [ ] To sort the edges
- [x] To check in nearly O(1) whether two vertices are already connected, and to merge two trees
- [ ] To store the graph
- [ ] To find the heaviest edge
> Without it, each check would need a search through the tree built so far.

### Question
What's the running time of Kruskal's algorithm on a graph with E edges?
- [ ] O(E)
- [x] O(E log E), dominated by sorting the edges
- [ ] O(E²)
- [ ] O(n<sup>n−2</sup>)
> The union-find work is nearly O(1) per edge. Since E < V², log E < 2 log V, so this is the same as O(E log V).

### Question
A maze made with Kruskal's algorithm on random weights always...
- [ ] has several routes from start to finish
- [x] has exactly one route between any two cells, and can always be solved
- [ ] has no dead ends
- [ ] is the same maze every time
> A spanning tree connects every cell and has no cycles: exactly one path between any two cells.

# Lesson: Prim's algorithm

Growing one tree.

## Exercise: Prim's algorithm
id: c14-prim
viz: graph

Prim's algorithm (Robert Prim, 1957; discovered first by Vojtěch Jarník in 1930) grows **one** tree instead of a forest. Start the tree with any single vertex. Then, again and again, add the cheapest edge that leads from a vertex **in** the tree to a vertex **outside** it: the cheapest edge the whole tree can "see". When every vertex is in the tree, it's done.

```pseudo
put start in the tree
while some vertex is outside the tree:
    find the cheapest edge from a tree
        vertex v to an outside vertex w
    add w and the edge to the tree
```

Here, the graph is an adjacency matrix, where 0 means "no edge".

### Step 1
Complete `cheapestEdge(weight, inTree)`: look at every edge from a vertex `v` with `inTree[v]` to a vertex `w` that's **not** in the tree, and return the cheapest. Return `null` if there's no such edge. (If two tie, keep the first one found.)

```hint
Two nested loops over `v` and `w`. If `inTree[v] && !inTree[w] && weight[v][w] > 0`, compare: `if (best == null || weight[v][w] < best.weight) { best = new Edge(v, w, weight[v][w]); }`.
```


```test
const inTree = (...v) => `boolean[] in = {${range(8).map((i) => v.includes(i)).join(", ")}};`;
given(`int[][] m = matrix(8, edges); ${inTree(0)}`, "putting only A in the tree");
check("cheapestEdge(m, in).toString()", "A-B 1");
given(`int[][] m = matrix(8, edges); ${inTree(0, 1)}`, "putting A and B in the tree");
check("cheapestEdge(m, in).toString()", "A-E 7", "From the tree {A, B}, the visible edges are A-E (7), B-D (8) and B-C (9). A-B is inside the tree, so it doesn't count.");
given(`int[][] m = matrix(8, edges); ${inTree(0, 1, 2, 3, 4, 5, 6, 7)}`, "putting every vertex in the tree");
check("cheapestEdge(m, in)", null);
```

### Step 2
Complete `primSimple(weight, start)`: put `start` in the tree. Then, while `cheapestEdge` finds an edge, put its far end `to` in the tree, add the edge to `mst`, and call `Viz.draw("add " + e)`. When it returns `null`, either every vertex is in the tree, or the rest can't be reached: return `mst`.

```hint
`Edge e = cheapestEdge(weight, inTree);`, then `while (e != null) { inTree[e.to] = true; mst.add(e); Viz.draw("add " + e); e = cheapestEdge(weight, inTree); }`.
```


```test
check("primSimple(matrix(8, edges), A).toString()", "[A-B 1, A-E 7, E-G 5, G-H 1, G-F 3, F-C 2, C-D 4]");
check("treeWeight(primSimple(matrix(8, edges), H))", 23, "Starting anywhere gives a tree of the same total weight.");
check("primSimple(new int[][]{{0, 1, 0}, {1, 0, 0}, {0, 0, 0}}, 0).toString()", "[A-B 1]", "In a graph where C can't be reached, `primSimple` should stop when there's no edge left.");
```

### Step 3
`cheapestEdge` looks through the whole matrix every time, so `primSimple` is O(V³). But most of that work is repeated. Instead, let every outside vertex remember its **cheapest known edge** from the tree: `cost[w]` is its weight, and `from[w]` is the tree vertex it comes from. At first, no edges are known, so every cost is 999, which stands for infinity, except `cost[start] = 0`. Then, V times:

1. pick the outside vertex `v` with the smallest cost (`lightest` is given), and put it in the tree;
2. for every outside neighbor `w` of `v`: if the edge from `v` to `w` is cheaper than `cost[w]`, update `cost[w]` and `from[w]`.

Complete `prim(weight, start)`, which returns the **total weight** of the tree. Every step is O(V), so it's O(V²) in all.

```hint
`for (int step = 0; step < n; step++)`: `int v = lightest(cost, inTree);`, `inTree[v] = true;`, `total += cost[v];`. Then for every `w`: `if (weight[v][w] > 0 && !inTree[w] && weight[v][w] < cost[w]) { cost[w] = weight[v][w]; from[w] = v; }`.
```


```test
forbid("cheapestEdge", {where: "prim"});
forbid("primSimple", {where: "prim"});
check("prim(matrix(8, edges), A)", 23);
check("prim(matrix(8, edges), F)", 23);
check("prim(matrix(4, small), A)", 6);
check("prim(new int[1][1], 0)", 0);
const net = (n) => { const m = range(n).map(() => Array(n).fill(0)), o = shuffled(n), put = (a, b, w) => { if (a !== b) { m[a][b] = w; m[b][a] = w; } }; o.forEach((v, i) => { if (i) put(o[i - 1], v, 1 + (v * 37 + i * 11) % 90); }); shuffled(n).forEach((v, i) => { put(i, v, 1 + (v * 53 + i * 7) % 90); }); return m; };
for (const n of [12, 20, 30]) {
  given(`int[][] m = {${net(n).map((r) => `{${r.join(", ")}}`).join(", ")}};`, `making a random graph with ${n} vertices`);
  const want = call("treeWeight(primSimple(m, 0))");
  check("prim(m, 0)", want, `On a random graph with ${n} vertices, \`prim\` should give the same total weight as \`primSimple\`, ${want}, but it gave ${call("prim(m, 0)")}.`);
}
```

The chart counts the comparisons of matrix entries and costs on random graphs:

```chart
(() => { const x = [10, 20, 30, 40, 50, 60];
const net = (n) => { const m = range(n).map(() => Array(n).fill(0)), o = shuffled(n), put = (a, b, w) => { if (a !== b) { m[a][b] = w; m[b][a] = w; } }; o.forEach((v, i) => { if (i) put(o[i - 1], v, 1 + (v * 37 + i * 11) % 90); }); shuffled(n).forEach((v, i) => { put(i, v, 1 + (v * 53 + i * 7) % 90); }); return m; };
const cost = (m, n) => { given(`int[][] m = {${net(n).map((r) => `{${r.join(", ")}}`).join(", ")}};`); return compares(`${m}(m, 0)`); };
return {title: "Comparisons to build the tree", xlabel: "vertices", ylabel: "comparisons", x,
 series: [{name: "primSimple (search every time)", y: when(2, () => x.map((n) => cost("primSimple", n)))},
          {name: "prim (remember the cheapest edges)", y: when(3, () => x.map((n) => cost("prim", n)))}],
 note: "With twice as many vertices, primSimple does about 8 times the work, and prim about 4 times."}; })()
```

```starter
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    // A smaller graph, with 4 vertices
    static Edge[] small = {
        new Edge(A, B, 1), new Edge(A, C, 4), new Edge(B, C, 2),
        new Edge(B, D, 5), new Edge(C, D, 3),
    };

    // The adjacency matrix with the weights, 0 where there's no edge
    static int[][] matrix(int n, Edge[] edges) {
        int[][] weight = new int[n][n];
        for (Edge e : edges) {
            weight[e.from][e.to] = e.weight;
            weight[e.to][e.from] = e.weight;
        }
        return weight;
    }

    static Edge cheapestEdge(int[][] weight, boolean[] inTree) {
        Edge best = null;
        // Step 1

        return best;
    }

    static ArrayList<Edge> primSimple(int[][] weight, int start) {
        boolean[] inTree = new boolean[weight.length];
        ArrayList<Edge> mst = new ArrayList<>();
        // Step 2

        return mst;
    }

    static int prim(int[][] weight, int start) {
        int n = weight.length;
        boolean[] inTree = new boolean[n];
        int[] cost = new int[n];    // the lightest known edge to each vertex
        int[] from = new int[n];    // and where it comes from
        Arrays.fill(cost, 999);
        cost[start] = 0;
        int total = 0;
        // Step 3

        return total;
    }

    // The vertex outside the tree with the smallest cost
    static int lightest(int[] cost, boolean[] inTree) {
        int best = -1;
        for (int v = 0; v < cost.length; v++) {
            if (!inTree[v] && (best == -1 || cost[v] < cost[best])) {
                best = v;
            }
        }
        return best;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        int[][] weight = matrix(8, edges);
        ArrayList<Edge> mst = primSimple(weight, A);
        System.out.println("Prim from A: " + mst);
        System.out.println("total: " + prim(weight, A));
    }
}
```

```solution
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    // A smaller graph, with 4 vertices
    static Edge[] small = {
        new Edge(A, B, 1), new Edge(A, C, 4), new Edge(B, C, 2),
        new Edge(B, D, 5), new Edge(C, D, 3),
    };

    // The adjacency matrix with the weights, 0 where there's no edge
    static int[][] matrix(int n, Edge[] edges) {
        int[][] weight = new int[n][n];
        for (Edge e : edges) {
            weight[e.from][e.to] = e.weight;
            weight[e.to][e.from] = e.weight;
        }
        return weight;
    }

    static Edge cheapestEdge(int[][] weight, boolean[] inTree) {
        Edge best = null;
        for (int v = 0; v < weight.length; v++) {
            for (int w = 0; w < weight.length; w++) {
                if (inTree[v] && !inTree[w] && weight[v][w] > 0) {
                    if (best == null || weight[v][w] < best.weight) {
                        best = new Edge(v, w, weight[v][w]);
                    }
                }
            }
        }
        return best;
    }

    static ArrayList<Edge> primSimple(int[][] weight, int start) {
        boolean[] inTree = new boolean[weight.length];
        ArrayList<Edge> mst = new ArrayList<>();
        inTree[start] = true;
        Edge e = cheapestEdge(weight, inTree);
        while (e != null) {
            inTree[e.to] = true;
            mst.add(e);
            Viz.draw("add " + e);
            e = cheapestEdge(weight, inTree);
        }
        return mst;
    }

    static int prim(int[][] weight, int start) {
        int n = weight.length;
        boolean[] inTree = new boolean[n];
        int[] cost = new int[n];    // the lightest known edge to each vertex
        int[] from = new int[n];    // and where it comes from
        Arrays.fill(cost, 999);
        cost[start] = 0;
        int total = 0;
        for (int step = 0; step < n; step++) {
            int v = lightest(cost, inTree);
            inTree[v] = true;
            total += cost[v];
            for (int w = 0; w < n; w++) {
                int x = weight[v][w];
                if (x > 0 && !inTree[w] && x < cost[w]) {
                    cost[w] = x;
                    from[w] = v;
                }
            }
        }
        return total;
    }

    // The vertex outside the tree with the smallest cost
    static int lightest(int[] cost, boolean[] inTree) {
        int best = -1;
        for (int v = 0; v < cost.length; v++) {
            if (!inTree[v] && (best == -1 || cost[v] < cost[best])) {
                best = v;
            }
        }
        return best;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        int[][] weight = matrix(8, edges);
        ArrayList<Edge> mst = primSimple(weight, A);
        System.out.println("Prim from A: " + mst);
        System.out.println("total: " + prim(weight, A));
    }
}
```

## Exercise: Prim's algorithm with a heap
id: c14-prim-heap
viz: graph

A matrix with a million vertices would need 10¹² entries. Big graphs are usually sparse, so they're stored as adjacency lists, and then there's a better way to find the cheapest visible edge: Chapter 11's **min-heap**. Keep the edges that the tree can see in a `PriorityQueue<Edge>`. `poll()` returns the lightest one, because `Edge` has a `compareTo`.

There's one catch. An edge that you take from the heap may lead to a vertex that has joined the tree since the edge was added. Just skip it.

```pseudo
put start in the tree
add start's edges to the heap
while the heap isn't empty:
    take the lightest edge e
    if e.to is outside the tree:
        add e.to and e to the tree
        add all edges from e.to
            to the heap
```

Every edge is added and removed at most twice, so this is O(E log V), like Kruskal's algorithm.

### Step 1
Complete `edgesFrom(n, edges)`: the adjacency lists of an undirected graph with `n` vertices. `next.get(v)` should hold an edge **from** `v` to each neighbor. So each `Edge e` goes into two lists: as it is into `e.from`'s list, and turned around, `new Edge(e.to, e.from, e.weight)`, into `e.to`'s list.

```hint
`next.get(e.from).add(e);` and `next.get(e.to).add(new Edge(e.to, e.from, e.weight));`
```


```test
given("ArrayList<ArrayList<Edge>> next = edgesFrom(8, edges);", "`edgesFrom(8, edges)`");
check("next.size()", 8);
check("next.get(0).toString()", "[A-B 1, A-E 7]");
check("next.get(1).toString()", "[B-A 1, B-D 8, B-C 9]", "After `edgesFrom(8, edges)`, B's list should be [B-A 1, B-D 8, B-C 9]: every edge in it starts at B.");
check("next.get(6).toString()", "[G-H 1, G-F 3, G-E 5]");
```

### Step 2
Complete `prim(next, start)`, returning the list of edges in the tree. Call `Viz.draw("add " + e)` after adding an edge.

```hint
`inTree[start] = true; heap.addAll(next.get(start));`. Then `while (!heap.isEmpty())`: `Edge e = heap.poll();`, `if (inTree[e.to]) { continue; }`, otherwise mark `e.to`, `mst.add(e);` and `heap.addAll(next.get(e.to));`.
```


```test
expect(uses(".poll", "prim") || uses(".remove", "prim"), "Take the lightest edge from the heap with `heap.poll()`.");
check("prim(edgesFrom(8, edges), A).toString()", "[A-B 1, A-E 7, E-G 5, G-H 1, G-F 3, F-C 2, C-D 4]");
check("treeWeight(prim(edgesFrom(8, edges), H))", 23);
check("prim(edgesFrom(1, new Edge[0]), 0).toString()", "[]");
check("prim(edgesFrom(3, new Edge[]{new Edge(0, 1, 1)}), 0).toString()", "[A-B 1]", "If C can't be reached, the heap just runs out of edges.");
```

```starter
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static ArrayList<ArrayList<Edge>> edgesFrom(int n, Edge[] edges) {
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int v = 0; v < n; v++) {
            next.add(new ArrayList<>());
        }
        // Step 1

        return next;
    }

    static ArrayList<Edge> prim(ArrayList<ArrayList<Edge>> next, int start) {
        boolean[] inTree = new boolean[next.size()];
        ArrayList<Edge> mst = new ArrayList<>();
        PriorityQueue<Edge> heap = new PriorityQueue<>();
        // Step 2

        return mst;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        ArrayList<Edge> mst = prim(edgesFrom(8, edges), A);
        System.out.println("Prim from A: " + mst);
        System.out.println("weight: " + treeWeight(mst));
    }
}
```

```solution
import java.util.*;

class Edge implements Comparable<Edge> {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    // Lighter edges come first when edges are sorted
    public int compareTo(Edge other) {
        return weight - other.weight;
    }

    // Like A-B 7
    public String toString() {
        return (char) ('A' + from) + "-" + (char) ('A' + to) + " " + weight;
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static Edge[] edges = {
        new Edge(A, B, 1), new Edge(G, H, 1), new Edge(C, F, 2),
        new Edge(F, G, 3), new Edge(C, D, 4), new Edge(F, H, 4),
        new Edge(E, G, 5), new Edge(C, E, 6), new Edge(D, F, 6),
        new Edge(A, E, 7), new Edge(B, D, 8), new Edge(B, C, 9),
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static ArrayList<ArrayList<Edge>> edgesFrom(int n, Edge[] edges) {
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int v = 0; v < n; v++) {
            next.add(new ArrayList<>());
        }
        for (Edge e : edges) {
            next.get(e.from).add(e);
            next.get(e.to).add(new Edge(e.to, e.from, e.weight));
        }
        return next;
    }

    static ArrayList<Edge> prim(ArrayList<ArrayList<Edge>> next, int start) {
        boolean[] inTree = new boolean[next.size()];
        ArrayList<Edge> mst = new ArrayList<>();
        PriorityQueue<Edge> heap = new PriorityQueue<>();
        inTree[start] = true;
        heap.addAll(next.get(start));
        while (!heap.isEmpty()) {
            Edge e = heap.poll();
            if (inTree[e.to]) {
                continue;
            }
            inTree[e.to] = true;
            mst.add(e);
            Viz.draw("add " + e);
            heap.addAll(next.get(e.to));
        }
        return mst;
    }

    static int treeWeight(ArrayList<Edge> tree) {
        int total = 0;
        for (Edge e : tree) {
            total += e.weight;
        }
        return total;
    }

    public static void main(String[] args) {
        ArrayList<Edge> mst = prim(edgesFrom(8, edges), A);
        System.out.println("Prim from A: " + mst);
        System.out.println("weight: " + treeWeight(mst));
    }
}
```

## Quiz: Prim's algorithm
id: c14-quiz-prim

### Question
How does Prim's algorithm differ from Kruskal's?
- [x] Prim grows one tree from a start vertex; Kruskal merges a forest of separate trees
- [ ] Prim finds a heavier tree
- [ ] Prim only works on directed graphs
- [ ] Prim considers the heaviest edges first
> Both are greedy, and both find a minimum spanning tree.

### Question
Using the network, Prim's algorithm starts at A and has taken A–B. Which edge comes next?
- [ ] G–H (1)
- [ ] C–F (2)
- [x] A–E (7)
- [ ] B–D (8)
> Only edges leaving the tree {A, B} count: A–E (7), B–D (8) and B–C (9). Lighter edges elsewhere aren't visible yet.

### Question
In the heap version, why might an edge taken from the heap be skipped?
- [ ] It's too heavy
- [x] Its far end joined the tree after the edge was added, so it would now make a cycle
- [ ] The heap is out of order
- [ ] It was already in the MST
> Leaving stale edges in the heap and skipping them later is simpler than finding and removing them.

### Question
Prim's algorithm on an adjacency **matrix** with `cost` and `from` arrays is O(V²). When is the version with a heap and adjacency lists faster?
- [ ] Always
- [x] When the graph is sparse: with few edges, O(E log V) is much less than V²
- [ ] When the graph is complete
- [ ] Never: a heap can't change the running time

> In a complete graph, E is about V²/2, and the heap version is a little slower. But most real graphs are sparse.

### Question
Who first discovered the algorithm now usually called Prim's?
- [ ] Joseph Kruskal, in 1956
- [ ] Edsger Dijkstra, in 1959
- [x] Vojtěch Jarník, in 1930
- [ ] Leonhard Euler, in 1736
> Prim rediscovered it in 1957, and Dijkstra again in 1959. It's sometimes called the Prim-Jarník algorithm.

## Quiz: Spanning trees wrap-up
id: c14-quiz-wrap

### Question
Kruskal's and Prim's algorithms are both greedy. Why does greedy work for spanning trees?
- [ ] Greedy always works
- [x] For any split of the vertices into two groups, the cheapest edge between the groups belongs to a minimum spanning tree, so the cheapest useful edge is always safe to take
- [ ] Because the graph has no cycles
- [ ] It doesn't: they only approximate the MST
> This is called the cut property. Greedy doesn't work for every problem (for example, it fails for making change with coins of 1, 3 and 4 cents).

### Question
A graph has all edge weights different. Kruskal's and Prim's algorithms...
- [x] find the same tree
- [ ] find different trees with different weights
- [ ] find different trees with the same weight
- [ ] can't both run on it
> With distinct weights the MST is unique. With ties, they may pick different trees of the same weight.

### Question
What happens if you run Kruskal's algorithm on a graph that isn't connected?
- [ ] It loops forever
- [ ] It crashes
- [x] It finds a minimum spanning tree of each connected piece: a minimum spanning forest
- [ ] It adds edges between the pieces
> It never gets to n − 1 edges, so it just runs out of edges.

### Question
Which would you use to wire 1,000 buildings with the least cable, given the cost of every possible link?
- [ ] BFS
- [ ] Brute force
- [x] Kruskal's or Prim's algorithm
- [ ] Euler's theorem
> That's exactly the minimum spanning tree problem, and either algorithm solves it in O(E log V).

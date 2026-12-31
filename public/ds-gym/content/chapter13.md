---
chapter: 13
title: Graphs
---

Linked lists and trees are special cases of something more general: the **graph**. A graph is just things (**vertices**) and connections between them (**edges**). Road maps, flight routes, friendships, web pages and their links, the states of a game, the steps of a project: all graphs. Many real problems become graph problems once you see the graph in them. In this chapter you'll store graphs, walk through them without getting stuck in loops, and solve the puzzle that started graph theory.

# Lesson: What a graph is

Vertices, edges and how to store them.

## Exercise: Storing a graph
id: c13-representations
viz: graph

Formally, a graph G = (V, E) is two sets: a set V of **vertices**, and a set E of **edges**, each a pair of vertices. In code, we number the vertices from 0 to n − 1, so that they can be array indexes. Here n = 5, and each edge is a pair `{from, to}`:

```java
int[][] edges = {{0, 1}, {0, 4}, {1, 3},
                 {2, 3}, {3, 4}};
```

Two vertices joined by an edge are **adjacent**, or neighbors.

A list of edges is a fine definition, but a slow way to work: to find 0's neighbors, you'd scan every edge. Programs use one of these instead:

- An **adjacency matrix**: a table `edge` with a row and a column for each vertex, where `edge[a][b]` is `true` if there's an edge from a to b.
- **Adjacency lists**: an array `next` with one array for each vertex, where `next[a]` holds all the neighbors of a.

```output
 matrix        lists
   0 1 2 3 4
 0 . T . . T   0: 1, 4
 1 . . . T .   1: 3
 2 . . . T .   2: 3
 3 . . . . T   3: 4
 4 . . . . .   4:
```

This is a **directed** graph: the edge (0, 1) goes from 0 to 1, like a one-way street. In an **undirected** graph, every edge goes both ways, so it's stored twice: once from each end.

### Step 1
Complete `matrix(n, edges)`: the adjacency matrix of a **directed** graph with `n` vertices.

```hint
`boolean[][] edge = new boolean[n][n];`, then for each `int[] e : edges`: `edge[e[0]][e[1]] = true;`.
```


```test
const T = true, F = false;
check("matrix(5, edges)", [[F, T, F, F, T], [F, F, F, T, F], [F, F, F, T, F], [F, F, F, F, T], [F, F, F, F, F]]);
check("matrix(2, new int[][]{})", [[F, F], [F, F]]);
check("matrix(3, new int[][]{{2, 0}})", [[F, F, F], [F, F, F], [T, F, F]], "`matrix(3, new int[][]{{2, 0}})` should have only `edge[2][0]` set: the edge goes from 2 to 0, not back.");
```

### Step 2
Complete `lists(n, edges)`: the adjacency lists of an **undirected** graph. Each edge `{a, b}` puts `b` in `a`'s list **and** `a` in `b`'s list. Keep the neighbors in the order the edges come.

An array's length is fixed, so you need to know how many neighbors each vertex has before you can make its array. That number is the vertex's **degree**. So go through the edges twice: first count, then fill.

```hint
First: `degree[e[0]]++; degree[e[1]]++;` for each edge. Then `next[v] = new int[degree[v]];` for each vertex. Then, with a second array `used`: `next[a][used[a]++] = b;` and `next[b][used[b]++] = a;`.
```


```test
check("lists(5, edges)", [[1, 4], [0, 3], [3], [1, 2, 4], [0, 3]]);
check("lists(2, new int[][]{{0, 1}})", [[1], [0]]);
check("lists(3, new int[][]{{1, 2}})", [[], [2], [1]], "Every vertex gets an array, even one with no edges: `lists(3, new int[][]{{1, 2}})` should be {{}, {2}, {1}}.");
```

### Step 3
Complete `countEdges(next)` for an undirected graph: each edge is in **two** lists, so it's the total length of all the lists, divided by 2. And `isComplete(next)`: `true` if every vertex is adjacent to every other vertex.

A complete graph with n vertices has n(n − 1)/2 edges: each vertex has n − 1 neighbors, and counting n(n − 1) counts every edge twice.

```hint
In a complete graph, every `next[v].length` is `next.length - 1`.
```


```test
given("int[][] g = lists(5, edges);");
check("countEdges(g)", 5);
check("isComplete(g)", false);
given("int[][] k4 = lists(4, new int[][]{{0, 1}, {0, 2}, {0, 3}, {1, 2}, {1, 3}, {2, 3}});", "making a graph of 4 vertices with all 6 edges");
check("isComplete(k4)", true);
check("countEdges(k4)", 6);
check("isComplete(new int[][]{{}})", true, "A single vertex has no other vertices to be adjacent to, so it's complete.");
check("isComplete(lists(3, new int[][]{{0, 1}, {1, 2}}))", false, "0 and 2 aren't adjacent.");
```

:::tip Which one?
In a matrix, checking one edge is O(1), but it always takes n² entries, even when there are only a few edges. Adjacency lists take space proportional to the vertices and edges that are really there, so they win for **sparse** graphs, and most graphs are sparse.
:::

```starter
import java.util.*;

public class Main {

    static int[][] edges = {{0, 1}, {0, 4}, {1, 3},
                            {2, 3}, {3, 4}};

    static boolean[][] matrix(int n, int[][] edges) {
        boolean[][] edge = new boolean[n][n];
        // Step 1

        return edge;
    }

    static int[][] lists(int n, int[][] edges) {
        int[][] next = new int[n][];
        // Step 2: count the neighbors, make the arrays, fill them
        for (int v = 0; v < n; v++) {
            next[v] = new int[0];
        }
        return next;
    }

    static int countEdges(int[][] next) {
        // Step 3
        return 0;
    }

    static boolean isComplete(int[][] next) {
        // Step 3
        return false;
    }

    public static void main(String[] args) {
        boolean[][] matrix = matrix(5, edges);
        Viz.draw("directed, from the matrix");
        int[][] next = lists(5, edges);
        System.out.println("lists: " + Arrays.deepToString(next));
        System.out.println(countEdges(next) + " edges, complete: "
                + isComplete(next));
    }
}
```

```solution
import java.util.*;

public class Main {

    static int[][] edges = {{0, 1}, {0, 4}, {1, 3},
                            {2, 3}, {3, 4}};

    static boolean[][] matrix(int n, int[][] edges) {
        boolean[][] edge = new boolean[n][n];
        for (int[] e : edges) {
            edge[e[0]][e[1]] = true;
        }
        return edge;
    }

    static int[][] lists(int n, int[][] edges) {
        int[][] next = new int[n][];
        int[] degree = new int[n];
        for (int[] e : edges) {
            degree[e[0]]++;
            degree[e[1]]++;
        }
        for (int v = 0; v < n; v++) {
            next[v] = new int[degree[v]];
        }
        int[] used = new int[n];
        for (int[] e : edges) {
            int a = e[0];
            int b = e[1];
            next[a][used[a]++] = b;
            next[b][used[b]++] = a;
        }
        return next;
    }

    static int countEdges(int[][] next) {
        int total = 0;
        for (int[] list : next) {
            total += list.length;
        }
        return total / 2;
    }

    static boolean isComplete(int[][] next) {
        for (int[] list : next) {
            if (list.length != next.length - 1) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        boolean[][] matrix = matrix(5, edges);
        Viz.draw("directed, from the matrix");
        int[][] next = lists(5, edges);
        System.out.println("lists: " + Arrays.deepToString(next));
        System.out.println(countEdges(next) + " edges, complete: "
                + isComplete(next));
    }
}
```

## Exercise: Paths and cycles
id: c13-paths
viz: graph

A **path** is a sequence of vertices where each one is adjacent to the next: in this exercise's graph, 0 → 1 → 3 → 2. Its **length** is the number of edges (3). In a **simple** path, no edge is used twice.

In a **weighted graph**, every edge carries a number: a distance, a cost, a travel time. Its adjacency matrix holds the weights, with 0 for "no edge". The cheapest way from 0 to 1 here isn't the direct edge (weight 9), but 0 → 4 → 3 → 1 (2 + 3 + 1 = 6). Finding such paths is Chapter 15's job.

```java
int[][] weight = {
    {0, 9, 0, 0, 2},
    {9, 0, 0, 1, 0},
    {0, 0, 0, 4, 0},
    {0, 1, 4, 0, 3},
    {2, 0, 0, 3, 0},
};
```

A **cycle** is a path that ends where it started, like 0 → 1 → 3 → 4 → 0. A graph with no cycles is **acyclic**.

### Step 1
Complete `isPath(weight, path)`: `true` if `path` has at least one vertex and each vertex in it is adjacent to the next.

```hint
If `path.length == 0`, return `false`. For `i` from 1: `if (weight[path[i - 1]][path[i]] == 0) { return false; }`.
```


```test
check("isPath(weight, new int[]{0, 1, 3, 2})", true);
check("isPath(weight, new int[]{0, 3})", false, "0 and 3 aren't adjacent.");
check("isPath(weight, new int[]{2})", true, "A single vertex is a path of length 0.");
check("isPath(weight, new int[]{})", false);
check("isPath(weight, new int[]{0, 4, 3, 1, 0})", true);
```

### Step 2
Complete `pathWeight(weight, path)`: the sum of the edge weights along the path. If `path` isn't a path in this graph, throw a `RuntimeException`.

```hint
`if (!isPath(weight, path)) { throw new RuntimeException("Not a path"); }`, then add up `weight[path[i - 1]][path[i]]`.
```


```test
check("pathWeight(weight, new int[]{0, 4, 3, 1})", 6);
check("pathWeight(weight, new int[]{0, 1})", 9);
check("pathWeight(weight, new int[]{2})", 0, "A single vertex: no edges, so the weight is 0.");
throws("pathWeight(weight, new int[]{0, 2})", "RuntimeException");
```

### Step 3
Complete `isCycle(weight, path)`: `true` if `path` is a path with at least one edge, it ends at the vertex it started from, and it never uses the same edge twice. In an undirected graph, 0 → 1 and 1 → 0 are the same edge, so {0, 1, 0} is not a cycle: it just goes back the way it came.

To spot a repeated edge, keep a matrix `used`, and mark each edge you cross in **both** directions: `used[a][b]` and `used[b][a]`.

```hint
First return `false` if it isn't a path, if `path.length < 2`, or if the first and last vertex differ. Then for each edge from `a` to `b`: if `used[a][b]`, return `false`; otherwise mark it both ways.
```


```test
check("isCycle(weight, new int[]{0, 1, 3, 4, 0})", true);
check("isCycle(weight, new int[]{0, 1, 0})", false, "{0, 1, 0} crosses the edge between 0 and 1 twice: that's going back, not a cycle.");
check("isCycle(weight, new int[]{0, 1, 3})", false, "It doesn't end where it started.");
check("isCycle(weight, new int[]{0})", false, "A cycle needs at least one edge.");
check("isCycle(weight, new int[]{1, 3, 4, 0, 1})", true);
check("isCycle(weight, new int[]{0, 2, 0})", false);
```

```starter
public class Main {

    static int[][] weight = {
        {0, 9, 0, 0, 2},
        {9, 0, 0, 1, 0},
        {0, 0, 0, 4, 0},
        {0, 1, 4, 0, 3},
        {2, 0, 0, 3, 0},
    };

    static boolean isPath(int[][] weight, int[] path) {
        // Step 1
        return false;
    }

    static int pathWeight(int[][] weight, int[] path) {
        // Step 2
        return 0;
    }

    static boolean isCycle(int[][] weight, int[] path) {
        // Step 3
        return false;
    }

    public static void main(String[] args) {
        int[] path = {0, 4, 3, 1};
        System.out.println("path: " + isPath(weight, path));
        System.out.println("weight: " + pathWeight(weight, path));
        System.out.println("cycle: " + isCycle(weight, new int[]{0, 1, 3, 4, 0}));
    }
}
```

```solution
public class Main {

    static int[][] weight = {
        {0, 9, 0, 0, 2},
        {9, 0, 0, 1, 0},
        {0, 0, 0, 4, 0},
        {0, 1, 4, 0, 3},
        {2, 0, 0, 3, 0},
    };

    static boolean isPath(int[][] weight, int[] path) {
        if (path.length == 0) {
            return false;
        }
        for (int i = 1; i < path.length; i++) {
            if (weight[path[i - 1]][path[i]] == 0) {
                return false;
            }
        }
        return true;
    }

    static int pathWeight(int[][] weight, int[] path) {
        if (!isPath(weight, path)) {
            throw new RuntimeException("Not a path");
        }
        int total = 0;
        for (int i = 1; i < path.length; i++) {
            total += weight[path[i - 1]][path[i]];
        }
        return total;
    }

    static boolean isCycle(int[][] weight, int[] path) {
        if (!isPath(weight, path) || path.length < 2
                || path[0] != path[path.length - 1]) {
            return false;
        }
        boolean[][] used = new boolean[weight.length][weight.length];
        for (int i = 1; i < path.length; i++) {
            int a = path[i - 1];
            int b = path[i];
            if (used[a][b]) {
                return false;
            }
            used[a][b] = true;
            used[b][a] = true;
        }
        return true;
    }

    public static void main(String[] args) {
        int[] path = {0, 4, 3, 1};
        System.out.println("path: " + isPath(weight, path));
        System.out.println("weight: " + pathWeight(weight, path));
        System.out.println("cycle: " + isCycle(weight, new int[]{0, 1, 3, 4, 0}));
    }
}
```

## Quiz: Graph vocabulary
id: c13-quiz-terms

### Question
How many edges does a complete graph with 6 vertices have?
- [ ] 6
- [ ] 30
- [x] 15
- [ ] 36
> n(n − 1)/2 = 6 × 5 / 2. Each vertex has 5 neighbors, and 6 × 5 counts every edge twice.

### Question
In an undirected graph stored as adjacency lists, how many times does the edge between a and b appear?
- [ ] Once
- [x] Twice: b is in a's list and a is in b's list
- [ ] It depends on the weight
- [ ] Not at all
> That's why `countEdges` divides by 2.

### Question
Which is a cycle in the graph a–b, b–c, c–a, c–d?
- [ ] a → b → c
- [x] a → b → c → a
- [ ] c → d → c
- [ ] a → b → a
> It returns to a without reusing an edge. c → d → c and a → b → a just go back along the same edge.

### Question
What's the difference between a directed and an undirected graph?
- [x] A directed edge goes one way, from a source to a target; an undirected edge goes both ways
- [ ] Directed graphs have weights
- [ ] Undirected graphs can't have cycles
- [ ] Directed graphs are always trees
> One-way streets and two-way streets. A linked list is a directed graph: each node points to the next.

### Question
Why do most programs store graphs as adjacency lists rather than a list of edges?
- [ ] Edge lists can't store weights
- [x] Finding a vertex's neighbors in an edge list means scanning every edge; adjacency lists have them ready
- [ ] Adjacency lists use less memory than anything else
- [ ] Edge lists can only hold directed graphs
> Graph algorithms ask "what are v's neighbors?" constantly, so that has to be fast.

# Lesson: Walking through a graph

Depth-first and breadth-first search.

## Exercise: Depth-first search
id: c13-dfs
viz: graph

To search a tree, you can just recurse into the children. A graph can have **cycles**, though: 0 → 1 → 3 → 4 → 0 → 1 → ... A tree-style search would go around forever.

The fix: remember which vertices you've **visited**. Mark each vertex the moment you reach it, and never go to a vertex that's already marked. Every vertex is then visited exactly once.

```pseudo
visit(v):
    mark v
    for each neighbor w of v:
        if w isn't marked:
            visit(w)
```

This is **depth-first search** (DFS): it goes as deep as it can, and when there's nowhere new to go, it backs up (returns) and tries the next neighbor. The starter's graph has two separate pieces.

:::warn
Forget the check, and `visit` goes 0 → 1 → 0 → 1 → ... until Java stops it with a `StackOverflowError`.
:::

### Step 1
Complete `visit(next, visited, v, order)`: mark `v` in the array `visited`, add it to the list `order`, call `Viz.draw("visit " + v)`, then call `visit` for each neighbor of `v` that isn't marked yet.

```hint
`for (int w : next[v]) { if (!visited[w]) { visit(next, visited, w, order); } }`
```


```test
const from = (g, n, v) => `ArrayList<Integer> order = new ArrayList<>(); visit(${g}, new boolean[${n}], ${v}, order); order`;
check(from("campus", 8, 0), [0, 1, 3, 2, 4], "From 0, DFS goes to 1 (0's first neighbor), then 3 (1's first new neighbor), then 2, then back up to 3, then 4. `order` should be [0, 1, 3, 2, 4].");
check(from("campus", 8, 6), [6, 5, 7]);
check(from("new int[][]{{}}", 1, 0), [0]);
```

### Step 2
A **connected** graph has a path between every two vertices. Otherwise it falls into separate pieces, called **connected components**; `campus` has two. Complete `countComponents(next)`: go through every vertex; each time you find one that isn't visited yet, that's a new component: count it, and call `visit` from it to mark its whole component.

```hint
One `boolean[] visited` for the whole method. `for (int v = 0; v < next.length; v++) { if (!visited[v]) { count++; visit(next, visited, v, new ArrayList<>()); } }`
```


```test
check("countComponents(campus)", 2);
check("countComponents(new int[][]{{}, {}, {}})", 3, "Three vertices with no edges are three components.");
check("countComponents(new int[][]{{1}, {0}})", 1);
check("countComponents(new int[][]{})", 0);
```

### Step 3
The recursion keeps track of where to go back to, on the call stack. You can do the same with your own **stack**. Complete `dfsWithStack(next, start)`, returning the visit order: push `start`; then, while the stack isn't empty, pop a vertex; if it's already visited, skip it; otherwise mark it, add it to the order, and push its neighbors.

Push the neighbors in **reverse** order, so the first neighbor ends up on top and is visited first, just like in the recursive version.

```hint
`ArrayDeque<Integer> stack = new ArrayDeque<>(); stack.push(start);`. In the loop: `int v = stack.pop();`, `if (visited[v]) { continue; }`, mark and add `v`, then `for (int i = next[v].length - 1; i >= 0; i--) { stack.push(next[v][i]); }`.
```


```test
forbid("visit", {where: "dfsWithStack"});
const got = call("dfsWithStack(campus, 0)");
expect(new Set(got).size === got.length, `\`dfsWithStack(campus, 0)\` returned [${got.join(", ")}], which visits a vertex twice. A vertex can be pushed by two different neighbors before it's popped: when you pop one that's already visited, skip it.`);
check("dfsWithStack(campus, 0)", [0, 1, 3, 2, 4], "`dfsWithStack(campus, 0)` should visit in the same order as the recursive `visit`: [0, 1, 3, 2, 4]. Push the neighbors in reverse, so that the first neighbor is on top.");
check("dfsWithStack(campus, 7)", [7, 5, 6]);
check("dfsWithStack(new int[][]{{}}, 0)", [0]);
```

DFS visits each vertex once and looks at each edge from both ends, so with adjacency lists it takes O(V + E). You can't see the whole graph in less.

```starter
import java.util.*;

public class Main {

    static int[][] campus = {
        {1, 4},         // 0's neighbors
        {0, 3},
        {3},
        {1, 2, 4},
        {0, 3},
        {6, 7},
        {5, 7},
        {5, 6},
    };

    static void visit(int[][] next, boolean[] visited, int v,
                      ArrayList<Integer> order) {
        // Step 1

    }

    static int countComponents(int[][] next) {
        // Step 2
        return 0;
    }

    static ArrayList<Integer> dfsWithStack(int[][] next, int start) {
        ArrayList<Integer> order = new ArrayList<>();
        // Step 3

        return order;
    }

    public static void main(String[] args) {
        int[][] next = campus;
        boolean[] visited = new boolean[next.length];
        ArrayList<Integer> order = new ArrayList<>();
        visit(next, visited, 0, order);
        System.out.println("DFS from 0: " + order);
        System.out.println("components: " + countComponents(next));
    }
}
```

```solution
import java.util.*;

public class Main {

    static int[][] campus = {
        {1, 4},         // 0's neighbors
        {0, 3},
        {3},
        {1, 2, 4},
        {0, 3},
        {6, 7},
        {5, 7},
        {5, 6},
    };

    static void visit(int[][] next, boolean[] visited, int v,
                      ArrayList<Integer> order) {
        visited[v] = true;
        order.add(v);
        Viz.draw("visit " + v);
        for (int w : next[v]) {
            if (!visited[w]) {
                visit(next, visited, w, order);
            }
        }
    }

    static int countComponents(int[][] next) {
        boolean[] visited = new boolean[next.length];
        int count = 0;
        for (int v = 0; v < next.length; v++) {
            if (!visited[v]) {
                count++;
                visit(next, visited, v, new ArrayList<>());
            }
        }
        return count;
    }

    static ArrayList<Integer> dfsWithStack(int[][] next, int start) {
        ArrayList<Integer> order = new ArrayList<>();
        boolean[] visited = new boolean[next.length];
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        stack.push(start);
        while (!stack.isEmpty()) {
            int v = stack.pop();
            if (visited[v]) {
                continue;
            }
            visited[v] = true;
            order.add(v);
            for (int i = next[v].length - 1; i >= 0; i--) {
                stack.push(next[v][i]);
            }
        }
        return order;
    }

    public static void main(String[] args) {
        int[][] next = campus;
        boolean[] visited = new boolean[next.length];
        ArrayList<Integer> order = new ArrayList<>();
        visit(next, visited, 0, order);
        System.out.println("DFS from 0: " + order);
        System.out.println("components: " + countComponents(next));
    }
}
```

## Exercise: Breadth-first search
id: c13-bfs
viz: graph

**Breadth-first search** (BFS) explores in rings: first the start, then all its neighbors, then all of *their* neighbors, and so on. It's the same idea as Chapter 8's level-by-level tree walk, with a visited set added. The tool is a **queue**: take a vertex from the front, and add its unvisited neighbors to the back.

The starter's graph is a map of flights. Constants such as `SFO` stand for the vertex numbers, `names` gives the names back, and `pos` just tells the picture where to draw each airport.

 Because BFS reaches vertices in order of distance, it finds **fewest-edges routes**: the first time BFS reaches a vertex is by a shortest route (counting edges).

```pseudo
mark start visited; queue ← [start]
while the queue isn't empty:
    v ← take from the front
    for each neighbor w of v:
        if w isn't visited:
            mark w visited
            add w to the back
```

Mark a vertex when it **joins** the queue, not when it leaves; otherwise it could be added twice.

### Step 1
Complete `bfsOrder(next, start)`: the order in which BFS takes vertices from the queue. For the queue, use an `ArrayDeque` with `add` (at the back) and `remove` (from the front).

```hint
`visited[start] = true; queue.add(start);`. While it isn't empty: `int v = queue.remove(); order.add(v);`, then for each neighbor `w` that isn't visited: `visited[w] = true; queue.add(w);`.
```


```test
const names = ["DEN", "LAX", "ORD", "PDX", "PHX", "SEA", "SFO", "SMF"], got = call("bfsOrder(flights, SMF)");
expect(new Set(got).size === got.length, `\`bfsOrder(flights, SMF)\` returned [${got.join(", ")}], which visits a vertex twice. Mark each vertex visited when it joins the queue, so it can't be added again.`);
check("bfsOrder(flights, SMF)", [7, 6, 5, 1, 0, 3, 4, 2], `From SMF (7), BFS goes to its neighbors SFO (6) and SEA (5), then to their new neighbors LAX, DEN and PDX, then to PHX and ORD: [7, 6, 5, 1, 0, 3, 4, 2]. Yours gave ${got.map((v) => names[v]).join(", ") || "nothing"}.`);
check("bfsOrder(flights, ORD)", [2, 0, 4, 6, 5, 1, 7, 3]);
check("bfsOrder(new int[][]{{}}, 0)", [0]);
```

### Step 2
Complete `distances(next, start)`: an array with each vertex's distance from `start`, in edges, or -1 if it can't be reached. Use BFS: `dist[start] = 0`, and when vertex `w` is first reached from `v`, `dist[w] = dist[v] + 1`. The array can do `visited`'s job too: a vertex hasn't been reached yet if its distance is still -1. Call `Viz.draw` for each vertex you take from the queue.

```hint
The loop from step 1, with `if (dist[w] == -1) { dist[w] = dist[v] + 1; queue.add(w); }`.
```


```test
check("distances(flights, SMF)", [2, 2, 3, 2, 3, 1, 1, 0]);
check("distances(new int[][]{{1}, {0}, {}}, 0)", [0, 1, -1], "A vertex that can't be reached should keep the distance -1.");
```

### Step 3
Complete `route(next, a, b)`: a fewest-edges route from `a` to `b`, as a list of vertices, or `null` if there's none. During BFS, record for each vertex where you came `from`: the vertex it was first reached from. Afterwards, walk back from `b` through `from` to `a`, putting each vertex at the **front** of the list.

```hint
Fill `from` with -1, and set `from[a] = a;` so that `a` counts as reached. In the BFS: `if (from[w] == -1) { from[w] = v; queue.add(w); }`. Afterwards, if `from[b] == -1`, return `null`. Walk back with `path.add(0, v);` and `v = from[v];` until you reach `a`, and add `a` too.
```


```test
check("route(flights, SMF, PHX)", [7, 6, 1, 4]);
check("route(flights, SMF, ORD)", [7, 6, 0, 2], "SMF → SFO → DEN → ORD and SMF → SEA → DEN → ORD are both 3 flights. BFS reaches DEN from SFO first, because SFO comes first in SMF's list: [7, 6, 0, 2].");
check("route(flights, PDX, PDX)", [3]);
check("route(new int[][]{{}, {}}, 0, 1)", null);
```

```starter
import java.util.*;

public class Main {

    static final int DEN = 0, LAX = 1, ORD = 2, PDX = 3,
                     PHX = 4, SEA = 5, SFO = 6, SMF = 7;

    static String[] names = {"DEN", "LAX", "ORD", "PDX", "PHX", "SEA", "SFO", "SMF"};

    static int[][] flights = {
        {SFO, SEA, ORD},    // from DEN
        {SFO, PHX},         // from LAX
        {DEN, PHX},         // from ORD
        {SEA},              // from PDX
        {LAX, ORD},         // from PHX
        {SMF, PDX, DEN},    // from SEA
        {SMF, LAX, DEN},    // from SFO
        {SFO, SEA},         // from SMF
    };

    // Where to draw each airport (column, row), roughly like a map
    static double[][] pos = {{2.6, 1.9}, {0.6, 3.4}, {3.8, 1.3}, {0.2, 0.8},
                             {1.9, 3.7}, {0.5, 0}, {0, 2.2}, {0.9, 1.6}};

    static ArrayList<Integer> bfsOrder(int[][] next, int start) {
        ArrayList<Integer> order = new ArrayList<>();
        // Step 1

        return order;
    }

    static int[] distances(int[][] next, int start) {
        int[] dist = new int[next.length];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(start);
        // Step 2: the BFS loop. Each time you take a vertex v
        // from the queue, call Viz.draw("from " + names[v]).

        return dist;
    }

    static ArrayList<Integer> route(int[][] next, int a, int b) {
        int[] from = new int[next.length];
        Arrays.fill(from, -1);
        // Step 3
        return null;
    }

    public static void main(String[] args) {
        int[][] next = flights;
        System.out.println(bfsOrder(next, SMF));
        System.out.println(Arrays.toString(distances(next, SMF)));
        ArrayList<Integer> path = route(next, SMF, PHX);
        if (path != null) {
            for (int v : path) {
                System.out.print(names[v] + " ");
            }
            System.out.println();
        }
    }
}
```

```solution
import java.util.*;

public class Main {

    static final int DEN = 0, LAX = 1, ORD = 2, PDX = 3,
                     PHX = 4, SEA = 5, SFO = 6, SMF = 7;

    static String[] names = {"DEN", "LAX", "ORD", "PDX", "PHX", "SEA", "SFO", "SMF"};

    static int[][] flights = {
        {SFO, SEA, ORD},    // from DEN
        {SFO, PHX},         // from LAX
        {DEN, PHX},         // from ORD
        {SEA},              // from PDX
        {LAX, ORD},         // from PHX
        {SMF, PDX, DEN},    // from SEA
        {SMF, LAX, DEN},    // from SFO
        {SFO, SEA},         // from SMF
    };

    // Where to draw each airport (column, row), roughly like a map
    static double[][] pos = {{2.6, 1.9}, {0.6, 3.4}, {3.8, 1.3}, {0.2, 0.8},
                             {1.9, 3.7}, {0.5, 0}, {0, 2.2}, {0.9, 1.6}};

    static ArrayList<Integer> bfsOrder(int[][] next, int start) {
        ArrayList<Integer> order = new ArrayList<>();
        boolean[] visited = new boolean[next.length];
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        visited[start] = true;
        queue.add(start);
        while (!queue.isEmpty()) {
            int v = queue.remove();
            order.add(v);
            for (int w : next[v]) {
                if (!visited[w]) {
                    visited[w] = true;
                    queue.add(w);
                }
            }
        }
        return order;
    }

    static int[] distances(int[][] next, int start) {
        int[] dist = new int[next.length];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(start);
        while (!queue.isEmpty()) {
            int v = queue.remove();
            Viz.draw("from " + names[v]);
            for (int w : next[v]) {
                if (dist[w] == -1) {
                    dist[w] = dist[v] + 1;
                    queue.add(w);
                }
            }
        }
        return dist;
    }

    static ArrayList<Integer> route(int[][] next, int a, int b) {
        int[] from = new int[next.length];
        Arrays.fill(from, -1);
        from[a] = a;
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(a);
        while (!queue.isEmpty()) {
            int v = queue.remove();
            for (int w : next[v]) {
                if (from[w] == -1) {
                    from[w] = v;
                    queue.add(w);
                }
            }
        }
        if (from[b] == -1) {
            return null;
        }
        ArrayList<Integer> path = new ArrayList<>();
        int v = b;
        while (v != a) {
            path.add(0, v);
            v = from[v];
        }
        path.add(0, a);
        return path;
    }

    public static void main(String[] args) {
        int[][] next = flights;
        System.out.println(bfsOrder(next, SMF));
        System.out.println(Arrays.toString(distances(next, SMF)));
        ArrayList<Integer> path = route(next, SMF, PHX);
        if (path != null) {
            for (int v : path) {
                System.out.print(names[v] + " ");
            }
            System.out.println();
        }
    }
}
```

## Quiz: Graph traversal
id: c13-quiz-traversal

### Question
Why does a graph search need a visited set, when a tree search doesn't?
- [ ] Graphs are bigger than trees
- [x] A graph can have cycles, and without marking vertices the search would go around a cycle forever
- [ ] To sort the vertices
- [ ] Trees need one too
> In a tree there's only one way to reach each node, so you never come back to one.

### Question
Which data structure does BFS use to decide what to visit next?
- [ ] A stack
- [x] A queue
- [ ] A heap
- [ ] A hash table
> First in, first out: the vertices found first (the closest ones) are explored first. DFS uses a stack, or the call stack when it's recursive.

### Question
In the graph a–b, a–c, b–d, c–d, d–e (each vertex's neighbors in alphabetical order), what's the BFS order from a?
- [ ] a, b, d, c, e
- [x] a, b, c, d, e
- [ ] a, c, d, b, e
- [ ] a, b, d, e, c
> a's neighbors b and c come first, then d (found from b), then e. DFS would go a, b, d, c, e.

### Question
A graph has 10 vertices and 3 connected components. What does that mean?
- [ ] It has 3 cycles
- [x] It falls into 3 separate pieces, with no path from one piece to another
- [ ] 3 vertices have no edges
- [ ] It has 3 edges
> `countComponents` finds them by starting a new search from each vertex that no earlier search reached.

### Question
Which search finds the route with the fewest edges?
- [ ] DFS
- [x] BFS
- [ ] Both always do
- [ ] Neither
> BFS reaches vertices in order of their distance in edges. DFS dives deep first and can reach a vertex by a long way around.

# Lesson: Directed graphs

One-way edges, DAGs and trees.

## Exercise: DAGs, cycles and trees
id: c13-dag
viz: graph

In a **directed** graph, edges are one-way. A directed graph with no cycles is a **DAG** (directed acyclic graph). DAGs are everywhere: course prerequisites, the steps of a recipe, the tasks of a project, which file must be compiled before which.

No cycles doesn't mean only one way to get somewhere, though. In this DAG there are three different paths from a to h:

```output
a → b → e → h
a → c → e → h
a → c → f → g → h
```

A **tree** is the special case where there's exactly one path between any two vertices. Every tree is acyclic, but not every DAG is a tree.

### Step 1
Complete `countPaths(next, a, b)`: how many different paths go from `a` to `b` in a DAG. If `a == b`, that's 1 path. Otherwise it's the sum of `countPaths(next, w, b)` over every vertex `w` that `a` has an edge to.

```hint
`if (a == b) { return 1; }`, then `int total = 0; for (int w : next[a]) { total += countPaths(next, w, b); } return total;`
```


```test
check("countPaths(dag, A, H)", 3);
check("countPaths(dag, D, H)", 2);
check("countPaths(dag, H, A)", 0, "Edges only go one way: there's no path from h back to a.");
check("countPaths(dag, C, C)", 1);
```

### Step 2
How do you tell whether a directed graph has a cycle? Run DFS, and keep track of the vertices on the **current path**: the ones whose call hasn't finished yet. If DFS finds an edge to a vertex on the current path, it has come back around: a cycle. Reaching a vertex that's merely been visited before, by another route, is fine; a DAG can have several paths to the same vertex.

Complete `cycleFrom(next, v, visiting, done)`: set `visiting[v]` (v is on the current path) and draw. For each `w` that `v` has an edge to: if `visiting[w]`, return `true`; if `w` isn't `done`, search from it, and return `true` if that finds a cycle. When all of `v`'s edges are checked, `v` is no longer `visiting` but `done`: return `false`. Then complete `hasCycle(next)`: call `cycleFrom` for every vertex that isn't `done` yet.

```hint
In the loop: `if (visiting[w]) { return true; }`, then `if (!done[w] && cycleFrom(next, w, visiting, done)) { return true; }`. After the loop: `visiting[v] = false; done[v] = true; return false;`.
```


```test
check("hasCycle(dag)", false, "This DAG has no cycle. Reaching e a second time (a → b → e, then a → c → e) isn't a cycle: by then e is done, not on the current path. Only an edge to a vertex that's `visiting` means a cycle, and a vertex stops `visiting` when its search finishes.");
check("hasCycle(new int[][]{{1, 2}, {3}, {3}, {}})", false, "With the edges 0 → 1 → 3 and 0 → 2 → 3, DFS reaches 3 twice, but that's not a cycle: 3 isn't on the current path the second time.");
check("hasCycle(new int[][]{{1}, {2}, {0}})", true);
check("hasCycle(new int[][]{{0}})", true, "An edge from a vertex to itself is a cycle.");
check("hasCycle(new int[][]{{1}, {}, {3}, {2}})", true, "In {{1}, {}, {3}, {2}}, the cycle 2 → 3 → 2 isn't reachable from 0. Start a search from every vertex that isn't done yet.");
```

### Step 3
Back to **undirected** graphs. An undirected graph is a **tree** exactly when it's connected and has one edge fewer than it has vertices. (Connected with fewer edges is impossible; any more and there's a cycle.) Complete `isTree(next)`, using the given `countEdges` and `reach`, which marks the vertices you can get to from a start vertex.

```hint
`if (countEdges(next) != next.length - 1) { return false; }`. Then every entry of `reach(next, 0)` must be `true`.
```


```test
check("isTree(new int[][]{{1, 2}, {0}, {0, 3}, {2}})", true);
check("isTree(new int[][]{{1, 2}, {0, 2}, {0, 1}})", false, "A triangle has 3 vertices and 3 edges: one too many, so there's a cycle.");
check("isTree(new int[][]{{1}, {0}, {3}, {2}})", false, "Two separate edges: 4 vertices, 2 edges, not connected.");
check("isTree(new int[][]{{}})", true, "A single vertex is a tree.");
check("isTree(new int[][]{{1, 2}, {0, 2}, {0, 1}, {}})", false, "A triangle and a lonely vertex: 4 vertices and 3 edges, but not connected, so not a tree.");
```

```starter
import java.util.*;

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"a", "b", "c", "d", "e", "f", "g", "h"};

    static int[][] dag = {
        {B, C},     // from a
        {E},
        {E, F},
        {B, G},
        {H},
        {G},
        {H},
        {},
    };

    // Where to draw each vertex (column, row), left to right
    static double[][] pos = {{0, 0.6}, {1, 0}, {1, 1.5}, {0, 2.4},
                             {2, 0.4}, {2, 2}, {3, 2.2}, {4, 1}};

    static int countPaths(int[][] next, int a, int b) {
        // Step 1
        return 0;
    }

    static boolean cycleFrom(int[][] next, int v, boolean[] visiting,
                             boolean[] done) {
        // Step 2
        return false;
    }

    static boolean hasCycle(int[][] next) {
        // Step 2
        return false;
    }

    static int countEdges(int[][] next) {
        int total = 0;
        for (int[] list : next) {
            total += list.length;
        }
        return total / 2;
    }

    // Which vertices can you get to from start?
    static boolean[] reach(int[][] next, int start) {
        boolean[] visited = new boolean[next.length];
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        visited[start] = true;
        stack.push(start);
        while (!stack.isEmpty()) {
            int v = stack.pop();
            for (int w : next[v]) {
                if (!visited[w]) {
                    visited[w] = true;
                    stack.push(w);
                }
            }
        }
        return visited;
    }

    static boolean isTree(int[][] next) {
        // Step 3
        return false;
    }

    public static void main(String[] args) {
        int[][] next = dag;
        System.out.println("paths from a to h: " + countPaths(next, A, H));
        System.out.println("cycle: " + hasCycle(next));
        next = Arrays.copyOf(next, next.length);
        next[G] = new int[]{H, C};
        System.out.println("with g → c added, cycle: " + hasCycle(next));
    }
}
```

```solution
import java.util.*;

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"a", "b", "c", "d", "e", "f", "g", "h"};

    static int[][] dag = {
        {B, C},     // from a
        {E},
        {E, F},
        {B, G},
        {H},
        {G},
        {H},
        {},
    };

    // Where to draw each vertex (column, row), left to right
    static double[][] pos = {{0, 0.6}, {1, 0}, {1, 1.5}, {0, 2.4},
                             {2, 0.4}, {2, 2}, {3, 2.2}, {4, 1}};

    static int countPaths(int[][] next, int a, int b) {
        if (a == b) {
            return 1;
        }
        int total = 0;
        for (int w : next[a]) {
            total += countPaths(next, w, b);
        }
        return total;
    }

    static boolean cycleFrom(int[][] next, int v, boolean[] visiting,
                             boolean[] done) {
        visiting[v] = true;
        Viz.draw("at " + v);
        for (int w : next[v]) {
            if (visiting[w]) {
                return true;
            }
            if (!done[w] && cycleFrom(next, w, visiting, done)) {
                return true;
            }
        }
        visiting[v] = false;
        done[v] = true;
        return false;
    }

    static boolean hasCycle(int[][] next) {
        boolean[] visiting = new boolean[next.length];
        boolean[] done = new boolean[next.length];
        for (int v = 0; v < next.length; v++) {
            if (!done[v] && cycleFrom(next, v, visiting, done)) {
                return true;
            }
        }
        return false;
    }

    static int countEdges(int[][] next) {
        int total = 0;
        for (int[] list : next) {
            total += list.length;
        }
        return total / 2;
    }

    // Which vertices can you get to from start?
    static boolean[] reach(int[][] next, int start) {
        boolean[] visited = new boolean[next.length];
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        visited[start] = true;
        stack.push(start);
        while (!stack.isEmpty()) {
            int v = stack.pop();
            for (int w : next[v]) {
                if (!visited[w]) {
                    visited[w] = true;
                    stack.push(w);
                }
            }
        }
        return visited;
    }

    static boolean isTree(int[][] next) {
        if (countEdges(next) != next.length - 1) {
            return false;
        }
        for (boolean found : reach(next, 0)) {
            if (!found) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        int[][] next = dag;
        System.out.println("paths from a to h: " + countPaths(next, A, H));
        System.out.println("cycle: " + hasCycle(next));
        next = Arrays.copyOf(next, next.length);
        next[G] = new int[]{H, C};
        System.out.println("with g → c added, cycle: " + hasCycle(next));
    }
}
```

## Quiz: Directed graphs
id: c13-quiz-dag

### Question
What is a DAG?
- [ ] A graph where every vertex has two edges
- [x] A directed graph with no cycles
- [ ] A tree with weights
- [ ] An undirected graph with no edges
> Directed Acyclic Graph. Course prerequisites form one: if they had a cycle, nobody could ever start.

### Question
Can a DAG have two different paths from one vertex to another?
- [x] Yes: there can be many paths, just no path that comes back to where it started
- [ ] No, that would be a cycle
- [ ] Only if it's a tree
- [ ] Only if the edges are undirected
> a → b → d and a → c → d is a perfectly good DAG.

### Question
DFS is checking for cycles and reaches vertex d, which is already `done` (fully explored). Is that a cycle?
- [ ] Yes, always
- [x] No: d was reached by another path; only reaching a vertex still on the current path (`visiting`) means a cycle
- [ ] Only if d has no edges
- [ ] Only in undirected graphs
> That's why `cycleFrom` needs two sets, not just one visited set.

### Question
An undirected graph has 7 vertices, is connected, and has 6 edges. What is it?
- [x] A tree
- [ ] A cycle
- [ ] A complete graph
- [ ] It can't exist
> Connected with n − 1 edges means no cycles. A seventh edge would make one.

### Question
How is a linked list a graph?
- [ ] It isn't
- [x] Each node is a vertex with one directed edge to the next: a tree in which every vertex has at most one child
- [ ] Every node is connected to every other node
- [ ] It's a complete graph
> Graph ⊃ acyclic graph ⊃ tree ⊃ linked list: each is a special case of the one before.
### Question
What is a **topological order** of a DAG?
- [ ] The vertices sorted by degree
- [x] An order of the vertices in which every edge points forward
- [ ] The order in which BFS visits the vertices
- [ ] The path with the most edges

> If the edges are prerequisites, it's an order in which you could take the courses. Every DAG has at least one, and a graph with a cycle has none.

# Lesson: The bridges of Königsberg

Where graph theory began.

## Exercise: Euler's bridges
id: c13-euler
viz: graph

In the 1700s, the city of Königsberg (today Kaliningrad, Russia) sat on both banks of the Pregel river and on two islands, joined by seven bridges. People wondered: could you take a walk that crosses every bridge **exactly once** and ends back where you started?

In 1736, Leonhard Euler saw that only one thing matters: which land masses each bridge connects. The rest of the map can go. That was the first graph: four vertices (north bank N, south bank S, the island I and the eastern island E) and seven edges, one per bridge. Two pairs of bridges join the same land masses, so the adjacency lists have repeats.

```java
int[][] konigsberg = {
    {I, I, E},          // from N
    {I, I, E},          // from S
    {N, N, S, S, E},    // from I
    {N, S, I},          // from E
};
```

A walk that uses every edge exactly once and returns to its start is an **Eulerian circuit**. Euler proved that a connected graph has one **if and only if every vertex has an even degree**, where a vertex's **degree** is its number of edges. The reason: each time the walk passes through a vertex, it uses one edge to arrive and another to leave, so the edges at every vertex get used up in pairs.

### Step 1
Complete `degrees(next)`: an array with the degree of each vertex (the length of its list, repeats included).

```hint
`degree[v] = next[v].length;` for every `v`.
```


```test
check("degrees(konigsberg)", [3, 3, 5, 3]);
check("degrees(new int[][]{{}})", [0]);
check("degrees(square)", [2, 2, 2, 2]);
```

### Step 2
Complete `hasEulerCircuit(next)`: `true` if every vertex has an even degree and all the edges are in one connected piece. Vertices with no edges at all don't matter: the walk never needs to visit them. The given `edgesConnected(next)` checks the second part.

```hint
If any `degree[v] % 2 == 1`, return `false`. Otherwise return `edgesConnected(next)`.
```


```test
check("hasEulerCircuit(konigsberg)", false, "Every one of Königsberg's land masses has an odd number of bridges, so there's no such walk.");
check("hasEulerCircuit(square)", true);
check("hasEulerCircuit(new int[][]{{1, 2}, {0, 2}, {0, 1}, {4, 5}, {3, 5}, {3, 4}})", false, "Every degree is even, but the edges are in two separate triangles: no single walk can cross them all.");
check("hasEulerCircuit(new int[][]{{1, 2}, {0, 2}, {0, 1}, {}})", true, "A vertex with no edges doesn't stop the walk: it never needs to go there.");
check("hasEulerCircuit(new int[][]{{}, {}})", true);
```

### Step 3
What if the walk doesn't have to come back to the start? An **Eulerian path** (every edge exactly once, ending anywhere) exists in a connected graph exactly when **0 or 2** vertices have an odd degree. With 2, the walk must start at one of them and end at the other. Complete `hasEulerPath(next)`.

The classic children's puzzle "draw the house without lifting your pencil" is this question: the starter's `house` has an Eulerian path, but no circuit.

```hint
Count the vertices with an odd degree. Return `(odd == 0 || odd == 2) && edgesConnected(next)`.
```


```test
check("hasEulerPath(house)", true, "The house has exactly 2 vertices with odd degree (the bottom corners), so you can draw it in one stroke, starting at one of them.");
check("hasEulerCircuit(house)", false);
check("hasEulerPath(konigsberg)", false, "Königsberg has 4 vertices with odd degree: no walk crosses every bridge once, even one that doesn't return.");
check("hasEulerPath(square)", true);
check("hasEulerPath(new int[][]{{1}, {0}, {3}, {2}})", false, "Two separate edges: 4 odd vertices, and not connected anyway.");
```

```starter
import java.util.*;

public class Main {

    static final int N = 0, S = 1, I = 2, E = 3;

    static String[] names = {"N", "S", "I", "E"};

    static int[][] konigsberg = {
        {I, I, E},          // from N
        {I, I, E},          // from S
        {N, N, S, S, E},    // from I
        {N, S, I},          // from E
    };

    static double[][] pos = {{1, 0}, {1, 2}, {1, 1}, {2.3, 1}};

    // 0 is the roof, 1 and 2 the upper corners, 3 and 4 the lower ones
    static int[][] house = {{1, 2}, {0, 2, 3, 4}, {0, 1, 3, 4}, {1, 2, 4}, {1, 2, 3}};

    static int[][] square = {{1, 3}, {0, 2}, {1, 3}, {2, 0}};

    static int[] degrees(int[][] next) {
        int[] degree = new int[next.length];
        // Step 1

        return degree;
    }

    static boolean hasEulerCircuit(int[][] next) {
        // Step 2
        return false;
    }

    static boolean hasEulerPath(int[][] next) {
        // Step 3
        return false;
    }

    // Can every vertex that has edges be reached from every other one?
    static boolean edgesConnected(int[][] next) {
        boolean[] visited = null;
        for (int v = 0; v < next.length; v++) {
            if (next[v].length > 0) {
                if (visited == null) {
                    visited = reach(next, v);
                }
                if (!visited[v]) {
                    return false;
                }
            }
        }
        return true;
    }

    // Which vertices can you get to from start?
    static boolean[] reach(int[][] next, int start) {
        boolean[] visited = new boolean[next.length];
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        visited[start] = true;
        stack.push(start);
        while (!stack.isEmpty()) {
            int v = stack.pop();
            for (int w : next[v]) {
                if (!visited[w]) {
                    visited[w] = true;
                    stack.push(w);
                }
            }
        }
        return visited;
    }

    public static void main(String[] args) {
        int[][] next = konigsberg;
        int[] degree = degrees(next);
        System.out.println("degrees: " + Arrays.toString(degree));
        System.out.println("circuit: " + hasEulerCircuit(next));
        System.out.println("house in one stroke: " + hasEulerPath(house));
    }
}
```

```solution
import java.util.*;

public class Main {

    static final int N = 0, S = 1, I = 2, E = 3;

    static String[] names = {"N", "S", "I", "E"};

    static int[][] konigsberg = {
        {I, I, E},          // from N
        {I, I, E},          // from S
        {N, N, S, S, E},    // from I
        {N, S, I},          // from E
    };

    static double[][] pos = {{1, 0}, {1, 2}, {1, 1}, {2.3, 1}};

    // 0 is the roof, 1 and 2 the upper corners, 3 and 4 the lower ones
    static int[][] house = {{1, 2}, {0, 2, 3, 4}, {0, 1, 3, 4}, {1, 2, 4}, {1, 2, 3}};

    static int[][] square = {{1, 3}, {0, 2}, {1, 3}, {2, 0}};

    static int[] degrees(int[][] next) {
        int[] degree = new int[next.length];
        for (int v = 0; v < next.length; v++) {
            degree[v] = next[v].length;
        }
        return degree;
    }

    static boolean hasEulerCircuit(int[][] next) {
        for (int degree : degrees(next)) {
            if (degree % 2 == 1) {
                return false;
            }
        }
        return edgesConnected(next);
    }

    static boolean hasEulerPath(int[][] next) {
        int odd = 0;
        for (int degree : degrees(next)) {
            if (degree % 2 == 1) {
                odd++;
            }
        }
        return (odd == 0 || odd == 2) && edgesConnected(next);
    }

    // Can every vertex that has edges be reached from every other one?
    static boolean edgesConnected(int[][] next) {
        boolean[] visited = null;
        for (int v = 0; v < next.length; v++) {
            if (next[v].length > 0) {
                if (visited == null) {
                    visited = reach(next, v);
                }
                if (!visited[v]) {
                    return false;
                }
            }
        }
        return true;
    }

    // Which vertices can you get to from start?
    static boolean[] reach(int[][] next, int start) {
        boolean[] visited = new boolean[next.length];
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        visited[start] = true;
        stack.push(start);
        while (!stack.isEmpty()) {
            int v = stack.pop();
            for (int w : next[v]) {
                if (!visited[w]) {
                    visited[w] = true;
                    stack.push(w);
                }
            }
        }
        return visited;
    }

    public static void main(String[] args) {
        int[][] next = konigsberg;
        int[] degree = degrees(next);
        System.out.println("degrees: " + Arrays.toString(degree));
        System.out.println("circuit: " + hasEulerCircuit(next));
        System.out.println("house in one stroke: " + hasEulerPath(house));
    }
}
```

## Quiz: Graphs wrap-up
id: c13-quiz-wrap

### Question
What's the degree of a vertex?
- [ ] Its distance from the start
- [x] The number of edges at it
- [ ] Its position in the adjacency list
- [ ] The weight of its heaviest edge
> In Königsberg, the island had 5 bridges: degree 5.

### Question
A connected graph's vertices have degrees 2, 4, 2, 2, 4. Does it have an Eulerian circuit?
- [x] Yes: every degree is even
- [ ] No: the degrees aren't all equal
- [ ] Only if it has 5 edges
- [ ] It can't be decided from the degrees
> Euler's theorem needs only connectivity and even degrees.

### Question
Why did Euler's theorem settle the Königsberg question?
- [ ] There were too many bridges
- [x] All four land masses had an odd number of bridges, so no walk could cross each bridge exactly once
- [ ] The river was too wide
- [ ] The graph wasn't connected
> Odd degree means that every time you arrive you can leave, except once: you get stuck there, or you started there.

### Question
A connected graph has exactly 2 vertices of odd degree. What's true?
- [ ] It has an Eulerian circuit
- [x] It has an Eulerian path, which must start at one odd vertex and end at the other
- [ ] It has neither
- [ ] It's a tree
> The house puzzle: start drawing at one bottom corner, finish at the other.

### Question
Which traversal would you use to find the fewest-connections route between two people in a social network?
- [ ] DFS
- [x] BFS
- [ ] Euler's theorem
- [ ] Counting degrees
> BFS explores everyone 1 hop away, then 2 hops, and so on. The first time it reaches the other person is by a shortest route.

---
chapter: 15
title: Shortest Path
---

The last chapter's minimum spanning tree connects everything as cheaply as possible, but it doesn't give the best route between two places. In its example network, the edge from B to D weighs 8, but the path from B to D inside the minimum spanning tree weighs 22. In this chapter you'll find **shortest paths**: the cheapest route from a start vertex to every other vertex. You'll write the move that every shortest-path algorithm is built on, then **Dijkstra's algorithm**, the idea behind internet routing and map directions. Then you'll use it on flights and game maps, and finally see what goes wrong when weights can be negative.

# Lesson: Shortest paths

Distances, and the one move every shortest-path algorithm makes.

## Exercise: Relaxing edges
id: c15-distances
viz: graph

The **distance** from a start vertex to a vertex v is the smallest total weight of any path from the start to v. Shortest-path algorithms keep an array `dist` with the best distance found so far to each vertex. It starts at 0 for the start and at infinity for everything else, because no route is known yet. As in the last chapter, **999** stands for infinity: more than any real distance in our small graphs.

Then they improve the array with one move, called **relaxing** an edge. If it takes `dist[v]` to reach v, and an edge of weight x leads from v to w, then w can be reached for `dist[v] + x`. For example, if it takes 12 to get to v and the edge weighs 6, w can be reached for 18. If that beats `dist[w]`, update it, and remember that the best way into w is from v: `from[w] = v`.

### Step 1
Complete `relax(dist, from, v, w, x)`: if `dist[v] + x` is smaller than `dist[w]`, set `dist[w]` to it and `from[w]` to `v`, and return `true`. Otherwise change nothing and return `false`.

```hint
`if (dist[v] + x < dist[w]) { dist[w] = dist[v] + x; from[w] = v; return true; }`, then `return false;`.
```


```test
given("int[] dist = {0, 999, 1}; int[] from = {-1, -1, 0}; boolean better = relax(dist, from, 0, 1, 4);", "relaxing the edge 0 → 1 (weight 4), with `dist` = {0, 999, 1}");
check("better", true);
check("dist", [0, 4, 1]);
check("from", [-1, 0, 0]);
also("better = relax(dist, from, 2, 1, 2);", "relaxing 2 → 1 (weight 2)");
check("better", true, "Going through 2 costs 1 + 2 = 3, which beats 4: `relax` should return `true`.");
check("dist", [0, 3, 1]);
check("from", [-1, 2, 0]);
also("better = relax(dist, from, 0, 1, 4);", "relaxing 0 → 1 (weight 4) again");
check("better", false, "0 + 4 = 4 doesn't beat the 3 that's already there: `relax` should return `false`.");
check("dist", [0, 3, 1]);
check("from", [-1, 2, 0]);
also("better = relax(dist, from, 2, 1, 2);", "relaxing 2 → 1 (weight 2) again");
check("better", false, "1 + 2 = 3 only ties the current distance: a tie isn't an improvement.");
```

### Step 2
Complete `pathTo(from, v)`: the path from the start to `v`, as a list. Follow `from` back from `v` until you reach the start, whose entry is -1. Put each vertex at the front of the list, so there's nothing to turn around.

```hint
`while (v != -1) { path.add(0, v); v = from[v]; }`
```


```test
given("int[] from = {-1, 2, 0, 4, 2};");
check("pathTo(from, 3)", [0, 2, 4, 3], "With `from` = {-1, 2, 0, 4, 2}, 3 was reached from 4, 4 from 2, and 2 from 0: `pathTo(from, 3)` should be [0, 2, 4, 3].");
check("pathTo(from, 1)", [0, 2, 1]);
check("pathTo(from, 0)", [0]);
```

### Step 3
The simplest shortest-path algorithm: relax **every** edge of the graph, then do it again, and again, until a whole pass changes nothing. At that point no edge can improve any distance, so every distance is the true shortest one.

Complete `relaxUntilStable(weight, start, from)`, using your `relax`. The graph is an adjacency matrix, where 0 means "no edge". The method returns `dist`, and also fills the array `from` that it's given. Call `Viz.draw("after pass " + pass)` at the end of each pass, counting passes from 1.

```hint
`boolean changed = true; while (changed) { changed = false; ... }`. Inside, two loops over `v` and `w`: `if (weight[v][w] > 0 && relax(dist, from, v, w, weight[v][w])) { changed = true; }`.
```


```test
expect(uses("relax", "relaxUntilStable"), "Use your `relax` in `relaxUntilStable`.");
given("int[] from = new int[5]; int[] dist = relaxUntilStable(example, 0, from);", "`relaxUntilStable(example, 0, from)`");
check("dist", [0, 3, 1, 3, 2]);
check("pathTo(from, 3)", [0, 2, 4, 3]);
check("relaxUntilStable(new int[][]{{0, 2, 0}, {2, 0, 0}, {0, 0, 0}}, 0, new int[3])", [0, 2, 999], "A vertex that can't be reached should keep the distance 999.");
check("relaxUntilStable(new int[][]{{0, 5}, {0, 0}}, 0, new int[2])", [0, 5], "Directed graphs work the same way: 0 → 1 is a one-way edge.");
check("relaxUntilStable(new int[][]{{0, 0, 0, 0}, {1, 0, 0, 0}, {0, 1, 0, 0}, {0, 0, 1, 0}}, 3, new int[4])", [3, 2, 1, 0], "In the graph 3 → 2 → 1 → 0, the first pass only reaches 2, the second 1 and the third 0. Keep making passes until one changes nothing.");
```

If your run is stopped for taking too long, check that `relax` returns `false` when the new distance only **ties** the old one. Otherwise every pass "changes" something, and the loop never ends.

Step through the pictures: the first pass already finds most distances, and the last pass changes nothing, which proves the distances are final:

```output
0:  0  [0]
1:  3  [0, 2, 1]
2:  1  [0, 2]
3:  3  [0, 2, 4, 3]
4:  2  [0, 2, 4]
```

```starter
import java.util.*;

public class Main {

    static int[][] example = matrix(5, new int[][]{
        {0, 1, 4}, {0, 2, 1}, {0, 3, 4}, {1, 2, 2},
        {2, 3, 6}, {2, 4, 1}, {3, 4, 1},
    });

    static double[][] pos = {{0, 0.5}, {1.4, 0}, {1.4, 1}, {0, 1.5}, {1.4, 2}};

    static boolean relax(int[] dist, int[] from, int v, int w, int x) {
        // Step 1
        return false;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        // Step 2

        return path;
    }

    static int[] relaxUntilStable(int[][] weight, int start, int[] from) {
        int[] dist = new int[weight.length];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        // Step 3: relax every edge, again and again,
        // until a whole pass changes nothing

        return dist;
    }

    // The adjacency matrix of an undirected graph, 0 where there's no edge.
    // Each edge is {a, b, weight}.
    static int[][] matrix(int n, int[][] edges) {
        int[][] weight = new int[n][n];
        for (int[] e : edges) {
            weight[e[0]][e[1]] = e[2];
            weight[e[1]][e[0]] = e[2];
        }
        return weight;
    }

    public static void main(String[] args) {
        int[][] weight = example;
        int[] from = new int[5];
        int[] dist = relaxUntilStable(weight, 0, from);
        for (int v = 0; v < 5; v++) {
            System.out.println(v + ":  " + dist[v] + "  " + pathTo(from, v));
        }
    }
}
```

```solution
import java.util.*;

public class Main {

    static int[][] example = matrix(5, new int[][]{
        {0, 1, 4}, {0, 2, 1}, {0, 3, 4}, {1, 2, 2},
        {2, 3, 6}, {2, 4, 1}, {3, 4, 1},
    });

    static double[][] pos = {{0, 0.5}, {1.4, 0}, {1.4, 1}, {0, 1.5}, {1.4, 2}};

    static boolean relax(int[] dist, int[] from, int v, int w, int x) {
        if (dist[v] + x < dist[w]) {
            dist[w] = dist[v] + x;
            from[w] = v;
            return true;
        }
        return false;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    static int[] relaxUntilStable(int[][] weight, int start, int[] from) {
        int[] dist = new int[weight.length];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        int pass = 0;
        boolean changed = true;
        while (changed) {
            changed = false;
            pass++;
            for (int v = 0; v < weight.length; v++) {
                for (int w = 0; w < weight.length; w++) {
                    if (weight[v][w] > 0
                            && relax(dist, from, v, w, weight[v][w])) {
                        changed = true;
                    }
                }
            }
            Viz.draw("after pass " + pass);
        }
        return dist;
    }

    // The adjacency matrix of an undirected graph, 0 where there's no edge.
    // Each edge is {a, b, weight}.
    static int[][] matrix(int n, int[][] edges) {
        int[][] weight = new int[n][n];
        for (int[] e : edges) {
            weight[e[0]][e[1]] = e[2];
            weight[e[1]][e[0]] = e[2];
        }
        return weight;
    }

    public static void main(String[] args) {
        int[][] weight = example;
        int[] from = new int[5];
        int[] dist = relaxUntilStable(weight, 0, from);
        for (int v = 0; v < 5; v++) {
            System.out.println(v + ":  " + dist[v] + "  " + pathTo(from, v));
        }
    }
}
```

## Quiz: Shortest paths
id: c15-quiz-paths

### Question
In the last chapter's network, the edge B–D weighs 8, but the path from B to D in the minimum spanning tree weighs 22. What does that show?
- [ ] The minimum spanning tree was built wrong
- [x] A minimum spanning tree keeps the total weight low, but the path it gives between two vertices can be far from the shortest
- [ ] Shortest paths can only use tree edges
- [ ] The graph has a negative edge
> The MST minimizes the sum of all its edges, not the distance between any particular pair. Shortest paths need their own algorithm.

### Question
`dist[v]` is 12, an edge of weight 6 goes from v to w, and `dist[w]` is 20. What does relaxing that edge do?
- [ ] Nothing: 20 is already known
- [x] Sets `dist[w]` to 18 and `from[w]` to v
- [ ] Sets `dist[w]` to 6
- [ ] Sets `dist[v]` to 14
> 12 + 6 = 18 beats 20, so the route through v is better.

### Question
Why does every distance except the start's begin at ∞?
- [x] No route is known yet, and any real route will beat ∞
- [ ] Because the graph might be infinite
- [ ] So that they're sorted last
- [ ] It's a placeholder for an error
> The first real route found to a vertex always replaces ∞.

### Question
The shortest path from A to D is A → C → E → D. What do you know about A → C → E?
- [x] It's a shortest path from A to E
- [ ] Nothing
- [ ] It might be longer than another path from A to E
- [ ] It's the shortest path from C to E
> Every part of a shortest path is itself a shortest path. If there were a cheaper way to E, it would also give a cheaper way to D.

### Question
`relaxUntilStable` stops when a whole pass changes nothing. Why are the distances correct then?
- [ ] Because it has looked at every vertex once
- [x] No edge can improve any distance: for every edge v → w of weight x, `dist[v] + x` is at least `dist[w]`
- [ ] Because the last pass found the shortest edge
- [ ] They're only approximately correct
> If some distance were still too high, the edge leading into it along a real shortest path could still be relaxed.

# Lesson: Dijkstra's algorithm

The closest unknown vertex is never wrong.

## Exercise: Dijkstra's algorithm
id: c15-dijkstra
viz: graph

`relaxUntilStable` relaxes every edge in every pass, and most of that work changes nothing. **Edsger Dijkstra's** algorithm (1959) relaxes each edge only once from each end, by visiting the vertices in a clever order: always the **unknown** vertex with the smallest distance so far.

Why can't that choice be wrong? Say v is the unknown vertex with the smallest distance. Any other route to v would have to pass through some other unknown vertex first, and that one is already at least as far away as v. With no negative weights, the rest of that route can only add to it. So `dist[v]` is final: mark v **known**, and relax its edges. Like Kruskal's and Prim's, it's a **greedy** algorithm, and here too the greedy choice is always safe.

```pseudo
dist is 999 for every vertex,
    but 0 for the start
no vertex is known
loop:
    v ← the unknown vertex with the
        smallest dist (stop if none)
    mark v known
    for each edge from v to w:
        relax it
```

The graph is the last chapter's network, and you start at B. The given `relax` also counts how many times it's called, in `relaxCalls`.

### Step 1
Complete `closest(dist, known)`: the vertex that isn't known and has the smallest distance. If two tie, return the first one. If every unknown vertex has the distance 999 (or there are none), return -1: none of them can be reached.

```hint
Keep `best`, which starts at -1. Skip `v` if `known[v] || dist[v] == 999`. Otherwise, if `best == -1 || dist[v] < dist[best]`, set `best = v`.
```


```test
given("int[] d = {1, 0, 9, 8, 8, 999};", "`d` = {1, 0, 9, 8, 8, 999}");
check("closest(d, new boolean[]{false, true, false, false, false, false})", 0);
check("closest(d, new boolean[]{true, true, false, false, false, false})", 3, "With `d` = {1, 0, 9, 8, 8, 999}, vertices 3 and 4 tie at 8: return the first one, 3.");
check("closest(d, new boolean[]{true, true, true, true, true, false})", -1, "Only vertex 5 is unknown, and its distance is 999: it can't be reached, so return -1.");
check("closest(new int[]{0}, new boolean[]{true})", -1);
```

### Step 2
Complete `dijkstra(weight, start, from)`, returning `dist` and filling `from`. Use `closest` to pick each vertex, and `relax` for its edges. Call `Viz.draw("visit " + names[v])` after relaxing all of `v`'s edges, so each picture shows the distances after a visit.

```hint
`int v = closest(dist, known);`, then `while (v != -1)`: `known[v] = true;`, relax every edge with `weight[v][w] > 0`, draw, and `v = closest(dist, known);`.
```


```test
expect(uses("closest", "dijkstra") && uses("relax", "dijkstra"), "Use `closest` and `relax` in `dijkstra`.");
given("int[] from = new int[8]; relaxCalls = 0; int[] dist = dijkstra(matrix(8, network), B, from);", "running `dijkstra` on the network from B");
check("dist", [1, 0, 9, 8, 8, 11, 13, 14]);
check("from", [1, -1, 1, 1, 0, 2, 4, 6]);
const calls = call("relaxCalls");
expect(calls <= 24, `Each vertex should be visited once, so each edge is relaxed at most once from each end: 24 times for the network. Your \`dijkstra\` called \`relax\` ${calls} times. Is every visited vertex marked \`known\`?`);
check("dijkstra(new int[][]{{0, 2, 0}, {0, 0, 0}, {1, 0, 0}}, 0, new int[3])", [0, 2, 999], "In the graph 0 → 1, 2 → 0, vertex 2 can't be reached from 0, so the loop should stop with 2 still at 999.");
```

### Step 3
Complete `shortestPath(weight, a, b)`: run `dijkstra` from `a`, and return the path to `b`, using the given `pathTo`. If `b` can't be reached, return an empty list.

The shortest path from B to D is the direct edge, weighing 8: much less than the 22 of the path inside the minimum spanning tree.

```hint
`int[] from = new int[weight.length]; int[] dist = dijkstra(weight, a, from);`. `if (dist[b] == 999) { return new ArrayList<>(); }`, otherwise `return pathTo(from, b);`.
```


```test
given("int[][] m = matrix(8, network);", "making the network's matrix `m`");
check("shortestPath(m, B, D)", [1, 3]);
check("shortestPath(m, B, H)", [1, 0, 4, 6, 7]);
check("shortestPath(m, H, B)", [7, 6, 4, 0, 1]);
check("shortestPath(new int[2][2], 0, 1)", [], "If there's no way from `a` to `b`, return an empty list.");
```

The chart counts calls to `relax` on random graphs with about 3 edges per vertex:

```chart
(() => { const x = range(1, 11).map((i) => 10 * i);
const net = (n) => { const m = range(n).map(() => Array(n).fill(0)), put = (a, b, w) => { if (a !== b) { m[a][b] = w; m[b][a] = w; } }, o = shuffled(n); o.forEach((v, i) => { if (i) put(o[i - 1], v, 1 + (v * 37 + i * 11) % 20); }); for (let k = 0; k < 2; k++) shuffled(n).forEach((v, i) => put(i, v, 1 + (v * 53 + i * 7 + k) % 20)); return m; };
const nets = x.map(net), cost = (m, g) => { given(`int[][] m = {${g.map((r) => `{${r.join(", ")}}`).join(", ")}}; relaxCalls = 0; ${m}(m, 0, new int[m.length]);`); return call("relaxCalls"); };
return {title: "Edges relaxed to find every distance", xlabel: "vertices", ylabel: "calls to relax", x,
 series: [{name: "relaxUntilStable", y: nets.map((g) => cost("relaxUntilStable", g))},
          {name: "dijkstra", y: when(2, () => nets.map((g) => cost("dijkstra", g)))}],
 note: "Dijkstra's algorithm relaxes each edge once from each end. relaxUntilStable needs several full passes, and how many depends on the order of the edges."}; })()
```

```starter
import java.util.*;

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static int[][] network = {
        {A, B, 1}, {G, H, 1}, {C, F, 2}, {F, G, 3}, {C, D, 4}, {F, H, 4},
        {E, G, 5}, {C, E, 6}, {D, F, 6}, {A, E, 7}, {B, D, 8}, {B, C, 9},
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static int relaxCalls = 0;

    static boolean relax(int[] dist, int[] from, int v, int w, int x) {
        relaxCalls++;
        if (dist[v] + x < dist[w]) {
            dist[w] = dist[v] + x;
            from[w] = v;
            return true;
        }
        return false;
    }

    static int closest(int[] dist, boolean[] known) {
        // Step 1
        return -1;
    }

    static int[] dijkstra(int[][] weight, int start, int[] from) {
        int n = weight.length;
        int[] dist = new int[n];
        boolean[] known = new boolean[n];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        // Step 2

        return dist;
    }

    static ArrayList<Integer> shortestPath(int[][] weight, int a, int b) {
        // Step 3
        return new ArrayList<>();
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    static int[] relaxUntilStable(int[][] weight, int start, int[] from) {
        int[] dist = new int[weight.length];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int v = 0; v < weight.length; v++) {
                for (int w = 0; w < weight.length; w++) {
                    if (weight[v][w] > 0
                            && relax(dist, from, v, w, weight[v][w])) {
                        changed = true;
                    }
                }
            }
        }
        return dist;
    }

    // The adjacency matrix of an undirected graph, 0 where there's no edge.
    // Each edge is {a, b, weight}.
    static int[][] matrix(int n, int[][] edges) {
        int[][] weight = new int[n][n];
        for (int[] e : edges) {
            weight[e[0]][e[1]] = e[2];
            weight[e[1]][e[0]] = e[2];
        }
        return weight;
    }

    // The names of the vertices on a path
    static String spell(ArrayList<Integer> path) {
        String s = "";
        for (int v : path) {
            s += names[v] + " ";
        }
        return s;
    }

    public static void main(String[] args) {
        int[][] weight = matrix(8, network);
        int[] from = new int[8];
        int[] dist = dijkstra(weight, B, from);
        for (int v = 0; v < 8; v++) {
            System.out.println(names[v] + ": " + dist[v] + "  "
                    + spell(pathTo(from, v)));
        }
    }
}
```

```solution
import java.util.*;

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static int[][] network = {
        {A, B, 1}, {G, H, 1}, {C, F, 2}, {F, G, 3}, {C, D, 4}, {F, H, 4},
        {E, G, 5}, {C, E, 6}, {D, F, 6}, {A, E, 7}, {B, D, 8}, {B, C, 9},
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static int relaxCalls = 0;

    static boolean relax(int[] dist, int[] from, int v, int w, int x) {
        relaxCalls++;
        if (dist[v] + x < dist[w]) {
            dist[w] = dist[v] + x;
            from[w] = v;
            return true;
        }
        return false;
    }

    static int closest(int[] dist, boolean[] known) {
        int best = -1;
        for (int v = 0; v < dist.length; v++) {
            if (known[v] || dist[v] == 999) {
                continue;
            }
            if (best == -1 || dist[v] < dist[best]) {
                best = v;
            }
        }
        return best;
    }

    static int[] dijkstra(int[][] weight, int start, int[] from) {
        int n = weight.length;
        int[] dist = new int[n];
        boolean[] known = new boolean[n];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        int v = closest(dist, known);
        while (v != -1) {
            known[v] = true;
            for (int w = 0; w < n; w++) {
                if (weight[v][w] > 0) {
                    relax(dist, from, v, w, weight[v][w]);
                }
            }
            Viz.draw("visit " + v);
            v = closest(dist, known);
        }
        return dist;
    }

    static ArrayList<Integer> shortestPath(int[][] weight, int a, int b) {
        int[] from = new int[weight.length];
        int[] dist = dijkstra(weight, a, from);
        if (dist[b] == 999) {
            return new ArrayList<>();
        }
        return pathTo(from, b);
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    static int[] relaxUntilStable(int[][] weight, int start, int[] from) {
        int[] dist = new int[weight.length];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int v = 0; v < weight.length; v++) {
                for (int w = 0; w < weight.length; w++) {
                    if (weight[v][w] > 0
                            && relax(dist, from, v, w, weight[v][w])) {
                        changed = true;
                    }
                }
            }
        }
        return dist;
    }

    // The adjacency matrix of an undirected graph, 0 where there's no edge.
    // Each edge is {a, b, weight}.
    static int[][] matrix(int n, int[][] edges) {
        int[][] weight = new int[n][n];
        for (int[] e : edges) {
            weight[e[0]][e[1]] = e[2];
            weight[e[1]][e[0]] = e[2];
        }
        return weight;
    }

    // The names of the vertices on a path
    static String spell(ArrayList<Integer> path) {
        String s = "";
        for (int v : path) {
            s += names[v] + " ";
        }
        return s;
    }

    public static void main(String[] args) {
        int[][] weight = matrix(8, network);
        int[] from = new int[8];
        int[] dist = dijkstra(weight, B, from);
        for (int v = 0; v < 8; v++) {
            System.out.println(names[v] + ": " + dist[v] + "  "
                    + spell(pathTo(from, v)));
        }
    }
}
```

## Exercise: Dijkstra with a heap
id: c15-dijkstra-heap
viz: graph

`closest` looks at every vertex each time, so `dijkstra` takes O(V²) steps. That's fine for 8 vertices, but a road map has millions. The fix is the same as for Prim's algorithm: store the graph as adjacency lists, and keep a **min-heap** of entries, each with a vertex and its distance. `heap.poll()` returns the closest.

When you find a better `dist[w]`, add a new `Entry(dist[w], w)`. The heap may still hold an older entry for w, with a larger distance. Leave it there: when it comes out later, w is already known, so just skip it.

```pseudo
add the entry (0, start) to the heap
while the heap isn't empty:
    v ← the vertex of the least entry
    if v is known: skip it
    mark v known
    for each edge from v to w:
        if relaxing it helps:
            add (dist[w], w) to the heap
```

Each edge adds at most one entry from each end, and each `add` or `poll` takes O(log V), so the whole algorithm is O(E log V).

### Step 1
Complete `dijkstra(next, start)`, returning `dist`. `next.get(v)` is the list of all edges from `v`. This time, relax the edges right in the loop. Call `Viz.draw("visit " + v)` after relaxing all of `v`'s edges.

```hint
`int v = heap.poll().vertex;`, `if (known[v]) { continue; }`, `known[v] = true;`. Then for each `Edge e : next.get(v)`: `if (dist[v] + e.weight < dist[e.to]) { dist[e.to] = dist[v] + e.weight; heap.add(new Entry(dist[e.to], e.to)); }`.
```


```test
expect(uses(".poll", "dijkstra") || uses(".remove", "dijkstra"), "Take the closest entry from the heap with `heap.poll()`.");
check("dijkstra(lists(8, network), B)", [1, 0, 9, 8, 8, 11, 13, 14]);
for (let k = 0; k < 3; k++) {
  const n = 60, o = shuffled(n), es = [];
  o.forEach((v, i) => { if (i) es.push([o[i - 1], v, 1 + (v * 37 + i * 11) % 20]); });
  for (let j = 0; j < 2; j++) shuffled(n).forEach((v, i) => { if (v !== i) es.push([i, v, 1 + (v * 53 + i * 7 + j) % 20]); });
  const want = Array(n).fill(999); want[0] = 0;
  for (let ch = true; ch;) { ch = false; for (const [a, b, w] of es) for (const [p, q] of [[a, b], [b, a]]) if (want[p] + w < want[q]) { want[q] = want[p] + w; ch = true; } }
  given(`int[][] e = {${es.map((r) => `{${r.join(", ")}}`).join(", ")}};`, "making a random graph with 60 vertices");
  const got = call("dijkstra(lists(60, e), 0)"), bad = want.findIndex((x, i) => x !== got[i]);
  expect(bad < 0, `On a random graph with 60 vertices, \`dijkstra\` found a wrong distance: vertex ${bad} should be at ${want[bad]}, but you have ${got[bad]}.`);
}
check("dijkstra(lists(2, new int[][]{}), 0)", [0, 999]);
```

### Step 2
To go from one place to one other, you don't need every distance: as soon as the goal becomes **known**, its distance is final. Complete `distanceTo(next, start, goal)`: like `dijkstra`, but stop as soon as `goal` is marked known. Return an array with two numbers: the distance, and how many vertices became known, the goal included. If the goal is never reached, the distance is 999.

```hint
Copy your loop. Right after `known[v] = true;`, count it: `count++;`, and `if (v == goal) { return new int[]{dist[v], count}; }`. After the loop, `return new int[]{999, count};`.
```


```test
given("ArrayList<ArrayList<Edge>> next = lists(8, network);", "making the network's lists `next`");
check("distanceTo(next, B, D)", [8, 3], "`distanceTo(next, B, D)` should be {8, 3}: from B, the vertices become known in the order B, A, D. Stop when D is marked known, the 3rd vertex.");
check("distanceTo(next, B, H)", [14, 8]);
check("distanceTo(next, B, B)", [0, 1]);
given(`int[][] e = {{0, 1, 1}, ${range(2, 102).map((v) => `{0, ${v}, 5}`).join(", ")}}; ArrayList<ArrayList<Edge>> star = lists(102, e);`, "making a star with 102 vertices");
check("distanceTo(star, 0, 1)", [1, 2], "In a star where vertex 1 is the closest to 0, it's known right after 0. Stop there, after 2 vertices, instead of visiting all 102.");
check("distanceTo(lists(2, new int[][]{}), 0, 1)", [999, 1]);
```

### Step 3
Dijkstra's algorithm makes vertices known in order of distance: closest first. So the first k vertices it visits after the start are the k nearest ones: the 3 nearest gas stations, say. Complete `nearest(next, start, k)`: a list of the `k` nearest vertices, closest first, not counting the start. If there are fewer than `k`, return all of them.

```hint
The same loop again: after marking `v` known, `if (v != start) { near.add(v); }`. Let the loop run `while (!heap.isEmpty() && near.size() < k)`.
```


```test
given("ArrayList<ArrayList<Edge>> next = lists(8, network);", "making the network's lists `next`");
check("nearest(next, B, 3)", [0, 3, 4]);
check("nearest(next, H, 2)", [6, 5]);
check("nearest(next, B, 20)", [0, 3, 4, 2, 5, 6, 7], "Only 7 other vertices exist: return all of them.");
check("nearest(next, B, 0)", []);
check("nearest(lists(1, new int[][]{}), 0, 2)", []);
```

How much does stopping early save? The chart runs `distanceTo` on a 31 × 31 grid of streets, from the middle to goals farther and farther away. Dijkstra's algorithm spreads out evenly from the start, so the vertices it visits fill a growing diamond around it:

```chart
(() => { const x = range(1, 16); given("ArrayList<ArrayList<Edge>> next = city(31);");
return {title: "Vertices visited to reach the goal", xlabel: "streets from the start to the goal", ylabel: "vertices visited", x,
 series: [{name: "distanceTo (stops at the goal)", y: when(2, () => x.map((k) => call(`distanceTo(next, 15 * 31 + 15, 15 * 31 + 15 + ${k})`)[1]))},
          {name: "every vertex", y: x.map(() => 961), dashed: true}],
 note: "The visited area grows with the square of the distance. The A* algorithm also estimates the way that's left, so it visits even less."}; })()
```

```starter
import java.util.*;

class Edge {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    public String toString() {
        return from + "-" + to + " " + weight;
    }
}

// What the heap holds: a vertex, and its distance when it was added
class Entry implements Comparable<Entry> {
    int dist;
    int vertex;

    Entry(int dist, int vertex) {
        this.dist = dist;
        this.vertex = vertex;
    }

    // Closest first. If two are equally far, the lower number first.
    public int compareTo(Entry other) {
        if (dist != other.dist) {
            return dist - other.dist;
        }
        return vertex - other.vertex;
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static int[][] network = {
        {A, B, 1}, {G, H, 1}, {C, F, 2}, {F, G, 3}, {C, D, 4}, {F, H, 4},
        {E, G, 5}, {C, E, 6}, {D, F, 6}, {A, E, 7}, {B, D, 8}, {B, C, 9},
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static int[] dijkstra(ArrayList<ArrayList<Edge>> next, int start) {
        int[] dist = new int[next.size()];
        boolean[] known = new boolean[next.size()];
        Arrays.fill(dist, 999);
        dist[start] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>();
        heap.add(new Entry(0, start));
        // Step 1

        return dist;
    }

    static int[] distanceTo(ArrayList<ArrayList<Edge>> next, int start, int goal) {
        // Step 2
        return new int[]{999, 0};
    }

    static ArrayList<Integer> nearest(ArrayList<ArrayList<Edge>> next,
                                      int start, int k) {
        ArrayList<Integer> near = new ArrayList<>();
        // Step 3

        return near;
    }

    // The adjacency lists of an undirected graph. Each edge is {a, b, weight}.
    static ArrayList<ArrayList<Edge>> lists(int n, int[][] edges) {
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int v = 0; v < n; v++) {
            next.add(new ArrayList<>());
        }
        for (int[] e : edges) {
            next.get(e[0]).add(new Edge(e[0], e[1], e[2]));
            next.get(e[1]).add(new Edge(e[1], e[0], e[2]));
        }
        return next;
    }

    // An n-by-n grid of street corners; each block has length 1
    static ArrayList<ArrayList<Edge>> city(int n) {
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int v = 0; v < n * n; v++) {
            ArrayList<Edge> out = new ArrayList<>();
            if (v >= n) out.add(new Edge(v, v - n, 1));
            if (v + n < n * n) out.add(new Edge(v, v + n, 1));
            if (v % n > 0) out.add(new Edge(v, v - 1, 1));
            if (v % n < n - 1) out.add(new Edge(v, v + 1, 1));
            next.add(out);
        }
        return next;
    }

    public static void main(String[] args) {
        ArrayList<ArrayList<Edge>> next = lists(8, network);
        System.out.println("distances from B: "
                + Arrays.toString(dijkstra(next, B)));
        System.out.println("B to D: " + Arrays.toString(distanceTo(next, B, D)));
        System.out.println("3 nearest to B: " + nearest(next, B, 3));
    }
}
```

```solution
import java.util.*;

class Edge {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    public String toString() {
        return from + "-" + to + " " + weight;
    }
}

// What the heap holds: a vertex, and its distance when it was added
class Entry implements Comparable<Entry> {
    int dist;
    int vertex;

    Entry(int dist, int vertex) {
        this.dist = dist;
        this.vertex = vertex;
    }

    // Closest first. If two are equally far, the lower number first.
    public int compareTo(Entry other) {
        if (dist != other.dist) {
            return dist - other.dist;
        }
        return vertex - other.vertex;
    }
}

public class Main {

    static final int A = 0, B = 1, C = 2, D = 3, E = 4, F = 5, G = 6, H = 7;

    static String[] names = {"A", "B", "C", "D", "E", "F", "G", "H"};

    static int[][] network = {
        {A, B, 1}, {G, H, 1}, {C, F, 2}, {F, G, 3}, {C, D, 4}, {F, H, 4},
        {E, G, 5}, {C, E, 6}, {D, F, 6}, {A, E, 7}, {B, D, 8}, {B, C, 9},
    };

    // Where to draw each vertex (column, row)
    static int[][] pos = {{0, 0}, {1, 0}, {1, 1}, {2, 1},
                          {0, 2}, {2, 2}, {1, 3}, {2, 3}};

    static int[] dijkstra(ArrayList<ArrayList<Edge>> next, int start) {
        int[] dist = new int[next.size()];
        boolean[] known = new boolean[next.size()];
        Arrays.fill(dist, 999);
        dist[start] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>();
        heap.add(new Entry(0, start));
        while (!heap.isEmpty()) {
            int v = heap.poll().vertex;
            if (known[v]) {
                continue;
            }
            known[v] = true;
            for (Edge e : next.get(v)) {
                if (dist[v] + e.weight < dist[e.to]) {
                    dist[e.to] = dist[v] + e.weight;
                    heap.add(new Entry(dist[e.to], e.to));
                }
            }
            Viz.draw("visit " + v);
        }
        return dist;
    }

    static int[] distanceTo(ArrayList<ArrayList<Edge>> next, int start, int goal) {
        int[] dist = new int[next.size()];
        boolean[] known = new boolean[next.size()];
        Arrays.fill(dist, 999);
        dist[start] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>();
        heap.add(new Entry(0, start));
        int count = 0;
        while (!heap.isEmpty()) {
            int v = heap.poll().vertex;
            if (known[v]) {
                continue;
            }
            known[v] = true;
            count++;
            if (v == goal) {
                return new int[]{dist[v], count};
            }
            for (Edge e : next.get(v)) {
                if (dist[v] + e.weight < dist[e.to]) {
                    dist[e.to] = dist[v] + e.weight;
                    heap.add(new Entry(dist[e.to], e.to));
                }
            }
        }
        return new int[]{999, count};
    }

    static ArrayList<Integer> nearest(ArrayList<ArrayList<Edge>> next,
                                      int start, int k) {
        ArrayList<Integer> near = new ArrayList<>();
        int[] dist = new int[next.size()];
        boolean[] known = new boolean[next.size()];
        Arrays.fill(dist, 999);
        dist[start] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>();
        heap.add(new Entry(0, start));
        while (!heap.isEmpty() && near.size() < k) {
            int v = heap.poll().vertex;
            if (known[v]) {
                continue;
            }
            known[v] = true;
            if (v != start) {
                near.add(v);
            }
            for (Edge e : next.get(v)) {
                if (dist[v] + e.weight < dist[e.to]) {
                    dist[e.to] = dist[v] + e.weight;
                    heap.add(new Entry(dist[e.to], e.to));
                }
            }
        }
        return near;
    }

    // The adjacency lists of an undirected graph. Each edge is {a, b, weight}.
    static ArrayList<ArrayList<Edge>> lists(int n, int[][] edges) {
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int v = 0; v < n; v++) {
            next.add(new ArrayList<>());
        }
        for (int[] e : edges) {
            next.get(e[0]).add(new Edge(e[0], e[1], e[2]));
            next.get(e[1]).add(new Edge(e[1], e[0], e[2]));
        }
        return next;
    }

    // An n-by-n grid of street corners; each block has length 1
    static ArrayList<ArrayList<Edge>> city(int n) {
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int v = 0; v < n * n; v++) {
            ArrayList<Edge> out = new ArrayList<>();
            if (v >= n) out.add(new Edge(v, v - n, 1));
            if (v + n < n * n) out.add(new Edge(v, v + n, 1));
            if (v % n > 0) out.add(new Edge(v, v - 1, 1));
            if (v % n < n - 1) out.add(new Edge(v, v + 1, 1));
            next.add(out);
        }
        return next;
    }

    public static void main(String[] args) {
        ArrayList<ArrayList<Edge>> next = lists(8, network);
        System.out.println("distances from B: "
                + Arrays.toString(dijkstra(next, B)));
        System.out.println("B to D: " + Arrays.toString(distanceTo(next, B, D)));
        System.out.println("3 nearest to B: " + nearest(next, B, 3));
    }
}
```

## Quiz: Dijkstra's algorithm
id: c15-quiz-dijkstra

### Question
Which vertex does Dijkstra's algorithm visit next?
- [ ] The one with the most edges
- [x] The unknown vertex with the smallest distance so far
- [ ] The neighbor of the last vertex visited
- [ ] The vertex added to the graph first
> Its distance can't improve any more, so it's safe to make it known.

### Question
In the last chapter's network, starting from B: B is known, then A (distance 1). Which vertex is visited next?
- [ ] C (9)
- [x] D (8)
- [ ] E (8)
- [ ] H (14)
> D and E tie at 8. Our code takes D first; with a tie, either order gives the same distances.

### Question
After C is visited at distance 9, F's distance drops from 14 (through D) to 11 (through C). What do the arrays record?
- [x] `dist[F]` = 11 and `from[F]` = C
- [ ] Both routes to F
- [ ] `dist[F]` = 14, because F was seen first through D
- [ ] Nothing, because D is already known
> Relaxing C→F (9 + 2 = 11) beats 14, so the best path to F becomes B C F.

### Question
What does the heap improve?
- [ ] The distances it finds
- [x] Finding the closest unknown vertex: O(log V) instead of scanning every vertex, for O(E log V) in all instead of O(V²)
- [ ] It lets Dijkstra's algorithm handle negative weights
- [ ] Nothing for large graphs
> For a sparse graph like a road map, E is a small multiple of V, so this is a huge saving.

### Question
In the heap version, why can an entry that comes out be skipped?
- [ ] Its distance is ∞
- [x] Its vertex was already made known through an entry with a smaller distance, added later
- [ ] The heap is out of order
- [ ] It belongs to the start vertex
> Instead of finding and updating an old entry inside the heap, the algorithm adds a new one and ignores the old one when it comes out.

### Question
You only need the distance from your home to one store. When can Dijkstra's algorithm stop?
- [ ] After relaxing the store's edges
- [ ] As soon as the store gets any finite distance
- [x] As soon as the store becomes known
- [ ] Only after every vertex is known
> A distance can still drop after it's first found. Once the store is the closest unknown vertex, its distance is final.

# Lesson: Using shortest paths

Directed fares, meeting points and game maps.

## Exercise: Cheap flights
id: c15-routes
viz: graph

Here are Chapter 13's flights again, now with fares. Fares depend on the direction (SMF → SFO costs $79, but SFO → SMF costs $69), so this is a **directed** graph, and there's one flight with no return: SMF → PHX. In the matrix, `fare[a][b]` is the fare from a to b, or 0 if there's no flight. The given `dijkstra` and `pathTo` are the same as before.

The picture shows the cheapest fares from SMF, with the cheapest routes highlighted. The cheapest way to ORD is $347, with 3 flights: SMF → SFO → DEN → ORD. The 2-flight route through PHX costs $378, so fewest flights isn't always cheapest.

### Step 1
Everyone is flying to ORD for a conference. What's the cheapest fare from **each** city to ORD? You could run Dijkstra's algorithm from each city, but there's a trick: turn every flight around, and run it once **from** ORD. A cheapest route from x to ORD, turned around, is a cheapest route from ORD to x.

Complete `reverse(weight)`: a new matrix with every edge from v to w turned into one from w to v, with the same weight. Don't change `weight`.

```hint
Two nested loops: `turned[w][v] = weight[v][w];`.
```


```test
given("int[][] g = {{0, 3}, {0, 0}}; int[][] r = reverse(g);", "reversing the graph with the one edge 0 → 1 (weight 3)");
check("r", [[0, 0], [3, 0]]);
check("g", [[0, 3], [0, 0]], "`reverse` must make a new matrix, not change the one it's given.");
given("int[][] r = reverse(fare);", "reversing the flights");
check("r[ORD]", [119, 0, 0, 0, 229, 0, 0, 0], "In the reversed graph, the edges from ORD should go to DEN (119) and PHX (229), the two cities with flights **to** ORD.");
check("r[PHX]", [0, 69, 179, 0, 0, 0, 0, 149]);
```

### Step 2
Complete `costTo(weight, goal)`: the cheapest cost from every vertex **to** `goal`, from one run of `dijkstra` on the reversed graph.

```hint
`return dijkstra(reverse(weight), goal, new int[weight.length]);`
```


```test
expect(uses("reverse", "costTo"), "Use `reverse` in `costTo`: one run of Dijkstra's algorithm on the reversed graph.");
check("costTo(fare, ORD)", [119, 298, 0, 327, 229, 278, 268, 347]);
check("costTo(fare, SMF)[ORD]", 337, "This is the fare from ORD to SMF ($337: ORD → DEN → SFO → SMF), which isn't the same as SMF to ORD ($347).");
check("costTo(fare, SMF)[PHX]", 212, "From PHX, there's no flight to SMF: the cheapest way is PHX → LAX → SFO → SMF, for $212.");
```

### Step 3
Friends living in different cities want to meet. Complete `meetingCity(weight, homes)`: the city where the total of everyone's cheapest fares **to** it is smallest. Someone who already lives there pays 0. If two cities tie, return the one with the lower number.

```hint
For each `city`: `int[] cost = costTo(weight, city);`, and add up `cost[home]` for every `home` in `homes`. Keep the city with the smallest total.
```


```test
check("meetingCity(fare, new int[]{SMF, PDX, ORD})", 5, "SMF, PDX and ORD should meet in SEA (5), for $476 in all.");
check("meetingCity(fare, new int[]{SEA, LAX})", 7, "SEA and LAX should meet in SMF (7): SEA → SMF is $119, and LAX → SFO → SMF is $133.");
check("meetingCity(fare, new int[]{DEN})", 0);
check("meetingCity(new int[][]{{0, 5}, {5, 0}}, new int[]{0, 1})", 0, "0 and 1 tie at 5: return the first.");
```

```starter
import java.util.*;

public class Main {

    static final int DEN = 0, LAX = 1, ORD = 2, PDX = 3,
                     PHX = 4, SEA = 5, SFO = 6, SMF = 7;

    static String[] names = {"DEN", "LAX", "ORD", "PDX", "PHX", "SEA", "SFO", "SMF"};

    static int[][] fare = {
        //to DEN LAX  ORD PDX  PHX  SEA  SFO  SMF
        {0, 0, 119, 0, 0, 169, 139, 0},         // from DEN
        {0, 0, 0, 0, 69, 0, 64, 0},             // from LAX
        {129, 0, 0, 0, 179, 0, 0, 0},           // from ORD
        {0, 0, 0, 0, 0, 49, 0, 0},              // from PDX
        {0, 79, 229, 0, 0, 0, 0, 0},            // from PHX
        {159, 0, 0, 49, 0, 0, 0, 119},          // from SEA
        {149, 59, 0, 0, 0, 0, 0, 69},           // from SFO
        {0, 0, 0, 0, 149, 129, 79, 0},          // from SMF
    };

    // Where to draw each airport (column, row), roughly like a map
    static double[][] pos = {{2.6, 1.9}, {0.6, 3.4}, {3.8, 1.3}, {0.2, 0.8},
                             {1.9, 3.7}, {0.5, 0}, {0, 2.2}, {0.9, 1.6}};

    static int[][] reverse(int[][] weight) {
        int n = weight.length;
        int[][] turned = new int[n][n];
        // Step 1

        return turned;
    }

    static int[] costTo(int[][] weight, int goal) {
        // Step 2
        return new int[weight.length];
    }

    static int meetingCity(int[][] weight, int[] homes) {
        // Step 3
        return -1;
    }

    static int[] dijkstra(int[][] weight, int start, int[] from) {
        int n = weight.length;
        int[] dist = new int[n];
        boolean[] known = new boolean[n];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        int v = closest(dist, known);
        while (v != -1) {
            known[v] = true;
            for (int w = 0; w < n; w++) {
                int x = weight[v][w];
                if (x != 0 && dist[v] + x < dist[w]) {
                    dist[w] = dist[v] + x;
                    from[w] = v;
                }
            }
            v = closest(dist, known);
        }
        return dist;
    }

    static int closest(int[] dist, boolean[] known) {
        int best = -1;
        for (int v = 0; v < dist.length; v++) {
            if (!known[v] && dist[v] < 999
                    && (best == -1 || dist[v] < dist[best])) {
                best = v;
            }
        }
        return best;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    // The names of the vertices on a path
    static String spell(ArrayList<Integer> path) {
        String s = "";
        for (int v : path) {
            s += names[v] + " ";
        }
        return s;
    }

    public static void main(String[] args) {
        int[][] weight = fare;
        int[] from = new int[8];
        int[] dist = dijkstra(weight, SMF, from);
        System.out.println("SMF to ORD: $" + dist[ORD] + ", "
                + spell(pathTo(from, ORD)));
        System.out.println("cheapest to ORD: "
                + Arrays.toString(costTo(weight, ORD)));
        int city = meetingCity(weight, new int[]{SMF, PDX, ORD});
        System.out.println("meet in " + (city == -1 ? "?" : names[city]));
    }
}
```

```solution
import java.util.*;

public class Main {

    static final int DEN = 0, LAX = 1, ORD = 2, PDX = 3,
                     PHX = 4, SEA = 5, SFO = 6, SMF = 7;

    static String[] names = {"DEN", "LAX", "ORD", "PDX", "PHX", "SEA", "SFO", "SMF"};

    static int[][] fare = {
        //to DEN LAX  ORD PDX  PHX  SEA  SFO  SMF
        {0, 0, 119, 0, 0, 169, 139, 0},         // from DEN
        {0, 0, 0, 0, 69, 0, 64, 0},             // from LAX
        {129, 0, 0, 0, 179, 0, 0, 0},           // from ORD
        {0, 0, 0, 0, 0, 49, 0, 0},              // from PDX
        {0, 79, 229, 0, 0, 0, 0, 0},            // from PHX
        {159, 0, 0, 49, 0, 0, 0, 119},          // from SEA
        {149, 59, 0, 0, 0, 0, 0, 69},           // from SFO
        {0, 0, 0, 0, 149, 129, 79, 0},          // from SMF
    };

    // Where to draw each airport (column, row), roughly like a map
    static double[][] pos = {{2.6, 1.9}, {0.6, 3.4}, {3.8, 1.3}, {0.2, 0.8},
                             {1.9, 3.7}, {0.5, 0}, {0, 2.2}, {0.9, 1.6}};

    static int[][] reverse(int[][] weight) {
        int n = weight.length;
        int[][] turned = new int[n][n];
        for (int v = 0; v < n; v++) {
            for (int w = 0; w < n; w++) {
                turned[w][v] = weight[v][w];
            }
        }
        return turned;
    }

    static int[] costTo(int[][] weight, int goal) {
        return dijkstra(reverse(weight), goal, new int[weight.length]);
    }

    static int meetingCity(int[][] weight, int[] homes) {
        int best = -1;
        int least = 0;
        for (int city = 0; city < weight.length; city++) {
            int[] cost = costTo(weight, city);
            int total = 0;
            for (int home : homes) {
                total += cost[home];
            }
            if (best == -1 || total < least) {
                best = city;
                least = total;
            }
        }
        return best;
    }

    static int[] dijkstra(int[][] weight, int start, int[] from) {
        int n = weight.length;
        int[] dist = new int[n];
        boolean[] known = new boolean[n];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        int v = closest(dist, known);
        while (v != -1) {
            known[v] = true;
            for (int w = 0; w < n; w++) {
                int x = weight[v][w];
                if (x != 0 && dist[v] + x < dist[w]) {
                    dist[w] = dist[v] + x;
                    from[w] = v;
                }
            }
            v = closest(dist, known);
        }
        return dist;
    }

    static int closest(int[] dist, boolean[] known) {
        int best = -1;
        for (int v = 0; v < dist.length; v++) {
            if (!known[v] && dist[v] < 999
                    && (best == -1 || dist[v] < dist[best])) {
                best = v;
            }
        }
        return best;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    // The names of the vertices on a path
    static String spell(ArrayList<Integer> path) {
        String s = "";
        for (int v : path) {
            s += names[v] + " ";
        }
        return s;
    }

    public static void main(String[] args) {
        int[][] weight = fare;
        int[] from = new int[8];
        int[] dist = dijkstra(weight, SMF, from);
        System.out.println("SMF to ORD: $" + dist[ORD] + ", "
                + spell(pathTo(from, ORD)));
        System.out.println("cheapest to ORD: "
                + Arrays.toString(costTo(weight, ORD)));
        int city = meetingCity(weight, new int[]{SMF, PDX, ORD});
        System.out.println("meet in " + (city == -1 ? "?" : names[city]));
    }
}
```

## Exercise: Paths on a game map
id: c15-terrain

Games find paths for their characters the same way. The map is a grid, and moving into a cell costs depending on the ground there: open ground `.` costs 1, swamp `~` costs 4, and mountains `^` cost 9. Walls `#` can't be entered. `S` and `G` (start and goal) are open ground.

Each cell is a vertex, numbered row by row like the maze's cells: the cell in row r and column c is number `r * cols + c`. It has an edge to each neighbor you can step into. Since an edge's weight is the cost of the cell you're **entering**, the graph is directed: stepping from `.` into `~` costs 4, but stepping back costs 1.

Here's the cheapest route from S to G. It crosses 4 swamp cells, because there's no way around:

```output
S*******~~~~~~~~~~~~
.######*~~~~~~~~~~~~
......#*~~~~^^^^~~~.
.####.#*~~~~^^^^~~~.
.#....#*~~~~~~~~~~~.
.#.####*~~~~~~~~~~~.
.#.....*****~~~~~~~.
.##########********G
```

### Step 1
Complete `gridGraph(map)`: the adjacency lists of the map. For each cell that isn't a wall, add an edge to each neighbor **up, down, left and right** (in that order) that's on the map and isn't a wall. Its weight is `cost(...)` of that neighbor's character. A wall's list stays empty.

```hint
For the four directions, use two small arrays: `int[] dr = {-1, 1, 0, 0};` and `int[] dc = {0, 0, -1, 1};`. The neighbor in direction `d` is at row `r + dr[d]`, column `c + dc[d]`. Check that it's on the map before you look at its character.
```


```test
given("String[] tiny = {\"S~\", \".#\"}; ArrayList<ArrayList<Edge>> g = gridGraph(tiny);", "`gridGraph` on the 2 × 2 map with the rows `S~` and `.#`");
check("g.get(0).toString()", "[0-2 1, 0-1 4]", "On the 2 × 2 map with the rows `S~` and `.#`, cell 0 has two edges: down to cell 2 (cost 1), then right into the swamp at cell 1 (cost 4). List them up, down, left, right.");
check("g.get(1).toString()", "[1-0 1]", "On the 2 × 2 map with the rows `S~` and `.#`, the only move from cell 1 is left into S (cost 1): below is a wall, and right is off the map.");
check("g.get(3).toString()", "[]", "Cell 3 is a wall: its list should stay empty.");
given("ArrayList<ArrayList<Edge>> g = gridGraph(map); int cells = 0; for (ArrayList<Edge> out : g) { if (!out.isEmpty()) { cells++; } }", "counting the cells of the big map that have edges");
check("g.size()", 160);
check("cells", 130, "The big map has 160 cells, 30 of them walls: 130 cells should have edges.");
check("g.get(4 * 20 + 2).size()", 2, "The cell in row 4, column 2 has walls above it and to its left, so it has 2 neighbors.");
```

### Step 2
Complete `cheapestPath(map, start, goal)`: the cells on the cheapest route, using `gridGraph`, the given `dijkstra` and `pathTo`. If the goal can't be reached, return an empty list.

```hint
`int[] from = new int[next.size()]; int[] dist = dijkstra(next, start, from);`. If `dist[goal] == 999`, return `new ArrayList<>()`. Otherwise `pathTo(from, goal)`.
```


```test
given("ArrayList<Integer> path = cheapestPath(map, 0, 159);", "`cheapestPath(map, 0, 159)`");
const path = call("path");
expect(path.length > 0 && path[0] === 0 && path[path.length - 1] === 159, `The path should start at cell 0 and end at cell 159. Yours is [${path.join(", ")}].`);
expect(path.every((v, i) => { if (!i) return true; const u = path[i - 1]; return Math.abs((u / 20 | 0) - (v / 20 | 0)) + Math.abs(u % 20 - v % 20) === 1; }), "Each step of the path should move to a neighboring cell.");
check("pathCost(map, path)", 38);
check("cheapestPath(new String[]{\"S#G\"}, 0, 2)", [], "The wall blocks the way: the goal can't be reached.");
```

### Step 3
What if every move cost 1, whatever the ground? Complete `fewestMoves(map, start, goal)`: the route with the fewest moves. Build the grid graph, then set the weight of every edge to 1, and find the shortest path in that. The output compares the two routes. Both take 26 moves, but when only moves count, Dijkstra's algorithm doesn't care how many swamp cells it wades through.

```hint
`for (ArrayList<Edge> out : next) { for (Edge e : out) { e.weight = 1; } }`, then the same as in step 2.
```


```test
given("ArrayList<Integer> path = fewestMoves(map, 0, 159);", "`fewestMoves(map, 0, 159)`");
const path = call("path");
expect(path.length === 27, `The route with the fewest moves takes 26 moves, so it visits 27 cells, start and goal included, but your path has ${path.length}.`);
expect(path.every((v, i) => { if (!i) return true; const u = path[i - 1]; return Math.abs((u / 20 | 0) - (v / 20 | 0)) + Math.abs(u % 20 - v % 20) === 1; }), "Each step of the path should move to a neighboring cell.");
given("ArrayList<Integer> p = fewestMoves(new String[]{\"S^G\", \"...\"}, 0, 2);", "`fewestMoves` on the map with the rows `S^G` and `...`");
check("p", [0, 1, 2], "On the map with the rows `S^G` and `...`, going straight over the mountain takes 2 moves, and going around it 4: the path should be [0, 1, 2].");
```

```starter
import java.util.*;

class Edge {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    public String toString() {
        return from + "-" + to + " " + weight;
    }
}

// What the heap holds: a vertex, and its distance when it was added
class Entry implements Comparable<Entry> {
    int dist;
    int vertex;

    Entry(int dist, int vertex) {
        this.dist = dist;
        this.vertex = vertex;
    }

    // Closest first. If two are equally far, the lower number first.
    public int compareTo(Entry other) {
        if (dist != other.dist) {
            return dist - other.dist;
        }
        return vertex - other.vertex;
    }
}

public class Main {

    static String[] map = {
        "S.......~~~~~~~~~~~~",
        ".######.~~~~~~~~~~~~",
        "......#.~~~~^^^^~~~.",
        ".####.#.~~~~^^^^~~~.",
        ".#....#.~~~~~~~~~~~.",
        ".#.####.~~~~~~~~~~~.",
        ".#......~~~~~~~~~~~.",
        ".##########........G",
    };

    // What it costs to step into this kind of ground
    static int cost(char ground) {
        if (ground == '~') {
            return 4;
        }
        if (ground == '^') {
            return 9;
        }
        return 1;
    }

    static ArrayList<ArrayList<Edge>> gridGraph(String[] map) {
        int rows = map.length;
        int cols = map[0].length();
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int cell = 0; cell < rows * cols; cell++) {
            next.add(new ArrayList<>());
        }
        // Step 1

        return next;
    }

    static ArrayList<Integer> cheapestPath(String[] map, int start, int goal) {
        ArrayList<ArrayList<Edge>> next = gridGraph(map);
        // Step 2
        return new ArrayList<>();
    }

    static ArrayList<Integer> fewestMoves(String[] map, int start, int goal) {
        ArrayList<ArrayList<Edge>> next = gridGraph(map);
        // Step 3
        return new ArrayList<>();
    }

    static int[] dijkstra(ArrayList<ArrayList<Edge>> next, int start, int[] from) {
        int[] dist = new int[next.size()];
        boolean[] known = new boolean[next.size()];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>();
        heap.add(new Entry(0, start));
        while (!heap.isEmpty()) {
            int v = heap.poll().vertex;
            if (known[v]) {
                continue;
            }
            known[v] = true;
            for (Edge e : next.get(v)) {
                if (dist[v] + e.weight < dist[e.to]) {
                    dist[e.to] = dist[v] + e.weight;
                    from[e.to] = v;
                    heap.add(new Entry(dist[e.to], e.to));
                }
            }
        }
        return dist;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    // What it costs to step into every cell of the path after the first
    static int pathCost(String[] map, ArrayList<Integer> path) {
        int cols = map[0].length();
        int total = 0;
        for (int i = 1; i < path.size(); i++) {
            int cell = path.get(i);
            total += cost(map[cell / cols].charAt(cell % cols));
        }
        return total;
    }

    // Print the map with the path drawn as *
    static void print(String[] map, ArrayList<Integer> path) {
        int cols = map[0].length();
        for (int r = 0; r < map.length; r++) {
            String line = "";
            for (int c = 0; c < cols; c++) {
                char ground = map[r].charAt(c);
                boolean star = path.contains(r * cols + c)
                        && ground != 'S' && ground != 'G';
                line += star ? '*' : ground;
            }
            System.out.println(line);
        }
        System.out.println("cost " + pathCost(map, path) + ", "
                + (path.size() - 1) + " moves\n");
    }

    public static void main(String[] args) {
        System.out.println("Cheapest:");
        print(map, cheapestPath(map, 0, 159));
        System.out.println("Fewest moves:");
        print(map, fewestMoves(map, 0, 159));
    }
}
```

```solution
import java.util.*;

class Edge {
    int from;
    int to;
    int weight;

    Edge(int from, int to, int weight) {
        this.from = from;
        this.to = to;
        this.weight = weight;
    }

    public String toString() {
        return from + "-" + to + " " + weight;
    }
}

// What the heap holds: a vertex, and its distance when it was added
class Entry implements Comparable<Entry> {
    int dist;
    int vertex;

    Entry(int dist, int vertex) {
        this.dist = dist;
        this.vertex = vertex;
    }

    // Closest first. If two are equally far, the lower number first.
    public int compareTo(Entry other) {
        if (dist != other.dist) {
            return dist - other.dist;
        }
        return vertex - other.vertex;
    }
}

public class Main {

    static String[] map = {
        "S.......~~~~~~~~~~~~",
        ".######.~~~~~~~~~~~~",
        "......#.~~~~^^^^~~~.",
        ".####.#.~~~~^^^^~~~.",
        ".#....#.~~~~~~~~~~~.",
        ".#.####.~~~~~~~~~~~.",
        ".#......~~~~~~~~~~~.",
        ".##########........G",
    };

    // What it costs to step into this kind of ground
    static int cost(char ground) {
        if (ground == '~') {
            return 4;
        }
        if (ground == '^') {
            return 9;
        }
        return 1;
    }

    static ArrayList<ArrayList<Edge>> gridGraph(String[] map) {
        int rows = map.length;
        int cols = map[0].length();
        ArrayList<ArrayList<Edge>> next = new ArrayList<>();
        for (int cell = 0; cell < rows * cols; cell++) {
            next.add(new ArrayList<>());
        }
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (map[r].charAt(c) == '#') {
                    continue;
                }
                int cell = r * cols + c;
                for (int d = 0; d < 4; d++) {
                    int row = r + dr[d];
                    int col = c + dc[d];
                    if (row >= 0 && row < rows && col >= 0 && col < cols
                            && map[row].charAt(col) != '#') {
                        next.get(cell).add(new Edge(cell, row * cols + col,
                                cost(map[row].charAt(col))));
                    }
                }
            }
        }
        return next;
    }

    static ArrayList<Integer> cheapestPath(String[] map, int start, int goal) {
        ArrayList<ArrayList<Edge>> next = gridGraph(map);
        int[] from = new int[next.size()];
        int[] dist = dijkstra(next, start, from);
        if (dist[goal] == 999) {
            return new ArrayList<>();
        }
        return pathTo(from, goal);
    }

    static ArrayList<Integer> fewestMoves(String[] map, int start, int goal) {
        ArrayList<ArrayList<Edge>> next = gridGraph(map);
        for (ArrayList<Edge> out : next) {
            for (Edge e : out) {
                e.weight = 1;
            }
        }
        int[] from = new int[next.size()];
        int[] dist = dijkstra(next, start, from);
        if (dist[goal] == 999) {
            return new ArrayList<>();
        }
        return pathTo(from, goal);
    }

    static int[] dijkstra(ArrayList<ArrayList<Edge>> next, int start, int[] from) {
        int[] dist = new int[next.size()];
        boolean[] known = new boolean[next.size()];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>();
        heap.add(new Entry(0, start));
        while (!heap.isEmpty()) {
            int v = heap.poll().vertex;
            if (known[v]) {
                continue;
            }
            known[v] = true;
            for (Edge e : next.get(v)) {
                if (dist[v] + e.weight < dist[e.to]) {
                    dist[e.to] = dist[v] + e.weight;
                    from[e.to] = v;
                    heap.add(new Entry(dist[e.to], e.to));
                }
            }
        }
        return dist;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    // What it costs to step into every cell of the path after the first
    static int pathCost(String[] map, ArrayList<Integer> path) {
        int cols = map[0].length();
        int total = 0;
        for (int i = 1; i < path.size(); i++) {
            int cell = path.get(i);
            total += cost(map[cell / cols].charAt(cell % cols));
        }
        return total;
    }

    // Print the map with the path drawn as *
    static void print(String[] map, ArrayList<Integer> path) {
        int cols = map[0].length();
        for (int r = 0; r < map.length; r++) {
            String line = "";
            for (int c = 0; c < cols; c++) {
                char ground = map[r].charAt(c);
                boolean star = path.contains(r * cols + c)
                        && ground != 'S' && ground != 'G';
                line += star ? '*' : ground;
            }
            System.out.println(line);
        }
        System.out.println("cost " + pathCost(map, path) + ", "
                + (path.size() - 1) + " moves\n");
    }

    public static void main(String[] args) {
        System.out.println("Cheapest:");
        print(map, cheapestPath(map, 0, 159));
        System.out.println("Fewest moves:");
        print(map, fewestMoves(map, 0, 159));
    }
}
```

## Quiz: Using shortest paths
id: c15-quiz-routes

### Question
Why is the flight graph directed?
- [ ] Planes only fly one way
- [x] A fare can differ by direction (SMF → SFO is $79, SFO → SMF is $69), and SMF → PHX has no return flight
- [ ] Dijkstra's algorithm only works on directed graphs
- [ ] Because it has weights
> An undirected edge is just a pair of directed edges with the same weight.

### Question
To find the cheapest fare from every city **to** ORD, `costTo` runs Dijkstra's algorithm once. On what?
- [ ] The original graph, from every city
- [x] The reversed graph, from ORD
- [ ] The original graph, from ORD
- [ ] The minimum spanning tree
> A route x → ORD turned around is a route ORD → x in the reversed graph, with the same total.

### Question
On the game map, stepping from open ground into a swamp costs 4, and stepping back costs 1. How is that stored?
- [ ] As an undirected edge of weight 4
- [x] As two directed edges: weight 4 into the swamp cell, weight 1 out of it
- [ ] As a vertex weight, which Dijkstra's algorithm can't handle
- [ ] As a wall
> Putting the cell's cost on every edge that enters it turns costs on cells into ordinary edge weights.

### Question
If every move costs the same, which simpler algorithm also finds the route with the fewest moves?
- [x] Breadth-first search
- [ ] Depth-first search
- [ ] Kruskal's algorithm
- [ ] Binary search
> With equal weights, BFS visits vertices in order of distance, which is exactly what Dijkstra's algorithm does.

# Lesson: Negative weights

When Dijkstra's algorithm gets it wrong.

## Exercise: Negative weights
id: c15-negative
viz: graph

Dijkstra's algorithm needs every weight to be **0 or more**. Weights can be negative, though. A delivery robot uses battery charge on each path, but going downhill recharges it a little: a negative cost. In `robot`, the path B → A gains 4 units.

The given `dijkstra` gets T wrong. It says 5 (S → A → T), but S → B → A → T costs 5 − 4 + 3 = 4. Here's what happens: A is the closest unknown vertex at distance 2, so it's made known and its edge to T is relaxed (T = 5). Later, B lowers A to 1, but A is already known, so its edges are never relaxed again, and T keeps 5. The "a known distance is final" argument relied on routes only getting longer.

### Step 1
Complete `hasNegativeEdge(weight)`: `true` if any edge has a weight below 0. Then you can at least warn before trusting Dijkstra's algorithm.

```hint
Two nested loops, and `if (weight[v][w] < 0) { return true; }`.
```


```test
check("hasNegativeEdge(robot)", true);
check("hasNegativeEdge(hills)", false);
check("hasNegativeEdge(new int[3][3])", false);
```

### Step 2
How can you **check** the distances? They're correct (for a graph with no negative cycles) when no edge can be relaxed: for every edge from v to w of weight x, `dist[v] + x` is not less than `dist[w]`. Complete `isSettled(weight, dist)`, which returns `true` when no edge can improve `dist`. Skip vertices that can't be reached: if `dist[v]` is 999, there's no route through v.

```hint
For every `v` with `dist[v] != 999` and every `w` with `weight[v][w] != 0`: `if (dist[v] + weight[v][w] < dist[w]) { return false; }`.
```


```test
check("isSettled(robot, dijkstra(robot, S, new int[5]))", false, "Dijkstra's answer for the robot can still be improved: A → T gives 1 + 3 = 4, less than 5.");
check("isSettled(robot, new int[]{0, 1, 5, 7, 4})", true);
check("isSettled(hills, dijkstra(hills, S, new int[5]))", true, "With no negative weights, Dijkstra's answer is always settled.");
check("isSettled(new int[][]{{0, 3}, {0, 0}}, new int[]{0, 3})", true);
check("isSettled(new int[][]{{0, 0, 0}, {0, 0, -5}, {0, 0, 0}}, new int[]{0, 999, 999})", true, "If v can't be reached (999), its edges can't improve anything.");
```

### Step 3
This chapter's first algorithm, `relaxUntilStable`, handles negative weights: it just keeps relaxing until nothing changes. But if there's a **negative cycle**, a loop whose weights add up to less than 0, going around it again always helps, so it never stops. The given `glitch` has one: it's `robot` plus a path C → B that gains 3, so going around B → C → B costs 2 − 3 = −1, and a robot could gain charge forever.

The **Bellman-Ford** algorithm (1950s) fixes that. A shortest path without cycles has at most V − 1 edges, and each pass over all the edges gets at least one more edge of every shortest path right. So after V − 1 passes, the distances are final. If one more pass still changes something, there must be a negative cycle.

Complete `bellmanFord(weight, start, from)`, using the given `relaxAll(weight, dist, from)`, which relaxes every edge once and returns `true` if anything changed. Make `weight.length - 1` passes. Then, if one more pass still changes something, `throw new RuntimeException("negative cycle")`. Otherwise return `dist`.

```hint
`for (int pass = 1; pass < weight.length; pass++) { relaxAll(weight, dist, from); }`, then `if (relaxAll(weight, dist, from)) { throw new RuntimeException("negative cycle"); }`.
```


```test
expect(uses("relaxAll", "bellmanFord"), "Use the given `relaxAll` for each pass.");
given("int[] from = new int[5]; int[] dist = bellmanFord(robot, S, from);", "running `bellmanFord` on the robot's graph");
check("dist", [0, 1, 5, 7, 4]);
check("pathTo(from, T)", [0, 2, 1, 4]);
check("bellmanFord(hills, S, new int[5])", [0, 2, 5, 7, 5], "With no negative weights, Bellman-Ford gives the same answer as Dijkstra's algorithm, only slower.");
throws("bellmanFord(glitch, S, new int[5])", "RuntimeException");
check("bellmanFord(new int[1][1], 0, new int[1])", [0]);
```

:::warn
Don't call `relaxUntilStable` on a graph with a negative cycle: it would run forever. That's exactly why Bellman-Ford stops after V − 1 passes.
:::

Bellman-Ford is O(V · E): slower than Dijkstra's O(E log V), but it handles negative weights and detects negative cycles. Internet routers have used both: some protocols run Dijkstra's algorithm on a map of the whole network, while older ones share distances with their neighbors, Bellman-Ford style.

```starter
import java.util.*;

public class Main {

    static final int S = 0, A = 1, B = 2, C = 3, T = 4;

    static String[] names = {"S", "A", "B", "C", "T"};

    static double[][] pos = {{0, 1}, {1, 0}, {1, 2}, {2, 2}, {2, 0}};

    static int[][] robot = {
        {0, 2, 5, 0, 0},        // from S
        {0, 0, 0, 0, 3},        // from A
        {0, -4, 0, 2, 0},       // from B
        {0, 0, 0, 0, 2},        // from C
        {0, 0, 0, 0, 0},
    };

    // The same graph with no negative weight
    static int[][] hills = {
        {0, 2, 5, 0, 0},
        {0, 0, 0, 0, 3},
        {0, 4, 0, 2, 0},
        {0, 0, 0, 0, 2},
        {0, 0, 0, 0, 0},
    };

    // The robot's graph, plus a path from C to B that gains 3 units
    static int[][] glitch = {
        {0, 2, 5, 0, 0},
        {0, 0, 0, 0, 3},
        {0, -4, 0, 2, 0},
        {0, 0, -3, 0, 2},
        {0, 0, 0, 0, 0},
    };

    static boolean hasNegativeEdge(int[][] weight) {
        // Step 1
        return false;
    }

    static boolean isSettled(int[][] weight, int[] dist) {
        // Step 2
        return false;
    }

    static int[] bellmanFord(int[][] weight, int start, int[] from) {
        int[] dist = new int[weight.length];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        // Step 3

        return dist;
    }

    // Relax every edge once. Did any distance get better?
    static boolean relaxAll(int[][] weight, int[] dist, int[] from) {
        boolean changed = false;
        for (int v = 0; v < weight.length; v++) {
            for (int w = 0; w < weight.length; w++) {
                int x = weight[v][w];
                if (dist[v] != 999 && x != 0 && dist[v] + x < dist[w]) {
                    dist[w] = dist[v] + x;
                    from[w] = v;
                    changed = true;
                }
            }
        }
        return changed;
    }

    static int[] dijkstra(int[][] weight, int start, int[] from) {
        int n = weight.length;
        int[] dist = new int[n];
        boolean[] known = new boolean[n];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        int v = closest(dist, known);
        while (v != -1) {
            known[v] = true;
            for (int w = 0; w < n; w++) {
                int x = weight[v][w];
                if (x != 0 && dist[v] + x < dist[w]) {
                    dist[w] = dist[v] + x;
                    from[w] = v;
                }
            }
            v = closest(dist, known);
        }
        return dist;
    }

    static int closest(int[] dist, boolean[] known) {
        int best = -1;
        for (int v = 0; v < dist.length; v++) {
            if (!known[v] && dist[v] < 999
                    && (best == -1 || dist[v] < dist[best])) {
                best = v;
            }
        }
        return best;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    public static void main(String[] args) {
        int[][] weight = robot;
        System.out.println("negative edges: " + hasNegativeEdge(weight));
        int[] from = new int[5];
        int[] dist = dijkstra(weight, S, from);
        Viz.draw("Dijkstra's answer");
        System.out.println("Dijkstra:     " + Arrays.toString(dist)
                + ", settled: " + isSettled(weight, dist));
        dist = bellmanFord(weight, S, from);
        Viz.draw("Bellman-Ford's answer");
        System.out.println("Bellman-Ford: " + Arrays.toString(dist)
                + ", settled: " + isSettled(weight, dist));
    }
}
```

```solution
import java.util.*;

public class Main {

    static final int S = 0, A = 1, B = 2, C = 3, T = 4;

    static String[] names = {"S", "A", "B", "C", "T"};

    static double[][] pos = {{0, 1}, {1, 0}, {1, 2}, {2, 2}, {2, 0}};

    static int[][] robot = {
        {0, 2, 5, 0, 0},        // from S
        {0, 0, 0, 0, 3},        // from A
        {0, -4, 0, 2, 0},       // from B
        {0, 0, 0, 0, 2},        // from C
        {0, 0, 0, 0, 0},
    };

    // The same graph with no negative weight
    static int[][] hills = {
        {0, 2, 5, 0, 0},
        {0, 0, 0, 0, 3},
        {0, 4, 0, 2, 0},
        {0, 0, 0, 0, 2},
        {0, 0, 0, 0, 0},
    };

    // The robot's graph, plus a path from C to B that gains 3 units
    static int[][] glitch = {
        {0, 2, 5, 0, 0},
        {0, 0, 0, 0, 3},
        {0, -4, 0, 2, 0},
        {0, 0, -3, 0, 2},
        {0, 0, 0, 0, 0},
    };

    static boolean hasNegativeEdge(int[][] weight) {
        for (int v = 0; v < weight.length; v++) {
            for (int w = 0; w < weight.length; w++) {
                if (weight[v][w] < 0) {
                    return true;
                }
            }
        }
        return false;
    }

    static boolean isSettled(int[][] weight, int[] dist) {
        for (int v = 0; v < weight.length; v++) {
            for (int w = 0; w < weight.length; w++) {
                if (dist[v] != 999 && weight[v][w] != 0
                        && dist[v] + weight[v][w] < dist[w]) {
                    return false;
                }
            }
        }
        return true;
    }

    static int[] bellmanFord(int[][] weight, int start, int[] from) {
        int[] dist = new int[weight.length];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        for (int pass = 1; pass < weight.length; pass++) {
            relaxAll(weight, dist, from);
        }
        if (relaxAll(weight, dist, from)) {
            throw new RuntimeException("negative cycle");
        }
        return dist;
    }

    // Relax every edge once. Did any distance get better?
    static boolean relaxAll(int[][] weight, int[] dist, int[] from) {
        boolean changed = false;
        for (int v = 0; v < weight.length; v++) {
            for (int w = 0; w < weight.length; w++) {
                int x = weight[v][w];
                if (dist[v] != 999 && x != 0 && dist[v] + x < dist[w]) {
                    dist[w] = dist[v] + x;
                    from[w] = v;
                    changed = true;
                }
            }
        }
        return changed;
    }

    static int[] dijkstra(int[][] weight, int start, int[] from) {
        int n = weight.length;
        int[] dist = new int[n];
        boolean[] known = new boolean[n];
        Arrays.fill(dist, 999);
        Arrays.fill(from, -1);
        dist[start] = 0;
        int v = closest(dist, known);
        while (v != -1) {
            known[v] = true;
            for (int w = 0; w < n; w++) {
                int x = weight[v][w];
                if (x != 0 && dist[v] + x < dist[w]) {
                    dist[w] = dist[v] + x;
                    from[w] = v;
                }
            }
            v = closest(dist, known);
        }
        return dist;
    }

    static int closest(int[] dist, boolean[] known) {
        int best = -1;
        for (int v = 0; v < dist.length; v++) {
            if (!known[v] && dist[v] < 999
                    && (best == -1 || dist[v] < dist[best])) {
                best = v;
            }
        }
        return best;
    }

    static ArrayList<Integer> pathTo(int[] from, int v) {
        ArrayList<Integer> path = new ArrayList<>();
        while (v != -1) {
            path.add(0, v);
            v = from[v];
        }
        return path;
    }

    public static void main(String[] args) {
        int[][] weight = robot;
        System.out.println("negative edges: " + hasNegativeEdge(weight));
        int[] from = new int[5];
        int[] dist = dijkstra(weight, S, from);
        Viz.draw("Dijkstra's answer");
        System.out.println("Dijkstra:     " + Arrays.toString(dist)
                + ", settled: " + isSettled(weight, dist));
        dist = bellmanFord(weight, S, from);
        Viz.draw("Bellman-Ford's answer");
        System.out.println("Bellman-Ford: " + Arrays.toString(dist)
                + ", settled: " + isSettled(weight, dist));
    }
}
```

## Quiz: Shortest paths wrap-up
id: c15-quiz-wrap

### Question
Why does Dijkstra's algorithm fail with negative weights?
- [ ] Java can't add negative numbers to 999
- [x] It treats a vertex's distance as final once it's known, but a negative edge found later can still lower it
- [ ] The heap can't hold negative numbers
- [ ] It never visits vertices with negative edges
> The robot's A was known at 2, then B → A lowered it to 1, but A's edges were never relaxed again.

### Question
Which algorithm should you use for shortest paths in a graph with some negative weights but no negative cycles?
- [ ] Dijkstra's algorithm
- [x] Bellman-Ford
- [ ] Kruskal's algorithm
- [ ] Breadth-first search
> It's O(V · E), slower than Dijkstra's, but correct.

### Question
Some weights are negative, so you add 100 to every weight to make them all positive, and then use Dijkstra's algorithm. Does that find the shortest paths?
- [ ] Yes: the order of the paths doesn't change
- [x] No: a path with more edges gets more added to it, so a different path can become the shortest
- [ ] Yes, if you subtract 100 from the result
- [ ] No, because 100 may be too small

> A path of 3 edges gets 300 added, a path of 1 edge only 100. Only paths with the same number of edges stay in order.

### Question
What does the **A\*** algorithm add to Dijkstra's?
- [x] An estimate of the distance that's still left to the goal, so that it searches in the right direction first
- [ ] Support for negative weights
- [ ] A second heap
- [ ] Nothing: it's another name for it

> Dijkstra's algorithm has no idea where the goal is and spreads out in all directions. With an estimate of 0 for every vertex, A* is exactly Dijkstra's algorithm.

### Question
Every edge of a graph weighs 1. Which algorithm finds the shortest paths with the least work?
- [ ] Dijkstra's algorithm with a heap
- [ ] Bellman-Ford
- [x] Breadth-first search
- [ ] Kruskal's algorithm

> BFS (Chapter 13) visits the vertices in the same order as Dijkstra's algorithm would, but it needs only a queue: O(V + E).

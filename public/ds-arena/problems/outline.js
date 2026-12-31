/* The chapters. A chapter with a file is open; the others show "Not open yet". */
const OUTLINE = { chapters: [
  { title: "Algorithm Analysis", file: "problems/chapter-01.js", about: "Every problem here can be solved in a slow way that looks fine on small inputs. Find the version that still finishes when n is huge." },
  { title: "Linked Lists", file: "problems/chapter-02.js", about: "Walk along the nodes, and change where the links point. Draw boxes and arrows before you write code: it saves time." },
  { title: "Stacks and Queues", file: "problems/chapter-03.js", about: "Each problem has one item that matters most right now: the newest one or the oldest one. That tells you whether you need a stack or a queue." },
  { title: "Recursion", file: "problems/chapter-04.js", about: "For each problem, find the smallest case you can answer at once, and the step that makes any other case smaller." },
  { title: "Binary Search and Basic Sorting", file: "problems/chapter-05.js", about: "When something is in order, you never have to look at all of it. When it isn't, you can put it in order yourself." },
  { title: "Recursive Sorting", file: "problems/chapter-06.js", about: "Merging and partitioning are useful far beyond sorting an array. Each problem here is built on one of the two." },
  { title: "Non-Comparative Sorting", file: "problems/chapter-07.js", about: "Counters and buckets can beat every sort that compares, as long as you know something about the keys." },
  { title: "Trees", file: "problems/chapter-08.js", about: "Ask each node to trust its two children: if they bring you the answer for their parts, what do you have to add?" },
  { title: "Binary Search Trees", file: "problems/chapter-09.js", about: "Everything smaller is on the left, and everything larger is on the right. Use that rule to skip whole branches." },
  { title: "Balanced Trees", file: "problems/chapter-10.js", about: "Why height matters, how to check it, and what you can do with a tree that keeps itself flat." },
  { title: "Heaps and Priority Queues", file: "problems/chapter-11.js", about: "Whenever you keep needing the smallest or the largest of a changing group, a heap is the right tool." },
  { title: "Sets and Union-Find", file: "problems/chapter-12.js", about: "Who is in, who is missing, and who belongs together?" },
  { title: "Graphs", file: "problems/chapter-13.js", about: "Follows, friendships, pictures and to-do lists: once you see the vertices and the edges, a walk through the graph solves the problem." },
  { title: "Minimum Spanning Trees", file: "problems/chapter-14.js", about: "Connect everything for as little as possible. Being greedy works here, if you are careful about cycles." },
  { title: "Shortest Path", file: "problems/chapter-15.js", about: "Keep the best distance you know for each vertex, and improve it one edge at a time." },
  { title: "Hashing", file: "problems/chapter-16.js", about: "A hash table answers \"have I seen this before?\" in one step. Every problem here comes down to that question." },
] };

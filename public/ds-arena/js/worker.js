/* Runs Java off the main thread, so a slow program can't freeze the page. */
const V = new URL(self.location.href).search;
importScripts("javalib.js" + V, "java.js" + V, "judge.js" + V);
postMessage({ type: "ready" });
self.onmessage = ({ data: m }) => {
  let result;
  try {
    if (!(self.PROBLEMS && self.PROBLEMS[m.chapter])) importScripts("../" + m.file + V);
    const p = self.PROBLEMS[m.chapter].find((q) => q.id === m.problem);
    result = m.kind === "run" ? Judge.run(p, m.code, m.cases.map((c) => c.map((s, i) => Judge.read(s, p.params[i].type))))
      : Judge.submit(p, m.code, (done, total, status) => postMessage({ type: "test", id: m.id, done, total, status }));
  } catch (e) { console.error(e); result = { verdict: "broken", text: String((e && e.message) || e) }; }
  postMessage({ type: "result", id: m.id, result });
};

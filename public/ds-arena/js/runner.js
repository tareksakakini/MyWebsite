/* Talks to the Java worker. If the browser won't start a worker (a page opened by double-click),
   the same code runs in the page instead. Either way every program stops: the judge counts steps. */
const Runner = (() => {
  const V = "?v=" + window.ARENA_VERSION, SILENCE = 15000; // stop a worker that says nothing for this long
  let worker = null, inPage = false, seq = 0, job = null;

  const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src + V; s.onload = ok; s.onerror = () => no(new Error("Couldn't load " + src)); document.head.appendChild(s); });
  let engine = null;
  const loadHere = () => engine || (engine = script("js/javalib.js").then(() => script("js/java.js")).then(() => script("js/judge.js")));

  function finish(result) { const j = job; job = null; clearTimeout(j.timer); j.done(result); }
  function listen() {
    clearTimeout(job.timer);
    job.timer = setTimeout(() => { worker.terminate(); worker = null; start(); finish({ verdict: "slow", text: "Your program didn't answer for 15 seconds, so it was stopped." }); }, SILENCE);
  }
  function start() {
    if (worker || inPage) return;
    try { worker = new Worker("js/worker.js" + V); } catch (e) { inPage = true; return; }
    let ready = false;
    worker.onmessage = ({ data: m }) => {
      if (m.type === "ready") { ready = true; return; }
      if (!job || m.id !== job.id) return;
      if (m.type === "test") { listen(); job.onTest(m.done, m.total, m.status); } else finish(m.result);
    };
    worker.onerror = (e) => {
      if (ready) { if (job) finish({ verdict: "broken", text: e.message || "The Java engine stopped." }); return; }
      e.preventDefault(); worker = null; inPage = true; // it never started, so use the page
      if (job) here(job.message);
    };
  }
  async function here(m) {
    try {
      await loadHere();
      await new Promise((r) => setTimeout(r, 30)); // let the page draw "Running" first
      const p = window.PROBLEMS[m.chapter].find((q) => q.id === m.problem);
      finish(m.kind === "run" ? Judge.run(p, m.code, m.cases.map((c) => c.map((s, i) => Judge.read(s, p.params[i].type)))) : Judge.submit(p, m.code));
    } catch (e) { console.error(e); if (job) finish({ verdict: "broken", text: e.message }); }
  }
  function send(message, onTest = () => {}) {
    start();
    return new Promise((done) => {
      message.id = ++seq;
      job = { id: message.id, message, done, onTest, timer: null };
      if (inPage) here(message); else { worker.postMessage(message); listen(); }
    });
  }
  return { start, send, loadHere, get busy() { return !!job; } };
})();

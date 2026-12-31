/* Talks to the Java worker. One run at a time; a run that takes too long
   terminates the worker (the only way to stop an infinite loop) and starts a new one. */
const Runner = (() => {
  const TIMEOUT_MS = 6000;
  let worker = null;
  let state = "idle"; // idle | loading | ready | failed
  let seq = 0;
  let pending = null;
  const listeners = new Set();

  function setState(s, detail) {
    state = s;
    listeners.forEach((fn) => fn(s, detail));
  }

  function start() {
    if (worker) return;
    setState("loading");
    try {
      worker = new Worker("js/worker.js?v=" + (window.LEARN_VERSION || "0"));
    } catch (err) {
      setState("failed", String(err));
      return;
    }
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.type === "ready") setState("ready");
      else if (m.type === "loaderr") setState("failed", m.msg);
      else if (m.type === "result" && pending && pending.id === m.id) {
        clearTimeout(pending.timer);
        const { resolve } = pending;
        pending = null;
        resolve(m.result);
      }
    };
    worker.onerror = (ev) => setState("failed", ev.message || "The Java engine crashed.");
  }

  function restart() {
    if (worker) worker.terminate();
    worker = null;
    start();
  }

  function run(payload) {
    start();
    return new Promise((resolve) => {
      if (pending) {
        clearTimeout(pending.timer);
        pending.resolve({ cancelled: true });
      }
      const id = ++seq;
      // The clock starts once the engine is loaded, so a slow first load never counts as a timeout.
      const arm = () => {
        if (!pending || pending.id !== id) return;
        pending.timer = setTimeout(() => {
          if (!pending || pending.id !== id) return;
          pending = null;
          restart();
          resolve({ timeout: true, seconds: TIMEOUT_MS / 1000 });
        }, TIMEOUT_MS);
      };
      pending = { id, resolve, timer: null };
      worker.postMessage({ id, payload });
      if (state === "ready") arm();
      else {
        const once = (s) => {
          if (s === "ready") { listeners.delete(once); arm(); }
          if (s === "failed") {
            listeners.delete(once);
            if (pending && pending.id === id) { pending = null; resolve({ fatal: "The Java engine failed to load. Check your internet connection and reload the page." }); }
          }
        };
        listeners.add(once);
      }
    });
  }

  return {
    start,
    run,
    get state() { return state; },
    onState(fn) { listeners.add(fn); fn(state); return () => listeners.delete(fn); },
  };
})();

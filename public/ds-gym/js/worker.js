/* Runs Java off the main thread, so a slow program can't freeze the page. The page stops and
   restarts this worker if a run takes too long. */
const V = new URL(self.location.href).search;
importScripts("javalib.js" + V, "java.js" + V, "harness.js" + V);
postMessage({ type: "ready" });
self.onmessage = (ev) => {
  const { id, payload } = ev.data;
  let result;
  try { result = Harness.run(payload); } catch (err) { console.error(err); result = { fatal: "Something went wrong while running your code: " + (err && err.message) }; }
  postMessage({ type: "result", id, result: JSON.parse(JSON.stringify(result, (k, v) => (typeof v === "bigint" ? Number(v) : v))) });
};

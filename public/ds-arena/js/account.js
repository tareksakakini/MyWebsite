/* Student accounts: keeps the progress of DS Gym and DS Arena in the student's account, so it follows
   them to any computer. The same file is in both sites (master copy: student-accounts/src).
   Progress always lives in the browser first; signing in adds a copy online. Without a config this does nothing. */
const Account = (() => {
  const SITES = {
    "ds-gym": { key: "ds-gym-v1", old: "csc130-learn-java-v1", parts: ["done", "code", "quiz"], last: true },
    "ds-arena": { key: "ds-arena-v1", parts: ["code", "cases", "subs"] },
  };
  const config = window.ACCOUNT_CONFIG, enabled = !!config, domain = window.ACCOUNT_DOMAIN;
  const V = (document.currentScript.src.match(/\?.*$/) || [""])[0];
  const HINT = "ds-account"; // set while someone is signed in, so the other pages know to load Firebase
  const WAIT = 8000, LONGEST = 60000, MAX = 190000, SENT_SUBS = 6;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- one site's progress as separate items ----------------
     A state is the site's own object (done, code, ...) plus: t = when each item changed,
     d = items not online yet, at = how far we've read the online copy, owner = whose progress it is. */
  const split = (id) => { const k = id.indexOf("."); return [id.slice(0, k), id.slice(k + 1)]; };
  const get = (S, id) => { const [part, name] = split(id); return part === "last" ? S.last || undefined : S[part] && S[part][name]; };
  const put = (S, id, v) => { const [part, name] = split(id); if (part === "last") S.last = v || ""; else if (v === undefined) delete (S[part] = S[part] || {})[name]; else (S[part] = S[part] || {})[name] = v; };
  const ids = (site, S) => [...SITES[site].parts.flatMap((p) => Object.keys(S[p] || {}).map((n) => p + "." + n)), ...(SITES[site].last && S.last ? ["last.at"] : [])];
  const hasWork = (site, S) => ids(site, S).some((id) => id !== "last.at");
  // what a submission is worth (DS Arena works it out)
  const worth = (s) => (s.result ? s.result.points ?? (s.result.verdict === "ok" ? 10 : 0) : 0);
  // the newest submissions, and always the best one
  function trim(list, n) { const kept = list.slice(0, n), best = list.reduce((a, b) => (worth(b) > worth(a) ? b : a), list[0]); if (best && !kept.some((s) => worth(s) >= worth(best))) kept[n - 1] = best; return kept; }
  function pack(id, v) {
    if (v === undefined) return null;
    if (!id.startsWith("subs.")) return JSON.stringify(v);
    let n = SENT_SUBS, s = JSON.stringify(trim(v, n));
    while (s.length > MAX && n > 1) s = JSON.stringify(trim(v, --n));
    return s;
  }
  const fits = { done: (v) => v === true, code: (v) => typeof v === "string", last: (v) => /^\d+\/\d+\/\d+$/.test(v), quiz: (v) => v && typeof v === "object", cases: Array.isArray, subs: (v) => Array.isArray(v) && v.every((s) => s && typeof s.code === "string" && s.result && s.result.verdict) };
  function unpack(id, s) { if (s === null) return undefined; try { const v = JSON.parse(s); return fits[split(id)[0]](v) ? v : undefined; } catch (e) { return undefined; } }

  /* Two versions of an item: the newer one wins. Finished exercises stay finished, submissions are put together,
     and for work from before accounts, which has no date, the longer version wins. */
  function merge(id, a, b) {
    if (!a || !b) return a || b;
    const part = split(id)[0], t = Math.max(a.t, b.t);
    if (part === "done") return { t, v: a.v || b.v };
    if (part === "subs") {
      const seen = new Map();
      for (const s of [...(unpack(id, a.v) || []), ...(unpack(id, b.v) || [])]) if (!seen.has(s.at)) seen.set(s.at, s);
      return { t, v: pack(id, [...seen.values()].sort((x, y) => y.at - x.at)) };
    }
    if (a.t !== b.t) return a.t > b.t ? a : b;
    const x = a.v || "", y = b.v || "";
    return x.length !== y.length ? (x.length > y.length ? a : b) : x >= y ? a : b;
  }
  // Takes a stored version into S. Returns true if S changed.
  function take(S, r) {
    const mine = get(S, r.id), known = mine !== undefined || (S.t && S.t[r.id]);
    const here = known ? { t: (S.t && S.t[r.id]) || 1, v: pack(r.id, mine) } : null, best = merge(r.id, here, r);
    S.t = S.t || {}; S.d = S.d || {};
    S.t[r.id] = best.t;
    if (best.v === r.v && best.t === r.t) delete S.d[r.id]; else S.d[r.id] = 1;
    if (here && here.v === best.v) return false;
    let v = unpack(r.id, best.v);
    if (r.id.startsWith("subs.")) { // keep the older submissions this browser still has
      const all = new Map([...(v || []), ...(mine || [])].map((s) => [s.at, s]));
      v = trim([...all.values()].sort((x, y) => y.at - x.at), 20);
    }
    put(S, r.id, v);
    return true;
  }
  const adopt = (site, S, uid) => { S.owner = uid; S.at = 0; S.t = S.t || {}; S.d = {}; S.sent = {}; for (const id of ids(site, S)) { S.t[id] = S.t[id] || 1; S.d[id] = 1; } };

  async function syncState(site, S, uid, changed) {
    const got = await cloud.pull(uid, site, Math.max(0, (S.at || 0) - 10000)); // a little overlap, in case two computers saved at once
    if (stopped || S.owner !== uid) return;
    const old = {};
    for (const r of got) { const was = get(S, r.id); if (take(S, r)) old[r.id] = was; S.at = Math.max(S.at || 0, r.at); }
    changed(old);
    const todo = Object.keys(S.d || {});
    for (let i = 0; i < todo.length; i += 40) {
      const mine = todo.slice(i, i + 40).map((id) => ({ id, t: S.t[id] || 1, v: pack(id, get(S, id)) })).filter((x) => { if (x.v === null || x.v.length <= MAX) return true; console.warn("Too large to save online:", x.id); delete S.d[x.id]; return false; });
      if (!mine.length) continue;
      const kept = await cloud.push(uid, site, mine, merge);
      if (stopped || S.owner !== uid) return;
      const was = {};
      for (const r of kept) { const v = get(S, r.id); if (take(S, r)) was[r.id] = v; }
      changed(was);
    }
    // DS Arena submissions that ran the tests are also turned in, one by one.
    if (site !== "ds-arena") return;
    const mine = Object.keys(S.subs || {}).flatMap((problem) => S.subs[problem].filter((s) => s.result.total && s.code.length <= 100000 && !(S.sent || {})[problem + "." + s.at]).map((s) => ({ problem, time: s.at, code: s.code })));
    for (let i = 0; i < mine.length; i += 20) {
      const some = mine.slice(i, i + 20), old = {};
      await cloud.turnIn(user, some);
      if (stopped || S.owner !== uid) return;
      S.sent = S.sent || {};
      for (const x of some) { S.sent[x.problem + "." + x.time] = 1; old["subs." + x.problem] = S.subs[x.problem]; }
      changed(old);
    }
  }

  /* ---------------- this page ---------------- */
  let site, S, write, applied, snap = {}, cloud = null, user = null, stopped = false, state = "out", busy = null, again = false, timer = 0, first = 0, lastSync = 0;
  const mark = (id) => { const v = get(S, id); return id.startsWith("subs.") || v === undefined ? v : JSON.stringify(v); };
  const remember = () => { snap = {}; for (const id of ids(site, S)) snap[id] = mark(id); };

  function attach(name, S0, write0, applied0) {
    site = name; S = S0; write = write0; applied = applied0;
    if (!enabled) return;
    remember();
    addEventListener("storage", fromOtherTab);
    addEventListener("online", () => soon(0));
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (timer) soon(0); } else if (state === "verify") recheck().catch(() => {}); else if (Date.now() - lastSync > 30000) soon(0); });
    document.addEventListener("click", (e) => { if (e.target.closest("[data-account]")) open(); });
    if (localStorage.getItem(HINT)) load().catch(() => show("offline"));
  }
  // The site calls this before it writes its state: finds what changed since last time and dates it.
  function stamp() {
    if (!enabled || stopped) return;
    let real = false, wait = WAIT;
    for (const id of new Set([...ids(site, S), ...Object.keys(snap)])) {
      const now = mark(id);
      if (now === snap[id]) continue;
      snap[id] = now;
      S.t = S.t || {}; S.d = S.d || {};
      S.t[id] = Math.max(Date.now(), (S.t[id] || 0) + 1); S.d[id] = 1;
      if (id.startsWith("subs.")) wait = 500; // a submission goes out right away
      if (id !== "last.at") real = true; // the page you're on is saved along with the next real change
    }
    if (real && user && S.owner === user.uid) { show("saving"); soon(wait); }
  }
  function soon(ms) {
    if (!user || stopped || S.owner !== user.uid) return;
    clearTimeout(timer);
    first = first || Date.now();
    timer = setTimeout(sync, Math.max(0, Math.min(ms, first + LONGEST - Date.now())));
  }
  function sync() {
    clearTimeout(timer); timer = 0; first = 0;
    if (busy) { again = true; return busy; }
    if (!user || S.owner !== user.uid) return Promise.resolve(false);
    show("saving");
    busy = syncState(site, S, user.uid, landed).then(() => { lastSync = Date.now(); show(Object.keys(S.d || {}).some((id) => id !== "last.at") ? "saving" : "saved"); return true; }, (e) => { console.warn("Couldn't save online:", e); show("offline"); timer = setTimeout(sync, 60000); return false; })
      .finally(() => { busy = null; if (again) { again = false; soon(1000); } });
    return busy;
  }
  // DS Arena grades, read when the student signs in and when they open the Grades page
  let book = null, bookAt = 0;
  async function loadGrades() {
    if (site !== "ds-arena" || !user || !user.emailVerified || Date.now() - bookAt < 60000) return;
    bookAt = Date.now();
    try { const got = await cloud.grades(user.uid); if (stopped) return; const news = JSON.stringify(got) !== JSON.stringify(book); book = got; if (news) applied({}); } catch (e) { bookAt = 0; console.warn("Couldn't read the grades:", e); }
  }
  function landed(old) { // items that changed because of another computer or tab
    for (const id of Object.keys(old)) snap[id] = mark(id);
    if (stopped) return;
    write();
    if (Object.keys(old).length) applied(old);
  }
  function fromOtherTab(e) {
    if (e.key !== SITES[site].key || stopped) return;
    if (e.newValue === null) { stopped = true; location.reload(); return; } // signed out in another tab
    let o; try { o = JSON.parse(e.newValue); } catch (x) { return; }
    const old = {};
    for (const id of new Set([...ids(site, o), ...Object.keys(o.t || {})])) {
      const was = get(S, id), dirty = (S.d || {})[id] || (o.d || {})[id];
      if (take(S, { id, t: (o.t || {})[id] || 1, v: pack(id, get(o, id)) })) old[id] = was;
      if (dirty) S.d[id] = 1;
    }
    S.sent = { ...S.sent, ...o.sent }; S.owner = o.owner; S.at = Math.min(S.at || 0, o.at || 0);
    for (const id of Object.keys(old)) snap[id] = mark(id);
    if (Object.keys(old).length) applied(old);
    settle();
  }

  /* ---------------- signing in ---------------- */
  let loading = null;
  function load() {
    return loading || (loading = new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = "js/cloud.js" + V; s.onload = ok; s.onerror = () => { loading = null; s.remove(); no(new Error("offline")); }; document.head.appendChild(s);
    }).then(() => { cloud = window.Cloud(config); return new Promise((ok) => cloud.onUser((u) => { user = u; if (u) localStorage.setItem(HINT, "1"); else localStorage.removeItem(HINT); settle(); ok(); })); }));
  }
  const peek = (name) => { if (name === site) return S; try { return JSON.parse(localStorage.getItem(SITES[name].key) || (SITES[name].old && localStorage.getItem(SITES[name].old)) || "{}"); } catch (e) { return {}; } };
  const strangers = () => Object.keys(SITES).filter((n) => { const s = peek(n); return s.owner !== user.uid && hasWork(n, s); });
  // Decides what to do with the progress in this browser once we know who is signed in.
  function settle() {
    if (!user) { book = null; bookAt = 0; show("out"); return; }
    loadGrades();
    if (!user.emailVerified) { show("verify"); return; }
    if (S.owner === user.uid) { if (state === "out" || state === "verify" || state === "ask" || state === "offline") soon(0); return; }
    if (strangers().some((n) => !peek(n).owner)) { show("ask"); return; } // progress from before signing in: the student decides
    claim(false);
  }
  async function recheck() { if (!user || !(await cloud.confirmed())) return false; settle(); return true; }
  function claim(keep) {
    for (const n of Object.keys(SITES)) {
      const s = peek(n);
      if (s.owner === user.uid) continue;
      if (!keep || s.owner) for (const k of Object.keys(s)) if (k !== "ui") delete s[k];
      for (const p of SITES[n].parts) s[p] = s[p] || {};
      adopt(n, s, user.uid);
      if (n !== site) localStorage.setItem(SITES[n].key, JSON.stringify(s));
      if (SITES[n].old && !keep) localStorage.removeItem(SITES[n].old);
    }
    remember(); write(); applied(null);
    sync();
  }
  async function flushAll() {
    if (busy) await busy;
    if (!(await sync())) return false;
    for (const n of Object.keys(SITES)) {
      if (n === site) continue;
      const s = peek(n);
      if (s.owner !== user.uid || !Object.keys(s.d || {}).length) continue;
      try { await syncState(n, s, user.uid, () => {}); } catch (e) { return false; }
    }
    return !Object.keys(S.d || {}).length;
  }
  function wipe() { stopped = true; for (const n of Object.keys(SITES)) { localStorage.removeItem(SITES[n].key); if (SITES[n].old) localStorage.removeItem(SITES[n].old); } localStorage.removeItem(HINT); }

  /* ---------------- what the student sees ---------------- */
  const LABEL = { out: "Sign in to save", ask: "Finish signing in", verify: "Confirm your email", saving: "Saving…", saved: "Saved", offline: "Not saved online" };
  function show(s) { state = s; document.querySelectorAll("[data-account]").forEach((b) => { b.dataset.state = s; b.lastElementChild.textContent = LABEL[s]; b.title = user ? `Signed in as ${user.email}` : ""; }); const l = document.querySelector("#acct-live"); if (l) l.textContent = status(); }
  const button = () => (enabled ? `<button type="button" class="acct" data-account data-state="${state}"><i aria-hidden="true"></i><span>${LABEL[state]}</span></button>` : "");
  const note = (what) => (!enabled ? `${what} saved only in this browser.` : user && user.emailVerified ? `${what} saved to your account.` : `${what} saved only in this browser until you sign in.`);
  // one line under a DS Arena submission
  const turnedIn = (problem, s) => (!enabled || !s.result.total ? "" : !user || !user.emailVerified || S.owner !== user.uid ? "Not turned in yet. Sign in to turn it in." : (S.sent || {})[problem + "." + s.at] ? "Turned in." : "Turning it in…");
  const status = () => (state === "saved" ? "Everything is saved to your account." : state === "saving" ? "Saving your latest work…" : "Your latest work is saved in this browser, but not online yet. It will be sent when the connection is back.");

  const WRONG = {
    "auth/invalid-credential": "That email and password don't match an account.", "auth/wrong-password": "That password isn't right.", "auth/user-not-found": "There is no account with that email.",
    "auth/email-already-in-use": "There is already an account with that email. Sign in instead.", "auth/weak-password": "Use a longer password, with at least 8 characters.", "auth/password-does-not-meet-requirements": "Use a longer password, with at least 8 characters.",
    "auth/invalid-email": "That doesn't look like an email address.", "auth/missing-email": "Type your email first.", "auth/too-many-requests": "Too many tries. Wait a few minutes, or reset your password.", "auth/network-request-failed": "Couldn't connect. Check your internet connection and try again.",
  };
  const wrong = (e) => { console.warn(e); return WRONG[e && e.code] || "Couldn't connect. Check your internet connection and try again."; };

  function open() {
    let d = document.querySelector("dialog.acctbox");
    if (!d) { d = document.createElement("dialog"); d.className = "acctbox"; d.setAttribute("aria-labelledby", "acct-h"); document.body.appendChild(d); d.addEventListener("close", () => d.remove()); d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }); d.showModal(); }
    const $ = (s) => d.querySelector(s), closeX = '<button type="button" class="x" data-close aria-label="Close">×</button>';
    const say = (t, good) => { const p = $(".say"); p.textContent = t; p.className = "say" + (good ? " good" : ""); };
    const working = (on) => d.querySelectorAll("button:not([data-close])").forEach((b) => { b.disabled = on; });

    function form(make) {
      d.innerHTML = `${closeX}<h2 id="acct-h">${make ? "Create an account" : "Sign in"}</h2>
        <p>Your progress in DS Gym and DS Arena is saved to one account, so you can continue on any computer.</p>
        <form><label for="acct-e">Email${make ? ` (ending in @${domain})` : ""}</label><input id="acct-e" type="email" autocomplete="email" required>
        <label for="acct-p">Password${make ? " (at least 8 characters)" : ""}</label><input id="acct-p" type="password" autocomplete="${make ? "new-password" : "current-password"}" ${make ? 'minlength="8"' : ""} required>
        <p class="say" role="alert"></p><button class="main" type="submit">${make ? "Create account" : "Sign in"}</button></form>
        <p class="row"><button type="button" class="text" id="acct-other">${make ? "I already have an account" : "Create an account"}</button>${make ? "" : '<button type="button" class="text" id="acct-reset">Forgot your password?</button>'}</p>
        ${make ? '<p class="small">Your email, your work on these two sites and your grades are stored online. The person who runs the sites can see them. You can delete your account at any time.</p>' : ""}`;
      $("#acct-e").focus();
      $("#acct-other").onclick = () => { const e = $("#acct-e").value; form(!make); $("#acct-e").value = e; };
      if (!make) $("#acct-reset").onclick = async () => {
        const email = $("#acct-e").value.trim(); if (!email) { say("Type your email first."); $("#acct-e").focus(); return; }
        working(true);
        try { await load(); await cloud.reset(email); say("If there is an account with that email, a link to set a new password is on its way. Check your spam folder too.", true); } catch (e) { say(wrong(e)); }
        working(false);
      };
      $("form").onsubmit = async (ev) => {
        ev.preventDefault(); say("");
        if (make && !$("#acct-e").value.trim().toLowerCase().endsWith("@" + domain)) { say(`Use your @${domain} email address.`); $("#acct-e").focus(); return; }
        working(true);
        try { await load(); await cloud[make ? "create" : "signIn"]($("#acct-e").value.trim(), $("#acct-p").value); } catch (e) { say(wrong(e)); working(false); return; }
        for (let i = 0; !user && i < 50; i++) await new Promise((r) => setTimeout(r, 50));
        next();
      };
    }
    const next = () => (state === "verify" ? verify() : state === "ask" ? ask() : home());
    function verify() {
      d.innerHTML = `${closeX}<h2 id="acct-h">Confirm your email</h2>
        <p>We sent a link to <b>${esc(user.email)}</b>. Open it, then come back here. If you don't see it in a few minutes, check your spam folder.</p>
        <p class="row"><button type="button" class="main" id="acct-done">I opened the link</button><button type="button" id="acct-again">Send it again</button></p><p class="say" role="alert"></p>
        <p><button type="button" class="text" id="acct-diff">Use a different email</button></p>
        <p class="small">Until then, your work is still saved in this browser.</p>`;
      $("#acct-done").onclick = async () => { working(true); try { if (await recheck()) return next(); say("That email isn't confirmed yet. Open the link in it, then try again."); } catch (e) { say(wrong(e)); } working(false); };
      $("#acct-again").onclick = async () => { working(true); try { await cloud.confirm(); say("Sent. It can take a few minutes.", true); } catch (e) { say(wrong(e)); } working(false); };
      $("#acct-diff").onclick = async () => { working(true); try { await cloud.abandon(); form(true); } catch (e) { say(wrong(e)); working(false); } };
    }
    function ask() {
      d.innerHTML = `${closeX}<h2 id="acct-h">Is the progress in this browser yours?</h2>
        <p>Someone has already worked on ${strangers().map((n) => (n === "ds-gym" ? "DS Gym" : "DS Arena")).join(" and ")} in this browser without signing in.</p>
        <p class="row"><button type="button" class="main" id="acct-mine">Yes, add it to my account</button><button type="button" id="acct-not">No, remove it</button></p>
        <p class="small">Adding it never undoes a finished exercise or problem. Where the same code exists in both places, the newer version is kept. Removing it deletes it from this browser for good.</p>`;
      $("#acct-mine").onclick = () => { claim(true); home(); };
      $("#acct-not").onclick = () => { claim(false); home(); };
    }
    function home() {
      d.innerHTML = `${closeX}<h2 id="acct-h">You're signed in</h2><p><b>${esc(user.email)}</b></p><p id="acct-live" role="status">${status()}</p>
        <p class="row"><button type="button" class="main" data-close>Done</button><button type="button" id="acct-out">Sign out</button></p><p class="say" role="alert"></p>
        <p class="small">Signing out also clears your progress from this browser, so nobody else sees it. It stays in your account.</p>
        <p><button type="button" class="text" id="acct-del">Delete my account</button></p>`;
      $("#acct-out").onclick = async () => {
        working(true); say("Saving your latest work…", true);
        const ok = await flushAll();
        if (ok) return leave();
        working(false); say("Your latest work couldn't be saved online. If you sign out now, you lose it. Check your connection and try again.");
        const b = $("#acct-out"); b.textContent = "Try again";
        if (!$("#acct-force")) { b.insertAdjacentHTML("afterend", '<button type="button" id="acct-force">Sign out and lose it</button>'); $("#acct-force").onclick = leave; }
      };
      $("#acct-del").onclick = remove;
    }
    async function leave() { wipe(); try { await cloud.signOut(); } catch (e) { console.warn(e); } location.hash = ""; location.reload(); }
    function remove() {
      d.innerHTML = `${closeX}<h2 id="acct-h">Delete your account?</h2><p>This deletes your account and everything saved online for DS Gym and DS Arena. It can't be undone. The progress in this browser stays here.</p>
        <form><label for="acct-p">Your password</label><input id="acct-p" type="password" autocomplete="current-password" required><p class="say" role="alert"></p>
        <p class="row"><button class="danger" type="submit">Delete my account</button><button type="button" id="acct-keep">Keep it</button></p></form>`;
      $("#acct-p").focus();
      $("#acct-keep").onclick = home;
      $("form").onsubmit = async (ev) => {
        ev.preventDefault(); say(""); working(true);
        if (busy) await busy;
        const uid = user.uid;
        clearTimeout(timer);
        try { await cloud.erase($("#acct-p").value, Object.keys(SITES)); } catch (e) { say(wrong(e)); working(false); return; }
        for (const n of Object.keys(SITES)) { const s = peek(n); if (s.owner !== uid) continue; delete s.owner; delete s.at; delete s.d; if (n === site) write(); else localStorage.setItem(SITES[n].key, JSON.stringify(s)); }
        user = null; show("out"); d.close();
      };
    }
    if (!user) form(false); else next();
  }

  return { attach, stamp, button, note, turnedIn, trim, loadGrades, get enabled() { return enabled; }, get signedIn() { return !!(user && user.emailVerified); }, get grades() { return book; }, get stopped() { return stopped; }, _test: { merge, take, trim, pack } };
})();
if (typeof module === "object") module.exports = Account;

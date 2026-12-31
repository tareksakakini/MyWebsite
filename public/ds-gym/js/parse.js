/* Turns a chapter's Markdown file (content/chapterNN.md) into lessons and exercises.
   Works in the browser and in Node (tools/verify.js uses it). Format: see README.md. */
(function (root) {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- inline markdown ---------- */
  function inline(text) {
    const codes = [];
    let s = String(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = esc(s)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/&lt;(\/?)(sub|sup|kbd|br)&gt;/g, "<$1$2>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, k) => `<code>${esc(codes[+k])}</code>`);
  }

  /* ---------- pseudocode highlighting ---------- */
  const PSEUDO_KW = /\b(algorithm|function|procedure|for|each|in|from|to|downto|while|do|if|then|else|elif|return|and|or|not|repeat|until|break|new|null|None|true|false|True|False)\b/g;
  function pseudo(code) {
    return code.split("\n").map((line) => {
      const cm = line.indexOf("//");
      let body = cm >= 0 ? line.slice(0, cm) : line;
      const comment = cm >= 0 ? line.slice(cm) : "";
      // Highlight outside "quoted text" only.
      body = body.split(/("[^"]*")/).map((part, k) => k % 2
        ? `<span class="ps-str">${esc(part)}</span>`
        : esc(part)
          .replace(/\b([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+|[A-Z]{3,}[A-Z0-9]*)\b/g, '<span class="ps-name">$1</span>')
          .replace(PSEUDO_KW, '<span class="ps-kw">$1</span>')
          .replace(/←/g, '<span class="ps-op">←</span>')).join("");
      return body + (comment ? `<span class="ps-cm">${esc(comment)}</span>` : "");
    }).join("\n");
  }

  /* ---------- block markdown ---------- */
  // tokens: {type:"line", text} | {type:"fence", lang, body}
  function blocks(tokens) {
    let html = "";
    let i = 0;
    const isBlank = (t) => t.type === "line" && !t.text.trim();
    while (i < tokens.length) {
      const t = tokens[i];
      if (t.type === "fence") {
        html += fenceHtml(t);
        i++;
        continue;
      }
      const line = t.text;
      if (!line.trim()) { i++; continue; }

      const call = line.match(/^:::\s*(\w+)\s*(.*)$/);
      if (call) {
        const inner = [];
        i++;
        while (i < tokens.length && !(tokens[i].type === "line" && /^:::\s*$/.test(tokens[i].text))) inner.push(tokens[i++]);
        i++;
        const title = call[2] ? `<div class="callout-t">${inline(call[2])}</div>` : "";
        html += `<div class="callout ${esc(call[1])}">${title}${blocks(inner)}</div>`;
        continue;
      }
      const h = line.match(/^(#{4,6})\s+(.*)$/);
      if (h) { html += `<h4>${inline(h[2])}</h4>`; i++; continue; }

      if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
        const ordered = /^\s*\d+\.\s+/.test(line);
        const items = [];
        while (i < tokens.length && tokens[i].type === "line" && tokens[i].text.trim()) {
          const l = tokens[i].text;
          const m = l.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
          if (m) items.push(m[1]);
          else if (items.length) items[items.length - 1] += " " + l.trim();
          i++;
        }
        const tag = ordered ? "ol" : "ul";
        html += `<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`;
        continue;
      }
      if (/^\s*\|/.test(line)) {
        const rows = [];
        while (i < tokens.length && tokens[i].type === "line" && /^\s*\|/.test(tokens[i].text)) rows.push(tokens[i++].text);
        // Cells split on |, except an escaped \| (for a literal | inside a cell, like `a \| b`).
        const cells = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
        const body = rows.filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
        const [head, ...rest] = body;
        html += `<div class="tablewrap"><table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rest
          .map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`;
        continue;
      }
      if (/^\s*</.test(line)) {
        const raw = [];
        while (i < tokens.length && tokens[i].type === "line" && tokens[i].text.trim()) raw.push(tokens[i++].text);
        html += raw.join("\n");
        continue;
      }
      const para = [];
      while (i < tokens.length && tokens[i].type === "line" && tokens[i].text.trim() && !/^:::/.test(tokens[i].text) && !/^\s*([-*]|\d+\.)\s+/.test(tokens[i].text) && !/^\s*\|/.test(tokens[i].text)) {
        para.push(tokens[i++].text.trim());
      }
      if (para.length) html += `<p>${inline(para.join(" "))}</p>`;
      else i++;
    }
    return html;
  }

  function fenceHtml(t) {
    const lang = (t.lang || "").toLowerCase();
    if (lang === "pseudo") return `<pre class="pseudo">${pseudo(t.body)}</pre>`;
    if (lang === "java") return `<pre class="code java" data-code="${esc(t.body)}">${esc(t.body)}</pre>`;
    if (lang === "output" || lang === "out") return `<pre class="code out">${esc(t.body)}</pre>`;
    return `<pre class="code">${esc(t.body)}</pre>`;
  }

  const md = (text) => blocks(tokenize(String(text).split("\n")));

  function tokenize(lines) {
    const toks = [];
    for (let i = 0; i < lines.length; i++) {
      const f = lines[i].match(/^```\s*([\w-]*)\s*$/);
      if (f) {
        const body = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i++]);
        toks.push({ type: "fence", lang: f[1], body: body.join("\n") });
        continue;
      }
      toks.push({ type: "line", text: lines[i] });
    }
    return toks;
  }

  /* ---------- chapter structure ---------- */
  const META_KEYS = new Set(["id", "viz", "timeout", "trace", "allow"]);
  const SPECIAL_FENCES = new Set(["starter", "solution", "chart"]);

  function parseChapter(text) {
    const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
    const meta = {};
    let start = 0;
    if (lines[0] && lines[0].trim() === "---") {
      start = 1;
      while (start < lines.length && lines[start].trim() !== "---") {
        const m = lines[start].match(/^(\w+):\s*(.*)$/);
        if (m) meta[m[1]] = m[2].trim();
        start++;
      }
      start++;
    }
    const toks = tokenize(lines.slice(start));
    const chapter = { ...meta, n: Number(meta.chapter), intro: [], lessons: [] };
    let lesson = null, ex = null, part = null, metaMode = false;

    const target = () => (part ? part.text : ex ? ex.body : lesson ? lesson.intro : chapter.intro);

    for (const t of toks) {
      if (t.type === "line") {
        const h = t.text.match(/^(#{1,3})\s+(.*)$/);
        if (h) {
          const level = h[1].length, title = h[2].trim();
          metaMode = false;
          if (level === 1) {
            lesson = { title: title.replace(/^Lesson:\s*/i, ""), intro: [], exercises: [] };
            chapter.lessons.push(lesson);
            ex = part = null;
          } else if (level === 2) {
            const kind = /^Quiz:/i.test(title) ? "quiz" : "code";
            ex = { kind, title: title.replace(/^(Exercise|Quiz):\s*/i, ""), meta: {}, body: [], steps: [], questions: [], starter: "", solution: "", chart: "" };
            if (!lesson) throw new Error(`"${title}" appears before any "# Lesson:" heading`);
            lesson.exercises.push(ex);
            part = null;
            metaMode = true;
          } else {
            if (!ex) throw new Error(`"${title}" appears before any "## Exercise:" heading`);
            if (/^Question/i.test(title)) {
              part = { text: [], options: [], explain: [] };
              ex.questions.push(part);
            } else {
              part = { text: [], hint: null, test: "" };
              ex.steps.push(part);
            }
            metaMode = false;
          }
          continue;
        }
        if (metaMode) {
          const m = t.text.match(/^(\w+):\s*(.+)$/);
          if (m && META_KEYS.has(m[1])) { ex.meta[m[1]] = m[2].trim(); continue; }
          if (!t.text.trim()) continue;
          metaMode = false;
        }
        if (part && part.options) {
          const o = t.text.match(/^\s*-\s*\[( |x|X)\]\s+(.*)$/);
          if (o) { part.options.push({ text: o[2], correct: o[1] !== " " }); continue; }
          const q = t.text.match(/^\s*>\s?(.*)$/);
          if (q) { part.explain.push({ type: "line", text: q[1] }); continue; }
        }
        target().push(t);
      } else {
        metaMode = false;
        if (ex && SPECIAL_FENCES.has(t.lang)) { ex[t.lang] = t.body; continue; }
        if (part && t.lang === "hint") { part.hint = t.body; continue; }
        if (part && t.lang === "test") { part.test = t.body; continue; }
        target().push(t);
      }
    }

    // Render prose to HTML and tidy up.
    chapter.introHtml = blocks(chapter.intro);
    chapter.lessons.forEach((l, li) => {
      l.introHtml = blocks(l.intro);
      l.exercises.forEach((e, ei) => {
        e.id = e.meta.id || `c${chapter.n}-l${li + 1}-e${ei + 1}`;
        e.viz = e.meta.viz || "";
        e.trace = e.meta.trace || "";
        e.timeout = e.meta.timeout ? Number(e.meta.timeout) : 0;
        e.allow = e.meta.allow || "";
        e.bodyHtml = blocks(e.body);
        e.steps = e.steps.map((s) => ({ html: blocks(s.text), hint: s.hint ? md(s.hint) : "", test: s.test || "pass" }));
        e.questions = e.questions.map((q) => ({ html: blocks(q.text), options: q.options.map((o) => ({ html: inline(o.text), correct: o.correct })), explain: blocks(q.explain) }));
        e.starter = e.starter.replace(/\s+$/, "") + "\n";
        e.solution = e.solution.replace(/\s+$/, "") + "\n";
        delete e.body;
        delete e.meta;
      });
      delete l.intro;
    });
    delete chapter.intro;
    return chapter;
  }

  const api = { parseChapter, md, inline };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Parse = api;
})(typeof self !== "undefined" ? self : this);

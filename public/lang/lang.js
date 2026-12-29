// Languages. The page is written in English; this swaps in the visitor's language from /lang/<code>.json.
// Which language: what the visitor picked, else their phone's language, else the language of their country.
// Text inside translate="no" is left alone.
(() => {
  const LANGS = {
    en: ["English", "EN", ""], zh: ["简体中文", "简体", "Chinese, Simplified"], "zh-TW": ["繁體中文", "繁體", "Chinese, Traditional"], ja: ["日本語", "日本語", "Japanese"], ko: ["한국어", "한국어", "Korean"], vi: ["Tiếng Việt", "VI", "Vietnamese"],
    id: ["Bahasa Indonesia", "ID", "Indonesian"], th: ["ไทย", "ไทย", "Thai"], hi: ["हिन्दी", "हिन्दी", "Hindi"], ms: ["Bahasa Melayu", "MS", "Malay"], fil: ["Filipino", "FIL", ""], bn: ["বাংলা", "বাংলা", "Bengali"],
  };
  const BY_COUNTRY = {CN: "zh", TW: "zh-TW", HK: "zh-TW", MO: "zh-TW", JP: "ja", KR: "ko", VN: "vi", ID: "id", TH: "th", IN: "hi", MY: "ms", BN: "ms", PH: "fil", BD: "bn"};
  const SAVED = "wen:lang", COUNTRY = "wen:country", ATTRS = ["alt", "aria-label"], root = document.documentElement;
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: it lasts for this visit */ } };
  const known = (c) => (c && Object.hasOwn(LANGS, c) ? c : null);
  const match = (tag) => {
    const t = String(tag || "").toLowerCase(), short = t.split("-")[0];
    if (short === "zh") return /hant|tw|hk|mo/.test(t) ? "zh-TW" : "zh";
    return known({in: "id", tl: "fil"}[short] || short); // older phones say "in" and "tl"
  };

  let lang = "en", words = {}, turn = 0, list = null;
  const say = (text) => {
    if (words[text]) return words[text];
    const cat = /^The WEN cat: (.+)$/.exec(text);
    return cat && words["The WEN cat: {a}"] ? words["The WEN cat: {a}"].replace("{a}", say(cat[1])) : text;
  };
  const ready = new Promise((go) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go()));
  /** Every text on the page with its English, read once. */
  function texts() {
    const out = [], walk = document.createTreeWalker(document.body, 5, (n) => (n.nodeType === 1 && n.matches("[translate=no],script,code") ? 2 : 1));
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n.nodeType === 3) { if (n.data.trim()) out.push([n.data.trim(), (v) => { n.data = v; }]); }
      else for (const a of ATTRS) if (n.getAttribute(a)) out.push([n.getAttribute(a), (v) => n.setAttribute(a, v)]);
    }
    return out;
  }
  const show = () => root.classList.remove("lang-wait");
  async function use(code) {
    const mine = ++turn;
    let got = {};
    if (code !== "en") try {
      const res = await fetch(`/lang/${code}.json`);
      if (!res.ok) throw new Error(code);
      got = await res.json();
    } catch { if (mine === turn) show(); return; }
    await ready;
    if (mine !== turn) return;
    lang = code; words = got; list ??= texts();
    for (const [en, set] of list) set(say(en));
    root.lang = code === "zh" ? "zh-CN" : code;
    const b = document.querySelector("[data-lang-pick]");
    b.textContent = `🌐 ${LANGS[code][1]}`; b.setAttribute("aria-label", `Language: ${LANGS[code][0]}`);
    show();
  }

  function open(from) {
    const box = document.createElement("dialog");
    box.className = "langs"; box.setAttribute("aria-label", "Language");
    box.innerHTML = `<div><h3>Language</h3><button type="button" class="shut" aria-label="Close">✕</button><ul>${Object.entries(LANGS).map(([c, [own, , en]]) => `<li><button type="button" data-code="${c}" aria-pressed="${c === lang}"><span lang="${c}">${own}</span><small>${en}</small></button></li>`).join("")}</ul></div>`;
    box.onclick = (e) => { const c = e.target.closest("[data-code]")?.dataset.code; if (c) { write(SAVED, c); use(c); } if (c || e.target === box || e.target.closest(".shut")) box.close(); };
    box.onclose = () => { box.remove(); from.focus(); };
    document.body.append(box); box.showModal(); box.querySelector("[aria-pressed=true]").focus();
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-lang-pick]"); if (b) open(b); });

  function first() {
    const asked = match(new URLSearchParams(location.search).get("lang"));
    if (asked) write(SAVED, asked);
    const chosen = asked || known(read(SAVED));
    if (chosen) return chosen;
    for (const tag of navigator.languages || [navigator.language]) { const l = match(tag); if (l === "en") break; if (l) return l; }
    const country = read(COUNTRY);
    if (country) return BY_COUNTRY[country] || "en";
    fetch("/cdn-cgi/trace").then((r) => (r.ok ? r.text() : "")).then((t) => { // Cloudflare says which country this visit comes from
      const code = (/^loc=([A-Z]{2})$/m.exec(t) || [])[1];
      if (!code) return;
      write(COUNTRY, code);
      if (BY_COUNTRY[code] && !turn && !read(SAVED)) use(BY_COUNTRY[code]);
    }).catch(() => {});
    return "en";
  }
  const start = first();
  if (start !== "en") { root.classList.add("lang-wait"); setTimeout(show, 1500); use(start); }
  window.say = (text) => say(text);
})();

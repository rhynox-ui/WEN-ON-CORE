const links = window.WEN ?? {}, $ = (s, all) => all ? [...document.querySelectorAll(s)] : document.querySelector(s);
for (const a of $("[data-link]", true)) {
  const to = String(links[a.dataset.link] ?? "").trim();
  if (/^https:\/\//.test(to)) { a.href = to; a.target = "_blank"; a.rel = "noopener"; a.hidden = false; }
}
const ca = String(links.contract ?? "").trim();
if (/^0x[0-9a-fA-F]{40}$/.test(ca)) {
  $("#ca code").textContent = ca; $("#ca").hidden = false; $("#no-ca").hidden = true;
  $("#ca button").onclick = async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(ca); b.firstChild.data = say("Copied"); } catch { getSelection().selectAllChildren($("#ca code")); b.firstChild.data = say("Press and hold to copy"); }
    setTimeout(() => { b.firstChild.data = say("Copy"); }, 2500);
  };
}

// A quiet night sky behind the first screen. It stands still for people who turned motion off.
const sky = $("#sky"), g = sky.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)");
let stars = [], seen = true, last = 0;
function draw(t) {
  g.clearRect(0, 0, sky.width, sky.height);
  for (const s of stars) { g.globalAlpha = s.a * (still.matches ? 1 : 0.65 + 0.35 * Math.sin(t / s.v + s.p)); g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
}
function size() {
  const d = Math.min(devicePixelRatio || 1, 2), w = sky.clientWidth, h = sky.clientHeight;
  if (sky.width === Math.round(w * d) && sky.height === Math.round(h * d)) return;
  sky.width = Math.round(w * d); sky.height = Math.round(h * d);
  stars = Array.from({length: Math.min(170, Math.round(w * h / 6500))}, () => ({x: Math.random() * sky.width, y: Math.random() * sky.height, r: (0.4 + Math.random() ** 3 * 1.3) * d, a: 0.35 + Math.random() * 0.6, v: 700 + Math.random() * 1600, p: Math.random() * 7, c: Math.random() < 0.12 ? "#ffb35c" : "#fff"}));
  draw(0);
}
function tick(t) { if (!seen || still.matches || document.hidden) return; if (t - last > 60) { last = t; draw(t); } requestAnimationFrame(tick); }
size(); addEventListener("resize", size); requestAnimationFrame(tick);
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(tick); }).observe(sky);
document.addEventListener("visibilitychange", () => requestAnimationFrame(tick));

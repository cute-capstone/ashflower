/* 灰燼生花・共用元件（第一批）：香形滑桿、香形進度、長按外圈、蓋印 */
(() => {
const A = window.ASH; if (!A) return;
/* 1 香形滑桿：把目前位置寫進 --p，讓軌道分出「灰／香」 */
const rp = r => { const mn = +r.min || 0, mx = +r.max || 100; r.style.setProperty("--p", ((+r.value - mn) / (mx - mn || 1) * 100) + "%"); };
const allR = () => document.querySelectorAll("input[type=range]").forEach(rp);
document.addEventListener("input", e => { if (e.target.type === "range") rp(e.target); }, true);
document.addEventListener("change", e => { if (e.target.type === "range") rp(e.target); }, true);
allR(); addEventListener("load", allR);
// 程式改了 value 也跟上
const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
Object.defineProperty(HTMLInputElement.prototype, "value", { get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); if (this.type === "range") rp(this); }, configurable: true });
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) (n.matches("input[type=range]") ? [n] : n.querySelectorAll("input[type=range]")).forEach(rp); }))).observe(document.body, { childList: true, subtree: true });

/* 2 香形進度 */
function ip(el) { if (!el) return null; if (!el.querySelector(".ip-ash")) el.innerHTML = `<i class="ip-ash"></i><i class="ip-smoke"></i><i class="ip-ember"></i>`; el.classList.add("ip"); return el; }
function ipSet(el, i, n) { if (!el) return; ip(el); el.style.setProperty("--p", n > 0 ? Math.max(0, Math.min(1, i / n)) : 0); el.setAttribute("aria-valuenow", i); }

/* 4 長按外圈：value 0–1 */
const C = 232.5;
function holdSet(btn, v) { btn && btn.style.setProperty("--o", (C * (1 - Math.max(0, Math.min(1, v)))).toFixed(1)); }
function holdZone(btn, a, b) { btn && (btn.style.setProperty("--zd", `${(C * (b - a)).toFixed(1)} ${C}`), btn.style.setProperty("--zo", (-C * a).toFixed(1))); }

/* 5 蓋印 */
function stamp(host, opt = {}) {
  if (!host) return; const s = document.createElement("i"); s.className = "stamp";
  const t = (opt.text || "灰燼生花").split(""), ord = t.length === 4 ? [t[0], t[2], t[1], t[3]] : t; // 印文：右行先讀、由上而下
  s.innerHTML = ord.map(c => `<span>${c}</span>`).join("");
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  s.style.left = (opt.x ?? 82) + "%"; s.style.top = (opt.y ?? 30) + "%"; s.style.setProperty("--r", (opt.r ?? -6) + "deg");
  host.append(s); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add("on")));
  setTimeout(() => { const r = s.getBoundingClientRect(); A.burst && A.burst({ left: r.left, top: r.top, width: r.width, height: r.height }, 10, { sprite: "light", alpha: .18, size: 6 }); }, 280);
  if (opt.life) setTimeout(() => { s.style.opacity = 0; setTimeout(() => s.remove(), 400); }, opt.life);
  return s;
}
Object.assign(A, { ip, ipSet, holdSet, holdZone, stamp });
})();

/* ================= 第三批：專屬感 ================= */
(() => {
const A = window.ASH, RM = A.RM;
/* --- 四個聲音（程式合成、預設關）：點香／落灰／翻紙／蓋印 --- */
let AC = null, on = localStorage.getItem("ash.sound") === "1";
const ctx = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());
function noise(len, shape) { const c = ctx(), b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length); const s = c.createBufferSource(); s.buffer = b; return s; }
function chain(src, nodes, gain) { const c = ctx(), g = c.createGain(); g.gain.value = gain; let n = src; nodes.forEach(x => { n.connect(x); n = x; }); n.connect(g).connect(c.destination); src.start(); }
const filt = (type, f, q = .7) => { const x = ctx().createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
const SND = {
  light() { // 火柴擦過＋一點燃燒聲
    chain(noise(.18, t => Math.pow(1 - t, 2) * (t < .05 ? t / .05 : 1)), [filt("highpass", 2200), filt("peaking", 5200, 2)], .18);
    setTimeout(() => chain(noise(.6, t => Math.pow(Math.sin(Math.PI * t), 2) * (Math.random() < .03 ? 3 : .35)), [filt("bandpass", 1400, .5)], .06), 120);
  },
  ash() { chain(noise(.9, t => Math.pow(1 - t, 1.6) * Math.min(1, t * 12) * (.5 + .5 * Math.random())), [filt("lowpass", 3200), filt("highpass", 500)], .09); }, // 細沙落下
  paper() { chain(noise(.45, t => Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.3)), 2) * (.6 + .4 * Math.sin(t * 60))), [filt("bandpass", 2600, .6), filt("highpass", 700)], .07); },
  seal() { // 木頭悶聲＋紙
    const c = ctx(), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, c.currentTime); o.frequency.exponentialRampToValueAtTime(70, c.currentTime + .12);
    g.gain.setValueAtTime(.32, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .22); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .25);
    chain(noise(.08, t => 1 - t), [filt("bandpass", 900, 1)], .12);
  }
};
let last = {};
function sound(n) { if (!on || RM || !SND[n]) return; const now = performance.now(); if (now - (last[n] || 0) < 90) return; last[n] = now; try { SND[n](); } catch (e) {} }
// 聲音開關：左下香爐上方
const sb = document.createElement("button"); sb.className = "snd"; sb.type = "button";
const paint = () => { sb.setAttribute("aria-pressed", on); sb.setAttribute("aria-label", on ? "關閉聲音" : "開啟聲音"); sb.title = on ? "聲音：開" : "聲音：關"; sb.classList.toggle("on", on); };
sb.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10h3l4-3.5v11L8 14H5z"/><path class="w" d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7.5a6.5 6.5 0 0 1 0 9"/><path class="x" d="M16 10l4 4M20 10l-4 4"/></svg>`;
sb.addEventListener("click", () => { on = !on; localStorage.setItem("ash.sound", on ? "1" : "0"); localStorage.setItem("ash.paper", on ? "1" : "0"); paint(); if (on) sound("seal"); });
paint(); document.body.append(sb);
// 綁到全站的動作
const MAP = [[".hold", "light", "pointerdown"], [".cs", "ash", "click"], [".al-it", "ash", "click"], [".tl button,.card,.tf-flip,#tfFlip", "paper", "click"], [".tb-card,.tbo,[data-stamp]", "seal", "click"]];
MAP.forEach(([sel, n, ev]) => document.addEventListener(ev, e => { if (e.target.closest && e.target.closest(sel)) sound(n); }, true));
const st = A.stamp; A.stamp = (...a) => { setTimeout(() => sound("seal"), 120); return st(...a); };
A.sound = sound;

/* --- 換頁：灰粒落下 --- */
const pt = document.querySelector(".pt");
if (pt) {
  const g = document.createElement("canvas"); g.className = "pt-ash"; pt.prepend(g);
  let raf = 0;
  const fall = (x0, y0) => { cancelAnimationFrame(raf); const W = g.width = innerWidth, H = g.height = innerHeight, c = g.getContext("2d"), P = [];
    for (let i = 0; i < 420; i++) { const a = Math.random() * 6.28, r = Math.random() * 60; P.push({ x: x0 + Math.cos(a) * r, y: y0 + Math.sin(a) * r, vx: (Math.random() - .5) * 3.2, vy: -Math.random() * 2.2, s: Math.random() * 2.6 + .8, o: Math.random() * .5 + .45 }); }
    const t0 = performance.now(); (function f(t) { c.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .06; p.vx *= .985; p.x += p.vx; p.y += p.vy; c.fillStyle = `rgba(196,190,180,${p.o * Math.max(0, 1 - (t - t0) / 1400)})`; c.fillRect(p.x, p.y, p.s, p.s); }); if (t - t0 < 1400) raf = requestAnimationFrame(f); })(t0); };
  new MutationObserver(() => { if (pt.classList.contains("cover")) { fall(parseFloat(pt.style.getPropertyValue("--px")) || innerWidth / 2, parseFloat(pt.style.getPropertyValue("--py")) || innerHeight / 2); sound("ash"); } }).observe(pt, { attributes: true, attributeFilter: ["class"] });
}

/* --- 游標依手勢變形：可拖＝橫向煙圈、可長按＝虛線香圈 --- */
const cur = document.querySelector(".cur");
if (cur) {
  const DRAG = "input[type=range],#sieve,.wipe,#tubeStage,.cube-stage,#cubeStage,.bk,#dial,[data-drag]", HOLD = ".hold,[data-hold]";
  addEventListener("pointermove", e => { const t = e.target.closest ? e.target : null; if (!t) return;
    const h = t.closest(HOLD), d = !h && t.closest(DRAG); cur.classList.toggle("c-hold", !!h); cur.classList.toggle("c-drag", !!d); }, { passive: true });
}
})();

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
  s.innerHTML = (opt.text || "灰燼生花").split("").map(c => `<span>${c}</span>`).join("");
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  s.style.left = (opt.x ?? 82) + "%"; s.style.top = (opt.y ?? 30) + "%"; s.style.setProperty("--r", (opt.r ?? -6) + "deg");
  host.append(s); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add("on")));
  setTimeout(() => { const r = s.getBoundingClientRect(); A.burst && A.burst({ left: r.left, top: r.top, width: r.width, height: r.height }, 10, { sprite: "light", alpha: .18, size: 6 }); }, 280);
  if (opt.life) setTimeout(() => { s.style.opacity = 0; setTimeout(() => s.remove(), 400); }, opt.life);
  return s;
}
Object.assign(A, { ip, ipSet, holdSet, holdZone, stamp });
})();

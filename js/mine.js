/* 伍・淨化塊：你的那一塊（讀 js/incense.js 的灰量） */
(() => {
const cube = document.getElementById("mineCube"), st = document.getElementById("mineStats");
if (!cube) return;
const GC = { mazu: "#5fb3c2", caishen: "#d7b43e", yuelao: "#e6a9b5", wenchang: "#3aa08f" };
const GN = { mazu: "媽祖", caishen: "財神", yuelao: "月老", wenchang: "文昌帝君" };
cube.innerHTML = Array.from({ length: 7 }, (_, L) => `<div class="mc-layer">${"<i></i>".repeat(49)}<small>第 ${L + 1} 層</small></div>`).join("");
const cells = [...cube.querySelectorAll("i")];
let shown = 0;
function draw() {
  if (!window.INCENSE) return;
  const d = window.INCENSE.get(), n = d.cells;
  cells.forEach((c, i) => { c.style.opacity = ""; c.classList.toggle("on", i < n); c.classList.toggle("new", i < n && i >= shown && shown > 0); });
  // 最後一格（正在累積的那一格）用香頭色
  if (n < 343) { cells[n].classList.add("on", "new"); cells[n].style.opacity = Math.max(.3, d.grams % 1).toFixed(2); }
  shown = n;
  st.innerHTML = `<div><b>${d.grams.toFixed(2)}</b><span>公克香灰</span></div><div><b>${d.sticks}</b><span>炷香燒完</span></div><div><b>${(d.grams / 343 * 100).toFixed(2)}%</b><span>一塊淨化塊</span></div>`;
  const old = document.querySelector(".mine-slips"); if (old) old.remove();
  if (d.slips.length) st.insertAdjacentHTML("afterend", `<ul class="mine-slips">${d.slips.slice(0, 3).map(s => `<li style="--c:${GC[s.god]}"><b>${s.t}</b>${GN[s.god]}・${s.p.split("|").join("，")}</li>`).join("")}</ul>`);
}
document.getElementById("mineOpen").addEventListener("click", () => window.INCENSE && window.INCENSE.open());
if (window.INCENSE) draw(); else document.addEventListener("incense:ready", draw);
setInterval(draw, 3000);
})();

/* 陸・關於專題 */
(() => {
const { $, $$, DEITIES, burst } = window.ASH;
const SH = [["墨", "Ink", "未燃之前，一切靜默。", "#141312", "#cfc9bf"], ["炭", "Charcoal", "火的中心，心願被點燃。", "#2A2724", "#d9d3c9"], ["燼", "Ember", "將滅未滅，介於消逝與重生。", "#4A4540", "#ece8e1"],
  ["灰", "Ash", "完成使命，仍保有可能。", "#8B867E", "#141312"], ["霧", "Mist", "香煙繚繞，人與神的距離。", "#C4BEB4", "#141312"], ["白", "Bloom", "化為土壤，孕育新的花。", "#ECE8E1", "#141312"]];
const sp = $("#spec6");
sp.innerHTML = SH.map((s, i) => `<button class="s6${i === 3 ? " on" : ""}" style="--c:${s[3]};--t:${s[4]}"><span><span class="n">${s[0]}</span><br><span class="e">${s[1]}</span></span><span class="d">${s[2]}</span><span class="h">${s[3]}<em>點一下複製</em></span></button>`).join("");
$$(".s6", sp).forEach(b => b.addEventListener("click", () => {
  if (!b.classList.contains("on")) { $$(".s6", sp).forEach(x => x.classList.toggle("on", x === b)); return; }
  const hex = b.querySelector(".h").firstChild.textContent, em = b.querySelector(".h em");
  const ok = () => { em.textContent = "已複製"; setTimeout(() => em.textContent = "點一下複製", 1400); };
  try { navigator.clipboard.writeText(hex).then(ok, () => { em.textContent = hex; }); } catch (e) { em.textContent = hex; }
  burst(b, 16, { sprite: "light", alpha: .2 });
}));
$("#dc").innerHTML = DEITIES.map(d => `<div style="--c:${d.color}"><i></i><p style="margin:0"><b>${d.name}・${d.flower}</b><span>${d.color.toUpperCase()}</span></p></div>`).join("");

const wt = $("#wt"), big = $("#tyBig"), sc = $("#tyScale");
sc.innerHTML = [200, 300, 400, 600, 900].map(w => `<span style="font-weight:${w}" data-w="${w}">灰<small>${w}</small></span>`).join("");
const setW = v => { big.style.setProperty("--w", v); $("#wtV").textContent = v; $$("span", sc).forEach(s => s.classList.toggle("on", +s.dataset.w === +v)); };
wt.addEventListener("input", () => setW(wt.value)); $$("span", sc).forEach(s => { const f = () => { wt.value = s.dataset.w; setW(s.dataset.w); }; s.addEventListener("mouseenter", f); s.addEventListener("click", f); });
document.querySelectorAll("#nm button").forEach(b => b.addEventListener("click", () => { const on = !b.classList.contains("on"); document.querySelectorAll("#nm button").forEach(x => x.classList.remove("on")); b.classList.toggle("on", on); }));
setW(900);

const WK = [["品牌識別", "標誌、灰之六色、四神色與字體系統。", "index.html", "首頁"], ["主視覺海報", "燃燒中的「燼」字，香灰與火的質地。", "block.html", "淨化塊・圖庫"],
  ["四款神明禮盒", "封面神明線稿＋開盒立體紙景＋抽屜。", "block.html", "淨化塊"], ["香灰淨化塊", "7 cm 方塊，除味調濕，用後回歸土壤。", "block.html", "淨化塊"],
  ["驅蟲粉符包", "以臺灣傳統符咒為發想的包裝。", "block.html", "淨化塊"], ["神明圖鑑", "四神四花的線稿、符號與參拜知識。", "deities.html", "神明誌"], ["線上祈願", "從淨心到化灰的八步互動儀式。", "pray.html", "祈願殿"]];
$("#wk").innerHTML = WK.map((w, i) => `<a href="${w[2]}" class="reveal"><small>0${i + 1}</small><b>${w[0]}</b><p>${w[1]}</p><em>看 ${w[3]} →</em></a>`).join("");
$$("#wk a").forEach(a => window.ASH.observe(a));
})();

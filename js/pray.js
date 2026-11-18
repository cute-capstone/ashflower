/* 參・祈願殿：淨心 → 擇神 → 許願 → 點香 → 擲筊 → 求籤 → 解籤 → 化灰 */
(() => {
const { $, $$, RM, clamp, DEITIES, spawn, burst } = window.ASH;

const POEMS = {
mazu:[["海上明燈","風起自有歸航時|雲散終見月光明|心若安然隨處好|前方自有指引燈","先安定自己的心，一步一步走向光亮。"],
["風平浪靜","暫時風浪不須驚|靜待潮平海自清|一念安穩心有定|花開仍是好光景","困難終將過去，給自己一點時間，事情會逐漸明朗。"],
["安然生花","不求一路無風雨|只願心中有晴天|一縷清香寄平安|靜待新芽破土間","照顧好自己，就是迎向新開始的力量。"],
["曙光初現","暗夜將盡曉光來|心中所盼莫疑猜|步步踏實向前走|好事終會入門來","迎來轉機——別忘了，你仍然可以重新出發。"],
["守候花開","花有花期莫心急|潮有潮汐自有時|願將煩憂交清風|靜看希望長成詩","不必催促每一件事，讓希望慢慢成形。"],
["一路有光","漫漫長路不孤單|一點微光照心間|只要初心仍未改|終能走過萬重山","即使步伐很慢，也值得肯定自己。"],
["雨後新晴","細雨洗去舊塵埃|新枝含露待春來|昨日憂愁隨水去|今朝仍可再花開","過去的陰霾，不會定義你的明天。"],
["福至心安","心安便是好時節|平凡日子也成詩|珍惜身邊微小福|日日皆有新花枝","留心生活中的小小美好。"]],
caishen:[["財源漸進","一分耕耘一分收|積少成多自有秋|莫羨他人花滿樹|自家枝上果盈稠","穩健耕耘、細心理財，讓成果逐步累積。"],
["事業開展","前路雖長莫畏難|躬身實幹路自寬|機會常藏尋常處|一朝把握見新天","保持準備，遇見機會時勇敢踏出一步。"],
["小財成豐","點滴積蓄聚成河|不急不躁好收穫|今日種下勤儉種|他日枝頭果實多","每一次踏實的選擇，都在為未來打底。"],
["財路漸明","迷霧散去見前程|細理收支心自明|守住初心勤規劃|財來更要惜財情","做好規劃、量入為出，讓努力更有方向。"],
["努力有成","付出未必即時收|根深方能枝葉稠|莫把今日微光小|明日也許滿山秋","成果需要時間，請繼續相信自己的累積。"],
["貴在把握","良機來時莫怯步|細看方向再啟程|心有準備手有力|自能開出滿枝春","想清楚方向後，踏實行動就是好開始。"],
["豐足有餘","倉有餘糧心有光|手留餘裕路更長|懂得珍惜與分享|福氣常在日常旁","珍惜所得，也把善意分享給身邊的人。"],
["花開有果","春種一粒希望籽|秋收滿園努力果|願你腳下皆有路|所行之處漸豐碩","把願望化成計畫，讓每一步都靠近目標。"]],
wenchang:[["勤學有成","書山不怕路迢迢|日日勤耕自有招|莫問花開何日到|心中有學筆生毫","每天前進一點，知識會慢慢長成力量。"],
["沉心致遠","雜念如煙隨風散|一字一句細心看|今日多添一分懂|明朝落筆自心安","把注意力放回眼前的一小步。"],
["思路漸明","難題暫擱莫心慌|換個角度見新章|思緒沉澱雲自散|靈光一現有方向","休息、整理，再用新的角度思考。"],
["下筆有神","胸有累積筆有光|千思萬緒化文章|不求一字驚天地|但願真心落紙上","相信自己的準備，將想法一步步寫出來。"],
["日日精進","今日比昨日更明|一點一滴皆有成|不因慢步輕自己|長路終由腳下行","不必和別人比較，自己的成長同樣珍貴。"],
["考場從容","平日所學藏心間|臨場先把呼吸安|看清題意從容答|一筆一畫寫心安","先深呼吸、看清題目，再展現平日所學。"],
["求知有光","一頁翻開一片天|一問深究一寸前|求知不止於答案|沿途風景亦成篇","每一次提問，都能帶你走向新的理解。"],
["夢想發芽","心中有夢便播種|手裡有書勤耕耘|莫愁花期尚未至|你的春天正成形","持續準備，你正在靠近想去的地方。"]],
yuelao:[["良緣將近","緣分未必急著來|真心值得細心待|當你學會愛自己|花開也有相逢時","先好好照顧自己，也為新的相遇留一扇窗。"],
["雙花相映","一花獨放有清香|兩心相惜更悠長|不求朝夕皆如願|只願真誠共暖陽","好的關係需要真誠，也需要彼此理解。"],
["緣起於心","不必刻意追風去|做好自己待花期|真心自有相逢處|緣來惜緣莫遲疑","不必勉強迎合，真實的自己值得被看見。"],
["情意相通","心中有話慢慢說|不讓猜疑結成鎖|若能傾聽也理解|平凡日子亦如歌","多一分聆聽與理解，關係就多一分溫度。"],
["先愛自己","不因孤單折花枝|不為迎合改初心|當你心中春意暖|自有清香識你人","不必為了被愛而失去自己。"],
["舊結漸解","往事如煙不必留|心寬方可納新秋|願把遺憾化成土|養出溫柔再回眸","讓過去成為養分，而不是困住自己的理由。"],
["相伴成長","好的情意如花園|需要真心日日添|你願聆聽我願懂|並肩走過四季天","長久的陪伴，來自一次次真心的照顧。"],
["希望有約","緣深緣淺皆成課|聚散來去莫蹉跎|願你仍信真心在|花開之日遇溫柔","不論此刻如何，都值得期待溫柔的相遇。"]]
};
const TOPICS = { mazu: ["平安", "健康", "出行", "家庭"], caishen: ["財運", "事業", "工作", "收穫"], yuelao: ["姻緣", "感情", "人際", "家人"], wenchang: ["考試", "學業", "靈感", "求職"] };
const NUM = n => { const d = "零一二三四五六七八九"; if (n <= 10) return n === 10 ? "十" : d[n]; if (n < 20) return "十" + d[n % 10]; return d[Math.floor(n / 10)] + "十" + (n % 10 ? d[n % 10] : ""); };
const ORDER = ["mazu", "caishen", "wenchang", "yuelao"];

/* ---------- 狀態 ---------- */
const S = { step: 0, god: -1, topic: "", name: "", text: "", poem: null, no: 1 };
const scenes = $$(".scene"), rite = $$("#rite li");
function go(n) {
  S.step = n;
  scenes.forEach(s => s.classList.toggle("on", +s.dataset.s === n));
  rite.forEach((li, i) => { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); });
  const sh = $("#shrine"); if (sh.getBoundingClientRect().top < -40) sh.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  ENTER[n] && ENTER[n]();
}
rite.forEach((li, i) => li.addEventListener("click", () => { if (i < S.step) go(i); }));
const deity = () => DEITIES[S.god] || DEITIES[0];
const setColor = () => document.documentElement.style.setProperty("--accent", deity().color);

/* ---------- 0 淨心 ---------- */
const brCore = $("#brCore"), brTxt = $("#brTxt"), brN = $("#brN");
let breathing = false;
$("#breathGo").addEventListener("click", async () => {
  if (breathing) return; breathing = true; $("#breathGo").disabled = true;
  const r = $("#breath").getBoundingClientRect();
  for (let i = 1; i <= 2; i++) {
    brTxt.textContent = "吸氣"; brCore.style.setProperty("--b", 1.25);
    for (let k = 0; k < 6; k++) setTimeout(() => spawn(r.left + r.width / 2 + (Math.random() - .5) * 60, r.top + r.height * .75, { vy: -.8, size: 16, life: 200, alpha: .25 }), k * 400);
    await wait(RM ? 500 : 2600);
    brTxt.textContent = "吐氣"; brCore.style.setProperty("--b", .55);
    await wait(RM ? 500 : 2600);
    brN.textContent = `${i} / 2`;
  }
  brTxt.textContent = "心靜了"; await wait(600); go(1);
});
$("#breathSkip").addEventListener("click", () => go(1));
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 1 擇神 ---------- */
const gods = $("#gods"), godNext = $("#godNext");
ORDER.forEach(id => {
  const i = DEITIES.findIndex(d => d.id === id), d = DEITIES[i];
  const b = document.createElement("button"); b.className = "god"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
  b.style.setProperty("--c", d.color); b.dataset.i = i;
  b.innerHTML = `<img class="g-f" src="assets/flower-${d.id}.png" alt=""><img class="g-d" src="assets/deity-${d.id}.png" alt=""><span>${d.short}</span><strong>${d.name}</strong><em>${d.duty}</em>`;
  b.addEventListener("click", () => pickGod(i));
  b.addEventListener("dblclick", () => { pickGod(i); go(2); });
  gods.append(b);
});
function pickGod(i) {
  S.god = i; setColor();
  $$(".god", gods).forEach(b => b.setAttribute("aria-checked", +b.dataset.i === i));
  godNext.disabled = false; godNext.textContent = `就是${deity().name}了 →`;
  const hint = $(".pick-hint"); if (hint) hint.textContent = "再按右邊按鈕，前往許願";
  if (S.step === 1) { const r = godNext.getBoundingClientRect(); if (r.bottom > innerHeight - 20) godNext.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" }); }
  burst($(`.god[data-i="${i}"]`, gods), 18, { sprite: "light", alpha: .25 });
}
godNext.addEventListener("click", () => go(2));
const qd = new URLSearchParams(location.search).get("d") || location.hash.slice(1);
if (qd) { const i = DEITIES.findIndex(d => d.id === qd); if (i > -1) pickGod(i); }

/* ---------- 2 許願 ---------- */
const topics = $("#topics"), ppBody = $("#ppBody");
function buildTopics() {
  const list = TOPICS[deity().id]; if (!list.includes(S.topic)) S.topic = list[0];
  topics.innerHTML = list.map(t => `<button type="button" class="${t === S.topic ? "on" : ""}">${t}</button>`).join("");
  $$("button", topics).forEach(b => b.addEventListener("click", () => { S.topic = b.textContent; buildTopics(); paper(); }));
}
function paper() {
  S.name = $("#wName").value.trim(); S.text = $("#wText").value.trim();
  ppBody.innerHTML = `信眾 ${esc(S.name || "某某")}<br>敬稟 <b>${deity().name}</b><br>祈求 ${S.topic}<br>${esc(S.text || "願所行皆順，所念皆安")}`;
}
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
$("#wName").addEventListener("input", paper); $("#wText").addEventListener("input", paper);
$("#wishNext").addEventListener("click", () => { paper(); burst($("#paper"), 30, { sprite: "light", alpha: .3 }); go(3); });

/* ---------- 3 點香 ---------- */
const altar = $("#altar3"), sticks3 = $$("#hand .ic"), lightBtn = $("#lightBtn"), bowBtn = $("#bowBtn");
let lit = 0, bows = 0, smokeOn = false;
function holdButton(btn, dur, onProg, onDone) {
  let t0 = 0, p = 0, raf = 0, pressing = false, done = false;
  const fg = btn.querySelector(".hold-fg");
  const loop = now => {
    if (done) return;
    if (pressing) p = clamp((now - t0) / dur, 0, 1); else p = Math.max(0, p - .02);
    fg.style.setProperty("--o", 232.5 * (1 - p)); onProg(p, pressing);
    if (p >= 1) { done = true; btn.classList.remove("pressing"); onDone(); return; }
    if (pressing || p > 0) raf = requestAnimationFrame(loop); else raf = 0;
  };
  const down = e => { if (done || btn.disabled) return; e.preventDefault(); pressing = true; btn.classList.add("pressing"); t0 = performance.now() - p * dur; if (!raf) raf = requestAnimationFrame(loop); };
  const up = () => { pressing = false; btn.classList.remove("pressing"); };
  btn.addEventListener("pointerdown", down); addEventListener("pointerup", up); btn.addEventListener("pointerleave", up);
  btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
  btn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") up(); });
  return { reset() { done = false; p = 0; fg.style.setProperty("--o", 232.5); } };
}
const lightHold = holdButton(lightBtn, 3000, (p, pressing) => {
  altar.classList.toggle("near", pressing || p > 0);
  const n = Math.floor(p * 3.2); sticks3.forEach((s, i) => s.classList.toggle("lit", i < n || lit > i));
  if (pressing && Math.random() < .5) { const f = $(".flame", altar).getBoundingClientRect(); spawn(f.left + 6, f.top, { sprite: "fire", size: 5, life: 50, alpha: .5, vy: -1.2 }); }
}, () => {
  lit = 3; sticks3.forEach(s => s.classList.add("lit"));
  altar.classList.remove("near"); altar.classList.add("lit");
  lightBtn.hidden = true; bowBtn.hidden = false; bowBtn.focus();
  $("#incT").innerHTML = `香已點燃，<br><strong>向${deity().name}三拜。</strong>`;
  $("#incP").textContent = "雙手持香舉至眉間，每按一次「拜」，就彎身一拜。";
  smokeOn = true; smokeLoop();
});
function smokeLoop() {
  if (!smokeOn) return;
  if (S.step === 3 && !RM) sticks3.forEach(s => { if (Math.random() < .35) { const r = s.querySelector("b").getBoundingClientRect(); spawn(r.left + 3, r.top, { size: 5, vy: -.7, spread: .15, life: 260, alpha: .35, grow: .12 }); } });
  requestAnimationFrame(smokeLoop);
}
bowBtn.addEventListener("click", () => {
  if (bows >= 3) return; bows++; $("#bowN").textContent = bows;
  const hand = $("#hand"); hand.style.setProperty("--bow", "14deg"); setTimeout(() => hand.style.setProperty("--bow", "0deg"), 520);
  if (bows === 3) {
    bowBtn.disabled = true;
    setTimeout(() => { altar.classList.add("planted"); $("#incT").innerHTML = `插香入爐，<br><strong>心願已經送出。</strong>`; $("#incP").textContent = "香煙會把你的話慢慢帶上去。接著，擲筊請示神明。"; }, 700);
    setTimeout(() => go(4), 3000);
  }
});

/* ---------- 4 擲筊 ---------- */
const j1 = $("#j1"), j2 = $("#j2"), jRes = $("#jiaoRes"), jCnt = $("#jiaoCnt"), tossBtn = $("#tossBtn"), tossNext = $("#tossNext");
let tosses = 0, fails = 0, tossing = false;
const R = { holy: ["聖筊", "神明應允，可以求籤了。"], laugh: ["笑筊", "神明笑而不答，也許問題還能再想清楚一點。"], yin: ["陰筊", "神明暫不同意，靜下心，再誠心問一次。"] };
tossBtn.addEventListener("click", () => {
  if (tossing) return; tossing = true; tossBtn.disabled = true; tosses++;
  jRes.classList.remove("show", "holy");
  let r = Math.random(), res = r < .5 ? "holy" : r < .75 ? "laugh" : "yin";
  if (fails >= 2) res = "holy";
  const ups = res === "holy" ? (Math.random() < .5 ? [1, 0] : [0, 1]) : res === "laugh" ? [1, 1] : [0, 0];
  [j1, j2].forEach((j, k) => {
    j.classList.remove("toss", "up"); void j.offsetWidth;
    const s = k ? -1 : 1;
    j.style.setProperty("--r1", s * (300 + Math.random() * 240) + "deg"); j.style.setProperty("--r2", s * (620 + Math.random() * 200) + "deg");
    j.style.setProperty("--r3", s * (680 + Math.random() * 60) + "deg"); j.style.setProperty("--r4", s * (700 + Math.random() * 40) + "deg");
    j.classList.add("toss"); setTimeout(() => j.classList.toggle("up", !!ups[k]), 600);
  });
  setTimeout(() => {
    const f = $("#floor").getBoundingClientRect(); burst({ left: f.left + f.width * .2, top: f.bottom - 120, width: f.width * .6, height: 60 }, 24, { sprite: "dark", alpha: .25, vy: -.3 });
    jRes.innerHTML = `<b>${R[res][0]}</b><span>${R[res][1]}</span>`; jRes.classList.add("show"); jRes.classList.toggle("holy", res === "holy");
    jCnt.textContent = `第 ${NUM(tosses)} 擲`;
    if (res === "holy") { tossBtn.hidden = true; tossNext.hidden = false; tossNext.focus(); } else { fails++; tossBtn.disabled = false; tossBtn.textContent = "再擲一次"; }
    tossing = false;
  }, RM ? 200 : 1300);
});
tossNext.addEventListener("click", () => go(5));

/* ---------- 5 求籤 ---------- */
const stage = $("#tubeStage"), tube = $("#tube"), sticksBox = $("#sticks"), bar = $("#shakeBar"), takeBtn = $("#takeBtn"), fallen = $("#fallen");
for (let i = 0; i < 22; i++) { const s = document.createElement("i"); s.style.setProperty("--x", (2 + i * 4.3) + "%"); s.style.setProperty("--h", (232 + Math.random() * 46) + "px"); s.style.setProperty("--a", ((i / 21 - .5) * 16 + (Math.random() - .5) * 4) + "deg"); sticksBox.append(s); }
const stickEls = $$("i", sticksBox);
let energy = 0, shaken = false, rot = 0, drag = null, lastShake = 0;
function addEnergy(v) {
  if (shaken || S.step !== 5) return;
  energy = clamp(energy + v, 0, 100); bar.style.width = energy + "%";
  stickEls.forEach(s => s.style.setProperty("--j", (-Math.random() * v * .9) + "px"));
  const now = performance.now();
  if (now - lastShake > 90) { lastShake = now; const r = tube.getBoundingClientRect(); spawn(r.left + r.width / 2 + (Math.random() - .5) * 60, r.top + 10, { sprite: "dark", size: 6, life: 80, alpha: .3, vy: -.4, spread: 1 }); }
  if (energy >= 100) dropStick();
}
function dropStick() {
  shaken = true; tube.style.setProperty("--rot", "-8deg");
  const pick = stickEls[Math.floor(Math.random() * stickEls.length)]; pick.classList.add("rise");
  const pool = POEMS[deity().id], n = Math.floor(Math.random() * pool.length);
  S.poem = pool[n]; S.no = ORDER.indexOf(deity().id) * 8 + n + 1;
  $("#fallenNo").textContent = `第 ${NUM(S.no)} 籤`;
  setTimeout(() => { pick.style.opacity = 0; fallen.classList.add("drop"); tube.style.setProperty("--rot", "0deg"); }, 900);
  setTimeout(() => { const f = fallen.getBoundingClientRect(); burst(f, 20, { sprite: "dark", alpha: .3, vy: -.4 }); takeBtn.hidden = false; $("#shakeBtn").hidden = true; takeBtn.focus(); }, 1900);
}
stage.addEventListener("pointerdown", e => { drag = { x: e.clientX }; stage.setPointerCapture(e.pointerId); stage.style.cursor = "grabbing"; });
stage.addEventListener("pointermove", e => {
  if (!drag || shaken) return; const dx = e.clientX - drag.x; drag.x = e.clientX;
  rot = clamp(rot + dx * .35, -18, 18); tube.style.setProperty("--rot", rot.toFixed(1) + "deg"); addEnergy(Math.abs(dx) * .18);
});
const endDrag = () => { drag = null; stage.style.cursor = ""; if (!shaken) { rot = 0; tube.style.setProperty("--rot", "0deg"); } };
stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);
$("#shakeBtn").addEventListener("click", () => {
  if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === "function") DeviceMotionEvent.requestPermission().catch(() => {});
  let k = 0; const t = setInterval(() => { tube.style.setProperty("--rot", (k % 2 ? 12 : -12) + "deg"); addEnergy(9); if (++k > 13 || shaken) clearInterval(t); }, 120);
});
addEventListener("devicemotion", e => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return; const m = Math.abs(a.x || 0); if (m > 6) { tube.style.setProperty("--rot", clamp(a.x * 2, -16, 16) + "deg"); addEnergy(m * .4); } });
takeBtn.addEventListener("click", () => go(6));

/* ---------- 6 解籤 ---------- */
function fillSlip() {
  const d = deity(), [title, poem, exp] = S.poem || POEMS[d.id][0];
  $("#slNo").textContent = `第 ${NUM(S.no)} 籤`; $("#slTitle").textContent = title;
  $("#slDeity").textContent = `${d.name}・祈求${S.topic || "平安"}`; $("#slExp").textContent = exp;
  $("#slWish").textContent = S.text ? `你的心願：「${S.text}」` : "";
  $("#slFl").src = `assets/flower-${d.id}.png`; $("#slFlName").textContent = d.flower; $("#slFlMean").textContent = d.mean;
  $("#slip").style.setProperty("--c", d.color);
  const lines = poem.split("|"); let k = 0;
  $("#slPoem").innerHTML = lines.map(l => `<span class="col">${[...l].map(c => `<span style="transition-delay:${(k++ * .07 + .9).toFixed(2)}s">${c}</span>`).join("")}</span>`).join("");
  const slip = $("#slip"); slip.classList.remove("open"); void slip.offsetWidth;
  requestAnimationFrame(() => { slip.classList.add("open"); $$("#slPoem .col span").forEach(s => s.classList.add("v")); });
}
const flCache = {};
function slipData() {
  const d = deity(), [title, poem, exp] = S.poem || POEMS[d.id][0];
  return { no: NUM(S.no || 1), title, poem, explain: exp, wish: S.text, deity: d.name, topic: S.topic, flower: d.flower, mean: d.mean, color: d.color, id: d.id };
}
const flSrc = id => `assets/flower-${id}.png`;
if (window.preloadSlipFlower) ORDER.forEach(id => window.preloadSlipFlower(flSrc(id)));   // 預先載入，化灰時可直接用
function flowerImg(id) { return window.slipFlowerNow ? window.slipFlowerNow(flSrc(id)) : null; }
function drawSlip(g, w, h, noFlower) {
  if (window.drawSlipCard) { const sd = slipData(); window.drawSlipCard(g, w, h, sd, noFlower ? null : flowerImg(sd.id)); return; }
  drawSlipOld(g, w, h);
}
function drawSlipOld(g, w, h) {
  const d = deity(), [title, poem, exp] = S.poem || POEMS[d.id][0], u = w / 600;
  g.fillStyle = "#ece2cc"; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w * .9); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(120,90,50,.25)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(168,56,42,.55)"; g.lineWidth = 1.5 * u; g.strokeRect(22 * u, 22 * u, w - 44 * u, h - 44 * u); g.strokeRect(30 * u, 30 * u, w - 60 * u, h - 60 * u);
  g.fillStyle = "#a8382a"; g.textAlign = "center";
  g.font = `600 ${22 * u}px "Noto Serif TC",serif`; g.fillText("灰燼生花・祈願籤", w / 2, 82 * u);
  g.font = `900 ${40 * u}px "Noto Serif TC",serif`; g.fillText(`第 ${NUM(S.no)} 籤`, w / 2, 138 * u);
  g.fillStyle = "#2a1e16"; g.font = `900 ${50 * u}px "Noto Serif TC",serif`; g.fillText(title, w / 2, 214 * u);
  const lines = poem.split("|"); g.font = `400 ${34 * u}px "Noto Serif TC",serif`;
  lines.forEach((l, i) => { const x = w / 2 + (1.5 - i) * 72 * u; [...l].forEach((c, k) => g.fillText(c, x, (290 + k * 46) * u)); });
  g.fillStyle = "#5a4636"; g.font = `400 ${19 * u}px "Noto Sans TC",sans-serif`;
  wrap(g, exp, w / 2, 660 * u, w - 140 * u, 32 * u);
  g.fillStyle = d.color; g.font = `600 ${20 * u}px "Noto Serif TC",serif`; g.fillText(`${d.name}・${d.flower}｜${d.mean}`, w / 2, 790 * u);
  if (S.text) { g.fillStyle = "#6c5a48"; g.font = `300 ${17 * u}px "Noto Serif TC",serif`; g.fillText(`「${S.text}」`, w / 2, 836 * u); }
}
function wrap(g, t, x, y, maxW, lh) { let line = ""; for (const c of t) { if (g.measureText(line + c).width > maxW) { g.fillText(line, x, y); y += lh; line = c; } else line += c; } g.fillText(line, x, y); }
$("#saveSlip").addEventListener("click", () => {
  const sd = slipData();
  window.openSlipShare({
    filename: `灰燼生花_祈願籤_第${NUM(S.no)}籤_${sd.title}.png`,
    title: "灰燼生花・祈願籤",
    text: `我在「灰燼生花」向${sd.deity}求得第${sd.no}籤「${sd.title}」：${sd.poem.split("|").join("，")}。香灰化作花，願你也收到一份祝福。`,
    url: window.slipShareUrl("https://claude.ai/artifact/MuchKBn8rpimGojYSFGrTD"),
    draw: async withFlower => {
      const c = document.createElement("canvas"); c.width = 1200; c.height = 1800;
      if (window.loadSlipFonts) await window.loadSlipFonts(sd.title + sd.poem + sd.explain + (sd.wish || "") + sd.deity + sd.flower + sd.mean + (sd.topic || ""));
      const fl = withFlower ? await window.loadSlipFlower(flSrc(sd.id)) : null;
      window.drawSlipCard(c.getContext("2d"), 1200, 1800, sd, fl);
      return c;
    }
  });
});
$("#toBurn").addEventListener("click", () => go(7));


/* ---------- 7 化灰：逐像素燃燒 ---------- */
const bcv = $("#burnCv"), bg = bcv.getContext("2d"), BW = 240, BH = 360;
bcv.width = BW; bcv.height = BH;
let src = null, thr = null, burnT = 0, burnDone = false, burnRaf = 0;
function noiseField() {
  const G = 9, grid = []; for (let i = 0; i < (G + 1) * (G + 1); i++) grid.push(Math.random());
  const G2 = 22, grid2 = []; for (let i = 0; i < (G2 + 1) * (G2 + 1); i++) grid2.push(Math.random());
  const samp = (gr, n, x, y) => { const fx = x * n, fy = y * n, ix = Math.min(n - 1, fx | 0), iy = Math.min(n - 1, fy | 0), tx = fx - ix, ty = fy - iy, s = t => t * t * (3 - 2 * t), a = gr[iy * (n + 1) + ix], b = gr[iy * (n + 1) + ix + 1], c = gr[(iy + 1) * (n + 1) + ix], d = gr[(iy + 1) * (n + 1) + ix + 1]; return (a + (b - a) * s(tx)) + ((c + (d - c) * s(tx)) - (a + (b - a) * s(tx))) * s(ty); };
  thr = new Float32Array(BW * BH);
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
    const nx = x / BW, ny = y / BH;
    const base = (1 - ny) * .62 + Math.abs(nx - .5) * .18;       // 從底部中央往上燒
    thr[y * BW + x] = base + samp(grid, G, nx, ny) * .3 + samp(grid2, G2, nx, ny) * .1;
  }
}
function prepBurn() {
  const grab = noFl => { const c = document.createElement("canvas"); c.width = BW; c.height = BH; const g = c.getContext("2d"); drawSlip(g, BW, BH, noFl); return g.getImageData(0, 0, BW, BH); };
  try { src = grab(false); } catch (e) { src = grab(true); }   // 花圖若讓畫布無法讀取，改用無花版
  noiseField();
  burnT = 0; burnDone = false; renderBurn();
  $("#bowlAsh").style.setProperty("--h", "2px"); bcv.style.transform = "";
}
function renderBurn() {
  const out = bg.createImageData(BW, BH), o = out.data, s = src.data, t = burnT * 1.15;
  for (let i = 0; i < BW * BH; i++) {
    const v = thr[i] - t, j = i * 4;
    if (v < 0) { o[j + 3] = 0; continue; }
    if (v < .022) { const k = v / .022; o[j] = 255; o[j + 1] = 120 + 120 * k; o[j + 2] = 40 + 60 * k; o[j + 3] = 255; continue; }    // 火線
    if (v < .07) { const k = (v - .022) / .048; o[j] = 40 + (s[j] - 40) * k * .5; o[j + 1] = 30 + (s[j + 1] - 30) * k * .45; o[j + 2] = 24 + (s[j + 2] - 24) * k * .4; o[j + 3] = 255; continue; } // 焦黑
    if (v < .12) { const k = (v - .07) / .05; o[j] = s[j] * (.7 + .3 * k); o[j + 1] = s[j + 1] * (.62 + .38 * k); o[j + 2] = s[j + 2] * (.5 + .5 * k); o[j + 3] = 255; continue; } // 焦黃
    o[j] = s[j]; o[j + 1] = s[j + 1]; o[j + 2] = s[j + 2]; o[j + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
}
function emitEdge() {
  if (RM) return; const r = bcv.getBoundingClientRect(), t = burnT * 1.15;
  for (let n = 0; n < 6; n++) {
    const x = Math.random() * BW | 0, y = Math.random() * BH | 0, v = thr[y * BW + x] - t;
    if (v > 0 && v < .05) {
      const px = r.left + x / BW * r.width, py = r.top + y / BH * r.height;
      if (Math.random() < .5) spawn(px, py, { sprite: "fire", size: 3, life: 60, alpha: .7, vy: -1.4, spread: .8 });
      else spawn(px, py, { sprite: "dark", size: 4, life: 160, alpha: .45, vy: .3, spread: .5, gravity: .03, grow: .02 });
      spawn(px, py, { size: 9, life: 220, alpha: .18, vy: -.8 });
    }
  }
}
bindBurn($("#burnBtn"));

/* ---------- 祈願牆 ---------- */
const KEY = "ashbloom-wishes-v1";
const PRESET = [
  { d: "mazu", n: "小灰", t: "平安", w: "願家人出入平安，阿嬤的腳快點好起來。", p: "風平浪靜" },
  { d: "wenchang", n: "期末人", t: "考試", w: "畢業展順利！作品準時印出來。", p: "下筆有神" },
  { d: "caishen", n: "", t: "事業", w: "第一份工作順順的，能存到旅行基金。", p: "財源漸進" },
  { d: "yuelao", n: "芸", t: "人際", w: "希望和老朋友把話說開，還能一起喝咖啡。", p: "情意相通" },
  { d: "mazu", n: "Ray", t: "出行", w: "環島騎車一路順風。", p: "一路有光" },
  { d: "wenchang", n: "", t: "靈感", w: "論文題目快點定下來吧。", p: "思路漸明" },
  { d: "yuelao", n: "小星", t: "姻緣", w: "先學會好好愛自己。", p: "先愛自己" },
  { d: "caishen", n: "阿明", t: "收穫", w: "爸媽的小店生意穩穩的就好。", p: "豐足有餘" }
];
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
const save = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 40))); } catch (e) {} };
let filter = "all";
const wallFilter = $("#wallFilter");
ORDER.forEach(id => { const d = DEITIES.find(x => x.id === id); const b = document.createElement("button"); b.dataset.f = id; b.textContent = d.name; b.style.setProperty("--c", d.color); wallFilter.append(b); });
$$("button", wallFilter).forEach(b => b.addEventListener("click", () => { filter = b.dataset.f; $$("button", wallFilter).forEach(x => x.classList.toggle("on", x === b)); drawWall(); }));
function drawWall(newest) {
  const mine = load().map(x => ({ ...x, mine: true })), all = [...mine, ...PRESET].filter(x => filter === "all" || x.d === filter);
  $("#cardsWall").innerHTML = all.map((x, i) => {
    const d = DEITIES.find(k => k.id === x.d);
    return `<article class="wc${i === 0 && newest ? " new" : ""}" style="--c:${d.color};--dl:${(-Math.random() * 6).toFixed(2)}s"><div class="wc-in"><img src="assets/flower-${d.id}.png" alt=""><small>${d.name}・${esc(x.t || "")}${x.mine ? "・我的" : ""}</small><b>${esc(x.p || "")}</b><p>${esc(x.w || "願所行皆順，所念皆安")}</p><em>— ${esc(x.n || "無名信眾")}</em></div></article>`;
  }).join("");
}
drawWall();
$("#hangBtn").addEventListener("click", () => {
  const a = load(); a.unshift({ d: deity().id, n: S.name, t: S.topic, w: S.text, p: (S.poem || [""])[0] }); save(a);
  filter = "all"; $$("button", wallFilter).forEach(x => x.classList.toggle("on", x.dataset.f === "all"));
  drawWall(true); $("#hangBtn").disabled = true; $("#hangBtn").textContent = "已掛上祈願牆";
  $("#wall").scrollIntoView({ behavior: RM ? "auto" : "smooth" });
});

/* ---------- 重來 ---------- */
$("#againBtn").addEventListener("click", () => {
  lit = 0; bows = 0; smokeOn = false; tosses = 0; fails = 0; energy = 0; shaken = false;
  altar.classList.remove("lit", "near", "planted"); sticks3.forEach(s => s.classList.remove("lit"));
  lightBtn.hidden = false; bowBtn.hidden = true; bowBtn.disabled = false; $("#bowN").textContent = 0; lightHold.reset();
  $("#incT").innerHTML = "取三炷香，<br><strong>就著燭火點燃。</strong>"; $("#incP").textContent = "長按下方按鈕，把香靠近燭火。三炷香都點著之後，再向神明三拜。";
  tossBtn.hidden = false; tossBtn.disabled = false; tossBtn.textContent = "擲筊"; tossNext.hidden = true; jRes.classList.remove("show"); jCnt.textContent = ""; [j1, j2].forEach(j => j.classList.remove("toss", "up"));
  bar.style.width = 0; takeBtn.hidden = true; $("#shakeBtn").hidden = false; fallen.classList.remove("drop"); stickEls.forEach(s => { s.classList.remove("rise"); s.style.opacity = ""; });
  $("#burnBtns").hidden = false; $("#afterBtns").hidden = true; $("#hangBtn").disabled = false; $("#hangBtn").textContent = "把心願掛上祈願牆";
  $("#burnT").innerHTML = "長按，<br><strong>讓籤詩化為灰燼。</strong>"; $("#burnP").textContent = "火會從紙的邊緣慢慢吃進來。";
  burnReset();
  go(1);
});
function burnReset() { const b = $("#burnBtn"); const fresh = b.cloneNode(true); b.replaceWith(fresh); bindBurn(fresh); }
function bindBurn(btn) {
  holdButton(btn, 6500, p => { if (burnDone) return; burnT = p; renderBurn(); emitEdge(); $("#bowlAsh").style.setProperty("--h", (2 + p * 30).toFixed(1) + "px"); }, finishBurn);
}
function finishBurn() {
  burnDone = true; burnT = 1; renderBurn(); burst(bcv, 40, { sprite: "dark", alpha: .3, vy: .4, gravity: .02 });
  $("#burnT").innerHTML = `籤詩化灰，<br><strong>心願留下。</strong>`;
  $("#burnP").textContent = "紙與香都燃盡了，留下一小撮灰。在灰燼生花，這些灰不會被倒掉——它會被收集、壓製，再回到你的生活裡。";
  $("#burnBtns").hidden = true; $("#afterBtns").hidden = false;
}

/* ---------- 進入每一步 ---------- */
const ENTER = {
  1: () => { if (S.god < 0) godNext.disabled = true; },
  2: () => { setColor(); buildTopics(); paper(); },
  3: () => { $("#a3Deity").src = `assets/deity-${deity().id}.png`; },
  4: () => { $("#askLine").textContent = `「信眾${S.name || ""}誠心請示${deity().name}，祈求${S.topic}，可否賜籤一支？」`; },
  5: () => { if (!shaken) { energy = 0; bar.style.width = 0; } },
  6: () => fillSlip(),
  7: () => { if (!burnDone) prepBurn(); }
};
go(0);
})();

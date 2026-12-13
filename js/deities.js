/* 神明誌：拂灰見神、符號熱點、花開、對照表 */
(() => {
const { $, $$, RM, clamp, DEITIES, spawn, burst, onScroll, observe } = window.ASH;

const MORE = {
  mazu: {
    legend: "相傳媽祖本名林默，宋代福建湄洲人，自幼聰慧，常於海上救助遇難的船民。羽化後被尊為海上守護神，隨先民渡海來臺，成為臺灣最普及的民間信仰之一。",
    hs: [
      { x: 49, y: 8, k: "鳳冠", t: "頭戴垂珠鳳冠，象徵神格的尊貴，也是媽祖最容易辨識的特徵。" },
      { x: 14, y: 33, k: "手中花枝", t: "柔和的花形握在手中，讓神明與「花」的系列語彙彼此呼應。" },
      { x: 49, y: 39, k: "合手持物", t: "雙手在胸前合攏，姿態安定，表現守護者的沉穩與慈悲。" },
      { x: 48, y: 64, k: "衣紋", t: "以單線勾勒細密的衣紋與雲紋，保留廟宇神像的莊重。" },
      { x: 44, y: 95, k: "祥雲", t: "腳踏祥雲，象徵自海上、雲間而來的守護。" }],
    why: "白雛菊小而堅定，花瓣潔白、花心溫暖，像風浪之中仍然安穩的一盞燈。",
    design: "以海浪、祥雲、令旗與廟宇線條為靈感；藍綠色取自海的顏色。",
    temple: "苗栗通霄。每年的徒步進香往返北港，路線隨神轎指引而定，是臺灣最具代表性的進香活動之一。",
    custom: "進香、遶境時信眾一路隨行；參拜常以鮮花、素果祈求出入平安。"
  },
  caishen: {
    legend: "民間的財神信仰有文、武之分：文財神多作官員裝扮、手捧元寶；武財神則以趙公明等為代表。人們向財神祈求的不只是財富，也是生活順遂與努力有成。",
    hs: [
      { x: 50, y: 5, k: "官帽", t: "頭戴官帽、兩側帽翅捲成雲紋，是文財神的典型裝扮。" },
      { x: 50, y: 27, k: "長鬚", t: "垂至胸前的長鬚，表現慈祥、穩重的長者形象。" },
      { x: 50, y: 36, k: "元寶與聚寶盆", t: "雙手捧著元寶與聚寶盆，象徵財富聚集、源源不絕。" },
      { x: 50, y: 62, k: "錢紋", t: "胸前與下襬層疊的回紋、錢紋，以線條傳達「累積」。" },
      { x: 50, y: 92, k: "祥雲", t: "腳下祥雲層層堆疊，帶出富足、生生不息的氣氛。" }],
    why: "金盞花的金黃像陽光，也像一枚枚金幣；花瓣層層疊疊，寓意豐盛與收穫。",
    design: "以元寶、聚寶盆與流動的金色線條發想；金色細節搭配沉穩的黑色包裝。",
    temple: "位於新北中和烘爐地山上，以巨大的土地公像與求財聞名，是許多人求財運、求事業的去處。",
    custom: "常見以發糕（發）、鳳梨（旺來）等寓意吉祥的供品祈福。"
  },
  yuelao: {
    legend: "月老即「月下老人」。典故見於唐代李復言《續玄怪錄・定婚店》：月下老人以紅繩繫住男女的腳，無論相隔多遠，終將結為夫妻。",
    hs: [
      { x: 11, y: 5, k: "拐杖", t: "手持杖頭捲曲的拐杖，是長者形象的重要配件。" },
      { x: 50, y: 14, k: "福相", t: "白眉長鬚、面帶微笑，溫和而親切的長者。" },
      { x: 57, y: 46, k: "紅線", t: "手中牽引的紅線，象徵緣分把兩個人繫在一起。" },
      { x: 44, y: 66, k: "交錯的線", t: "垂落的線與衣帶交錯，呼應紅線「牽引」的意象。" },
      { x: 50, y: 95, k: "祥雲", t: "腳踏祥雲，讓緣分像雲一樣輕盈、不經意地來到。" }],
    why: "一朵很小，聚在一起卻成了一片星空——像緣分，也像陪伴。",
    design: "以紅線、結繩與交會的細線為靈感；柔和的粉色讓月老系列在四色中最溫柔。",
    temple: "位於大稻埕迪化街，月老神像以求姻緣聞名，吸引許多年輕人專程前往。",
    custom: "參拜後可求取紅線隨身攜帶；如願之後，常以喜糖、喜餅回來答謝。"
  },
  wenchang: {
    legend: "文昌帝君又稱梓潼帝君，相傳主掌功名、祿位與文運，是讀書人與考生最常祈求的神明。",
    hs: [
      { x: 50, y: 5, k: "官帽", t: "頭戴官帽，象徵功名與仕途。" },
      { x: 30, y: 33, k: "毛筆", t: "右手執筆，象徵文思與書寫。" },
      { x: 70, y: 37, k: "書冊", t: "左手持書，象徵學問一點一滴的累積。" },
      { x: 50, y: 62, k: "幾何紋樣", t: "整齊的幾何紋樣，傳達專注、秩序與沉澱。" },
      { x: 50, y: 95, k: "祥雲", t: "腳下祥雲，象徵思緒清明、步步高升。" }],
    why: "細小的花朵，名字本身就是一句叮嚀：別忘了學過的，也別忘了為何出發。",
    design: "以筆墨、書卷與文星為靈感；青綠色像墨與竹，沉靜而專注。",
    temple: "位於臺北市，考季前常見考生帶著准考證影本前往祈福。",
    custom: "考生常以蔥（聰明）、芹菜（勤學）、菜頭（好彩頭）、粽子（包中）祈求順利。"
  }
};

/* ---------- 建立每位神明的段落 ---------- */
const BOOK = { mazu: ["潮", "廟誌、進香路線拉頁、行器、供品宜忌與參拜攻略，收在一本 A5 書冊裡。", "mz"], wenchang: ["墨", "長窄如一卷書；往上拉開，文昌塔一層層長高。", "wc"], yuelao: ["緣", "正方形、紅線裝訂；打開雙門，兩隻手的紅線才相連。", "yl"] };
const list = $("#dList"), side = $("#dside"), jump = $("#chapJump");
DEITIES.forEach((d, i) => {
  const m = MORE[d.id];
  const sec = document.createElement("section"); sec.className = "deity"; sec.id = d.id; sec.dataset.tone = "dark";
  sec.style.setProperty("--c", d.color);
  sec.innerHTML = `
  <div class="dg">
    <div class="dg-name"><span class="v-no">第${d.num}位</span><h2>${d.name}</h2><span class="v-en">${d.en} · ${d.enFull}</span></div>
    <div>
      <div class="wipe" data-id="${d.id}">
        <img class="w-deity" src="assets/deity-${d.id}.png" alt="${d.name}線稿" loading="lazy">
        <canvas aria-hidden="true" data-cur="拂灰"></canvas>
        <div class="w-hint"><b>拂</b><span>移動游標，拂去香灰</span></div>
        ${m.hs.map((h, k) => `<button class="hs" style="--x:${h.x}%;--y:${h.y}%" data-k="${k}" aria-label="${h.k}"><i></i></button>`).join("")}
        <div class="w-bar"><span>香灰</span><i></i><button type="button" class="w-skip">直接顯示</button></div>
      </div>
    </div>
    <div class="dg-info">
      <div class="di-short">${d.short.split("・").concat(d.core).map(s => `<span>${s}</span>`).join("")}</div>
      <p class="di-legend">${m.legend}</p>
      <div class="sym wait" aria-live="polite"><small>線稿細節・${m.hs.length} 處</small><h3>拂去香灰後，點選線稿上的圓點</h3><p>每一個符號，都是神明身分的線索。</p></div>
      <div class="sym-list">${m.hs.map((h, k) => `<button data-k="${k}">${h.k}</button>`).join("")}</div>
      <dl class="di-rows">
        <div><dt>信仰職能</dt><dd>${d.duty}</dd></div>
        <div><dt>視覺符號</dt><dd>${d.symbols}</dd></div>
        <div><dt>代表花</dt><dd>${d.flower}・${d.mean}</dd></div>
      </dl>
    </div>
  </div>
  <div class="bloom"><div class="bl-sticky">
    <div class="bl-fig"><span class="bl-seed"></span><img src="assets/flower-${d.id}.png" alt="${d.flower}線稿" loading="lazy"></div>
    <div class="bl-copy">
      <small>${d.name}的代表花</small>
      <h3>${d.flower}</h3><p class="en">${d.flowerEn}</p>
      <p class="mean">花語｜${d.mean}</p>
      <p class="why">${m.why}</p>
      <p>${m.design}</p>
    </div>
  </div></div>
  <div class="visit">
    <div><small>代表廟宇</small><h4>${d.temple}</h4><p>${m.temple}</p></div>
    <div><small>祈求</small><h4>${d.duty.split("・").slice(0, 3).join("、")}</h4><p>${m.custom}</p></div>
    <div><small>在祈願殿</small><h4>向${d.name}許一個願</h4><p>選擇${d.name}點香、擲筊、求籤，抽出屬於你的${d.flower}籤詩。</p><a href="pray.html#${d.id}">前往祈願殿 →</a></div>
    ${BOOK[d.id] ? `<div class="vb"><small>書冊</small><h4>翻開《${BOOK[d.id][0]}》</h4><p>${BOOK[d.id][1]}</p><a href="works.html?book=${d.id}#shelf">打開書冊 →</a><img src="assets/print/${BOOK[d.id][2]}-cover.webp" alt="" loading="lazy"></div>` : `<div class="vb"><small>供桌</small><h4>擺一張供桌</h4><p>不同神明喜歡的供品不一樣。去印刷作品頁，替其他三位神明擺一桌。</p><a href="works.html#altar">去擺供桌 →</a></div>`}
  </div>`;
  list.append(sec);
  side.insertAdjacentHTML("beforeend", `<a href="#${d.id}" style="--c:${d.color}">${d.name}</a>`);
  jump.insertAdjacentHTML("beforeend", `<span>0${i + 1}<a href="#${d.id}" style="--c:${d.color}">${d.name}</a></span>`);
});

/* ---------- 拂灰見神 ---------- */
function ashTexture(cv) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
  cv.width = Math.max(10, r.width * dpr); cv.height = Math.max(10, r.height * dpr);
  const g = cv.getContext("2d"), w = cv.width, h = cv.height;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a3631"); gr.addColorStop(.5, "#4a4540"); gr.addColorStop(1, "#2f2c28");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 26; i++) { const v = 90 + Math.random() * 110 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 10},${Math.random() * .5})`; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 2.4 + .4, Math.random() * 2.4 + .4); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(160,150,138,${Math.random() * .06})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * w * .25, 0, 7); g.fill(); }
  return g;
}
$$(".wipe").forEach(wp => {
  const cv = $("canvas", wp), sec = wp.closest(".deity"), id = wp.dataset.id, d = DEITIES.find(x => x.id === id), m = MORE[id];
  let g = null, done = false, moves = 0, last = null;
  const bar = $(".w-bar i", wp);
  const init = () => { if (!g) g = ashTexture(cv); };
  new IntersectionObserver(es => { if (es[0].isIntersecting) init(); }, { rootMargin: "200px" }).observe(wp);
  function erase(e) {
    if (done) return; init();
    const r = cv.getBoundingClientRect(), sx = cv.width / r.width, x = (e.clientX - r.left) * sx, y = (e.clientY - r.top) * sx, R = 46 * sx;
    g.globalCompositeOperation = "destination-out";
    const pts = last ? Math.ceil(Math.hypot(x - last.x, y - last.y) / (R * .3)) : 1;
    for (let k = 1; k <= pts; k++) {
      const px = last ? last.x + (x - last.x) * k / pts : x, py = last ? last.y + (y - last.y) * k / pts : y;
      const br = g.createRadialGradient(px, py, 0, px, py, R); br.addColorStop(0, "rgba(0,0,0,.9)"); br.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = br; g.beginPath(); g.arc(px, py, R, 0, 7); g.fill();
    }
    g.globalCompositeOperation = "source-over"; last = { x, y };
    wp.classList.add("started");
    if (Math.random() < .5) spawn(e.clientX, e.clientY, { size: 9, life: 150, alpha: .35, vy: -.5, spread: 1, grow: .25 });
    if (++moves % 14 === 0) measure();
  }
  function measure() {
    const w = cv.width, h = cv.height, data = g.getImageData(0, 0, w, h).data; let clear = 0, n = 0;
    for (let y = Math.floor(h * .08); y < h * .92; y += 8) for (let x = Math.floor(w * .12); x < w * .88; x += 8) { n++; if (data[(y * w + x) * 4 + 3] < 60) clear++; }
    const p = clear / n; bar.style.setProperty("--w", Math.min(100, p / .5 * 100) + "%");
    if (p > .5) reveal();
  }
  function reveal() {
    if (done) return; done = true; wp.classList.add("done"); bar.style.setProperty("--w", "100%");
    burst(wp, 50, { size: 18, life: 200, alpha: .4 });
    $(".w-bar span", wp).textContent = "已拂淨";
    setTimeout(() => pick(0), 900);
  }
  wp.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) erase(e); });
  wp.addEventListener("pointerdown", e => { wp.classList.add("drag"); last = null; erase(e); });
  wp.addEventListener("pointerup", () => { wp.classList.remove("drag"); last = null; });
  wp.addEventListener("pointerleave", () => { last = null; });
  $(".w-skip", wp).addEventListener("click", reveal);
  // 熱點
  const sym = $(".sym", sec), symBtns = $$(".sym-list button", sec), hss = $$(".hs", wp);
  function pick(k) {
    const h = m.hs[k]; sym.classList.remove("wait");
    sym.innerHTML = `<small>線稿細節・${k + 1} / ${m.hs.length}</small><h3 class="ani">${h.k}</h3><p class="ani">${h.t}</p>`;
    hss.forEach((b, j) => b.classList.toggle("on", j === k)); symBtns.forEach((b, j) => b.classList.toggle("on", j === k));
  }
  hss.forEach(b => b.addEventListener("click", () => pick(+b.dataset.k)));
  symBtns.forEach(b => b.addEventListener("click", () => { if (!done) reveal(); pick(+b.dataset.k); }));
  addEventListener("resize", () => { if (g && !done) { g = null; init(); } });
  if (RM) reveal();
});

/* ---------- 花開（捲動）＋ 側邊索引 ---------- */
const blooms = $$(".bloom"), sideLinks = $$("a", side), secs = $$(".deity");
onScroll(() => {
  blooms.forEach(b => { const r = b.getBoundingClientRect(), total = b.offsetHeight - innerHeight;
    const k = clamp((-r.top + innerHeight * .2) / (total * .8), 0, 1); $(".bl-fig", b).style.setProperty("--k", k.toFixed(3)); });
  let on = -1; secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) on = i; });
  side.classList.toggle("show", on >= 0);
  sideLinks.forEach((a, i) => a.classList.toggle("on", i === on));
  if (on >= 0) document.documentElement.style.setProperty("--accent", DEITIES[on].color);
});

/* ---------- 對照表 ---------- */
const mx = $("#mx");
const ROWS = [["核心價值", d => d.core], ["信仰職能", d => d.duty], ["視覺符號", d => d.symbols], ["代表花", d => `<img src="assets/flower-${d.id}.png" alt=""><br>${d.flower}`],
  ["花語", d => d.mean], ["代表色", d => `<i style="background:${d.color}"></i>${d.color.toUpperCase()}`], ["代表廟宇", d => d.temple]];
mx.innerHTML = `<thead><tr><th></th>${DEITIES.map((d, i) => `<th data-c="${i}" style="--c:${d.color}">${d.name}<small>${d.en}</small></th>`).join("")}</tr></thead>
<tbody>${ROWS.map(([k, f]) => `<tr><th scope="row">${k}</th>${DEITIES.map((d, i) => `<td data-c="${i}" style="--c:${d.color}">${f(d)}</td>`).join("")}</tr>`).join("")}</tbody>`;
$$("[data-c]", mx).forEach(c => {
  c.addEventListener("mouseenter", () => $$(`[data-c="${c.dataset.c}"]`, mx).forEach(x => x.classList.add("col-on")));
  c.addEventListener("mouseleave", () => { if (!c.classList.contains("pin")) $$(".col-on", mx).forEach(x => x.classList.remove("col-on")); });
  c.addEventListener("click", () => { const on = !c.classList.contains("pin"); $$(".pin", mx).forEach(x => x.classList.remove("pin")); $$(".col-on", mx).forEach(x => x.classList.remove("col-on")); if (on) { c.classList.add("pin"); $$(`[data-c="${c.dataset.c}"]`, mx).forEach(x => x.classList.add("col-on")); } });
});

// 由其他頁帶 #id 進來時，加一點煙
if (location.hash) setTimeout(() => { const s = $(location.hash); if (s) burst($(".wipe", s), 30); }, 900);
})();

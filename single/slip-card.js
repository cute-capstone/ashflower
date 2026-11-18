/* 灰燼生花・祈願籤 收藏卡（下載用 PNG）——兩個網站共用
   drawSlipCard(g, w, h, data, flowerImg)：w:h 建議 2:3，以 600×900 為設計座標
   data = { no, title, poem:"句|句|句|句", explain, wish, deity, topic, flower, mean, color } */
(function () {
  const SERIF = '"Noto Serif TC","Songti TC","PMingLiU",serif';
  const LATIN = '"Cormorant Garamond","Times New Roman",serif';
  const RED = "#a8382a", INK = "#22190f", SUB = "#5c4a3a", FAINT = "#8a7766";
  const CN = "〇一二三四五六七八九";
  const cnYear = y => [...String(y)].map(d => CN[d]).join("");
  const cnNum = n => n <= 10 ? (n === 10 ? "十" : CN[n]) : n < 20 ? "十" + (n % 10 ? CN[n % 10] : "") : CN[Math.floor(n / 10)] + "十" + (n % 10 ? CN[n % 10] : "");

  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function spaced(g, text, x, y, sp, align) {
    // 手動字距（Safari 舊版不支援 letterSpacing）
    const chars = [...text], ws = chars.map(c => g.measureText(c).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
    let cx = align === "left" ? x : align === "right" ? x - total : x - total / 2;
    const old = g.textAlign; g.textAlign = "left";
    chars.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + sp; });
    g.textAlign = old; return total;
  }
  function vertical(g, text, x, y, pitch) { const old = g.textAlign; g.textAlign = "center"; [...text].forEach((c, i) => g.fillText(c, x, y + i * pitch)); g.textAlign = old; }
  function wrapC(g, t, x, y, maxW, lh) { let line = "", n = 0; for (const c of t) { if (g.measureText(line + c).width > maxW) { g.fillText(line, x, y + n * lh); n++; line = c; } else line += c; } g.fillText(line, x, y + n * lh); return n + 1; }

  window.loadSlipFonts = async function (text) {
    if (!document.fonts || !document.fonts.load) return;
    const t = text + "灰燼生花祈願籤第解曰代表花心願靈〇一二三四五六七八九十年月日";
    try {
      await Promise.race([Promise.all([
        document.fonts.load(`900 40px "Noto Serif TC"`, t), document.fonts.load(`600 40px "Noto Serif TC"`, t),
        document.fonts.load(`400 20px "Noto Serif TC"`, t), document.fonts.load(`italic 400 20px "Cormorant Garamond"`, "ASHES INTO BLOOM No.")
      ]), new Promise(r => setTimeout(r, 2500))]);
    } catch (e) {}
  };

  window.drawSlipCard = function (g, w, h, d, fl) {
    const u = w / 600, R = rng((d.title || "").length * 97 + (d.no || "").length * 13 + 7);
    g.save(); g.textBaseline = "alphabetic";

    /* 紙：暖米色＋上方淡淡的神明色光暈＋纖維 */
    g.fillStyle = "#f1e9d8"; g.fillRect(0, 0, w, h);
    const wash = g.createRadialGradient(w / 2, h * .2, 0, w / 2, h * .2, w * .75);
    wash.addColorStop(0, hexA(d.color, .13)); wash.addColorStop(1, hexA(d.color, 0)); g.fillStyle = wash; g.fillRect(0, 0, w, h);
    const vig = g.createRadialGradient(w / 2, h / 2, w * .35, w / 2, h / 2, w * .95);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(110,80,45,.2)"); g.fillStyle = vig; g.fillRect(0, 0, w, h);
    const fib = Math.round(w * h / 900);
    for (let i = 0; i < fib; i++) {
      const x = R() * w, y = R() * h, l = (4 + R() * 14) * u, a = R() * Math.PI;
      g.strokeStyle = `rgba(${R() < .5 ? "120,95,60" : "255,255,250"},${(.05 + R() * .09).toFixed(3)})`; g.lineWidth = (.4 + R() * .6) * u;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    for (let i = 0; i < fib / 3; i++) { g.fillStyle = `rgba(74,60,44,${(R() * .08).toFixed(3)})`; g.fillRect(R() * w, R() * h, 1.1 * u, 1.1 * u); }

    /* 代表花浮水印（右下） */
    const flW = fl && (fl.naturalWidth || fl.width), flH = fl && (fl.naturalHeight || fl.height);
    if (fl && flW) {
      const iw = 330 * u, ih = iw * flH / flW;
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = .2; g.drawImage(fl, w - iw * .78, h - ih - 44 * u, iw, ih); g.restore();
    }

    /* 雙線朱框＋角花 */
    g.strokeStyle = hexA(RED, .7); g.lineWidth = 1.6 * u; g.strokeRect(26 * u, 26 * u, w - 52 * u, h - 52 * u);
    g.strokeStyle = hexA(RED, .35); g.lineWidth = .7 * u; g.strokeRect(34 * u, 34 * u, w - 68 * u, h - 68 * u);
    g.fillStyle = RED;
    [[26, 26, 1, 1], [574, 26, -1, 1], [26, 874, 1, -1], [574, 874, -1, -1]].forEach(([x, y, sx, sy]) => {
      g.save(); g.translate(x * u, y * u); g.scale(sx, sy);
      g.fillRect(-3 * u, -3 * u, 6 * u, 6 * u);
      g.lineWidth = 1 * u; g.strokeStyle = RED; g.beginPath(); g.moveTo(14 * u, 8 * u); g.lineTo(8 * u, 8 * u); g.lineTo(8 * u, 14 * u); g.stroke();
      g.restore();
    });

    /* 抬頭 */
    g.textAlign = "center";
    g.fillStyle = RED; g.font = `italic 400 ${13 * u}px ${LATIN}`; spaced(g, "ASHES INTO BLOOM", w / 2, 74 * u, 5 * u);
    // 朱色籤號牌
    const bandW = 236 * u, bandH = 46 * u, bx = w / 2 - bandW / 2, by = 90 * u;
    g.fillStyle = RED; g.fillRect(bx, by, bandW, bandH);
    g.strokeStyle = "rgba(241,233,216,.55)"; g.lineWidth = .7 * u; g.strokeRect(bx + 4 * u, by + 4 * u, bandW - 8 * u, bandH - 8 * u);
    g.fillStyle = "#f6efe0"; g.font = `900 ${22 * u}px ${SERIF}`; spaced(g, `第${d.no}籤`, w / 2, by + 31 * u, 10 * u);
    g.fillStyle = RED; g.font = `600 ${11.5 * u}px ${SERIF}`; spaced(g, "灰燼生花　祈願籤", w / 2, 160 * u, 6 * u);

    /* 籤題 */
    g.fillStyle = INK; g.font = `900 ${50 * u}px ${SERIF}`; spaced(g, d.title, w / 2, 222 * u, 12 * u);
    g.fillStyle = dark(d.color); g.font = `600 ${14 * u}px ${SERIF}`; spaced(g, `${d.deity}　・　祈求${d.topic || "平安"}`, w / 2, 254 * u, 4 * u);
    // 分隔：細線＋菱形
    g.strokeStyle = hexA(RED, .4); g.lineWidth = .8 * u; g.beginPath(); g.moveTo(160 * u, 276 * u); g.lineTo(288 * u, 276 * u); g.moveTo(312 * u, 276 * u); g.lineTo(440 * u, 276 * u); g.stroke();
    g.save(); g.translate(w / 2, 276 * u); g.rotate(Math.PI / 4); g.fillStyle = RED; g.fillRect(-3.5 * u, -3.5 * u, 7 * u, 7 * u); g.restore();

    /* 籤詩：四欄直書朱線格（右至左），上下留白 */
    const lines = (d.poem || "").split("|"), cols = lines.length || 4, colW = 66 * u, pitch = 40 * u, padT = 34 * u, padB = 22 * u;
    const maxLen = Math.max(...lines.map(l => [...l].length), 7);
    const gw = colW * cols, gh = padT + pitch * maxLen + padB, gx = w / 2 - gw / 2, gy = 298 * u;
    g.fillStyle = "rgba(255,252,244,.45)"; g.fillRect(gx, gy, gw, gh);
    g.strokeStyle = hexA(RED, .6); g.lineWidth = 1.2 * u; g.strokeRect(gx, gy, gw, gh);
    g.strokeStyle = hexA(RED, .28); g.lineWidth = .7 * u; g.strokeRect(gx - 5 * u, gy - 5 * u, gw + 10 * u, gh + 10 * u);
    g.beginPath(); for (let i = 1; i < cols; i++) { g.moveTo(gx + i * colW, gy); g.lineTo(gx + i * colW, gy + gh); } g.stroke();
    g.fillStyle = INK; g.font = `600 ${29 * u}px ${SERIF}`;
    lines.forEach((l, i) => vertical(g, l, gx + gw - colW * (i + .5), gy + padT + 26 * u, pitch));

    // 兩側直書：右「某某靈籤」、左 日期
    g.fillStyle = RED; g.font = `600 ${13 * u}px ${SERIF}`; vertical(g, `${d.deity}靈籤`, gx + gw + 34 * u, gy + 18 * u, 19 * u);
    const now = new Date();
    g.fillStyle = FAINT; g.font = `400 ${11.5 * u}px ${SERIF}`;
    vertical(g, `${cnYear(now.getFullYear())}年${cnNum(now.getMonth() + 1)}月${cnNum(now.getDate())}日`, gx - 34 * u, gy + 18 * u, 16 * u);

    /* 解曰 */
    let y = gy + gh + 50 * u;
    g.fillStyle = RED; g.font = `600 ${12 * u}px ${SERIF}`; spaced(g, "解　曰", w / 2, y, 6 * u);
    g.strokeStyle = hexA(RED, .35); g.lineWidth = .7 * u; g.beginPath(); g.moveTo(w / 2 - 70 * u, y - 4 * u); g.lineTo(w / 2 - 34 * u, y - 4 * u); g.moveTo(w / 2 + 34 * u, y - 4 * u); g.lineTo(w / 2 + 70 * u, y - 4 * u); g.stroke();
    g.fillStyle = SUB; g.font = `400 ${16.5 * u}px ${SERIF}`;
    y += 36 * u; y += (wrapC(g, d.explain || "", w / 2, y, 400 * u, 29 * u) - 1) * 29 * u;
    if (d.wish) { y += 38 * u; g.fillStyle = INK; g.font = `400 ${14.5 * u}px ${SERIF}`; y += (wrapC(g, `心願　「${d.wish}」`, w / 2, y, 380 * u, 26 * u) - 1) * 26 * u; }

    /* 代表花 */
    y = Math.max(y + 40 * u, 790 * u);
    g.fillStyle = dark(d.color); g.font = `600 ${13 * u}px ${SERIF}`; spaced(g, `代表花　${d.flower}　｜　${d.mean}`, w / 2, y, 3 * u);

    /* 頁尾小字 */
    g.fillStyle = FAINT; g.font = `400 ${10 * u}px ${SERIF}`;
    spaced(g, "此刻燃盡的香，將化為灰；而灰，將成為下一朵花的養分。", w / 2, 848 * u, 1.6 * u);

    /* 朱印：灰燼生花（右下，略斜，有磨損） */
    const sx = 512 * u, sy = 772 * u, ss = 54 * u;
    g.save(); g.translate(sx, sy); g.rotate(-.06);
    g.fillStyle = "rgba(168,56,42,.9)"; g.fillRect(-ss / 2, -ss / 2, ss, ss);
    g.fillStyle = "#f3ebdb"; g.font = `900 ${19 * u}px ${SERIF}`; g.textAlign = "center";
    g.fillText("灰", ss * .22, -ss * .04); g.fillText("燼", ss * .22, ss * .34);
    g.fillText("生", -ss * .22, -ss * .04); g.fillText("花", -ss * .22, ss * .34);
    g.strokeStyle = "#f3ebdb"; g.lineWidth = 1 * u; g.strokeRect(-ss / 2 + 3 * u, -ss / 2 + 3 * u, ss - 6 * u, ss - 6 * u);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(241,233,216,${(.3 + R() * .5).toFixed(2)})`; const r = (.4 + R() * 1.3) * u; g.beginPath(); g.arc((R() - .5) * ss, (R() - .5) * ss, r, 0, 7); g.fill(); }
    g.restore();

    g.restore();
  };

  function dark(hex) { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || ""); if (!m) return "#5c4a3a"; const f = v => Math.round(parseInt(v, 16) * .55); return `rgb(${f(m[1])},${f(m[2])},${f(m[3])})`; }
  function hexA(hex, a) {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || "");
    if (!m) return `rgba(168,56,42,${a})`;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
  }

  /* ---------- 花圖載入：fetch → blob → ImageBitmap，畫進 canvas 不會「污染」，可以匯出 ---------- */
  const flCache = {};
  window.loadSlipFlower = function (src) {
    if (flCache[src]) return flCache[src];
    const job = (async () => {
      const r = await fetch(src); if (!r.ok) throw 0;
      const b = await r.blob();
      if (window.createImageBitmap) return await createImageBitmap(b);
      const u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); return i;
    })().catch(() => null);
    flCache[src] = Promise.race([job, new Promise(r => setTimeout(() => r(null), 4000))]);
    return flCache[src];
  };
  window.slipFlowerNow = function (src) { return flReady[src] || null; };
  const flReady = {};
  window.preloadSlipFlower = function (src) { window.loadSlipFlower(src).then(f => { if (f) flReady[src] = f; }); };

  /* 可以匯出就回傳 blob；畫布被污染（SecurityError）時，改用不含花圖的版本重畫一次 */
  async function canvasBlob(c) {
    return await new Promise((res, rej) => { try { c.toBlob(b => b ? res(b) : rej(new Error("empty")), "image/png"); } catch (e) { rej(e); } });
  }
  window.renderSlipBlob = async function (draw) {
    let c = await draw(true);
    try { return { canvas: c, blob: await canvasBlob(c) }; }
    catch (e) { c = await draw(false); return { canvas: c, blob: await canvasBlob(c) }; }
  };

  /* ---------- 收下籤詩：下載＋分享面板 ---------- */
  const CSS = `
.ss-ov{position:fixed;inset:0;z-index:9000;background:rgba(12,10,9,.9);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:grid;place-items:center;padding:24px max(16px,env(safe-area-inset-right,0px)) 24px max(16px,env(safe-area-inset-left,0px));overflow:auto;opacity:0;transition:opacity .35s}
.ss-ov.on{opacity:1}
.ss-box{display:grid;grid-template-columns:minmax(0,300px) minmax(0,340px);gap:40px;align-items:center;max-width:720px;width:100%;color:#ece8e1;font-family:"Noto Sans TC",system-ui,sans-serif}
.ss-card{position:relative;margin:0}
.ss-card img{display:block;width:100%;height:auto;box-shadow:0 30px 70px rgba(0,0,0,.6),0 0 0 1px rgba(236,232,225,.08);transform:rotate(-1.4deg);transition:transform .5s}
.ss-card:hover img{transform:rotate(0)}
.ss-card figcaption{margin-top:14px;font-size:11px;letter-spacing:.2em;color:#9a948c;text-align:center}
.ss-load{aspect-ratio:2/3;display:grid;place-items:center;border:1px dashed rgba(236,232,225,.25);font-size:13px;letter-spacing:.3em;color:#9a948c}
.ss-side h3{margin:0 0 6px;font:600 26px/1.4 "Noto Serif TC",serif;letter-spacing:.12em}
.ss-side .ss-en{margin:0 0 22px;font:italic 300 15px "Cormorant Garamond",serif;letter-spacing:.14em;color:#9a948c}
.ss-side .ss-lead{margin:0 0 22px;font-size:13px;line-height:1.9;color:#c8c2b9;letter-spacing:.06em}
.ss-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;margin:0 0 10px;padding:0 18px;border:1px solid rgba(236,232,225,.35);background:none;color:#ece8e1;font:500 14px "Noto Sans TC",sans-serif;letter-spacing:.2em;cursor:pointer;text-decoration:none;transition:background .25s,border-color .25s,color .25s}
.ss-btn:hover{border-color:#ece8e1;background:rgba(236,232,225,.06)}
.ss-btn.pri{background:#a8382a;border-color:#a8382a;color:#fff}
.ss-btn.pri:hover{background:#bf4433;border-color:#bf4433}
.ss-btn svg{width:18px;height:18px;flex:none}
.ss-btn[disabled]{opacity:.45;cursor:wait}
.ss-lbl{margin:20px 0 10px;font-size:11px;letter-spacing:.3em;color:#9a948c;display:flex;align-items:center;gap:10px}
.ss-lbl:after{content:"";flex:1;height:1px;background:rgba(236,232,225,.15)}
.ss-soc{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ss-soc a{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border:1px solid rgba(236,232,225,.18);color:#ece8e1;text-decoration:none;font-size:11px;letter-spacing:.1em;transition:border-color .25s,background .25s}
.ss-soc a:hover{border-color:#ece8e1;background:rgba(236,232,225,.06)}
.ss-soc svg{width:20px;height:20px}
.ss-msg{min-height:1.6em;margin:14px 0 0;font-size:12px;letter-spacing:.08em;color:#e0b66a;line-height:1.6}
.ss-txt{width:100%;margin-top:8px;padding:10px;background:rgba(0,0,0,.3);color:#ece8e1;border:1px solid rgba(236,232,225,.2);font-size:12px;line-height:1.6;resize:none}
.ss-x{z-index:9001;position:fixed;top:max(14px,env(safe-area-inset-top,0px));right:max(14px,env(safe-area-inset-right,0px));width:46px;height:46px;border:1px solid rgba(236,232,225,.3);background:rgba(12,10,9,.6);color:#ece8e1;font-size:22px;cursor:pointer;border-radius:50%}
.ss-x:hover{border-color:#ece8e1}
@media (max-width:700px){.ss-ov{place-items:start center}.ss-box{grid-template-columns:1fr;gap:24px;padding-top:40px}.ss-card{max-width:230px;margin:0 auto}.ss-side h3{font-size:22px;text-align:center}.ss-side .ss-en,.ss-side .ss-lead{text-align:center}}
@media (prefers-reduced-motion:reduce){.ss-ov,.ss-card img{transition:none}}`;
  const IC = {
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16"/></svg>',
    sh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 15V3m0 0L7 8m5-5 5 5M5 12v8h14v-8"/></svg>',
    cp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="12" height="12"/><path d="M16 8V4H4v12h4"/></svg>',
    line: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 .9l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-6C21.4 14.1 22 12.6 22 11c0-4.4-4.5-8-10-8Zm-3.6 10.3H6.4c-.3 0-.5-.2-.5-.5V8.9c0-.3.2-.5.5-.5s.5.2.5.5v3.4h1.5c.3 0 .5.2.5.5s-.2.5-.5.5Zm2-.5c0 .3-.2.5-.5.5s-.5-.2-.5-.5V8.9c0-.3.2-.5.5-.5s.5.2.5.5v3.9Zm4.6 0c0 .2-.1.4-.3.5h-.2c-.2 0-.3-.1-.4-.2l-2-2.7v2.4c0 .3-.2.5-.5.5s-.5-.2-.5-.5V8.9c0-.2.1-.4.3-.5h.2c.2 0 .3.1.4.2l2 2.7V8.9c0-.3.2-.5.5-.5s.5.2.5.5v3.9Zm3.2-2.4c.3 0 .5.2.5.5s-.2.5-.5.5h-1.5v.9h1.5c.3 0 .5.2.5.5s-.2.5-.5.5h-2c-.3 0-.5-.2-.5-.5V8.9c0-.3.2-.5.5-.5h2c.3 0 .5.2.5.5s-.2.5-.5.5h-1.5v.9h1.5Z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z"/></svg>',
    th: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M16.8 11.2c-.3-2.4-1.9-3.6-4.3-3.6-2 0-3.3 1-3.8 2.5M8 15.6c.2 1.4 1.6 2.6 3.7 2.4 2.9-.3 3.7-2.6 3.3-4.6-.6-2.4-4.4-2.6-5.8-1.2-1 1-.6 2.9 1.5 3 2.6.1 3.5-2.2 3.6-5.2M20 12c0 5.5-3.4 9-8.2 9S4 17.7 4 12s3.3-9 7.8-9c3.6 0 6.3 1.9 7.4 5.4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg>'
  };
  const isLocal = () => location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  async function getDownloads() {
    try { return window.claude && window.claude.use ? await Promise.race([window.claude.use("downloads"), new Promise(r => setTimeout(() => r(null), 2500))]) : null; } catch (e) { return null; }
  }

  /* opts = { draw: async (withFlower) => canvas, filename, title, text, url } */
  window.openSlipShare = async function (opts) {
    if (!document.getElementById("ssCss")) { const s = document.createElement("style"); s.id = "ssCss"; s.textContent = CSS; document.head.append(s); }
    document.querySelector(".ss-ov")?.remove();
    const back = document.activeElement;
    const shareText = `${opts.text}\n${opts.url}`;
    const E = encodeURIComponent;
    const ov = document.createElement("div"); ov.className = "ss-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "收下籤詩");
    ov.innerHTML = `
<button class="ss-x" type="button" aria-label="關閉">×</button>
<div class="ss-box">
  <figure class="ss-card"><div class="ss-load">籤詩成形中…</div><figcaption>1200 × 1800 px・PNG</figcaption></figure>
  <div class="ss-side">
    <h3>收下這支籤</h3>
    <p class="ss-en">Keep the slip, pass on the bloom</p>
    <p class="ss-lead">存成圖檔放進相簿，或把這支籤分享給也需要一句祝福的人。</p>
    <button class="ss-btn pri" type="button" data-a="dl" disabled>${IC.dl}<span>下載圖檔</span></button>
    <button class="ss-btn" type="button" data-a="share" hidden>${IC.sh}<span>分享圖片</span></button>
    <button class="ss-btn" type="button" data-a="copy">${IC.cp}<span>複製籤文與連結</span></button>
    <p class="ss-lbl">分享到</p>
    <div class="ss-soc">
      <a href="https://social-plugins.line.me/lineit/share?url=${E(opts.url)}&text=${E(opts.text)}" target="_blank" rel="noopener">${IC.line}<span>LINE</span></a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${E(opts.url)}" target="_blank" rel="noopener">${IC.fb}<span>Facebook</span></a>
      <a href="https://www.threads.net/intent/post?text=${E(shareText)}" target="_blank" rel="noopener">${IC.th}<span>Threads</span></a>
      <a href="https://twitter.com/intent/tweet?text=${E(opts.text)}&url=${E(opts.url)}" target="_blank" rel="noopener">${IC.x}<span>X</span></a>
    </div>
    <p class="ss-msg" aria-live="polite"></p>
  </div>
</div>`;
    document.body.append(ov); requestAnimationFrame(() => ov.classList.add("on"));
    const msg = t => { ov.querySelector(".ss-msg").textContent = t; };
    const close = () => { ov.classList.remove("on"); setTimeout(() => ov.remove(), 300); removeEventListener("keydown", onKey); back && back.focus && back.focus(); };
    const onKey = e => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    ov.querySelector(".ss-x").addEventListener("click", close);
    ov.addEventListener("click", e => { if (e.target === ov) close(); });
    ov.querySelector(".ss-x").focus();

    /* 複製：要在點擊當下呼叫 clipboard */
    ov.querySelector('[data-a="copy"]').addEventListener("click", () => {
      const fallback = () => {
        let ta = ov.querySelector(".ss-txt");
        if (!ta) { ta = document.createElement("textarea"); ta.className = "ss-txt"; ta.rows = 4; ta.readOnly = true; ta.value = shareText; ov.querySelector(".ss-msg").after(ta); }
        ta.focus(); ta.select(); msg("已選取文字，請按 ⌘C／Ctrl+C（手機長按）複製");
      };
      try { navigator.clipboard.writeText(shareText).then(() => msg("已複製籤文與連結，貼到任何地方都可以"), fallback); } catch (e) { fallback(); }
    });

    /* 產生圖檔 */
    let out;
    try { out = await window.renderSlipBlob(opts.draw); }
    catch (e) { msg("圖檔產生失敗，請重新整理後再試一次"); return; }
    const urlObj = URL.createObjectURL(out.blob);
    const img = new Image(); img.alt = "祈願籤圖檔（手機可長按儲存）"; img.src = urlObj;
    ov.querySelector(".ss-load").replaceWith(img);
    const file = (() => { try { return new File([out.blob], opts.filename, { type: "image/png" }); } catch (e) { return null; } })();
    const dlBtn = ov.querySelector('[data-a="dl"]'); dlBtn.disabled = false;
    dlBtn.addEventListener("click", async () => {
      if (isLocal()) { const a = document.createElement("a"); a.download = opts.filename; a.href = urlObj; document.body.append(a); a.click(); a.remove(); msg("已下載：" + opts.filename); return; }
      dlBtn.disabled = true; msg("準備下載…");
      const dl = await getDownloads();
      if (dl) {
        try { await dl.save({ filename: opts.filename, data: out.blob }); msg("已存下：" + opts.filename); }
        catch (e) { msg(e && e.code === "declined" ? "已取消下載" : e && e.code === "rate_limited" ? "下載太頻繁，請稍候再試" : "這裡無法直接下載，請在圖片上按右鍵另存（手機長按圖片）"); }
      } else {
        const a = document.createElement("a"); a.download = opts.filename; a.href = urlObj; document.body.append(a); a.click(); a.remove();
        msg("若沒有開始下載，請在圖片上按右鍵「另存圖片」（手機長按圖片）");
      }
      dlBtn.disabled = false;
    });
    const shBtn = ov.querySelector('[data-a="share"]');
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      shBtn.hidden = false;
      shBtn.addEventListener("click", async () => {
        try { await navigator.share({ files: [file], title: opts.title, text: shareText }); }
        catch (e) { if (!e || e.name !== "AbortError") { shBtn.hidden = true; msg("這個瀏覽器不能直接分享圖片，請先下載再分享"); } }
      });
    }
  };

  /* 分享連結：放在其他網址（GitHub Pages 等）就用目前網址，否則用公開的 claude 網址 */
  window.slipShareUrl = function (fallback) {
    const h = location.hostname;
    if (/github\.io$|netlify\.app$|vercel\.app$|pages\.dev$/.test(h)) return location.href.split("#")[0];
    return fallback;
  };
})();

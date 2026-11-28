// Home evacuation planner: grid canvas editor. Saves to localStorage only.
(function () {
  const cv = document.getElementById("planner");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const CELL = 28, COLS = cv.width / CELL, ROWS = cv.height / CELL;
  const KEY = "ekospark.evacuation";
  const $ = (id) => document.getElementById(id);
  const TOOLS = [["room", "ოთახი"], ["wall", "კედელი"], ["door", "კარი"], ["window", "ფანჯარა"], ["exit", "გასასვლელი"],
    ["route", "მთავარი მარშრუტი"], ["alt", "ალტერნატიული მარშრუტი"], ["meet", "შეხვედრის ადგილი"], ["note", "ჩანაწერი"], ["erase", "წაშლა"]];
  const COLORS = { green: "#237A50", dark: "#102B21", bronze: "#A78B71", sage: "#65A875" };
  let items = [], tool = "room", drag = null, cur = [];

  const TEMPLATES = {
    studio: [{ t: "room", x: 4, y: 4, w: 14, h: 9, label: "ოთახი" }, { t: "room", x: 18, y: 4, w: 6, h: 5, label: "სველი წერტილი" },
      { t: "room", x: 18, y: 9, w: 6, h: 4, label: "სამზარეულო" }, { t: "door", x: 17, y: 6 }, { t: "door", x: 20, y: 8 },
      { t: "window", x: 9, y: 3 }, { t: "exit", x: 11, y: 13 }],
    flat: [{ t: "room", x: 3, y: 3, w: 10, h: 8, label: "მისაღები" }, { t: "room", x: 13, y: 3, w: 9, h: 8, label: "საძინებელი" },
      { t: "room", x: 3, y: 11, w: 7, h: 6, label: "სამზარეულო" }, { t: "room", x: 10, y: 11, w: 5, h: 6, label: "სველი წერტილი" },
      { t: "room", x: 15, y: 11, w: 7, h: 6, label: "დერეფანი" }, { t: "door", x: 12, y: 7 }, { t: "door", x: 6, y: 10 },
      { t: "door", x: 17, y: 10 }, { t: "window", x: 7, y: 2 }, { t: "window", x: 17, y: 2 }, { t: "exit", x: 18, y: 17 }],
    house: [{ t: "room", x: 2, y: 2, w: 12, h: 9, label: "მისაღები" }, { t: "room", x: 14, y: 2, w: 9, h: 5, label: "სამზარეულო" },
      { t: "room", x: 14, y: 7, w: 9, h: 4, label: "დერეფანი" }, { t: "room", x: 2, y: 11, w: 8, h: 7, label: "საძინებელი 1" },
      { t: "room", x: 10, y: 11, w: 8, h: 7, label: "საძინებელი 2" }, { t: "room", x: 18, y: 11, w: 5, h: 7, label: "სველი წერტილი" },
      { t: "door", x: 13, y: 8 }, { t: "door", x: 9, y: 10 }, { t: "door", x: 17, y: 10 }, { t: "window", x: 6, y: 1 },
      { t: "exit", x: 24, y: 8 }, { t: "exit", x: 5, y: 19 }],
  };

  // ---------- helpers ----------
  function pos(e) {
    const r = cv.getBoundingClientRect();
    return { px: (e.clientX - r.left) * (cv.width / r.width), py: (e.clientY - r.top) * (cv.height / r.height) };
  }
  const cellOf = (p) => ({ x: Math.max(0, Math.min(COLS - 1, Math.floor(p.px / CELL))), y: Math.max(0, Math.min(ROWS - 1, Math.floor(p.py / CELL))) });
  const gridOf = (p) => ({ x: Math.max(0, Math.min(COLS, Math.round(p.px / CELL))), y: Math.max(0, Math.min(ROWS, Math.round(p.py / CELL))) });
  const label = () => $("label").value.trim();
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // ---------- drawing ----------
  function arrow(a, b, color, dashed) {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.setLineDash(dashed ? [10, 7] : []);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  }
  function head(a, b, color) {
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - 14 * Math.cos(ang - 0.45), b.y - 14 * Math.sin(ang - 0.45));
    ctx.lineTo(b.x - 14 * Math.cos(ang + 0.45), b.y - 14 * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
  }
  function drawItem(it, ghost) {
    ctx.save();
    if (ghost) ctx.globalAlpha = 0.55;
    const cx = (x) => x * CELL + CELL / 2;
    if (it.t === "room") {
      ctx.fillStyle = "rgba(168,191,160,.28)"; ctx.strokeStyle = COLORS.dark; ctx.lineWidth = 4;
      ctx.fillRect(it.x * CELL, it.y * CELL, it.w * CELL, it.h * CELL);
      ctx.strokeRect(it.x * CELL, it.y * CELL, it.w * CELL, it.h * CELL);
      if (it.label) { ctx.fillStyle = COLORS.dark; ctx.font = "600 13px 'Noto Sans Georgian', sans-serif"; ctx.textAlign = "center";
        ctx.fillText(it.label, (it.x + it.w / 2) * CELL, (it.y + it.h / 2) * CELL + 4); }
    } else if (it.t === "wall") {
      ctx.strokeStyle = COLORS.dark; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(it.x1 * CELL, it.y1 * CELL); ctx.lineTo(it.x2 * CELL, it.y2 * CELL); ctx.stroke();
    } else if (it.t === "door") {
      ctx.fillStyle = COLORS.bronze; ctx.fillRect(it.x * CELL + 3, it.y * CELL + 3, CELL - 6, CELL - 6);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(it.x * CELL + CELL - 9, it.y * CELL + CELL / 2, 2.5, 0, 7); ctx.fill();
    } else if (it.t === "window") {
      ctx.fillStyle = "#fff"; ctx.strokeStyle = COLORS.sage; ctx.lineWidth = 3;
      ctx.fillRect(it.x * CELL + 3, it.y * CELL + 8, CELL - 6, CELL - 16); ctx.strokeRect(it.x * CELL + 3, it.y * CELL + 8, CELL - 6, CELL - 16);
    } else if (it.t === "exit") {
      ctx.fillStyle = COLORS.green; ctx.fillRect(it.x * CELL + 2, it.y * CELL + 2, CELL - 4, CELL - 4);
      ctx.fillStyle = "#fff"; ctx.font = "700 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("➜", cx(it.x), it.y * CELL + 20);
    } else if (it.t === "route") {
      const color = it.alt ? COLORS.bronze : COLORS.green;
      for (let i = 1; i < it.pts.length; i++) arrow({ x: cx(it.pts[i - 1].x), y: cx(it.pts[i - 1].y) }, { x: cx(it.pts[i].x), y: cx(it.pts[i].y) }, color, it.alt);
      if (it.pts.length > 1) { const n = it.pts.length; head({ x: cx(it.pts[n - 2].x), y: cx(it.pts[n - 2].y) }, { x: cx(it.pts[n - 1].x), y: cx(it.pts[n - 1].y) }, color); }
      else if (it.pts.length === 1) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx(it.pts[0].x), cx(it.pts[0].y), 5, 0, 7); ctx.fill(); }
    } else if (it.t === "meet") {
      ctx.fillStyle = COLORS.green; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx(it.x), cx(it.y), 13, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "700 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText("★", cx(it.x), it.y * CELL + 19);
      ctx.fillStyle = COLORS.dark; ctx.font = "600 12px 'Noto Sans Georgian', sans-serif"; ctx.fillText(it.label || "შეხვედრის ადგილი", cx(it.x), it.y * CELL + CELL + 14);
    } else if (it.t === "note") {
      ctx.fillStyle = COLORS.dark; ctx.font = "italic 13px 'Noto Sans Georgian', sans-serif"; ctx.textAlign = "left"; ctx.fillText(it.text, it.x * CELL, it.y * CELL + 18);
    }
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#FAFBF7"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = "rgba(16,43,33,.08)"; ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, cv.height); ctx.stroke(); }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(cv.width, y * CELL); ctx.stroke(); }
    items.forEach((it) => drawItem(it));
    if (cur.length) drawItem({ t: "route", alt: tool === "alt", pts: cur }, true);
    if (drag && drag.preview) drawItem(drag.preview, true);
  }

  // ---------- interaction ----------
  function hit(p) {
    const c = cellOf(p);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.t === "room" && c.x >= it.x && c.x < it.x + it.w && c.y >= it.y && c.y < it.y + it.h) return i;
      if (it.t === "wall" && distSeg(p.px, p.py, it.x1 * CELL, it.y1 * CELL, it.x2 * CELL, it.y2 * CELL) < CELL * 0.5) return i;
      if (["door", "window", "exit", "meet", "note"].includes(it.t) && Math.abs(c.x - it.x) <= 1 && Math.abs(c.y - it.y) <= 0) return i;
      if (it.t === "route") for (let j = 1; j < it.pts.length; j++)
        if (distSeg(p.px, p.py, it.pts[j - 1].x * CELL + 14, it.pts[j - 1].y * CELL + 14, it.pts[j].x * CELL + 14, it.pts[j].y * CELL + 14) < CELL * 0.6) return i;
    }
    return -1;
  }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const p = pos(e), c = cellOf(p);
    if (tool === "room") { drag = { start: c }; cv.setPointerCapture(e.pointerId); }
    else if (tool === "wall") { drag = { start: gridOf(p) }; cv.setPointerCapture(e.pointerId); }
    else if (["door", "window", "exit"].includes(tool)) items.push({ t: tool, x: c.x, y: c.y });
    else if (tool === "meet") items.push({ t: "meet", x: c.x, y: c.y, label: label() });
    else if (tool === "note") { if (label()) items.push({ t: "note", x: c.x, y: c.y, text: label() }); else say("ჩაწერე ტექსტი ველში"); }
    else if (tool === "route" || tool === "alt") cur.push(c);
    else if (tool === "erase") { const i = hit(p); if (i >= 0) items.splice(i, 1); }
    draw();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = pos(e);
    if (tool === "room") {
      const c = cellOf(p), x = Math.min(drag.start.x, c.x), y = Math.min(drag.start.y, c.y);
      drag.preview = { t: "room", x, y, w: Math.abs(c.x - drag.start.x) + 1, h: Math.abs(c.y - drag.start.y) + 1, label: label() };
    } else if (tool === "wall") {
      const g = gridOf(p), horiz = Math.abs(g.x - drag.start.x) >= Math.abs(g.y - drag.start.y);
      drag.preview = { t: "wall", x1: drag.start.x, y1: drag.start.y, x2: horiz ? g.x : drag.start.x, y2: horiz ? drag.start.y : g.y };
    }
    draw();
  });
  function endDrag() {
    if (!drag) return;
    const pv = drag.preview; drag = null;
    if (pv && (pv.t !== "wall" || pv.x1 !== pv.x2 || pv.y1 !== pv.y2)) items.push(pv);
    else if (!pv && tool === "room") { /* plain click: ignore */ }
    draw();
  }
  cv.addEventListener("pointerup", endDrag);
  cv.addEventListener("pointercancel", () => { drag = null; draw(); });

  // ---------- toolbar ----------
  const bar = $("tools");
  TOOLS.forEach(([id, text]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tool-btn"; b.textContent = text; b.dataset.tool = id;
    b.setAttribute("aria-pressed", String(id === tool));
    b.onclick = () => { finishRoute(); tool = id; bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); };
    bar.appendChild(b);
  });
  function finishRoute() {
    if (cur.length >= 2) items.push({ t: "route", alt: tool === "alt", pts: cur.slice() });
    cur = []; draw();
  }
  function say(msg) { const s = $("status"); s.textContent = msg; setTimeout(() => (s.textContent = ""), 2500); }
  $("finishRoute").onclick = finishRoute;
  $("undo").onclick = () => { if (cur.length) cur.pop(); else items.pop(); draw(); };
  $("clear").onclick = () => { if (confirm("გსურს მთელი გეგმის გასუფთავება?")) { items = []; cur = []; draw(); } };
  $("tpl").onchange = (e) => {
    const k = e.target.value; if (!k) return;
    if (!items.length || confirm("ახალი შაბლონი ჩაანაცვლებს მიმდინარე გეგმას. გავაგრძელოთ?")) { items = JSON.parse(JSON.stringify(TEMPLATES[k])); cur = []; draw(); }
    e.target.value = "";
  };
  $("save").onclick = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); say("შენახულია ✔"); } catch (err) { say("ბრაუზერში შენახვა ვერ მოხერხდა"); } };
  $("png").onclick = () => cv.toBlob((blob) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ekospark-evacuation-plan.png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("print").onclick = () => window.print();

  try { const s = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(s)) items = s.filter((x) => x && typeof x.t === "string" && (x.t !== "route" || Array.isArray(x.pts))); } catch (e) {}
  draw();
})();

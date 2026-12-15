/* Nền chuyển động dùng chung cho mọi trang: các điểm (trạm) trôi chậm, nối nhau khi ở gần,
   thỉnh thoảng một "gói dữ liệu" sáng chạy dọc một đường nối.
   - Máy bật "giảm chuyển động" (Windows tắt Animation effects): vẫn chuyển động
     nhưng chậm hơn một nửa và ít gói dữ liệu hơn, không có gì nhấp nháy
   - Chuyển sang tab khác: tạm dừng để đỡ tốn pin
   Muốn chỉnh: SPEED (tốc độ trôi), LINK (khoảng cách nối), MAX_PACKETS (số gói cùng lúc) */
(function () {
  const cv = document.getElementById("bg");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPEED = calm ? 0.12 : 0.28, LINK = 170, MAX_PACKETS = calm ? 3 : 6;
  const CYAN = "95,212,245", VIOLET = "169,139,255";
  let W = 0, H = 0, nodes = [], packets = [], last = 0, nextPacket = 0, raf = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function size() {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(80, Math.round(W * H / 20000));
    while (nodes.length < n) {
      const a = rnd(0, Math.PI * 2), v = rnd(.4, 1) * SPEED;
      nodes.push({ x: rnd(0, W), y: rnd(0, H), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1, 2.2), hub: Math.random() < .12 });
    }
    nodes.length = n;
  }
  function draw(now) {
    const dt = Math.min(50, now - last || 16); last = now;
    ctx.clearRect(0, 0, W, H);
    for (const p of nodes) {
      p.x += p.vx * dt / 16; p.y += p.vy * dt / 16;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    }
    const L = [];
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) L.push([a, b, d]);
    }
    ctx.lineWidth = 1;
    for (const [a, b, d] of L) {
      ctx.strokeStyle = `rgba(${CYAN},${(1 - d / LINK) * .16})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const p of nodes) {
      ctx.fillStyle = p.hub ? `rgba(${VIOLET},.6)` : `rgba(${CYAN},.42)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.hub ? p.r + 1 : p.r, 0, 7); ctx.fill();
    }
    if (now > nextPacket && packets.length < MAX_PACKETS && L.length) {
      const [a, b] = L[(Math.random() * L.length) | 0];
      packets.push({ a, b, t: 0, c: Math.random() < .25 ? VIOLET : CYAN });
      nextPacket = now + (calm ? rnd(900, 1800) : rnd(250, 700));
    }
    const dur = calm ? 2600 : 1500;
    packets = packets.filter(k => (k.t += dt / dur) < 1 && Math.hypot(k.a.x - k.b.x, k.a.y - k.b.y) < LINK * 1.2);
    for (const k of packets) {
      const x = k.a.x + (k.b.x - k.a.x) * k.t, y = k.a.y + (k.b.y - k.a.y) * k.t, f = Math.sin(Math.PI * k.t);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 11);
      g.addColorStop(0, `rgba(${k.c},${.95 * f})`); g.addColorStop(1, `rgba(${k.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }
  size(); last = performance.now(); raf = requestAnimationFrame(draw);
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); }
  });
})();

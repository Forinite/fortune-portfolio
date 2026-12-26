// Hero: a live mesh of devices finding each other and passing messages along.
(() => {
  const cv = document.getElementById("mesh");
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, nodes = [], packets = [], dpr = Math.min(devicePixelRatio || 1, 2);
  const LINK = 170;

  function resize() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (W * H) / 16000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() < 0.15 ? 3 : 1.8,
    }));
  }
  function neighbours(a) {
    return nodes.filter((b) => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < LINK);
  }
  function spawn() {
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    const nb = neighbours(a);
    if (nb.length) packets.push({ from: a, to: nb[Math.floor(Math.random() * nb.length)], t: 0, hops: 4 });
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(236,235,230,${0.12 * (1 - d / LINK)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = n.r > 2 ? "#c8ff3d" : "rgba(236,235,230,.55)";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
    }
    // messages hopping device to device
    for (const p of packets) {
      p.t += 0.025;
      const x = p.from.x + (p.to.x - p.from.x) * p.t, y = p.from.y + (p.to.y - p.from.y) * p.t;
      ctx.fillStyle = "#c8ff3d";
      ctx.shadowColor = "#c8ff3d"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
      if (p.t >= 1) {
        p.hops--;
        const nb = neighbours(p.to).filter((n) => n !== p.from);
        if (p.hops > 0 && nb.length) { p.from = p.to; p.to = nb[Math.floor(Math.random() * nb.length)]; p.t = 0; }
        else p.done = true;
      }
    }
    packets = packets.filter((p) => !p.done);
    if (packets.length < 6 && Math.random() < 0.05) spawn();
    if (!reduce) requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  resize(); frame();
})();

// Paper Chess card: a board mid-game with a "trap door" square.
(() => {
  const el = document.getElementById("chess");
  if (!el) return;
  const pos = ["♜ ♝♛♚♝ ♜", "♟♟♟♟ ♟♟♟", "  ♞  ♞  ", "    ♟   ", "  ♗ ♙   ", "     ♘  ", "♙♙♙♙ ♙♙♙", "♖♘♗♕♔  ♖"];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const s = document.createElement("span");
    s.className = (r + c) % 2 ? "d" : "l";
    if ((r === 3 && c === 7) || (r === 4 && c === 0)) s.className = "trap";
    s.textContent = (pos[r][c] || " ").trim();
    el.append(s);
  }
})();

// Reveal sections as they scroll in.
(() => {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  document.getElementById("yr").textContent = new Date().getFullYear();
})();

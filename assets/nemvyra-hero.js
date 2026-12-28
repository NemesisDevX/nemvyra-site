/**
 * Nemvyra Signature Parametric Topological Hero (Canvas 2D, zero WebGL overhead)
 *
 * Original mathematical surface: coupled harmonic ribbon manifold (Lissajous-torus lattice)
 * with emerald/mint wireframe filaments and precision technical crosshairs.
 * - High-DPI crisp scaling (capped at DPR 2 for low-power mobile GPUs)
 * - Smooth pointer parallax & subtle scroll phase modulation
 * - Theme-aware materials (Dark Graphite luminous mint vs Porcelain architectural emerald ink)
 * - Instant non-blocking first paint, prefers-reduced-motion static render, hidden-tab pause.
 */
(function () {
  "use strict";

  function initHeroCanvas(canvas) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isLowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    var width = 0, height = 0, dpr = 1;
    var rafId = 0, visible = true, pageVisible = !document.hidden;
    var pointerX = 0.0, pointerY = 0.0, targetPX = 0.0, targetPY = 0.0;
    var scrollPhase = 0.0, t = 0.35;

    var uSteps = isLowPower ? 38 : 58;
    var vSteps = isLowPower ? 14 : 20;

    function getPalette() {
      var light = document.documentElement.getAttribute("data-theme") === "light";
      return light
        ? {
            primary: "13, 94, 71",
            secondary: "20, 128, 96",
            tick: "15, 28, 22",
            node: "#0d684d",
            alphaBase: 0.24,
            alphaPeak: 0.56,
          }
        : {
            primary: "99, 212, 168",
            secondary: "24, 122, 94",
            tick: "180, 216, 202",
            node: "#89e3c0",
            alphaBase: 0.14,
            alphaPeak: 0.62,
          };
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) {
        width = 0;
        height = 0;
        return;
      }
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, isLowPower ? 1.25 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame();
    }

    function project(x, y, z, cx, cy, scale) {
      var fov = 3.9;
      var dz = fov + z;
      var factor = fov / Math.max(0.8, dz);
      return {
        x: cx + x * scale * factor,
        y: cy + y * scale * factor,
        depth: factor,
      };
    }

    function manifold(u, v, time) {
      var R = 1.18 + 0.14 * Math.sin(3 * u + time * 0.55);
      var twist = u * 1.5 + time * 0.28 + scrollPhase * 0.9;
      var r = (0.36 + 0.12 * Math.cos(2 * u - time * 0.4)) * (0.85 + 0.25 * Math.sin(v * 2));
      var x = (R + r * Math.cos(v + twist)) * Math.cos(u);
      var y = (R + r * Math.cos(v + twist)) * Math.sin(u) * 0.72 + 0.24 * Math.sin(2 * u + time * 0.35);
      var z = r * Math.sin(v + twist) + 0.32 * Math.cos(3 * u - time * 0.4);

      // Rotate slightly by pointer
      var ay = 0.42 + pointerX * 0.36 + time * 0.08;
      var ax = -0.34 + pointerY * 0.24;
      var cosY = Math.cos(ay), sinY = Math.sin(ay);
      var x1 = x * cosY - z * sinY;
      var z1 = x * sinY + z * cosY;
      var cosX = Math.cos(ax), sinX = Math.sin(ax);
      var y2 = y * cosX - z1 * sinX;
      var z2 = y * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    }

    function renderFrame() {
      if (width < 20 || height < 20) return;
      ctx.clearRect(0, 0, width, height);
      var pal = getPalette();
      var isRtl = document.documentElement.getAttribute("dir") === "rtl";
      var narrow = width < 760;
      var cx = narrow ? width * 0.5 : (isRtl ? width * 0.26 : width * 0.74);
      var cy = height * (narrow ? 0.52 : 0.48);
      var scale = Math.min(width, height) * (narrow ? 0.30 : 0.34);

      // Technical crosshairs & outer precision ring
      ctx.save();
      ctx.strokeStyle = "rgba(" + pal.tick + ", 0.11)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(cx - scale * 1.82, cy);
      ctx.lineTo(cx - scale * 1.54, cy);
      ctx.moveTo(cx + scale * 1.54, cy);
      ctx.lineTo(cx + scale * 1.82, cy);
      ctx.moveTo(cx, cy - scale * 1.82);
      ctx.lineTo(cx, cy - scale * 1.54);
      ctx.moveTo(cx, cy + scale * 1.54);
      ctx.lineTo(cx, cy + scale * 1.82);
      ctx.stroke();
      ctx.restore();

      // Draw longitudinal emerald/mint parametric filaments
      var i, j, u, v, pt, p;
      for (j = 0; j < vSteps; j++) {
        v = (j / vSteps) * Math.PI * 2;
        var accent = (j % 4 === 0);
        ctx.beginPath();
        for (i = 0; i <= uSteps; i++) {
          u = (i / uSteps) * Math.PI * 2;
          pt = manifold(u, v, t);
          p = project(pt.x, pt.y, pt.z, cx, cy, scale);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = accent
          ? "rgba(" + pal.primary + ", " + pal.alphaPeak + ")"
          : "rgba(" + pal.secondary + ", " + pal.alphaBase + ")";
        ctx.lineWidth = accent ? 1.15 : 0.72;
        ctx.stroke();
      }

      // Draw sparse cross-ribs for topological depth
      var ribStride = isLowPower ? 6 : 4;
      for (i = 0; i < uSteps; i += ribStride) {
        u = (i / uSteps) * Math.PI * 2;
        ctx.beginPath();
        for (j = 0; j <= vSteps; j++) {
          v = (j / vSteps) * Math.PI * 2;
          pt = manifold(u, v, t);
          p = project(pt.x, pt.y, pt.z, cx, cy, scale);
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(" + pal.primary + ", " + (pal.alphaBase * 0.85) + ")";
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }

      // Key topological anchor nodes
      ctx.fillStyle = pal.node;
      for (i = 0; i < 12; i++) {
        u = (i / 12) * Math.PI * 2;
        pt = manifold(u, u * 0.5, t);
        p = project(pt.x, pt.y, pt.z, cx, cy, scale);
        var rad = 1.6 + Math.max(0, (p.depth - 0.8)) * 2.2;
        ctx.globalAlpha = 0.35 + Math.max(0, Math.min(0.65, (p.depth - 0.75) * 1.4));
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop() {
      rafId = 0;
      if (!visible || !pageVisible || reduceMotion) return;
      pointerX += (targetPX - pointerX) * 0.06;
      pointerY += (targetPY - pointerY) * 0.06;
      t += 0.0085;
      renderFrame();
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (!reduceMotion && !rafId && visible && pageVisible) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    resize();
    renderFrame();
    start();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("nemvyra:theme", renderFrame);
    window.addEventListener("nemvyra:lang", function () {
      resize();
      start();
    });
    window.addEventListener("pointermove", function (e) {
      if (reduceMotion) return;
      targetPX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }, { passive: true });
    window.addEventListener("scroll", function () {
      scrollPhase = Math.min(1.5, window.scrollY / 900);
      if (reduceMotion) renderFrame();
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    });

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) { resize(); start(); }
        else if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
      });
      obs.observe(canvas);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("canvas[data-nemvyra-hero]").forEach(initHeroCanvas);
  });
})();

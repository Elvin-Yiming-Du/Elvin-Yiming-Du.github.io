(function () {
  "use strict";

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Lightweight Interactive Neural/Constellation Canvas (Hero background)
  function initNeuralCanvas() {
    if (prefersReduced) return;
    if (document.getElementById("neural-bg-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "neural-bg-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 520;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    const mouse = { x: -9999, y: -9999 };
    let rafId = null;

    function resize() {
      width = window.innerWidth;
      height = 520;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(48, Math.max(22, Math.floor(width / 34)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.8 + 1.1,
      }));
    }

    function isDark() {
      return document.documentElement.getAttribute("data-theme") === "dark";
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const dark = isDark();
      const dotColor = dark ? "rgba(129, 178, 255, 0.52)" : "rgba(37, 99, 235, 0.34)";
      const lineRGB = dark ? "129, 178, 255" : "37, 99, 235";
      const maxDist = 135;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Gentle mouse pull
        const mdx = mouse.x - n.x;
        const mdy = mouse.y - n.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 160 && mdist > 1) {
          n.x += (mdx / mdist) * 0.25;
          n.y += (mdy / mdist) * 0.25;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (dark ? 0.22 : 0.16);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener(
      "mousemove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    window.addEventListener(
      "mouseleave",
      () => {
        mouse.x = -9999;
        mouse.y = -9999;
      },
      { passive: true }
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    });

    resize();
    rafId = requestAnimationFrame(draw);
  }

  // 2. Smooth Scroll-Reveal Animations
  function initScrollReveal() {
    if (prefersReduced || !("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll(
      ".reveal-on-scroll, .publications ol.bibliography > li, .exp-entry"
    );
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el, idx) => {
      el.classList.add("reveal-ready");
      el.style.transitionDelay = `${Math.min((idx % 4) * 55, 165)}ms`;
      observer.observe(el);
    });
  }

  // 3. Click-to-Zoom Lightbox for Publication Preview Figures
  function initPubLightbox() {
    const previews = document.querySelectorAll(".publications img.preview");
    if (!previews.length) return;

    const overlay = document.createElement("div");
    overlay.id = "pub-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    const imgEl = document.createElement("img");
    imgEl.alt = "Publication figure preview";
    overlay.appendChild(imgEl);
    document.body.appendChild(overlay);

    const close = () => overlay.classList.remove("open");
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    previews.forEach((img) => {
      img.title = "Click to enlarge figure";
      img.addEventListener("click", (e) => {
        e.preventDefault();
        imgEl.src = img.currentSrc || img.src;
        imgEl.alt = img.alt || "Publication figure";
        overlay.classList.add("open");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNeuralCanvas();
    initScrollReveal();
    initPubLightbox();
  });
})();

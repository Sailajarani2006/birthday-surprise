/**
 * ============================================================================
 * VISUAL PARTICLE & CELEBRATION EFFECTS
 * - Welcome Screen Floating Hearts, Sparkles & Confetti Canvas
 * - Global Confetti & Glowing Hearts Explosion Engine
 * - Final Section Starfield & Fireworks Show
 * ============================================================================
 */

(function () {
  const PASTEL_COLORS = [
    "#ff85b3",
    "#ffd6e7",
    "#cbb2fe",
    "#e5d4ff",
    "#f3d58d",
    "#ffffff",
    "#ffb3c6",
  ];

  function drawHeart(ctx, x, y, size, color, alpha, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation || 0);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.65);
    ctx.bezierCurveTo(-s * 1.3, -s * 0.25, -s * 0.7, -s * 1.3, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.7, -s * 1.3, s * 1.3, -s * 0.25, 0, s * 0.65);
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
   * 1. WELCOME FLOATING HEARTS, SPARKLES & CONFETTI
   * ------------------------------------------------------------------------ */
  function initWelcomeCanvas() {
    const canvas = document.getElementById("welcome-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      width = canvas.width = parent ? parent.clientWidth : window.innerWidth;
      height = canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 10,
      vy: -(0.25 + Math.random() * 0.65),
      vx: (Math.random() - 0.5) * 0.35,
      kind: idx % 3 === 0 ? "heart" : idx % 3 === 1 ? "confetti" : "sparkle",
      color: PASTEL_COLORS[idx % PASTEL_COLORS.length],
      alpha: 0.35 + Math.random() * 0.45,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
    }));

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y < -30) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        if (p.kind === "heart") {
          drawHeart(ctx, p.x, p.y, p.size * 1.1, p.color, p.alpha, Math.sin(p.rot) * 0.25);
        } else if (p.kind === "confetti") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.4, -p.size * 0.2, p.size * 0.8, p.size * 0.42);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.rot * 2));
          ctx.fillStyle = "#f3d58d";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(tick);
    }

    tick();
  }

  /* ------------------------------------------------------------------------
   * 2. GLOBAL CONFETTI & HEARTS BURST ENGINE
   * ------------------------------------------------------------------------ */
  class CelebrationEngine {
    constructor() {
      this.canvas = document.getElementById("celebration-canvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.particles = [];
      this.running = false;
      if (this.canvas) {
        this.resize();
        window.addEventListener("resize", () => this.resize());
      }
    }

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    burst(options = {}) {
      if (!this.ctx) return;
      const {
        x = window.innerWidth / 2,
        y = window.innerHeight * 0.55,
        count = 90,
        includeHearts = true,
        spread = 11,
      } = options;

      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
        const speed = 4 + Math.random() * spread;
        const isHeart = includeHearts && i % 4 === 0;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
          vy: Math.sin(angle) * speed - Math.random() * 2,
          gravity: 0.19 + Math.random() * 0.08,
          drag: 0.985,
          size: isHeart ? 11 + Math.random() * 9 : 7 + Math.random() * 6,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          isHeart,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          life: 1,
          decay: 0.008 + Math.random() * 0.008,
        });
      }
      this.ensureLoop();
    }

    shower(count = 110) {
      if (!this.ctx) return;
      for (let i = 0; i < count; i += 1) {
        const isHeart = i % 3 === 0;
        this.particles.push({
          x: Math.random() * window.innerWidth,
          y: -20 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 3.5,
          vy: 2.5 + Math.random() * 4.2,
          gravity: 0.05,
          drag: 0.995,
          size: isHeart ? 12 + Math.random() * 9 : 7 + Math.random() * 6,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          isHeart,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          life: 1,
          decay: 0.0045 + Math.random() * 0.004,
        });
      }
      this.ensureLoop();
    }

    ensureLoop() {
      if (this.running) return;
      this.running = true;
      const step = () => {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles = this.particles.filter((p) => {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          p.life -= p.decay;

          if (p.life <= 0 || p.y > this.canvas.height + 60) {
            return false;
          }

          if (p.isHeart) {
            this.ctx.save();
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 10;
            drawHeart(this.ctx, p.x, p.y, p.size, p.color, Math.max(0, p.life), Math.sin(p.rot) * 0.35);
            this.ctx.restore();
          } else {
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rot);
            this.ctx.globalAlpha = Math.max(0, p.life);
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
            this.ctx.restore();
          }
          return true;
        });

        if (this.particles.length > 0) {
          requestAnimationFrame(step);
        } else {
          this.running = false;
          this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
      };
      requestAnimationFrame(step);
    }
  }

  /* ------------------------------------------------------------------------
   * 3. FINAL WISH STARFIELD & FIREWORKS SHOW
   * ------------------------------------------------------------------------ */
  class FireworksShow {
    constructor() {
      this.canvas = document.getElementById("fireworks-canvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.sparks = [];
      this.stars = [];
      this.width = 0;
      this.height = 0;
      this.active = false;
      this.autoTimer = null;

      if (this.canvas) {
        this.resize();
        window.addEventListener("resize", () => this.resize());
        this.animate();
      }
    }

    resize() {
      if (!this.canvas) return;
      const parent = this.canvas.parentElement;
      this.width = this.canvas.width = parent ? parent.clientWidth : window.innerWidth;
      this.height = this.canvas.height = parent ? parent.clientHeight : window.innerHeight;
      this.stars = Array.from({ length: 75 }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.8 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    launch(x, y) {
      if (!this.ctx) return;
      const cx = x ?? this.width * (0.18 + Math.random() * 0.64);
      const cy = y ?? this.height * (0.18 + Math.random() * 0.42);
      const palette = ["#ff85b3", "#f3d58d", "#e5d4ff", "#ffffff", "#ffb7d2"];
      const color = palette[Math.floor(Math.random() * palette.length)];

      for (let i = 0; i < 46; i += 1) {
        const angle = (Math.PI * 2 * i) / 46 + (Math.random() - 0.5) * 0.14;
        const speed = 1.8 + Math.random() * 4.4;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          life: 1,
          decay: 0.013 + Math.random() * 0.01,
          size: 2 + Math.random() * 2.2,
        });
      }
    }

    startAutoShow() {
      if (this.active) return;
      this.active = true;
      this.launch();
      setTimeout(() => this.launch(), 450);
      this.autoTimer = setInterval(() => {
        if (document.visibilityState === "visible") {
          this.launch();
        }
      }, 2200);
    }

    animate() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      const t = Date.now() * 0.002;
      for (const s of this.stars) {
        const alpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(t + s.phase));
        this.ctx.fillStyle = `rgba(255, 246, 224, ${alpha.toFixed(2)})`;
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.sparks = this.sparks.filter((sp) => {
        sp.vx *= 0.97;
        sp.vy = sp.vy * 0.97 + 0.045;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= sp.decay;
        if (sp.life <= 0) return false;

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, sp.life);
        this.ctx.fillStyle = sp.color;
        this.ctx.shadowColor = sp.color;
        this.ctx.shadowBlur = 12;
        this.ctx.beginPath();
        this.ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
        return true;
      });

      requestAnimationFrame(() => this.animate());
    }
  }

  initWelcomeCanvas();
  window.celebrationEffects = new CelebrationEngine();
  window.fireworksShow = new FireworksShow();
})();

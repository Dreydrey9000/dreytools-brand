/*!
 * One-Person Software — motion background injector v2
 * Drops aurora gradient + canvas particles + cursor glow into any page.
 * Uses prepended DIVs (not body::before) so it never collides with app's own styles.
 *
 * Usage:  <script src="https://brand.dreytools.com/ops.js" defer></script>
 * Size:   ~3KB. Zero dependencies. Respects prefers-reduced-motion.
 */
(function () {
  if (window.__ops_motion_injected) return;
  window.__ops_motion_injected = true;

  function init() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // STYLES
    const style = document.createElement('style');
    style.id = 'ops-motion-styles';
    style.textContent = `
      #ops-aurora{
        position:fixed; inset:-20%; z-index:0; pointer-events:none;
        background:
          radial-gradient(ellipse 50% 40% at 20% 25%, rgba(34,211,238,.22), transparent 60%),
          radial-gradient(ellipse 40% 35% at 80% 75%, rgba(245,158,11,.14), transparent 60%),
          radial-gradient(ellipse 45% 30% at 55% 100%, rgba(236,72,153,.1), transparent 60%);
        filter: blur(60px) saturate(1.3);
        animation: ops-aurora-drift 32s ease-in-out infinite alternate;
      }
      @keyframes ops-aurora-drift {
        0%   { transform: translate(0,0) rotate(0deg) scale(1); }
        50%  { transform: translate(4%,-3%) rotate(2deg) scale(1.03); }
        100% { transform: translate(-3%,5%) rotate(-2deg) scale(.98); }
      }
      #ops-particles{ position:fixed; inset:0; z-index:1; pointer-events:none; }
      #ops-cursor-glow{
        position:fixed; width:500px; height:500px; border-radius:50%;
        background: radial-gradient(circle, rgba(34,211,238,.12) 0%, transparent 55%);
        pointer-events:none; transform: translate(-50%,-50%);
        opacity:0; transition: opacity .4s; z-index:2;
        mix-blend-mode: screen; filter: blur(20px);
      }
      #ops-cursor-glow.on{ opacity:1; }
      @media (hover:none){ #ops-cursor-glow{ display:none; } }
    `;
    document.head.appendChild(style);

    // ELEMENTS — prepended so they sit behind app content (which stacks at higher z-index naturally)
    const aurora = document.createElement('div');
    aurora.id = 'ops-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    document.body.prepend(aurora);

    const canvas = document.createElement('canvas');
    canvas.id = 'ops-particles';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const glow = document.createElement('div');
    glow.id = 'ops-cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.prepend(glow);

    // Cursor glow
    let raf = null;
    document.addEventListener('pointermove', (e) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
        glow.classList.add('on');
      });
    });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));

    if (reduced) return;

    // Particle field
    const ctx = canvas.getContext('2d');
    let W, H, DPR;
    const particles = [];
    const mouse = { x: -9999, y: -9999 };
    const isMobile = window.matchMedia('(max-width: 820px), (hover: none)').matches;
    const COUNT = isMobile ? 20 : 44;

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.width = Math.floor(innerWidth * DPR);
      H = canvas.height = Math.floor(innerHeight * DPR);
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25 * DPR,
        vy: (Math.random() - 0.5) * 0.25 * DPR,
        r: (Math.random() * 1.4 + 0.4) * DPR,
        a: Math.random() * 0.5 + 0.2,
      });
    }
    window.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX * DPR; mouse.y = e.clientY * DPR;
    });
    window.addEventListener('pointerleave', () => {
      mouse.x = -9999; mouse.y = -9999;
    });

    function loop() {
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        const R = 140 * DPR;
        if (d2 < R * R) {
          const d = Math.sqrt(d2);
          const push = (R - d) / R * 1.8;
          p.x += (dx / d) * push; p.y += (dy / d) * push;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, ' + p.a + ')';
        ctx.fill();
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          const MAX = 110 * DPR;
          if (d2 < MAX * MAX) {
            const alpha = (1 - Math.sqrt(d2) / MAX) * 0.18;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(34, 211, 238, ' + alpha + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

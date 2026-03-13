'use client';

import React, { useRef, useEffect, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const mouse = useRef({ x: -9999, y: -9999 });
  const animFrame = useRef(0);
  const dims = useRef({ w: 0, h: 0 });
  const isVisible = useRef(true);

  // ── Tuning ──
  const CONNECTION_DISTANCE_MOBILE = 100;
  const CONNECTION_DISTANCE_DESKTOP = 140;
  const MOUSE_RADIUS = 120;
  const SPEED = 0.7;

  const initParticles = useCallback((w: number, h: number) => {
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 40 : 90;
    const arr: Particle[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * SPEED * 2,
        vy: (Math.random() - 0.5) * SPEED * 2,
        radius: Math.random() * 1.5 + 1,
      });
    }
    particles.current = arr;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // ── Resize ──
    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const prevW = dims.current.w;
      const prevH = dims.current.h;
      dims.current = { w, h };
      if (particles.current.length === 0) {
        initParticles(w, h);
      } else {
        // Reposition particles that are outside the new bounds
        for (const p of particles.current) {
          if (prevW > 0 && prevH > 0) {
            p.x = (p.x / prevW) * w;
            p.y = (p.y / prevH) * h;
          }
          if (p.x > w) p.x = w;
          if (p.y > h) p.y = h;
        }
      }
    };
    resize();
    window.addEventListener('resize', resize);

    // ── Mouse — convert page coords to section-relative coords ──
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      mouse.current = { x: -9999, y: -9999 };
    };
    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);

    // ── Theme-aware colour cache via MutationObserver ──
    let dotColor = 'rgba(255,255,255,';
    let lineColor = 'rgba(255,255,255,';

    const updateColors = () => {
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) {
        dotColor = 'rgba(255,255,255,';
        lineColor = 'rgba(255,255,255,';
      } else {
        dotColor = 'rgba(0,0,0,';
        lineColor = 'rgba(0,0,0,';
      }
    };
    updateColors();

    const themeObserver = new MutationObserver(updateColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // ── Visibility observer — pause when off-screen ──
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { threshold: 0 }
    );
    const parent = canvas.parentElement;
    if (parent) visibilityObserver.observe(parent);

    const CONNECTION_DISTANCE = window.innerWidth < 768 ? CONNECTION_DISTANCE_MOBILE : CONNECTION_DISTANCE_DESKTOP;

    // ── Animation ──
    const animate = () => {
      // Skip rendering when off-screen
      if (!isVisible.current) {
        animFrame.current = requestAnimationFrame(animate);
        return;
      }

      const { w, h } = dims.current;
      ctx.clearRect(0, 0, w, h);

      const mx = mouse.current.x;
      const my = mouse.current.y;
      const pts = particles.current;

      // Update positions
      for (const p of pts) {
        // Mouse repulsion
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS && dist > 0) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
          p.vx += (dx / dist) * force * 1.5;
          p.vy += (dy / dist) * force * 1.5;
        }

        // Damping
        p.vx *= 0.97;
        p.vy *= 0.97;

        // Minimum drift so particles don't freeze
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed < SPEED * 0.3) {
          p.vx += (Math.random() - 0.5) * 0.1;
          p.vy += (Math.random() - 0.5) * 0.1;
        }

        // Clamp max speed
        if (speed > 3) {
          p.vx = (p.vx / speed) * 3;
          p.vy = (p.vy / speed) * 3;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0) { p.x = 0; p.vx *= -1; }
        if (p.x > w) { p.x = w; p.vx *= -1; }
        if (p.y < 0) { p.y = 0; p.vy *= -1; }
        if (p.y > h) { p.y = h; p.vy *= -1; }
      }

      // Draw connections
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DISTANCE) {
            const alpha = (1 - dist / CONNECTION_DISTANCE) * 0.35;
            ctx.beginPath();
            ctx.strokeStyle = `${lineColor}${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw lines from particles to mouse
      if (mx > -999 && my > -999) {
        for (const p of pts) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DISTANCE * 1.5) {
            const alpha = (1 - dist / (CONNECTION_DISTANCE * 1.5)) * 0.4;
            ctx.beginPath();
            ctx.strokeStyle = `${lineColor}${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }
      }

      // Draw dots
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${dotColor}0.7)`;
        ctx.fill();
      }

      animFrame.current = requestAnimationFrame(animate);
    };

    animFrame.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrame.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}

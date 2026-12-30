"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  color: string;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const PALETTE = [
  "29, 78, 216",   // Cobalt Blue (#1D4ED8)
  "37, 99, 235",   // Blue 600 (#2563EB)
  "15, 118, 110",  // Deep Teal AI (#0F766E)
  "100, 116, 139", // Slate 500 (#64748B)
];

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    const ripples: Ripple[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const createParticles = (w: number, h: number) => {
      const area = w * h;
      const count = Math.min(110, Math.max(42, Math.floor(area / 14500)));
      const next: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.18 + Math.random() * 0.34;
        next.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          baseRadius: 1.5 + Math.random() * 2.1,
          color: PALETTE[i % PALETTE.length],
          alpha: 0.38 + Math.random() * 0.38,
        });
      }
      return next;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const handleClick = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      const cx = e.clientX;
      const cy = e.clientY;

      ripples.push({
        x: cx,
        y: cy,
        radius: 6,
        maxRadius: 170,
        alpha: 0.28,
      });

      // Gentle radial pulse on nearby particles
      for (const p of particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 175) {
          const force = ((175 - dist) / 175) * 2.6;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("click", handleClick);

    const LINK_DIST = 132;
    const POINTER_RADIUS = 190;

    const renderStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < LINK_DIST) {
            const opacity = (1 - dist / LINK_DIST) * 0.14;
            ctx.strokeStyle = `rgba(29, 78, 216, ${opacity.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.baseRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      renderStatic();
      return () => {
        window.removeEventListener("resize", resize);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseleave", handleMouseLeave);
        window.removeEventListener("click", handleClick);
      };
    }

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft ambient halo following cursor
      if (pointer.active) {
        const gradient = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          POINTER_RADIUS * 1.15
        );
        gradient.addColorStop(0, "rgba(29, 78, 216, 0.08)");
        gradient.addColorStop(0.5, "rgba(15, 118, 110, 0.04)");
        gradient.addColorStop(1, "rgba(248, 250, 252, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, POINTER_RADIUS * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 4.2;
        r.alpha *= 0.94;
        if (r.radius >= r.maxRadius || r.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(29, 78, 216, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Update particle kinematics
      for (const p of particles) {
        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);

          // Gentle magnetic attraction at mid-range, soft cushion very close to cursor
          if (dist < POINTER_RADIUS && dist > 1) {
            const normalized = 1 - dist / POINTER_RADIUS;
            if (dist < 42) {
              p.vx -= (dx / dist) * normalized * 0.16;
              p.vy -= (dy / dist) * normalized * 0.16;
            } else {
              p.vx += (dx / dist) * normalized * 0.045;
              p.vy += (dy / dist) * normalized * 0.045;
            }
          }
        }

        // Smooth damping back toward organic drift speed
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 1.35) {
          p.vx *= 0.95;
          p.vy *= 0.95;
        } else if (speed < 0.14) {
          p.vx *= 1.02;
          p.vy *= 1.02;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Wrap softly around viewport edges
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
      }

      // Draw inter-particle connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * 0.18;
            ctx.strokeStyle = `rgba(30, 64, 175, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Draw cursor constellation lines
        if (pointer.active) {
          const distToPointer = Math.hypot(pointer.x - p.x, pointer.y - p.y);
          if (distToPointer < POINTER_RADIUS) {
            const alpha = (1 - distToPointer / POINTER_RADIUS) * 0.36;
            ctx.strokeStyle = `rgba(15, 118, 110, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Draw particle dot
        const nearPointer =
          pointer.active && Math.hypot(pointer.x - p.x, pointer.y - p.y) < POINTER_RADIUS;
        const radius = nearPointer ? p.baseRadius * 1.35 : p.baseRadius;
        const alpha = nearPointer ? Math.min(0.92, p.alpha + 0.28) : p.alpha;

        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(tick);
    };

    animationFrameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}


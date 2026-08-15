import React, { useEffect, useRef } from 'react';

interface AmbientMetaballsProps {
  className?: string;
  speed?: number;
}

export const AmbientMetaballs: React.FC<AmbientMetaballsProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse tracking for gentle fluid response
    const mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // 4 Soothing, warm ambient light spheres
    const blobs = [
      {
        x: width * 0.2,
        y: height * 0.25,
        radius: Math.min(width, height) * 0.45,
        color1: 'rgba(216, 120, 90, 0.18)', // Warm Terracotta Coral
        color2: 'rgba(251, 248, 245, 0)',
        vx: 0.0004,
        vy: 0.0003,
        phase: 0,
      },
      {
        x: width * 0.8,
        y: height * 0.35,
        radius: Math.min(width, height) * 0.5,
        color1: 'rgba(235, 190, 130, 0.22)', // Soft Ochre Sand
        color2: 'rgba(251, 248, 245, 0)',
        vx: 0.0003,
        vy: 0.0005,
        phase: Math.PI / 2,
      },
      {
        x: width * 0.35,
        y: height * 0.8,
        radius: Math.min(width, height) * 0.48,
        color1: 'rgba(120, 180, 140, 0.15)', // Calming Sage Emerald
        color2: 'rgba(251, 248, 245, 0)',
        vx: 0.0005,
        vy: 0.0004,
        phase: Math.PI,
      },
      {
        x: width * 0.7,
        y: height * 0.75,
        radius: Math.min(width, height) * 0.42,
        color1: 'rgba(240, 160, 145, 0.16)', // Gentle Soft Rose
        color2: 'rgba(251, 248, 245, 0)',
        vx: 0.0003,
        vy: 0.0003,
        phase: (Math.PI * 3) / 2,
      },
    ];

    let t = 0;

    const render = () => {
      t += 0.008;

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.02;
      mouse.y += (mouse.targetY - mouse.y) * 0.02;

      ctx.clearRect(0, 0, width, height);

      // Render each soothing fluid orb
      blobs.forEach((blob, index) => {
        // Slow organic motion (Lissajous curves)
        const offsetX = Math.sin(t * blob.vx * 100 + blob.phase) * (width * 0.08);
        const offsetY = Math.cos(t * blob.vy * 100 + blob.phase) * (height * 0.08);

        // Gentle reaction to cursor position
        const mouseFactor = index === 0 ? 0.04 : index === 1 ? -0.03 : 0.02;
        const currentX = blob.x + offsetX + (mouse.x - width / 2) * mouseFactor;
        const currentY = blob.y + offsetY + (mouse.y - height / 2) * mouseFactor;

        const radGrad = ctx.createRadialGradient(
          currentX,
          currentY,
          0,
          currentX,
          currentY,
          blob.radius
        );
        radGrad.addColorStop(0, blob.color1);
        radGrad.addColorStop(0.7, blob.color1.replace(/[^,]+(?=\))/, '0.04'));
        radGrad.addColorStop(1, 'rgba(251, 248, 245, 0)');

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(currentX, currentY, blob.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      {/* 1. Subtle Architectural Campus Background Watermark Illustration */}
      <div
        className="absolute inset-0 bg-center bg-cover bg-no-repeat opacity-[0.06] mix-blend-multiply pointer-events-none filter blur-[0.5px]"
        style={{ backgroundImage: `url('/images/campus_bg_watermark.png')` }}
      />

      {/* 2. Fluid Soothing Light Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* 3. Soft Grain Noise Texture for Authentic Editorial Warmth */}
      <div className="absolute inset-0 bg-noise opacity-[0.035] mix-blend-multiply pointer-events-none" />
    </div>
  );
};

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

    // Mouse tracking & interactive state
    const mouse = { x: width / 2, y: height / 2, active: false, speedX: 0, speedY: 0 };
    let lastX = width / 2;
    let lastY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.speedX = e.clientX - lastX;
      mouse.speedY = e.clientY - lastY;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      lastX = e.clientX;
      lastY = e.clientY;

      // Spawn subtle interactive sparks on cursor move
      if (Math.random() < 0.4) {
        sparks.push({
          x: mouse.x + (Math.random() - 0.5) * 20,
          y: mouse.y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8 - 0.3,
          radius: Math.random() * 2.5 + 1,
          alpha: 0.35,
          color: Math.random() > 0.5 ? 'rgba(216, 120, 90,' : 'rgba(120, 180, 140,', // Terracotta or Sage
        });
      }
    };

    // Interactive Click Ripple Waves
    const ripples: Array<{ x: number; y: number; radius: number; maxRadius: number; alpha: number }> = [];

    const handleClick = (e: MouseEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: Math.min(width, height) * 0.25,
        alpha: 0.3,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    // Interactive Floating Sparks
    const sparks: Array<{ x: number; y: number; vx: number; vy: number; radius: number; alpha: number; color: string }> = [];

    // Interactive Subtle Campus Watch Mesh Nodes (30 floating nodes)
    const nodeCount = 28;
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1.5,
    }));

    // 4 Warm Ambient Light Blobs
    const blobs = [
      {
        x: width * 0.2,
        y: height * 0.25,
        radius: Math.min(width, height) * 0.45,
        color1: 'rgba(216, 120, 90, 0.16)', // Warm Terracotta Coral
        vx: 0.0004,
        vy: 0.0003,
        phase: 0,
      },
      {
        x: width * 0.8,
        y: height * 0.35,
        radius: Math.min(width, height) * 0.5,
        color1: 'rgba(235, 190, 130, 0.20)', // Soft Ochre Sand
        vx: 0.0003,
        vy: 0.0005,
        phase: Math.PI / 2,
      },
      {
        x: width * 0.35,
        y: height * 0.8,
        radius: Math.min(width, height) * 0.48,
        color1: 'rgba(120, 180, 140, 0.14)', // Calming Sage Emerald
        vx: 0.0005,
        vy: 0.0004,
        phase: Math.PI,
      },
      {
        x: width * 0.7,
        y: height * 0.75,
        radius: Math.min(width, height) * 0.42,
        color1: 'rgba(240, 160, 145, 0.15)', // Soft Rose
        vx: 0.0003,
        vy: 0.0003,
        phase: (Math.PI * 3) / 2,
      },
    ];

    let t = 0;

    const render = () => {
      t += 0.008;
      ctx.clearRect(0, 0, width, height);

      // 1. Render Soothing Warm Orbs
      blobs.forEach((blob, index) => {
        const offsetX = Math.sin(t * blob.vx * 100 + blob.phase) * (width * 0.08);
        const offsetY = Math.cos(t * blob.vy * 100 + blob.phase) * (height * 0.08);

        const mouseFactor = index === 0 ? 0.03 : index === 1 ? -0.02 : 0.02;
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
        radGrad.addColorStop(0.7, blob.color1.replace(/[^,]+(?=\))/, '0.03'));
        radGrad.addColorStop(1, 'rgba(251, 248, 245, 0)');

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(currentX, currentY, blob.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Render Interactive Click Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.08;
        r.alpha *= 0.94;

        if (r.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(216, 120, 90, ${r.alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3. Render Interactive Subtle Mesh Connections
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        // Draw Node Dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(180, 140, 110, 0.25)';
        ctx.fill();

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dx = other.x - node.x;
          const dy = other.y - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(200, 160, 130, ${(1 - dist / 130) * 0.12})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect to Cursor when close
        const dxMouse = mouse.x - node.x;
        const dyMouse = mouse.y - node.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < 180) {
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(216, 120, 90, ${(1 - distMouse / 180) * 0.22})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // 4. Render Interactive Cursor Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha *= 0.94;
        s.radius *= 0.97;

        if (s.alpha < 0.02 || s.radius < 0.2) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${s.color}${s.alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      {/* Interactive Light Ambient Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Subtle Grain Texture for Warm Editorial Feel */}
      <div className="absolute inset-0 bg-noise opacity-[0.03] mix-blend-multiply pointer-events-none" />
    </div>
  );
};

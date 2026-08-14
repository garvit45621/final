import React, { useEffect, useRef } from 'react';

export const CyberGridCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle nodes definition
    const numNodes = Math.min(65, Math.floor(width / 25));
    const nodes: { x: number; y: number; vx: number; vy: number; radius: number; hue: number }[] = [];

    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1,
        hue: Math.random() > 0.3 ? 190 : 350, // Cyan or Terracotta Red
      });
    }

    let scanLineY = 0;
    let mouse = { x: width / 2, y: height / 2 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Subtle Tech Grid Lines
      const gridSize = 60;
      ctx.strokeStyle = 'rgba(0, 209, 255, 0.035)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 2. Draw Moving Scanline Laser
      scanLineY = (scanLineY + 1.5) % (height + 100);
      const gradient = ctx.createLinearGradient(0, scanLineY - 60, 0, scanLineY);
      gradient.addColorStop(0, 'rgba(0, 209, 255, 0)');
      gradient.addColorStop(0.5, 'rgba(0, 209, 255, 0.08)');
      gradient.addColorStop(1, 'rgba(0, 209, 255, 0.15)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, scanLineY - 60, width, 60);

      // 3. Connect Nearby Nodes with Laser Beams
      for (let i = 0; i < nodes.length; i++) {
        const nodeA = nodes[i];
        nodeA.x += nodeA.vx;
        nodeA.y += nodeA.vy;

        if (nodeA.x < 0 || nodeA.x > width) nodeA.vx *= -1;
        if (nodeA.y < 0 || nodeA.y > height) nodeA.vy *= -1;

        // Mouse attraction
        const dxMouse = mouse.x - nodeA.x;
        const dyMouse = mouse.y - nodeA.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < 180) {
          nodeA.x += (dxMouse / distMouse) * 0.4;
          nodeA.y += (dyMouse / distMouse) * 0.4;
        }

        // Draw node
        ctx.beginPath();
        ctx.arc(nodeA.x, nodeA.y, nodeA.radius, 0, Math.PI * 2);
        ctx.fillStyle = nodeA.hue === 190 ? '#00d1ff' : '#ff2d55';
        ctx.shadowBlur = 8;
        ctx.shadowColor = nodeA.hue === 190 ? 'rgba(0, 209, 255, 0.8)' : 'rgba(255, 45, 85, 0.8)';
        ctx.fill();
        ctx.shadowBlur = 0;

        for (let j = i + 1; j < nodes.length; j++) {
          const nodeB = nodes[j];
          const dx = nodeA.x - nodeB.x;
          const dy = nodeA.y - nodeB.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(nodeA.x, nodeA.y);
            ctx.lineTo(nodeB.x, nodeB.y);
            const opacity = (1 - dist / 130) * 0.25;
            ctx.strokeStyle = nodeA.hue === 190 ? `rgba(0, 209, 255, ${opacity})` : `rgba(255, 45, 85, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-70"
    />
  );
};

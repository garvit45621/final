import React, { useEffect, useRef, useState } from 'react';
import { Shield, Eye, AlertTriangle, PhoneCall, CheckCircle2, Navigation, Layers, Info, MapPin as MapPinIcon, Flame, Sun, Activity, Radio, Sparkles } from 'lucide-react';

export interface MapPin {
  id: string;
  name: string;
  type: 'sos' | 'cctv' | 'bluelight' | 'guard' | 'darkspot';
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  incidentCount: number;
  peakTimes: string;
  status: string;
  suggestedAction: string;
  lumens?: number;
}

interface CampusSafetyMapCanvasProps {
  onPinSelect?: (pin: MapPin) => void;
  activeFilter?: string;
}

export const CampusSafetyMapCanvas: React.FC<CampusSafetyMapCanvasProps> = ({ onPinSelect, activeFilter = 'all' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedPin, setSelectedPin] = useState<MapPin | null>(null);
  const [heatmapMode, setHeatmapMode] = useState<'risk' | 'luminance' | 'patrol'>('risk');
  const [hoverData, setHoverData] = useState<{ x: number; y: number; text: string; lux: number } | null>(null);

  const [layers, setLayers] = useState({
    heatmap: true,
    safeRoutes: true,
    sos: true,
    cctv: true,
    bluelight: true,
    darkspots: true,
  });

  const pins: MapPin[] = [
    {
      id: 'pin-1',
      name: 'Gargi Girls Hostel Rear Pathway (Dark Spot)',
      type: 'darkspot',
      x: 72,
      y: 28,
      riskLevel: 'high',
      incidentCount: 4,
      peakTimes: '20:00 - 23:30 PM',
      status: 'Under Review',
      suggestedAction: 'Deploy Solar Blue-Light Phone & High-Lumen Patrol Unit',
      lumens: 18,
    },
    {
      id: 'pin-2',
      name: 'Gargi Girls Hostel Quad - QRT Base 1',
      type: 'guard',
      x: 68,
      y: 38,
      riskLevel: 'low',
      incidentCount: 0,
      peakTimes: '24/7 Patrol Active',
      status: 'Active Security Post',
      suggestedAction: 'Routine Guard Rotation Scheduled',
      lumens: 96,
    },
    {
      id: 'pin-3',
      name: 'Yelahanka Gate 2 SOS Signal',
      type: 'sos',
      x: 25,
      y: 78,
      riskLevel: 'critical',
      incidentCount: 1,
      peakTimes: 'Active SOS (2 mins ago)',
      status: 'QRT Dispatched',
      suggestedAction: 'Escort Officer In-Route (ETA 90s)',
      lumens: 85,
    },
    {
      id: 'pin-4',
      name: 'Main Admin Lawn Blue-Light Phone',
      type: 'bluelight',
      x: 50,
      y: 48,
      riskLevel: 'low',
      incidentCount: 0,
      peakTimes: 'Operational',
      status: 'Online',
      suggestedAction: 'Monthly Speaker & Camera Testing Verified',
      lumens: 92,
    },
    {
      id: 'pin-5',
      name: 'Food Court Rear Alley (Broken CCTV)',
      type: 'darkspot',
      x: 62,
      y: 68,
      riskLevel: 'medium',
      incidentCount: 2,
      peakTimes: '19:00 - 22:00 PM',
      status: 'Ticket #482 Assigned',
      suggestedAction: 'Repair CCTV Camera Lens & Clear Overgrown Foliage',
      lumens: 32,
    },
    {
      id: 'pin-6',
      name: 'APJ Abdul Kalam Block CCTV Dome 02',
      type: 'cctv',
      x: 40,
      y: 22,
      riskLevel: 'low',
      incidentCount: 0,
      peakTimes: '360° AI Stream',
      status: 'Live Feed OK',
      suggestedAction: 'AI Crowd Density Analytics Active',
      lumens: 88,
    },
    {
      id: 'pin-7',
      name: 'M Visvesvaraya Library Block Guard Post',
      type: 'guard',
      x: 30,
      y: 55,
      riskLevel: 'low',
      incidentCount: 0,
      peakTimes: '24/7 Patrol Active',
      status: 'Active Security Post',
      suggestedAction: 'Patrol Active along Library Promenade',
      lumens: 94,
    },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 520);

    let lastTime = 0;
    let step = 0;

    // Campus Safe Route Coordinates
    const safeRoutePoints = [
      { x: 0.25, y: 0.78 }, // Gate 2
      { x: 0.3, y: 0.55 },  // M Visvesvaraya Block
      { x: 0.4, y: 0.22 },  // APJ Abdul Kalam Block
      { x: 0.5, y: 0.48 },  // Main Admin Block
      { x: 0.68, y: 0.38 }, // Gargi Girls Hostel
    ];

    // Actual Campus Buildings Layout
    const campusBuildings = [
      { label: 'APJ Abdul Kalam Block (ECE/CSE)', x: 0.35, y: 0.15, w: 0.22, h: 0.16 },
      { label: 'BS Kirloskar Block (Mech)', x: 0.12, y: 0.2, w: 0.18, h: 0.16 },
      { label: 'Gargi Girls Hostel Quad', x: 0.65, y: 0.22, w: 0.22, h: 0.26 },
      { label: 'Main Admin Block (Gate 1)', x: 0.42, y: 0.42, w: 0.2, h: 0.16 },
      { label: 'M Visvesvaraya Block (Library)', x: 0.22, y: 0.48, w: 0.18, h: 0.2 },
      { label: 'Food Court & Alley', x: 0.55, y: 0.62, w: 0.18, h: 0.18 },
      { label: 'Sports Arena & Cricket Oval', x: 0.1, y: 0.52, w: 0.18, h: 0.28 },
    ];

    const render = (timestamp: number) => {
      if (timestamp - lastTime < 33) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      lastTime = timestamp;
      step += 0.03;

      ctx.clearRect(0, 0, width, height);

      // 1. Render Map Base
      ctx.fillStyle = '#F4F0EA';
      ctx.fillRect(0, 0, width, height);

      // Architectural Grid lines
      ctx.strokeStyle = 'rgba(216, 208, 197, 0.45)';
      ctx.lineWidth = 1;
      const gridSize = 45;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Campus Header Watermark
      ctx.fillStyle = 'rgba(26, 22, 21, 0.3)';
      ctx.font = 'bold 12px "Playfair Display", Georgia, serif';
      ctx.fillText('CENTRAL BENGALURU CAMPUS • LIVE HEATMAP TELEMETRY', 16, 30);

      // Render Campus Buildings
      campusBuildings.forEach((b) => {
        const bx = b.x * width;
        const by = b.y * height;
        const bw = b.w * width;
        const bh = b.h * height;

        ctx.fillStyle = 'rgba(26, 22, 21, 0.05)';
        ctx.fillRect(bx + 4, by + 4, bw, bh);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(bx, by, bw, bh);

        ctx.strokeStyle = '#D8D0C5';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = '#1A1615';
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(b.label, bx + 8, by + 20);
      });

      // 2. Multi-Layer Vibrant Heatmap Bloom
      if (layers.heatmap) {
        if (heatmapMode === 'risk') {
          // Incident & Dark Spot Risk Hotspots
          const riskHotspots = [
            { x: 0.72 * width, y: 0.28 * height, radius: 100, intensity: 0.55, colorStops: ['rgba(225, 29, 72, 0.6)', 'rgba(245, 158, 11, 0.35)', 'rgba(251, 248, 245, 0)'] }, // Gargi Hostel Rear
            { x: 0.25 * width, y: 0.78 * height, radius: 110, intensity: 0.6, colorStops: ['rgba(225, 29, 72, 0.65)', 'rgba(245, 158, 11, 0.4)', 'rgba(251, 248, 245, 0)'] }, // Gate 2 SOS
            { x: 0.62 * width, y: 0.68 * height, radius: 80, intensity: 0.45, colorStops: ['rgba(245, 158, 11, 0.55)', 'rgba(251, 191, 36, 0.3)', 'rgba(251, 248, 245, 0)'] }, // Food Court
          ];

          riskHotspots.forEach((spot) => {
            const pulseRadius = spot.radius + Math.sin(step * 1.5) * 8;
            const grad = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, pulseRadius);
            grad.addColorStop(0, spot.colorStops[0]);
            grad.addColorStop(0.5, spot.colorStops[1]);
            grad.addColorStop(1, spot.colorStops[2]);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(spot.x, spot.y, pulseRadius, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (heatmapMode === 'luminance') {
          // Luminance Illumination Lux Heatmap
          const lumHotspots = [
            { x: 0.68 * width, y: 0.38 * height, radius: 120, colorStops: ['rgba(16, 185, 129, 0.55)', 'rgba(52, 211, 153, 0.25)', 'rgba(251, 248, 245, 0)'] }, // Hostel Quad 96 Lux
            { x: 0.3 * width, y: 0.55 * height, radius: 110, colorStops: ['rgba(16, 185, 129, 0.5)', 'rgba(52, 211, 153, 0.2)', 'rgba(251, 248, 245, 0)'] },  // Library 94 Lux
            { x: 0.5 * width, y: 0.48 * height, radius: 100, colorStops: ['rgba(16, 185, 129, 0.45)', 'rgba(52, 211, 153, 0.2)', 'rgba(251, 248, 245, 0)'] }, // Admin Lawn 92 Lux
            { x: 0.72 * width, y: 0.28 * height, radius: 50, colorStops: ['rgba(239, 68, 68, 0.5)', 'rgba(245, 158, 11, 0.2)', 'rgba(251, 248, 245, 0)'] },   // Unlit Spot 18 Lux
          ];

          lumHotspots.forEach((spot) => {
            const pulseRadius = spot.radius + Math.cos(step) * 5;
            const grad = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, pulseRadius);
            grad.addColorStop(0, spot.colorStops[0]);
            grad.addColorStop(0.6, spot.colorStops[1]);
            grad.addColorStop(1, spot.colorStops[2]);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(spot.x, spot.y, pulseRadius, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (heatmapMode === 'patrol') {
          // Active QRT Patrol Coverage Heatmap
          const patrolSpots = [
            { x: 0.68 * width, y: 0.38 * height, radius: 130, colorStops: ['rgba(59, 130, 246, 0.5)', 'rgba(147, 197, 253, 0.25)', 'rgba(251, 248, 245, 0)'] },
            { x: 0.3 * width, y: 0.55 * height, radius: 120, colorStops: ['rgba(59, 130, 246, 0.45)', 'rgba(147, 197, 253, 0.2)', 'rgba(251, 248, 245, 0)'] },
          ];

          patrolSpots.forEach((spot) => {
            const pulseRadius = spot.radius + Math.sin(step * 2) * 10;
            const grad = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, pulseRadius);
            grad.addColorStop(0, spot.colorStops[0]);
            grad.addColorStop(0.6, spot.colorStops[1]);
            grad.addColorStop(1, spot.colorStops[2]);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(spot.x, spot.y, pulseRadius, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      }

      // 3. Render Safe Route Light Trails
      if (layers.safeRoutes) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        safeRoutePoints.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x * width, pt.y * height);
          else ctx.lineTo(pt.x * width, pt.y * height);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        safeRoutePoints.forEach((pt, idx) => {
          if (idx < safeRoutePoints.length - 1) {
            const nextPt = safeRoutePoints[idx + 1];
            const progress = (step * 0.3 + idx * 0.3) % 1;
            const pX = (pt.x + (nextPt.x - pt.x) * progress) * width;
            const pY = (pt.y + (nextPt.y - pt.y) * progress) * height;

            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(pX, pY, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [layers, heatmapMode]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    const pin = pins.find((p) => {
      const dx = p.x - clickX;
      const dy = p.y - clickY;
      return Math.sqrt(dx * dx + dy * dy) < 6;
    });

    if (pin) {
      setSelectedPin(pin);
      if (onPinSelect) onPinSelect(pin);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const hoverX = ((e.clientX - rect.left) / rect.width) * 100;
    const hoverY = ((e.clientY - rect.top) / rect.height) * 100;

    const nearPin = pins.find((p) => {
      const dx = p.x - hoverX;
      const dy = p.y - hoverY;
      return Math.sqrt(dx * dx + dy * dy) < 8;
    });

    if (nearPin) {
      setHoverData({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        text: nearPin.name,
        lux: nearPin.lumens || 85,
      });
    } else {
      setHoverData(null);
    }
  };

  const filteredPins = pins.filter((p) => {
    if (activeFilter === 'all') return true;
    return p.type === activeFilter;
  });

  return (
    <div className="relative w-full h-[380px] sm:h-[480px] md:h-[540px] rounded-3xl overflow-hidden shadow-warm-lg border border-sand-300 bg-sand-200">
      {/* Interactive Map Canvas */}
      <div
        className="absolute inset-0 cursor-crosshair"
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={() => setHoverData(null)}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {filteredPins.map((pin) => {
          let bgClass = 'bg-emerald-500 text-white';
          let ringColor = 'ring-emerald-500/30';
          let icon = <CheckCircle2 className="w-4 h-4" />;

          if (pin.type === 'sos') {
            bgClass = 'bg-crimson-500 text-white animate-radiating';
            ringColor = 'ring-crimson-500/50';
            icon = <AlertTriangle className="w-4 h-4" />;
          } else if (pin.type === 'darkspot') {
            bgClass = 'bg-amber-600 text-white';
            ringColor = 'ring-amber-500/40';
            icon = <Info className="w-4 h-4" />;
          } else if (pin.type === 'bluelight') {
            bgClass = 'bg-terracotta-500 text-white';
            ringColor = 'ring-terracotta-500/40';
            icon = <PhoneCall className="w-4 h-4" />;
          } else if (pin.type === 'cctv') {
            bgClass = 'bg-espresso-700 text-white';
            ringColor = 'ring-espresso-700/30';
            icon = <Eye className="w-4 h-4" />;
          } else if (pin.type === 'guard') {
            bgClass = 'bg-emerald-500 text-white';
            ringColor = 'ring-emerald-500/40';
            icon = <Shield className="w-4 h-4" />;
          }

          return (
            <button
              key={pin.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPin(pin);
                if (onPinSelect) onPinSelect(pin);
              }}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-full ${bgClass} ring-4 ${ringColor} shadow-warm-md hover:scale-125 transition-transform duration-300 z-10 group`}
            >
              {icon}

              <span className="absolute left-1/2 -bottom-8 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-espresso-900 text-white text-[10px] font-semibold px-2 py-1 rounded whitespace-nowrap pointer-events-none z-20 shadow-md">
                {pin.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Heatmap Mode Controller Bar */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-sand-300 shadow-warm-sm">
        <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-espresso-800 uppercase tracking-wider border-r border-sand-300">
          <Flame className="w-4 h-4 text-crimson-500" /> Heatmap View
        </div>
        <button
          onClick={() => setHeatmapMode('risk')}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
            heatmapMode === 'risk'
              ? 'bg-crimson-500 text-white shadow-warm-xs'
              : 'bg-sand-100 text-espresso-700 hover:bg-sand-200'
          }`}
        >
          🔥 Risk Density
        </button>
        <button
          onClick={() => setHeatmapMode('luminance')}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
            heatmapMode === 'luminance'
              ? 'bg-emerald-600 text-white shadow-warm-xs'
              : 'bg-sand-100 text-espresso-700 hover:bg-sand-200'
          }`}
        >
          <Sun className="w-3.5 h-3.5 text-amber-300" /> Luminance Lux
        </button>
        <button
          onClick={() => setHeatmapMode('patrol')}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
            heatmapMode === 'patrol'
              ? 'bg-indigo-600 text-white shadow-warm-xs'
              : 'bg-sand-100 text-espresso-700 hover:bg-sand-200'
          }`}
        >
          <Shield className="w-3.5 h-3.5" /> QRT Coverage
        </button>
      </div>

      {/* Layers Toggle Bar */}
      <div className="absolute top-4 right-4 z-20 flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-sand-300 shadow-warm-sm">
        <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-espresso-800 uppercase tracking-wider border-r border-sand-300">
          <Layers className="w-3.5 h-3.5 text-terracotta-500" /> Layers
        </div>
        <button
          onClick={() => setLayers((prev) => ({ ...prev, heatmap: !prev.heatmap }))}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors ${
            layers.heatmap ? 'bg-crimson-100 text-crimson-800 border border-crimson-200' : 'bg-sand-100 text-espresso-500'
          }`}
        >
          Bloom Glow
        </button>
        <button
          onClick={() => setLayers((prev) => ({ ...prev, safeRoutes: !prev.safeRoutes }))}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 ${
            layers.safeRoutes ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-sand-100 text-espresso-500'
          }`}
        >
          <Navigation className="w-3 h-3" /> Safe Paths
        </button>
      </div>

      {/* Hover Telemetry Cursor Tooltip */}
      {hoverData && (
        <div
          style={{ left: hoverData.x + 12, top: hoverData.y - 40 }}
          className="absolute pointer-events-none z-30 bg-espresso-950/95 text-white text-[11px] font-bold p-2.5 rounded-xl border border-espresso-700 shadow-2xl space-y-0.5 animate-in fade-in"
        >
          <div className="text-sand-200">{hoverData.text}</div>
          <div className="text-emerald-400 font-mono text-[10px]">
            Illumination: {hoverData.lux} Lux • Signal Active
          </div>
        </div>
      )}

      {/* Legend Footer */}
      <div className="absolute bottom-4 left-4 z-20 hidden md:flex items-center gap-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl border border-sand-300 shadow-warm-sm text-xs font-semibold text-espresso-800">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-crimson-500 animate-pulse" /> SOS Signal
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Dark Spot / Hazard
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-terracotta-500" /> Blue Light Phone
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> QRT Guard Base
        </div>
      </div>

      {/* Selected Pin Details Inspector Card */}
      {selectedPin && (
        <div className="absolute bottom-4 right-4 z-30 w-80 bg-white rounded-3xl p-5 border border-sand-300 shadow-warm-lg transition-all animate-in fade-in slide-in-from-bottom-3">
          <div className="flex items-start justify-between">
            <span
              className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                selectedPin.riskLevel === 'critical'
                  ? 'bg-crimson-100 text-crimson-700'
                  : selectedPin.riskLevel === 'high'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {selectedPin.riskLevel} Risk Zone
            </span>
            <button
              onClick={() => setSelectedPin(null)}
              className="text-espresso-400 hover:text-espresso-800 text-xs font-bold px-1"
            >
              ✕
            </button>
          </div>

          <h4 className="font-serif text-base font-bold text-espresso-900 mt-2 mb-1">{selectedPin.name}</h4>
          <p className="text-xs text-espresso-500 mb-3">{selectedPin.status}</p>

          <div className="space-y-1.5 text-xs text-espresso-700 bg-sand-50 p-3 rounded-2xl border border-sand-200 mb-3">
            <div className="flex justify-between">
              <span className="text-espresso-400">Peak Risk Hours:</span>
              <span className="font-semibold text-espresso-800">{selectedPin.peakTimes}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-400">Illumination Level:</span>
              <span className="font-semibold text-emerald-700">{selectedPin.lumens || 85} Lux</span>
            </div>
          </div>

          <div className="text-xs font-medium text-terracotta-700 bg-terracotta-50 p-2.5 rounded-xl border border-terracotta-100 mb-3">
            💡 <strong className="font-semibold">Suggested Action:</strong> {selectedPin.suggestedAction}
          </div>

          <button
            onClick={() => alert(`Initiating priority dispatch / maintenance action for ${selectedPin.name}`)}
            className="w-full py-2 bg-espresso-900 text-white rounded-xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-sm"
          >
            Dispatch Action Item
          </button>
        </div>
      )}
    </div>
  );
};

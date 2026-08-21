import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  ShieldCheck,
  Radio,
  Sun,
  AlertTriangle,
  Eye,
  CheckCircle2,
  Navigation,
  Sparkles,
  Info,
  Layers,
  ChevronRight
} from 'lucide-react';

export interface CampusZone {
  id: string;
  name: string;
  category: 'library' | 'engineering' | 'hostel' | 'plaza' | 'southgate';
  lumens: number; // Lux level 0-100
  safeLevel: 'High Safety' | 'Medium Caution' | 'Low Lighting';
  qrtOfficer: string;
  activeGuards: number;
  cctvCount: number;
  darkSpots: number;
  safeRouteText: string;
  coords: { x: number; y: number }; // Percentage on SVG
  color: string;
  statusBadge: string;
}

export const InteractiveCampusMiniMap: React.FC = () => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('zone-1');
  const [activeFilter, setActiveFilter] = useState<'all' | 'safe' | 'guards' | 'darkspot'>('all');

  const campusZones: CampusZone[] = [
    {
      id: 'zone-1',
      name: 'North Library & Learning Corridor',
      category: 'library',
      lumens: 88,
      safeLevel: 'High Safety',
      qrtOfficer: 'Officer Vikram S. (QRT Alpha)',
      activeGuards: 2,
      cctvCount: 6,
      darkSpots: 1,
      safeRouteText: 'Fully illuminated pathway with active high-lumen LED lamps & 24/7 QRT patrol.',
      coords: { x: 38, y: 28 },
      color: '#10b981', // Emerald
      statusBadge: '24/7 Guard Patrol Active',
    },
    {
      id: 'zone-2',
      name: 'Engineering Block B & Rear Parking',
      category: 'engineering',
      lumens: 42,
      safeLevel: 'Medium Caution',
      qrtOfficer: 'Officer Rajesh K. (QRT Beta)',
      activeGuards: 1,
      cctvCount: 4,
      darkSpots: 2,
      safeRouteText: 'Foliage maintenance scheduled. Use North Library illuminated walkway after 20:00.',
      coords: { x: 72, y: 35 },
      color: '#f59e0b', // Amber
      statusBadge: 'Maintenance Order Pending',
    },
    {
      id: 'zone-3',
      name: 'Gargi Girls Hostel Quad & Perimeter',
      category: 'hostel',
      lumens: 96,
      safeLevel: 'High Safety',
      qrtOfficer: 'Command Base #1 Officer Team',
      activeGuards: 4,
      cctvCount: 8,
      darkSpots: 0,
      safeRouteText: 'Primary Green Safe Corridor. Direct line-of-sight to main security base.',
      coords: { x: 65, y: 70 },
      color: '#10b981', // Emerald
      statusBadge: '100% Illuminated & Guarded',
    },
    {
      id: 'zone-4',
      name: 'Central Plaza & Student Union',
      category: 'plaza',
      lumens: 92,
      safeLevel: 'High Safety',
      qrtOfficer: 'Officer Priya V. (QRT Base)',
      activeGuards: 3,
      cctvCount: 7,
      darkSpots: 0,
      safeRouteText: 'Blue Light SOS emergency phone station active. High pedestrian footfall.',
      coords: { x: 42, y: 55 },
      color: '#10b981', // Emerald
      statusBadge: 'Blue Light Station Online',
    },
    {
      id: 'zone-5',
      name: 'South Gate & Athletic Grounds',
      category: 'southgate',
      lumens: 60,
      safeLevel: 'Medium Caution',
      qrtOfficer: 'Gate 3 Escort Officer',
      activeGuards: 1,
      cctvCount: 3,
      darkSpots: 1,
      safeRouteText: 'SafeWalk companion escort available on-demand via student portal.',
      coords: { x: 22, y: 78 },
      color: '#f59e0b', // Amber
      statusBadge: 'SafeWalk Companion Zone',
    },
  ];

  const selectedZone = campusZones.find((z) => z.id === selectedZoneId) || campusZones[0];

  const filteredZones = campusZones.filter((z) => {
    if (activeFilter === 'safe') return z.safeLevel === 'High Safety';
    if (activeFilter === 'guards') return z.activeGuards >= 2;
    if (activeFilter === 'darkspot') return z.darkSpots > 0;
    return true;
  });

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-sand-300 shadow-warm-lg space-y-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase tracking-wider border border-emerald-200 mb-2">
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" /> Live Telemetry Mini-Map
          </div>
          <h3 className="font-serif text-2xl font-bold text-espresso-900">
            Interactive Campus Safety Map
          </h3>
          <p className="text-xs text-espresso-600 font-semibold mt-1">
            Hover or tap any campus zone to view real-time lighting lux levels, QRT guard posts, and safe walk corridors.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'safe', 'guards', 'darkspot'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all capitalize border ${
                activeFilter === filter
                  ? 'bg-espresso-900 text-white border-espresso-900 shadow-warm-xs'
                  : 'bg-sand-100 hover:bg-sand-200 text-espresso-800 border-sand-300'
              }`}
            >
              {filter === 'all' && 'All Zones'}
              {filter === 'safe' && '🟢 Safe Paths'}
              {filter === 'guards' && '🛡️ Guarded Posts'}
              {filter === 'darkspot' && '⚠️ Dark Spots'}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2D Interactive Canvas & Zone Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: 2D Interactive SVG Vector Map Canvas */}
        <div className="lg:col-span-7 relative bg-sand-100/90 rounded-3xl p-4 border-2 border-sand-300 overflow-hidden shadow-inner min-h-[320px] flex items-center justify-center select-none">
          {/* Background Grid Lines representing Campus Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5ded6_1px,transparent_1px),linear-gradient(to_bottom,#e5ded6_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />

          {/* SVG Campus Road / Pathway Layout */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Illuminated Safe Corridor Paths */}
            <path
              d="M 38 28 L 42 55 L 65 70"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeDasharray="4 2"
              className="animate-pulse"
            />
            <path
              d="M 42 55 L 72 35"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <path
              d="M 42 55 L 22 78"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
          </svg>

          {/* Render Interactive Campus Zone Nodes */}
          {filteredZones.map((zone) => {
            const isSelected = selectedZoneId === zone.id;

            return (
              <motion.div
                key={zone.id}
                onClick={() => setSelectedZoneId(zone.id)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.95 }}
                style={{ left: `${zone.coords.x}%`, top: `${zone.coords.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
              >
                {/* Pulse Ring */}
                <div
                  className="absolute inset-0 rounded-full animate-ping opacity-75"
                  style={{ backgroundColor: zone.color, width: '28px', height: '28px', margin: '-4px' }}
                />

                {/* Node Button Pin */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-warm-md transition-all border-2 ${
                    isSelected ? 'border-espresso-900 ring-4 ring-terracotta-400 scale-125' : 'border-white'
                  }`}
                  style={{ backgroundColor: zone.color }}
                >
                  <MapPin className="w-4 h-4 text-white" />
                </div>

                {/* Floating Zone Name Label */}
                <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-espresso-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md opacity-90 group-hover:opacity-100 shadow-md">
                  {zone.name.split('&')[0]}
                </div>
              </motion.div>
            );
          })}

          {/* Map Legend Watermark */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-sand-300 text-[10px] font-bold text-espresso-800 flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Safe Corridor
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Caution Area
            </span>
          </div>
        </div>

        {/* Right: Selected Zone Live Telemetry Inspector Card */}
        <div className="lg:col-span-5 space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedZone.id}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="bg-sand-100/90 rounded-3xl p-5 border-2 border-sand-300 space-y-4 shadow-warm-sm"
            >
              {/* Zone Header */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white text-espresso-800 border border-sand-300">
                    {selectedZone.statusBadge}
                  </span>
                  <h4 className="font-serif text-lg font-bold text-espresso-900 mt-2">
                    {selectedZone.name}
                  </h4>
                </div>

                <span
                  className="px-2.5 py-1 rounded-full text-xs font-black text-white shrink-0"
                  style={{ backgroundColor: selectedZone.color }}
                >
                  {selectedZone.safeLevel}
                </span>
              </div>

              {/* Luminance Meter */}
              <div className="space-y-1.5 bg-white p-3 rounded-2xl border border-sand-300">
                <div className="flex items-center justify-between text-xs font-bold text-espresso-800">
                  <span className="flex items-center gap-1">
                    <Sun className="w-4 h-4 text-amber-500" /> Pathway Luminance Level:
                  </span>
                  <span className="font-mono text-terracotta-600">{selectedZone.lumens} Lux</span>
                </div>
                <div className="w-full h-2 bg-sand-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${selectedZone.lumens}%`,
                      backgroundColor: selectedZone.color,
                    }}
                  />
                </div>
              </div>

              {/* QRT Officer & Patrol Info */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-3 rounded-2xl border border-sand-300 space-y-0.5">
                  <div className="text-[10px] text-espresso-500 font-bold">Assigned QRT Unit:</div>
                  <div className="font-bold text-espresso-900 text-[11px] truncate">{selectedZone.qrtOfficer}</div>
                </div>

                <div className="bg-white p-3 rounded-2xl border border-sand-300 space-y-0.5">
                  <div className="text-[10px] text-espresso-500 font-bold">Guards & CCTV:</div>
                  <div className="font-bold text-emerald-700 text-[11px]">
                    {selectedZone.activeGuards} Guards • {selectedZone.cctvCount} CCTV Domes
                  </div>
                </div>
              </div>

              {/* Recommended Route Description */}
              <div className="bg-white p-3.5 rounded-2xl border border-sand-300 text-xs text-espresso-800 space-y-1">
                <div className="font-bold flex items-center gap-1 text-espresso-900">
                  <Navigation className="w-4 h-4 text-terracotta-600" /> Recommended Safe Path Advice:
                </div>
                <p className="text-[11px] text-espresso-700 leading-relaxed">
                  {selectedZone.safeRouteText}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

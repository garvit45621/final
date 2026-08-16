import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, MapPin, Clock, Lock, Sparkles, Radio, CheckCircle2, UserCheck } from 'lucide-react';

export const NaturalCampusGuardCard: React.FC = () => {
  return (
    <div className="relative w-full max-w-md mx-auto p-2 select-none">
      {/* 3D Spring Tilt Card - Warm Editorial & Human-Centric Aesthetic */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -6, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="relative z-10 bg-white rounded-3xl p-6 border-2 border-sand-300 shadow-warm-lg space-y-5"
      >
        {/* Top Header Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-xl shadow-warm-sm">
              S
            </div>
            <div>
              <div className="font-serif font-bold text-sm text-espresso-900 leading-none">
                Suraksha Guard
              </div>
              <div className="text-[10px] text-espresso-600 font-semibold mt-0.5">
                Central Bengaluru Campus
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 shadow-warm-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            24/7 Guarded
          </div>
        </div>

        {/* Real Campus Safety Features Checklist */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-sand-100/80 border border-sand-200 text-xs text-espresso-800 font-medium">
            <div className="p-1.5 rounded-xl bg-terracotta-100 text-terracotta-700 shrink-0">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="font-bold text-espresso-900">1-Touch & Voice SOS Distress</div>
              <div className="text-[10px] text-espresso-600">Hands-free trigger with live GPS dispatch</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-sand-100/80 border border-sand-200 text-xs text-espresso-800 font-medium">
            <div className="p-1.5 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-espresso-900">Statutory POSH Legal Vault</div>
              <div className="text-[10px] text-espresso-600">Zero-knowledge confidential committee logs</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-sand-100/80 border border-sand-200 text-xs text-espresso-800 font-medium">
            <div className="p-1.5 rounded-xl bg-sand-300/60 text-espresso-800 shrink-0">
              <MapPin className="w-4 h-4 text-terracotta-600" />
            </div>
            <div>
              <div className="font-bold text-espresso-900">Live Safe-Route Heatmaps</div>
              <div className="text-[10px] text-espresso-600">Real-time illuminated pathway density</div>
            </div>
          </div>
        </div>

        {/* Live Metrics Footer Bar */}
        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-sand-200 text-center font-mono">
          <div className="bg-sand-50 p-2 rounded-xl border border-sand-200">
            <div className="text-terracotta-600 font-bold text-sm">90 Seconds</div>
            <div className="text-[9px] text-espresso-500 font-sans font-semibold">Avg QRT Response</div>
          </div>
          <div className="bg-sand-50 p-2 rounded-xl border border-sand-200">
            <div className="text-emerald-700 font-bold text-sm">100% SLA</div>
            <div className="text-[9px] text-espresso-500 font-sans font-semibold">Resolution Rate</div>
          </div>
        </div>
      </motion.div>

      {/* Floating Accent Badge */}
      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -right-2 bg-espresso-900 text-sand-100 px-3.5 py-1.5 rounded-2xl text-[11px] font-bold border border-espresso-700 shadow-warm-md flex items-center gap-1.5 z-20"
      >
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Verified Campus Guard</span>
      </motion.div>
    </div>
  );
};

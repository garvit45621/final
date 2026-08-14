import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Lock, Radio, Sparkles, CheckCircle2 } from 'lucide-react';

export const HolographicGuardShield: React.FC = () => {
  return (
    <div className="relative w-full max-w-md mx-auto aspect-square flex items-center justify-center p-6 select-none">
      {/* 1. Rotating Cyber Outer HUD Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-4 rounded-full border-2 border-dashed border-cyan-400/30 shadow-neon-cyan pointer-events-none"
      />

      {/* 2. Inner Counter-Rotating Hologram Ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-10 rounded-full border border-terracotta-400/40 pointer-events-none"
      />

      {/* 3. Central 3D Glassmorphism Shield Container */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.05, rotateY: 10, rotateX: -10 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="relative z-10 w-64 h-64 glass-panel-cyber rounded-3xl p-6 flex flex-col items-center justify-between border border-cyan-400/40 shadow-neon-cyan cursor-pointer group"
      >
        {/* Top Telemetry Chip */}
        <div className="flex items-center justify-between w-full text-[10px] font-mono text-cyan-300 bg-cyan-950/60 px-3 py-1.5 rounded-xl border border-cyan-500/30">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            AEGIS-NEXUS 4.0
          </span>
          <span className="text-emerald-400 font-bold">QRT ONLINE</span>
        </div>

        {/* Central Glowing Shield Icon */}
        <div className="relative my-2 flex items-center justify-center">
          <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl animate-pulse" />
          <div className="relative p-5 rounded-2xl bg-gradient-to-b from-cyan-500/20 to-terracotta-500/20 border border-white/20 group-hover:border-cyan-400 transition-colors">
            <Shield className="w-16 h-16 text-cyan-300 drop-shadow-[0_0_15px_rgba(0,209,255,0.8)]" />
          </div>
        </div>

        {/* Bottom Security Metrics Chips */}
        <div className="grid grid-cols-2 gap-2 w-full text-[10px] font-mono text-center">
          <div className="bg-sand-900/80 p-1.5 rounded-lg border border-white/10 text-sand-200">
            <div className="text-cyan-400 font-bold">100% SLA</div>
            <div className="text-[8px] text-sand-400">VERIFIED</div>
          </div>
          <div className="bg-sand-900/80 p-1.5 rounded-lg border border-white/10 text-sand-200">
            <div className="text-emerald-400 font-bold">AES-256</div>
            <div className="text-[8px] text-sand-400">ENCRYPTED</div>
          </div>
        </div>
      </motion.div>

      {/* Floating Status Badges */}
      <motion.div
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-2 right-2 bg-espresso-900/90 text-terracotta-300 px-3 py-1.5 rounded-2xl text-[10px] font-bold font-mono border border-terracotta-500/40 shadow-lg flex items-center gap-1.5"
      >
        <Radio className="w-3 h-3 text-terracotta-400 animate-pulse" />
        <span>Live Radar Radar</span>
      </motion.div>

      <motion.div
        animate={{ y: [6, -6, 6] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-2 left-2 bg-espresso-900/90 text-emerald-300 px-3 py-1.5 rounded-2xl text-[10px] font-bold font-mono border border-emerald-500/40 shadow-lg flex items-center gap-1.5"
      >
        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        <span>BMSIT Campus Guard</span>
      </motion.div>
    </div>
  );
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Radio,
  Lock,
  MapPin,
  Sparkles,
  Zap,
  Heart,
  MessageSquare,
  ThumbsUp,
  Award,
  Smile
} from 'lucide-react';

export const NaturalCampusGuardCard: React.FC = () => {
  const [activeDoodleTab, setActiveDoodleTab] = useState<'sos' | 'darkspot' | 'posh' | 'sla'>('sos');

  const storySteps = {
    sos: {
      title: '🚨 1-Touch & Voice SOS',
      desc: 'Say "Help" or tap SOS → Superhero QRT Patrol dispatched with live GPS tracking!',
      badge: 'Sub-Second Dispatch',
      color: 'bg-crimson-100 text-crimson-900 border-crimson-300',
      tagColor: 'bg-crimson-500 text-white'
    },
    darkspot: {
      title: '💡 Community Dark Spot +1',
      desc: 'Spot an unlit path? Upvote with peers (+1) to trigger automated high-lumen lighting!',
      badge: 'Crowdsourced Light',
      color: 'bg-amber-100 text-amber-900 border-amber-300',
      tagColor: 'bg-amber-500 text-white'
    },
    posh: {
      title: '⚖️ Confidential POSH Vault',
      desc: 'Zero-knowledge statutory legal protection & anonymous evidence archiving (90-Day SLA).',
      badge: 'Statutory DPDP 2023',
      color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      tagColor: 'bg-emerald-600 text-white'
    },
    sla: {
      title: '⚡ 90s Average Response',
      desc: 'Guaranteed 100% resolution SLA with 24/7 active campus guard coverage.',
      badge: '100% SLA Guarantee',
      color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      tagColor: 'bg-indigo-600 text-white'
    }
  };

  const currentStory = storySteps[activeDoodleTab];

  return (
    <div className="relative w-full max-w-md mx-auto p-2 select-none font-sans">
      {/* 3D Spring Tilt Card - Cute Doodle & Cartoon Aesthetic */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -6, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="relative z-10 bg-white rounded-3xl p-5 border-4 border-dashed border-sand-400 shadow-warm-xl space-y-4 overflow-hidden"
      >
        {/* Top Header Badge */}
        <div className="flex items-center justify-between border-b-2 border-dashed border-sand-300 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-black text-2xl shadow-warm-sm border-2 border-espresso-900 rotate-[-4deg]">
              🎨
            </div>
            <div>
              <div className="font-serif font-extrabold text-base text-espresso-900 leading-none flex items-center gap-1.5">
                Suraksha Guardians
              </div>
              <div className="text-[10px] text-espresso-600 font-bold mt-0.5 flex items-center gap-1">
                <span>✏️ Campus Safety Doodle Story</span>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sand-200 text-espresso-900 text-[11px] font-black border-2 border-espresso-900 shadow-warm-xs rotate-[2deg]">
            <Smile className="w-3.5 h-3.5 text-terracotta-600" />
            Safe Campus!
          </div>
        </div>

        {/* Playful Cartoon Doodle Illustration Showcase */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-espresso-900 shadow-warm-sm bg-sand-50">
          <img
            src="/assets/doodle_guard.jpg"
            alt="Campus Safety Doodle Illustration"
            className="w-full h-52 object-cover hover:scale-105 transition-transform duration-500"
          />

          {/* Speech Bubble Overlay */}
          <motion.div
            animate={{ y: [-2, 3, -2] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-2 left-2 bg-white/95 backdrop-blur-md px-3 py-1 rounded-2xl border-2 border-espresso-900 text-[10px] font-black text-espresso-900 shadow-md flex items-center gap-1"
          >
            <span>💬 "HELP SURAKSHA!"</span>
          </motion.div>

          <motion.div
            animate={{ y: [3, -3, 3] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-2 right-2 bg-emerald-400 text-espresso-950 px-3 py-1 rounded-2xl border-2 border-espresso-900 text-[10px] font-black shadow-md flex items-center gap-1"
          >
            <ThumbsUp className="w-3 h-3 text-espresso-950" />
            <span>+1 Community Watch</span>
          </motion.div>
        </div>

        {/* Interactive Story Category Tabs */}
        <div className="grid grid-cols-4 gap-1.5 pt-1">
          <button
            onClick={() => setActiveDoodleTab('sos')}
            className={`py-1.5 px-2 rounded-xl text-[10px] font-black transition-all border-2 ${
              activeDoodleTab === 'sos'
                ? 'bg-crimson-500 text-white border-espresso-900 shadow-warm-xs scale-105'
                : 'bg-sand-100 text-espresso-800 border-sand-300 hover:bg-sand-200'
            }`}
          >
            🚨 SOS
          </button>
          <button
            onClick={() => setActiveDoodleTab('darkspot')}
            className={`py-1.5 px-2 rounded-xl text-[10px] font-black transition-all border-2 ${
              activeDoodleTab === 'darkspot'
                ? 'bg-amber-500 text-white border-espresso-900 shadow-warm-xs scale-105'
                : 'bg-sand-100 text-espresso-800 border-sand-300 hover:bg-sand-200'
            }`}
          >
            💡 DarkSpot
          </button>
          <button
            onClick={() => setActiveDoodleTab('posh')}
            className={`py-1.5 px-2 rounded-xl text-[10px] font-black transition-all border-2 ${
              activeDoodleTab === 'posh'
                ? 'bg-emerald-600 text-white border-espresso-900 shadow-warm-xs scale-105'
                : 'bg-sand-100 text-espresso-800 border-sand-300 hover:bg-sand-200'
            }`}
          >
            ⚖️ POSH
          </button>
          <button
            onClick={() => setActiveDoodleTab('sla')}
            className={`py-1.5 px-2 rounded-xl text-[10px] font-black transition-all border-2 ${
              activeDoodleTab === 'sla'
                ? 'bg-indigo-600 text-white border-espresso-900 shadow-warm-xs scale-105'
                : 'bg-sand-100 text-espresso-800 border-sand-300 hover:bg-sand-200'
            }`}
          >
            ⚡ 90s SLA
          </button>
        </div>

        {/* Selected Cartoon Story Explainer Box */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDoodleTab}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`p-3.5 rounded-2xl border-2 space-y-1.5 text-xs font-semibold ${currentStory.color}`}
          >
            <div className="flex items-center justify-between">
              <div className="font-extrabold text-sm">{currentStory.title}</div>
              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${currentStory.tagColor}`}>
                {currentStory.badge}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed opacity-95">{currentStory.desc}</p>
          </motion.div>
        </AnimatePresence>

        {/* Live Doodle Metrics Footer Bar */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t-2 border-dashed border-sand-300 text-center font-mono">
          <div className="bg-sand-100 p-2 rounded-xl border-2 border-espresso-900">
            <div className="text-terracotta-600 font-black text-sm">⚡ 90 Seconds</div>
            <div className="text-[9px] text-espresso-800 font-sans font-bold">QRT Patrol Response</div>
          </div>
          <div className="bg-sand-100 p-2 rounded-xl border-2 border-espresso-900">
            <div className="text-emerald-700 font-black text-sm">🛡️ 100% SLA</div>
            <div className="text-[9px] text-espresso-800 font-sans font-bold">Campus Resolution</div>
          </div>
        </div>
      </motion.div>

      {/* Floating Accent Badge */}
      <motion.div
        animate={{ y: [-4, 4, -4], rotate: [-2, 2, -2] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -right-2 bg-terracotta-500 text-white px-3.5 py-1.5 rounded-2xl text-[11px] font-black border-2 border-espresso-900 shadow-warm-md flex items-center gap-1.5 z-20"
      >
        <Sparkles className="w-4 h-4 text-amber-300" />
        <span>Verified Doodle Guard</span>
      </motion.div>
    </div>
  );
};

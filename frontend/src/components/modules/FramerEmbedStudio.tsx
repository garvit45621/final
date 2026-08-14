import React from 'react';
import { Sparkles, Layers, Palette, Type, Activity, Zap } from 'lucide-react';
import { MagneticButton } from '../motion/MagneticButton';
import { TiltCard } from '../motion/TiltCard';

export const FramerEmbedStudio: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Studio Banner */}
      <div className="bg-sand-200 p-6 md:p-8 rounded-3xl border border-sand-300 shadow-warm-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-100 text-terracotta-800 text-xs font-bold uppercase tracking-wider mb-2 border border-terracotta-200">
            <Sparkles className="w-4 h-4 text-terracotta-600" /> Framer Motion System Lab
          </div>
          <h2 className="font-serif text-3xl font-bold text-espresso-900">Design System & Motion Prototype Studio</h2>
          <p className="text-xs md:text-sm text-espresso-700 mt-1 max-w-xl">
            Live interactive laboratory demonstrating spring physics, magnetic pulling controls, editorial serif typography, and warm terracotta color tokens.
          </p>
        </div>
      </div>

      {/* Interactive Token Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Typography Scale */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <Type className="w-5 h-5 text-terracotta-500" /> Expressive Editorial Type Scale
          </h3>

          <div className="space-y-4">
            <div className="border-b border-sand-200 pb-3">
              <span className="text-[10px] font-mono text-espresso-400">Display Hero (Playfair Display 48px)</span>
              <div className="font-serif text-3xl font-bold text-espresso-900 leading-tight">
                Trust, Reassurance & Physical Protection
              </div>
            </div>

            <div className="border-b border-sand-200 pb-3">
              <span className="text-[10px] font-mono text-espresso-400">Headline Large (Playfair Display 28px)</span>
              <div className="font-serif text-xl font-bold text-espresso-900">
                Statutory POSH Compliance & Rapid QRT Dispatch
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-espresso-400">UI Sans Body (Plus Jakarta Sans 14px)</span>
              <p className="text-xs text-espresso-700 leading-relaxed">
                Clean, highly legible sans-serif for high-stress crisis reporting, zero-knowledge privacy toggles, and live SLA tracking logs.
              </p>
            </div>
          </div>
        </div>

        {/* Color Palette Tokens */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <Palette className="w-5 h-5 text-terracotta-500" /> Non-Generic Color Tokens
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-semibold">
            <div className="p-4 rounded-2xl bg-sand-100 text-espresso-900 border border-sand-300">
              <div className="w-6 h-6 rounded-full bg-sand-200 border border-sand-300 mb-2" />
              <div>Warm Sand</div>
              <div className="font-mono text-[10px] text-espresso-400">#FBF8F5</div>
            </div>

            <div className="p-4 rounded-2xl bg-terracotta-500 text-white shadow-warm-sm">
              <div className="w-6 h-6 rounded-full bg-terracotta-600 mb-2 border border-white/20" />
              <div>Deep Terracotta</div>
              <div className="font-mono text-[10px] text-white/70">#C85A32</div>
            </div>

            <div className="p-4 rounded-2xl bg-espresso-900 text-white shadow-warm-sm">
              <div className="w-6 h-6 rounded-full bg-espresso-700 mb-2 border border-white/20" />
              <div>Deep Espresso</div>
              <div className="font-mono text-[10px] text-white/70">#1A1615</div>
            </div>

            <div className="p-4 rounded-2xl bg-crimson-500 text-white shadow-warm-sm">
              <div className="w-6 h-6 rounded-full bg-crimson-600 mb-2 border border-white/20" />
              <div>Alert Crimson</div>
              <div className="font-mono text-[10px] text-white/70">#D9381E</div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500 text-white shadow-warm-sm">
              <div className="w-6 h-6 rounded-full bg-emerald-700 mb-2 border border-white/20" />
              <div>Emerald Guard</div>
              <div className="font-mono text-[10px] text-white/70">#2E6B4F</div>
            </div>

            <div className="p-4 rounded-2xl bg-ochre-500 text-white shadow-warm-sm">
              <div className="w-6 h-6 rounded-full bg-ochre-700 mb-2 border border-white/20" />
              <div>Warm Ochre</div>
              <div className="font-mono text-[10px] text-white/70">#D99B26</div>
            </div>
          </div>
        </div>
      </div>

      {/* Physics-Based Motion Tokens Lab */}
      <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-6">
        <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-terracotta-500" /> Interactive Motion Tokens Demo
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-sand-50 rounded-2xl border border-sand-200 text-center space-y-4">
            <span className="text-xs font-bold text-espresso-800 block">1. Magnetic Spring Cursor Pull</span>
            <MagneticButton className="px-6 py-3 bg-terracotta-500 text-white font-bold rounded-2xl text-xs shadow-warm-sm">
              Hover Cursor Near Me
            </MagneticButton>
          </div>

          <TiltCard className="p-6 bg-sand-50 rounded-2xl border border-sand-200 text-center space-y-2">
            <span className="text-xs font-bold text-espresso-800 block">2. 3D Perspective Tilt Card</span>
            <p className="text-xs text-espresso-500">Move your pointer over this card to observe subtle 3D rotational perspective physics.</p>
          </TiltCard>
        </div>
      </div>
    </div>
  );
};

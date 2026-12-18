import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Smartphone, X, Radio, AlertTriangle } from 'lucide-react';
import { useShakeSOS } from '../../context/ShakeSOSContext';

export const ShakeCountdownOverlay: React.FC = () => {
  const { isCountingDown, countdownRemaining, cancelCountdown, lastIntensity } =
    useShakeSOS();

  return (
    <AnimatePresence>
      {isCountingDown && countdownRemaining !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/85 backdrop-blur-md select-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shake-sos-countdown-title"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="relative w-full max-w-md rounded-3xl bg-crimson-600 text-white p-7 sm:p-8 border-2 border-white/25 shadow-2xl text-center overflow-hidden"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-widest mb-4 border border-white/30">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Shake-to-SOS Triggered
            </div>

            <div className="flex items-center justify-center gap-2 mb-2">
              <Smartphone className="w-6 h-6 text-amber-200 animate-bounce" />
              <span className="text-xs font-mono text-white/85">
                Peak Motion: {lastIntensity} m/s²
              </span>
            </div>

            <motion.div
              key={countdownRemaining}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1.15, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 340, damping: 14 }}
              className="font-serif text-8xl font-black leading-none my-3 drop-shadow-lg"
            >
              {countdownRemaining}
            </motion.div>

            <h2
              id="shake-sos-countdown-title"
              className="font-serif text-2xl font-bold mb-2"
            >
              Dispatching Emergency SOS
            </h2>
            <p className="text-xs sm:text-sm text-white/85 mb-6 leading-relaxed">
              Sending live GPS, WhatsApp &amp; QRT dispatch in{' '}
              <strong>{countdownRemaining}s</strong>. Tap below if this was
              accidental.
            </p>

            <button
              type="button"
              onClick={cancelCountdown}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-sand-100 text-crimson-700 rounded-2xl font-black text-sm tracking-wide shadow-2xl transition-transform active:scale-95 cursor-pointer"
            >
              <X className="w-5 h-5" />
              CANCEL SOS
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-white/75">
              <AlertTriangle className="w-3 h-3" />
              <span>No further confirmation required after countdown.</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

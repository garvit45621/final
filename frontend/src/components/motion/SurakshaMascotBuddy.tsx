import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, Trophy, Smile, Zap, RefreshCw, PartyPopper } from 'lucide-react';
import confetti from 'canvas-confetti';

export const SurakshaMascotBuddy: React.FC = () => {
  const [score, setScore] = useState(0);
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  const [items, setItems] = useState<Array<{ id: number; type: 'light' | 'shield' | 'star'; x: number; y: number }>>([]);
  const [speechBubble, setSpeechBubble] = useState("Hi! I'm Shieldy, your campus safety buddy! Click me for a high-five! 🖐️✨");

  const funQuotes = [
    "High five! You're keeping campus safe & bright today! 🖐️✨",
    "Did you know? Our QRT guards respond in under 90 seconds! ⚡",
    "Stay awesome and hydrate! 🧃",
    "Dark paths stand zero chance when we work together! 💡",
    "Pressing SOS alerts QRT Alpha instantly! 🚨",
    "You unlocked the Campus Guardian Sparkle badge! 🏆✨"
  ];

  const handleMascotClick = () => {
    confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
    const randomQuote = funQuotes[Math.floor(Math.random() * funQuotes.length)];
    setSpeechBubble(randomQuote);
  };

  const startGame = () => {
    setIsPlayingGame(true);
    setScore(0);
    spawnItem();
  };

  const spawnItem = () => {
    const types: Array<'light' | 'shield' | 'star'> = ['light', 'shield', 'star'];
    const newItems = Array.from({ length: 5 }, (_, i) => ({
      id: Date.now() + i,
      type: types[Math.floor(Math.random() * types.length)],
      x: Math.floor(Math.random() * 80) + 10,
      y: Math.floor(Math.random() * 60) + 20
    }));
    setItems(newItems);
  };

  const catchItem = (id: number) => {
    setScore((prev) => prev + 10);
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (items.length <= 1) {
      spawnItem();
    }
  };

  return (
    <div className="bg-sand-50 rounded-3xl p-6 border-4 border-dashed border-sand-400 shadow-warm-lg space-y-4 text-espresso-900 font-sans select-none relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-dashed border-sand-300 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-bold text-xl border-2 border-espresso-900 rotate-[-4deg]">
            🐾
          </div>
          <div>
            <div className="font-serif font-black text-base text-espresso-900 leading-none">
              Meet Shieldy!
            </div>
            <div className="text-[10px] text-espresso-600 font-bold mt-0.5">
              Campus Safety Mascot & Fun Zone
            </div>
          </div>
        </div>

        <button
          onClick={handleMascotClick}
          className="px-3 py-1.5 rounded-full bg-terracotta-100 hover:bg-terracotta-200 text-terracotta-900 text-xs font-black border-2 border-espresso-900 shadow-warm-xs flex items-center gap-1 transition-transform active:scale-95"
        >
          <PartyPopper className="w-3.5 h-3.5 text-terracotta-600" /> High-Five!
        </button>
      </div>

      {/* Mascot Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={speechBubble}
          initial={{ opacity: 0, y: 5, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -5 }}
          className="bg-white p-3.5 rounded-2xl border-2 border-espresso-900 text-xs font-bold text-espresso-900 shadow-warm-sm flex items-center gap-2 relative"
        >
          <span className="text-lg">💬</span>
          <p className="leading-snug">{speechBubble}</p>
        </motion.div>
      </AnimatePresence>

      {/* Interactive Cartoon Game Canvas Box */}
      <div className="relative bg-sand-200/80 rounded-2xl p-4 border-2 border-espresso-900 min-h-[160px] flex flex-col items-center justify-center overflow-hidden">
        {!isPlayingGame ? (
          <div className="text-center space-y-3">
            <motion.div
              animate={{ rotate: [-4, 4, -4], y: [-2, 2, -2] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              onClick={handleMascotClick}
              className="w-16 h-16 rounded-full bg-terracotta-400 text-white flex items-center justify-center font-black text-3xl shadow-warm-md border-2 border-espresso-900 cursor-pointer mx-auto"
            >
              🛡️
            </motion.div>
            <div className="text-xs font-black text-espresso-900">
              Want to play a quick 10-sec Campus Catch game?
            </div>
            <button
              onClick={startGame}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-xs border-2 border-espresso-900 shadow-warm-xs transition-transform active:scale-95 flex items-center gap-1.5 mx-auto"
            >
              <Zap className="w-4 h-4" /> Start Catching Lights & Shields!
            </button>
          </div>
        ) : (
          <div className="w-full h-full min-h-[140px] relative">
            <div className="flex items-center justify-between text-xs font-black text-espresso-900 border-b border-sand-300 pb-1 mb-2">
              <span className="flex items-center gap-1">
                <Trophy className="w-4 h-4 text-amber-500" /> Score: {score} pts
              </span>
              <button
                onClick={() => setIsPlayingGame(false)}
                className="text-[10px] bg-sand-300 px-2 py-0.5 rounded-md text-espresso-800"
              >
                End Game
              </button>
            </div>

            {/* Catchable Items */}
            {items.map((item) => (
              <motion.button
                key={item.id}
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                onClick={() => catchItem(item.id)}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                className="absolute text-2xl p-1 hover:scale-125 active:scale-90 transition-transform cursor-pointer"
              >
                {item.type === 'light' && '💡'}
                {item.type === 'shield' && '🛡️'}
                {item.type === 'star' && '⭐'}
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

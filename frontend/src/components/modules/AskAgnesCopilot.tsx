import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, MessageCircle, MapPin, ShieldCheck } from 'lucide-react';
import { apiAskAgnesCopilot } from '../../api/client';

interface AskAgnesCopilotProps {
  userRole: string;
}

interface ChatMessage {
  role: 'user' | 'agnes';
  text: string;
  action?: string;
  waypoints?: string[];
  mode?: string;
}

const QUICK_QUESTIONS = [
  'Safest lit route to Hostel right now?',
  'Which dark spots are active on campus?',
  'How does POSH anonymity protect me?',
  'How do Voice SOS & WhatsApp alerts work?',
];

export const AskAgnesCopilot: React.FC<AskAgnesCopilotProps> = ({ userRole }) => {
  const [isOpen, setIsOpen] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('copilot') === 'open';
    } catch (e) {
      return false;
    }
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'agnes',
      text: 'Hi! I am Agnes AI, your Suraksha campus safety copilot. Ask me about illuminated SafeWalk routes, active dark spots, POSH privacy, or emergency SOS.',
      waypoints: ['Solar Blue-Light Emergency Station #01', 'QRT Command Base #1 - Main Gate'],
    },
  ]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setIsLoading(true);

    const res = await apiAskAgnesCopilot(trimmed, userRole);
    const reply = res?.reply;
    setMessages((prev) => [
      ...prev,
      {
        role: 'agnes',
        text: reply?.answer || 'Agnes telemetry online. Keep Voice SOS active and follow illuminated Blue-Light corridors.',
        action: reply?.recommended_action,
        waypoints: reply?.cited_waypoints,
        mode: reply?.telemetry?.gateway_mode,
      },
    ]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-4 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-3xl border border-sand-300 shadow-2xl overflow-hidden flex flex-col max-h-[500px]"
          >
            {/* Header */}
            <div className="bg-espresso-900 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    Ask Agnes AI
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono">
                      agnes-3.0-pro
                    </span>
                  </div>
                  <div className="text-[10px] text-sand-300">Grounded in Live Campus Topology</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-sand-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 bg-sand-50 border-b border-sand-200 flex gap-1.5 overflow-x-auto">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="px-2.5 py-1 rounded-full bg-white border border-sand-300 hover:border-emerald-500 text-[10px] font-semibold text-espresso-800 whitespace-nowrap cursor-pointer transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-white">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-espresso-900 text-white rounded-br-sm'
                        : 'bg-sand-100 text-espresso-900 border border-sand-200 rounded-bl-sm space-y-1.5'
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.action && (
                      <div className="pt-1 border-t border-sand-300/70 text-[10px] font-bold text-emerald-800 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>{m.action}</span>
                      </div>
                    )}
                    {m.waypoints && m.waypoints.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {m.waypoints.slice(0, 2).map((wp) => (
                          <span
                            key={wp}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white text-[9px] font-mono text-espresso-700 border border-sand-300"
                          >
                            <MapPin className="w-2.5 h-2.5 text-terracotta-600" /> {wp}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="text-[11px] text-espresso-500 font-mono flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 animate-spin text-emerald-600" /> Agnes analyzing campus telemetry...
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="p-2.5 border-t border-sand-200 bg-sand-50 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Agnes about safe routes, darkspots, POSH..."
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-sand-300 text-xs text-espresso-900 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-espresso-900 hover:bg-espresso-800 text-white text-xs font-bold shadow-xl border border-espresso-700 transition-all hover:scale-105 cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-emerald-400" />
        <span>Ask Agnes AI</span>
        <MessageCircle className="w-3.5 h-3.5 text-sand-300" />
      </button>
    </div>
  );
};

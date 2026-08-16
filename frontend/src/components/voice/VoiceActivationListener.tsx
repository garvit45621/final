import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertTriangle, ShieldCheck, Volume2 } from 'lucide-react';
import { apiTriggerSOS } from '../../api/client';

interface VoiceActivationListenerProps {
  onSOSDispatched: () => void;
}

export const VoiceActivationListener: React.FC<VoiceActivationListenerProps> = ({ onSOSDispatched }) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [lastDetected, setLastDetected] = useState<string>('');
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript.toLowerCase().trim();
          setLastDetected(transcript);

          // Keyword triggers for hands-free emergency SOS
          const triggerKeywords = [
            'help',
            'help me',
            'help suraksha',
            'suraksha help',
            'help me suraksha',
            'sos',
            'emergency',
            'suraksha emergency',
            'emergency suraksha',
            'danger',
            'save me',
            'bachao',
            'bachao suraksha',
            'suraksha bachao',
          ];

          const matched = triggerKeywords.some((kw) => transcript.includes(kw));

          if (matched) {
            console.log('[VOICE SOS ACTIVATED]', transcript);
            // Trigger API Distress Signal
            apiTriggerSOS({
              location_name: `Hands-Free Voice Trigger ("${transcript}")`,
              user_name: 'Aanya Sharma (Voice SOS)',
            });
            // Open full-screen takeover modal
            onSOSDispatched();
            recognition.stop();
            break;
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('[VOICE RECOGNITION NOTE]', event.error);
        if (event.error === 'not-allowed') {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        // Auto-restart continuous listening if user kept it active
        if (isListening) {
          try {
            recognition.start();
          } catch (e) {
            // Ignore if already started
          }
        }
      };

      recognitionRef.current = recognition;

      // Auto-start listening on load for instant safety protection
      recognition.start();
      setIsListening(true);
    } catch (err) {
      console.warn('[VOICE RECOGNITION INIT ERROR]', err);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  const toggleListening = async () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    // 1. Request Microphone Permission first (Crucial for iOS Safari / Mobile iPhones)
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (err) {
      console.warn('[VOICE MIC PERMISSION ERROR]', err);
    }

    // 2. Start Speech Recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.warn('Speech recognition start retry:', e);
        setIsListening(true);
      }
    }
  };

  if (!isSupported) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 animate-in fade-in slide-in-from-bottom-4">
      <div
        onClick={!isListening ? toggleListening : undefined}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border shadow-warm-lg text-xs font-semibold backdrop-blur-md transition-all cursor-pointer ${
          isListening
            ? 'bg-espresso-900/95 text-sand-100 border-terracotta-500/60 ring-2 ring-terracotta-500/30'
            : 'bg-terracotta-600 text-white border-terracotta-500 shadow-crimson-glow animate-pulse'
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleListening();
          }}
          className={`p-2 rounded-xl transition-transform active:scale-95 flex items-center justify-center shrink-0 ${
            isListening
              ? 'bg-terracotta-500 text-white animate-pulse'
              : 'bg-white text-terracotta-700 shadow-warm-sm'
          }`}
          title={isListening ? 'Voice SOS Active - Say "Help Suraksha"' : 'Tap to activate Voice Guard'}
        >
          {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-terracotta-600" />}
        </button>

        <div className="flex flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight">
            {isListening ? (
              <>
                <span className="w-2 h-2 rounded-full bg-terracotta-400 animate-ping" />
                <span className="text-terracotta-400 font-mono font-bold">Voice SOS Active</span>
              </>
            ) : (
              <span className="text-white font-extrabold uppercase tracking-wide">Tap to Activate Voice Guard</span>
            )}
          </span>
          <span className="text-[10px] opacity-90 font-normal">
            {isListening ? (
              <>Say <strong className="text-white underline">"Help"</strong> or <strong className="text-white underline">"Help Suraksha"</strong></>
            ) : (
              <span>Tap to allow Mic & Say "Help"</span>
            )}
          </span>
        </div>

        {lastDetected && isListening && (
          <div className="hidden sm:block text-[9px] font-mono text-sand-400 bg-espresso-800/80 px-2 py-0.5 rounded-md border border-espresso-700 max-w-[120px] truncate">
            "{lastDetected}"
          </div>
        )}
      </div>
    </div>
  );
};

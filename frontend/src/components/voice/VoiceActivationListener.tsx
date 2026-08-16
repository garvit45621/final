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

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.warn('Speech recognition start failed', e);
      }
    }
  };

  if (!isSupported) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 animate-in fade-in slide-in-from-bottom-4">
      <div
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border shadow-warm-md text-xs font-semibold backdrop-blur-md transition-all ${
          isListening
            ? 'bg-espresso-900/90 text-sand-100 border-terracotta-500/50 ring-2 ring-terracotta-500/20'
            : 'bg-white/90 text-espresso-800 border-sand-300'
        }`}
      >
        <button
          onClick={toggleListening}
          className={`p-1.5 rounded-xl transition-transform active:scale-95 flex items-center justify-center ${
            isListening
              ? 'bg-terracotta-500 text-white animate-pulse'
              : 'bg-sand-200 text-espresso-700 hover:bg-sand-300'
          }`}
          title={isListening ? 'Voice SOS Active - Say "Help Suraksha"' : 'Click to activate Voice SOS'}
        >
          {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>

        <div className="flex flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight">
            {isListening ? (
              <>
                <span className="w-2 h-2 rounded-full bg-terracotta-500 animate-ping" />
                <span className="text-terracotta-400 font-mono font-bold">Voice SOS Active</span>
              </>
            ) : (
              <span className="text-espresso-500">Voice Guard Offline</span>
            )}
          </span>
          <span className="text-[10px] text-sand-400 font-normal">
            Say <strong className="text-white underline">"Help"</strong> or <strong className="text-white underline">"Help Suraksha"</strong> to trigger
          </span>
        </div>

        {lastDetected && (
          <div className="hidden sm:block text-[9px] font-mono text-sand-400 bg-espresso-800/80 px-2 py-0.5 rounded-md border border-espresso-700 max-w-[120px] truncate">
            "{lastDetected}"
          </div>
        )}
      </div>
    </div>
  );
};

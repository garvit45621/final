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

    const startSpeechRecognition = async () => {
      try {
        // Request Microphone Permission automatically
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => {});
        }
      } catch (e) {}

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
        };

        recognition.onend = () => {
          // Auto-restart continuous listening to keep Voice Guard active 24/7
          try {
            recognition.start();
          } catch (e) {}
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch (err) {
        console.warn('[VOICE RECOGNITION INIT ERROR]', err);
        setIsListening(true);
      }
    };

    startSpeechRecognition();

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
    } else {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => {});
        }
      } catch (e) {}

      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      }
      setIsListening(true);
    }
  };

  if (!isSupported) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 animate-in fade-in slide-in-from-bottom-4">
      <div
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border shadow-warm-lg text-xs font-semibold backdrop-blur-md transition-all bg-espresso-900/95 text-sand-100 border-terracotta-500/60 ring-2 ring-terracotta-500/30"
      >
        <button
          onClick={toggleListening}
          className={`p-2 rounded-xl transition-transform active:scale-95 flex items-center justify-center shrink-0 ${
            isListening
              ? 'bg-terracotta-500 text-white animate-pulse'
              : 'bg-sand-700 text-sand-300'
          }`}
          title={isListening ? 'Voice SOS Active - Listening for "Help"' : 'Click to restart Voice SOS'}
        >
          {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>

        <div className="flex flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight">
            <span className="w-2 h-2 rounded-full bg-terracotta-400 animate-ping" />
            <span className="text-terracotta-400 font-mono font-bold">Voice SOS Active</span>
          </span>
          <span className="text-[10px] opacity-90 font-normal text-sand-200">
            Listening for <strong className="text-white underline">"Help"</strong> or <strong className="text-white underline">"Help Suraksha"</strong>
          </span>
        </div>

        {lastDetected && (
          <div className="hidden sm:block text-[9px] font-mono text-sand-300 bg-espresso-800/90 px-2 py-0.5 rounded-md border border-espresso-700 max-w-[130px] truncate">
            "{lastDetected}"
          </div>
        )}
      </div>
    </div>
  );
};

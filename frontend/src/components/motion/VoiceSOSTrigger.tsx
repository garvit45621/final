import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, ShieldAlert } from 'lucide-react';

interface VoiceSOSTriggerProps {
  onTriggerSOS: () => void;
}

export const VoiceSOSTrigger: React.FC<VoiceSOSTriggerProps> = ({ onTriggerSOS }) => {
  const [isListening, setIsListening] = useState(false);
  const [lastDetected, setLastDetected] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let recognition: any = null;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg('Web Speech API not supported in browser');
      return;
    }

    if (isListening) {
      try {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript.toLowerCase().trim();
          setLastDetected(transcript);

          // Emergency trigger phrases across languages
          const triggerKeywords = [
            'help suraksha',
            'suraksha help',
            'help me',
            'emergency',
            'save me',
            'bachao',
            'madad',
            'मदद करो',
            'ಕಾಪಾಡಿ',
            'sos',
          ];

          const matched = triggerKeywords.some((phrase) => transcript.includes(phrase));
          if (matched) {
            console.log('[Voice SOS] Emergency trigger word detected:', transcript);
            onTriggerSOS();
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('[Voice SOS Error]:', event.error);
        };

        recognition.start();
      } catch (err) {
        console.error('[Voice SOS Init Error]:', err);
      }
    }

    return () => {
      if (recognition) {
        try {
          recognition.stop();
        } catch (e) {}
      }
    };
  }, [isListening, onTriggerSOS]);

  const toggleListening = () => {
    setIsListening((prev) => !prev);
  };

  return (
    <div className="flex items-center gap-3 bg-white/90 backdrop-blur-md p-2.5 px-4 rounded-2xl border border-sand-300 shadow-warm-sm">
      <button
        onClick={toggleListening}
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all ${
          isListening
            ? 'bg-crimson-500 text-white animate-pulse shadow-crimson-glow'
            : 'bg-sand-100 hover:bg-sand-200 text-espresso-800'
        }`}
      >
        {isListening ? (
          <>
            <Mic className="w-4 h-4 text-white animate-ping" />
            <span>Voice Guardianship Active</span>
          </>
        ) : (
          <>
            <MicOff className="w-4 h-4 text-espresso-500" />
            <span>Enable Voice SOS ("Help Suraksha")</span>
          </>
        )}
      </button>

      {isListening && (
        <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-espresso-600 font-mono">
          <Volume2 className="w-3.5 h-3.5 text-crimson-500 animate-pulse" />
          <span>Say: <strong>"Help Suraksha"</strong> or <strong>"Emergency"</strong></span>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, ShieldAlert, Sparkles } from 'lucide-react';

interface VoiceSOSTriggerProps {
  onTriggerSOS: () => void;
}

export const VoiceSOSTrigger: React.FC<VoiceSOSTriggerProps> = ({ onTriggerSOS }) => {
  const [isListening, setIsListening] = useState(false);
  const [lastDetected, setLastDetected] = useState<string | null>(null);
  const [matchedPhrase, setMatchedPhrase] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    let recognition: any = null;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg('Web Speech API not supported in this browser');
      return;
    }

    if (isListening) {
      // 1. Initialize Speech Recognition
      try {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript.toLowerCase().trim();
            setLastDetected(transcript);

            // Emergency trigger phrases across Indian & International languages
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

            const matched = triggerKeywords.find((phrase) => transcript.includes(phrase));
            if (matched) {
              console.log('[Voice SOS] Emergency trigger phrase matched:', matched);
              setMatchedPhrase(matched);
              onTriggerSOS();
              break;
            }
          }
        };

        recognition.onend = () => {
          if (isListening) {
            try {
              recognition.start();
            } catch (e) {}
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('[Voice SOS Error]:', event.error);
        };

        recognition.start();
      } catch (err) {
        console.error('[Voice SOS Init Error]:', err);
      }

      // 2. Audio Level Decibel Meter (Web Audio API)
      navigator.mediaDevices?.getUserMedia({ audio: true }).then((stream) => {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const analyser = audioCtx.createAnalyser();
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 32;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateAudioLevel = () => {
          analyser.getByteFrequencyData(dataArray);
          const avg = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
          setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
          animFrameRef.current = requestAnimationFrame(updateAudioLevel);
        };
        updateAudioLevel();
      }).catch((e) => console.warn('[Audio Meter Error]:', e));
    }

    return () => {
      if (recognition) {
        try {
          recognition.stop();
        } catch (e) {}
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isListening, onTriggerSOS]);

  const toggleListening = () => {
    setIsListening((prev) => !prev);
    setMatchedPhrase(null);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 bg-white/90 backdrop-blur-md p-2.5 px-4 rounded-2xl border border-sand-300 shadow-warm-sm">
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
        <div className="flex items-center gap-2 text-[10px] text-espresso-600 font-mono">
          <Volume2 className="w-3.5 h-3.5 text-crimson-500 animate-pulse" />
          <span>Say: <strong>"Help Suraksha"</strong> or <strong>"Emergency"</strong></span>

          {/* Audio Visualizer Bar */}
          <div className="w-12 h-2 bg-sand-200 rounded-full overflow-hidden border border-sand-300 ml-1">
            <div
              className="h-full bg-crimson-500 transition-all duration-75"
              style={{ width: `${audioLevel}%` }}
            />
          </div>
        </div>
      )}

      {matchedPhrase && (
        <div className="px-2.5 py-1 bg-crimson-100 text-crimson-900 border border-crimson-300 rounded-xl text-[10px] font-bold animate-bounce flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-crimson-600" /> Triggered by: "{matchedPhrase}"
        </div>
      )}
    </div>
  );
};


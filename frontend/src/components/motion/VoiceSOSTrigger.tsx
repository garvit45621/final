import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, ShieldAlert, Sparkles } from 'lucide-react';
import { apiAcousticThreatTriage } from '../../api/client';

interface VoiceSOSTriggerProps {
  onTriggerSOS: () => void;
}

export const VoiceSOSTrigger: React.FC<VoiceSOSTriggerProps> = ({ onTriggerSOS }) => {
  const [isListening, setIsListening] = useState(false);
  const [lastDetected, setLastDetected] = useState<string | null>(null);
  const [matchedPhrase, setMatchedPhrase] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [triageResult, setTriageResult] = useState<any | null>(null);
  const [triageLoading, setTriageLoading] = useState<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioLevelRef = useRef<number>(72);

  const runAcousticTriage = async (transcriptText: string, peakDb: number, description: string) => {
    setTriageLoading(true);
    try {
      const res = await apiAcousticThreatTriage({
        audioTranscript: transcriptText,
        soundEventDescription: description,
        decibelSpike: peakDb,
        durationSeconds: 3,
      });
      if (res?.triage) {
        setTriageResult(res.triage);
        try {
          sessionStorage.setItem(
            'suraksha_latest_acoustic_triage',
            JSON.stringify({ timestamp: Date.now(), triage: res.triage })
          );
          window.dispatchEvent(new CustomEvent('suraksha-acoustic-triage', { detail: res.triage }));
        } catch {}
      }
    } catch {}
    setTriageLoading(false);
  };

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
              const measuredDb = Math.max(74, Math.min(98, 45 + Math.round(audioLevelRef.current * 0.5)));
              runAcousticTriage(
                transcript,
                measuredDb,
                `Student Hub Voice SOS trigger matched phrase "${matched}"`
              );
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
          const level = Math.min(100, Math.round((avg / 128) * 100));
          audioLevelRef.current = level;
          setAudioLevel(level);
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

      <button
        type="button"
        onClick={() =>
          runAcousticTriage(
            'help please someone is following me near dark gate',
            86,
            'Manual Agnes AI acoustic distress verification test (scream + rapid footsteps)'
          )
        }
        disabled={triageLoading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-bold transition-colors disabled:opacity-60"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
        <span>{triageLoading ? 'Triaging...' : 'Test Agnes Triage'}</span>
      </button>

      {errorMsg && (
        <span className="text-[10px] text-amber-700 font-medium">{errorMsg}</span>
      )}

      {triageResult && (
        <div className="w-full mt-1 p-2.5 rounded-xl bg-crimson-50/90 border border-crimson-200 text-[11px] text-espresso-900 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-crimson-800">
            <Sparkles className="w-3.5 h-3.5 text-crimson-600 shrink-0" />
            <span>Agnes Triage: {triageResult.threat_level}</span>
            <span className="px-1.5 py-0.5 rounded bg-crimson-200 text-crimson-950 font-mono text-[10px]">
              {triageResult.confidence_score}% ({triageResult.decibel_analysis?.peak_db || 86} dB)
            </span>
          </div>
          <span className="text-[10px] text-espresso-700">{triageResult.tactical_directive}</span>
        </div>
      )}
    </div>
  );
};


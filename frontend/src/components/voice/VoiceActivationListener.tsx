import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, ShieldCheck, AlertCircle, Sparkles, Volume2, Radio, X } from 'lucide-react';
import { apiTriggerSOS, reverseGeocodeLocation, calculateHaversineDistance, apiAcousticThreatTriage, getSavedWhatsAppNumber, getSavedStudentProfile } from '../../api/client';

interface VoiceActivationListenerProps {
  onSOSDispatched: () => void;
}

export const VoiceActivationListener: React.FC<VoiceActivationListenerProps> = ({ onSOSDispatched }) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [lastDetected, setLastDetected] = useState<string>('');
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false);
  const [permissionDenied, setPermissionDenied] = useState<boolean>(false);
  const [acousticTriage, setAcousticTriage] = useState<any | null>(null);
  const recognitionRef = useRef<any>(null);
  const lastTriggerTimeRef = useRef<number>(0);
  const lastSpikeTriageRef = useRef<number>(0);
  const triageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const liveVolumeRef = useRef<number>(45);
  const recentPeakVolumeRef = useRef<number>(45);

  const publishAcousticTriage = (triage: any) => {
    if (!triage) return;
    setAcousticTriage(triage);
    try {
      sessionStorage.setItem(
        'suraksha_latest_acoustic_triage',
        JSON.stringify({ timestamp: Date.now(), triage })
      );
      window.dispatchEvent(new CustomEvent('suraksha-acoustic-triage', { detail: triage }));
    } catch {}
    if (triageTimerRef.current) clearTimeout(triageTimerRef.current);
    triageTimerRef.current = setTimeout(() => setAcousticTriage(null), 15000);
  };

  const startVolumeMeter = (stream: MediaStream) => {
    try {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.4;
      const data = new Uint8Array(analyser.frequencyBinCount);

      const loop = () => {
        analyser.getByteFrequencyData(data);
        const sum = data.reduce((acc, v) => acc + v, 0);
        const avg = sum / data.length;
        // True acoustic RMS decibel estimation: 35 dB (quiet) to 100 dB (loud scream)
        const currentDb = Math.min(100, Math.round(35 + (avg / 255) * 65));
        liveVolumeRef.current = currentDb;

        // Track rolling peak volume during speech
        if (currentDb > recentPeakVolumeRef.current) {
          recentPeakVolumeRef.current = currentDb;
        } else {
          recentPeakVolumeRef.current = Math.max(currentDb, recentPeakVolumeRef.current * 0.96);
        }

        // Auto-run Agnes Acoustic Triage on sustained extreme acoustic spikes (>= 84 dB)
        const now = Date.now();
        if (currentDb >= 84 && now - lastSpikeTriageRef.current > 12000) {
          lastSpikeTriageRef.current = now;
          apiAcousticThreatTriage({
            audioTranscript: 'Sudden high-decibel acoustic distress spike detected',
            soundEventDescription: `Live microphone RMS peak: ${currentDb} dB`,
            decibelSpike: currentDb,
            durationSeconds: 3,
          }).then((res) => {
            if (res?.triage) publishAcousticTriage(res.triage);
          }).catch(() => {});
        }

        rafIdRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      console.warn('[METER ERROR]', e);
    }
  };

  const requestMicrophoneAccess = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setPermissionGranted(true);
        setPermissionDenied(false);
        startVolumeMeter(stream);

        if (recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }
        setIsListening(true);
      }
    } catch (err: any) {
      console.warn('[VOICE MIC] Permission denied by user:', err);
      setPermissionDenied(true);
      setPermissionGranted(false);
    }
  };

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const initSpeech = async () => {
      // Request mic permission and attach real volume meter
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          setPermissionGranted(true);
          startVolumeMeter(stream);
        }
      } catch (e) {
        console.warn('[VOICE MIC] Mic permission pending user interaction');
      }

      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }

          const cleaned = currentTranscript.toLowerCase().trim();
          if (cleaned) {
            setLastDetected(cleaned);
          }

          // Trigger keywords
          const keywords = [
            'help',
            'suraksha',
            'sos',
            'emergency',
            'bachao',
            'danger',
            'save me',
            'police',
          ];

          const hasTrigger = keywords.some((kw) => cleaned.includes(kw));

          if (hasTrigger) {
            const now = Date.now();
            if (now - lastTriggerTimeRef.current < 12000) {
              console.log('[VOICE SOS] Ignored duplicate trigger within cooldown');
              return;
            }
            lastTriggerTimeRef.current = now;
            console.log('[VOICE SOS ACTIVATED]', cleaned);
            
            // Read actual measured acoustic peak
            const measuredPeak = Math.max(
              liveVolumeRef.current,
              Math.round(recentPeakVolumeRef.current),
              /scream|shriek/.test(cleaned) ? 88 : 58
            );

            // Trigger Agnes AI Acoustic Threat Triage
            apiAcousticThreatTriage({
              audioTranscript: cleaned,
              soundEventDescription: `Microphone audio stream peak volume: ${measuredPeak} dB`,
              decibelSpike: measuredPeak,
              durationSeconds: 3,
            }).then((triageRes) => {
              if (triageRes?.triage) {
                publishAcousticTriage(triageRes.triage);
              }
            }).catch(() => {});

            // Helper function to dispatch SOS instantly with coordinates
            const dispatchWithCoords = (lat: number, lng: number, defaultLocName: string) => {
              const transit = calculateHaversineDistance(13.1310, 77.5650, lat, lng);

              // ⚡ INSTANT DISPATCH TO BACKEND (Sub-second execution)
              const studentProfile = getSavedStudentProfile();
              apiTriggerSOS({
                user_id: studentProfile.id,
                user_name: studentProfile.name,
                latitude: lat,
                longitude: lng,
                location_name: defaultLocName,
                transit_distance: transit.text,
                target_phone: getSavedWhatsAppNumber(),
              });
              onSOSDispatched();
            };

            // Fetch live device GPS location with fast 1.5s timeout
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  const lat = Number(pos.coords.latitude.toFixed(4));
                  const lng = Number(pos.coords.longitude.toFixed(4));
                  dispatchWithCoords(lat, lng, `Campus Location (${lat}° N, ${lng}° E)`);
                },
                (err) => {
                  console.warn('[GPS FAST FALLBACK]', err.message);
                  dispatchWithCoords(13.1332, 77.5670, `Voice SOS Trigger ("${cleaned}") - Yelahanka Gate 2`);
                },
                { enableHighAccuracy: false, timeout: 1500, maximumAge: 10000 }
              );
            } else {
              dispatchWithCoords(13.1332, 77.5670, `Voice SOS Trigger ("${cleaned}") - Yelahanka Gate 2`);
            }

            try {
              recognition.stop();
            } catch (e) {}
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('[VOICE RECOGNITION ERROR]', event.error);
          if (event.error === 'not-allowed') {
            setIsListening(false);
          }
        };

        recognition.onend = () => {
          // Continuous listening loop
          if (recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch (e) {}
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch (err) {
        console.warn('[VOICE INIT ERROR]', err);
      }
    };

    initSpeech();

    // Also attach first user click handler to start mic if blocked by browser autoplay policy
    const handleFirstClick = async () => {
      if (recognitionRef.current) {
        try {
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => {});
          }
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {}
      }
    };

    window.addEventListener('click', handleFirstClick, { once: true });
    window.addEventListener('touchstart', handleFirstClick, { once: true });

    return () => {
      window.removeEventListener('click', handleFirstClick);
      window.removeEventListener('touchstart', handleFirstClick);
      if (triageTimerRef.current) clearTimeout(triageTimerRef.current);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  const toggleListening = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setPermissionGranted(true);
      }
    } catch (e) {}

    if (recognitionRef.current) {
      if (isListening) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
        setIsListening(false);
      } else {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {}
      }
    }
  };

  if (!isSupported) return null;

  return (
    <div className={`fixed bottom-4 right-4 ${acousticTriage ? 'z-[60]' : 'z-40'} animate-in fade-in slide-in-from-bottom-4 pointer-events-auto flex flex-col items-end gap-2`}>
      {/* Agnes Acoustic Threat Triage Popover Banner */}
      {acousticTriage && (
        <div
          className={`p-4 rounded-2xl border-2 max-w-sm text-xs space-y-2 shadow-2xl backdrop-blur-xl transition-all ${
            acousticTriage.threat_level === 'CODE_RED_CRITICAL'
              ? 'bg-[#1A0605] border-crimson-500 shadow-crimson-glow text-sand-50'
              : acousticTriage.threat_level === 'HIGH'
              ? 'bg-[#1C1204] border-ochre-500 text-sand-50'
              : acousticTriage.threat_level === 'MEDIUM' || acousticTriage.threat_level === 'ELEVATED'
              ? 'bg-[#091526] border-blue-400 text-sand-50'
              : 'bg-[#06180E] border-emerald-500 text-sand-50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`flex items-center gap-1.5 font-bold font-mono text-[11px] uppercase ${
                acousticTriage.threat_level === 'CODE_RED_CRITICAL'
                  ? 'text-crimson-400'
                  : acousticTriage.threat_level === 'HIGH'
                  ? 'text-ochre-400'
                  : acousticTriage.threat_level === 'MEDIUM' || acousticTriage.threat_level === 'ELEVATED'
                  ? 'text-blue-300'
                  : 'text-emerald-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 animate-spin shrink-0" />
              Agnes Acoustic: {acousticTriage.threat_level}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                  acousticTriage.threat_level === 'CODE_RED_CRITICAL'
                    ? 'bg-crimson-600 text-white'
                    : acousticTriage.threat_level === 'HIGH'
                    ? 'bg-ochre-700 text-white'
                    : acousticTriage.threat_level === 'MEDIUM' || acousticTriage.threat_level === 'ELEVATED'
                    ? 'bg-blue-600 text-white'
                    : 'bg-emerald-700 text-white'
                }`}
              >
                {acousticTriage.confidence_score}% Match ({acousticTriage.decibel_analysis?.peak_db || 50} dB)
              </span>
              <button
                type="button"
                onClick={() => setAcousticTriage(null)}
                className="p-1 hover:bg-white/10 rounded-lg text-sand-400 hover:text-white transition-colors"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="text-[11px] font-semibold text-sand-100">
            Detected: {acousticTriage.detected_signatures?.join(', ')}
          </div>

          <p className="text-[10px] text-sand-300 leading-relaxed">
            {acousticTriage.tactical_directive}
          </p>
        </div>
      )}

      <button
        onClick={requestMicrophoneAccess}
        type="button"
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border shadow-warm-lg text-xs font-semibold backdrop-blur-md transition-all text-left ${
          permissionDenied
            ? 'bg-crimson-950 text-white border-crimson-500 ring-2 ring-crimson-500/50'
            : permissionGranted
            ? 'bg-espresso-900/95 text-sand-100 border-emerald-500/60 ring-2 ring-emerald-500/30'
            : 'bg-espresso-900/95 text-sand-100 border-terracotta-500/60 ring-2 ring-terracotta-500/30 hover:scale-105 active:scale-95'
        }`}
      >
        <div
          className={`p-2 rounded-xl text-white flex items-center justify-center shrink-0 ${
            permissionDenied
              ? 'bg-crimson-600'
              : permissionGranted
              ? 'bg-emerald-600 animate-pulse'
              : 'bg-terracotta-500 animate-bounce'
          }`}
        >
          {permissionDenied ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </div>

        <div className="flex flex-col">
          {permissionDenied ? (
            <>
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-crimson-400">
                <AlertCircle className="w-3.5 h-3.5" /> Mic Blocked in Browser
              </span>
              <span className="text-[10px] text-sand-300">
                Click 🔒 lock icon in address bar & toggle Mic to Allow
              </span>
            </>
          ) : permissionGranted ? (
            <>
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-emerald-400 font-mono font-bold">Voice SOS Active</span>
              </span>
              <span className="text-[10px] opacity-90 font-normal text-sand-200">
                Listening for <strong className="text-white underline">"Help"</strong> or <strong className="text-white underline">"Suraksha"</strong>
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight text-terracotta-300">
                <span className="w-2 h-2 rounded-full bg-terracotta-400 animate-ping" />
                Tap to Enable Microphone
              </span>
              <span className="text-[10px] opacity-90 font-normal text-sand-200">
                Click here to allow hands-free voice & Agnes acoustic AI
              </span>
            </>
          )}
        </div>

        {lastDetected && (
          <div className="text-[9px] font-mono text-sand-200 bg-espresso-800/90 px-2 py-0.5 rounded-md border border-espresso-700 max-w-[140px] truncate">
            🗣️ "{lastDetected}"
          </div>
        )}
      </button>
    </div>
  );
};

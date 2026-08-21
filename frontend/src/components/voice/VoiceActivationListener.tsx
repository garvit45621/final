import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { apiTriggerSOS, reverseGeocodeLocation, calculateHaversineDistance } from '../../api/client';

interface VoiceActivationListenerProps {
  onSOSDispatched: () => void;
}

export const VoiceActivationListener: React.FC<VoiceActivationListenerProps> = ({ onSOSDispatched }) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [lastDetected, setLastDetected] = useState<string>('');
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);
  const lastTriggerTimeRef = useRef<number>(0);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const initSpeech = async () => {
      // Request mic permission
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          await navigator.mediaDevices.getUserMedia({ audio: true });
          setPermissionGranted(true);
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
            if (now - lastTriggerTimeRef.current < 15000) {
              console.log('[VOICE SOS] Ignored duplicate trigger within 15s cooldown');
              return;
            }
            lastTriggerTimeRef.current = now;
            console.log('[VOICE SOS ACTIVATED]', cleaned);
            
            // Helper function to dispatch SOS instantly with coordinates
            const dispatchWithCoords = (lat: number, lng: number, defaultLocName: string) => {
              const transit = calculateHaversineDistance(13.1310, 77.5650, lat, lng);

              // ⚡ INSTANT DISPATCH TO BACKEND (Sub-second execution)
              apiTriggerSOS({
                user_id: 'BMS-2026-8941',
                user_name: 'Aanya Sharma',
                latitude: lat,
                longitude: lng,
                location_name: defaultLocName,
                transit_distance: transit.text,
                target_phone: '918079041997',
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
    <div className="fixed bottom-4 right-4 z-40 animate-in fade-in slide-in-from-bottom-4 pointer-events-auto">
      <div
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border shadow-warm-lg text-xs font-semibold backdrop-blur-md transition-all bg-espresso-900/95 text-sand-100 border-terracotta-500/60 ring-2 ring-terracotta-500/30"
      >
        <div className="p-2 rounded-xl bg-terracotta-500 text-white animate-pulse flex items-center justify-center shrink-0">
          <Mic className="w-4 h-4" />
        </div>

        <div className="flex flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight">
            <span className="w-2 h-2 rounded-full bg-terracotta-400 animate-ping" />
            <span className="text-terracotta-400 font-mono font-bold">Voice SOS Active</span>
          </span>
          <span className="text-[10px] opacity-90 font-normal text-sand-200">
            Listening for <strong className="text-white underline">"Help"</strong> or <strong className="text-white underline">"Suraksha"</strong>
          </span>
        </div>

        {lastDetected && (
          <div className="text-[9px] font-mono text-sand-200 bg-espresso-800/90 px-2 py-0.5 rounded-md border border-espresso-700 max-w-[140px] truncate">
            🗣️ "{lastDetected}"
          </div>
        )}
      </div>
    </div>
  );
};

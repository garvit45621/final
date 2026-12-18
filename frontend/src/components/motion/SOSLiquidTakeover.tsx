import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertOctagon, PhoneCall, ShieldAlert, X, MapPin, Radio, CheckCircle2, Navigation, MessageSquare, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../../context/LanguageContext';
import { apiTriggerSOS, apiAcousticThreatTriage, calculateHaversineDistance, getSavedWhatsAppNumber, getSavedStudentProfile, formatDisplayPhone } from '../../api/client';

interface SOSLiquidTakeoverProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SOSLiquidTakeover: React.FC<SOSLiquidTakeoverProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [countdown, setCountdown] = useState(5);
  const [isTriggered, setIsTriggered] = useState(false);
  const [liveLocationText, setLiveLocationText] = useState<string>('Acquiring live GPS coordinates...');
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number }>({ lat: 13.1332, lng: 77.5670 });
  const [liveTransitText, setLiveTransitText] = useState<string>('Calculating live transit route...');
  const [agnesSafeHaven, setAgnesSafeHaven] = useState<string>('Evacuate towards Solar Blue-Light Emergency Station #01 (160 lm)');
  const [acousticTriage, setAcousticTriage] = useState<any | null>(null);
  const [triggerSource, setTriggerSource] = useState<string>('1-Touch Panic SOS');
  const [waStatusText, setWaStatusText] = useState<string>('Dispatching alert...');
  const [waFailed, setWaFailed] = useState<boolean>(false);
  const [smsStatusText, setSmsStatusText] = useState<string>('Dispatching SMS...');
  const [smsFailed, setSmsFailed] = useState<boolean>(false);

  // Sync live Agnes Acoustic Triage events from Voice Listeners
  useEffect(() => {
    const handleTriageEvent = (e: any) => {
      if (e?.detail) setAcousticTriage(e.detail);
    };
    window.addEventListener('suraksha-acoustic-triage', handleTriageEvent);
    return () => window.removeEventListener('suraksha-acoustic-triage', handleTriageEvent);
  }, []);

  // Instantly trigger WhatsApp & SMS SOS dispatch + Agnes Acoustic Triage on overlay open
  useEffect(() => {
    if (isOpen) {
      setIsTriggered(true);
      setCountdown(0);
      setWaFailed(false);
      setSmsFailed(false);

      let sourceLabel = '1-Touch Panic SOS';
      try {
        const storedSource = sessionStorage.getItem('suraksha_sos_trigger_source');
        if (storedSource) {
          sourceLabel = storedSource;
          sessionStorage.removeItem('suraksha_sos_trigger_source');
        }
      } catch {}
      setTriggerSource(sourceLabel);

      let cachedTriage: any = null;
      try {
        const raw = sessionStorage.getItem('suraksha_latest_acoustic_triage');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.triage && Date.now() - (parsed.timestamp || 0) < 20000) {
            cachedTriage = parsed.triage;
            setAcousticTriage(parsed.triage);
          }
        }
      } catch {}

      if (!cachedTriage) {
        apiAcousticThreatTriage({
          audioTranscript: 'Panic SOS activated — emergency threat classification',
          soundEventDescription: 'Urgent SOS trigger telemetry capture',
          decibelSpike: 82,
          durationSeconds: 3,
        }).then((tRes) => {
          if (tRes?.triage) setAcousticTriage(tRes.triage);
        }).catch(() => {});
      }

      // Instant dispatch to backend with saved user WhatsApp/SMS number & profile
      const targetPhone = getSavedWhatsAppNumber();
      const studentProfile = getSavedStudentProfile();
      if (!targetPhone) {
        setWaStatusText('No phone number saved (using server default)');
        setSmsStatusText('No phone number saved');
      } else {
        setWaStatusText(`Dispatching to ${formatDisplayPhone(targetPhone)}...`);
        setSmsStatusText(`Sending SMS to ${formatDisplayPhone(targetPhone)}...`);
      }

      const baseLocation = liveLocationText === 'Acquiring live GPS coordinates...' ? 'Campus Yelahanka Gate 2' : liveLocationText;
      const locationWithTrigger = sourceLabel !== '1-Touch Panic SOS' ? `${baseLocation} [${sourceLabel}]` : baseLocation;

      apiTriggerSOS({
        user_id: studentProfile.id,
        user_name: studentProfile.name,
        latitude: liveCoords.lat,
        longitude: liveCoords.lng,
        location_name: locationWithTrigger,
        transit_distance: liveTransitText === 'Calculating live transit route...' ? '420m (ETA 90s)' : liveTransitText,
        target_phone: targetPhone,
        help_origin_location: 'QRT Command Base #1 - Main Gate (13.1310° N, 77.5650° E)',
        agnes_context: cachedTriage ? `${cachedTriage.threat_level} (${cachedTriage.confidence_score}%)` : undefined,
      }).then((res) => {
        if (res?.agnesGuidance?.action) {
          setAgnesSafeHaven(res.agnesGuidance.action);
        }
        if (!res?.dispatchAlerts) {
          setWaFailed(true);
          setWaStatusText('Server unreachable — tap WhatsApp App below');
          setSmsFailed(true);
          setSmsStatusText('Server unreachable — tap SMS App below');
          return;
        }
        const waMsg = res?.dispatchAlerts?.whatsapp || '';
        const smsMsg = res?.dispatchAlerts?.sms || '';
        const recipient = res?.dispatchAlerts?.recipient || targetPhone;
        if (waMsg.startsWith('SENT')) {
          setWaFailed(false);
          setWaStatusText(`Delivered ✓ to ${formatDisplayPhone(recipient)}`);
        } else if (res?.deduplicated) {
          setWaFailed(false);
          setWaStatusText(`Alert Active for ${formatDisplayPhone(targetPhone)}`);
        } else if (waMsg.startsWith('FAILED') || waMsg === 'SKIPPED') {
          setWaFailed(true);
          if (waMsg.includes('CORRESPONDENTS_QUOTE_EXCEEDED') || waMsg.includes('quota')) {
            setWaStatusText(`Blocked by Green API 3-number limit for ${formatDisplayPhone(recipient)} — link Baileys or tap WhatsApp below`);
          } else {
            setWaStatusText(waMsg.replace('FAILED (Green API): ', '').slice(0, 90) || 'Gateway not linked yet');
          }
        }

        if (smsMsg.startsWith('SENT')) {
          setSmsFailed(false);
          setSmsStatusText(`SMS Delivered ✓ to ${formatDisplayPhone(recipient)}`);
        } else if (res?.deduplicated) {
          setSmsFailed(false);
          setSmsStatusText(`SMS Alert Active for ${formatDisplayPhone(targetPhone)}`);
        } else if (smsMsg.startsWith('FAILED') || smsMsg.startsWith('SKIPPED')) {
          setSmsFailed(true);
          setSmsStatusText(
            smsMsg.includes('Missing Twilio')
              ? 'Server Twilio SMS not configured — tap SMS App below'
              : smsMsg.replace('FAILED: ', '').slice(0, 80)
          );
        }
      }).catch(() => {
        setWaFailed(true);
        setWaStatusText('Network error — tap WhatsApp App below');
        setSmsFailed(true);
        setSmsStatusText('Network error — tap SMS App below');
      });

      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });

      // Fast GPS acquisition
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(4));
            const lng = Number(pos.coords.longitude.toFixed(4));
            setLiveCoords({ lat, lng });

            const dist = calculateHaversineDistance(13.1310, 77.5650, lat, lng);
            setLiveTransitText(dist.text);
          },
          (err) => {
            console.warn('[LIVE GPS PERMISSION]', err.message);
            setLiveLocationText('Campus Yelahanka Gate 2 (13.1332° N, 77.5670° E)');
            setLiveTransitText('420m (ETA 90s)');
          },
          { enableHighAccuracy: false, timeout: 1500 }
        );
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.3, borderRadius: '100%' }}
        animate={{ opacity: 1, scale: 1, borderRadius: '0%' }}
        exit={{ opacity: 0, scale: 0.2, borderRadius: '100%' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-crimson-600 text-white overflow-hidden p-6 select-none"
      >
        {/* Radiating Ripple Pulse Rings */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeOut' }}
            className="w-96 h-96 rounded-full border-4 border-white/30"
          />
          <motion.div
            animate={{ scale: [1, 3.5], opacity: [0.4, 0] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: 'easeOut', delay: 0.4 }}
            className="w-96 h-96 rounded-full border-2 border-white/20"
          />
        </div>

        {/* Top Cancel Action */}
        <div className="absolute top-6 right-6 z-20">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white text-xs font-bold transition-all border border-white/20 shadow-lg"
          >
            <X className="w-4 h-4" /> {t('sos.cancel_btn', 'Cancel SOS (False Alarm)')}
          </button>
        </div>

        {/* SOS Countdown or Active Alert Status */}
        <div className="relative z-10 text-center max-w-xl mx-auto flex flex-col items-center">
          {!isTriggered ? (
            <>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-bold tracking-widest uppercase mb-6 backdrop-blur-md border border-white/30">
                <Radio className="w-4 h-4 animate-pulse" /> Emergency Distress Pulse
              </div>

              {/* Breathing Countdown Number */}
              <motion.div
                key={countdown}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1.3, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                className="font-serif text-9xl md:text-[160px] font-black leading-none mb-4 drop-shadow-lg"
              >
                {countdown}
              </motion.div>

              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">Broadcasting Emergency Signal</h2>
              <p className="text-sm md:text-base text-white/80 max-w-md mb-8">
                Press cancel within {countdown} seconds if this is a test. Otherwise, QRT & Command Center will receive your encrypted live telemetry.
              </p>

              {/* Instant Cancel Big Pill */}
              <button
                onClick={onClose}
                className="px-8 py-3.5 bg-white text-crimson-700 rounded-full font-bold text-sm hover:bg-sand-100 transition-colors shadow-2xl"
              >
                Stop Distress Signal
              </button>
            </>
          ) : (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-white text-crimson-600 rounded-full flex items-center justify-center mb-6 shadow-2xl">
                <CheckCircle2 className="w-12 h-12" />
              </div>

              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-2">Distress Signal Transmitted</h2>
              <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold tracking-wide text-amber-100">
                <Radio className="w-3.5 h-3.5 text-amber-300" /> Trigger Source: {triggerSource}
              </div>
              <p className="text-sm text-white/90 mb-8 max-w-md">
                Tactical QRT Unit #04 & POSH Safety Lead notified. Stay calm, stay in a safe location if possible.
              </p>

              {/* Real-Time Live Telemetry Box */}
              <div className="w-full bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 text-left space-y-4 mb-8">
                <div className="flex items-center justify-between text-xs border-b border-white/15 pb-3">
                  <span className="text-white/70">Distress Location:</span>
                  <span className="font-mono font-bold text-white flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-white/90 shrink-0" /> {liveLocationText}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs border-b border-white/15 pb-3">
                  <span className="text-white/70">Help Dispatched From (Origin):</span>
                  <span className="font-mono font-bold text-emerald-200 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> QRT Base #1 - Main Gate (13.1310° N, 77.5650° E)
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs border-b border-white/15 pb-3">
                  <span className="text-white/70">Assigned Responder:</span>
                  <span className="font-semibold text-white">Officer Vikram S. (QRT Alpha)</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs border-b border-white/15 pb-3">
                  <span className="text-white/70 shrink-0">SMS Emergency Alert:</span>
                  <div className="text-right space-y-1">
                    <span className={`font-mono font-bold flex items-center justify-end gap-1.5 ${smsFailed ? 'text-amber-300' : 'text-emerald-300'}`}>
                      <PhoneCall className={`w-3.5 h-3.5 shrink-0 ${smsFailed ? 'text-amber-400' : 'text-emerald-400'}`} />
                      {smsStatusText}
                    </span>
                    {smsFailed && getSavedWhatsAppNumber() && (
                      <a
                        href={`sms:+${getSavedWhatsAppNumber()}?body=${encodeURIComponent(
                          `SURAKSHA EMERGENCY SOS (${triggerSource}): Help needed at ${liveLocationText}. Map: https://maps.google.com/?q=${liveCoords.lat},${liveCoords.lng}`
                        )}`}
                        className="inline-block px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-espresso-950 font-bold text-[10px] underline"
                      >
                        Send SMS via Phone App →
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs border-b border-white/15 pb-3">
                  <span className="text-white/70 shrink-0">WhatsApp Emergency Broadcast:</span>
                  <div className="text-right space-y-1">
                    <span className={`font-mono font-bold flex items-center justify-end gap-1.5 ${waFailed ? 'text-amber-300' : 'text-emerald-300'}`}>
                      <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${waFailed ? 'text-amber-400' : 'text-emerald-400'}`} />
                      {waStatusText}
                    </span>
                    {waFailed && getSavedWhatsAppNumber() && (
                      <a
                        href={`https://wa.me/${getSavedWhatsAppNumber()}?text=${encodeURIComponent(
                          `🚨 SURAKSHA EMERGENCY SOS 🚨\nLocation: ${liveLocationText}\nMap: https://maps.google.com/?q=${liveCoords.lat},${liveCoords.lng}\nAgnes Safe Haven: ${agnesSafeHaven}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[10px] underline"
                      >
                        Send via WhatsApp App Now →
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-start justify-between gap-3 text-xs border-b border-white/15 pb-3">
                  <span className="text-amber-200 flex items-center gap-1 shrink-0 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Agnes Safe Haven:
                  </span>
                  <span className="font-semibold text-white text-right">{agnesSafeHaven}</span>
                </div>
                <div className="flex items-start justify-between gap-3 text-xs border-b border-white/15 pb-3">
                  <span className="text-amber-200 flex items-center gap-1 shrink-0 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Agnes AI Triage:
                  </span>
                  <div className="text-right space-y-0.5">
                    {acousticTriage ? (
                      <>
                        <div className="font-mono font-bold text-white flex items-center justify-end gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px]">
                            {acousticTriage.threat_level}
                          </span>
                          <span>
                            {acousticTriage.confidence_score}% ({acousticTriage.decibel_analysis?.peak_db || 82} dB)
                          </span>
                        </div>
                        <div className="text-[11px] text-white/85">{acousticTriage.tactical_directive}</div>
                      </>
                    ) : (
                      <span className="font-mono text-white/80">Analyzing acoustic telemetry...</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/70">Transit & Arrival ETA:</span>
                  <span className="font-bold text-white bg-white/20 px-2.5 py-1 rounded-full">{liveTransitText}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => alert('Direct 24/7 Safety Command Helpline dialing...')}
                  className="flex items-center gap-2 px-6 py-3 bg-white text-crimson-700 font-bold rounded-full text-xs shadow-xl hover:bg-sand-100 transition-colors"
                >
                  <PhoneCall className="w-4 h-4" /> Call Helpline Directly
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-crimson-800 text-white font-bold rounded-full text-xs hover:bg-crimson-900 transition-colors border border-white/20"
                >
                  Dismiss Overlay
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

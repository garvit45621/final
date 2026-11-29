import React, { useState, useEffect } from 'react';
import { Shield, Mic, MapPin, Bell, CheckCircle2, Lock, ArrowRight, X } from 'lucide-react';

interface CampusSafetyPermissionModalProps {
  onPermissionsGranted?: () => void;
}

export const CampusSafetyPermissionModal: React.FC<CampusSafetyPermissionModalProps> = ({
  onPermissionsGranted,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [micStatus, setMicStatus] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [geoStatus, setGeoStatus] = useState<'pending' | 'granted' | 'denied'>('pending');

  useEffect(() => {
    // Check if permission prompt was already acknowledged in this session
    const hasAcknowledged = localStorage.getItem('suraksha_permissions_acknowledged') || new URLSearchParams(window.location.search).get('onboarding') === 'false';
    if (!hasAcknowledged) {
      // Auto-open permission modal on entering the site
      setIsOpen(true);
    }
  }, []);

  const handleGrantPermissions = async () => {
    // 1. Request Microphone Permission for Hands-Free Voice SOS ("Help Suraksha")
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicStatus('granted');
      }
    } catch (err) {
      console.warn('[PERMISSIONS] Microphone permission denied or unavailable:', err);
      setMicStatus('denied');
    }

    // 2. Request Geolocation Permission for Live SOS GPS Coordinates
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => setGeoStatus('granted'),
          () => setGeoStatus('denied')
        );
      }
    } catch (err) {
      console.warn('[PERMISSIONS] Geolocation unavailable:', err);
      setGeoStatus('denied');
    }

    // Save acknowledgment state so it doesn't interrupt future visits
    localStorage.setItem('suraksha_permissions_acknowledged', 'true');
    
    if (onPermissionsGranted) {
      onPermissionsGranted();
    }

    // Close modal after brief delay
    setTimeout(() => {
      setIsOpen(false);
    }, 600);
  };

  const handleSkip = () => {
    localStorage.setItem('suraksha_permissions_acknowledged', 'true');
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-sand-300 shadow-warm-lg space-y-6 animate-in zoom-in-95 duration-300 text-espresso-900 relative overflow-hidden">
        {/* Background Decorative Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-terracotta-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-2xl shadow-warm-sm shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-terracotta-600">
                Statutory Campus Protection
              </span>
              <h2 className="font-serif font-bold text-2xl text-espresso-900 leading-tight">
                Activate Safety Protection
              </h2>
            </div>
          </div>
          <button
            onClick={handleSkip}
            className="p-1.5 rounded-full hover:bg-sand-200 text-espresso-400 hover:text-espresso-800 transition-colors"
            title="Skip for now"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-espresso-700 leading-relaxed font-sans">
          To ensure 1-touch hands-free emergency dispatch and live QRT officer tracking, Suraksha requests safety permissions upon entry:
        </p>

        {/* Permission Feature Cards */}
        <div className="space-y-3">
          {/* Feature 1: Voice Guard */}
          <div className="p-3.5 rounded-2xl bg-sand-100/80 border border-sand-300 flex items-start gap-3 text-xs">
            <div className="p-2 rounded-xl bg-terracotta-100 text-terracotta-700 shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1">
              <div className="font-bold text-espresso-900 flex items-center justify-between">
                <span>Hands-Free Voice SOS Trigger</span>
                {micStatus === 'granted' && (
                  <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-espresso-600 leading-normal">
                Listens for <strong className="text-terracotta-700">"Help"</strong> or <strong className="text-terracotta-700">"Help Suraksha"</strong> out loud to auto-trigger SOS without touching phone.
              </p>
            </div>
          </div>

          {/* Feature 2: GPS Telemetry */}
          <div className="p-3.5 rounded-2xl bg-sand-100/80 border border-sand-300 flex items-start gap-3 text-xs">
            <div className="p-2 rounded-xl bg-crimson-100 text-crimson-700 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1">
              <div className="font-bold text-espresso-900 flex items-center justify-between">
                <span>Live Campus GPS Telemetry</span>
                {geoStatus === 'granted' && (
                  <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-espresso-600 leading-normal">
                Transmits real-time coordinates to Quick Response Team (QRT Alpha) during distress state.
              </p>
            </div>
          </div>

          {/* Feature 3: Privacy Assurance */}
          <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-[11px] text-emerald-900 flex items-center gap-2 font-medium">
            <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Zero-Knowledge Encryption • Statutory POSH & DPDP Act 2023 Compliant</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 space-y-2">
          <button
            onClick={handleGrantPermissions}
            className="w-full py-3.5 px-4 bg-espresso-900 hover:bg-terracotta-600 text-white font-bold text-xs rounded-2xl transition-all shadow-warm-md flex items-center justify-center gap-2 group"
          >
            <span>Enable Protection & Grant Permissions</span>
            <ArrowRight className="w-4 h-4 text-terracotta-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={handleSkip}
            className="w-full py-2.5 text-espresso-500 hover:text-espresso-800 text-[11px] font-bold transition-colors text-center block"
          >
            Skip for now (Manual On-Screen SOS Only)
          </button>
        </div>
      </div>
    </div>
  );
};

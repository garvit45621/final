import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Phone,
  CheckCircle2,
  AlertCircle,
  Send,
  X,
  Shield,
  Sparkles,
  MapPin,
  Radio,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { getSavedWhatsAppNumber, setSavedWhatsAppNumber, formatDisplayPhone, sendTestWhatsAppAlert } from '../../api/client';

interface WhatsAppContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (phone: string) => void;
}

export const WhatsAppContactModal: React.FC<WhatsAppContactModalProps> = ({ isOpen, onClose, onSaved }) => {
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('91');
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [testStatus, setTestStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const current = getSavedWhatsAppNumber();
      if (current.startsWith('91') && current.length >= 12) {
        setCountryCode('91');
        setPhoneNumber(current.slice(2));
      } else {
        setPhoneNumber(current.replace(/[^0-9]/g, ''));
      }
      setTestStatus(null);
      setSaveSuccess(false);
    }
  }, [isOpen]);

  const getFullCleanNumber = () => {
    const raw = `${countryCode}${phoneNumber}`.replace(/[^0-9]/g, '');
    return raw;
  };

  const cleanDigitsOnly = phoneNumber.replace(/[^0-9]/g, '');
  const isNumberComplete = cleanDigitsOnly.length >= 10;

  const handleSendTestAlert = async () => {
    const fullPhone = getFullCleanNumber();
    if (cleanDigitsOnly.length < 10) {
      setTestStatus({ success: false, message: 'Please enter a valid 10-digit WhatsApp mobile number.' });
      return;
    }

    setIsSendingTest(true);
    setTestStatus(null);

    try {
      const res = await sendTestWhatsAppAlert(fullPhone, 'Campus Resident');
      if (res.success) {
        setTestStatus({
          success: true,
          message: `Live verification alert successfully delivered to +${fullPhone}! Check your WhatsApp chat now.`,
        });
      } else {
        setTestStatus({
          success: false,
          message: `Delivery error: ${res.error || 'Check Green API instance connectivity'}`,
        });
      }
    } catch (err: any) {
      setTestStatus({
        success: false,
        message: err.message || 'Error communicating with WhatsApp gateway.',
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleSaveContact = () => {
    const fullPhone = getFullCleanNumber();
    if (cleanDigitsOnly.length < 10) {
      setTestStatus({ success: false, message: 'Please enter a valid 10-digit mobile number before saving.' });
      return;
    }

    const saved = setSavedWhatsAppNumber(fullPhone);
    setSaveSuccess(true);
    if (onSaved) onSaved(saved);
    setTimeout(() => {
      onClose();
    }, 1100);
  };

  const handleUseDemo = () => {
    setCountryCode('91');
    setPhoneNumber('8079041997');
    setTestStatus(null);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/75 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-sand-300 text-espresso-900 overflow-hidden space-y-6"
        >
          {/* Subtle Ambient Glowing Gradients at top */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-600/25">
                <MessageSquare className="w-6 h-6 fill-white/20" />
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full animate-ping" />
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider border border-emerald-200">
                    Green API Official Gateway
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Live
                  </span>
                </div>
                <h3 className="font-sans font-extrabold text-2xl text-espresso-900 tracking-tight mt-1">
                  Connect Emergency WhatsApp
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="p-2 rounded-xl text-espresso-400 hover:text-espresso-800 hover:bg-sand-100 transition-colors cursor-pointer"
              title="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Three Feature Highlights */}
          <div className="grid grid-cols-3 gap-2 py-1">
            <div className="p-2.5 rounded-2xl bg-sand-50 border border-sand-200 text-center space-y-1">
              <MapPin className="w-4 h-4 mx-auto text-emerald-600" />
              <div className="text-[11px] font-bold text-espresso-900">Live GPS Pin</div>
              <div className="text-[9px] text-espresso-500 leading-tight">Google Maps link</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-sand-50 border border-sand-200 text-center space-y-1">
              <Radio className="w-4 h-4 mx-auto text-crimson-600" />
              <div className="text-[11px] font-bold text-espresso-900">1-Touch SOS</div>
              <div className="text-[9px] text-espresso-500 leading-tight">Sub-second alert</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-sand-50 border border-sand-200 text-center space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-teal-600" />
              <div className="text-[11px] font-bold text-espresso-900">Voice Trigger</div>
              <div className="text-[9px] text-espresso-500 leading-tight">Hands-free "Help"</div>
            </div>
          </div>

          {/* Sleek Unified Phone Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-espresso-900 flex items-center gap-1.5">
                <span>Emergency WhatsApp Mobile Number</span>
              </label>
              <span className="text-[11px] text-espresso-500 font-mono">
                {cleanDigitsOnly.length}/10 digits
              </span>
            </div>

            <div className="relative flex items-center bg-sand-50/80 border-2 border-sand-300 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-2xl p-1.5 transition-all shadow-inner">
              {/* Country Code Pill */}
              <div className="flex items-center gap-1.5 bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-espresso-900 shrink-0 shadow-sm">
                <span className="text-base">🇮🇳</span>
                <span>+</span>
                <input
                  type="text"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-7 bg-transparent text-espresso-900 font-mono font-bold focus:outline-none"
                  maxLength={3}
                />
              </div>

              {/* Vertical divider */}
              <div className="h-6 w-px bg-sand-300 mx-2 shrink-0" />

              {/* Main Phone Input */}
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Enter 10-digit mobile number"
                className="w-full bg-transparent px-2 py-2 text-base font-mono font-bold text-espresso-900 placeholder:text-sand-400 focus:outline-none tracking-wider"
                maxLength={12}
                autoFocus
              />

              {/* Ready Indicator */}
              <div className="shrink-0 pr-2">
                {isNumberComplete ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-xl text-[10px] font-bold animate-in fade-in">
                    <Check className="w-3 h-3 text-emerald-700" /> Ready
                  </span>
                ) : (
                  <Phone className="w-4 h-4 text-sand-400" />
                )}
              </div>
            </div>

            {/* Quick Demo Fill & Format Display */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-2 pt-0.5">
              <span className="text-espresso-600">
                Formatted: <strong className="font-mono text-emerald-800 font-bold">{formatDisplayPhone(getFullCleanNumber())}</strong>
              </span>
              <button
                type="button"
                onClick={handleUseDemo}
                className="inline-flex items-center gap-1 text-terracotta-600 hover:text-terracotta-800 font-bold underline transition-colors cursor-pointer text-left"
              >
                <Sparkles className="w-3 h-3" /> Use Official Test Phone (+91 80790 41997)
              </button>
            </div>
          </div>

          {/* Toggle Live WhatsApp Message Preview */}
          <div className="border border-sand-200 rounded-2xl overflow-hidden bg-sand-50/50">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-espresso-700 hover:text-espresso-900 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>What message will be sent to WhatsApp?</span>
              </span>
              <span className="text-[11px] text-espresso-500 font-semibold underline">
                {showPreview ? 'Hide Preview' : 'Show Preview'}
              </span>
            </button>

            {showPreview && (
              <div className="p-3 bg-[#0B141A] text-sand-100 font-mono text-[11px] space-y-2 border-t border-sand-200">
                <div className="text-emerald-400 font-bold text-[10px] uppercase tracking-wider flex items-center justify-between">
                  <span>WhatsApp Message Template</span>
                  <span className="text-sand-400 font-normal">Delivered via Green API</span>
                </div>
                <div className="bg-[#1F2C34] p-3 rounded-xl border border-white/10 space-y-1.5 leading-relaxed text-sand-200 text-[10px]">
                  <p className="text-crimson-400 font-bold">🚨 SURAKSHA EMERGENCY SOS DISTRESS ALERT 🚨</p>
                  <p><strong>Student:</strong> Aanya Sharma (BMS-2026-8941)</p>
                  <p><strong>Distress Location:</strong> Campus Yelahanka Gate 2</p>
                  <p><strong>Help Dispatched:</strong> QRT Base #1 (ETA 90s)</p>
                  <p className="text-emerald-300"><strong>GPS Live Map:</strong> https://maps.google.com/?q=13.1332,77.5670</p>
                  <div className="text-right text-[9px] text-sand-400 pt-1">Just now • Delivered ✓✓</div>
                </div>
              </div>
            )}
          </div>

          {/* Live Delivery Status Notice */}
          {testStatus && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border ${
                testStatus.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-crimson-50 border-crimson-300 text-crimson-950'
              }`}
            >
              {testStatus.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-crimson-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 leading-snug">
                <strong>{testStatus.success ? 'Delivery Confirmed!' : 'Notice:'}</strong> {testStatus.message}
              </div>
            </motion.div>
          )}

          {saveSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3.5 bg-emerald-600 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
              <span>WhatsApp Connected! Live alerts will now broadcast automatically to +{getFullCleanNumber()}.</span>
            </motion.div>
          )}

          {/* High-Impact Action CTAs */}
          <div className="pt-1 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleSendTestAlert}
              disabled={isSendingTest}
              className="w-full sm:w-auto flex-1 px-4 py-3.5 rounded-2xl border-2 border-emerald-500/40 hover:border-emerald-500 bg-sand-50 hover:bg-emerald-50/70 text-emerald-950 font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-sm active:scale-[0.98]"
            >
              <Send className={`w-3.5 h-3.5 text-emerald-700 ${isSendingTest ? 'animate-spin' : ''}`} />
              <span>{isSendingTest ? 'Sending Test Alert...' : 'Send Live Test WhatsApp'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveContact}
              className="w-full sm:w-auto flex-1 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Connect WhatsApp</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

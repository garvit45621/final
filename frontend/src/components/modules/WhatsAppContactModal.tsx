import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Phone, CheckCircle2, AlertCircle, Send, X, Shield, Sparkles, ArrowRight } from 'lucide-react';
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

  const handleSendTestAlert = async () => {
    const fullPhone = getFullCleanNumber();
    if (phoneNumber.replace(/[^0-9]/g, '').length < 10) {
      setTestStatus({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    setIsSendingTest(true);
    setTestStatus(null);

    try {
      const res = await sendTestWhatsAppAlert(fullPhone, 'Campus Student');
      if (res.success) {
        setTestStatus({
          success: true,
          message: `Test alert successfully sent to +${fullPhone}! Check your WhatsApp chat now.`,
        });
      } else {
        setTestStatus({
          success: false,
          message: `Failed to deliver test message: ${res.error || 'Check Green API instance connectivity'}`,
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
    if (phoneNumber.replace(/[^0-9]/g, '').length < 10) {
      setTestStatus({ success: false, message: 'Please enter a valid 10-digit mobile number before saving.' });
      return;
    }

    const saved = setSavedWhatsAppNumber(fullPhone);
    setSaveSuccess(true);
    if (onSaved) onSaved(saved);
    setTimeout(() => {
      onClose();
    }, 900);
  };

  const handleUseDemo = () => {
    setCountryCode('91');
    setPhoneNumber('8079041997');
    setTestStatus(null);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg bg-white rounded-3xl p-6 md:p-8 shadow-warm-lg border border-sand-300 space-y-6 text-espresso-900 overflow-hidden"
        >
          {/* Top Background Gradient Accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-terracotta-500 to-crimson-500" />

          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-200 shadow-warm-sm">
                <MessageSquare className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                  Green API WhatsApp Gateway
                </span>
                <h3 className="font-serif font-bold text-xl text-espresso-900 mt-1">
                  Connect Emergency WhatsApp
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="p-2 rounded-xl text-espresso-400 hover:text-espresso-800 hover:bg-sand-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-espresso-600 leading-relaxed">
            Enter your mobile number once. Whenever you tap the <strong>Emergency SOS</strong> button or trigger <strong>Hands-Free Voice SOS ("Help")</strong>, Suraksha automatically broadcasts your real-time GPS coordinates, name, and responding QRT route to this WhatsApp chat.
          </p>

          {/* Phone Input Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-espresso-800 block">
              Recipient WhatsApp Mobile Number:
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-sand-100 border border-sand-300 rounded-2xl px-3 py-2.5 text-xs font-mono font-bold text-espresso-800 shrink-0">
                <span>+</span>
                <input
                  type="text"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-8 bg-transparent text-espresso-900 font-mono font-bold focus:outline-none ml-0.5"
                  maxLength={3}
                />
              </div>

              <div className="relative flex-1">
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="e.g. 98450 12345"
                  className="w-full bg-sand-50 border-2 border-sand-300 focus:border-emerald-500 rounded-2xl px-4 py-2.5 text-sm font-mono font-bold text-espresso-900 focus:outline-none transition-all tracking-wider"
                  maxLength={12}
                />
                <Phone className="absolute right-3.5 top-3 w-4 h-4 text-sand-400 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-espresso-500 pt-1">
              <span>Formatted: <strong className="text-emerald-700 font-mono">{formatDisplayPhone(getFullCleanNumber())}</strong></span>
              <button
                type="button"
                onClick={handleUseDemo}
                className="text-terracotta-600 hover:text-terracotta-800 font-semibold underline"
              >
                Use Official Test Phone (+91 80790 41997)
              </button>
            </div>
          </div>

          {/* Status Alert Banner */}
          {testStatus && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border ${
                testStatus.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-crimson-50 border-crimson-300 text-crimson-900'
              }`}
            >
              {testStatus.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-crimson-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 leading-snug">
                <strong>{testStatus.success ? 'Success!' : 'Verification Notice:'}</strong> {testStatus.message}
              </div>
            </div>
          )}

          {saveSuccess && (
            <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>WhatsApp Number Saved! Emergency SOS will automatically dispatch here.</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleSendTestAlert}
              disabled={isSendingTest}
              className="w-full sm:w-auto flex-1 px-4 py-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Send className={`w-3.5 h-3.5 ${isSendingTest ? 'animate-spin' : ''}`} />
              <span>{isSendingTest ? 'Sending Test WhatsApp...' : '⚡ Send Live Test Message'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveContact}
              className="w-full sm:w-auto flex-1 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-warm transition-all hover:scale-[1.02]"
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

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
  ShieldCheck,
  Check,
  User,
  Fingerprint,
  RefreshCw
} from 'lucide-react';
import {
  getSavedWhatsAppNumber,
  setSavedWhatsAppNumber,
  formatDisplayPhone,
  sendTestWhatsAppAlert,
  getSavedStudentProfile,
  setSavedStudentProfile,
  apiGetWhatsAppGatewayStatus,
  apiRequestWhatsAppPairingCode,
  apiLogoutWhatsAppGateway
} from '../../api/client';

interface WhatsAppContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (phone: string, studentName?: string, studentId?: string) => void;
  initialName?: string;
  initialId?: string;
}

export const WhatsAppContactModal: React.FC<WhatsAppContactModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  initialName,
  initialId,
}) => {
  const [studentName, setStudentName] = useState<string>('Aanya Sharma');
  const [studentId, setStudentId] = useState<string>('BMS-2026-8941');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('91');
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [testStatus, setTestStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [gatewayStatus, setGatewayStatus] = useState<any | null>(null);
  const [showSenderSetup, setShowSenderSetup] = useState<boolean>(false);
  const [senderPhone, setSenderPhone] = useState<string>('');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [isPairing, setIsPairing] = useState<boolean>(false);
  const [pairingError, setPairingError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const savedProfile = getSavedStudentProfile();
      setStudentName(initialName || savedProfile.name || 'Aanya Sharma');
      setStudentId(initialId || savedProfile.id || 'BMS-2026-8941');

      const current = getSavedWhatsAppNumber();
      if (current.startsWith('91') && current.length >= 12) {
        setCountryCode('91');
        setPhoneNumber(current.slice(2));
      } else {
        setPhoneNumber(current.replace(/[^0-9]/g, ''));
      }
      setTestStatus(null);
      setSaveSuccess(false);
      apiGetWhatsAppGatewayStatus().then((st) => {
        setGatewayStatus(st);
        if (st?.pairingCode) setPairingCode(st.pairingCode);
      });
    }
  }, [isOpen, initialName, initialId]);

  useEffect(() => {
    if (!isOpen || !pairingCode || gatewayStatus?.connected) return;
    const interval = setInterval(() => {
      apiGetWhatsAppGatewayStatus().then((st) => {
        setGatewayStatus(st);
        if (st?.connected) {
          setPairingCode(null);
        }
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [isOpen, pairingCode, gatewayStatus?.connected]);

  const handleRequestPairing = async () => {
    const digits = senderPhone.replace(/[^0-9]/g, '');
    if (digits.length < 10) {
      setPairingError('Enter your 10-digit sender WhatsApp number.');
      return;
    }
    setIsPairing(true);
    setPairingError(null);
    const res = await apiRequestWhatsAppPairingCode(digits);
    if (res?.success && res?.pairingCode) {
      setPairingCode(res.pairingCode);
    } else {
      setPairingError(res?.error || 'Could not generate pairing code.');
    }
    setIsPairing(false);
  };

  const getFullCleanNumber = () => {
    const raw = `${countryCode}${phoneNumber}`.replace(/[^0-9]/g, '');
    return raw;
  };

  const cleanDigitsOnly = phoneNumber.replace(/[^0-9]/g, '');
  const isNumberComplete = cleanDigitsOnly.length >= 10;

  const handleGenerateRandomId = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newId = `BMS-2026-${randomSuffix}`;
    setStudentId(newId);
  };

  const handleSendTestAlert = async () => {
    const fullPhone = getFullCleanNumber();
    if (cleanDigitsOnly.length < 10) {
      setTestStatus({ success: false, message: 'Please enter a valid 10-digit WhatsApp mobile number.' });
      return;
    }

    const trimmedName = studentName.trim() || 'Aanya Sharma';
    const trimmedId = studentId.trim() || 'BMS-2026-8941';

    setIsSendingTest(true);
    setTestStatus(null);

    try {
      const res = await sendTestWhatsAppAlert(fullPhone, trimmedName, trimmedId);
      if (res.success) {
        setTestStatus({
          success: true,
          message: `Live verification alert successfully delivered to +${fullPhone} for ${trimmedName} (${trimmedId})! Check your WhatsApp chat now.`,
        });
      } else {
        const errText = res.error || '';
        const isQuota =
          (res as any).isQuotaExceeded ||
          errText.includes('CORRESPONDENTS_QUOTE_EXCEEDED') ||
          errText.includes('Monthly quota has been exceeded') ||
          errText.includes('quota has been exceeded');

        if (isQuota) {
          setTestStatus({
            success: false,
            message:
              'Green API Developer Limit Notice: Monthly correspondent limit reached on this instance. Manage authorized chats or upgrade your plan at console.green-api.com.',
          });
        } else {
          setTestStatus({
            success: false,
            message: `Delivery error: ${errText || 'Check Green API instance connectivity'}`,
          });
        }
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

    const trimmedName = studentName.trim() || 'Aanya Sharma';
    const trimmedId = studentId.trim() || 'BMS-2026-8941';

    // Persist profile & WhatsApp emergency destination
    setSavedStudentProfile(trimmedName, trimmedId);
    const saved = setSavedWhatsAppNumber(fullPhone);

    setSaveSuccess(true);
    if (onSaved) onSaved(saved, trimmedName, trimmedId);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/75 backdrop-blur-xl overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-7 shadow-2xl border border-sand-300 text-espresso-900 space-y-5"
        >
          {/* Subtle Ambient Glowing Gradients at top */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-600/25">
                <MessageSquare className="w-5 h-5 fill-white/20" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full animate-ping" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider border border-emerald-200">
                    {gatewayStatus?.connected ? 'Unlimited Free Gateway' : 'Suraksha WhatsApp Gateway'}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {gatewayStatus?.connected ? 'Unlimited Active' : 'Live'}
                  </span>
                </div>
                <h3 className="font-sans font-extrabold text-xl sm:text-2xl text-espresso-900 tracking-tight mt-0.5">
                  Connect Emergency WhatsApp
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="p-1.5 rounded-xl text-espresso-400 hover:text-espresso-800 hover:bg-sand-100 transition-colors cursor-pointer"
              title="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Value Proposition Pills */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2 rounded-2xl bg-sand-50 border border-sand-200 text-center space-y-0.5">
              <MapPin className="w-3.5 h-3.5 mx-auto text-emerald-600" />
              <div className="text-[10px] font-bold text-espresso-900">Live GPS Pin</div>
              <div className="text-[9px] text-espresso-500 leading-tight">Google Maps link</div>
            </div>
            <div className="p-2 rounded-2xl bg-sand-50 border border-sand-200 text-center space-y-0.5">
              <Radio className="w-3.5 h-3.5 mx-auto text-crimson-600" />
              <div className="text-[10px] font-bold text-espresso-900">1-Touch SOS</div>
              <div className="text-[9px] text-espresso-500 leading-tight">Sub-second alert</div>
            </div>
            <div className="p-2 rounded-2xl bg-sand-50 border border-sand-200 text-center space-y-0.5">
              <ShieldCheck className="w-3.5 h-3.5 mx-auto text-teal-600" />
              <div className="text-[10px] font-bold text-espresso-900">Voice Trigger</div>
              <div className="text-[9px] text-espresso-500 leading-tight">Hands-free "Help"</div>
            </div>
          </div>

          {/* Student Identity Section (Name & Unique ID) */}
          <div className="space-y-3 p-3.5 rounded-2xl bg-sand-50/70 border border-sand-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-espresso-900 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                <span>Student Identity (Broadcast in Alerts)</span>
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-200">
                Recorded in Message
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Student Name Input */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-espresso-700 flex items-center gap-1">
                  <User className="w-3 h-3 text-espresso-500" />
                  <span>Student Full Name</span>
                </label>
                <div className="relative flex items-center bg-white border border-sand-300 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/10 rounded-xl px-2.5 py-1.5 shadow-sm transition-all">
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Aanya Sharma"
                    className="w-full bg-transparent text-xs font-bold text-espresso-900 placeholder:text-sand-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Unique Student ID Input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-espresso-700 flex items-center gap-1">
                    <Fingerprint className="w-3 h-3 text-espresso-500" />
                    <span>Unique Student ID</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateRandomId}
                    className="text-[10px] text-teal-700 hover:text-teal-900 font-bold flex items-center gap-0.5 cursor-pointer hover:underline"
                    title="Generate unique student ID"
                  >
                    <RefreshCw className="w-2.5 h-2.5" /> Auto-ID
                  </button>
                </div>
                <div className="relative flex items-center bg-white border border-sand-300 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/10 rounded-xl px-2.5 py-1.5 shadow-sm transition-all">
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. BMS-2026-8941"
                    className="w-full bg-transparent font-mono text-xs font-bold text-espresso-900 placeholder:text-sand-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Unified Phone Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-espresso-900 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Emergency WhatsApp Mobile Number</span>
              </label>
              <span className="text-[11px] text-espresso-500 font-mono">
                {cleanDigitsOnly.length}/10 digits
              </span>
            </div>

            <div className="relative flex items-center bg-sand-50/80 border-2 border-sand-300 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-2xl p-1.5 transition-all shadow-inner">
              {/* Country Code Pill */}
              <div className="flex items-center gap-1.5 bg-white border border-sand-300 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-espresso-900 shrink-0 shadow-sm">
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

            {/* Format Display */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-1 pt-0.5">
              <span className="text-espresso-600">
                Formatted: <strong className="font-mono text-emerald-800 font-bold">{phoneNumber ? formatDisplayPhone(getFullCleanNumber(), false) : 'Enter 10-digit WhatsApp number'}</strong>
              </span>
              <span className="text-[10px] text-espresso-500 font-medium">
                {gatewayStatus?.connected ? 'Unlimited Free Delivery Active' : 'Instant SOS WhatsApp Dispatch'}
              </span>
            </div>
          </div>

          {/* Toggle Live WhatsApp Message Preview with Dynamic Student Name & ID */}
          <div className="border border-sand-200 rounded-2xl overflow-hidden bg-sand-50/50">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-espresso-700 hover:text-espresso-900 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Live WhatsApp Message Template</span>
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold underline">
                {showPreview ? 'Hide Preview' : 'Show Live Preview'}
              </span>
            </button>

            {showPreview && (
              <div className="p-3 bg-[#0B141A] text-sand-100 font-mono text-[11px] space-y-2 border-t border-sand-200 animate-in fade-in">
                <div className="text-emerald-400 font-bold text-[10px] uppercase tracking-wider flex items-center justify-between">
                  <span>Suraksha Broadcast Preview</span>
                  <span className="text-sand-400 font-normal">Real-time variables</span>
                </div>
                <div className="bg-[#1F2C34] p-3 rounded-xl border border-white/10 space-y-1.5 leading-relaxed text-sand-200 text-[10px]">
                  <p className="text-crimson-400 font-bold">🚨 SURAKSHA EMERGENCY SOS DISTRESS ALERT 🚨</p>
                  <p>
                    <strong className="text-white">Student:</strong>{' '}
                    <span className="text-emerald-300 font-bold">{studentName.trim() || 'Aanya Sharma'}</span>{' '}
                    <span className="text-sand-300">({studentId.trim() || 'BMS-2026-8941'})</span>
                  </p>
                  <p>
                    <strong className="text-white">Emergency WhatsApp:</strong>{' '}
                    <span className="text-emerald-300 font-bold">+{phoneNumber ? getFullCleanNumber() : `${countryCode}XXXXXXXXXX`}</span>
                  </p>
                  <p><strong className="text-white">Distress Location:</strong> Campus Yelahanka Gate 2</p>
                  <p><strong className="text-white">Help Dispatched:</strong> QRT Base #1 (ETA 90s)</p>
                  <p className="text-teal-300"><strong className="text-white">GPS Live Map:</strong> https://maps.google.com/?q=13.1332,77.5670</p>
                  <div className="text-right text-[9px] text-sand-400 pt-1">Auto-dispatched via Suraksha Gateway • Delivered ✓✓</div>
                </div>
              </div>
            )}
          </div>

          {/* Unlimited Free Sender Pairing Setup (No QR • 8-Digit Phone Code) */}
          <div className="border border-emerald-200 rounded-2xl overflow-hidden bg-emerald-50/40">
            <button
              type="button"
              onClick={() => setShowSenderSetup((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-emerald-900 hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {gatewayStatus?.connected
                    ? `Unlimited Free Sender Linked (+${gatewayStatus.senderPhone})`
                    : 'Admin: Link Unlimited Free Sender (No QR • Phone Code)'}
                </span>
              </span>
              <span className="text-[11px] font-semibold underline text-emerald-700">
                {showSenderSetup ? 'Hide' : gatewayStatus?.connected ? 'Manage' : 'Pair Now'}
              </span>
            </button>

            {showSenderSetup && (
              <div className="p-3.5 border-t border-emerald-200 bg-white space-y-2.5 text-xs">
                {gatewayStatus?.connected ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-emerald-800 font-semibold">
                      Unlimited free WhatsApp sending active via <strong>+{gatewayStatus.senderPhone}</strong> (zero 3-number limit).
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiLogoutWhatsAppGateway();
                        setGatewayStatus({ connected: false, status: 'disconnected' });
                        setPairingCode(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-crimson-50 text-crimson-700 border border-crimson-200 font-bold text-[11px] hover:bg-crimson-100 cursor-pointer shrink-0"
                    >
                      Unlink
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-[11px] text-espresso-600 leading-snug">
                      Link one campus/admin WhatsApp phone once using an <strong>8-digit pairing code</strong> (no QR scan). Any student can then enter their phone number above with zero limits.
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="tel"
                        value={senderPhone}
                        onChange={(e) => setSenderPhone(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="Enter 10-digit admin sender number"
                        className="flex-1 px-3 py-2 rounded-xl border border-sand-300 bg-sand-50 font-mono text-xs font-bold text-espresso-900 focus:outline-none focus:border-emerald-500"
                        maxLength={12}
                      />
                      <button
                        type="button"
                        onClick={handleRequestPairing}
                        disabled={isPairing}
                        className="px-3.5 py-2 rounded-xl bg-espresso-900 hover:bg-espresso-800 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isPairing ? 'Generating...' : 'Get 8-Digit Code'}
                      </button>
                    </div>
                    {pairingError && (
                      <div className="text-[11px] text-crimson-700 font-semibold">{pairingError}</div>
                    )}
                    {pairingCode && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1.5 text-center">
                        <div className="text-[10px] font-bold uppercase text-emerald-800">
                          Enter this 8-Character Code on Your Phone
                        </div>
                        <div className="text-xl font-mono font-black tracking-widest text-emerald-950 select-all">
                          {pairingCode}
                        </div>
                        <div className="text-[10px] text-espresso-700">
                          WhatsApp → <strong>Linked Devices</strong> → <strong>Link a Device</strong> → <strong>Link with phone number instead</strong>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Live Delivery Status Notice */}
          {testStatus && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-2xl text-xs flex items-start gap-2.5 border ${testStatus.success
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
              className="p-3 bg-emerald-600 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
              <span>
                Saved! Student <strong>{studentName} ({studentId})</strong> connected to +{getFullCleanNumber()}.
              </span>
            </motion.div>
          )}

          {/* High-Impact Action CTAs */}
          <div className="pt-1 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={handleSendTestAlert}
              disabled={isSendingTest}
              className="w-full sm:w-auto flex-1 px-4 py-3 rounded-2xl border-2 border-emerald-500/40 hover:border-emerald-500 bg-sand-50 hover:bg-emerald-50/70 text-emerald-950 font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-sm active:scale-[0.98]"
            >
              <Send className={`w-3.5 h-3.5 text-emerald-700 ${isSendingTest ? 'animate-spin' : ''}`} />
              <span>{isSendingTest ? 'Sending Test Alert...' : 'Send Live Test WhatsApp'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveContact}
              className="w-full sm:w-auto flex-1 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Connect Profile</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};


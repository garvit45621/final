import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'hi' | 'kn' | 'gu' | 'ta' | 'mr' | 'bn';

export interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
  languages: typeof SUPPORTED_LANGUAGES;
}

export const SUPPORTED_LANGUAGES: { id: Language; label: string; native: string }[] = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
  { id: 'bn', label: 'Bengali', native: 'বাংলা' },
];

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Top Bar & App Header
    'app.title': 'Suraksha',
    'app.tagline': 'Campus Safety & Protection Ecosystem',
    'app.protected': 'Campus Protected',
    'app.telemetry': 'Central Bengaluru Campus Telemetry:',
    'app.active_qrt': 'Active QRT Units: 04',
    'app.posh_verified': 'POSH Compliance: 100% Verified',
    'app.sos_btn': 'Emergency SOS',
    'app.switch_portal': 'Switch Portal',
    'app.notifications': 'Notifications',
    'app.auth_label': 'Auth:',

    // Roles
    'role.student': 'Student & Public Safety Portal',
    'role.student_badge': 'Student / Public Access',
    'role.student_desc': '1-Touch SOS emergency distress, confidential POSH reporting, dark spot reporting, and my cases SLA status tracker.',
    'role.officer': 'Security Tactical Dispatch Portal',
    'role.dispatch': 'Security Tactical Dispatch Portal',
    'role.dispatch_badge': 'Quick Response Team (QRT)',
    'role.dispatch_desc': 'Live incident stream, QRT responder unit deployment, SLA countdown monitor, and patrol status heatmap tracking.',
    'role.posh': 'POSH & ICC Statutory Committee',
    'role.posh_badge': 'Statutory Legal Portal',
    'role.posh_desc': 'Confidential committee inquiry logs, statutory POSH Act 2013 compliance, encrypted discussion notes, and legal flags.',
    'role.admin': 'System Administration & Prevention Portal',
    'role.admin_badge': 'Campus Facilities & Infra',
    'role.admin_desc': 'Dark spot clearance maintenance tickets, high-lumen patrol scheduler, AI risk index heatmap, and infrastructure SLA tracking.',
    'role.superadmin': 'Super Admin Governance Portal',
    'role.superadmin_badge': 'Institutional Governance',
    'role.superadmin_desc': 'Full audit log trail, institution-wide policy configuration, multi-portal user delegation, and statutory compliance certification.',

    // Nav Tabs
    'nav.hub': 'Safety Hub',
    'nav.report': 'Report Incident',
    'nav.darkspot': 'Dark Spot',
    'nav.dispatch': 'Tactical Dispatch',
    'nav.posh': 'POSH Inquiry',
    'nav.admin': 'Prevention Engine',
    'nav.analytics': 'Analytics',
    'nav.privacy': 'Privacy',
    'nav.framer': 'Design Studio',

    // Gateway
    'gateway.auth_badge': 'Authentication & Role Gateway',
    'gateway.hero_title': 'Select Protected Role Portal',
    'gateway.hero_desc': 'Choose your authorized safety portal below. Each portal features isolated zero-knowledge encryption, custom telemetry views, and statutory POSH Act governance.',
    'gateway.quick_demo': 'Quick Demo Login',
    'gateway.enter_portal': 'Enter Portal',

    // Student Safety Hub
    'hub.hero_tag': '24/7 Campus Guardianship Active',
    'hub.hero_title': 'Your Safety. Immediate Reassurance.',
    'hub.hero_desc': 'Instant 1-touch SOS distress broadcasts, confidential POSH incident reporting, live safe-route heatmaps, and real-time SLA tracking.',
    'hub.trigger_sos': 'Trigger 1-Touch SOS',
    'hub.report_btn': 'Report Incident or Dark Spot',
    'hub.alerts_title': 'Active Campus Guardianship Bulletins',
    'hub.my_cases_title': 'My Filed Reports & Case SLA Tracker',
    'hub.safe_route_title': 'Live Safe Route Map & Density Telemetry',

    // SOS Emergency Takeover & Dispatch Telemetry
    'sos.title': 'EMERGENCY SOS DISTRESS TRIGGERED',
    'sos.subtitle': 'Broadcasting high-precision GPS telemetry & dispatching Quick Response Team (QRT)',
    'sos.eta': 'QRT Estimated Arrival: 90 Seconds',
    'sos.cancel_btn': 'Cancel False Alarm',
    'dispatch.help_origin': 'Help Origin Location (Dispatched From)',
    'dispatch.help_origin_sub': 'Exact QRT base station / patrol post from where help was dispatched',
    'dispatch.target_location': 'SOS Distress Target Location',
    'dispatch.transit_vector': 'Transit Route Vector & Distance',
    'dispatch.generate_report': 'Generate Help Origin Telemetry Report',
    'dispatch.report_title': 'Official SOS Dispatch & Help Origin Audit Report',
    'dispatch.unit_origin_post': 'Current Base Post (Help Origin):',

    // Common
    'common.status': 'Status:',
    'common.in_progress': 'In Progress',
    'common.resolved': 'Resolved',
    'common.pending': 'Pending',
    'common.anonymous': 'Anonymous Mode Active',
    'common.submit': 'Submit',
    'common.close': 'Close',
  },
  hi: {
    // Top Bar & App Header
    'app.title': 'सुरक्षा',
    'app.tagline': 'कैंपस सुरक्षा और संरक्षण पारिस्थितिकी तंत्र',
    'app.protected': 'कैंपस सुरक्षित',
    'app.telemetry': 'सेंट्रल बेंगलुरु कैंपस टेलीमेट्री:',
    'app.active_qrt': 'सक्रिय QRT इकाइयां: 04',
    'app.posh_verified': 'पॉश अनुपालन: 100% सत्यापित',
    'app.sos_btn': 'आपातकालीन एसओएस',
    'app.switch_portal': 'पोर्टल बदलें',
    'app.notifications': 'सूचनाएं',
    'app.auth_label': 'प्रमाणित:',

    // Roles
    'role.student': 'छात्र और सार्वजनिक सुरक्षा पोर्टल',
    'role.student_badge': 'छात्र / सार्वजनिक पहुंच',
    'role.student_desc': '1-टच एसओएस आपातकालीन संकट, गोपनीय पॉश रिपोर्टिंग, डार्क स्पॉट रिपोर्टिंग, और केस एसएलए स्थिति ट्रैकर।',
    'role.officer': 'सुरक्षा सामरिक प्रेषण पोर्टल',
    'role.dispatch': 'सुरक्षा सामरिक प्रेषण पोर्टल',
    'role.dispatch_badge': 'त्वरित प्रतिक्रिया टीम (QRT)',
    'role.dispatch_desc': 'लाइव घटना स्ट्रीम, क्यूआरटी त्वरित प्रतिक्रिया इकाई तैनाती, एसएलए उलटी गिनती मॉनिटर और गश्ती स्थिति मैप ट्रैकिंग।',
    'role.posh': 'पॉश और आईसीसी अनुपालन पोर्टल',
    'role.posh_badge': 'वैधानिक कानूनी पोर्टल',
    'role.posh_desc': 'गोपनीय समिति पूछताछ लॉग, वैधानिक पॉश अधिनियम 2013 अनुपालन, एन्क्रिप्टेड चर्चा नोट और कानूनी झंडे।',
    'role.admin': 'सिस्टम प्रशासन और रोकथाम इंजन',
    'role.admin_badge': 'कैंपस सुविधाएं और इंफ्रा',
    'role.admin_desc': 'डार्क स्पॉट क्लीयरेंस रखरखाव टिकट, उच्च-लुमेन गश्ती शेड्यूलर, एआई जोखिम सूचकांक हीटमैप, और बुनियादी ढांचा एसएलए ट्रैकिंग।',
    'role.superadmin': 'सुपर एडमिन गवर्नेंस पोर्टल',
    'role.superadmin_badge': 'संस्थागत शासन',
    'role.superadmin_desc': 'पूर्ण ऑडिट लॉग ट्रेल, संस्था-व्यापी नीति विन्यास, बहु-पोर्टल उपयोगकर्ता प्रतिनिधिमंडल और वैधानिक अनुपालन प्रमाणन।',

    // Nav Tabs
    'nav.hub': 'सुरक्षा हब',
    'nav.report': 'घटना की रिपोर्ट करें',
    'nav.darkspot': 'डार्क स्पॉट',
    'nav.dispatch': 'रणनीतिक प्रेषण',
    'nav.posh': 'पॉश जांच',
    'nav.admin': 'रोकथाम इंजन',
    'nav.analytics': 'विश्लेषण',
    'nav.privacy': 'गोपनीयता',
    'nav.framer': 'डिजाइन स्टूडियो',

    // Gateway
    'gateway.auth_badge': 'प्रमाणीकरण और भूमिका प्रवेश',
    'gateway.hero_title': 'सुरक्षित भूमिका पोर्टल चुनें',
    'gateway.hero_desc': 'नीचे अपना अधिकृत सुरक्षा पोर्टल चुनें। प्रत्येक पोर्टल में जीरो-नॉलेज एन्क्रिप्शन, कस्टम टेलीमेट्री व्यू और पॉश अधिनियम शासन की सुविधा है।',
    'gateway.quick_demo': 'त्वरित डेमो लॉगिन',
    'gateway.enter_portal': 'पोर्टल में प्रवेश करें',

    // Student Safety Hub
    'hub.hero_tag': '24/7 कैंपस अभिभावकता सक्रिय',
    'hub.hero_title': 'आपकी सुरक्षा। तत्काल आश्वासन।',
    'hub.hero_desc': 'तत्काल 1-टच एसओएस आपातकालीन प्रसारण, गोपनीय पॉश रिपोर्टिंग, लाइव सुरक्षित-मार्ग मैप्स और रीयल-टाइम एसएलए ट्रैकिंग।',
    'hub.trigger_sos': '1-टच एसओएस चालू करें',
    'hub.report_btn': 'घटना या डार्क स्पॉट रिपोर्ट करें',
    'hub.alerts_title': 'सक्रिय कैंपस सुरक्षा बुलेटिन',
    'hub.my_cases_title': 'मेरी रिपोर्ट और केस एसएलए ट्रैकर',
    'hub.safe_route_title': 'लाइव सुरक्षित मार्ग मानचित्र',

    // SOS Emergency Takeover
    'sos.title': 'आपातकालीन एसओएस संकट सक्रिय',
    'sos.subtitle': 'उच्च-सटीक जीपीएस टेलीमेट्री प्रसारित की जा रही है और क्यूआरटी टीम भेजी जा रही है',
    'sos.eta': 'क्यूआरटी आगमन का अनुमानित समय: 90 सेकंड',
    'sos.cancel_btn': 'झूठी चेतावनी रद्द करें',

    // Common
    'common.status': 'स्थिति:',
    'common.in_progress': 'प्रगति पर है',
    'common.resolved': 'हल किया गया',
    'common.pending': 'लंबित',
    'common.anonymous': 'अनाम मोड सक्रिय',
    'common.submit': 'सबमिट करें',
    'common.close': 'बंद करें',
  },
  kn: {
    // Top Bar & App Header
    'app.title': 'ಸುರಕ್ಷಾ',
    'app.tagline': 'ಕ್ಯಾಂಪಸ್ ಸುರಕ್ಷತೆ ಮತ್ತು ರಕ್ಷಣೆ ಪರಿಸರ ವ್ಯವಸ್ಥೆ',
    'app.protected': 'ಕ್ಯಾಂಪಸ್ ರಕ್ಷಿಸಲಾಗಿದೆ',
    'app.telemetry': 'ಸೆಂಟ್ರಲ್ ಬೆಂಗಳೂರು ಕ್ಯಾಂಪಸ್ ಟೆಲಿಮೆಟ್ರಿ:',
    'app.active_qrt': 'ಸಕ್ರಿಯ QRT ಘಟಕಗಳು: 04',
    'app.posh_verified': 'POSH ಅನುಸರಣೆ: 100% ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    'app.sos_btn': 'ತುರ್ತು SOS',
    'app.switch_portal': 'ಪೋರ್ಟಲ್ ಬದಲಾಯಿಸಿ',
    'app.notifications': 'ಅಧಿಸೂಚನೆಗಳು',
    'app.auth_label': 'ಪ್ರಮಾಣೀಕರಿಸಲಾಗಿದೆ:',

    // Roles
    'role.student': 'ವಿದ್ಯಾರ್ಥಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತಾ ಪೋರ್ಟಲ್',
    'role.student_badge': 'ವಿದ್ಯಾರ್ಥಿ / ಸಾರ್ವಜನಿಕ ಪ್ರವೇಶ',
    'role.student_desc': '1-ಟಚ್ SOS ತುರ್ತು ಪರಿಸ್ಥಿತಿ, ರಹಸ್ಯ POSH ವರದಿ ಮಾಡುವಿಕೆ, ಡಾರ್ಕ್ ಸ್ಪಾಟ್ ವರದಿ ಮಾಡುವಿಕೆ ಮತ್ತು SLA ಟ್ರ್ಯಾಕರ್.',
    'role.officer': 'ಭದ್ರತಾ ತಾಂತ್ರಿಕ ರವಾನೆ ಪೋರ್ಟಲ್',
    'role.dispatch': 'ಭದ್ರತಾ ತಾಂತ್ರಿಕ ರವಾನೆ ಪೋರ್ಟಲ್',
    'role.dispatch_badge': 'ತ್ವರಿತ ಪ್ರತಿಕ್ರಿಯೆ ತಂಡ (QRT)',
    'role.dispatch_desc': 'ಲೈವ್ ಘಟನೆ ಸ್ಟ್ರೀಮ್, QRT ಪ್ರತಿಕ್ರಿಯಾ ಘಟಕ ನಿಯೋಜನೆ, SLA ಮಾನಿಟರ್ ಮತ್ತು ಗಸ್ತು ಸ್ಥಿತಿ ಹೀಟ್‌ಮ್ಯಾಪ್.',
    'role.posh': 'POSH ಮತ್ತು ICC ಅನುಸರಣೆ ಪೋರ್ಟಲ್',
    'role.posh_badge': 'ಶಾಸನಬದ್ಧ ಕಾನೂನು ಪೋರ್ಟಲ್',
    'role.posh_desc': 'ರಹಸ್ಯ ಸಮಿತಿ ವಿಚಾರಣೆ ಲಾಗ್‌ಗಳು, ಶಾಸನಬದ್ಧ POSH ಕಾಯಿದೆ 2013 ಅನುಸರಣೆ, ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಟಿಪ್ಪಣಿಗಳು.',
    'role.admin': 'ವ್ಯವಸ್ಥಾಪನಾ ಆಡಳಿತ ಮತ್ತು ತಡೆಗಟ್ಟುವಿಕೆ ಎಂಜಿನ್',
    'role.admin_badge': 'ಕ್ಯಾಂಪಸ್ ಸೌಲಭ್ಯಗಳು & ಮೂಲಸೌಕರ್ಯ',
    'role.admin_desc': 'ಡಾರ್ಕ್ ಸ್ಪಾಟ್ ತೆರವು ನಿರ್ವಹಣೆ ಟಿಕೆಟ್‌ಗಳು, ಅಧಿಕ-ಲುಮೆನ್ ಗಸ್ತು ಶೆಡ್ಯೂಲರ್, AI ಅಪಾಯ ಸೂಚ್ಯಂಕ.',
    'role.superadmin': 'ಸೂಪರ್ ಅಡ್ಮಿನ್ ಆಡಳಿತ ಪೋರ್ಟಲ್',
    'role.superadmin_badge': 'ಸಂಸ್ಥೆಯ ಆಡಳಿತ',
    'role.superadmin_desc': 'ಸಂಪೂರ್ಣ ಆಡಿಟ್ ಲಾಗ್ ಟ್ರೇಲ್, ಸಂಸ್ಥೆಯಾದ್ಯಂತ ನೀತಿ ಕಾನ್ಫಿಗರೇಶನ್, ಬಹು-ಪೋರ್ಟಲ್ ನಿಯೋಜನೆ.',

    // Nav Tabs
    'nav.hub': 'ಸುರಕ್ಷತಾ ಹಬ್',
    'nav.report': 'ಘಟನೆ ವರದಿ ಮಾಡಿ',
    'nav.darkspot': 'ಡಾರ್ಕ್ ಸ್ಪಾಟ್',
    'nav.dispatch': 'ಕಾರ್ಯತಂತ್ರದ ರವಾನೆ',
    'nav.posh': 'POSH ವಿಚಾರಣೆ',
    'nav.admin': 'ತಡೆಗಟ್ಟುವಿಕೆ ಎಂಜಿನ್',
    'nav.analytics': 'ವಿಶ್ಲೇಷಣೆ',
    'nav.privacy': 'ಗೌಪ್ಯತೆ',
    'nav.framer': 'ವಿನ್ಯಾಸ ಸ್ಟುಡಿಯೋ',

    // Gateway
    'gateway.auth_badge': 'ಪ್ರಮಾಣೀಕರಣ ಮತ್ತು ಪಾತ್ರ ಪೋರ್ಟಲ್',
    'gateway.hero_title': 'ರಕ್ಷಿತ ಪಾತ್ರ ಪೋರ್ಟಲ್ ಆಯ್ಕೆಮಾಡಿ',
    'gateway.hero_desc': 'ಕೆಳಗೆ ನಿಮ್ಮ ಅಧಿಕೃತ ಸುರಕ್ಷತಾ ಪೋರ್ಟಲ್ ಆಯ್ಕೆಮಾಡಿ. ಪ್ರತಿಯೊಂದು ಪೋರ್ಟಲ್ ಸುರಕ್ಷಿತ ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಮತ್ತು POSH ಕಾಯಿದೆ ಆಡಳಿತವನ್ನು ಹೊಂದಿದೆ.',
    'gateway.quick_demo': 'ತ್ವರಿತ ಡೆಮೊ ಲಾಗಿನ್',
    'gateway.enter_portal': 'ಪೋರ್ಟಲ್‌ಗೆ ನಮೂದಿಸಿ',

    // Student Safety Hub
    'hub.hero_tag': '24/7 ಕ್ಯಾಂಪಸ್ ರಕ್ಷಣೆ ಸಕ್ರಿಯವಾಗಿದೆ',
    'hub.hero_title': 'ನಿಮ್ಮ ಸುರಕ್ಷತೆ. ತಕ್ಷಣದ ಭರವಸೆ.',
    'hub.hero_desc': 'ತಕ್ಷಣದ 1-ಟಚ್ SOS ಆಪತ್ಕಾಲೀನ ಪ್ರಸಾರಗಳು, ರಹಸ್ಯ POSH ವರದಿ ಮಾಡುವಿಕೆ ಮತ್ತು ರಿಯಲ್-ಟೈಮ್ SLA ಟ್ರ್ಯಾಕಿಂಗ್.',
    'hub.trigger_sos': '1-ಟಚ್ SOS ಸಕ್ರಿಯಗೊಳಿಸಿ',
    'hub.report_btn': 'ಘಟನೆ ಅಥವಾ ಡಾರ್ಕ್ ಸ್ಪಾಟ್ ವರದಿ ಮಾಡಿ',
    'hub.alerts_title': 'ಸಕ್ರಿಯ ಕ್ಯಾಂಪಸ್ ಸುರಕ್ಷತಾ ಬುಲೆಟಿನ್‌ಗಳು',
    'hub.my_cases_title': 'ನನ್ನ ವರದಿಗಳು ಮತ್ತು SLA ಟ್ರ್ಯಾಕರ್',
    'hub.safe_route_title': 'ಲೈವ್ ಸುರಕ್ಷಿತ ಮಾರ್ಗ ನಕ್ಷೆ',

    // SOS Emergency Takeover
    'sos.title': 'ತುರ್ತು SOS ಆಪತ್ತು ಸಕ್ರಿಯಗೊಂಡಿದೆ',
    'sos.subtitle': 'ನಿಖರವಾದ GPS ಟೆಲಿಮೆಟ್ರಿ ಪ್ರಸಾರವಾಗುತ್ತಿದೆ ಮತ್ತು QRT ತಂಡವನ್ನು ಕಳುಹಿಸಲಾಗಿದೆ',
    'sos.eta': 'QRT ಆಗಮನದ ನಿರೀಕ್ಷಿತ ಸಮಯ: 90 ಸೆಕೆಂಡುಗಳು',
    'sos.cancel_btn': 'ಸುಳ್ಳು ಎಚ್ಚರಿಕೆಯನ್ನು ರದ್ದುಗೊಳಿಸಿ',

    // Common
    'common.status': 'ಸ್ಥಿತಿ:',
    'common.in_progress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    'common.resolved': 'ಪರಿಹರಿಸಲಾಗಿದೆ',
    'common.pending': 'ಬಾಕಿ ಇದೆ',
    'common.anonymous': 'ಅನಾಮಧೇಯ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ',
    'common.submit': 'ಸಲ್ಲಿಸಿ',
    'common.close': 'ಮುಚ್ಚಿ',
  },
  gu: {
    // Top Bar & App Header
    'app.title': 'સુરક્ષા',
    'app.tagline': 'કેમ્પસ સુરક્ષા અને સંરક્ષણ ઇકોસિસ્ટમ',
    'app.protected': 'કેમ્પસ સુરક્ષિત',
    'app.telemetry': 'સેન્ટ્રલ બેંગલુરુ કેમ્પસ ટેલિમેટ્રી:',
    'app.active_qrt': 'સક્રિય QRT એકમો: 04',
    'app.posh_verified': 'POSH અનુપાલન: 100% ચકાસાયેલ',
    'app.sos_btn': 'ઇમરજન્સી SOS',
    'app.switch_portal': 'પોર્ટલ બદલો',
    'app.notifications': 'સૂચનાઓ',
    'app.auth_label': 'પ્રમાણિત:',

    // Roles
    'role.student': 'વિદ્યાર્થી અને જાહેર સુરક્ષા પોર્ટલ',
    'role.student_badge': 'વિદ્યાર્થી / જાહેર ઍક્સેસ',
    'role.student_desc': '1-ટચ SOS ઇમરજન્સી ડિસ્ટ્રેસ, ગુપ્ત POSH રિપોર્ટિંગ, ડાર્ક સ્પોટ રિપોર્ટિંગ અને કેસ SLA ટ્રેકર.',
    'role.officer': 'સુરક્ષા વ્યૂહાત્મક ડિસ્પેચ પોર્ટલ',
    'role.dispatch': 'સુરક્ષા વ્યૂહાત્મક ડિસ્પેચ પોર્ટલ',
    'role.dispatch_badge': 'ક્વિક રિસ્પોન્સ ટીમ (QRT)',
    'role.dispatch_desc': 'લાઇવ ઘટના સ્ટ્રીમ, QRT પ્રતિસાદ આપનાર એકમ તૈનાતી, SLA મોનિટર અને પેટ્રોલ સ્ટેટસ હીટમેપ.',
    'role.posh': 'POSH અને ICC અનુપાલન પોર્ટલ',
    'role.posh_badge': 'વૈધાનિક કાનૂની પોર્ટલ',
    'role.posh_desc': 'ગુપ્ત સમિતિ તપાસ લોગ, વૈધાનિક POSH એક્ટ 2013 અનુપાલન, એન્ક્રિપ્ટેડ નોંધો.',
    'role.admin': 'સિસ્ટમ એડમિનિસ્ટ્રેશન એન્જિન',
    'role.admin_badge': 'કેમ્પસ સુવિધાઓ અને ઇન્ફ્રા',
    'role.admin_desc': 'ડાર્ક સ્પોટ ક્લિયરન્સ મેન્ટેનન્સ ટિકિટ, હાઇ-લ્યુમેન પેટ્રોલ શેડ્યુલર, AI જોખમ ઇન્ડેક્સ.',
    'role.superadmin': 'સુપર એડમિન ગવર્નન્સ પોર્ટલ',
    'role.superadmin_badge': 'સંસ્થાકીય શાસન',
    'role.superadmin_desc': 'પૂર્ણ ઓડિટ લોગ ટ્રેઇલ, સંસ્થા-વ્યાપી નીતિ રૂપરેખાંકન, મલ્ટિ-પોર્ટલ પ્રતિનિધિ મંડળ.',

    // Nav Tabs
    'nav.hub': 'સુરક્ષા હબ',
    'nav.report': 'ઘટનાની જાણ કરો',
    'nav.darkspot': 'ડાર્ક સ્પોટ',
    'nav.dispatch': 'ડિસ્પેચ ઓપ્સ',
    'nav.posh': 'POSH તપાસ',
    'nav.admin': 'નિવારણ એન્જિન',
    'nav.analytics': 'વિશ્લેષણ',
    'nav.privacy': 'ગોપનીયતા',
    'nav.framer': 'ડિઝાઇન સ્ટુડિયો',

    // Gateway
    'gateway.auth_badge': 'પ્રમાણીકરણ અને ભૂમિકા પોર્ટલ',
    'gateway.hero_title': 'સુરક્ષિત ભૂમિકા પોર્ટલ પસંદ કરો',
    'gateway.hero_desc': 'નીચે તમારું અધિકૃત સુરક્ષા પોર્ટલ પસંદ કરો. દરેક પોર્ટલમાં ઝીરો-નોલેજ એન્ક્રિપ્શન અને POSH એક્ટ ગવર્નન્સ સામેલ છે.',
    'gateway.quick_demo': 'ઝડપી ડેમો લોગિન',
    'gateway.enter_portal': 'પોર્ટલમાં પ્રવેશ કરો',

    // Student Safety Hub
    'hub.hero_tag': '24/7 કેમ્પસ સંરક્ષણ સક્રિય',
    'hub.hero_title': 'તમારી સુરક્ષા. ત્વરિત ખાતરી.',
    'hub.hero_desc': 'ત્વરિત 1-ટચ SOS ઇમરજન્સી બ્રોડકાસ્ટ, ગુપ્ત POSH રિપોર્ટિંગ અને રીઅલ-ટાઇમ SLA ટ્રેકિંગ.',
    'hub.trigger_sos': '1-ટચ SOS સક્રિય કરો',
    'hub.report_btn': 'ઘટના અથવા ડાર્ક સ્પોટ રિપોર્ટ કરો',
    'hub.alerts_title': 'સક્રિય કેમ્પસ સુરક્ષા બુલેટિન',
    'hub.my_cases_title': 'મારા રિપોર્ટ્સ અને SLA ટ્રેકર',
    'hub.safe_route_title': 'લાઇવ સલામત માર્ગ નકશો',

    // SOS Emergency Takeover
    'sos.title': 'ઇમરજન્સી SOS સક્રિય થયું',
    'sos.subtitle': 'ઉચ્ચ-ચોકસાઇવાળા GPS ટેલિમેટ્રીનું પ્રસારણ અને QRT ટીમ રવાના',
    'sos.eta': 'QRT આગમનનો અંદાજિત સમય: 90 સેકન્ડ',
    'sos.cancel_btn': 'ખોટી ચેતવણી રદ કરો',

    // Common
    'common.status': 'સ્થિતિ:',
    'common.in_progress': 'પ્રગતિમાં છે',
    'common.resolved': 'ઉકેલાયેલ',
    'common.pending': 'બાકી છે',
    'common.anonymous': 'અનામી મોડ સક્રિય',
    'common.submit': 'સબમિટ કરો',
    'common.close': 'બંધ કરો',
  },
  ta: {
    // Top Bar & App Header
    'app.title': 'சுரக்ஷா',
    'app.tagline': 'வளாக பாதுகாப்பு மற்றும் பாதுகாப்பு சுற்றுச்சூழல்',
    'app.protected': 'வளாகம் பாதுகாக்கப்பட்டது',
    'app.telemetry': 'சென்ட்ரல் பெங்களூரு வளாக டெலிமெட்ரி:',
    'app.active_qrt': 'செயலில் உள்ள QRT அலகுகள்: 04',
    'app.posh_verified': 'POSH இணக்கம்: 100% சரிபார்க்கப்பட்டது',
    'app.sos_btn': 'அவசர SOS',
    'app.switch_portal': 'போர்ட்டலை மாற்று',
    'app.notifications': 'அறிவிப்புகள்',
    'app.auth_label': 'உறுதி செய்யப்பட்டது:',

    // Roles
    'role.student': 'மாணவர் மற்றும் பொது பாதுகாப்பு போர்டல்',
    'role.student_badge': 'மாணவர் / பொது அணுகல்',
    'role.student_desc': '1-டச் SOS அவசர உதவி, இரகசிய POSH புகாரளித்தல், டார்க் ஸ்பாட் புகாரளித்தல் மற்றும் SLA டிராக்கர்.',
    'role.officer': 'பாதுகாப்பு உத்தி அனுப்புதல் போர்டல்',
    'role.dispatch': 'பாதுகாப்பு உத்தி அனுப்புதல் போர்டல்',
    'role.dispatch_badge': 'விரைவு மறுமொழி குழு (QRT)',
    'role.dispatch_desc': 'நேரலை சம்பவ ஸ்ட்ரீம், QRT மறுமொழி அலகு வரிசைப்படுத்தல், SLA எண்ணிப் பார்க்கும் மானிட்டர் மற்றும் ரோந்து வெப்ப வரைபடம்.',
    'role.posh': 'POSH மற்றும் ICC இணக்க போர்டல்',
    'role.posh_badge': 'சட்டப்பூர்வ சட்ட போர்டல்',
    'role.posh_desc': 'இரகசியக் குழு விசாரணைப் பதிவுகள், சட்டப்பூர்வ POSH சட்டம் 2013 இணக்கம், குறியாக்கப்பட்ட குறிப்புகள்.',
    'role.admin': 'அமைப்பு நிர்வாகம் மற்றும் தடுப்பு இயந்திரம்',
    'role.admin_badge': 'வளாக வசதிகள் & உள்கட்டமைப்பு',
    'role.admin_desc': 'டார்க் ஸ்பாட் பராமரிப்பு டிக்கெட்டுகள், உயர்-லுமென் ரோந்து திட்டமிடுபவர், AI அபாயக் குறியீட்டு வரைபடம்.',
    'role.superadmin': 'சூப்பர் அட்மின் ஆளுகை போர்டல்',
    'role.superadmin_badge': 'நிறுவன ஆளுகை',
    'role.superadmin_desc': 'முழு தணிக்கை பதிவுப் பாதை, நிறுவனம் முழுவதுமான கொள்கை உள்ளமைவு, பல போர்டல் பயனர் பிரதிநிதித்துவம்.',

    // Nav Tabs
    'nav.hub': 'பாதுகாப்பு மையம்',
    'nav.report': 'சம்பவத்தைப் புகாரளிக்கவும்',
    'nav.darkspot': 'டார்க் ஸ்பாட்',
    'nav.dispatch': 'உத்தி அனுப்புதல்',
    'nav.posh': 'POSH விசாரணை',
    'nav.admin': 'தடுப்பு இயந்திரம்',
    'nav.analytics': 'பகுப்பாய்வு',
    'nav.privacy': 'தனியுரிமை',
    'nav.framer': 'வடிவமைப்பு ஸ்டுடியோ',

    // Gateway
    'gateway.auth_badge': 'உறுதிப்படுத்தல் மற்றும் பங்கு போர்டல்',
    'gateway.hero_title': 'பாதுகாக்கப்பட்ட பங்கு போர்ட்டலைத் தேர்ந்தெடுக்கவும்',
    'gateway.hero_desc': 'கீழே உங்களின் அங்கீகரிக்கப்பட்ட பாதுகாப்பு போர்ட்டலைத் தேர்ந்தெடுக்கவும்.',
    'gateway.quick_demo': 'விரைவு டெமோ உள்நுழைவு',
    'gateway.enter_portal': 'போர்ட்டலுக்குள் நுழையவும்',

    // Student Safety Hub
    'hub.hero_tag': '24/7 வளாக பாதுகாப்பு செயலில் உள்ளது',
    'hub.hero_title': 'உங்கள் பாதுகாப்பு. உடனடி உத்தரவாதம்.',
    'hub.hero_desc': 'உடனடி 1-டச் SOS அவசர ஒளிபரப்புகள், இரகசிய POSH புகாரளித்தல் மற்றும் நேரலை SLA கண்காணிப்பு.',
    'hub.trigger_sos': '1-டச் SOS ஐ இயக்கவும்',
    'hub.report_btn': 'சம்பவம் அல்லது டார்க் ஸ்பாட்டை புகாரளிக்கவும்',
    'hub.alerts_title': 'செயலில் உள்ள வளாக பாதுகாப்பு செய்திகள்',
    'hub.my_cases_title': 'எனது புகார்கள் மற்றும் SLA டிராக்கர்',
    'hub.safe_route_title': 'நேரலை பாதுகாப்பான பாதை வரைபடம்',

    // SOS Emergency Takeover
    'sos.title': 'அவசர SOS தூண்டப்பட்டது',
    'sos.subtitle': 'துல்லியமான GPS தரவு அனுப்பப்படுகிறது & QRT குழு அனுப்பப்படுகிறது',
    'sos.eta': 'QRT வருகை மதிப்பிடப்பட்ட நேரம்: 90 வினாடிகள்',
    'sos.cancel_btn': 'போலி எச்சரிக்கையை ரத்து செய்',

    // Common
    'common.status': 'நிலை:',
    'common.in_progress': 'செயல்பாட்டில் உள்ளது',
    'common.resolved': 'தீர்வு காணப்பட்டது',
    'common.pending': 'நிலுவையில் உள்ளது',
    'common.anonymous': 'பெயரற்ற முறை செயலில் உள்ளது',
    'common.submit': 'சமர்ப்பிக்கவும்',
    'common.close': 'மூடு',
  },
  mr: {
    // Top Bar & App Header
    'app.title': 'सुरक्षा',
    'app.tagline': 'कॅम्पस सुरक्षा आणि संरक्षण इकोसिस्टम',
    'app.protected': 'कॅम्पस सुरक्षित',
    'app.telemetry': 'सेंट्रल बेंगळुरू कॅम्पस टेलिमेट्री:',
    'app.active_qrt': 'सक्रिय QRT युनिट्स: 04',
    'app.posh_verified': 'POSH अनुपालन: 100% सत्यापित',
    'app.sos_btn': 'आणीबाणी SOS',
    'app.switch_portal': 'पोर्टल बदला',
    'app.notifications': 'सूचना',
    'app.auth_label': 'प्रमाणित:',

    // Roles
    'role.student': 'विद्यार्थी आणि सार्वजनिक सुरक्षा पोर्टल',
    'role.student_badge': 'विद्यार्थी / सार्वजनिक प्रवेश',
    'role.student_desc': '1-टच SOS आणीबाणी मदत, गुप्त POSH अहवाल, डार्क स्पॉट रिपोर्टिंग आणि केस SLA ट्रॅकर.',
    'role.officer': 'सुरक्षा धोरणात्मक डिस्पॅच पोर्टल',
    'role.dispatch': 'सुरक्षा धोरणात्मक डिस्पॅच पोर्टल',
    'role.dispatch_badge': 'जलद प्रतिसाद टीम (QRT)',
    'role.dispatch_desc': 'थेट घटना प्रवाह, QRT प्रतिसादकर्ता युनिट तैनात, SLA काउंटडाउन मॉनिटर आणि गस्त स्थिती हिटमॅप.',
    'role.posh': 'POSH आणि ICC अनुपालन पोर्टल',
    'role.posh_badge': 'वैधानिक कायदेशीर पोर्टल',
    'role.posh_desc': 'गुप्त समिती चौकशी नोंदी, वैधानिक POSH कायदा 2013 अनुपालन, एनक्रिप्टेड चर्चा नोट्स.',
    'role.admin': 'सिस्टम प्रशासन आणि प्रतिबंध इंजिन',
    'role.admin_badge': 'कॅम्पस सुविधा आणि पायाभूत सुविधा',
    'role.admin_desc': 'डार्क स्पॉट क्लिअरन्स मेंटेनन्स तिकिटे, उच्च-ल्युमेन गस्त शेड्यूलर, AI जोखीम निर्देशांक हिटमॅप.',
    'role.superadmin': 'सुपर ॲडमिन गव्हर्नन्स पोर्टल',
    'role.superadmin_badge': 'संस्थात्मक शासन',
    'role.superadmin_desc': 'पूर्ण ऑडिट लॉग ट्रेल, संस्था-व्यापी धोरण कॉन्फिगरेशन, मल्टी-पोर्टल वापरकर्ता डेलिगेशन.',

    // Nav Tabs
    'nav.hub': 'सुरक्षा हब',
    'nav.report': 'घटनेची नोंद करा',
    'nav.darkspot': 'डार्क स्पॉट',
    'nav.dispatch': 'रणनीतिक डिस्पॅच',
    'nav.posh': 'POSH चौकशी',
    'nav.admin': 'प्रतिबंध इंजिन',
    'nav.analytics': 'विश्लेषण',
    'nav.privacy': 'गोपनीयता',
    'nav.framer': 'डिझाइन स्टुडिओ',

    // Gateway
    'gateway.auth_badge': 'प्रमाणीकरण आणि भूमिका प्रवेश',
    'gateway.hero_title': 'सुरक्षित भूमिका पोर्टल निवडा',
    'gateway.hero_desc': 'खालील तुमचे अधिकृत सुरक्षा पोर्टल निवडा. प्रत्येक पोर्टलमध्ये झिरो-नॉलेज एन्क्रिप्शन समाविष्ट आहे.',
    'gateway.quick_demo': 'जलद डेमो लॉगिन',
    'gateway.enter_portal': 'पोर्टलमध्ये प्रवेश करा',

    // Student Safety Hub
    'hub.hero_tag': '24/7 कॅम्पस संरक्षण सक्रिय',
    'hub.hero_title': 'तुमची सुरक्षा. तातडीची हमी.',
    'hub.hero_desc': 'तातडीचे 1-टच SOS संकट प्रसारण, गुप्त POSH अहवाल आणि रिअल-टाईम SLA ट्रॅकिंग.',
    'hub.trigger_sos': '1-टच SOS सक्रिय करा',
    'hub.report_btn': 'घटना किंवा डार्क स्पॉट रिपोर्ट करा',
    'hub.alerts_title': 'सक्रिय कॅम्पस सुरक्षा बुलेटिन',
    'hub.my_cases_title': 'माझे अहवाल आणि SLA ट्रॅकर',
    'hub.safe_route_title': 'थेट सुरक्षित मार्ग नकाशा',

    // SOS Emergency Takeover
    'sos.title': 'आणीबाणी SOS सक्रिय झाला',
    'sos.subtitle': 'अचूक GPS टेलिमेट्री प्रसारित केली जात आहे आणि QRT टीम रवाना करण्यात आली आहे',
    'sos.eta': 'QRT आगमनाची अंदाजित वेळ: 90 सेकंद',
    'sos.cancel_btn': 'खोटा अलार्म रद्द करा',

    // Common
    'common.status': 'स्थिती:',
    'common.in_progress': 'प्रगतीपथावर आहे',
    'common.resolved': 'सोडवले',
    'common.pending': 'प्रलंबित',
    'common.anonymous': 'अनामित मोड सक्रिय',
    'common.submit': 'सबमिट करा',
    'common.close': 'बंद करा',
  },
  bn: {
    // Top Bar & App Header
    'app.title': 'সুরক্ষা',
    'app.tagline': 'ক্যাম্পাস নিরাপত্তা ও সুরক্ষা ইকোসিস্টেম',
    'app.protected': 'ক্যাম্পাস সুরক্ষিত',
    'app.telemetry': 'সেন্ট্রাল বেঙ্গালুরু ক্যাম্পাস টেলিমেট্রি:',
    'app.active_qrt': 'সক্রিয় QRT ইউনিট: 04',
    'app.posh_verified': 'POSH সম্মতি: 100% যাচাইকৃত',
    'app.sos_btn': 'জরুরী SOS',
    'app.switch_portal': 'পোর্টাল পরিবর্তন করুন',
    'app.notifications': 'বিজ্ঞপ্তি',
    'app.auth_label': 'প্রমাণিত:',

    // Roles
    'role.student': 'ছাত্র ও পাবলিক নিরাপত্তা পোর্টাল',
    'role.student_badge': 'শিক্ষার্থী / পাবলিক অ্যাক্সেস',
    'role.student_desc': '১-টাচ SOS জরুরি সাহায্য, গোপনীয় POSH রিপোর্টিং, ডার্ক স্পট রিপোর্টিং এবং কেস SLA ট্র্যাকার।',
    'role.officer': 'সিকিউরিটি স্ট্র্যাটেজিক ডিসপ্যাচ পোর্টাল',
    'role.dispatch': 'সিকিউরিটি স্ট্র্যাটেজিক ডিসপ্যাচ পোর্টাল',
    'role.dispatch_badge': 'কুইক রেসপন্স টিম (QRT)',
    'role.dispatch_desc': 'লাইভ ঘটনা স্ট্রিম, QRT রেসপন্ডার ইউনিট মোতায়েন, SLA কাউন্টডাউন মনিটর এবং টহল স্ট্যাটাস হিটম্যাপ।',
    'role.posh': 'POSH এবং ICC সম্মতি পোর্টাল',
    'role.posh_badge': 'সংবিধিবদ্ধ আইনি পোর্টাল',
    'role.posh_desc': 'গোপনীয় কমিটি তদন্ত লগ, সংবিধিবদ্ধ POSH আইন ২০১৩ সম্মতি, এনক্রিপ্ট করা নোট।',
    'role.admin': 'সিস্টেম অ্যাডমিন ও প্রতিরোধ ইঞ্জিন',
    'role.admin_badge': 'ক্যাম্পাস সুযোগ-সুবিধা ও পরিকাঠামো',
    'role.admin_desc': 'ডার্ক স্পট ক্লিয়ারেন্স মেরামত টিকিট, উচ্চ-লুমেন টহল সময়সূচী, AI ঝুঁকি সূচক হিটম্যাপ।',
    'role.superadmin': 'সুপার অ্যাডমিন গভর্নেন্স পোর্টাল',
    'role.superadmin_badge': 'প্রাতিষ্ঠানিক শাসন',
    'role.superadmin_desc': 'সম্পূর্ণ অডিট লগ ট্রেইল, প্রতিষ্ঠান-ব্যাপী নীতি কনফিগারেশন, মাল্টি-পোর্টাল ব্যবহারকারী অর্পণ।',

    // Nav Tabs
    'nav.hub': 'নিরাপত্তা হাব',
    'nav.report': 'ঘটনা রিপোর্ট করুন',
    'nav.darkspot': 'ডার্ক স্পট',
    'nav.dispatch': 'কৌশলগত ডিসপ্যাচ',
    'nav.posh': 'POSH তদন্ত',
    'nav.admin': 'প্রতিরোধ ইঞ্জিন',
    'nav.analytics': 'বিশ্লেষণ',
    'nav.privacy': 'গোপনীয়তা',
    'nav.framer': 'ডিজাইন স্টুডিও',

    // Gateway
    'gateway.auth_badge': 'প্রমাণীকরণ ও ভূমিকা পোর্টাল',
    'gateway.hero_title': 'সুরক্ষিত ভূমিকা পোর্টাল নির্বাচন করুন',
    'gateway.hero_desc': 'নিচে আপনার অনুমোদিত নিরাপত্তা পোর্টাল নির্বাচন করুন। প্রতিটি পোর্টালে জিরো-নলেজ এনক্রিপশন অন্তর্ভুক্ত রয়েছে।',
    'gateway.quick_demo': 'দ্রুত ডেমো লগইন',
    'gateway.enter_portal': 'পোর্টালে প্রবেশ করুন',

    // Student Safety Hub
    'hub.hero_tag': '24/7 ক্যাম্পাস অভিভাবকত্ব সক্রিয়',
    'hub.hero_title': 'আপনার নিরাপত্তা। তাৎক্ষণিক আশ্বাস।',
    'hub.hero_desc': 'তাৎক্ষণিক 1-টাচ SOS জরুরি সম্প্রচার, গোপনীয় POSH রিপোর্টিং এবং রিয়েল-টাইম SLA ট্র্যাকিং।',
    'hub.trigger_sos': '1-টাচ SOS সক্রিয় করুন',
    'hub.report_btn': 'ঘটনা বা ডার্ক স্পট রিপোর্ট করুন',
    'hub.alerts_title': 'সক্রিয় ক্যাম্পাস নিরাপত্তা বুলেটিন',
    'hub.my_cases_title': 'আমার রিপোর্ট এবং SLA ট্র্যাকার',
    'hub.safe_route_title': 'লাইভ নিরাপদ রুট ম্যাপ',

    // SOS Emergency Takeover
    'sos.title': 'জরুরী SOS সক্রিয় হয়েছে',
    'sos.subtitle': 'সুনির্দিষ্ট GPS টেলিমেট্রি সম্প্রচার করা হচ্ছে এবং QRT টিম পাঠানো হয়েছে',
    'sos.eta': 'QRT পৌঁছানোর আনুমানিক সময়: 90 সেকেন্ড',
    'sos.cancel_btn': 'ভুয়া অ্যালার্ম বাতিল করুন',

    // Common
    'common.status': 'স্ট্যাটাস:',
    'common.in_progress': 'চলমান',
    'common.resolved': 'সমাধান হয়েছে',
    'common.pending': 'মুলতুবি',
    'common.anonymous': 'বেনামী মোড সক্রিয়',
    'common.submit': 'জমা দিন',
    'common.close': 'বন্ধ করুন',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');

  const t = (key: string, fallback?: string): string => {
    const langDict = translations[lang];
    if (langDict && langDict[key]) {
      return langDict[key];
    }
    // Fallback to English dict or provided string
    const enDict = translations['en'];
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

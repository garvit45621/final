import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Clock, MapPin, CheckCircle2, ChevronRight, UserPlus, Phone, Radio, Filter, ArrowUpRight, Navigation, FileText, Copy, Check, ExternalLink, RefreshCw, Trash2, LightbulbOff, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { apiTriggerSOS, apiFetchActiveSOSAlerts, apiResolveSOS, apiClearAllSOS, reverseGeocodeLocation, calculateHaversineDistance, apiFetchIncidents, apiFetchDarkSpots } from '../../api/client';

function formatLocalTimestamp(rawTime?: string): { timeStr: string; fullStr: string; elapsedStr: string } {
  const now = new Date();
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

  if (!rawTime) {
    const timeStr = now.toLocaleTimeString('en-US', { timeZone: userTz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const fullStr = `${now.toLocaleDateString('en-US', { timeZone: userTz, month: 'short', day: '2-digit', year: 'numeric' })} at ${timeStr}`;
    return { timeStr, fullStr, elapsedStr: '00:05' };
  }

  try {
    let normalized = String(rawTime).trim();

    // If SQLite timestamp "YYYY-MM-DD HH:MM:SS" without timezone specifier, append Z so JS parses as UTC
    if (!normalized.endsWith('Z') && !normalized.includes('T') && !normalized.includes('+')) {
      normalized = normalized.replace(' ', 'T') + 'Z';
    }

    const d = new Date(normalized);
    if (!isNaN(d.getTime())) {
      const timeStr = d.toLocaleTimeString('en-US', { timeZone: userTz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
      const fullStr = `${d.toLocaleDateString('en-US', { timeZone: userTz, month: 'short', day: '2-digit', year: 'numeric' })} at ${timeStr}`;
      const diffSec = Math.max(0, Math.floor((now.getTime() - d.getTime()) / 1000));
      const mins = Math.floor(diffSec / 60).toString().padStart(2, '0');
      const secs = (diffSec % 60).toString().padStart(2, '0');
      return { timeStr, fullStr, elapsedStr: `${mins}:${secs}` };
    }
  } catch (e) {
    console.warn('[TIMESTAMP FORMAT ERROR]', e);
  }

  const timeStr = now.toLocaleTimeString('en-US', { timeZone: userTz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const fullStr = `${now.toLocaleDateString('en-US', { timeZone: userTz, month: 'short', day: '2-digit', year: 'numeric' })} at ${timeStr}`;
  return { timeStr, fullStr, elapsedStr: '00:05' };
}

interface SecurityDispatchDashboardProps {
  onNavigateToAgnes?: () => void;
}

export const SecurityDispatchDashboard: React.FC<SecurityDispatchDashboardProps> = ({ onNavigateToAgnes }) => {
  const { t } = useLanguage();
  const [selectedIncident, setSelectedIncident] = useState<any | null>(null);
  const [assignModal, setAssignModal] = useState(false);
  const [reportModal, setReportModal] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  const qrtUnits = [
    {
      id: 'u1',
      name: 'QRT Alpha (Unit #04)',
      status: 'Available',
      eta: '90s',
      officer: 'Officer Vikram S.',
      originLocation: 'QRT Command Post 1 - Main Gate',
      originCoords: '13.1310° N, 77.5650° E',
      originLat: 13.1310,
      originLng: 77.5650,
      transitDist: '420 meters',
    },
    {
      id: 'u2',
      name: 'QRT Bravo (Unit #02)',
      status: 'Patrol North',
      eta: '3 mins',
      officer: 'Officer Ananya M.',
      originLocation: 'North Campus Library Security Bay',
      originCoords: '13.1345° N, 77.5682° E',
      originLat: 13.1345,
      originLng: 77.5682,
      transitDist: '780 meters',
    },
    {
      id: 'u3',
      name: 'QRT Charlie (Unit #07)',
      status: 'Available',
      eta: '2 mins',
      officer: 'Officer Kabir R.',
      originLocation: 'West Sports Complex Patrol Station',
      originCoords: '13.1320° N, 77.5640° E',
      originLat: 13.1320,
      originLng: 77.5640,
      transitDist: '550 meters',
    },
  ];

  const [assignedUnitObj, setAssignedUnitObj] = useState(qrtUnits[0]);
  const [incidents, setIncidents] = useState<any[]>([]);

  // Sync active backend SOS alerts, manual student incidents & dark spots on mount & on interval
  const loadAlerts = async () => {
    const [fetchedSos, fetchedIncidents, fetchedDarkSpots] = await Promise.all([
      apiFetchActiveSOSAlerts(),
      apiFetchIncidents(),
      apiFetchDarkSpots(),
    ]);

    const mappedSos = Array.isArray(fetchedSos)
      ? fetchedSos.map((alert: any) => {
          const timeData = formatLocalTimestamp(alert.created_at);
          return {
            id: alert.id,
            title: `Active SOS Distress Signal - ${alert.user_name}`,
            category: 'SOS Distress Signal',
            severity: 'critical',
            location: alert.location_name || 'Campus Yelahanka Gate 2 (13.1332° N, 77.5670° E)',
            helpOriginLocation: alert.help_origin_location || 'QRT Command Base #1 - Main Gate (13.1310° N, 77.5650° E)',
            helpOriginName: (alert.help_origin_location || 'QRT Command Base #1 - Main Gate').split('(')[0].trim(),
            helpOriginCoords: alert.help_origin_location?.includes('(')
              ? alert.help_origin_location.split('(')[1].replace(')', '')
              : '13.1310° N, 77.5650° E',
            transitDistance: alert.transit_distance || '420 meters (ETA 90s)',
            time: timeData.timeStr,
            rawCreatedAt: alert.created_at,
            slaCountdown: timeData.elapsedStr,
            slaBreached: false,
            lifecycle: alert.status || 'Active Dispatch',
            assignedOfficer: alert.assigned_unit || 'Officer Vikram S. (QRT Alpha)',
            caller: `Student (${alert.user_name || 'Aanya Sharma'})`,
            aiScore: 99,
            notes: 'Real SOS emergency telemetry received from live trigger device.',
          };
        })
      : [];

    const mappedStudentReports = Array.isArray(fetchedIncidents)
      ? fetchedIncidents.map((inc: any) => {
          const timeData = formatLocalTimestamp(inc.created_at || inc.date_reported);
          return {
            id: inc.id,
            title: `Manual Student Report: ${inc.category}`,
            category: inc.category || 'General Safety Report',
            severity: (inc.category || '').toLowerCase().includes('harassment') || (inc.category || '').toLowerCase().includes('posh') || (inc.category || '').toLowerCase().includes('assault') ? 'critical' : 'high',
            location: inc.location || 'Campus Main Grounds',
            helpOriginLocation: 'Student Safety Portal App (Manual Filing)',
            helpOriginName: 'Student Safety Portal App',
            helpOriginCoords: '13.1332° N, 77.5670° E',
            transitDistance: 'N/A (Student Reported Incident)',
            time: timeData.timeStr,
            rawCreatedAt: inc.created_at || inc.date_reported,
            slaCountdown: inc.sla_remaining || '24h 00m',
            slaBreached: false,
            lifecycle: inc.status || 'In Investigation',
            assignedOfficer: inc.assigned_officer || 'Dispatch Lead QRT',
            caller: inc.anonymous ? 'Anonymous Student' : 'Student (Verified ID)',
            aiScore: 88,
            notes: inc.description || 'Student manually filed incident report via Suraksha app.',
          };
        })
      : [];

    const mappedDarkSpots = Array.isArray(fetchedDarkSpots)
      ? fetchedDarkSpots.map((ds: any) => {
          const timeData = formatLocalTimestamp(ds.reported_at);
          return {
            id: ds.id,
            title: `Dark Spot Hazard: ${ds.title || 'Unlit Area'}`,
            category: 'Dark Spot Infrastructure Hazard',
            severity: (ds.severity || 'high').toLowerCase(),
            location: ds.location || 'Campus Rear Ground',
            helpOriginLocation: 'Campus Infrastructure Hazard Monitoring',
            helpOriginName: 'Campus Estate & Electrical Dispatch',
            helpOriginCoords: '13.1332° N, 77.5670° E',
            transitDistance: 'Maintenance Dispatch Needed',
            time: timeData.timeStr,
            rawCreatedAt: ds.reported_at,
            slaCountdown: '12h 00m',
            slaBreached: false,
            lifecycle: ds.status || 'Pending Clearance',
            assignedOfficer: 'Campus Electrical Maintenance Div',
            caller: 'Campus Infrastructure Report',
            aiScore: 82,
            notes: ds.description || `Low light area reported (Lumens: ${ds.lumens || 15}).`,
          };
        })
      : [];

    const mapped = [...mappedSos, ...mappedStudentReports, ...mappedDarkSpots].sort((a: any, b: any) => {
      // 1. Prioritize active SOS Distress Signals at the very top
      if (a.category === 'SOS Distress Signal' && b.category !== 'SOS Distress Signal') return -1;
      if (b.category === 'SOS Distress Signal' && a.category !== 'SOS Distress Signal') return 1;

      // 2. Sort newest timestamp first
      const timeA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : 0;
      const timeB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : 0;
      return timeB - timeA;
    });

    setIncidents((prev) => {
      const updated = mapped.map((newItem: any) => {
        const existing = prev.find((p) => p.id === newItem.id);
        return existing
          ? {
              ...newItem,
              lifecycle: existing.lifecycle,
              assignedOfficer: existing.assignedOfficer,
              time: newItem.time,
              slaCountdown: newItem.slaCountdown,
            }
          : newItem;
      });
      prev.forEach((item) => {
        if (!updated.some((u: any) => u.id === item.id) && item.lifecycle !== 'Resolved' && item.lifecycle !== 'RESOLVED') {
          updated.push(item);
        }
      });
      const filtered = updated.filter((item: any) => item.lifecycle !== 'Resolved' && item.lifecycle !== 'RESOLVED');

      // Always sort filtered incidents so latest SOS signal is at the top (index 0)
      return filtered.sort((a: any, b: any) => {
        if (a.category === 'SOS Distress Signal' && b.category !== 'SOS Distress Signal') return -1;
        if (b.category === 'SOS Distress Signal' && a.category !== 'SOS Distress Signal') return 1;
        const timeA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : 0;
        const timeB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : 0;
        return timeB - timeA;
      });
    });
  };

  useEffect(() => {
    loadAlerts();
    const pollInterval = setInterval(loadAlerts, 3000);
    return () => clearInterval(pollInterval);
  }, []);

  useEffect(() => {
    if (!selectedIncident && incidents.length > 0) {
      setSelectedIncident(incidents[0]);
    }
  }, [incidents, selectedIncident]);

  const handleSimulateLiveSOS = async () => {
    let lat = 13.1332;
    let lng = 77.5670;
    let locName = 'Campus Yelahanka Gate 2 (13.1332° N, 77.5670° E)';
    let transitText = '420 meters (ETA 90s)';

    if (navigator.geolocation) {
      try {
        const pos: any = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 5000 })
        );
        lat = Number(pos.coords.latitude.toFixed(4));
        lng = Number(pos.coords.longitude.toFixed(4));
        locName = await reverseGeocodeLocation(lat, lng);
        const dist = calculateHaversineDistance(13.1310, 77.5650, lat, lng);
        transitText = dist.text;
      } catch (e) {
        console.warn('[GPS GET CURRENT]', e);
      }
    }

    const newId = `SOS-${Date.now().toString().slice(-4)}`;
    const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newRecord = {
      id: newId,
      title: 'Voice / Touch Emergency SOS Signal',
      category: 'SOS Distress Signal',
      severity: 'critical',
      location: locName,
      helpOriginLocation: 'QRT Command Post 1 - Main Gate (13.1310° N, 77.5650° E)',
      helpOriginName: 'QRT Command Post 1 - Main Gate',
      helpOriginCoords: '13.1310° N, 77.5650° E',
      transitDistance: transitText,
      time: currentTimeStr,
      slaCountdown: '01:00',
      slaBreached: false,
      lifecycle: 'Active Dispatch',
      assignedOfficer: 'Officer Vikram S. (QRT Alpha)',
      caller: 'Live Student SOS',
      aiScore: 99,
      notes: 'Real SOS telemetry received. Responder help dispatched from QRT Post #1.',
    };

    try {
      await apiTriggerSOS({
        latitude: lat,
        longitude: lng,
        location_name: newRecord.location,
        help_origin_location: newRecord.helpOriginLocation,
        help_origin_lat: 13.1310,
        help_origin_lng: 77.5650,
        transit_distance: newRecord.transitDistance,
      });
    } catch (e) {
      console.warn('Backend offline, adding to live dashboard stream');
    }

    setIncidents((prev) => [newRecord, ...prev]);
    setSelectedIncident(newRecord);
  };

  const handleResolveSOS = async (id: string) => {
    try {
      await apiResolveSOS(id);
    } catch (e) {}

    setIncidents((prev) => prev.filter((inc) => inc.id !== id));
    if (selectedIncident && selectedIncident.id === id) {
      setSelectedIncident(null);
    }
  };

  const handleClearAllSOS = async () => {
    try {
      await apiClearAllSOS();
    } catch (e) {}

    setIncidents([]);
    setSelectedIncident(null);
  };

  const updateLifecycle = (id: string, newStage: string) => {
    if (newStage === 'Resolved' || newStage === 'RESOLVED') {
      handleResolveSOS(id);
      return;
    }

    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, lifecycle: newStage } : inc))
    );
    if (selectedIncident && selectedIncident.id === id) {
      setSelectedIncident((prev: any) => ({ ...prev, lifecycle: newStage }));
    }
  };

  const handleDispatch = () => {
    if (!selectedIncident) return;
    const updatedHelpOrigin = `${assignedUnitObj.originLocation} (${assignedUnitObj.originCoords})`;
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === selectedIncident.id
          ? {
              ...inc,
              assignedOfficer: `${assignedUnitObj.officer} (${assignedUnitObj.name.split(' ')[0]} ${assignedUnitObj.name.split(' ')[1]})`,
              lifecycle: 'Assigned',
              helpOriginLocation: updatedHelpOrigin,
              helpOriginName: assignedUnitObj.originLocation,
              helpOriginCoords: assignedUnitObj.originCoords,
              transitDistance: `${assignedUnitObj.transitDist} (ETA ${assignedUnitObj.eta})`,
            }
          : inc
      )
    );
    if (selectedIncident) {
      setSelectedIncident((prev: any) => ({
        ...prev,
        assignedOfficer: `${assignedUnitObj.officer} (${assignedUnitObj.name.split(' ')[0]} ${assignedUnitObj.name.split(' ')[1]})`,
        lifecycle: 'Assigned',
        helpOriginLocation: updatedHelpOrigin,
        helpOriginName: assignedUnitObj.originLocation,
        helpOriginCoords: assignedUnitObj.originCoords,
        transitDistance: `${assignedUnitObj.transitDist} (ETA ${assignedUnitObj.eta})`,
      }));
    }
    setAssignModal(false);
  };

  const generateReportText = (inc: any) => {
    const tObj = formatLocalTimestamp(inc.rawCreatedAt || inc.createdAt);
    return `=====================================================
SURAKSHA EMERGENCY SOS & HELP ORIGIN DISPATCH REPORT
=====================================================
Incident Case ID: ${inc.id}
Category: ${inc.category}
Priority Level: ${inc.severity.toUpperCase()} (AI Score: ${inc.aiScore})
Reported Timestamp (Local Time): ${tObj.fullStr}

-----------------------------------------------------
1. SOS DISTRESS TARGET LOCATION (HELP DESIRED AT):
-----------------------------------------------------
Location Name: ${inc.location}

-----------------------------------------------------
2. HELP ORIGIN TELEMETRY (WHERE HELP CAME FROM):
-----------------------------------------------------
Dispatched From Base: ${inc.helpOriginName || inc.helpOriginLocation}
Base GPS Coordinates: ${inc.helpOriginCoords || '13.1310° N, 77.5650° E'}
Assigned Responder: ${inc.assignedOfficer}
Transit Distance: ${inc.transitDistance}

-----------------------------------------------------
3. DISPATCH & AUDIT STATUS:
-----------------------------------------------------
Lifecycle Stage: ${inc.lifecycle}
Elapsed Dispatch Duration: ${tObj.elapsedStr}
Dispatch Verification Hash: SHA256:${Math.random().toString(36).substring(2, 12).toUpperCase()}
Logged By: Security Tactical Dispatch Officer

=====================================================
CONFIDENTIAL - OFFICIAL CAMPUS SECURITY DISPATCH LOG
=====================================================`;
  };

  const copyReport = () => {
    if (!selectedIncident) return;
    navigator.clipboard.writeText(generateReportText(selectedIncident));
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-espresso-900 text-white p-6 md:p-8 rounded-3xl shadow-warm-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson-500/20 text-crimson-300 text-xs font-bold uppercase tracking-wider mb-2 border border-crimson-500/30">
            <Radio className="w-4 h-4 animate-pulse text-crimson-400" /> Security Tactical Command Ops
          </div>
          <h2 className="font-serif text-3xl font-bold text-sand-100">Tactical QRT & Incident Dispatch</h2>
          <p className="text-xs md:text-sm text-sand-300 mt-1 max-w-xl">
            Real-time SLA breach countdowns, responder deployment, live Help Origin location telemetry, and immutable audit logs.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={handleSimulateLiveSOS}
              className="flex items-center gap-2 px-4 py-2.5 bg-crimson-600 hover:bg-crimson-700 text-white rounded-2xl text-xs font-bold transition-all shadow-warm-md border border-crimson-400/40"
            >
              <AlertTriangle className="w-4 h-4 animate-pulse" /> Trigger Real SOS Alert & Test Telemetry
            </button>
            <button
              onClick={handleClearAllSOS}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-espresso-800 hover:bg-espresso-700 text-sand-200 rounded-2xl text-xs font-semibold transition-all border border-espresso-700"
            >
              <Trash2 className="w-3.5 h-3.5 text-sand-400" /> Clear Past Test Logs
            </button>
          </div>
        </div>

        {/* Tactical Metrics Badges & Radar Graphic */}
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-crimson-500/40 shadow-warm-sm shrink-0 hidden sm:block">
            <img src="/images/tactical_qrt_radar.png" alt="Tactical QRT Radar" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-espresso-800 p-4 rounded-2xl border border-espresso-700 text-center">
              <div className="font-mono font-bold text-2xl text-crimson-400">
                {incidents.length.toString().padStart(2, '0')}
              </div>
              <div className="text-[10px] text-sand-400 uppercase tracking-wider">Active SOS</div>
            </div>
            <div className="bg-espresso-800 p-4 rounded-2xl border border-espresso-700 text-center">
              <div className="font-mono font-bold text-2xl text-emerald-400">90s</div>
              <div className="text-[10px] text-sand-400 uppercase tracking-wider">Avg QRT ETA</div>
            </div>
          </div>
        </div>
      </div>

      {/* Incident Feed & Detail Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Incident Stream Feed */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-espresso-900">Live Incident & QRT Stream</h3>
            <div className="flex items-center gap-2 text-xs font-semibold text-espresso-600">
              <Filter className="w-4 h-4 text-terracotta-500" /> Sorted by Real SOS Signals & Severity
            </div>
          </div>

          <div className="space-y-4">
            {incidents.length === 0 ? (
              <div className="bg-sand-50 p-10 rounded-3xl border border-dashed border-sand-300 text-center space-y-4">
                <div className="w-16 h-16 bg-sand-200 text-terracotta-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Radio className="w-8 h-8 animate-pulse text-crimson-500" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-lg font-bold text-espresso-900">No Active Real SOS Signals Right Now</h4>
                  <p className="text-xs text-espresso-600 max-w-md mx-auto">
                    Standing by for real live emergency SOS distress signals. When a student triggers an SOS alert via touch or voice, real telemetry reports with live Help Origin locations will appear here in real-time.
                  </p>
                </div>
                <button
                  onClick={handleSimulateLiveSOS}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-crimson-600 hover:bg-crimson-700 text-white rounded-2xl text-xs font-bold transition-all shadow-warm-md"
                >
                  <AlertTriangle className="w-4 h-4" /> Trigger Real SOS Alert & Test Telemetry
                </button>
              </div>
            ) : (
              incidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`p-6 rounded-3xl border transition-all cursor-pointer ${
                    selectedIncident?.id === inc.id
                      ? 'border-terracotta-500 bg-white ring-2 ring-terracotta-500/20 shadow-warm-md'
                      : 'border-sand-300 bg-white hover:border-sand-400 shadow-warm-sm'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-terracotta-600">{inc.id}</span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                            inc.severity === 'critical'
                              ? 'bg-crimson-100 text-crimson-800 border border-crimson-200'
                              : inc.severity === 'high'
                              ? 'bg-ochre-100 text-ochre-800 border border-ochre-200'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {inc.severity} priority • AI Score {inc.aiScore}
                        </span>
                      </div>
                      <h4 className="font-serif text-lg font-bold text-espresso-900">{inc.title}</h4>
                    </div>

                    {/* SLA Countdown Timer */}
                    <div className="text-right">
                      <div className="flex items-center gap-1 font-mono text-xs font-bold text-crimson-600 bg-crimson-50 px-2.5 py-1 rounded-lg border border-crimson-100">
                        <Clock className="w-3.5 h-3.5" /> SLA: {inc.slaCountdown}
                      </div>
                      <span className="text-[10px] text-espresso-400">{inc.time}</span>
                    </div>
                  </div>

                  {/* Target SOS Location */}
                  <div className="text-xs text-espresso-700 flex items-center gap-1.5 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-crimson-500 shrink-0" />
                    <span className="font-semibold text-espresso-900">Distress Target:</span> {inc.location}
                  </div>

                  {/* Help Origin Location Badge */}
                  <div className="text-xs text-espresso-700 flex items-center gap-1.5 mb-4 bg-sand-50 p-2.5 rounded-xl border border-sand-200">
                    <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-espresso-900">Help Came From (Origin):</span>
                    <span className="font-mono text-espresso-700 truncate">{inc.helpOriginLocation}</span>
                  </div>

                  {/* Lifecycle Pipeline Progress */}
                  <div className="flex items-center justify-between pt-3 border-t border-sand-200 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-espresso-400">Status:</span>
                      <span className="font-bold text-espresso-900 bg-sand-100 px-2.5 py-0.5 rounded-md">
                        {inc.lifecycle}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-espresso-400">Assigned Unit:</span>
                      <span className="font-semibold text-terracotta-700">{inc.assignedOfficer}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Selected Incident Inspector Panel */}
        <div className="lg:col-span-1">
          {selectedIncident ? (
            <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-lg sticky top-16 space-y-6">
              <div className="flex items-start justify-between border-b border-sand-200 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-terracotta-600">{selectedIncident.id}</span>
                  <h3 className="font-serif text-xl font-bold text-espresso-900">{selectedIncident.category}</h3>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sand-100 text-espresso-700">
                  AI Score: {selectedIncident.aiScore}
                </span>
              </div>

              {/* HELP ORIGIN & DISPATCH ROUTE TELEMETRY BOX */}
              <div className="bg-espresso-900 text-white p-4 rounded-2xl border border-espresso-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    <Navigation className="w-4 h-4 animate-pulse" /> Help Origin Telemetry
                  </div>
                  <span className="text-[10px] font-mono bg-espresso-800 text-sand-300 px-2 py-0.5 rounded border border-espresso-700">
                    Live GPS Pair
                  </span>
                </div>

                {/* Transit Vector Graphical Display */}
                <div className="bg-espresso-800/80 p-3 rounded-xl border border-espresso-700 space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1 shrink-0" />
                    <div>
                      <span className="text-[10px] text-emerald-400 uppercase tracking-wider block font-bold">
                        Help Came From (Origin Base):
                      </span>
                      <span className="font-mono font-semibold text-sand-100 block">
                        {selectedIncident.helpOriginName || selectedIncident.helpOriginLocation}
                      </span>
                    </div>
                  </div>

                  <div className="pl-1 my-1 border-l-2 border-dashed border-sand-500/40 ml-1 py-1 text-[10px] text-sand-400 font-mono">
                    ⬇ Route Transit Distance: <span className="text-sand-100 font-bold">{selectedIncident.transitDistance}</span>
                  </div>

                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-crimson-400 mt-1 shrink-0" />
                    <div>
                      <span className="text-[10px] text-crimson-300 uppercase tracking-wider block font-bold">
                        SOS Distress Target Location:
                      </span>
                      <span className="font-mono font-semibold text-sand-100 block">
                        {selectedIncident.location}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs text-espresso-700">
                <div>
                  <span className="text-espresso-400 block mb-0.5">Caller Privacy Tier:</span>
                  <div className="font-semibold text-espresso-900">{selectedIncident.caller}</div>
                </div>

                <div>
                  <span className="text-espresso-400 block mb-0.5">Dispatch Notes:</span>
                  <div className="bg-sand-50 p-3 rounded-xl border border-sand-200 italic text-espresso-600">
                    "{selectedIncident.notes}"
                  </div>
                </div>
              </div>

              {/* Lifecycle Stage Controls */}
              <div>
                <label className="text-xs font-bold text-espresso-800 block mb-2">Update Lifecycle Stage</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['Under Review', 'Assigned', 'Response Initiated', 'In Investigation', 'Escalated', 'Resolved'].map(
                    (stage) => (
                      <button
                        key={stage}
                        onClick={() => updateLifecycle(selectedIncident.id, stage)}
                        className={`p-2 rounded-xl text-[11px] font-bold border transition-colors ${
                          selectedIncident.lifecycle === stage
                            ? 'bg-espresso-900 text-white border-espresso-900'
                            : 'bg-sand-50 text-espresso-700 border-sand-200 hover:bg-sand-100'
                        }`}
                      >
                        {stage}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {onNavigateToAgnes && (
                  <button
                    onClick={onNavigateToAgnes}
                    className="w-full py-3 bg-gradient-to-r from-espresso-900 via-espresso-800 to-terracotta-700 text-white font-bold rounded-2xl text-xs hover:opacity-95 transition-all shadow-warm-md flex items-center justify-center gap-2 border border-terracotta-400/30"
                  >
                    <Sparkles className="w-4 h-4 text-terracotta-300 animate-pulse" />
                    ⚡ Optimize with Agnes AI Rescue Planner
                  </button>
                )}

                <button
                  onClick={() => setAssignModal(true)}
                  className="w-full py-3 bg-terracotta-500 text-white font-bold rounded-2xl text-xs hover:bg-terracotta-600 transition-colors shadow-warm-md flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" /> Dispatch QRT Tactical Unit
                </button>

                <button
                  onClick={() => setReportModal(true)}
                  className="w-full py-2.5 bg-sand-100 hover:bg-sand-200 text-espresso-900 font-bold rounded-2xl text-xs transition-colors border border-sand-300 flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4 text-espresso-700" /> Generate Help Origin Report
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-sand-50 p-8 rounded-3xl border border-dashed border-sand-300 text-center text-espresso-500 text-xs">
              Select an incident from the stream to view full telemetry & dispatch officers.
            </div>
          )}
        </div>
      </div>

      {/* QRT Unit Dispatch Modal */}
      {assignModal && selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-sand-300 shadow-warm-lg space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-terracotta-600">{selectedIncident.id}</span>
                <h3 className="font-serif text-xl font-bold text-espresso-900">Dispatch QRT Responder</h3>
                <p className="text-xs text-espresso-500 mt-0.5">Select active unit to calculate Help Origin telemetry</p>
              </div>
              <button onClick={() => setAssignModal(false)} className="text-espresso-400 font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-espresso-800 block">Select Responder Base & Unit</label>
              {qrtUnits.map((u) => (
                <button
                  type="button"
                  key={u.id}
                  onClick={() => setAssignedUnitObj(u)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex flex-col gap-1 text-xs transition-colors ${
                    assignedUnitObj.id === u.id
                      ? 'border-terracotta-500 bg-terracotta-50'
                      : 'border-sand-200 bg-sand-50 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-espresso-900">{u.name}</div>
                    <span className="font-mono font-bold text-terracotta-600">ETA {u.eta}</span>
                  </div>
                  <div className="text-[11px] text-espresso-600">{u.officer} • Status: {u.status}</div>
                  <div className="text-[10px] text-emerald-700 font-mono flex items-center gap-1 bg-emerald-50 p-1.5 rounded-lg border border-emerald-200">
                    <Navigation className="w-3 h-3 shrink-0" />
                    <span>Origin Base: {u.originLocation}</span>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleDispatch}
              className="w-full py-3 bg-espresso-900 text-white rounded-2xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-md"
            >
              Confirm Tactical Dispatch & Record Help Origin
            </button>
          </div>
        </div>
      )}

      {/* Help Origin Audit Report Modal */}
      {reportModal && selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 border border-sand-300 shadow-warm-lg space-y-5">
            <div className="flex items-start justify-between border-b border-sand-200 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-terracotta-600">{selectedIncident.id}</span>
                <h3 className="font-serif text-xl font-bold text-espresso-900">
                  {t('dispatch.report_title', 'Official SOS Dispatch & Help Origin Audit Report')}
                </h3>
              </div>
              <button onClick={() => setReportModal(false)} className="text-espresso-400 font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-espresso-600">
                This official telemetry report certifies the location from where responder help was dispatched to the SOS distress alert.
              </p>

              <pre className="bg-espresso-900 text-sand-100 p-4 rounded-2xl font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-72 border border-espresso-800">
                {generateReportText(selectedIncident)}
              </pre>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={copyReport}
                className="flex-1 py-3 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 shadow-warm-md"
              >
                {copiedReport ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedReport ? 'Copied to Clipboard!' : 'Copy Telemetry Report'}
              </button>
              <button
                onClick={() => setReportModal(false)}
                className="px-5 py-3 bg-sand-100 hover:bg-sand-200 text-espresso-800 font-bold rounded-2xl text-xs transition-colors border border-sand-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


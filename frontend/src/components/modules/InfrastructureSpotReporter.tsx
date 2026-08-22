import React, { useState, useEffect } from 'react';
import {
  LightbulbOff,
  EyeOff,
  Lock,
  AlertTriangle,
  ThumbsUp,
  Send,
  CheckCircle2,
  MapPin,
  Wrench,
  Shield,
  Zap,
  Clock,
  Filter,
  RefreshCw,
  Scale,
  Compass
} from 'lucide-react';
import { apiReportDarkSpot, apiFetchDarkSpots, apiClearDarkSpot } from '../../api/client';
import { UserRole } from './RoleSimulatorBar';
import { TiltCard } from '../motion/TiltCard';

interface InfrastructureSpotReporterProps {
  role?: UserRole;
}

export const InfrastructureSpotReporter: React.FC<InfrastructureSpotReporterProps> = ({ role = 'student' }) => {
  const [hazards, setHazards] = useState<any[]>([
    {
      id: 'HAZ-101',
      title: 'Broken LED Fixtures & Complete Darkness',
      category: 'Broken Lights',
      location: 'North Library Rear Pathway',
      upvotes: 18,
      userVoted: false,
      status: 'Routed to Facilities Ops',
      assignedTeam: 'Electrical Maintenance Div B',
      severity: 'high',
      date: '2 hours ago',
    },
    {
      id: 'HAZ-102',
      title: 'Overgrown Tree Foliage Blocking Dome CCTV Lens',
      category: 'Broken CCTV / Vision Block',
      location: 'Science Complex West Gate',
      upvotes: 11,
      userVoted: true,
      status: 'In Progress',
      assignedTeam: 'Horticulture & Security Systems',
      severity: 'medium',
      date: '5 hours ago',
    },
    {
      id: 'HAZ-103',
      title: 'Broken Latch Lock on Women’s Restroom Ground Floor',
      category: 'Broken Locks',
      location: 'Student Union Main Hall',
      upvotes: 24,
      userVoted: false,
      status: 'Scheduled Repair',
      assignedTeam: 'Carpentry & Estate Office',
      severity: 'critical',
      date: '1 day ago',
    },
  ]);

  // Form input
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Broken Lights');
  const [newLocation, setNewLocation] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const loadDarkSpots = async () => {
    const fetched = await apiFetchDarkSpots();
    if (fetched && Array.isArray(fetched)) {
      const mapped = fetched.map((ds: any) => ({
        id: ds.id,
        title: ds.title || 'Unlit Corridor Area',
        category: ds.title?.includes('CCTV') ? 'Broken CCTV / Vision Block' : ds.title?.includes('Lock') ? 'Broken Locks' : 'Broken Lights',
        location: ds.location || 'Campus Rear Ground',
        upvotes: 1,
        userVoted: true,
        status: ds.status || 'Pending Clearance',
        assignedTeam: 'Estate & Infrastructure Dispatch',
        severity: (ds.severity || 'high').toLowerCase(),
        date: ds.reported_at ? new Date(ds.reported_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
      }));

      setHazards((prev) => {
        const combined = [...mapped];
        prev.forEach((p) => {
          if (!combined.some((c) => c.id === p.id)) combined.push(p);
        });
        return combined;
      });
    }
  };

  useEffect(() => {
    loadDarkSpots();
  }, []);

  const toggleUpvote = (id: string) => {
    setHazards((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          return {
            ...h,
            upvotes: h.userVoted ? h.upvotes - 1 : h.upvotes + 1,
            userVoted: !h.userVoted,
          };
        }
        return h;
      })
    );
  };

  const handleClearDarkSpot = async (id: string) => {
    await apiClearDarkSpot(id);
    setHazards((prev) => prev.map((h) => (h.id === id ? { ...h, status: 'Resolved' } : h)));
    showToast(`✅ Dark Spot #${id} marked CLEARED by ${role.toUpperCase()} Operations!`);
  };

  const handleAddHazard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newLocation) return;

    const newId = `DS-${Date.now().toString().slice(-3)}`;
    const newItem = {
      id: newId,
      title: newTitle,
      category: newCategory,
      location: newLocation,
      upvotes: 1,
      userVoted: true,
      status: 'Routed to Facilities Ops',
      assignedTeam: 'Electrical Maintenance Div B',
      severity: 'high',
      date: 'Just now',
    };

    await apiReportDarkSpot({
      title: newTitle,
      location: newLocation,
      lumens: 12,
      severity: 'high',
      description: `Dark spot reported under ${newCategory}`,
    });

    setHazards([newItem, ...hazards]);
    setNewTitle('');
    setNewLocation('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 4000);
  };

  // --- ROLE-BASED THEMED VIEWS ---

  // 1. OFFICER TACTICAL DARK SPOT RADAR
  if (role === 'officer') {
    return (
      <div className="space-y-6 font-sans text-slate-100">
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-8 border border-slate-800 shadow-2xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold uppercase border border-emerald-500/40">
                <Compass className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
                Tactical Surveillance & Dark Spot Radar
              </div>
              <h2 className="font-serif text-3xl font-bold text-white">Tactical Dark Spot Clearance Desk</h2>
              <p className="text-xs text-slate-300">
                Monitor low-lumen corridors, CCTV blindspots, and broken perimeter locks across campus watch sectors.
              </p>
            </div>
            <button onClick={loadDarkSpots} className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs shadow-lg flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Sync Radar
            </button>
          </div>
        </section>

        {toastMsg && (
          <div className="p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-2 animate-in zoom-in-95">
            <CheckCircle2 className="w-5 h-5" /> {toastMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {hazards.map((item) => (
            <TiltCard key={item.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-950 text-emerald-400 border border-slate-800">
                    {item.id}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                    {item.category}
                  </span>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${item.status === 'Resolved' ? 'bg-emerald-600 text-white' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'}`}>
                  {item.status}
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold text-white">{item.title}</h3>
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {item.location}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-xs text-slate-400">Upvotes: <strong className="text-emerald-400">{item.upvotes}</strong></span>
                {item.status !== 'Resolved' && (
                  <button onClick={() => handleClearDarkSpot(item.id)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Inspect & Mark Safe
                  </button>
                )}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    );
  }

  // 2. POSH STATUTORY TRANSIT AUDIT
  if (role === 'posh') {
    return (
      <div className="space-y-6 font-sans text-indigo-100">
        <section className="relative overflow-hidden rounded-3xl bg-indigo-950 p-6 sm:p-8 border border-indigo-800 shadow-2xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold uppercase border border-indigo-500/40">
                <Scale className="w-4 h-4 text-indigo-300" />
                POSH Statutory Transit & Safety Audit
              </div>
              <h2 className="font-serif text-3xl font-bold text-white">Anonymized Dark Corridor Audit</h2>
              <p className="text-xs text-indigo-200">
                Track infrastructure vulnerabilities flagged by students as statutory escort priorities.
              </p>
            </div>
            <button onClick={loadDarkSpots} className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-xs shadow-lg flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Sync Audit
            </button>
          </div>
        </section>

        {toastMsg && (
          <div className="p-4 rounded-2xl bg-indigo-600 text-white font-bold text-xs flex items-center gap-2 animate-in zoom-in-95">
            <CheckCircle2 className="w-5 h-5" /> {toastMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {hazards.map((item) => (
            <TiltCard key={item.id} className="bg-slate-900 border border-indigo-900/80 p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-indigo-900 text-indigo-200">
                  {item.id} (Anonymized)
                </span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                  POSH Priority Flag
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold text-white">{item.title}</h3>
              <div className="text-xs text-indigo-200 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" /> Location: {item.location}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-indigo-900">
                <span className="text-xs text-indigo-300">Student Endorsements: <strong>{item.upvotes}</strong></span>
                {item.status !== 'Resolved' && (
                  <button onClick={() => handleClearDarkSpot(item.id)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5" /> Issue Statutory Demand
                  </button>
                )}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    );
  }

  // 3. ADMIN ESTATES REPAIR MATRIX
  if (role === 'admin' || role === 'superadmin') {
    return (
      <div className="space-y-6 font-sans text-sand-100">
        <section className="relative overflow-hidden rounded-3xl bg-espresso-950 p-6 sm:p-8 border border-espresso-800 shadow-2xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-bold uppercase border border-terracotta-500/40">
                <Wrench className="w-4 h-4 text-terracotta-400" />
                Estates Capital Infrastructure Control
              </div>
              <h2 className="font-serif text-3xl font-bold text-white">Dark Spot Engineering Work Order Matrix</h2>
              <p className="text-xs text-sand-300">
                Issue electrical work orders, manage vendor repair SLAs, and verify 100 Lux illumination clearances.
              </p>
            </div>
            <button onClick={loadDarkSpots} className="p-3 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-2xl font-bold text-xs shadow-lg flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Sync ERP
            </button>
          </div>
        </section>

        {toastMsg && (
          <div className="p-4 rounded-2xl bg-terracotta-600 text-white font-bold text-xs flex items-center gap-2 animate-in zoom-in-95">
            <CheckCircle2 className="w-5 h-5" /> {toastMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {hazards.map((item) => (
            <TiltCard key={item.id} className="bg-espresso-900 border border-espresso-800 p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-espresso-950 text-terracotta-300 border border-espresso-800">
                  {item.id}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${item.status === 'Resolved' ? 'bg-emerald-600 text-white' : 'bg-terracotta-500/20 text-terracotta-300 border border-terracotta-500/40'}`}>
                  {item.status}
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold text-white">{item.title}</h3>
              <div className="text-xs text-sand-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-terracotta-400" /> Location: {item.location}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-espresso-800">
                <span className="text-xs text-sand-300">Target Illumination: <strong>100 Lux</strong></span>
                {item.status !== 'Resolved' && (
                  <button onClick={() => handleClearDarkSpot(item.id)} className="px-3 py-1.5 bg-terracotta-600 hover:bg-terracotta-500 text-white rounded-xl text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sign-Off Work Order (100 Lux)
                  </button>
                )}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    );
  }

  // DEFAULT STUDENT VIEW
  return (
    <div className="space-y-8 font-sans">
      {/* Student Header */}
      <div className="bg-espresso-900 text-sand-100 p-6 md:p-8 rounded-3xl border border-espresso-800 shadow-warm-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-bold uppercase tracking-wider border border-terracotta-500/40">
            <LightbulbOff className="w-4 h-4 text-terracotta-400" /> Campus Infrastructure Spot Reporter
          </div>
          <h2 className="font-serif text-3xl font-bold text-white">Report Unlit Areas & CCTV Blindspots</h2>
          <p className="text-xs md:text-sm text-sand-300 max-w-xl">
            Flag low-visibility pathways, non-functional lighting fixtures, broken door locks, and overgrown foliage directly to Facilities & Security Ops.
          </p>
        </div>

        <div className="bg-espresso-800 p-4 rounded-2xl border border-espresso-700 text-xs font-semibold text-sand-200 space-y-1 shadow-warm-sm">
          <div className="flex items-center gap-1.5 font-bold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> SLA Guarantee: 24h Remediation
          </div>
          <div className="text-[11px] text-sand-400">Crowdsourced upvotes prioritize Estates repair queue</div>
        </div>
      </div>

      {showSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-warm-md flex items-center justify-between animate-in zoom-in-95">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-200" /> Infrastructure Dark Spot logged & assigned to Estates Division!
          </span>
          <span className="text-[10px] font-mono opacity-80">Synced Live Across Portals</span>
        </div>
      )}

      {/* Main Grid: Form + Active Spots List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Report Dark Spot Form */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-terracotta-500" /> Flag New Dark Spot
          </h3>

          <form onSubmit={handleAddHazard} className="space-y-4 text-xs font-medium">
            <div>
              <label className="block text-espresso-800 font-bold mb-1">Issue Title / Description</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Complete blackout behind Hostel Block C"
                className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 text-espresso-900"
                required
              />
            </div>

            <div>
              <label className="block text-espresso-800 font-bold mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 text-espresso-900"
              >
                <option value="Broken Lights">Broken Lights / Zero Illumination</option>
                <option value="Broken CCTV / Vision Block">Broken CCTV / Vision Blindspot</option>
                <option value="Broken Locks">Broken Door / Restroom Lock</option>
                <option value="Vegetation Hazard">Overgrown Tree Foliage</option>
              </select>
            </div>

            <div>
              <label className="block text-espresso-800 font-bold mb-1">Campus Location</label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="e.g. North Library Rear Walkway, Lamp Post #14"
                className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 text-espresso-900"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-2xl font-bold shadow-warm-md flex items-center justify-center gap-2 transition-colors text-sm"
            >
              <Send className="w-4 h-4" /> Submit Infrastructure Report
            </button>
          </form>
        </div>

        {/* Reported Hazards List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center justify-between">
            <span>Reported Dark Spots & Illumination Deficits</span>
            <span className="text-xs font-mono font-bold bg-sand-200 px-3 py-1 rounded-full text-espresso-700">{hazards.length} Active Reports</span>
          </h3>

          <div className="space-y-3">
            {hazards.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-sand-300 shadow-warm-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-sand-200 text-espresso-800">
                      {item.id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      {item.category}
                    </span>
                    <span className="text-[10px] text-espresso-500 font-semibold">{item.date}</span>
                  </div>
                  <h4 className="font-serif font-bold text-base text-espresso-900">{item.title}</h4>
                  <div className="flex items-center gap-2 text-xs font-semibold text-espresso-700">
                    <MapPin className="w-3.5 h-3.5 text-terracotta-500" /> {item.location}
                  </div>
                  <div className="text-[11px] text-espresso-500 italic mt-1">Assigned: {item.assignedTeam} ({item.status})</div>
                </div>

                <button
                  onClick={() => toggleUpvote(item.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    item.userVoted
                      ? 'bg-terracotta-500 text-white shadow-warm-xs'
                      : 'bg-sand-100 hover:bg-sand-200 text-espresso-800 border border-sand-300'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>+1 Upvote ({item.upvotes})</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

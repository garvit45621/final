import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Shield,
  Clock,
  Map,
  PieChart,
  ArrowDown,
  ArrowUp,
  Activity,
  Zap,
  Scale,
  DollarSign,
  Cpu,
  Radio
} from 'lucide-react';
import { TiltCard } from '../motion/TiltCard';
import { UserRole } from './RoleSimulatorBar';

interface SafetyAnalyticsHubProps {
  role?: UserRole;
}

export const SafetyAnalyticsHub: React.FC<SafetyAnalyticsHubProps> = ({ role = 'student' }) => {
  const categoryBreakdown = [
    { label: 'Unsafe Infrastructure / Dark Spot', count: 42, pct: 35, color: 'bg-terracotta-500' },
    { label: 'Sexual Harassment / POSH', count: 28, pct: 23, color: 'bg-crimson-500' },
    { label: 'Stalking & Following', count: 21, pct: 17, color: 'bg-ochre-500' },
    { label: 'Cyber Harassment / Threats', count: 18, pct: 15, color: 'bg-indigo-500' },
    { label: 'Bullying & Ragging', count: 11, pct: 10, color: 'bg-emerald-500' },
  ];

  const peakRiskHours = [
    { hour: '18:00 - 20:00', risk: 'Medium', incidents: 14, bar: 45 },
    { hour: '20:00 - 22:00', risk: 'High', incidents: 38, bar: 90 },
    { hour: '22:00 - 00:00', risk: 'Critical', incidents: 42, bar: 100 },
    { hour: '00:00 - 02:00', risk: 'High', incidents: 24, bar: 65 },
    { hour: '02:00 - 06:00', risk: 'Low', incidents: 6, bar: 20 },
  ];

  // --- OFFICER TACTICAL SLA ANALYTICS ---
  if (role === 'officer') {
    return (
      <div className="space-y-8 font-sans text-slate-100">
        <div className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold uppercase border border-emerald-500/40 mb-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" /> QRT Dispatch SLA Telemetry
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">Tactical SLA & Response Analytics</h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Real-time telemetry measuring QRT unit response speed, average distress arrival time, and peak threat period dispatches.
            </p>
          </div>
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs font-mono text-emerald-400 font-bold">
            Average Dispatch Arrival: 90 Seconds
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TiltCard>
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                <span>QRT Response Velocity</span>
                <Zap className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-white">90 <span className="text-xl text-slate-400">sec</span></div>
              <div className="text-xs text-emerald-400 font-mono font-bold">Target SLA &lt; 3 mins</div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                <span>Field Patrol Efficacy</span>
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-white">99.2%</div>
              <div className="text-xs text-emerald-400 font-mono font-bold">Zero Breach Rate</div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                <span>Active QRT Field Fleet</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-emerald-400">4 Units</div>
              <div className="text-xs text-slate-400 font-mono">Units Alpha, Bravo, Charlie, Delta</div>
            </div>
          </TiltCard>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" /> Tactical Hourly Risk Radar
          </h3>
          <div className="space-y-3">
            {peakRiskHours.map((ph, idx) => (
              <div key={idx} className="space-y-1 text-xs font-mono">
                <div className="flex justify-between text-slate-300">
                  <span>{ph.hour}</span>
                  <span className="text-emerald-400">{ph.incidents} Dispatches ({ph.risk} Alert)</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${ph.bar}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- POSH STATUTORY ANALYTICS ---
  if (role === 'posh') {
    return (
      <div className="space-y-8 font-sans text-indigo-100">
        <div className="bg-indigo-950 p-6 sm:p-8 rounded-3xl border border-indigo-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold uppercase border border-indigo-500/40 mb-2">
              <Scale className="w-4 h-4 text-indigo-300" /> Statutory POSH Inquiry Metrics
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">POSH Compliance & Anonymized Trends</h2>
            <p className="text-xs text-indigo-200 mt-1 max-w-xl">
              Confidential statutory metrics, inquiry velocity tracking, and institutional POSH compliance scores.
            </p>
          </div>
          <div className="bg-indigo-900 p-4 rounded-2xl border border-indigo-800 text-xs font-bold text-emerald-400">
            Mandatory Inquiry SLA: 90 Days
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TiltCard>
            <div className="bg-slate-900 p-6 rounded-3xl border border-indigo-900 space-y-2">
              <div className="flex items-center justify-between text-xs text-indigo-300 font-bold">
                <span>ICC Inquiry Velocity</span>
                <Clock className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-white">12 <span className="text-xl text-indigo-300">Days</span></div>
              <div className="text-xs text-emerald-400 font-bold">Well within 90-Day Mandate</div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="bg-slate-900 p-6 rounded-3xl border border-indigo-900 space-y-2">
              <div className="flex items-center justify-between text-xs text-indigo-300 font-bold">
                <span>Statutory POSH Compliance</span>
                <Scale className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-emerald-400">100%</div>
              <div className="text-xs text-indigo-200 font-bold">DPDP Act 2023 Shielded</div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="bg-slate-900 p-6 rounded-3xl border border-indigo-900 space-y-2">
              <div className="flex items-center justify-between text-xs text-indigo-300 font-bold">
                <span>Anonymous Filing Ratio</span>
                <Shield className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-white">78%</div>
              <div className="text-xs text-indigo-200">Identity Protection Active</div>
            </div>
          </TiltCard>
        </div>
      </div>
    );
  }

  // --- ADMIN EXECUTIVE ANALYTICS ---
  if (role === 'admin' || role === 'superadmin') {
    return (
      <div className="space-y-8 font-sans text-sand-100">
        <div className="bg-espresso-950 p-6 sm:p-8 rounded-3xl border border-espresso-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-bold uppercase border border-terracotta-500/40 mb-2">
              <Cpu className="w-4 h-4 text-terracotta-400" /> Executive Prevention AI Analytics
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">Executive Campus Safety Index & ROI</h2>
            <p className="text-xs text-sand-300 mt-1 max-w-xl">
              High-density executive metrics, infrastructure remediation SLA velocity, and capital safety investment ROI.
            </p>
          </div>
          <div className="bg-espresso-900 p-4 rounded-2xl border border-espresso-800 text-xs font-mono font-bold text-terracotta-400">
            Overall Safety Index: 94/100
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TiltCard>
            <div className="bg-espresso-900 p-6 rounded-3xl border border-espresso-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-sand-400 font-bold">
                <span>Estates Resolution MTTR</span>
                <Clock className="w-4 h-4 text-terracotta-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-white">1.8 <span className="text-xl text-sand-400">Hours</span></div>
              <div className="text-xs text-emerald-400 font-bold">34% Faster than SLA Mandate</div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="bg-espresso-900 p-6 rounded-3xl border border-espresso-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-sand-400 font-bold">
                <span>Remediation Fund Allocated</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-emerald-400">₹1.85L</div>
              <div className="text-xs text-sand-300">Capital Safety Upgrades</div>
            </div>
          </TiltCard>

          <TiltCard>
            <div className="bg-espresso-900 p-6 rounded-3xl border border-espresso-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-sand-400 font-bold">
                <span>SLA Resolution Rate</span>
                <TrendingUp className="w-4 h-4 text-terracotta-400" />
              </div>
              <div className="font-serif font-bold text-4xl text-white">98.4%</div>
              <div className="text-xs text-emerald-400 font-bold">+1.2% this quarter</div>
            </div>
          </TiltCard>
        </div>
      </div>
    );
  }

  // DEFAULT STUDENT VIEW
  return (
    <div className="space-y-8 font-sans">
      {/* Executive Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <TiltCard>
          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-2">
            <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold">
              <span>Avg Resolution Velocity</span>
              <Clock className="w-4 h-4 text-terracotta-500" />
            </div>
            <div className="font-serif font-bold text-4xl text-espresso-900">1.8 <span className="text-xl text-espresso-400">Hours</span></div>
            <div className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <ArrowDown className="w-3.5 h-3.5" /> 34% Faster than SLA Mandate
            </div>
          </div>
        </TiltCard>

        <TiltCard>
          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-2">
            <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold">
              <span>SLA Compliance Rate</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-serif font-bold text-4xl text-espresso-900">98.4%</div>
            <div className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <ArrowUp className="w-3.5 h-3.5" /> +1.2% this quarter
            </div>
          </div>
        </TiltCard>

        <TiltCard>
          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-2">
            <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold">
              <span>Preventive Patrol Efficacy</span>
              <Shield className="w-4 h-4 text-terracotta-500" />
            </div>
            <div className="font-serif font-bold text-4xl text-espresso-900">92%</div>
            <div className="text-xs text-espresso-500 font-medium">Recidivism Rate: 0.02%</div>
          </div>
        </TiltCard>
      </div>

      {/* Category Breakdown & Animated Peak Hours Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-terracotta-500" /> Category Breakdown
          </h3>

          <div className="space-y-3">
            {categoryBreakdown.map((item, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex justify-between font-semibold text-espresso-800">
                  <span>{item.label}</span>
                  <span className="font-mono text-terracotta-600">{item.count} cases ({item.pct}%)</span>
                </div>
                <div className="w-full h-3 bg-sand-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all duration-700`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Risk Hours Matrix */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-terracotta-500" /> Peak Hour Risk Distribution
          </h3>

          <div className="space-y-3">
            {peakRiskHours.map((ph, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex justify-between font-semibold text-espresso-800">
                  <span>{ph.hour}</span>
                  <span className="font-mono text-terracotta-600">{ph.incidents} Incidents ({ph.risk})</span>
                </div>
                <div className="w-full h-3 bg-sand-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${ph.risk === 'Critical' ? 'bg-crimson-500' : ph.risk === 'High' ? 'bg-ochre-500' : 'bg-emerald-500'} rounded-full transition-all duration-700`}
                    style={{ width: `${ph.bar}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

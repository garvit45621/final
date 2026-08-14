import React from 'react';
import { BarChart3, TrendingUp, Shield, Clock, Map, PieChart, ArrowDown, ArrowUp } from 'lucide-react';
import { TiltCard } from '../motion/TiltCard';

export const SafetyAnalyticsHub: React.FC = () => {
  const categoryBreakdown = [
    { label: 'Unsafe Infrastructure / Dark Spot', count: 42, pct: 35, color: 'bg-terracotta-500' },
    { label: 'Sexual Harassment / POSH', count: 28, pct: 23, color: 'bg-crimson-500' },
    { label: 'Stalking & Following', count: 21, pct: 17, color: 'bg-ochre-500' },
    { label: 'Cyber Harassment / Threats', count: 18, pct: 15, color: 'bg-espresso-700' },
    { label: 'Bullying & Ragging', count: 11, pct: 10, color: 'bg-emerald-500' },
  ];

  const peakRiskHours = [
    { hour: '18:00 - 20:00', risk: 'Medium', incidents: 14, bar: 45 },
    { hour: '20:00 - 22:00', risk: 'High', incidents: 38, bar: 90 },
    { hour: '22:00 - 00:00', risk: 'Critical', incidents: 42, bar: 100 },
    { hour: '00:00 - 02:00', risk: 'High', incidents: 24, bar: 65 },
    { hour: '02:00 - 06:00', risk: 'Low', incidents: 6, bar: 20 },
  ];

  return (
    <div className="space-y-8">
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
                  <span
                    className={`font-bold px-2 py-0.5 rounded ${
                      ph.risk === 'Critical'
                        ? 'bg-crimson-100 text-crimson-700'
                        : ph.risk === 'High'
                        ? 'bg-ochre-100 text-ochre-800'
                        : 'bg-sand-100 text-espresso-700'
                    }`}
                  >
                    {ph.incidents} Incidents ({ph.risk})
                  </span>
                </div>
                <div className="w-full h-3 bg-sand-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      ph.risk === 'Critical' ? 'bg-crimson-500' : ph.risk === 'High' ? 'bg-ochre-500' : 'bg-terracotta-500'
                    }`}
                    style={{ width: `${ph.bar}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Before/After Preventive Measure Impact Evaluation */}
      <div className="bg-sand-200 p-6 md:p-8 rounded-3xl border border-sand-300 shadow-warm-md space-y-6">
        <h3 className="font-serif text-2xl font-bold text-espresso-900">Preventive Measure Impact Evaluation (Before vs After)</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-crimson-600">Before Intervention</div>
            <div className="font-serif text-lg font-bold text-espresso-900">North Library Pathway (July 2026)</div>
            <ul className="text-xs text-espresso-600 space-y-1.5 list-disc list-inside">
              <li>14 Incident Reports logged in 30 days</li>
              <li>Average QRT Arrival: 8.5 Minutes</li>
              <li>Student Safety Perception Score: 38/100</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">After Solar Patrol & Light Installation</div>
            <div className="font-serif text-lg font-bold text-espresso-900">North Library Pathway (Aug 2026)</div>
            <ul className="text-xs text-espresso-600 space-y-1.5 list-disc list-inside">
              <li>01 Incident Report logged in 30 days (-93% drop)</li>
              <li>Average QRT Arrival: 1.5 Minutes (-82% speedup)</li>
              <li>Student Safety Perception Score: 94/100 (+147% boost)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

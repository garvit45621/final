import React, { useState, useEffect } from 'react';
import { LightbulbOff, EyeOff, Lock, AlertTriangle, ThumbsUp, Send, CheckCircle2, MapPin, Wrench } from 'lucide-react';
import { apiReportDarkSpot, apiFetchDarkSpots } from '../../api/client';

export const InfrastructureSpotReporter: React.FC = () => {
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

  useEffect(() => {
    async function loadDarkSpots() {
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
    }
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
      status: 'Auto-Routed to Campus Maintenance',
      assignedTeam: 'Estate & Infrastructure Dispatch',
      severity: 'medium',
      date: 'Just now',
    };

    try {
      await apiReportDarkSpot({
        title: newTitle,
        location: newLocation,
        lumens: 15,
        severity: 'High',
        description: `Dark spot reported under category: ${newCategory}`,
      });
    } catch (err) {
      console.warn('[DARK SPOT API]', err);
    }

    setHazards([newItem, ...hazards]);
    setNewTitle('');
    setNewLocation('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-sand-200 p-6 md:p-8 rounded-3xl border border-sand-300 shadow-warm-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-terracotta-600">Infrastructure Safety</span>
          <h2 className="font-serif text-3xl font-bold text-espresso-900 mt-1">Dark Spot & Hazard Reporter</h2>
          <p className="text-xs md:text-sm text-espresso-700 mt-1 max-w-xl">
            Spot a unlit pathway, broken camera, or faulty door lock? Community upvotes automatically escalate maintenance routing priorities.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-sand-300 shadow-warm-sm">
          <div className="w-10 h-10 rounded-xl bg-terracotta-100 text-terracotta-600 flex items-center justify-center font-serif font-bold text-lg">
            {hazards.reduce((acc, curr) => acc + curr.upvotes, 0)}
          </div>
          <div className="text-xs">
            <div className="font-bold text-espresso-900">Total Community Verifications</div>
            <div className="text-espresso-500">Accelerating campus fixes</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form: Submit New Dark Spot / Hazard */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-md h-fit space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-terracotta-500" />
            <h3 className="font-serif text-xl font-bold text-espresso-900">Report Campus Hazard</h3>
          </div>

          {showSuccess && (
            <div className="p-3 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Hazard logged & auto-routed to Estate Office!
            </div>
          )}

          <form onSubmit={handleAddHazard} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-espresso-800 block mb-1">Hazard Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
              >
                <option value="Broken Lights">Broken Street Lights / Dark Area</option>
                <option value="Broken CCTV / Vision Block">Broken CCTV / Vision Block</option>
                <option value="Broken Locks">Broken Door / Window Locks</option>
                <option value="Unsafe Transport">Unsafe Transport / Shuttle Stop</option>
                <option value="Isolated Area">Isolated / Unmonitored Spot</option>
                <option value="Overgrown Vegetation">Overgrown Foliage / Bush</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-espresso-800 block mb-1">Hazard Headline</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. 3 lights out along South Pathway"
                className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
                required
              />
            </div>

            <div>
              <label className="font-bold text-espresso-800 block mb-1">Campus Location</label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="e.g. Behind Hostel 2 Annex"
                className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-terracotta-500 text-white font-bold rounded-xl hover:bg-terracotta-600 transition-colors shadow-warm-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Submit & Auto-Route Hazard
            </button>
          </form>
        </div>

        {/* Live List of Reported Hazards with Upvoting */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-serif text-xl font-bold text-espresso-900">Active Dark Spots & Community Upvotes</h3>

          <div className="space-y-4">
            {hazards.map((h) => (
              <div
                key={h.id}
                className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm flex flex-col md:flex-row items-start justify-between gap-4 transition-all hover:border-terracotta-300"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-terracotta-600">{h.id}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sand-100 text-espresso-700">
                      {h.category}
                    </span>
                    <span className="text-[10px] text-espresso-400 font-mono">{h.date}</span>
                  </div>

                  <h4 className="font-serif text-lg font-bold text-espresso-900">{h.title}</h4>
                  <div className="text-xs text-espresso-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-terracotta-500" /> {h.location}
                  </div>

                  <div className="pt-2 text-xs text-espresso-500 flex items-center gap-4 border-t border-sand-100">
                    <span>
                      Routed to: <strong className="text-espresso-800">{h.assignedTeam}</strong>
                    </span>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      ✓ {h.status}
                    </span>
                  </div>
                </div>

                {/* Community Upvote Button */}
                <div className="flex flex-col items-center justify-center shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-sand-200">
                  <button
                    onClick={() => toggleUpvote(h.id)}
                    className={`flex md:flex-col items-center gap-2 px-4 py-2.5 md:py-3 rounded-2xl border transition-all ${
                      h.userVoted
                        ? 'bg-terracotta-500 text-white border-terracotta-600 shadow-warm-sm'
                        : 'bg-sand-50 text-espresso-800 border-sand-300 hover:bg-sand-100'
                    }`}
                  >
                    <ThumbsUp className={`w-4 h-4 ${h.userVoted ? 'fill-white' : ''}`} />
                    <span className="font-bold text-xs">{h.upvotes} Verifications</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

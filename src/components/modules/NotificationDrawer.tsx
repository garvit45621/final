import React from 'react';
import { Bell, Radio, AlertTriangle, CheckCircle2, Shield, X, Clock } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const notifications = [
    {
      id: 'n-1',
      title: 'QRT Patrol Dispatched at Library Gate',
      time: '5 mins ago',
      type: 'dispatch',
      read: false,
      desc: 'Officer Vikram S. assigned to high-lumen evening patrol.',
    },
    {
      id: 'n-2',
      title: 'Incident #CASE-8941 AI Score Updated',
      time: '45 mins ago',
      type: 'ai',
      read: false,
      desc: 'Risk score elevated to 78 (High Severity) based on darkness factor.',
    },
    {
      id: 'n-3',
      title: 'POSH Committee Encrypted Note Logged',
      time: '3 hours ago',
      type: 'posh',
      read: true,
      desc: 'Dr. Sunita Deshmukh logged statutory notice update.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-espresso-900/40 backdrop-blur-xs">
      <div className="w-full max-w-sm bg-white h-full p-6 border-l border-sand-300 shadow-warm-lg flex flex-col justify-between animate-in slide-in-from-right duration-300">
        <div>
          <div className="flex items-center justify-between border-b border-sand-200 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-terracotta-500" />
              <h3 className="font-serif text-xl font-bold text-espresso-900">Notifications Stream</h3>
            </div>
            <button onClick={onClose} className="text-espresso-400 hover:text-espresso-900 font-bold">
              ✕
            </button>
          </div>

          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border text-xs space-y-1 transition-colors ${
                  !n.read ? 'bg-terracotta-50/50 border-terracotta-200' : 'bg-sand-50 border-sand-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-espresso-900">{n.title}</span>
                  <span className="font-mono text-[10px] text-espresso-400">{n.time}</span>
                </div>
                <p className="text-espresso-600 leading-snug">{n.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-espresso-900 text-white rounded-xl text-xs font-bold hover:bg-terracotta-600 transition-colors"
        >
          Close Drawer
        </button>
      </div>
    </div>
  );
};

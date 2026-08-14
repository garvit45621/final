import React from 'react';
import { User, Shield, Users, Building, Sparkles, Globe } from 'lucide-react';

import { Language, SUPPORTED_LANGUAGES } from '../../context/LanguageContext';

export type UserRole = 'student' | 'officer' | 'posh' | 'admin' | 'superadmin';
export type { Language };

interface RoleSimulatorBarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currentLang: Language;
  onLangChange: (lang: Language) => void;
}

export const RoleSimulatorBar: React.FC<RoleSimulatorBarProps> = ({
  currentRole,
  onRoleChange,
  currentLang,
  onLangChange,
}) => {
  const roles: { id: UserRole; label: string; icon: any }[] = [
    { id: 'student', label: 'Student', icon: User },
    { id: 'officer', label: 'Security QRT', icon: Shield },
    { id: 'posh', label: 'POSH / ICC Lead', icon: Users },
    { id: 'admin', label: 'Admin', icon: Building },
    { id: 'superadmin', label: 'Super Admin', icon: Sparkles },
  ];

  const languages = SUPPORTED_LANGUAGES;

  return (
    <div className="w-full bg-espresso-900 text-sand-100 py-2 px-4 shadow-warm-md sticky top-0 z-40 border-b border-espresso-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Role Simulator Selector */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sand-400 uppercase tracking-widest text-[10px] hidden sm:inline">
            Role Simulator:
          </span>
          <div className="flex items-center gap-1 bg-espresso-800 p-1 rounded-xl border border-espresso-700">
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onRoleChange(r.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors font-medium ${
                    isActive
                      ? 'bg-terracotta-500 text-white font-bold shadow-sm'
                      : 'text-sand-300 hover:text-white hover:bg-espresso-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-terracotta-400" />
          <select
            value={currentLang}
            onChange={(e) => onLangChange(e.target.value as Language)}
            className="bg-espresso-800 border border-espresso-700 text-sand-100 rounded-lg px-2.5 py-1 font-medium focus:outline-none focus:ring-1 focus:ring-terracotta-400 cursor-pointer text-xs"
          >
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.native} ({l.label})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { NotesSection } from '../../components/myspace/NotesSection';
import { PromisesSection } from '../../components/myspace/PromisesSection';
import { FutureDreamsSection } from '../../components/myspace/FutureDreamsSection';
import {
  FileText,
  Shield,
  Compass,
  Sparkles,
  Lock,
} from 'lucide-react';

type MySpaceTab = 'notes' | 'promises' | 'dreams';

export const MySpacePage: React.FC = () => {
  const { firebaseUser, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<MySpaceTab>('notes');

  const userId = firebaseUser?.uid;

  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white">Sign In Required</h2>
          <p className="text-xs text-slate-400 max-w-sm">
            Please log in to access your personal My Space sanctuary, notes, promises, and future vision.
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      id: 'notes' as MySpaceTab,
      label: 'Quick Notes',
      icon: FileText,
      description: 'Capture thoughts & insights',
    },
    {
      id: 'promises' as MySpaceTab,
      label: 'My Promises',
      icon: Shield,
      description: 'Sacred self-commitments',
    },
    {
      id: 'dreams' as MySpaceTab,
      label: 'Future Dreams',
      icon: Compass,
      description: 'Vision board & roadmap',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#060b19] via-[#050813] to-[#0a1226] border border-cyan-500/20 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_4px_40px_rgba(0,0,0,0.6)]">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono font-medium shadow-[0_0_12px_rgba(34,211,238,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>INNER SANCTUARY</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              My Space
            </h1>

            <p className="text-sm sm:text-base text-cyan-200/90 font-medium tracking-wide">
              Your thoughts. Your promises. Your future.
            </p>

            <p className="text-xs text-slate-400 leading-relaxed pt-1">
              An intimate private haven for the winter warrior. Note down raw reflections, anchor unbreakable commitments, and chart the horizons of who you will become.
            </p>
          </div>

          {/* Sub-tab Navigation Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap p-1.5 rounded-2xl bg-[#04060d]/80 border border-cyan-500/20 backdrop-blur-md shrink-0 gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/25 to-cyan-400/15 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.25)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-cyan-400' : 'text-slate-500'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="transition-all duration-200">
        {activeTab === 'notes' && <NotesSection userId={userId} />}
        {activeTab === 'promises' && <PromisesSection userId={userId} />}
        {activeTab === 'dreams' && <FutureDreamsSection userId={userId} />}
      </div>
    </div>
  );
};

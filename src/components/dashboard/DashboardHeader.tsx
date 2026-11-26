import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { Sparkles, Calendar, User as UserIcon } from 'lucide-react';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { getTimeBasedGreeting } from '../../utils/dateUtils';
import { AvatarDisplay } from '../common/AvatarDisplay';

interface DashboardHeaderProps {
  onOpenProfile?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onOpenProfile }) => {
  const { profile } = useAuth();
  const { totalXp, overallStreak } = useArcData();
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  // Periodically check local time so greeting automatically transitions when crossing boundary hours
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 15000);

    return () => clearInterval(timer);
  }, []);

  const motivationalQuotes = [
    'Your future self is watching what you do today.',
    'Discipline now. Become unstoppable later.',
    'While the world sleeps, the arc is forged.',
    'The cold wind does not bend the steel; it tempers it.',
    'No excuses. No negotiations with weakness.',
  ];

  const greeting = getTimeBasedGreeting(currentTime);

  // Format date: "Sunday, October 4, 2026"
  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const userName = profile?.name || 'Warrior';

  const handleNextQuote = () => {
    setCurrentQuoteIndex((prev) => (prev + 1) % motivationalQuotes.length);
  };

  return (
    <header className="py-6 px-4 sm:px-6 lg:px-8 border-b border-cyan-500/10 bg-[#060a14]/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Greeting & Date */}
        <div>
          <div className="flex items-center gap-2 text-xs font-mono-nums text-cyan-400 mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {greeting}, <span className="text-cyan-300">{userName}</span>
          </h1>

          <div
            onClick={handleNextQuote}
            className="group cursor-pointer inline-flex items-center gap-2 mt-2 text-xs sm:text-sm text-slate-300 hover:text-cyan-200 transition-colors"
            title="Click to cycle motivational message"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0 group-hover:rotate-12 transition-transform" />
            <span className="italic font-medium">
              &ldquo;{motivationalQuotes[currentQuoteIndex]}&rdquo;
            </span>
          </div>
        </div>

        {/* Right User Avatar Badge & Install Button */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <PWAInstallButton variant="compact" />

          <button
            onClick={onOpenProfile}
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-900/80 border border-cyan-500/20 hover:border-cyan-400/50 transition-all text-left group min-h-[44px]"
          >
            <AvatarDisplay
              avatarId={profile?.avatarId}
              photoURL={profile?.photoURL}
              name={userName}
              size="sm"
              className="w-9 h-9 rounded-full"
            />
            <div className="hidden sm:block">
              <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                {userName}
              </div>
              <div className="text-[10px] font-mono-nums text-slate-400">
                {totalXp.toLocaleString()} XP · {overallStreak}d Streak
              </div>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};

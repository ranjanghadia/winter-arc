import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { unlockAlarmAudio } from '../../utils/alarmService';
import { DashboardHeader } from './DashboardHeader';
import { ProfileModal } from './ProfileModal';
import { HabitModal } from '../habits/HabitModal';
import { GoalModal } from '../goals/GoalModal';
import { TaskModal } from '../tasks/TaskModal';
import { StudyLogModal } from '../study/StudyLogModal';
import { CodingModal } from '../coding/CodingModal';
import { WorkoutModal } from '../fitness/WorkoutModal';
import { JournalModal } from '../journal/JournalModal';
import { StreakFreezeModal } from '../progress/StreakFreezeModal';
import { LevelUpModal } from '../progress/LevelUpModal';
import { ToastContainer } from '../common/ToastContainer';
import { AvatarDisplay } from '../common/AvatarDisplay';
import { useArcData } from '../../context/ArcDataContext';
import {
  LayoutDashboard,
  Target,
  Flame,
  CheckSquare,
  TrendingUp,
  Calendar,
  Code2,
  Dumbbell,
  BookOpen,
  PenTool,
  Settings,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Snowflake,
  MoreHorizontal,
  Clock,
  Sparkles,
  BellRing,
  Newspaper,
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { firebaseUser, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const {
    isTimerRunning,
    timerSecondsElapsed,
    timerMode,
    timerTargetMinutes,
    timerSecondsRemaining,
    timerSubject,
    isAlarmRinging,
    dismissAlarm,
  } = useArcData();

  // Unlock Web Audio on first user interaction anywhere in the dashboard
  // so scheduled Calendar Reminders and Study Timers can play sound alerts reliably.
  useEffect(() => {
    const unlock = () => unlockAlarmAudio();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Goals', path: '/goals', icon: Target },
    { name: 'Habits', path: '/habits', icon: Flame },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Progress', path: '/progress', icon: TrendingUp },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Coding', path: '/coding', icon: Code2 },
    { name: 'Fitness', path: '/fitness', icon: Dumbbell },
    { name: 'Study', path: '/study', icon: BookOpen },
    { name: 'Daily Brief', path: '/daily-brief', icon: Newspaper },
    { name: 'Journal', path: '/journal', icon: PenTool },
    { name: 'My Space', path: '/my-space', icon: Sparkles },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  // Primary items for mobile bottom nav bar
  const mobileBottomNavItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Habits', path: '/habits', icon: Flame },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Progress', path: '/progress', icon: TrendingUp },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const userName = profile?.name || 'Warrior';

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col md:flex-row relative">
      {/* 1. Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-[#060a16]/90 border-r border-cyan-500/10 backdrop-blur-xl shrink-0 h-screen sticky top-0 z-30">
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-cyan-500/10">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 font-extrabold text-sm shadow-[0_0_12px_rgba(34,211,238,0.25)] group-hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all">
              ❄
            </div>
            <span className="font-extrabold tracking-wider text-white text-base">
              WINTER ARC
            </span>
          </NavLink>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.15)] font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-slate-400'
                  }`}
                />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Profile & Logout */}
        <div className="p-4 border-t border-cyan-500/10 bg-[#050914]/80 space-y-2">
          {/* Profile Button */}
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 text-left transition-all group"
          >
            <AvatarDisplay
              avatarId={profile?.avatarId}
              photoURL={profile?.photoURL}
              name={userName}
              size="xs"
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate group-hover:text-cyan-300 transition-colors">
                {userName}
              </div>
              <div className="text-[10px] text-slate-400 font-mono-nums truncate">
                Arc Profile Settings
              </div>
            </div>
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-950/20 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. Mobile Drawer / Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative w-72 bg-[#060a16] border-r border-cyan-500/20 h-full p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 text-sm">
                    ❄
                  </div>
                  <span className="font-extrabold text-white">WINTER ARC</span>
                </div>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="py-6 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-cyan-400" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <button
                onClick={() => {
                  setIsMobileSidebarOpen(false);
                  setIsProfileModalOpen(true);
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left"
              >
                <UserIcon className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-medium text-white">{userName} (Profile)</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs text-rose-400 hover:text-rose-300"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Body Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        {/* Top Header */}
        <DashboardHeader onOpenProfile={() => setIsProfileModalOpen(true)} />

        {/* Mobile Top Bar with Drawer Trigger */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#060a16] border-b border-cyan-500/10">
          <div className="flex items-center gap-2">
            <Snowflake className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono-nums font-bold text-white uppercase tracking-wider">
              {navItems.find((i) => i.path === location.pathname)?.name || 'Protocol'}
            </span>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 text-xs font-mono-nums"
          >
            <Menu className="w-4 h-4 text-cyan-400" />
            <span>Menu</span>
          </button>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* 4. Mobile Bottom Navigation Bar */}
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#060a16]/95 border-t border-cyan-500/15 backdrop-blur-xl px-2 py-1.5 flex items-center justify-around">
        {mobileBottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2.5 min-h-[44px] min-w-[48px] rounded-xl text-[10px] font-mono-nums transition-colors ${
                isActive
                  ? 'text-cyan-400 font-bold bg-cyan-950/40 border border-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
        {/* More trigger */}
        <button
          onClick={() => setIsMobileSidebarOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-1 px-2.5 min-h-[44px] min-w-[48px] rounded-xl text-[10px] font-mono-nums text-slate-400 hover:text-white"
        >
          <MoreHorizontal className="w-5 h-5 text-cyan-400 shrink-0" />
          <span>More</span>
        </button>
      </nav>

      {/* Floating Alarm Ringing Pill (dismissible from any page) */}
      {isAlarmRinging && (
        <button
          type="button"
          onClick={dismissAlarm}
          className="fixed top-3 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/95 hover:bg-rose-400 text-slate-950 font-black text-xs font-mono-nums shadow-[0_0_24px_rgba(244,63,94,0.6)] animate-bounce cursor-pointer"
        >
          <BellRing className="w-4 h-4 shrink-0" />
          <span>Timer Complete! Stop Alarm</span>
        </button>
      )}

      {/* Floating Active Study Timer Pill (persists across navigation) */}
      {isTimerRunning && !isAlarmRinging && location.pathname !== '/study' && (
        <NavLink
          to="/study"
          className="fixed top-3 right-4 z-50 flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#081226]/90 border border-cyan-400/50 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:scale-105 transition-all text-xs font-mono-nums"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-white font-bold">
            {timerMode === 'countdown'
              ? `${Math.floor(timerSecondsRemaining / 60)}:${String(timerSecondsRemaining % 60).padStart(2, '0')}`
              : `${Math.floor(timerSecondsElapsed / 60)}:${String(timerSecondsElapsed % 60).padStart(2, '0')}`}
          </span>
          <span className="text-[10px] text-cyan-300 hidden sm:inline">({timerSubject})</span>
        </NavLink>
      )}

      {/* Modals & Toasts */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
      <HabitModal />
      <GoalModal />
      <TaskModal />
      <StudyLogModal />
      <CodingModal />
      <WorkoutModal />
      <JournalModal />
      <StreakFreezeModal />
      <LevelUpModal />
      <ToastContainer />
    </div>
  );
};

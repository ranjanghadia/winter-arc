import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ArcDataProvider } from './context/ArcDataContext';
import { ThemeProvider } from './context/ThemeContext';
import { SnowBackground } from './components/SnowBackground';
import { NetworkStatusBanner } from './components/common/NetworkStatusBanner';
import { useNotificationRunner } from './hooks/useNotificationRunner';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './components/dashboard/DashboardLayout';

// Eager landing page for instant first paint; lazy-load secondary & dashboard routes
import { LandingPage } from './pages/LandingPage';

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage })));

// Protected Dashboard Pages (Code-Split Chunks)
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const GoalsPage = lazy(() => import('./pages/dashboard/GoalsPage').then((m) => ({ default: m.GoalsPage })));
const HabitsPage = lazy(() => import('./pages/dashboard/HabitsPage').then((m) => ({ default: m.HabitsPage })));
const TasksPage = lazy(() => import('./pages/dashboard/TasksPage').then((m) => ({ default: m.TasksPage })));
const ProgressPage = lazy(() => import('./pages/dashboard/ProgressPage').then((m) => ({ default: m.ProgressPage })));
const CalendarPage = lazy(() => import('./pages/dashboard/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const CodingPage = lazy(() => import('./pages/dashboard/CodingPage').then((m) => ({ default: m.CodingPage })));
const FitnessPage = lazy(() => import('./pages/dashboard/FitnessPage').then((m) => ({ default: m.FitnessPage })));
const StudyPage = lazy(() => import('./pages/dashboard/StudyPage').then((m) => ({ default: m.StudyPage })));
const DailyBriefPage = lazy(() => import('./pages/dashboard/DailyBriefPage').then((m) => ({ default: m.DailyBriefPage })));
const JournalPage = lazy(() => import('./pages/dashboard/JournalPage').then((m) => ({ default: m.JournalPage })));
const MySpacePage = lazy(() => import('./pages/dashboard/MySpacePage').then((m) => ({ default: m.MySpacePage })));
const SettingsPage = lazy(() => import('./pages/dashboard/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const NotificationSettingsPage = lazy(() => import('./pages/dashboard/NotificationSettingsPage').then((m) => ({ default: m.NotificationSettingsPage })));

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-cyan-300">
    <div className="w-10 h-10 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
    <span className="text-xs font-mono-nums uppercase tracking-widest text-slate-400">
      Loading Protocol...
    </span>
  </div>
);

// Scroll to top helper on page navigation
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Notification runner component inside App
const NotificationManager: React.FC = () => {
  useNotificationRunner();
  return null;
};

// Layout wrapper for public pages with marketing Navbar & Footer
const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-[#050811] dark:bg-[#050811] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200 transition-colors">
      <Navbar />
      <main className="relative z-10 flex-grow">{children}</main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <ArcDataProvider>
            <div className="relative min-h-screen bg-[#050811] dark:bg-[#050811] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200 transition-colors">
              {/* Subtle Canvas Snow Particles */}
              <SnowBackground />
              <NetworkStatusBanner />
              <NotificationManager />
              <ScrollToTop />

            <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
            {/* Public Routes with Marketing Topbar and Footer */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <LandingPage />
                </PublicLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/features"
              element={
                <PublicLayout>
                  <FeaturesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PublicLayout>
                  <ForgotPasswordPage />
                </PublicLayout>
              }
            />

            {/* Auth Pages (redirect to /dashboard if already authenticated) */}
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <PublicLayout>
                    <LoginPage />
                  </PublicLayout>
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <PublicLayout>
                    <RegisterPage />
                  </PublicLayout>
                </PublicOnlyRoute>
              }
            />

            {/* Protected Routes (wrapped in ProtectedRoute and DashboardLayout) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DashboardPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/goals"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <GoalsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/habits"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <HabitsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <TasksPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/progress"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <ProgressPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendar"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <CalendarPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/achievements"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <ProgressPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/coding"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <CodingPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fitness"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <FitnessPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/study"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <StudyPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/daily-brief"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DailyBriefPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/journal"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <JournalPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-space"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MySpacePage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <SettingsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings/notifications"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <NotificationSettingsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route
              path="*"
              element={
                <PublicLayout>
                  <LandingPage />
                </PublicLayout>
              }
            />
          </Routes>
          </Suspense>
        </div>
        </ArcDataProvider>
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
  );
}

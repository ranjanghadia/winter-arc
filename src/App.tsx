import React, { useEffect } from 'react';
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

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AboutPage } from './pages/AboutPage';
import { FeaturesPage } from './pages/FeaturesPage';

// Protected Dashboard Pages
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { GoalsPage } from './pages/dashboard/GoalsPage';
import { HabitsPage } from './pages/dashboard/HabitsPage';
import { TasksPage } from './pages/dashboard/TasksPage';
import { ProgressPage } from './pages/dashboard/ProgressPage';
import { CalendarPage } from './pages/dashboard/CalendarPage';
import { CodingPage } from './pages/dashboard/CodingPage';
import { FitnessPage } from './pages/dashboard/FitnessPage';
import { StudyPage } from './pages/dashboard/StudyPage';
import { JournalPage } from './pages/dashboard/JournalPage';
import { MySpacePage } from './pages/dashboard/MySpacePage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { NotificationSettingsPage } from './pages/dashboard/NotificationSettingsPage';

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
        </div>
        </ArcDataProvider>
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
  );
}

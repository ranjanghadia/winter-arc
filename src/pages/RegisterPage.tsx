import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { AvatarSelector } from '../components/auth/AvatarSelector';
import {
  WINTER_ARC_AVATARS,
  AvatarItem,
  DEFAULT_AVATAR_ID,
  getAvatarById,
} from '../config/avatarConfig';
import {
  User,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle,
  Flame,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { getTodayDateString, addCalendarDays } from '../utils/dateUtils';

export const RegisterPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(DEFAULT_AVATAR_ID);

  const todayStr = getTodayDateString();
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(addCalendarDays(todayStr, 89));

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setError(null);
    setIsGoogleSubmitting(true);
    const res = await loginWithGoogle();
    setIsGoogleSubmitting(false);

    if (res.success) {
      setSuccessMsg('Authenticated via Google. Initializing your Arc Dashboard...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 600);
    } else {
      setError(res.error || 'Failed to authenticate with Google.');
    }
  };

  // Step 1 Validation -> Proceed to Step 2 (Avatar Selection)
  const handleProceedToAvatar = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide your name or warrior callsign.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setCurrentStep(2);
  };

  // Step 2 Submission (with selected or skipped avatar)
  const handleFinalizeRegistration = async (avatarIdToUse: string) => {
    setError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    const chosenAvatar = getAvatarById(avatarIdToUse);

    const res = await register(name, email, password, {
      avatarId: chosenAvatar.id,
      photoURL: chosenAvatar.imageUrl,
      startDate,
      endDate,
    });
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(`Welcome, ${name.trim()}! Your Winter Arc journey begins now.`);
      setTimeout(() => {
        navigate('/dashboard');
      }, 700);
    } else {
      setError(res.error || 'Failed to initialize account.');
    }
  };

  return (
    <div className={`min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-3 sm:px-6 lg:px-8 relative ${
      currentStep === 2 ? 'max-w-[1720px] 2xl:max-w-[1840px] mx-auto w-full' : ''
    }`}>
      {/* Cold ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-cyan-600/10 blur-[140px] rounded-full -z-10"
      />

      {currentStep === 1 ? (
        <div className="w-full max-w-lg animate-in fade-in duration-300">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 mb-4 shadow-[0_0_20px_rgba(34,211,238,0.25)]">
              <Flame className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Create <span className="text-cyan-400">Account</span>
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Step 1 of 2: Set your warrior credentials and initial arc timeline.
            </p>

            {/* Stepper Dots */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="h-2 w-8 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.7)]" />
              <div className="h-2 w-2 rounded-full bg-slate-700" />
            </div>
          </div>

          <GlassCard variant="prominent" className="p-8 border-cyan-500/20">
            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleProceedToAvatar} className="space-y-4">
              {/* Name Field */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono-nums"
                >
                  Full Name / Callsign
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Marcus Vance"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono-nums"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="warrior@winterarc.com"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="register-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono-nums"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="register-password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      required
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono-nums"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter"
                      required
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Arc Start Date */}
              <div className="pt-2">
                <label className="block text-[11px] font-mono-nums uppercase text-slate-400 mb-1.5">
                  Challenge Start Date (90 Days)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                  </div>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setEndDate(addCalendarDays(e.target.value, 89));
                    }}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white text-xs font-mono-nums focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                </div>
              </div>

              {/* Next Step Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] cursor-pointer active:scale-95"
                >
                  <span>CHOOSE PROFILE AVATAR</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </button>
              </div>
            </form>

            {/* Divider */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <span className="relative bg-[#0b1220] px-3 text-xs text-slate-500 font-mono-nums uppercase">
                Or enlist with
              </span>
            </div>

            {/* Google SSO Button */}
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              isLoading={isGoogleSubmitting}
              onClick={handleGoogleLogin}
              icon={
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              }
            >
              Continue with Google
            </Button>

            {/* Already have an account link */}
            <div className="mt-8 text-center text-xs text-slate-400">
              <span>Already enlisted in the Arc? </span>
              <Link
                to="/login"
                className="font-semibold text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
              >
                Login here
              </Link>
            </div>
          </GlassCard>
        </div>
      ) : (
        /* Step 2: Motivational Profile-Avatar Selection Step */
        <div className="w-full animate-in fade-in duration-300">
          {error && (
            <div className="max-w-md mx-auto mb-4 p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="max-w-md mx-auto mb-4 p-3.5 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs sm:text-sm flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <AvatarSelector
            selectedAvatarId={selectedAvatarId}
            onSelectAvatar={(avatarId) => {
              setSelectedAvatarId(avatarId);
            }}
            onBack={() => setCurrentStep(1)}
            onSkip={() => handleFinalizeRegistration(DEFAULT_AVATAR_ID)}
            onContinue={() => handleFinalizeRegistration(selectedAvatarId)}
            isSubmitting={isSubmitting}
            stepIndicator={{ current: 2, total: 3 }}
          />
        </div>
      )}
    </div>
  );
};

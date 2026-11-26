import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { X, Check, Calendar, User, Mail, Shield, CheckCircle2, AlertCircle, RefreshCw, Send, Sparkles } from 'lucide-react';
import { AvatarDisplay } from '../common/AvatarDisplay';
import { AvatarPickerModal } from '../common/AvatarPickerModal';
import { getAvatarById } from '../../config/avatarConfig';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { firebaseUser, profile, updateUserArcProfile, sendVerificationEmail, reloadUser } = useAuth();

  const [name, setName] = useState(profile?.name || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [avatarId, setAvatarId] = useState(profile?.avatarId || 'white-tiger');
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const [startDate, setStartDate] = useState(profile?.startDate || '2026-10-01');
  const [endDate, setEndDate] = useState(profile?.endDate || '2026-12-30');
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentAvatar = getAvatarById(avatarId || photoURL);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    const res = await updateUserArcProfile({
      name: name.trim(),
      photoURL,
      avatarId,
      startDate,
      endDate,
    });

    setIsSaving(false);
    if (res.success) {
      setMessage('Profile and Arc timeframe updated securely.');
      setTimeout(() => {
        onClose();
      }, 700);
    } else {
      setMessage(res.error || 'Failed to update profile.');
    }
  };

  const handleSendVerification = async () => {
    setIsSendingVerification(true);
    setVerificationFeedback(null);
    const res = await sendVerificationEmail();
    setIsSendingVerification(false);
    setVerificationFeedback(res.message);
  };

  const handleRefreshVerification = async () => {
    setIsReloading(true);
    setVerificationFeedback(null);
    await reloadUser();
    setIsReloading(false);
    setVerificationFeedback('Auth status refreshed.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-lg">
        <GlassCard variant="prominent" className="p-6 sm:p-8 border-cyan-500/25 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Winter Arc Profile
              </h2>
              <div className="text-xs text-slate-400">
                Personal credentials & seasonal cadence
              </div>
            </div>
          </div>

          {message && (
            <div className="mb-4 p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-cyan-400" />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Motivational Avatar Selector */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-2">
                Active Spartan Avatar
              </label>
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/30 transition-all">
                <div className="flex items-center gap-3.5">
                  <AvatarDisplay
                    avatarId={avatarId}
                    photoURL={photoURL}
                    name={name}
                    size="lg"
                  />
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{currentAvatar.name}</span>
                      <span className="text-[10px] font-mono-nums px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                        {currentAvatar.trait}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Winter Arc Motivational Character
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAvatarPickerOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-cyan-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Change Avatar</span>
                </button>
              </div>

              <AvatarPickerModal
                isOpen={isAvatarPickerOpen}
                currentAvatarId={avatarId}
                onClose={() => setIsAvatarPickerOpen(false)}
                onSelectAvatar={async (chosen) => {
                  setAvatarId(chosen.id);
                  setPhotoURL(chosen.imageUrl);
                  try {
                    await updateUserArcProfile({ avatarId: chosen.id, photoURL: chosen.imageUrl });
                  } catch {
                    // Handled gracefully
                  }
                }}
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Warrior Name / Callsign
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Email (Readonly) & Verification Status */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono-nums uppercase text-slate-400">
                  Email Address
                </label>
                {firebaseUser?.emailVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono-nums text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono-nums text-amber-400">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    Unverified
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <input
                  type="email"
                  value={profile?.email || firebaseUser?.email || ''}
                  disabled
                  className="w-full pl-9 pr-3 py-2 bg-slate-950/50 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed"
                />
              </div>

              {/* Email Verification Action Bar if unverified */}
              {!firebaseUser?.emailVerified && (
                <div className="mt-2 p-2.5 rounded-lg bg-amber-950/30 border border-amber-500/20 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-amber-300">
                      Verify your email address for account security.
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleSendVerification}
                        disabled={isSendingVerification}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-mono-nums border border-amber-500/30 transition-colors disabled:opacity-50"
                      >
                        <Send className="w-2.5 h-2.5" />
                        {isSendingVerification ? 'Sending...' : 'Send Link'}
                      </button>
                      <button
                        type="button"
                        onClick={handleRefreshVerification}
                        disabled={isReloading}
                        title="Check if email was verified"
                        className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3 h-3 ${isReloading ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>
                  {verificationFeedback && (
                    <div className="mt-1.5 text-[10px] text-amber-200 font-mono-nums">
                      {verificationFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Arc Dates */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[11px] font-mono-nums uppercase text-slate-300 mb-1">
                  Arc Start Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full pl-8 pr-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono-nums uppercase text-slate-300 mb-1">
                  Arc End Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    className="w-full pl-8 pr-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isSaving} icon={<Check className="w-3.5 h-3.5" />}>
                Save Changes
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};

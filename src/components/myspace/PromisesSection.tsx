import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Plus,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Edit2,
  Trash2,
  Calendar,
  Bell,
  MessageSquare,
  AlertCircle,
  X,
  HeartHandshake,
} from 'lucide-react';
import { MyPromise, PromiseStatus } from '../../types/mySpace';
import {
  subscribePromises,
  createPromise,
  updatePromise,
  deletePromise,
} from '../../firebase/mySpaceService';

interface PromisesSectionProps {
  userId: string;
}

export const PromisesSection: React.FC<PromisesSectionProps> = ({ userId }) => {
  const [promises, setPromises] = useState<MyPromise[]>([]);
  const [filterStatus, setFilterStatus] = useState<PromiseStatus | 'all'>('all');

  // Modal create/edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromise, setEditingPromise] = useState<MyPromise | null>(null);

  // Reflection modal
  const [reflectionModalPromise, setReflectionModalPromise] = useState<MyPromise | null>(null);
  const [reflectionInput, setReflectionInput] = useState('');

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reason, setReason] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [reminder, setReminder] = useState('');
  const [status, setStatus] = useState<PromiseStatus>('in_progress');

  // Real-time listener
  useEffect(() => {
    if (!userId) return;
    const unsub = subscribePromises(userId, setPromises);
    return () => unsub();
  }, [userId]);

  // Filtered list
  const filteredPromises = useMemo(() => {
    if (filterStatus === 'all') return promises;
    return promises.filter((p) => p.status === filterStatus);
  }, [promises, filterStatus]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: promises.length,
      kept: promises.filter((p) => p.status === 'kept').length,
      inProgress: promises.filter((p) => p.status === 'in_progress').length,
      notStarted: promises.filter((p) => p.status === 'not_started').length,
      broken: promises.filter((p) => p.status === 'broken').length,
    };
  }, [promises]);

  const handleOpenCreateModal = (suggestedTitle?: string) => {
    setEditingPromise(null);
    setTitle(suggestedTitle || '');
    setDescription('');
    setReason('');
    setTargetDate('');
    setReminder('');
    setStatus('in_progress');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: MyPromise) => {
    setEditingPromise(p);
    setTitle(p.title);
    setDescription(p.description || '');
    setReason(p.reason || '');
    setTargetDate(p.targetDate || '');
    setReminder(p.reminder || '');
    setStatus(p.status);
    setIsModalOpen(true);
  };

  const handleSavePromise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !title.trim()) return;

    if (editingPromise) {
      await updatePromise(userId, editingPromise.id, {
        title: title.trim(),
        description: description.trim(),
        reason: reason.trim(),
        targetDate: targetDate || undefined,
        reminder: reminder.trim() || undefined,
        status,
      });
    } else {
      await createPromise(userId, {
        title: title.trim(),
        description: description.trim(),
        reason: reason.trim(),
        targetDate: targetDate || undefined,
        reminder: reminder.trim() || undefined,
        status,
      });
    }

    setIsModalOpen(false);
  };

  const handleQuickStatusChange = async (p: MyPromise, newStatus: PromiseStatus) => {
    if (!userId) return;
    await updatePromise(userId, p.id, { status: newStatus });
    // If user marks as Kept or Broken, prompt for reflection
    if ((newStatus === 'kept' || newStatus === 'broken') && !p.reflection) {
      setReflectionModalPromise({ ...p, status: newStatus });
      setReflectionInput('');
    }
  };

  const handleSaveReflection = async () => {
    if (!userId || !reflectionModalPromise) return;
    await updatePromise(userId, reflectionModalPromise.id, {
      reflection: reflectionInput.trim(),
    });
    setReflectionModalPromise(null);
  };

  const handleRestartPromise = async (p: MyPromise) => {
    if (!userId) return;
    await updatePromise(userId, p.id, {
      status: 'in_progress',
      reflection: p.reflection
        ? `${p.reflection}\n\n[Recommitted on ${new Date().toLocaleDateString()}]: Fresh start with renewed clarity.`
        : `Recommitted on ${new Date().toLocaleDateString()} with renewed determination.`,
    });
  };

  const handleDeletePromise = async () => {
    if (!userId || !confirmDeleteId) return;
    await deletePromise(userId, confirmDeleteId);
    setConfirmDeleteId(null);
  };

  const promiseSuggestions = [
    'I will study consistently with deep focus.',
    'I will exercise and train with intensity.',
    'I will spend less time scrolling social media.',
    'I will wake up on time without snoozing.',
    'I will stay patient and disciplined on hard days.',
  ];

  const getStatusBadge = (s: PromiseStatus) => {
    switch (s) {
      case 'kept':
        return {
          label: 'Kept',
          color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30',
          icon: CheckCircle2,
        };
      case 'in_progress':
        return {
          label: 'In Progress',
          color: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30',
          icon: Sparkles,
        };
      case 'not_started':
        return {
          label: 'Not Started',
          color: 'text-slate-400 bg-slate-900/60 border-slate-700/60',
          icon: Clock,
        };
      case 'broken':
        return {
          label: 'Lesson Learned',
          color: 'text-amber-400 bg-amber-950/40 border-amber-500/30',
          icon: RotateCcw,
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Inspiration */}
      <div className="bg-[#060a16]/90 border border-cyan-500/15 rounded-2xl p-6 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white tracking-wide">Sacred Promises</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
              A promise to yourself is the highest form of self-respect. Set your commitments,
              record why they matter, and uphold your integrity through the frost.
            </p>
          </div>

          <button
            onClick={() => handleOpenCreateModal()}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Make a Promise</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-cyan-500/10">
          <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">
              Total Commitments
            </span>
            <span className="text-xl font-bold font-mono-nums text-white">{stats.total}</span>
          </div>
          <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
            <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider block">
              In Progress
            </span>
            <span className="text-xl font-bold font-mono-nums text-cyan-300">{stats.inProgress}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
            <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider block">
              Promises Kept
            </span>
            <span className="text-xl font-bold font-mono-nums text-emerald-300">{stats.kept}</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20">
            <span className="text-[10px] text-amber-400 font-mono uppercase tracking-wider block">
              Reset & Lessons
            </span>
            <span className="text-xl font-bold font-mono-nums text-amber-300">{stats.broken}</span>
          </div>
        </div>

        {/* Quick Suggestion Pills if few promises */}
        {promises.length < 3 && (
          <div className="mt-4 pt-4 border-t border-slate-800/60">
            <span className="text-[11px] text-slate-400 mb-2 block font-mono">
              Inspiration to get started:
            </span>
            <div className="flex flex-wrap gap-2">
              {promiseSuggestions.map((sug) => (
                <button
                  key={sug}
                  onClick={() => handleOpenCreateModal(sug)}
                  className="px-2.5 py-1 rounded-lg text-xs text-slate-300 bg-slate-900/80 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/30 transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-3 h-3 text-cyan-400" />
                  <span>{sug}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-xl transition-all ${
            filterStatus === 'all'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
          }`}
        >
          All ({stats.total})
        </button>
        <button
          onClick={() => setFilterStatus('in_progress')}
          className={`px-3 py-1.5 rounded-xl transition-all ${
            filterStatus === 'in_progress'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
          }`}
        >
          In Progress ({stats.inProgress})
        </button>
        <button
          onClick={() => setFilterStatus('kept')}
          className={`px-3 py-1.5 rounded-xl transition-all ${
            filterStatus === 'kept'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
              : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
          }`}
        >
          Kept ({stats.kept})
        </button>
        <button
          onClick={() => setFilterStatus('not_started')}
          className={`px-3 py-1.5 rounded-xl transition-all ${
            filterStatus === 'not_started'
              ? 'bg-slate-700/40 text-slate-200 border border-slate-600 font-semibold'
              : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
          }`}
        >
          Not Started ({stats.notStarted})
        </button>
        <button
          onClick={() => setFilterStatus('broken')}
          className={`px-3 py-1.5 rounded-xl transition-all ${
            filterStatus === 'broken'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
              : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
          }`}
        >
          Lesson Learned ({stats.broken})
        </button>
      </div>

      {/* Promises Cards Grid */}
      {filteredPromises.length === 0 ? (
        <div className="bg-[#060a16]/60 border border-cyan-500/10 rounded-2xl p-12 text-center space-y-4">
          <HeartHandshake className="w-12 h-12 mx-auto text-slate-600" />
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-white">No promises found</h3>
            <p className="text-xs text-slate-400">
              {filterStatus === 'all'
                ? 'You have not written any promises to yourself yet. What is one non-negotiable you want to uphold?'
                : `No promises currently in "${filterStatus.replace('_', ' ')}" status.`}
            </p>
          </div>
          <button
            onClick={() => handleOpenCreateModal()}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.25)]"
          >
            <Plus className="w-4 h-4" />
            <span>Make a Promise</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPromises.map((p) => {
            const badge = getStatusBadge(p.status);
            const BadgeIcon = badge.icon;

            return (
              <div
                key={p.id}
                className="bg-[#060a16]/90 border border-cyan-500/15 hover:border-cyan-500/35 rounded-2xl p-5 flex flex-col justify-between backdrop-blur-xl transition-all shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_25px_rgba(34,211,238,0.1)] group relative"
              >
                {/* Header: Title + Status + Actions */}
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border font-mono ${badge.color}`}
                    >
                      <BadgeIcon className="w-3 h-3" />
                      <span>{badge.label}</span>
                    </span>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-all"
                        title="Edit promise"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="p-1 rounded-lg hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 transition-all"
                        title="Delete promise"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    &ldquo;{p.title}&rdquo;
                  </h3>

                  {/* Why this matters (Personal Reason) */}
                  {p.reason && (
                    <div className="mt-3 p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/15 text-xs text-cyan-200/90 leading-relaxed">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-cyan-400 block mb-0.5">
                        Why this matters to me:
                      </span>
                      {p.reason}
                    </div>
                  )}

                  {/* Additional description if present */}
                  {p.description && (
                    <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                      {p.description}
                    </p>
                  )}

                  {/* Optional Target Date & Reminder */}
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono-nums">
                    {p.targetDate && (
                      <span className="flex items-center gap-1 bg-slate-900/60 px-2 py-0.5 rounded-md border border-slate-800">
                        <Calendar className="w-3 h-3 text-cyan-400" />
                        Target: {new Date(p.targetDate).toLocaleDateString()}
                      </span>
                    )}
                    {p.reminder && (
                      <span className="flex items-center gap-1 bg-slate-900/60 px-2 py-0.5 rounded-md border border-slate-800">
                        <Bell className="w-3 h-3 text-cyan-400" />
                        {p.reminder}
                      </span>
                    )}
                  </div>

                  {/* Reflection outcome display if recorded */}
                  {p.reflection && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-cyan-400" />
                          Personal Reflection
                        </span>
                        <button
                          onClick={() => {
                            setReflectionModalPromise(p);
                            setReflectionInput(p.reflection || '');
                          }}
                          className="text-[10px] text-cyan-400 hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="text-slate-300 italic whitespace-pre-wrap">{p.reflection}</p>
                    </div>
                  )}
                </div>

                {/* Footer Status Controls */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-500 font-mono">Status:</span>
                    <select
                      value={p.status}
                      onChange={(e) => handleQuickStatusChange(p, e.target.value as PromiseStatus)}
                      className="bg-slate-900 border border-slate-800 text-xs rounded-lg px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="in_progress">In Progress</option>
                      <option value="kept">Kept</option>
                      <option value="not_started">Not Started</option>
                      <option value="broken">Lesson Learned</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* If broken, offer non-judgmental Restart */}
                    {p.status === 'broken' && (
                      <button
                        onClick={() => handleRestartPromise(p)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium text-amber-300 bg-amber-950/40 border border-amber-500/30 hover:border-amber-400 transition-all flex items-center gap-1 cursor-pointer"
                        title="Recommit and start fresh"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reflect & Restart</span>
                      </button>
                    )}

                    {!p.reflection && (
                      <button
                        onClick={() => {
                          setReflectionModalPromise(p);
                          setReflectionInput('');
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-cyan-500/30 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3 text-cyan-400" />
                        <span>Reflect</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: Create / Edit Promise                             */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#060a16] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <span>{editingPromise ? 'Edit Promise' : 'Make a Sacred Promise'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePromise} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Promise Title <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. I will wake up at 5:30 AM every weekday"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Why this matters to me (The Reason)
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Why is this commitment non-negotiable? How does it serve your Winter Arc transformation?"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Additional Details or Guidelines
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional context, rules, or exceptions..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PromiseStatus)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="in_progress">In Progress</option>
                    <option value="kept">Kept</option>
                    <option value="not_started">Not Started</option>
                    <option value="broken">Lesson Learned</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Reminder Cadence (Optional)
                </label>
                <input
                  type="text"
                  value={reminder}
                  onChange={(e) => setReminder(e.target.value)}
                  placeholder="e.g. Daily morning review, Every Sunday evening"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
                >
                  {editingPromise ? 'Save Changes' : 'Seal Promise'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: Reflection on Outcome                             */}
      {/* ======================================================== */}
      {reflectionModalPromise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#060a16] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                <span>Private Reflection</span>
              </h3>
              <button
                onClick={() => setReflectionModalPromise(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-mono block">Promise</span>
                <p className="text-xs font-semibold text-white mt-0.5">
                  &ldquo;{reflectionModalPromise.title}&rdquo;
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Take a moment to record your thoughts on this promise. What worked well? What did
                you learn about your resilience?
              </p>

              <textarea
                rows={4}
                value={reflectionInput}
                onChange={(e) => setReflectionInput(e.target.value)}
                placeholder="Write your honest reflection here..."
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setReflectionModalPromise(null)}
                className="px-3.5 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
              <button
                onClick={handleSaveReflection}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
              >
                Save Reflection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: Confirm Delete                                    */}
      {/* ======================================================== */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#060a16] border border-rose-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete Promise?</span>
            </h3>
            <p className="text-xs text-slate-400">
              Are you sure you want to remove this promise? You can also mark it as a Lesson Learned
              rather than deleting it.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePromise}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

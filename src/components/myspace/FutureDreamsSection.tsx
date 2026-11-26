import React, { useState, useEffect, useMemo } from 'react';
import {
  Compass,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  Edit2,
  Trash2,
  Calendar,
  CheckSquare,
  Square,
  AlertCircle,
  X,
  Target,
  Trophy,
  ArrowUpRight,
  TrendingUp,
  Image as ImageIcon,
} from 'lucide-react';
import { FutureDream, DreamCategory, DreamPriority, DreamStatus, DreamMilestone } from '../../types/mySpace';
import {
  subscribeDreams,
  createDream,
  updateDream,
  deleteDream,
} from '../../firebase/mySpaceService';

interface FutureDreamsSectionProps {
  userId: string;
}

export const FutureDreamsSection: React.FC<FutureDreamsSectionProps> = ({ userId }) => {
  const [dreams, setDreams] = useState<FutureDream[]>([]);
  const [filterCategory, setFilterCategory] = useState<DreamCategory | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<DreamStatus | 'all'>('all');

  // Modal create/edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDream, setEditingDream] = useState<FutureDream | null>(null);

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DreamCategory>('Personal Growth');
  const [priority, setPriority] = useState<DreamPriority>('High');
  const [status, setStatus] = useState<DreamStatus>('working');
  const [targetDate, setTargetDate] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [progress, setProgress] = useState<number>(0);
  const [milestones, setMilestones] = useState<DreamMilestone[]>([]);
  const [newMilestoneInput, setNewMilestoneInput] = useState('');

  // Inline milestone add per card
  const [activeAddingMilestoneCardId, setActiveAddingMilestoneCardId] = useState<string | null>(null);
  const [inlineMilestoneText, setInlineMilestoneText] = useState('');

  // Real-time listener
  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeDreams(userId, setDreams);
    return () => unsub();
  }, [userId]);

  const categories: DreamCategory[] = [
    'Career',
    'Education',
    'Fitness',
    'Travel',
    'Finance',
    'Relationships',
    'Personal Growth',
  ];

  // Stats
  const stats = useMemo(() => {
    const total = dreams.length;
    const achieved = dreams.filter((d) => d.status === 'achieved').length;
    const active = dreams.filter((d) => d.status === 'working').length;
    const allMilestones = dreams.flatMap((d) => d.milestones || []);
    const completedMilestones = allMilestones.filter((m) => m.completed).length;

    return {
      total,
      achieved,
      active,
      totalMilestones: allMilestones.length,
      completedMilestones,
    };
  }, [dreams]);

  // Filtered list
  const filteredDreams = useMemo(() => {
    return dreams.filter((d) => {
      if (filterCategory !== 'all' && d.category !== filterCategory) return false;
      if (filterStatus !== 'all' && d.status !== filterStatus) return false;
      return true;
    });
  }, [dreams, filterCategory, filterStatus]);

  // Open modal
  const handleOpenCreateModal = (suggestedTitle?: string, suggestedCategory?: DreamCategory) => {
    setEditingDream(null);
    setTitle(suggestedTitle || '');
    setDescription('');
    setCategory(suggestedCategory || 'Personal Growth');
    setPriority('High');
    setStatus('working');
    setTargetDate('');
    setCoverImage('');
    setProgress(0);
    setMilestones([]);
    setNewMilestoneInput('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (d: FutureDream) => {
    setEditingDream(d);
    setTitle(d.title);
    setDescription(d.description || '');
    setCategory(d.category);
    setPriority(d.priority);
    setStatus(d.status);
    setTargetDate(d.targetDate || '');
    setCoverImage(d.coverImage || '');
    setProgress(d.progress || 0);
    setMilestones(d.milestones || []);
    setNewMilestoneInput('');
    setIsModalOpen(true);
  };

  // Add milestone in modal
  const handleAddModalMilestone = () => {
    if (!newMilestoneInput.trim()) return;
    const newM: DreamMilestone = {
      id: `ms_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: newMilestoneInput.trim(),
      completed: false,
    };
    const updated = [...milestones, newM];
    setMilestones(updated);
    setNewMilestoneInput('');

    // Auto calculate progress if there are milestones
    const completedCount = updated.filter((m) => m.completed).length;
    setProgress(Math.round((completedCount / updated.length) * 100));
  };

  const handleToggleModalMilestone = (id: string) => {
    const updated = milestones.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m));
    setMilestones(updated);
    const completedCount = updated.filter((m) => m.completed).length;
    setProgress(Math.round((completedCount / updated.length) * 100));
  };

  const handleRemoveModalMilestone = (id: string) => {
    const updated = milestones.filter((m) => m.id !== id);
    setMilestones(updated);
    if (updated.length > 0) {
      const completedCount = updated.filter((m) => m.completed).length;
      setProgress(Math.round((completedCount / updated.length) * 100));
    }
  };

  // Save Dream
  const handleSaveDream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !title.trim()) return;

    if (editingDream) {
      await updateDream(userId, editingDream.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status,
        targetDate: targetDate || undefined,
        coverImage: coverImage.trim() || undefined,
        progress: Math.min(100, Math.max(0, progress)),
        milestones,
      });
    } else {
      await createDream(userId, {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status,
        targetDate: targetDate || undefined,
        coverImage: coverImage.trim() || undefined,
        progress: Math.min(100, Math.max(0, progress)),
        milestones,
      });
    }

    setIsModalOpen(false);
  };

  // Quick toggle milestone from card directly
  const handleCardToggleMilestone = async (dream: FutureDream, milestoneId: string) => {
    if (!userId) return;
    const currentMilestones = dream.milestones || [];
    const updatedMilestones = currentMilestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const completedCount = updatedMilestones.filter((m) => m.completed).length;
    const calculatedProgress = Math.round((completedCount / updatedMilestones.length) * 100);

    const newStatus: DreamStatus =
      calculatedProgress === 100 ? 'achieved' : dream.status === 'achieved' ? 'working' : dream.status;

    await updateDream(userId, dream.id, {
      milestones: updatedMilestones,
      progress: calculatedProgress,
      status: newStatus,
    });
  };

  // Quick add milestone to card directly
  const handleCardAddMilestone = async (dream: FutureDream) => {
    if (!userId || !inlineMilestoneText.trim()) return;
    const newM: DreamMilestone = {
      id: `ms_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: inlineMilestoneText.trim(),
      completed: false,
    };
    const updatedMilestones = [...(dream.milestones || []), newM];
    const completedCount = updatedMilestones.filter((m) => m.completed).length;
    const calculatedProgress = Math.round((completedCount / updatedMilestones.length) * 100);

    await updateDream(userId, dream.id, {
      milestones: updatedMilestones,
      progress: calculatedProgress,
    });

    setInlineMilestoneText('');
    setActiveAddingMilestoneCardId(null);
  };

  // Quick status change
  const handleCardStatusChange = async (dream: FutureDream, newStatus: DreamStatus) => {
    if (!userId) return;
    const updates: Partial<FutureDream> = { status: newStatus };
    if (newStatus === 'achieved') {
      updates.progress = 100;
    }
    await updateDream(userId, dream.id, updates);
  };

  const handleDeleteDream = async () => {
    if (!userId || !confirmDeleteId) return;
    await deleteDream(userId, confirmDeleteId);
    setConfirmDeleteId(null);
  };

  const getPriorityBadge = (p: DreamPriority) => {
    switch (p) {
      case 'High':
        return 'text-rose-400 bg-rose-950/40 border-rose-500/30';
      case 'Medium':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/30';
      case 'Low':
        return 'text-slate-400 bg-slate-900/60 border-slate-700/60';
    }
  };

  const getStatusBadge = (s: DreamStatus) => {
    switch (s) {
      case 'achieved':
        return { label: 'Achieved', color: 'text-emerald-300 bg-emerald-950/50 border-emerald-500/40' };
      case 'working':
        return { label: 'Working Toward It', color: 'text-cyan-300 bg-cyan-950/50 border-cyan-500/40' };
      case 'dreaming':
        return { label: 'Dreaming', color: 'text-indigo-300 bg-indigo-950/50 border-indigo-500/40' };
      case 'paused':
        return { label: 'Paused', color: 'text-slate-400 bg-slate-900/50 border-slate-700/50' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="bg-[#060a16]/90 border border-cyan-500/15 rounded-2xl p-6 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white tracking-wide">Vision Board & Future Dreams</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
              Map out where your Winter Arc will carry you. Break ambitious aspirations down into
              milestones and forge your long-term legacy.
            </p>
          </div>

          <button
            onClick={() => handleOpenCreateModal()}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Envision New Dream</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-cyan-500/10">
          <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">
              Total Dreams
            </span>
            <span className="text-xl font-bold font-mono-nums text-white">{stats.total}</span>
          </div>
          <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
            <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider block">
              In Motion
            </span>
            <span className="text-xl font-bold font-mono-nums text-cyan-300">{stats.active}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
            <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider block">
              Dreams Achieved
            </span>
            <span className="text-xl font-bold font-mono-nums text-emerald-300">{stats.achieved}</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20">
            <span className="text-[10px] text-indigo-400 font-mono uppercase tracking-wider block">
              Milestones Done
            </span>
            <span className="text-xl font-bold font-mono-nums text-indigo-300">
              {stats.completedMilestones}/{stats.totalMilestones}
            </span>
          </div>
        </div>
      </div>

      {/* Category & Status Filter Bar */}
      <div className="space-y-2">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 rounded-xl shrink-0 transition-all ${
              filterCategory === 'all'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl shrink-0 transition-all ${
                filterCategory === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
              }`}
            >
              {cat} ({dreams.filter((d) => d.category === cat).length})
            </button>
          ))}
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
              filterStatus === 'all'
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Statuses
          </button>
          <button
            onClick={() => setFilterStatus('working')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
              filterStatus === 'working'
                ? 'bg-cyan-950/60 text-cyan-300 font-semibold border border-cyan-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Working ({dreams.filter((d) => d.status === 'working').length})
          </button>
          <button
            onClick={() => setFilterStatus('achieved')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
              filterStatus === 'achieved'
                ? 'bg-emerald-950/60 text-emerald-300 font-semibold border border-emerald-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Achieved ({dreams.filter((d) => d.status === 'achieved').length})
          </button>
          <button
            onClick={() => setFilterStatus('dreaming')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
              filterStatus === 'dreaming'
                ? 'bg-indigo-950/60 text-indigo-300 font-semibold border border-indigo-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Dreaming ({dreams.filter((d) => d.status === 'dreaming').length})
          </button>
        </div>
      </div>

      {/* Dreams Grid */}
      {filteredDreams.length === 0 ? (
        <div className="bg-[#060a16]/60 border border-cyan-500/10 rounded-2xl p-12 text-center space-y-4">
          <Compass className="w-12 h-12 mx-auto text-slate-600" />
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-white">No dreams in this view</h3>
            <p className="text-xs text-slate-400">
              {filterCategory === 'all' && filterStatus === 'all'
                ? 'You have not envisioned any future dreams yet. Plant the seeds of your ambition today.'
                : 'No dreams match the selected category and status filters.'}
            </p>
          </div>
          <button
            onClick={() => handleOpenCreateModal()}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.25)]"
          >
            <Plus className="w-4 h-4" />
            <span>Envision New Dream</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredDreams.map((dream) => {
            const statusBadge = getStatusBadge(dream.status);
            const priorityClass = getPriorityBadge(dream.priority);
            const isAchieved = dream.status === 'achieved';

            return (
              <div
                key={dream.id}
                className={`bg-[#060a16]/90 border rounded-2xl overflow-hidden backdrop-blur-xl transition-all shadow-[0_4px_25px_rgba(0,0,0,0.3)] flex flex-col justify-between group ${
                  isAchieved
                    ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                    : 'border-cyan-500/15 hover:border-cyan-500/35 hover:shadow-[0_0_25px_rgba(34,211,238,0.12)]'
                }`}
              >
                {/* Optional Cover Banner */}
                {dream.coverImage && (
                  <div className="h-32 w-full relative overflow-hidden bg-slate-900 border-b border-cyan-500/15">
                    <img
                      src={dream.coverImage}
                      alt={dream.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060a16] via-[#060a16]/50 to-transparent" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  {/* Top Badges & Actions */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/50 text-cyan-300 border border-cyan-500/30">
                        {dream.category}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${priorityClass}`}
                      >
                        {dream.priority} Priority
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${statusBadge.color}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOpenEditModal(dream)}
                        className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-all"
                        title="Edit dream"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(dream.id)}
                        className="p-1 rounded-lg hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 transition-all"
                        title="Delete dream"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {dream.title}
                  </h3>

                  {dream.description && (
                    <p className="mt-2 text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {dream.description}
                    </p>
                  )}

                  {/* Target Date */}
                  {dream.targetDate && (
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400 font-mono-nums">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Target: {new Date(dream.targetDate).toLocaleDateString()}</span>
                    </div>
                  )}

                  {/* Progress Bar & Percentage */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono-nums">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-cyan-400" />
                        Progress
                      </span>
                      <span className="font-bold text-cyan-300">{dream.progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          isAchieved
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                            : 'bg-gradient-to-r from-cyan-500 to-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                        }`}
                        style={{ width: `${dream.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Milestones / Action Steps Checklist */}
                  <div className="mt-4 space-y-2 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1">
                        <Target className="w-3 h-3 text-cyan-400" />
                        Milestones ({dream.milestones?.filter((m) => m.completed).length || 0}/
                        {dream.milestones?.length || 0})
                      </span>
                      {activeAddingMilestoneCardId !== dream.id && (
                        <button
                          onClick={() => {
                            setActiveAddingMilestoneCardId(dream.id);
                            setInlineMilestoneText('');
                          }}
                          className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>Add Step</span>
                        </button>
                      )}
                    </div>

                    {/* Inline add milestone input */}
                    {activeAddingMilestoneCardId === dream.id && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <input
                          type="text"
                          value={inlineMilestoneText}
                          onChange={(e) => setInlineMilestoneText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCardAddMilestone(dream);
                            }
                          }}
                          placeholder="Action step or milestone..."
                          className="flex-1 px-2.5 py-1 bg-slate-900 border border-cyan-500/40 rounded-lg text-xs text-white focus:outline-none"
                          autoFocus
                        />
                        <button
                          onClick={() => handleCardAddMilestone(dream)}
                          className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => setActiveAddingMilestoneCardId(null)}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Milestone Items */}
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {dream.milestones && dream.milestones.length > 0 ? (
                        dream.milestones.map((m) => (
                          <div
                            key={m.id}
                            onClick={() => handleCardToggleMilestone(dream, m.id)}
                            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-900/60 cursor-pointer text-xs transition-colors group/item"
                          >
                            {m.completed ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-500 shrink-0 group-hover/item:text-cyan-400" />
                            )}
                            <span
                              className={`truncate flex-1 ${
                                m.completed ? 'line-through text-slate-500' : 'text-slate-300'
                              }`}
                            >
                              {m.text}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-500 italic py-1">
                          No milestones added yet. Add action steps to chart your path.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-5 py-3 border-t border-slate-800/80 bg-[#050811]/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-500 font-mono">Status:</span>
                    <select
                      value={dream.status}
                      onChange={(e) => handleCardStatusChange(dream, e.target.value as DreamStatus)}
                      className="bg-slate-900 border border-slate-800 text-xs rounded-lg px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="working">Working</option>
                      <option value="dreaming">Dreaming</option>
                      <option value="achieved">Achieved</option>
                      <option value="paused">Paused</option>
                    </select>
                  </div>

                  {dream.status !== 'achieved' ? (
                    <button
                      onClick={() => handleCardStatusChange(dream, 'achieved')}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 hover:border-emerald-400 transition-all flex items-center gap-1"
                    >
                      <Trophy className="w-3 h-3 text-emerald-400" />
                      <span>Mark Achieved</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Vision Realized
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: Create / Edit Dream                               */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#060a16] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>{editingDream ? 'Edit Future Dream' : 'Envision a Future Dream'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDream} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Dream Title <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Build and launch a high-impact SaaS startup"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Vision & Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this dream looks and feels like when it is realized..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DreamCategory)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as DreamPriority)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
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
                    onChange={(e) => setStatus(e.target.value as DreamStatus)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="working">Working Toward It</option>
                    <option value="dreaming">Dreaming</option>
                    <option value="achieved">Achieved</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Optional Cover Image URL
                </label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              {/* Milestones Management */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Action Steps / Milestones
                </label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={newMilestoneInput}
                    onChange={(e) => setNewMilestoneInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddModalMilestone();
                      }
                    }}
                    placeholder="e.g. Complete MVP prototype, Run 10k race"
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddModalMilestone}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white border border-slate-700"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleModalMilestone(m.id)}
                        className="flex items-center gap-2 flex-1 text-left"
                      >
                        {m.completed ? (
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        <span className={m.completed ? 'line-through text-slate-500' : 'text-slate-200'}>
                          {m.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveModalMilestone(m.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-300">Overall Progress</span>
                  <span className="font-mono-nums font-bold text-cyan-400">{progress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full accent-cyan-400"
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
                  {editingDream ? 'Save Changes' : 'Anchor Dream'}
                </button>
              </div>
            </form>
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
              <span>Delete Vision Dream?</span>
            </h3>
            <p className="text-xs text-slate-400">
              Are you sure you want to permanently delete this dream and its milestones?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteDream}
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

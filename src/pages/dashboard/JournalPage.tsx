import React, { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { deleteJournalEntry } from '../../firebase/journalService';
import { getTodayDateString } from '../../utils/dateUtils';
import {
  PenTool,
  Calendar,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Flame,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const JournalPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    journalEntries,
    isLoadingJournal,
    todayJournalEntry,
    openJournalEditor,
    showToast,
  } = useArcData();

  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);
  const todayStr = getTodayDateString();

  const toggleExpand = (id: string) => {
    setExpandedEntryId((prev) => (prev === id ? null : id));
  };

  const handleDelete = async (id: string, date: string) => {
    if (!firebaseUser) return;
    if (window.confirm(`Delete journal entry for ${date}?`)) {
      try {
        await deleteJournalEntry(firebaseUser.uid, id);
        showToast('Journal entry deleted', 'info');
      } catch {
        showToast('Failed to delete journal entry', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <PenTool className="w-3.5 h-3.5" />
            <span>Radical Honesty & Daily Auditing</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Crucible Journal
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Audit your mindset, examine where discipline faltered, and lock tomorrow's battle plan.
          </p>
        </div>

        <Button
          onClick={() => openJournalEditor(todayJournalEntry)}
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4 stroke-[3]" />}
          className="min-h-[44px] shrink-0 w-full sm:w-auto"
        >
          {todayJournalEntry ? 'Update Today’s Reflection' : 'Write Today’s Reflection'}
        </Button>
      </div>

      {/* 2. Today's Status Card */}
      <GlassCard variant="prominent" className="p-5 sm:p-7 border-cyan-500/25 bg-[#070e1e]/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                Today's Introspection Protocol ({todayStr})
              </span>
            </div>
            {todayJournalEntry ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{todayJournalEntry.mood}</span>
                  <span className="text-lg font-bold text-white">Daily Audit Logged</span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-1 italic">
                  "{todayJournalEntry.today || todayJournalEntry.accomplishments}"
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-lg font-bold text-slate-200">
                  Daily Crucible Reflection Pending
                </div>
                <p className="text-xs text-slate-400">
                  Zero zero-days applies to the mind. Record your daily audit before sleep.
                </p>
              </div>
            )}
          </div>

          <div className="shrink-0">
            {todayJournalEntry ? (
              <button
                onClick={() => openJournalEditor(todayJournalEntry)}
                className="min-h-[44px] px-5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-cyan-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Today's Audit</span>
              </button>
            ) : (
              <button
                onClick={() => openJournalEditor()}
                className="min-h-[44px] px-5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.4)]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Begin Today's Audit</span>
              </button>
            )}
          </div>
        </div>
      </GlassCard>

      {/* 3. Journal Timeline / Entries List */}
      <GlassCard className="p-5 sm:p-7 border-slate-800">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Reflections Archive ({journalEntries.length})
            </h3>
          </div>
          <span className="text-xs font-mono-nums text-slate-400">
            Chronological records
          </span>
        </div>

        {isLoadingJournal ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading reflections...</div>
        ) : journalEntries.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 space-y-2">
            <p>No journal entries written yet.</p>
            <button
              onClick={() => openJournalEditor()}
              className="text-cyan-400 hover:underline font-bold"
            >
              + Write your first crucible entry
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {journalEntries.map((entry) => {
              const isExpanded = expandedEntryId === entry.id;

              return (
                <div
                  key={entry.id}
                  className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 space-y-3 transition-all"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                        {entry.mood}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-white font-mono-nums flex items-center gap-2">
                          <span>{entry.date}</span>
                          {entry.date === todayStr && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                              Today
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono-nums">
                          Logged at {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openJournalEditor(entry)}
                        className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id, entry.date)}
                        className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleExpand(entry.id)}
                        className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-cyan-400 flex items-center justify-center transition-colors cursor-pointer"
                        title={isExpanded ? 'Collapse' : 'Expand full reflection'}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Core summary */}
                  {entry.today && (
                    <div className="text-xs sm:text-sm text-slate-200 leading-relaxed pt-1">
                      {entry.today}
                    </div>
                  )}

                  {/* Detailed sections (always visible if compact, or expandable) */}
                  {(isExpanded || (!entry.today && (entry.accomplishments || entry.problems))) && (
                    <div className="pt-3 border-t border-slate-900 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {entry.accomplishments && (
                        <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20 space-y-1">
                          <div className="text-[10px] font-mono-nums uppercase text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Accomplishments</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                            {entry.accomplishments}
                          </p>
                        </div>
                      )}

                      {entry.problems && (
                        <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/20 space-y-1">
                          <div className="text-[10px] font-mono-nums uppercase text-rose-400 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Friction & Resistance</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                            {entry.problems}
                          </p>
                        </div>
                      )}

                      {entry.tomorrow && (
                        <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-500/20 space-y-1">
                          <div className="text-[10px] font-mono-nums uppercase text-cyan-400 font-bold flex items-center gap-1">
                            <ArrowRight className="w-3 h-3" />
                            <span>Tomorrow's Plan</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                            {entry.tomorrow}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

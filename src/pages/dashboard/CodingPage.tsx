import React, { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { deleteCodingProblem } from '../../firebase/codingService';
import { CodingProblem, CodingDifficulty, CodingPlatform } from '../../types/step4';
import {
  Code2,
  Terminal,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  Calendar,
  Clock,
  Sparkles,
  Search,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

export const CodingPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    codingProblems,
    isLoadingCoding,
    todayCodingProblemsCount,
    openAddCodingProblem,
    openEditCodingProblem,
    showToast,
  } = useArcData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');

  // Daily target: default 3 problems
  const targetProblemsToday = 3;
  const targetMet = todayCodingProblemsCount >= targetProblemsToday;

  // Breakdown statistics
  const easyCount = codingProblems.filter((p) => p.difficulty === 'Easy').length;
  const mediumCount = codingProblems.filter((p) => p.difficulty === 'Medium').length;
  const hardCount = codingProblems.filter((p) => p.difficulty === 'Hard').length;

  const handleDelete = async (id: string, name: string) => {
    if (!firebaseUser) return;
    if (window.confirm(`Delete solved problem "${name}"?`)) {
      try {
        await deleteCodingProblem(firebaseUser.uid, id);
        showToast(`Problem "${name}" deleted`, 'info');
      } catch {
        showToast('Failed to delete problem', 'error');
      }
    }
  };

  const filteredProblems = codingProblems.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.notes || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDifficulty =
      selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;

    const matchesPlatform =
      selectedPlatform === 'All' || p.platform === selectedPlatform;

    return matchesSearch && matchesDifficulty && matchesPlatform;
  });

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <Code2 className="w-3.5 h-3.5" />
            <span>Technical Mastery & Production Velocity</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Deep Work Coding
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Algorithmic stamina, data structures, and rigorous technical problem-solving.
          </p>
        </div>

        <Button
          onClick={openAddCodingProblem}
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4 stroke-[3]" />}
          className="min-h-[44px] shrink-0 w-full sm:w-auto"
        >
          Log Solved Problem
        </Button>
      </div>

      {/* 2. Today's Coding Diagnostics Banner */}
      <GlassCard variant="prominent" className="p-5 sm:p-7 border-cyan-500/25 bg-[#070e1e]/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          {/* Today's Target */}
          <div className="space-y-1 md:border-r md:border-slate-800 pr-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                Today's Solved
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono-nums text-white">
              {todayCodingProblemsCount} <span className="text-sm font-normal text-slate-400">/ {targetProblemsToday} Target</span>
            </div>
            <div className="text-xs font-mono-nums text-cyan-300">
              {targetMet ? '🔥 Daily target conquered!' : `${targetProblemsToday - todayCodingProblemsCount} more needed today`}
            </div>
          </div>

          {/* Total All-Time Solved */}
          <div className="space-y-1 md:border-r md:border-slate-800 pr-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                All-Time Solved
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono-nums text-white">
              {codingProblems.length}
            </div>
            <div className="text-xs text-slate-400 font-mono-nums">
              Crucible problem inventory
            </div>
          </div>

          {/* Difficulty Breakdown (2 columns span) */}
          <div className="md:col-span-2 space-y-2">
            <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
              Difficulty Distribution
            </span>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-emerald-500/30 text-center">
                <div className="text-xs text-emerald-400 font-bold font-mono-nums uppercase">Easy</div>
                <div className="text-xl font-bold font-mono-nums text-white">{easyCount}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30 text-center">
                <div className="text-xs text-amber-400 font-bold font-mono-nums uppercase">Medium</div>
                <div className="text-xl font-bold font-mono-nums text-white">{mediumCount}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-rose-500/30 text-center">
                <div className="text-xs text-rose-400 font-bold font-mono-nums uppercase">Hard</div>
                <div className="text-xl font-bold font-mono-nums text-white">{hardCount}</div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 3. Filter & Search Controls */}
      <GlassCard className="p-4 sm:p-5 border-slate-800">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems by name, topic, or complexity..."
              className="w-full pl-10 pr-4 h-11 bg-slate-950 border border-slate-750 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto pb-1 sm:pb-0">
            {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-mono-nums font-bold border transition-all ${
                  selectedDifficulty === diff
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Platform Filter */}
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="h-11 px-3 bg-slate-950 border border-slate-750 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 shrink-0"
          >
            <option value="All">All Platforms</option>
            <option value="LeetCode">LeetCode</option>
            <option value="Codeforces">Codeforces</option>
            <option value="CodeChef">CodeChef</option>
            <option value="HackerRank">HackerRank</option>
            <option value="GeeksforGeeks">GeeksforGeeks</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </GlassCard>

      {/* 4. Solved Problems List */}
      <GlassCard className="p-5 sm:p-7 border-slate-800">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Solved Problem Inventory ({filteredProblems.length})
            </h3>
          </div>
          <span className="text-xs font-mono-nums text-slate-400">
            Sorted by most recent
          </span>
        </div>

        {isLoadingCoding ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading solved algorithms...</div>
        ) : filteredProblems.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 space-y-2">
            <p>No solved coding problems match your filters.</p>
            <button
              onClick={openAddCodingProblem}
              className="text-cyan-400 hover:underline font-bold"
            >
              + Log your first problem now
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredProblems.map((problem) => {
              const diffBadgeClasses =
                problem.difficulty === 'Easy'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : problem.difficulty === 'Medium'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

              return (
                <div
                  key={problem.id}
                  className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Platform */}
                      <span className="text-[11px] font-mono-nums px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700 font-semibold">
                        {problem.platform}
                      </span>

                      {/* Difficulty */}
                      <span className={`text-[11px] font-mono-nums font-bold px-2 py-0.5 rounded border ${diffBadgeClasses}`}>
                        {problem.difficulty}
                      </span>

                      {/* Title */}
                      <span className="text-sm font-bold text-white tracking-tight">
                        {problem.name}
                      </span>

                      {/* External Link */}
                      {problem.url && (
                        <a
                          href={problem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 p-1"
                          title="Open problem link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400 font-mono-nums flex-wrap">
                      <span className="text-cyan-300/80">#{problem.topic}</span>
                      {problem.timeTaken && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{problem.timeTaken}m taken</span>
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{problem.dateSolved}</span>
                      </span>
                    </div>

                    {problem.notes && (
                      <p className="text-xs text-slate-300 leading-relaxed pt-1 line-clamp-2">
                        {problem.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-900">
                    <button
                      onClick={() => openEditCodingProblem(problem)}
                      className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                      title="Edit problem"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(problem.id, problem.name)}
                      className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete problem"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

import React, { useState } from 'react';
import { useArcData } from '../../context/ArcDataContext';
import { TaskItem } from '../../components/tasks/TaskItem';
import { TaskSkeleton, EmptyState } from '../../components/common/Skeletons';
import { getTodayDateString } from '../../utils/dateUtils';
import { CheckSquare, Plus, Calendar, Clock, CheckCircle2 } from 'lucide-react';

export const TasksPage: React.FC = () => {
  const { tasks, isLoadingTasks, openAddTask } = useArcData();
  const [activeTab, setActiveTab] = useState<'ALL' | 'TODAY' | 'UPCOMING' | 'COMPLETED'>('TODAY');

  const todayStr = getTodayDateString();

  const todayTasks = tasks.filter(
    (t) => !t.completed && (!t.dueDate || t.dueDate <= todayStr)
  );

  const upcomingTasks = tasks.filter(
    (t) => !t.completed && t.dueDate && t.dueDate > todayStr
  );

  const completedTasks = tasks.filter((t) => t.completed);

  let displayedTasks = tasks;
  if (activeTab === 'TODAY') {
    displayedTasks = todayTasks;
  } else if (activeTab === 'UPCOMING') {
    displayedTasks = upcomingTasks;
  } else if (activeTab === 'COMPLETED') {
    displayedTasks = completedTasks;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider">
            Daily Execution Queue
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Action Items & Tasks
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Short-term actions that systematically power your goals.
          </p>
        </div>

        <button
          onClick={() => openAddTask()}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer active:scale-95 self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>ADD TASK</span>
        </button>
      </div>

      {/* Tabs: TODAY / UPCOMING / COMPLETED / ALL */}
      <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 border border-slate-800 rounded-xl w-max sm:w-auto">
          <button
            onClick={() => setActiveTab('TODAY')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'TODAY'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.35)] font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Today ({todayTasks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('UPCOMING')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'UPCOMING'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.35)] font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Upcoming ({upcomingTasks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('COMPLETED')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'COMPLETED'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.35)] font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed ({completedTasks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('ALL')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'ALL'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.35)] font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            All ({tasks.length})
          </button>
        </div>
      </div>

      {/* Task List Content */}
      {isLoadingTasks ? (
        <div className="space-y-3">
          <TaskSkeleton />
          <TaskSkeleton />
          <TaskSkeleton />
        </div>
      ) : displayedTasks.length === 0 ? (
        <EmptyState
          title={
            activeTab === 'COMPLETED'
              ? 'No Completed Tasks'
              : activeTab === 'UPCOMING'
              ? 'No Upcoming Tasks'
              : 'Queue is Clear'
          }
          quote="Clear mind. Clear plan."
          actionText="ADD TASK"
          onAction={() => openAddTask()}
          icon={<CheckSquare className="w-7 h-7 text-cyan-400" />}
        />
      ) : (
        <div className="space-y-3">
          {displayedTasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </div>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <div className="md:hidden fixed right-5 bottom-20 z-30">
        <button
          onClick={() => openAddTask()}
          className="w-14 h-14 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.6)] flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Add task"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};

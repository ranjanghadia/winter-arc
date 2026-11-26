import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Plus,
  Pin,
  FolderPlus,
  Folder,
  FolderOpen,
  Trash2,
  Edit2,
  Check,
  Loader2,
  FileText,
  Clock,
  MoreVertical,
  X,
  List,
  CheckSquare,
  Heading,
  Bold,
  Italic,
  Quote,
  Code,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { NoteFolder, NoteItem } from '../../types/mySpace';
import {
  subscribeNoteFolders,
  subscribeNotes,
  createNote,
  updateNote,
  deleteNote,
  createNoteFolder,
  updateNoteFolder,
  deleteNoteFolder,
} from '../../firebase/mySpaceService';

interface NotesSectionProps {
  userId: string;
}

export const NotesSection: React.FC<NotesSectionProps> = ({ userId }) => {
  const [folders, setFolders] = useState<NoteFolder[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | 'all' | 'unfiled'>('all');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');
  const [mobileView, setMobileView] = useState<'list' | 'editor'>('list');

  // Folder modal state
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<NoteFolder | null>(null);
  const [folderNameInput, setFolderNameInput] = useState('');
  const [folderColorInput, setFolderColorInput] = useState('#22d3ee');

  // Delete confirmations
  const [confirmDeleteNote, setConfirmDeleteNote] = useState<string | null>(null);
  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState<NoteFolder | null>(null);

  // Active note editor state
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editFolderId, setEditFolderId] = useState<string | null>(null);
  const [editIsPinned, setEditIsPinned] = useState(false);

  // Debounced autosave ref
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Real-time subscriptions
  useEffect(() => {
    if (!userId) return;
    const unsubFolders = subscribeNoteFolders(userId, setFolders);
    const unsubNotes = subscribeNotes(userId, (fetchedNotes) => {
      setNotes(fetchedNotes);
      // Auto-select first note if none selected and on desktop
      if (!activeNoteId && fetchedNotes.length > 0 && window.innerWidth >= 768) {
        setActiveNoteId(fetchedNotes[0].id);
      }
    });

    return () => {
      unsubFolders();
      unsubNotes();
    };
  }, [userId]);

  // Sync active note into editor state when activeNoteId changes
  useEffect(() => {
    if (!activeNoteId) {
      setEditTitle('');
      setEditContent('');
      setEditFolderId(null);
      setEditIsPinned(false);
      return;
    }

    const currentNote = notes.find((n) => n.id === activeNoteId);
    if (currentNote) {
      setEditTitle(currentNote.title);
      setEditContent(currentNote.content);
      setEditFolderId(currentNote.folderId || null);
      setEditIsPinned(currentNote.isPinned);
      setSaveStatus('saved');
    }
  }, [activeNoteId, notes]);

  // Filter notes
  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      // Folder filter
      if (selectedFolderId === 'unfiled') {
        if (n.folderId) return false;
      } else if (selectedFolderId !== 'all') {
        if (n.folderId !== selectedFolderId) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = n.title.toLowerCase().includes(q);
        const matchesContent = n.content.toLowerCase().includes(q);
        if (!matchesTitle && !matchesContent) return false;
      }

      return true;
    }).sort((a, b) => {
      // Pinned notes first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      // Then newest updated
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [notes, selectedFolderId, searchQuery]);

  // Active note object
  const activeNote = useMemo(() => {
    return notes.find((n) => n.id === activeNoteId) || null;
  }, [notes, activeNoteId]);

  // Autosave triggers
  const triggerAutosave = (newTitle: string, newContent: string, newFolderId: string | null, newPinned: boolean) => {
    if (!activeNoteId || !userId) return;
    setSaveStatus('saving');

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(async () => {
      try {
        await updateNote(userId, activeNoteId, {
          title: newTitle.trim() || 'Untitled Note',
          content: newContent,
          folderId: newFolderId,
          isPinned: newPinned,
        });
        setSaveStatus('saved');
      } catch (err) {
        console.error('Failed to autosave note:', err);
        setSaveStatus('idle');
      }
    }, 600);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEditTitle(val);
    triggerAutosave(val, editContent, editFolderId, editIsPinned);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setEditContent(val);
    triggerAutosave(editTitle, val, editFolderId, editIsPinned);
  };

  const handleFolderChange = (newFolderId: string | null) => {
    setEditFolderId(newFolderId);
    triggerAutosave(editTitle, editContent, newFolderId, editIsPinned);
  };

  const handlePinToggle = () => {
    const newPinned = !editIsPinned;
    setEditIsPinned(newPinned);
    triggerAutosave(editTitle, editContent, editFolderId, newPinned);
  };

  // Create new note
  const handleCreateNewNote = async () => {
    if (!userId) return;
    const defaultFolderId = selectedFolderId !== 'all' && selectedFolderId !== 'unfiled' ? selectedFolderId : null;
    const newNote = await createNote(userId, {
      title: 'Untitled Note',
      content: '',
      folderId: defaultFolderId,
      isPinned: false,
    });
    if (newNote) {
      setActiveNoteId(newNote.id);
      setMobileView('editor');
    }
  };

  // Delete note
  const handleDeleteNoteConfirm = async () => {
    if (!confirmDeleteNote || !userId) return;
    const idToDelete = confirmDeleteNote;
    setConfirmDeleteNote(null);

    await deleteNote(userId, idToDelete);
    if (activeNoteId === idToDelete) {
      const remaining = notes.filter((n) => n.id !== idToDelete);
      setActiveNoteId(remaining.length > 0 ? remaining[0].id : null);
      if (window.innerWidth < 768) {
        setMobileView('list');
      }
    }
  };

  // Folder management
  const handleOpenFolderModal = (folder?: NoteFolder) => {
    if (folder) {
      setEditingFolder(folder);
      setFolderNameInput(folder.name);
      setFolderColorInput(folder.color || '#22d3ee');
    } else {
      setEditingFolder(null);
      setFolderNameInput('');
      setFolderColorInput('#22d3ee');
    }
    setIsFolderModalOpen(true);
  };

  const handleSaveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !folderNameInput.trim()) return;

    if (editingFolder) {
      await updateNoteFolder(userId, editingFolder.id, {
        name: folderNameInput.trim(),
        color: folderColorInput,
      });
    } else {
      const created = await createNoteFolder(userId, folderNameInput.trim(), folderColorInput);
      if (created) {
        setSelectedFolderId(created.id);
      }
    }
    setIsFolderModalOpen(false);
  };

  const handleDeleteFolderConfirm = async () => {
    if (!confirmDeleteFolder || !userId) return;
    const folderId = confirmDeleteFolder.id;
    setConfirmDeleteFolder(null);

    await deleteNoteFolder(userId, folderId);
    if (selectedFolderId === folderId) {
      setSelectedFolderId('all');
    }
  };

  // Markdown formatting tool buttons
  const insertFormatting = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);

    const replacement = `${prefix}${selectedText || 'text'}${suffix}`;
    const newContent = text.substring(0, start) + replacement + text.substring(end);

    setEditContent(newContent);
    triggerAutosave(editTitle, newContent, editFolderId, editIsPinned);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 10);
  };

  // Format relative date
  const formatNoteDate = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMin < 2) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const folderColors = [
    { name: 'Cyan', hex: '#22d3ee' },
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Indigo', hex: '#6366f1' },
    { name: 'Amber', hex: '#f59e0b' },
    { name: 'Rose', hex: '#f43f5e' },
    { name: 'Sky', hex: '#38bdf8' },
  ];

  return (
    <div className="bg-[#060a16]/90 border border-cyan-500/15 rounded-2xl overflow-hidden backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[640px]">
        {/* ======================================================== */}
        {/* LEFT COLUMN: Folders & Note Cards List (md:col-span-5) */}
        {/* ======================================================== */}
        <div
          className={`md:col-span-5 lg:col-span-4 border-r border-cyan-500/10 flex flex-col bg-[#050811]/70 ${
            mobileView === 'editor' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Top Search & Actions */}
          <div className="p-4 border-b border-cyan-500/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                Notepad
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenFolderModal()}
                  title="New Folder"
                  className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-900/80 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/30 transition-all flex items-center gap-1"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Folder</span>
                </button>
                <button
                  onClick={handleCreateNewNote}
                  className="px-3 py-1 rounded-lg text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>New Note</span>
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes or content..."
                className="w-full pl-9 pr-8 py-2 bg-slate-900/70 border border-slate-800 focus:border-cyan-400/60 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Folder Tabs (Scrollable) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
              <button
                onClick={() => setSelectedFolderId('all')}
                className={`px-2.5 py-1 rounded-lg shrink-0 transition-all ${
                  selectedFolderId === 'all'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
                }`}
              >
                All ({notes.length})
              </button>
              <button
                onClick={() => setSelectedFolderId('unfiled')}
                className={`px-2.5 py-1 rounded-lg shrink-0 transition-all ${
                  selectedFolderId === 'unfiled'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
                }`}
              >
                Unfiled ({notes.filter((n) => !n.folderId).length})
              </button>
              {folders.map((f) => {
                const count = notes.filter((n) => n.folderId === f.id).length;
                const isSelected = selectedFolderId === f.id;
                return (
                  <div
                    key={f.id}
                    className={`group flex items-center gap-1 px-2.5 py-1 rounded-lg shrink-0 transition-all ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                        : 'text-slate-400 hover:text-white bg-slate-900/40 border border-slate-800'
                    }`}
                  >
                    <button
                      onClick={() => setSelectedFolderId(f.id)}
                      className="flex items-center gap-1.5"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: f.color || '#22d3ee' }}
                      />
                      <span>{f.name}</span>
                      <span className="text-[10px] opacity-70 font-mono-nums">({count})</span>
                    </button>
                    {isSelected && (
                      <div className="flex items-center gap-0.5 ml-1 pl-1 border-l border-cyan-500/20">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenFolderModal(f);
                          }}
                          className="hover:text-cyan-300 p-0.5"
                          title="Rename folder"
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteFolder(f);
                          }}
                          className="hover:text-rose-400 p-0.5"
                          title="Delete folder"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes Scrollable List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-[580px]">
            {filteredNotes.length === 0 ? (
              <div className="p-8 text-center text-slate-500 space-y-3">
                <FileText className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-xs">
                  {searchQuery ? 'No notes match your search.' : 'No notes in this folder.'}
                </p>
                <button
                  onClick={handleCreateNewNote}
                  className="px-3 py-1.5 rounded-lg text-xs text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 hover:border-cyan-400 transition-all inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Create note</span>
                </button>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNoteId === note.id;
                const noteFolder = folders.find((f) => f.id === note.folderId);
                const firstLine = note.content
                  .replace(/#+\s*/g, '')
                  .split('\n')
                  .find((line) => line.trim().length > 0) || 'Empty note';

                return (
                  <div
                    key={note.id}
                    onClick={() => {
                      setActiveNoteId(note.id);
                      setMobileView('editor');
                    }}
                    className={`group p-3 rounded-xl cursor-pointer transition-all border text-left relative ${
                      isSelected
                        ? 'bg-cyan-950/30 border-cyan-500/40 shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                        : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {note.isPinned && (
                          <Pin className="w-3 h-3 text-cyan-400 fill-cyan-400 shrink-0" />
                        )}
                        <h4
                          className={`text-xs font-semibold truncate ${
                            isSelected ? 'text-white' : 'text-slate-200 group-hover:text-cyan-300'
                          }`}
                        >
                          {note.title || 'Untitled Note'}
                        </h4>
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0 font-mono-nums flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {formatNoteDate(note.updatedAt)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {firstLine}
                    </p>

                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800/50">
                      {noteFolder ? (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md font-mono"
                          style={{
                            backgroundColor: `${noteFolder.color || '#22d3ee'}15`,
                            color: noteFolder.color || '#22d3ee',
                          }}
                        >
                          <Folder className="w-2.5 h-2.5" />
                          <span className="truncate max-w-[120px]">{noteFolder.name}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-mono">Unfiled</span>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteNote(note.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 hover:text-rose-400 text-slate-500 p-1 rounded transition-all"
                        title="Delete note"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: Active Note Editor (md:col-span-7)        */}
        {/* ======================================================== */}
        <div
          className={`md:col-span-7 lg:col-span-8 flex flex-col bg-[#060a16]/95 ${
            mobileView === 'list' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {activeNote ? (
            <>
              {/* Editor Top Bar */}
              <div className="p-4 border-b border-cyan-500/10 flex flex-wrap items-center justify-between gap-3 bg-[#050811]/60">
                {/* Mobile Back Button */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMobileView('list')}
                    className="md:hidden p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  {/* Folder Selector Dropdown */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Folder className="w-3.5 h-3.5 text-cyan-400" />
                    <select
                      value={editFolderId || ''}
                      onChange={(e) => handleFolderChange(e.target.value || null)}
                      className="bg-slate-900/80 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="">No folder (Unfiled)</option>
                      {folders.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Right controls: Pin, Save Status, Delete */}
                <div className="flex items-center gap-2">
                  {/* Autosave Status Indicator */}
                  <div className="text-[11px] font-mono-nums flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/60 border border-slate-800/80">
                    {saveStatus === 'saving' && (
                      <>
                        <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />
                        <span className="text-cyan-400">Saving...</span>
                      </>
                    )}
                    {saveStatus === 'saved' && (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Saved</span>
                      </>
                    )}
                    {saveStatus === 'idle' && (
                      <span className="text-slate-500">All saved</span>
                    )}
                  </div>

                  {/* Pin toggle */}
                  <button
                    onClick={handlePinToggle}
                    className={`p-1.5 rounded-lg border text-xs transition-all flex items-center gap-1 ${
                      editIsPinned
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-semibold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title={editIsPinned ? 'Unpin note' : 'Pin note to top'}
                  >
                    <Pin className={`w-3.5 h-3.5 ${editIsPinned ? 'fill-cyan-300' : ''}`} />
                    <span className="hidden sm:inline">{editIsPinned ? 'Pinned' : 'Pin'}</span>
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => setConfirmDeleteNote(activeNote.id)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 transition-all"
                    title="Delete note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title Input */}
              <div className="px-6 pt-5 pb-2">
                <input
                  type="text"
                  value={editTitle}
                  onChange={handleTitleChange}
                  placeholder="Note Title..."
                  className="w-full bg-transparent text-xl sm:text-2xl font-bold text-white placeholder-slate-600 focus:outline-none border-b border-transparent focus:border-cyan-500/30 pb-2 transition-all"
                />
              </div>

              {/* Markdown Toolbar */}
              <div className="px-6 py-2 border-y border-slate-800/60 bg-slate-950/40 flex items-center gap-1 overflow-x-auto scrollbar-none text-slate-400">
                <button
                  type="button"
                  onClick={() => insertFormatting('**', '**')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('*', '*')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('### ')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Heading"
                >
                  <Heading className="w-3.5 h-3.5" />
                </button>
                <div className="h-4 w-[1px] bg-slate-800 mx-1" />
                <button
                  type="button"
                  onClick={() => insertFormatting('- ')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Bullet List"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('[ ] ')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Todo Checkbox"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('> ')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Quote"
                >
                  <Quote className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('`', '`')}
                  className="p-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors"
                  title="Code snippet"
                >
                  <Code className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Comfortable Text Area */}
              <div className="flex-1 p-6 overflow-y-auto">
                <textarea
                  ref={textareaRef}
                  value={editContent}
                  onChange={handleContentChange}
                  placeholder="Write your thoughts, reflections, protocols, or insights here... Markdown is supported."
                  className="w-full h-full min-h-[380px] bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none resize-none leading-relaxed font-sans"
                />
              </div>

              {/* Bottom Footer Info */}
              <div className="px-6 py-2.5 border-t border-slate-800/80 bg-[#050811]/80 text-[11px] text-slate-500 font-mono-nums flex items-center justify-between">
                <span>
                  {editContent.length} characters • {editContent.split(/\s+/).filter(Boolean).length} words
                </span>
                <span>Last updated {formatNoteDate(activeNote.updatedAt)}</span>
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-cyan-950/30 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.15)]">
                <FileText className="w-8 h-8" />
              </div>
              <div className="max-w-sm space-y-1">
                <h3 className="text-base font-bold text-white">No Note Selected</h3>
                <p className="text-xs text-slate-400">
                  Select a note from the list on the left, or create a new note to start capturing your thoughts.
                </p>
              </div>
              <button
                onClick={handleCreateNewNote}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Create New Note</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL: Folder Create / Edit                             */}
      {/* ======================================================== */}
      {isFolderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#060a16] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-cyan-400" />
                <span>{editingFolder ? 'Edit Folder' : 'New Folder'}</span>
              </h3>
              <button
                onClick={() => setIsFolderModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFolder} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Folder Name
                </label>
                <input
                  type="text"
                  required
                  value={folderNameInput}
                  onChange={(e) => setFolderNameInput(e.target.value)}
                  placeholder="e.g. Arc Reflections, Code Architecture, Quotes"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {folderColors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setFolderColorInput(c.hex)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        folderColorInput === c.hex
                          ? 'ring-2 ring-white scale-110'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {folderColorInput === c.hex && (
                        <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFolderModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
                >
                  {editingFolder ? 'Save Changes' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: Confirm Delete Note                               */}
      {/* ======================================================== */}
      {confirmDeleteNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#060a16] border border-rose-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete Note?</span>
            </h3>
            <p className="text-xs text-slate-400">
              Are you sure you want to permanently delete this note? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeleteNote(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteNoteConfirm}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer"
              >
                Delete Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: Confirm Delete Folder                             */}
      {/* ======================================================== */}
      {confirmDeleteFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#060a16] border border-rose-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete Folder &quot;{confirmDeleteFolder.name}&quot;?</span>
            </h3>
            <p className="text-xs text-slate-400">
              Notes inside this folder will not be erased; they will simply be moved to unfiled notes.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeleteFolder(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteFolderConfirm}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer"
              >
                Delete Folder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

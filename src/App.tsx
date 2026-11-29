import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createNote,
  deleteNote,
  emptyTrash,
  fetchActivity,
  fetchNotes,
  fetchSettings,
  restoreNote,
  saveSettings,
  toggleFavoriteNote,
  togglePinNote,
  updateNote,
} from './api/notesApi';
import { ConfirmModal } from './components/ConfirmModal';
import { EmptyState } from './components/EmptyState';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { NoteCard } from './components/NoteCard';
import { NoteEditorModal } from './components/NoteEditorModal';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SkeletonGrid } from './components/SkeletonGrid';
import { StatsRow } from './components/StatsRow';
import { ToastContainer } from './components/ToastContainer';
import type {
  ActivityItem,
  NavView,
  Note,
  NoteColor,
  NotePayload,
  NoteStats,
  SortOrder,
  ToastMessage,
  WorkspaceSettings,
} from './types/note';
import { exportAllNotesTxt } from './utils/noteHelpers';

const INITIAL_STATS: NoteStats = {
  totalNotes: 0,
  favoriteNotes: 0,
  createdToday: 0,
  recentlyUpdated: 0,
  trashCount: 0,
  pinnedCount: 0,
  categoryCounts: {},
};

const INITIAL_SETTINGS: WorkspaceSettings = {
  userName: 'Elena',
  theme: 'light',
  defaultColor: 'default',
  defaultSort: 'newest',
};

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [stats, setStats] = useState<NoteStats>(INITIAL_STATS);
  const [activityItems, setActivityItems] = useState<ActivityItem[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettings>(INITIAL_SETTINGS);

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [favoritesFilter, setFavoritesFilter] = useState<boolean>(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Initial settings load
  useEffect(() => {
    fetchSettings()
      .then((res) => {
        if (res.settings) {
          setSettings((prev) => ({ ...prev, ...res.settings }));
          if (res.settings.defaultSort) {
            setSortOrder(res.settings.defaultSort);
          }
        }
      })
      .catch(() => {
        // Keep defaults if settings fetch fails initially
      });
  }, []);

  const refreshActivity = useCallback(async () => {
    try {
      const res = await fetchActivity();
      setActivityItems(res.items);
    } catch {
      // Non-blocking activity feed
    }
  }, []);

  const loadNotes = useCallback(async () => {
    if (activeView === 'settings') {
      setIsLoading(false);
      return;
    }

    setLoadError(null);
    const apiView =
      activeView === 'favorites'
        ? 'favorites'
        : activeView === 'trash'
          ? 'trash'
          : 'all';

    try {
      const res = await fetchNotes({
        view: apiView,
        category: selectedCategory,
        search: debouncedSearch,
        sort: sortOrder,
        favoritesOnly:
          (activeView === 'dashboard' || activeView === 'all') && favoritesFilter,
      });
      setNotes(res.notes);
      setStats(res.stats);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to connect to database.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, [activeView, selectedCategory, debouncedSearch, sortOrder, favoritesFilter]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  useEffect(() => {
    void refreshActivity();
  }, [refreshActivity]);

  // Keyboard shortcuts: '/' or Ctrl/Cmd+K for search, 'n' for New Note
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (isTyping || editorOpen || confirmState.open) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingNote(null);
        setEditorOpen(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editorOpen, confirmState.open]);

  const handleOpenNewNote = () => {
    setEditingNote(null);
    setEditorOpen(true);
  };

  const handleOpenEditNote = (note: Note) => {
    setEditingNote(note);
    setEditorOpen(true);
  };

  const handleSaveNote = async (payload: NotePayload, existingId?: number) => {
    if (existingId) {
      await updateNote(existingId, payload);
      addToast('success', 'Note updated', `"${payload.title}" has been saved.`);
    } else {
      await createNote(payload);
      addToast('success', 'Note created', `"${payload.title}" added to your library.`);
    }
    await Promise.all([loadNotes(), refreshActivity()]);
  };

  const handleToggleFavorite = async (note: Note) => {
    const nextFav = note.favorite !== 1;
    // Optimistic update
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, favorite: nextFav ? 1 : 0 } : n))
    );
    try {
      const res = await toggleFavoriteNote(note.id, nextFav);
      setStats(res.stats);
      if (activeView === 'favorites' && !nextFav) {
        setNotes((prev) => prev.filter((n) => n.id !== note.id));
      }
      addToast(
        'info',
        nextFav ? 'Added to Favorites' : 'Removed from Favorites',
        note.title
      );
      void refreshActivity();
    } catch (err) {
      await loadNotes();
      addToast(
        'error',
        'Could not update favorite',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const handleTogglePin = async (note: Note) => {
    const nextPin = note.pinned !== 1;
    try {
      const res = await togglePinNote(note.id, nextPin);
      setStats(res.stats);
      await loadNotes();
      addToast('info', nextPin ? 'Note pinned to top' : 'Note unpinned', note.title);
      void refreshActivity();
    } catch (err) {
      addToast(
        'error',
        'Could not update pin',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const handleChangeColor = async (note: Note, color: NoteColor) => {
    setNotes((prev) => prev.map((n) => (n.id === note.id ? { ...n, color } : n)));
    try {
      await updateNote(note.id, { color });
      addToast('info', 'Note color updated');
    } catch {
      await loadNotes();
      addToast('error', 'Failed to change note color');
    }
  };

  const handleSoftDelete = (note: Note) => {
    setDeletingIds((prev) => new Set(prev).add(note.id));
    setTimeout(async () => {
      try {
        const res = await deleteNote(note.id, false);
        setStats(res.stats);
        setNotes((prev) => prev.filter((n) => n.id !== note.id));
        addToast('info', 'Moved to Recently Deleted', note.title);
        void refreshActivity();
      } catch (err) {
        addToast(
          'error',
          'Could not delete note',
          err instanceof Error ? err.message : undefined
        );
      } finally {
        setDeletingIds((prev) => {
          const next = new Set(prev);
          next.delete(note.id);
          return next;
        });
      }
    }, 220);
  };

  const handleRestore = async (note: Note) => {
    try {
      const res = await restoreNote(note.id);
      setStats(res.stats);
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
      addToast('success', 'Note restored', `"${note.title}" is back in All Notes.`);
      void refreshActivity();
    } catch (err) {
      addToast(
        'error',
        'Could not restore note',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const handleRequestPermanentDelete = (note: Note) => {
    setConfirmState({
      open: true,
      title: 'Delete note permanently?',
      description: `"${note.title}" will be permanently removed from your SQLite database and cannot be recovered.`,
      confirmLabel: 'Delete Permanently',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        setDeletingIds((prev) => new Set(prev).add(note.id));
        setTimeout(async () => {
          try {
            const res = await deleteNote(note.id, true);
            setStats(res.stats);
            setNotes((prev) => prev.filter((n) => n.id !== note.id));
            addToast('info', 'Note permanently deleted');
            void refreshActivity();
          } catch (err) {
            addToast(
              'error',
              'Failed to delete note',
              err instanceof Error ? err.message : undefined
            );
          } finally {
            setDeletingIds((prev) => {
              const next = new Set(prev);
              next.delete(note.id);
              return next;
            });
          }
        }, 200);
      },
    });
  };

  const handleRequestEmptyTrash = () => {
    setConfirmState({
      open: true,
      title: 'Empty Recently Deleted?',
      description: `All ${stats.trashCount} note${
        stats.trashCount === 1 ? '' : 's'
      } in Recently Deleted will be permanently erased.`,
      confirmLabel: 'Empty Trash',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        try {
          const res = await emptyTrash();
          setStats(res.stats);
          if (activeView === 'trash') setNotes([]);
          addToast(
            'success',
            'Recently Deleted emptied',
            `${res.deletedCount} note${res.deletedCount === 1 ? '' : 's'} removed.`
          );
          void refreshActivity();
        } catch (err) {
          addToast(
            'error',
            'Failed to empty trash',
            err instanceof Error ? err.message : undefined
          );
        }
      },
    });
  };

  const handleSaveSettings = async (updates: Partial<WorkspaceSettings>) => {
    try {
      const res = await saveSettings(updates);
      setSettings((prev) => ({ ...prev, ...res.settings }));
      if (updates.defaultSort) {
        setSortOrder(updates.defaultSort);
      }
      addToast('success', 'Settings saved');
    } catch (err) {
      addToast(
        'error',
        'Failed to save settings',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const handleToggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    void handleSaveSettings({ theme: nextTheme });
  };

  const handleExportAll = async () => {
    try {
      const res = await fetchNotes({ view: 'all', sort: 'newest' });
      if (res.notes.length === 0) {
        addToast('info', 'No active notes to export');
        return;
      }
      exportAllNotesTxt(res.notes);
      addToast('success', 'Notes exported', `Downloaded ${res.notes.length} notes as .txt`);
    } catch {
      addToast('error', 'Failed to export notes');
    }
  };

  const handleSelectActivityNote = async (noteId: number) => {
    const inCurrent = notes.find((n) => n.id === noteId);
    if (inCurrent && inCurrent.deleted === 0) {
      handleOpenEditNote(inCurrent);
      return;
    }
    setActiveView('all');
    try {
      const res = await fetchNotes({ view: 'all' });
      const target = res.notes.find((n) => n.id === noteId);
      if (target) {
        handleOpenEditNote(target);
      } else {
        setActiveView('trash');
      }
    } catch {
      // Ignore navigation error
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (activeView === 'settings' && value.trim()) {
      setActiveView('all');
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCategory('All');
    setFavoritesFilter(false);
  };

  const hasSearchOrFilter =
    Boolean(debouncedSearch) || selectedCategory !== 'All' || favoritesFilter;

  return (
    <div className="animate-page-enter relative min-h-screen flex bg-[#F7F5FF] dark:bg-[#110F1D] text-[#25213A] dark:text-[#F3F1FC] transition-colors duration-300 overflow-x-hidden">
      {/* Subtle Slowly Animated Lavender Ambient Gradient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="animate-ambient-bg absolute -top-40 -right-32 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(185,165,255,0.28)_0%,rgba(118,86,232,0.06)_50%,transparent_75%)] dark:bg-[radial-gradient(circle,rgba(118,86,232,0.22)_0%,rgba(185,165,255,0.04)_55%,transparent_75%)] blur-2xl" />
        <div className="animate-ambient-bg absolute -bottom-48 left-1/4 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(118,86,232,0.14)_0%,rgba(40,183,121,0.05)_50%,transparent_75%)] dark:bg-[radial-gradient(circle,rgba(185,165,255,0.12)_0%,transparent_70%)] blur-3xl" />
      </div>

      {/* Collapsible Sidebar */}
      <div className="relative z-20 flex">
        <Sidebar
          activeView={activeView}
          onSelectView={(view) => {
            setActiveView(view);
            if (view === 'favorites') setFavoritesFilter(false);
          }}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          stats={stats}
          userName={settings.userName}
        />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Header
          activeView={activeView}
          userName={settings.userName}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenNewNote={handleOpenNewNote}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          activityItems={activityItems}
          onSelectActivityNote={handleSelectActivityNote}
          searchInputRef={searchInputRef}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-7">
          {activeView === 'settings' ? (
            <SettingsView
              settings={settings}
              trashCount={stats.trashCount}
              totalNotes={stats.totalNotes}
              onSaveSettings={handleSaveSettings}
              onExportAllNotes={handleExportAll}
              onRequestEmptyTrash={handleRequestEmptyTrash}
            />
          ) : (
            <>
              {/* Dashboard Statistics Row */}
              {activeView === 'dashboard' && (
                isLoading ? (
                  <SkeletonGrid showStats />
                ) : (
                  <StatsRow
                    stats={stats}
                    onNavigate={(view) => setActiveView(view)}
                  />
                )
              )}

              {/* Search & Category Filter Toolbar */}
              {(!isLoading || activeView !== 'dashboard') && (
                <FilterToolbar
                  activeView={activeView}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  favoritesFilter={favoritesFilter}
                  onToggleFavoritesFilter={() => setFavoritesFilter((f) => !f)}
                  sortOrder={sortOrder}
                  onSortChange={setSortOrder}
                  totalDisplayed={notes.length}
                  trashCount={stats.trashCount}
                  onRequestEmptyTrash={handleRequestEmptyTrash}
                />
              )}

              {/* Error State */}
              {loadError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/25 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-700 dark:text-rose-300"
                >
                  <span>{loadError}</span>
                  <button
                    type="button"
                    onClick={() => void loadNotes()}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Notes Display Grid / Loading Skeleton / Empty State */}
              {isLoading ? (
                activeView !== 'dashboard' && <SkeletonGrid />
              ) : notes.length === 0 ? (
                <EmptyState
                  activeView={activeView}
                  hasSearchOrFilter={hasSearchOrFilter}
                  onCreateNote={handleOpenNewNote}
                  onClearFilters={handleClearFilters}
                />
              ) : (
                <section
                  aria-label="Notes grid"
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
                >
                  {notes.map((note, index) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      index={index}
                      isTrashView={activeView === 'trash'}
                      isDeleting={deletingIds.has(note.id)}
                      onEdit={handleOpenEditNote}
                      onToggleFavorite={handleToggleFavorite}
                      onTogglePin={handleTogglePin}
                      onChangeColor={handleChangeColor}
                      onSoftDelete={handleSoftDelete}
                      onRestore={handleRestore}
                      onPermanentDelete={handleRequestPermanentDelete}
                    />
                  ))}
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* Create / Edit Note Modal */}
      <NoteEditorModal
        isOpen={editorOpen}
        editingNote={editingNote}
        defaultColor={settings.defaultColor}
        onClose={() => {
          setEditorOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSaveNote}
      />

      {/* Confirmation Dialog for Permanent Deletion */}
      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />

      {/* Slide-In Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

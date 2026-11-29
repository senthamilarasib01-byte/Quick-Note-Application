import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { ActivityItem, NavView, ThemeMode } from '../types/note';
import { formatFullDateToday, formatRelativeTime, getTimeGreeting } from '../utils/noteHelpers';

interface HeaderProps {
  activeView: NavView;
  userName: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenNewNote: () => void;
  onOpenMobileMenu: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activityItems: ActivityItem[];
  onSelectActivityNote: (noteId: number) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const VIEW_DESCRIPTIONS: Record<NavView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Your thoughts, beautifully organized.',
    subtitle: 'Capture ideas, keep priorities clear, and revisit favorite notes anytime.',
  },
  all: {
    title: 'All Notes',
    subtitle: 'Browse, search, and organize every active note in your library.',
  },
  favorites: {
    title: 'Favorites',
    subtitle: 'Quick access to the notes you return to most often.',
  },
  trash: {
    title: 'Recently Deleted',
    subtitle: 'Restore notes back to your workspace or remove them permanently.',
  },
  settings: {
    title: 'Workspace Settings',
    subtitle: 'Customize your appearance, default editor preferences, and exports.',
  },
};

export function Header({
  activeView,
  userName,
  searchQuery,
  onSearchChange,
  onOpenNewNote,
  onOpenMobileMenu,
  theme,
  onToggleTheme,
  activityItems,
  onSelectActivityNote,
  searchInputRef,
}: HeaderProps) {
  const [activityOpen, setActivityOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setActivityOpen(false);
      }
    }
    if (activityOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activityOpen]);

  const headerCopy = VIEW_DESCRIPTIONS[activeView];
  const todayStr = formatFullDateToday();

  return (
    <header className="sticky top-0 z-30 border-b border-[#7656E8]/10 dark:border-[#B9A5FF]/12 bg-[#F7F5FF]/85 dark:bg-[#110F1D]/85 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-4">
        {/* Top Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#7656E8]/14 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] text-[#25213A] dark:text-[#F3F1FC] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="text-xs font-medium text-[#6B6488] dark:text-[#A49EC2] font-[family-name:var(--font-mono)] tabular-nums">
                {getTimeGreeting()}, {userName} · {todayStr}
              </p>
            </div>
          </div>

          {/* Search + Utility Actions */}
          <div className="flex flex-1 sm:flex-initial items-center justify-end gap-2.5 sm:gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64 md:w-72 lg:w-80 group">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B7499] transition-colors duration-200 group-focus-within:text-[#7656E8] dark:group-focus-within:text-[#B9A5FF]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search title or content..."
                aria-label="Search notes"
                className="h-10 w-full rounded-xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] pl-10 pr-14 text-sm text-[#25213A] dark:text-[#F3F1FC] placeholder:text-[#8B85A6] transition-all duration-200 focus:border-[#7656E8] dark:focus:border-[#B9A5FF] focus:outline-none focus:ring-3 focus:ring-[#7656E8]/15"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7B7499] hover:text-[#25213A] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none hidden sm:inline-flex items-center rounded border border-[#7656E8]/15 dark:border-[#B9A5FF]/18 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#8B85A6] absolute right-2.5 top-1/2 -translate-y-1/2">
                  /
                </kbd>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] text-[#5A5472] dark:text-[#C5BFEA] transition-colors duration-200 hover:border-[#7656E8]/35 hover:text-[#7656E8] dark:hover:text-[#B9A5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>

            {/* Recent Activity Bell */}
            <div className="relative" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setActivityOpen((prev) => !prev)}
                aria-label="Recent note activity"
                aria-expanded={activityOpen}
                title="Recent activity"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] text-[#5A5472] dark:text-[#C5BFEA] transition-colors duration-200 hover:border-[#7656E8]/35 hover:text-[#7656E8] dark:hover:text-[#B9A5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
              >
                <Bell className="h-[18px] w-[18px]" />
              </button>

              {activityOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/18 bg-white dark:bg-[#19162B] p-3 shadow-xl shadow-[#25213A]/10 dark:shadow-black/40 animate-modal-in z-40">
                  <div className="mb-2 flex items-center justify-between px-2 py-1">
                    <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC]">
                      Recent Activity
                    </h3>
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#7B7499] tabular-nums">
                      {activityItems.length} updates
                    </span>
                  </div>
                  {activityItems.length === 0 ? (
                    <p className="px-2 py-6 text-center text-xs text-[#7B7499]">
                      No note activity recorded yet.
                    </p>
                  ) : (
                    <ul className="max-h-72 space-y-1 overflow-y-auto">
                      {activityItems.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setActivityOpen(false);
                              onSelectActivityNote(item.id);
                            }}
                            className="flex w-full flex-col rounded-xl px-2.5 py-2 text-left transition-colors duration-150 hover:bg-[#F7F5FF] dark:hover:bg-[#231E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
                          >
                            <span className="truncate text-xs font-semibold text-[#25213A] dark:text-[#F3F1FC]">
                              {item.title}
                            </span>
                            <span className="mt-0.5 text-[11px] text-[#7B7499] dark:text-[#9A94B8]">
                              {item.deleted ? 'Moved to Recently Deleted' : item.category} ·{' '}
                              {formatRelativeTime(item.updated_at)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Primary CTA: Create New Note */}
            <button
              type="button"
              onClick={onOpenNewNote}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#7656E8] px-4 text-sm font-semibold text-white shadow-sm shadow-[#7656E8]/30 transition-all duration-200 hover:scale-[1.02] hover:bg-[#6746DF] hover:shadow-md hover:shadow-[#7656E8]/35 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#110F1D]"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Create New Note</span>
            </button>
          </div>
        </div>

        {/* Hero Title & Welcome Copy */}
        <div className="mt-4 flex flex-col gap-1">
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-[28px] font-bold tracking-tight text-[#25213A] dark:text-[#F3F1FC] [text-wrap:balance]">
            {headerCopy.title}
          </h1>
          <p className="text-sm text-[#645E7E] dark:text-[#ABA5C6] max-w-2xl">
            {headerCopy.subtitle}
          </p>
        </div>
      </div>
    </header>
  );
}

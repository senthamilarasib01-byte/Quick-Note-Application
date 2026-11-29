import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  LayoutDashboard,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type { NavView, NoteStats } from '../types/note';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  stats: NoteStats;
  userName: string;
}

interface NavItem {
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
  count?: number;
}

export function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  stats,
  userName,
}: SidebarProps) {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'all', label: 'All Notes', icon: FileText, count: stats.totalNotes },
    { id: 'favorites', label: 'Favorites', icon: Heart, count: stats.favoriteNotes },
    { id: 'trash', label: 'Recently Deleted', icon: Trash2, count: stats.trashCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (view: NavView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col justify-between px-3 py-5">
        <div>
          {/* Brand Header */}
          <div
            className={`mb-7 flex items-center ${
              isCollapsed ? 'justify-center' : 'justify-between px-2'
            }`}
          >
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
              aria-label="QuickNote Home"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7656E8] text-white shadow-sm shadow-[#7656E8]/25">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 4.5C6 3.67157 6.67157 3 7.5 3H14.5L19 7.5V19.5C19 20.3284 18.3284 21 17.5 21H7.5C6.67157 21 6 20.3284 6 19.5V4.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 3V8H19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.5 12.5H15.5M9.5 16H13.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              {!isCollapsed && (
                <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#25213A] dark:text-[#F3F1FC] whitespace-nowrap">
                  QuickNote
                </span>
              )}
            </button>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#645E7E] hover:bg-[#7656E8]/8 hover:text-[#25213A] dark:text-[#A9A3C4] dark:hover:bg-[#B9A5FF]/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              !isCollapsed && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#645E7E] transition-colors duration-200 hover:bg-[#7656E8]/8 hover:text-[#25213A] dark:text-[#A9A3C4] dark:hover:bg-[#B9A5FF]/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )
            )}
          </div>

          {!isMobile && isCollapsed && (
            <div className="mb-4 flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#645E7E] transition-colors duration-200 hover:bg-[#7656E8]/8 hover:text-[#25213A] dark:text-[#A9A3C4] dark:hover:bg-[#B9A5FF]/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Primary Navigation */}
          <nav aria-label="Workspace navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex w-full min-h-[42px] items-center rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                    isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } ${
                    isActive
                      ? 'bg-[#7656E8] text-white shadow-sm shadow-[#7656E8]/25'
                      : 'text-[#5A5472] hover:bg-[#7656E8]/8 hover:text-[#25213A] dark:text-[#ABA5C6] dark:hover:bg-[#B9A5FF]/10 dark:hover:text-[#F3F1FC]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                        isActive ? '' : 'group-hover:scale-105'
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="text-sm font-medium whitespace-nowrap truncate">
                        {item.label}
                      </span>
                    )}
                  </span>

                  {!isCollapsed && typeof item.count === 'number' && (
                    <span
                      className={`font-[family-name:var(--font-mono)] text-xs tabular-nums ${
                        isActive
                          ? 'text-white/90'
                          : 'text-[#847EA0] dark:text-[#847EA0]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="pt-4 border-t border-[#7656E8]/10 dark:border-[#B9A5FF]/12">
          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            title={isCollapsed ? `${userName} — Workspace Settings` : undefined}
            className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors duration-200 hover:bg-[#7656E8]/8 dark:hover:bg-[#B9A5FF]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#7656E8]/20 bg-[#EDE7FE] dark:bg-[#231C3E]">
              <img
                src="/src/assets/images/avatar_workspace_owner_1795933777588.jpg"
                alt={`${userName} profile avatar`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC]">
                  {userName}
                </p>
                <p className="truncate text-xs text-[#6E6888] dark:text-[#9A94B8]">
                  Personal Workspace
                </p>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[#7656E8]/10 dark:border-[#B9A5FF]/12 bg-white/80 dark:bg-[#161326]/85 backdrop-blur-md transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-[256px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#25213A]/35 dark:bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-[272px] bg-white dark:bg-[#161326] border-r border-[#7656E8]/12 dark:border-[#B9A5FF]/14 shadow-xl animate-modal-in">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

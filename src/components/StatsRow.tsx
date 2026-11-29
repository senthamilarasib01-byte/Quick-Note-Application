import { CalendarDays, Clock, FileText, Heart } from 'lucide-react';
import type { NavView, NoteStats } from '../types/note';

interface StatsRowProps {
  stats: NoteStats;
  onNavigate: (view: NavView) => void;
}

export function StatsRow({ stats, onNavigate }: StatsRowProps) {
  const cards = [
    {
      label: 'Total Notes',
      value: stats.totalNotes,
      detail: `${stats.pinnedCount} pinned`,
      icon: FileText,
      iconBg: 'bg-[#EDE7FE] text-[#7656E8] dark:bg-[#2A214A] dark:text-[#B9A5FF]',
      onClick: () => onNavigate('all'),
    },
    {
      label: 'Favorite Notes',
      value: stats.favoriteNotes,
      detail: 'Starred highlights',
      icon: Heart,
      iconBg: 'bg-[#FFEAF1] text-[#D9467A] dark:bg-[#3A1E2B] dark:text-[#F472B6]',
      onClick: () => onNavigate('favorites'),
    },
    {
      label: 'Created Today',
      value: stats.createdToday,
      detail: 'Captured in last 24h',
      icon: CalendarDays,
      iconBg: 'bg-[#E6F9F0] text-[#28B779] dark:bg-[#143025] dark:text-[#4ADE80]',
      onClick: () => onNavigate('all'),
    },
    {
      label: 'Recently Updated',
      value: stats.recentlyUpdated,
      detail: 'Edited in last 24h',
      icon: Clock,
      iconBg: 'bg-[#E8F3FF] text-[#3B82F6] dark:bg-[#162742] dark:text-[#60A5FA]',
      onClick: () => onNavigate('all'),
    },
  ];

  return (
    <section aria-label="Workspace statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={card.onClick}
            style={{ animationDelay: `${index * 60}ms` }}
            className="animate-card-enter group flex flex-col justify-between rounded-2xl border border-[#7656E8]/10 dark:border-[#B9A5FF]/12 bg-white dark:bg-[#19162B] p-4 sm:p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7656E8]/28 dark:hover:border-[#B9A5FF]/28 hover:shadow-md hover:shadow-[#7656E8]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-[#645E7E] dark:text-[#ABA5C6]">
                {card.label}
              </span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#25213A] dark:text-[#F3F1FC] tabular-nums">
                {card.value}
              </span>
              <span className="text-xs text-[#7E789B] dark:text-[#928CAF] truncate">
                {card.detail}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}

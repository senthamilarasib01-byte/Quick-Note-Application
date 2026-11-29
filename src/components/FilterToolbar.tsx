import { ArrowUpDown, Heart, Trash2 } from 'lucide-react';
import type { NavView, SortOrder } from '../types/note';
import { CATEGORIES } from '../utils/noteHelpers';

interface FilterToolbarProps {
  activeView: NavView;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  favoritesFilter: boolean;
  onToggleFavoritesFilter: () => void;
  sortOrder: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  totalDisplayed: number;
  trashCount: number;
  onRequestEmptyTrash: () => void;
}

export function FilterToolbar({
  activeView,
  selectedCategory,
  onSelectCategory,
  favoritesFilter,
  onToggleFavoritesFilter,
  sortOrder,
  onSortChange,
  totalDisplayed,
  trashCount,
  onRequestEmptyTrash,
}: FilterToolbarProps) {
  const categoryOptions = ['All', ...CATEGORIES];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Segmented Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter notes by category"
        className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#7656E8]/10 dark:border-[#B9A5FF]/12 bg-white/85 dark:bg-[#19162B]/90 p-1"
      >
        {categoryOptions.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(cat)}
              className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                isActive
                  ? 'bg-[#7656E8] text-white shadow-xs'
                  : 'text-[#645E7E] hover:bg-[#F7F5FF] hover:text-[#25213A] dark:text-[#ABA5C6] dark:hover:bg-[#231E3A] dark:hover:text-[#F3F1FC]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Right Controls: Favorites toggle, Sort, Count, or Empty Trash */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <span className="font-[family-name:var(--font-mono)] text-xs text-[#6E6888] dark:text-[#9A94B8] tabular-nums mr-1">
          {totalDisplayed} {totalDisplayed === 1 ? 'note' : 'notes'}
        </span>

        {(activeView === 'dashboard' || activeView === 'all') && (
          <button
            type="button"
            onClick={onToggleFavoritesFilter}
            aria-pressed={favoritesFilter}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
              favoritesFilter
                ? 'border-[#D9467A]/35 bg-[#FFEAF1] text-[#BE185D] dark:border-[#F472B6]/35 dark:bg-[#3A1E2B] dark:text-[#F472B6]'
                : 'border-[#7656E8]/14 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] text-[#5A5472] dark:text-[#ABA5C6] hover:border-[#7656E8]/35'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favoritesFilter ? 'fill-current' : ''}`} />
            <span>Favorites</span>
          </button>
        )}

        <div className="relative flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#7B7499]" />
          <select
            aria-label="Sort notes"
            value={sortOrder}
            onChange={(e) => onSortChange(e.target.value as SortOrder)}
            className="h-9 appearance-none rounded-xl border border-[#7656E8]/14 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] pl-8 pr-7 text-xs font-semibold text-[#25213A] dark:text-[#F3F1FC] transition-colors duration-200 hover:border-[#7656E8]/35 focus:border-[#7656E8] focus:outline-none focus:ring-2 focus:ring-[#7656E8]/20"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="updated">Recently Updated</option>
          </select>
        </div>

        {activeView === 'trash' && trashCount > 0 && (
          <button
            type="button"
            onClick={onRequestEmptyTrash}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-50 dark:bg-rose-950/40 px-3 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors duration-200 hover:bg-rose-100 dark:hover:bg-rose-950/70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Empty Trash</span>
          </button>
        )}
      </div>
    </div>
  );
}

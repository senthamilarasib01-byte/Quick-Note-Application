import { useState } from 'react';
import { FilePlus2, NotebookPen, RotateCcw } from 'lucide-react';
import type { NavView } from '../types/note';

interface EmptyStateProps {
  activeView: NavView;
  hasSearchOrFilter: boolean;
  onCreateNote: () => void;
  onClearFilters: () => void;
}

export function EmptyState({
  activeView,
  hasSearchOrFilter,
  onCreateNote,
  onClearFilters,
}: EmptyStateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  let title = 'Your notebook is ready';
  let description =
    'Capture a quick idea, meeting summary, or daily checklist to get started.';

  if (hasSearchOrFilter) {
    title = 'No matching notes found';
    description =
      'Try clearing your search query or switching category filters to view more notes.';
  } else if (activeView === 'favorites') {
    title = 'No favorite notes yet';
    description =
      'Click the heart icon on any note card to pin your go-to thoughts right here.';
  } else if (activeView === 'trash') {
    title = 'Recently Deleted is empty';
    description =
      'Notes you delete appear here safely until you restore or permanently remove them.';
  }

  return (
    <div className="animate-card-enter mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-[#7656E8]/12 dark:border-[#B9A5FF]/14 bg-white/90 dark:bg-[#19162B]/90 p-8 sm:p-10 text-center">
      <div className="mb-6 w-52 overflow-hidden rounded-xl border border-[#7656E8]/12 dark:border-[#B9A5FF]/14 bg-[#F4F0FF] dark:bg-[#231C3E]">
        {!imgFailed ? (
          <img
            src="/src/assets/images/empty_notes_illustration_1795933777956.jpg"
            alt="Minimalist open linen notebook and lavender fountain pen"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center text-[#7656E8] dark:text-[#B9A5FF]">
            <NotebookPen className="h-10 w-10" />
          </div>
        )}
      </div>

      <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#25213A] dark:text-[#F3F1FC]">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#645E7E] dark:text-[#ABA5C6]">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasSearchOrFilter ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#7656E8] px-5 text-sm font-semibold text-white shadow-sm shadow-[#7656E8]/25 transition-all hover:bg-[#6746DF] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Filters</span>
          </button>
        ) : activeView !== 'trash' ? (
          <button
            type="button"
            onClick={onCreateNote}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#7656E8] px-5 text-sm font-semibold text-white shadow-sm shadow-[#7656E8]/25 transition-all hover:scale-[1.02] hover:bg-[#6746DF] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Create your first note</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

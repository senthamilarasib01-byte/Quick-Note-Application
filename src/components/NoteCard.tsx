import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  Heart,
  MoreVertical,
  Pin,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { Note, NoteColor } from '../types/note';
import {
  countWords,
  exportSingleNoteTxt,
  formatRelativeTime,
  formatShortDate,
  NOTE_COLORS,
} from '../utils/noteHelpers';

interface NoteCardProps {
  note: Note;
  index: number;
  isTrashView: boolean;
  isDeleting: boolean;
  onEdit: (note: Note) => void;
  onToggleFavorite: (note: Note) => void;
  onTogglePin: (note: Note) => void;
  onChangeColor: (note: Note, color: NoteColor) => void;
  onSoftDelete: (note: Note) => void;
  onRestore: (note: Note) => void;
  onPermanentDelete: (note: Note) => void;
}

export function NoteCard({
  note,
  index,
  isTrashView,
  isDeleting,
  onEdit,
  onToggleFavorite,
  onTogglePin,
  onChangeColor,
  onSoftDelete,
  onRestore,
  onPermanentDelete,
}: NoteCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  const colorTheme = NOTE_COLORS[note.color] ?? NOTE_COLORS.default;
  const wordCount = countWords(note.content);
  const isFav = note.favorite === 1;
  const isPinned = note.pinned === 1;

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartAnimating(true);
    setTimeout(() => setHeartAnimating(false), 400);
    onToggleFavorite(note);
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
      className={`animate-card-enter group relative flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-[3px] hover:shadow-lg hover:shadow-[#7656E8]/10 dark:hover:shadow-black/35 ${
        colorTheme.cardClass
      } ${isDeleting ? 'scale-90 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
    >
      {/* Top Header: Title + Pin + Three-Dot Menu */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => !isTrashView && onEdit(note)}
            className={`text-left flex-1 min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
              isTrashView ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            <h3 className="font-[family-name:var(--font-display)] text-base sm:text-[17px] font-semibold leading-snug text-[#25213A] dark:text-[#F3F1FC] line-clamp-2 group-hover:text-[#7656E8] dark:group-hover:text-[#B9A5FF] transition-colors duration-200">
              {note.title}
            </h3>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            {isPinned && !isTrashView && (
              <button
                type="button"
                onClick={() => onTogglePin(note)}
                title="Pinned note (click to unpin)"
                aria-label="Unpin note"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7656E8] dark:text-[#B9A5FF] hover:bg-black/5 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
              >
                <Pin className="h-3.5 w-3.5 fill-current" />
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Note options"
                aria-expanded={menuOpen}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B6488] dark:text-[#ABA5C6] transition-colors hover:bg-black/5 hover:text-[#25213A] dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/18 bg-white dark:bg-[#1E1A33] p-1.5 shadow-xl shadow-[#25213A]/12 dark:shadow-black/50 z-20 animate-modal-in">
                  {!isTrashView ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onEdit(note);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#25213A] dark:text-[#F3F1FC] hover:bg-[#F7F5FF] dark:hover:bg-[#292344]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit Note</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onTogglePin(note);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#25213A] dark:text-[#F3F1FC] hover:bg-[#F7F5FF] dark:hover:bg-[#292344]"
                      >
                        <Pin className="h-3.5 w-3.5" />
                        <span>{isPinned ? 'Unpin Note' : 'Pin Note'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          exportSingleNoteTxt(note);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#25213A] dark:text-[#F3F1FC] hover:bg-[#F7F5FF] dark:hover:bg-[#292344]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export as .txt</span>
                      </button>

                      <div className="my-1.5 border-t border-[#7656E8]/10 dark:border-[#B9A5FF]/12 pt-1.5 px-2">
                        <p className="mb-1.5 text-[11px] font-medium text-[#7B7499]">
                          Card Color
                        </p>
                        <div className="flex items-center gap-1.5">
                          {(Object.keys(NOTE_COLORS) as NoteColor[]).map((colorKey) => {
                            const swatch = NOTE_COLORS[colorKey];
                            const selected = note.color === colorKey;
                            return (
                              <button
                                key={colorKey}
                                type="button"
                                onClick={() => {
                                  onChangeColor(note, colorKey);
                                  setMenuOpen(false);
                                }}
                                title={swatch.label}
                                aria-label={`Set color ${swatch.label}`}
                                style={{ backgroundColor: swatch.swatch }}
                                className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
                                  selected
                                    ? 'border-[#7656E8] ring-2 ring-[#7656E8]/40'
                                    : 'border-black/15 dark:border-white/25'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <div className="my-1 border-t border-[#7656E8]/10 dark:border-[#B9A5FF]/12" />

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSoftDelete(note);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Move to Trash</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onRestore(note);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#28B779] hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Restore Note</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onPermanentDelete(note);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Permanently</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Note Preview Content */}
        <p
          onClick={() => !isTrashView && onEdit(note)}
          className={`mt-2.5 text-sm leading-relaxed text-[#524C6B] dark:text-[#C5BFEA] line-clamp-3 whitespace-pre-line ${
            isTrashView ? '' : 'cursor-pointer'
          }`}
        >
          {note.content}
        </p>
      </div>

      {/* Footer: Clean Unboxed Metadata + Actions */}
      <div className="mt-5 pt-3.5 border-t border-black/6 dark:border-white/8 flex items-center justify-between gap-2">
        <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6E6888] dark:text-[#9E98BC]">
          <span className="font-medium text-[#4A4366] dark:text-[#D5D0F0]">
            {note.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-[family-name:var(--font-mono)] tabular-nums" title={`Created ${formatShortDate(note.created_at)}`}>
            {formatShortDate(note.created_at)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-[family-name:var(--font-mono)] tabular-nums" title="Last updated">
            {formatRelativeTime(note.updated_at)}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline font-[family-name:var(--font-mono)] tabular-nums">
            {wordCount}w
          </span>
        </div>

        {/* Card Action Buttons */}
        {!isTrashView ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleHeartClick}
              aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
              title={isFav ? 'Remove from favorites' : 'Mark as favorite'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                isFav
                  ? 'text-[#E11D64] dark:text-[#F472B6] bg-[#E11D64]/10'
                  : 'text-[#7B7499] dark:text-[#9E98BC] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#E11D64]'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFav ? 'fill-current' : ''} ${
                  heartAnimating ? 'animate-heart-pop' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => onEdit(note)}
              aria-label="Edit note"
              title="Edit note"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7B7499] dark:text-[#9E98BC] transition-colors duration-200 hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#7656E8] dark:hover:text-[#B9A5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
            >
              <Edit3 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onSoftDelete(note)}
              aria-label="Delete note"
              title="Move to Recently Deleted"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7B7499] dark:text-[#9E98BC] transition-colors duration-200 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onRestore(note)}
              title="Restore note"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#28B779] hover:bg-[#28B779]/10 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28B779]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore</span>
            </button>
            <button
              type="button"
              onClick={() => onPermanentDelete(note)}
              title="Delete permanently"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

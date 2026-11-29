import { useEffect, useRef, useState } from 'react';
import { Heart, Loader2, Pin, X } from 'lucide-react';
import type { Note, NoteColor, NotePayload } from '../types/note';
import { CATEGORIES, countWords, NOTE_COLORS } from '../utils/noteHelpers';

interface NoteEditorModalProps {
  isOpen: boolean;
  editingNote: Note | null;
  defaultColor: NoteColor;
  onClose: () => void;
  onSave: (payload: NotePayload, existingId?: number) => Promise<void>;
}

export function NoteEditorModal({
  isOpen,
  editingNote,
  defaultColor,
  onClose,
  onSave,
}: NoteEditorModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Personal');
  const [color, setColor] = useState<NoteColor>('default');
  const [favorite, setFavorite] = useState(false);
  const [pinned, setPinned] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [savePhase, setSavePhase] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [isClosing, setIsClosing] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setSavePhase('idle');
      setValidationError(null);
      if (editingNote) {
        setTitle(editingNote.title);
        setContent(editingNote.content);
        setCategory(editingNote.category);
        setColor(editingNote.color);
        setFavorite(editingNote.favorite === 1);
        setPinned(editingNote.pinned === 1);
      } else {
        setTitle('');
        setContent('');
        setCategory('Personal');
        setColor(defaultColor);
        setFavorite(false);
        setPinned(false);
      }
      setTimeout(() => titleInputRef.current?.focus(), 60);
    }
  }, [isOpen, editingNote, defaultColor]);

  const triggerClose = () => {
    if (savePhase === 'saving') return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void handleSubmit();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (savePhase !== 'idle') return;

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setValidationError('Please enter a title before saving your note.');
      titleInputRef.current?.focus();
      return;
    }
    if (!trimmedContent) {
      setValidationError('Please add some note content before saving.');
      return;
    }

    setValidationError(null);
    setSavePhase('saving');
    try {
      await onSave(
        {
          title: trimmedTitle,
          content: trimmedContent,
          category,
          color,
          favorite,
          pinned,
        },
        editingNote?.id
      );
      setSavePhase('saved');
      setTimeout(() => {
        setIsClosing(true);
        setTimeout(() => {
          setIsClosing(false);
          onClose();
        }, 180);
      }, 550);
    } catch (err) {
      setSavePhase('idle');
      setValidationError(
        err instanceof Error ? err.message : 'Unable to save note. Please try again.'
      );
    }
  };

  if (!isOpen) return null;

  const charCount = content.length;
  const words = countWords(content);
  const surfaceStyle = NOTE_COLORS[color] ?? NOTE_COLORS.default;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={triggerClose}
        aria-hidden="true"
        className={`fixed inset-0 bg-[#25213A]/40 dark:bg-black/65 backdrop-blur-sm transition-opacity duration-200 ${
          isClosing ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Modal Panel */}
      <form
        onSubmit={handleSubmit}
        className={`relative z-10 flex w-full max-w-2xl flex-col rounded-2xl border shadow-2xl shadow-[#25213A]/20 dark:shadow-black/60 transition-colors duration-200 ${
          surfaceStyle.cardClass
        } ${isClosing ? 'animate-modal-out' : 'animate-modal-in'}`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-black/8 dark:border-white/10 px-5 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <h2
              id="editor-modal-title"
              className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold text-[#25213A] dark:text-[#F3F1FC]"
            >
              {editingNote ? 'Edit Note' : 'Create New Note'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPinned((p) => !p)}
              aria-pressed={pinned}
              title={pinned ? 'Unpin note' : 'Pin note to top'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                pinned
                  ? 'border-[#7656E8]/35 bg-[#7656E8]/12 text-[#7656E8] dark:text-[#B9A5FF]'
                  : 'border-transparent text-[#6E6888] hover:bg-black/5 dark:text-[#ABA5C6] dark:hover:bg-white/10'
              }`}
            >
              <Pin className={`h-4 w-4 ${pinned ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setFavorite((f) => !f)}
              aria-pressed={favorite}
              title={favorite ? 'Remove favorite' : 'Mark as favorite'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                favorite
                  ? 'border-[#E11D64]/30 bg-[#E11D64]/10 text-[#E11D64] dark:text-[#F472B6]'
                  : 'border-transparent text-[#6E6888] hover:bg-black/5 dark:text-[#ABA5C6] dark:hover:bg-white/10'
              }`}
            >
              <Heart className={`h-4 w-4 ${favorite ? 'fill-current animate-heart-pop' : ''}`} />
            </button>

            <button
              type="button"
              onClick={triggerClose}
              aria-label="Close editor"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6E6888] hover:bg-black/5 hover:text-[#25213A] dark:text-[#ABA5C6] dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 sm:px-6 py-5">
          {validationError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/25 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {validationError}
            </div>
          )}

          <div>
            <label htmlFor="note-title-input" className="sr-only">
              Note Title
            </label>
            <input
              ref={titleInputRef}
              id="note-title-input"
              type="text"
              maxLength={180}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Give your note a clear title..."
              className="w-full bg-transparent font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#25213A] dark:text-[#F3F1FC] placeholder:text-[#8E88A8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="note-content-input" className="sr-only">
              Note Content
            </label>
            <textarea
              id="note-content-input"
              rows={8}
              maxLength={50000}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Write down your thoughts, tasks, or meeting notes..."
              className="w-full resize-y rounded-xl border border-black/10 dark:border-white/10 bg-white/55 dark:bg-black/15 p-3.5 text-sm sm:text-[15px] leading-relaxed text-[#25213A] dark:text-[#F3F1FC] placeholder:text-[#8E88A8] focus:border-[#7656E8] dark:focus:border-[#B9A5FF] focus:outline-none focus:ring-2 focus:ring-[#7656E8]/15"
            />
          </div>

          {/* Category + Card Color Controls */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="note-category-select"
                className="text-xs font-semibold text-[#5A5472] dark:text-[#C5BFEA]"
              >
                Category
              </label>
              <select
                id="note-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 rounded-xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#19162B] px-3 text-xs font-semibold text-[#25213A] dark:text-[#F3F1FC] focus:border-[#7656E8] focus:outline-none focus:ring-2 focus:ring-[#7656E8]/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-[#5A5472] dark:text-[#C5BFEA]">
                Color
              </span>
              <div className="flex items-center gap-2">
                {(Object.keys(NOTE_COLORS) as NoteColor[]).map((colorKey) => {
                  const item = NOTE_COLORS[colorKey];
                  const isSelected = color === colorKey;
                  return (
                    <button
                      key={colorKey}
                      type="button"
                      onClick={() => setColor(colorKey)}
                      title={item.label}
                      aria-label={`Select ${item.label} color`}
                      aria-pressed={isSelected}
                      style={{ backgroundColor: item.swatch }}
                      className={`h-6 w-6 rounded-full border transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                        isSelected
                          ? 'scale-110 border-[#7656E8] ring-2 ring-[#7656E8]/40'
                          : 'border-black/18 dark:border-white/25'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer: Word & Character Counter + Save/Cancel */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 dark:border-white/10 px-5 sm:px-6 py-4">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#6E6888] dark:text-[#9E98BC] tabular-nums">
            <span>{words} {words === 1 ? 'word' : 'words'}</span>
            <span aria-hidden="true">·</span>
            <span>{charCount} characters</span>
            <span className="hidden sm:inline text-[#8E88A8]">· Ctrl+Enter to save</span>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={triggerClose}
              disabled={savePhase === 'saving'}
              className="h-10 rounded-xl border border-black/12 dark:border-white/15 bg-white/70 dark:bg-white/5 px-4 text-sm font-semibold text-[#524C6B] dark:text-[#D5D0F0] transition-colors hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={savePhase !== 'idle'}
              className={`inline-flex h-10 min-w-[126px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8] ${
                savePhase === 'saved'
                  ? 'bg-[#28B779] shadow-[#28B779]/30'
                  : 'bg-[#7656E8] hover:bg-[#6746DF] shadow-[#7656E8]/30'
              }`}
            >
              {savePhase === 'saving' && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              )}
              {savePhase === 'saved' && (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-check-draw"
                    />
                  </svg>
                  <span>Saved</span>
                </>
              )}
              {savePhase === 'idle' && (
                <span>{editingNote ? 'Update Note' : 'Save Note'}</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

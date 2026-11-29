import type { Note, NoteCategory, NoteColor } from '../types/note';

export const CATEGORIES: NoteCategory[] = [
  'Personal',
  'Work',
  'Ideas',
  'Study',
  'Tasks',
  'General',
];

export interface NoteColorStyle {
  id: NoteColor;
  label: string;
  swatch: string;
  cardClass: string;
}

export const NOTE_COLORS: Record<NoteColor, NoteColorStyle> = {
  default: {
    id: 'default',
    label: 'Paper White',
    swatch: '#FFFFFF',
    cardClass:
      'bg-white dark:bg-[#19162B] border-[#7656E8]/12 dark:border-[#B9A5FF]/14',
  },
  lavender: {
    id: 'lavender',
    label: 'Soft Lavender',
    swatch: '#EDE7FE',
    cardClass:
      'bg-[#F4F0FF] dark:bg-[#231C3E] border-[#7656E8]/18 dark:border-[#B9A5FF]/22',
  },
  mint: {
    id: 'mint',
    label: 'Sage Mint',
    swatch: '#DCFCE7',
    cardClass:
      'bg-[#ECFDF4] dark:bg-[#132B24] border-[#28B779]/22 dark:border-[#28B779]/28',
  },
  peach: {
    id: 'peach',
    label: 'Warm Peach',
    swatch: '#FFEDD5',
    cardClass:
      'bg-[#FFF4EC] dark:bg-[#2E1F1A] border-[#E07A4B]/20 dark:border-[#E07A4B]/26',
  },
  sky: {
    id: 'sky',
    label: 'Pale Sky',
    swatch: '#E0F2FE',
    cardClass:
      'bg-[#EEF7FF] dark:bg-[#162338] border-[#3B82F6]/18 dark:border-[#60A5FA]/24',
  },
  butter: {
    id: 'butter',
    label: 'Soft Butter',
    swatch: '#FEF9C3',
    cardClass:
      'bg-[#FEFBE8] dark:bg-[#292414] border-[#CA8A04]/18 dark:border-[#EAB308]/24',
  },
};

export function parseSqliteDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  const normalized = dateStr.includes('T')
    ? dateStr
    : `${dateStr.replace(' ', 'T')}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function formatShortDate(dateStr: string): string {
  const date = parseSqliteDate(dateStr);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeTime(dateStr: string): string {
  const date = parseSqliteDate(dateStr);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatShortDate(dateStr);
}

export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatFullDateToday(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSingleNoteTxt(note: Note): void {
  const safeName =
    note.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `note-${note.id}`;
  const body = [
    note.title,
    '='.repeat(Math.min(note.title.length, 60)),
    `Category: ${note.category}`,
    `Created: ${parseSqliteDate(note.created_at).toLocaleString()}`,
    `Updated: ${parseSqliteDate(note.updated_at).toLocaleString()}`,
    '',
    note.content,
    '',
  ].join('\n');
  downloadTextFile(`${safeName}.txt`, body);
}

export function exportAllNotesTxt(notes: Note[]): void {
  const body = notes
    .map((note) =>
      [
        `# ${note.title}`,
        `Category: ${note.category} | Updated: ${parseSqliteDate(note.updated_at).toLocaleString()}`,
        '',
        note.content,
        '\n' + '-'.repeat(48) + '\n',
      ].join('\n')
    )
    .join('\n');
  downloadTextFile('quicknote-export.txt', body);
}

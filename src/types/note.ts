export type NoteColor = 'default' | 'lavender' | 'mint' | 'peach' | 'sky' | 'butter';

export type NoteCategory = 'Personal' | 'Work' | 'Ideas' | 'Study' | 'Tasks' | 'General';

export type NavView = 'dashboard' | 'all' | 'favorites' | 'trash' | 'settings';

export type SortOrder = 'newest' | 'oldest' | 'updated';

export type ThemeMode = 'light' | 'dark';

export interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  color: NoteColor;
  favorite: number;
  pinned: number;
  deleted: number;
  created_at: string;
  updated_at: string;
}

export interface NoteStats {
  totalNotes: number;
  favoriteNotes: number;
  createdToday: number;
  recentlyUpdated: number;
  trashCount: number;
  pinnedCount: number;
  categoryCounts: Record<string, number>;
}

export interface WorkspaceSettings {
  userName: string;
  theme: ThemeMode;
  defaultColor: NoteColor;
  defaultSort: SortOrder;
}

export interface NotePayload {
  title: string;
  content: string;
  category: string;
  color: NoteColor;
  favorite: boolean;
  pinned: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface ActivityItem {
  id: number;
  title: string;
  category: string;
  deleted: number;
  favorite: number;
  pinned: number;
  created_at: string;
  updated_at: string;
}

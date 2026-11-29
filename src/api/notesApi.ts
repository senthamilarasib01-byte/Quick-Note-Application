import type {
  ActivityItem,
  Note,
  NotePayload,
  NoteStats,
  SortOrder,
  WorkspaceSettings,
} from '../types/note';

export interface FetchNotesParams {
  view?: 'all' | 'favorites' | 'trash';
  category?: string;
  search?: string;
  sort?: SortOrder;
  favoritesOnly?: boolean;
}

export interface NotesResponse {
  notes: Note[];
  stats: NoteStats;
}

export interface MutateNoteResponse {
  note: Note;
  stats: NoteStats;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchNotes(params: FetchNotesParams = {}): Promise<NotesResponse> {
  const query = new URLSearchParams();
  if (params.view) query.set('view', params.view);
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.sort) query.set('sort', params.sort);
  if (params.favoritesOnly) query.set('favoritesOnly', 'true');

  const res = await fetch(`/api/notes?${query.toString()}`);
  return handleResponse<NotesResponse>(res);
}

export async function createNote(payload: NotePayload): Promise<MutateNoteResponse> {
  const res = await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<MutateNoteResponse>(res);
}

export async function updateNote(
  id: number,
  payload: Partial<NotePayload>
): Promise<MutateNoteResponse> {
  const res = await fetch(`/api/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<MutateNoteResponse>(res);
}

export async function toggleFavoriteNote(
  id: number,
  favorite?: boolean
): Promise<MutateNoteResponse> {
  const res = await fetch(`/api/notes/${id}/favorite`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(typeof favorite === 'boolean' ? { favorite } : {}),
  });
  return handleResponse<MutateNoteResponse>(res);
}

export async function togglePinNote(
  id: number,
  pinned?: boolean
): Promise<MutateNoteResponse> {
  const res = await fetch(`/api/notes/${id}/pin`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(typeof pinned === 'boolean' ? { pinned } : {}),
  });
  return handleResponse<MutateNoteResponse>(res);
}

export async function deleteNote(
  id: number,
  permanent = false
): Promise<{ deletedId: number; permanent: boolean; stats: NoteStats }> {
  const res = await fetch(
    `/api/notes/${id}${permanent ? '?permanent=true' : ''}`,
    { method: 'DELETE' }
  );
  return handleResponse(res);
}

export async function restoreNote(id: number): Promise<MutateNoteResponse> {
  const res = await fetch(`/api/notes/${id}/restore`, {
    method: 'PATCH',
  });
  return handleResponse<MutateNoteResponse>(res);
}

export async function emptyTrash(): Promise<{ deletedCount: number; stats: NoteStats }> {
  const res = await fetch('/api/notes/trash/empty', {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export async function fetchActivity(): Promise<{ items: ActivityItem[] }> {
  const res = await fetch('/api/activity');
  return handleResponse(res);
}

export async function fetchSettings(): Promise<{ settings: WorkspaceSettings }> {
  const res = await fetch('/api/settings');
  return handleResponse(res);
}

export async function saveSettings(
  settings: Partial<WorkspaceSettings>
): Promise<{ settings: WorkspaceSettings }> {
  const res = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  return handleResponse(res);
}

import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const PORT = 3000;
const DB_DIR = path.resolve(process.cwd(), 'database');
const DB_PATH = path.join(DB_DIR, 'quicknote.db');

const VALID_COLORS = new Set(['default', 'lavender', 'mint', 'peach', 'sky', 'butter']);
const VALID_CATEGORIES = new Set(['Personal', 'Work', 'Ideas', 'Study', 'Tasks', 'General']);
const VALID_SORTS = new Set(['newest', 'oldest', 'updated']);
const VALID_THEMES = new Set(['light', 'dark']);

interface NoteRow {
  id: number;
  title: string;
  content: string;
  category: string;
  color: string;
  favorite: number;
  pinned: number;
  deleted: number;
  created_at: string;
  updated_at: string;
}

interface SettingRow {
  key: string;
  value: string;
}

function initDatabase(): DatabaseSync {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Personal',
      color TEXT NOT NULL DEFAULT 'default',
      favorite INTEGER NOT NULL DEFAULT 0,
      pinned INTEGER NOT NULL DEFAULT 0,
      deleted INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT (datetime('now')),
      updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Initialize default settings if missing
  const upsertSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );
  upsertSetting.run('userName', 'Elena');
  upsertSetting.run('theme', 'light');
  upsertSetting.run('defaultColor', 'default');
  upsertSetting.run('defaultSort', 'newest');

  // Seed initial sample notes once on fresh database creation
  const seededRow = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get('seeded') as SettingRow | undefined;

  if (!seededRow) {
    const countRow = db.prepare('SELECT COUNT(*) as total FROM notes').get() as { total: number };
    if (countRow.total === 0) {
      const insertSeed = db.prepare(`
        INSERT INTO notes (title, content, category, color, favorite, pinned, deleted, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, datetime('now', ?), datetime('now', ?))
      `);

      insertSeed.run(
        'Q4 Product Design Sprint Checklist',
        'Finalize component token audit for spacing and surface contrast.\n\n1. Review interactive states across desktop and mobile breakpoints.\n2. Confirm keyboard shortcuts for rapid note capture.\n3. Schedule design critique with engineering team on Thursday.',
        'Work',
        'lavender',
        1,
        1,
        '-2 days',
        '-2 hours'
      );

      insertSeed.run(
        'Weekend Architectural Photography Walk',
        'Route starts at the Civic Conservatory at 8:30 AM before harsh midday shadows.\n\nBring 35mm prime lens, light meter, and pocket notebook for framing notes. Stop by Meridian Roasters afterward.',
        'Personal',
        'mint',
        1,
        0,
        '-1 day',
        '-5 hours'
      );

      insertSeed.run(
        'Micro-interaction Motion Principles',
        'Keep routine state transitions under 200ms with an ease-out settling curve.\n\nAnimate only compositor properties (transform and opacity) to maintain 60fps during rapid filtering and card reorganization.',
        'Ideas',
        'sky',
        0,
        0,
        '0 days',
        '-40 minutes'
      );

      insertSeed.run(
        'Reading Notes: Designing Calm Software',
        'Tools that respect attention avoid noisy status indicators and excessive chrome. Clear visual hierarchy lets writers return to their thoughts immediately without friction.',
        'Study',
        'peach',
        0,
        0,
        '0 days',
        '-15 minutes'
      );
    }
    upsertSetting.run('seeded', '1');
  }

  return db;
}

const db = initDatabase();

function parseNoteId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function getStats() {
  const totalRow = db
    .prepare('SELECT COUNT(*) as count FROM notes WHERE deleted = 0')
    .get() as { count: number };
  const favRow = db
    .prepare('SELECT COUNT(*) as count FROM notes WHERE deleted = 0 AND favorite = 1')
    .get() as { count: number };
  const todayRow = db
    .prepare(
      "SELECT COUNT(*) as count FROM notes WHERE deleted = 0 AND date(created_at, 'localtime') = date('now', 'localtime')"
    )
    .get() as { count: number };
  const updatedRow = db
    .prepare(
      "SELECT COUNT(*) as count FROM notes WHERE deleted = 0 AND datetime(updated_at) >= datetime('now', '-24 hours')"
    )
    .get() as { count: number };
  const trashRow = db
    .prepare('SELECT COUNT(*) as count FROM notes WHERE deleted = 1')
    .get() as { count: number };
  const pinnedRow = db
    .prepare('SELECT COUNT(*) as count FROM notes WHERE deleted = 0 AND pinned = 1')
    .get() as { count: number };

  const catRows = db
    .prepare(
      'SELECT category, COUNT(*) as count FROM notes WHERE deleted = 0 GROUP BY category'
    )
    .all() as Array<{ category: string; count: number }>;

  const categoryCounts: Record<string, number> = {};
  for (const row of catRows) {
    categoryCounts[row.category] = row.count;
  }

  return {
    totalNotes: totalRow.count,
    favoriteNotes: favRow.count,
    createdToday: todayRow.count,
    recentlyUpdated: updatedRow.count,
    trashCount: trashRow.count,
    pinnedCount: pinnedRow.count,
    categoryCounts,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // GET /api/notes - Retrieve notes with optional view, category, search, sort
  app.get('/api/notes', (req, res) => {
    try {
      const view = typeof req.query.view === 'string' ? req.query.view : 'all';
      const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
      const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
      const sort =
        typeof req.query.sort === 'string' && VALID_SORTS.has(req.query.sort)
          ? req.query.sort
          : 'newest';
      const favoritesOnly = req.query.favoritesOnly === 'true';

      const conditions: string[] = [];
      const params: Array<string | number> = [];

      if (view === 'trash') {
        conditions.push('deleted = 1');
      } else {
        conditions.push('deleted = 0');
        if (view === 'favorites' || favoritesOnly) {
          conditions.push('favorite = 1');
        }
      }

      if (category && category !== 'All') {
        conditions.push('category = ?');
        params.push(category);
      }

      if (search) {
        conditions.push('(LOWER(title) LIKE LOWER(?) OR LOWER(content) LIKE LOWER(?))');
        const pattern = `%${search}%`;
        params.push(pattern, pattern);
      }

      let orderClause = 'pinned DESC, datetime(created_at) DESC, id DESC';
      if (sort === 'oldest') {
        orderClause = 'pinned DESC, datetime(created_at) ASC, id ASC';
      } else if (sort === 'updated') {
        orderClause = 'pinned DESC, datetime(updated_at) DESC, id DESC';
      }

      const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const querySql = `SELECT * FROM notes ${whereSql} ORDER BY ${orderClause}`;

      const notes = db.prepare(querySql).all(...params) as unknown as NoteRow[];
      const stats = getStats();

      res.json({ notes, stats });
    } catch (error) {
      console.error('Error retrieving notes:', error);
      res.status(500).json({ error: 'Failed to retrieve notes from the database.' });
    }
  });

  // GET /api/activity - Recent note updates for the notification center
  app.get('/api/activity', (_req, res) => {
    try {
      const items = db
        .prepare(
          `SELECT id, title, category, deleted, favorite, pinned, created_at, updated_at
           FROM notes
           ORDER BY datetime(updated_at) DESC, id DESC
           LIMIT 8`
        )
        .all();
      res.json({ items });
    } catch (error) {
      console.error('Error fetching activity:', error);
      res.status(500).json({ error: 'Failed to fetch recent activity.' });
    }
  });

  // GET /api/notes/:id - Retrieve a single note
  app.get('/api/notes/:id', (req, res) => {
    try {
      const id = parseNoteId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
      if (!note) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      res.json({ note });
    } catch (error) {
      console.error('Error retrieving note:', error);
      res.status(500).json({ error: 'Failed to retrieve note.' });
    }
  });

  // POST /api/notes - Create and save a new note
  app.post('/api/notes', (req, res) => {
    try {
      const body = req.body ?? {};
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const rawCategory = typeof body.category === 'string' ? body.category.trim() : 'Personal';
      const rawColor = typeof body.color === 'string' ? body.color.trim() : 'default';
      const favorite = body.favorite ? 1 : 0;
      const pinned = body.pinned ? 1 : 0;

      if (!title) {
        res.status(400).json({ error: 'Note title cannot be empty.' });
        return;
      }
      if (title.length > 180) {
        res.status(400).json({ error: 'Note title must be 180 characters or fewer.' });
        return;
      }
      if (!content) {
        res.status(400).json({ error: 'Note content cannot be empty.' });
        return;
      }
      if (content.length > 50000) {
        res.status(400).json({ error: 'Note content exceeds the 50,000 character limit.' });
        return;
      }

      const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'Personal';
      const color = VALID_COLORS.has(rawColor) ? rawColor : 'default';

      const result = db
        .prepare(
          `INSERT INTO notes (title, content, category, color, favorite, pinned, deleted, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))`
        )
        .run(title, content, category, color, favorite, pinned);

      const created = db
        .prepare('SELECT * FROM notes WHERE id = ?')
        .get(Number(result.lastInsertRowid)) as unknown as NoteRow;

      res.status(201).json({ note: created, stats: getStats() });
    } catch (error) {
      console.error('Error creating note:', error);
      res.status(500).json({ error: 'Failed to save note to the database.' });
    }
  });

  // PUT /api/notes/:id - Update an existing note
  app.put('/api/notes/:id', (req, res) => {
    try {
      const id = parseNoteId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
      if (!existing) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      const body = req.body ?? {};
      const title = typeof body.title === 'string' ? body.title.trim() : existing.title;
      const content = typeof body.content === 'string' ? body.content.trim() : existing.content;
      const rawCategory =
        typeof body.category === 'string' ? body.category.trim() : existing.category;
      const rawColor = typeof body.color === 'string' ? body.color.trim() : existing.color;
      const favorite =
        typeof body.favorite === 'boolean' ? (body.favorite ? 1 : 0) : existing.favorite;
      const pinned = typeof body.pinned === 'boolean' ? (body.pinned ? 1 : 0) : existing.pinned;

      if (!title) {
        res.status(400).json({ error: 'Note title cannot be empty.' });
        return;
      }
      if (title.length > 180) {
        res.status(400).json({ error: 'Note title must be 180 characters or fewer.' });
        return;
      }
      if (!content) {
        res.status(400).json({ error: 'Note content cannot be empty.' });
        return;
      }

      const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : existing.category;
      const color = VALID_COLORS.has(rawColor) ? rawColor : existing.color;

      db.prepare(
        `UPDATE notes
         SET title = ?, content = ?, category = ?, color = ?, favorite = ?, pinned = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(title, content, category, color, favorite, pinned, id);

      const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as unknown as NoteRow;
      res.json({ note: updated, stats: getStats() });
    } catch (error) {
      console.error('Error updating note:', error);
      res.status(500).json({ error: 'Failed to update note.' });
    }
  });

  // PATCH /api/notes/:id/favorite - Toggle or set favorite status
  app.patch('/api/notes/:id/favorite', (req, res) => {
    try {
      const id = parseNoteId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
      if (!existing) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      const nextFavorite =
        typeof req.body?.favorite === 'boolean'
          ? req.body.favorite
            ? 1
            : 0
          : existing.favorite === 1
            ? 0
            : 1;

      db.prepare(
        "UPDATE notes SET favorite = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(nextFavorite, id);

      const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as unknown as NoteRow;
      res.json({ note: updated, stats: getStats() });
    } catch (error) {
      console.error('Error toggling favorite:', error);
      res.status(500).json({ error: 'Failed to update favorite status.' });
    }
  });

  // PATCH /api/notes/:id/pin - Toggle or set pinned status
  app.patch('/api/notes/:id/pin', (req, res) => {
    try {
      const id = parseNoteId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
      if (!existing) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      const nextPinned =
        typeof req.body?.pinned === 'boolean'
          ? req.body.pinned
            ? 1
            : 0
          : existing.pinned === 1
            ? 0
            : 1;

      db.prepare("UPDATE notes SET pinned = ?, updated_at = datetime('now') WHERE id = ?").run(
        nextPinned,
        id
      );

      const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as unknown as NoteRow;
      res.json({ note: updated, stats: getStats() });
    } catch (error) {
      console.error('Error toggling pin:', error);
      res.status(500).json({ error: 'Failed to update pinned status.' });
    }
  });

  // PATCH /api/notes/:id/restore - Restore a soft-deleted note
  app.patch('/api/notes/:id/restore', (req, res) => {
    try {
      const id = parseNoteId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
      if (!existing) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      db.prepare(
        "UPDATE notes SET deleted = 0, updated_at = datetime('now') WHERE id = ?"
      ).run(id);

      const restored = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as unknown as NoteRow;
      res.json({ note: restored, stats: getStats() });
    } catch (error) {
      console.error('Error restoring note:', error);
      res.status(500).json({ error: 'Failed to restore note.' });
    }
  });

  // DELETE /api/notes/trash/empty - Permanently delete all soft-deleted notes
  app.delete('/api/notes/trash/empty', (_req, res) => {
    try {
      const info = db.prepare('DELETE FROM notes WHERE deleted = 1').run();
      res.json({ deletedCount: Number(info.changes), stats: getStats() });
    } catch (error) {
      console.error('Error emptying trash:', error);
      res.status(500).json({ error: 'Failed to empty Recently Deleted.' });
    }
  });

  // DELETE /api/notes/:id - Soft delete or permanently delete (?permanent=true)
  app.delete('/api/notes/:id', (req, res) => {
    try {
      const id = parseNoteId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }

      const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
      if (!existing) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }

      const permanent = req.query.permanent === 'true';
      if (permanent || existing.deleted === 1) {
        db.prepare('DELETE FROM notes WHERE id = ?').run(id);
        res.json({ deletedId: id, permanent: true, stats: getStats() });
      } else {
        db.prepare(
          "UPDATE notes SET deleted = 1, pinned = 0, updated_at = datetime('now') WHERE id = ?"
        ).run(id);
        res.json({ deletedId: id, permanent: false, stats: getStats() });
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      res.status(500).json({ error: 'Failed to delete note.' });
    }
  });

  // GET /api/settings - Retrieve workspace settings
  app.get('/api/settings', (_req, res) => {
    try {
      const rows = db
        .prepare("SELECT key, value FROM settings WHERE key != 'seeded'")
        .all() as unknown as SettingRow[];
      const settings: Record<string, string> = {};
      for (const row of rows) {
        settings[row.key] = row.value;
      }
      res.json({ settings });
    } catch (error) {
      console.error('Error loading settings:', error);
      res.status(500).json({ error: 'Failed to load settings.' });
    }
  });

  // PUT /api/settings - Update workspace settings
  app.put('/api/settings', (req, res) => {
    try {
      const body = req.body ?? {};
      const upsert = db.prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
      );

      if (typeof body.userName === 'string') {
        const cleanName = body.userName.trim().slice(0, 48);
        if (cleanName) upsert.run('userName', cleanName);
      }
      if (typeof body.theme === 'string' && VALID_THEMES.has(body.theme)) {
        upsert.run('theme', body.theme);
      }
      if (typeof body.defaultColor === 'string' && VALID_COLORS.has(body.defaultColor)) {
        upsert.run('defaultColor', body.defaultColor);
      }
      if (typeof body.defaultSort === 'string' && VALID_SORTS.has(body.defaultSort)) {
        upsert.run('defaultSort', body.defaultSort);
      }

      const rows = db
        .prepare("SELECT key, value FROM settings WHERE key != 'seeded'")
        .all() as unknown as SettingRow[];
      const settings: Record<string, string> = {};
      for (const row of rows) {
        settings[row.key] = row.value;
      }
      res.json({ settings });
    } catch (error) {
      console.error('Error saving settings:', error);
      res.status(500).json({ error: 'Failed to save settings.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuickNote server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start QuickNote server:', err);
  process.exit(1);
});

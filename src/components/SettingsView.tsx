import { useState } from 'react';
import { Download, Moon, Save, Sun, Trash2 } from 'lucide-react';
import type { NoteColor, SortOrder, ThemeMode, WorkspaceSettings } from '../types/note';
import { NOTE_COLORS } from '../utils/noteHelpers';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  trashCount: number;
  totalNotes: number;
  onSaveSettings: (updates: Partial<WorkspaceSettings>) => Promise<void>;
  onExportAllNotes: () => void;
  onRequestEmptyTrash: () => void;
}

export function SettingsView({
  settings,
  trashCount,
  totalNotes,
  onSaveSettings,
  onExportAllNotes,
  onRequestEmptyTrash,
}: SettingsViewProps) {
  const [userName, setUserName] = useState(settings.userName);
  const [defaultColor, setDefaultColor] = useState<NoteColor>(settings.defaultColor);
  const [defaultSort, setDefaultSort] = useState<SortOrder>(settings.defaultSort);
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = userName.trim();
    if (!clean) return;
    setSaving(true);
    try {
      await onSaveSettings({
        userName: clean,
        defaultColor,
        defaultSort,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = async (nextTheme: ThemeMode) => {
    await onSaveSettings({ theme: nextTheme });
  };

  return (
    <div className="animate-card-enter mx-auto max-w-3xl space-y-6">
      {/* Profile & Editor Preferences */}
      <form
        onSubmit={handleProfileSave}
        className="rounded-2xl border border-[#7656E8]/12 dark:border-[#B9A5FF]/14 bg-white dark:bg-[#19162B] p-6"
      >
        <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#25213A] dark:text-[#F3F1FC]">
          Profile & Editor Defaults
        </h2>
        <p className="mt-1 text-sm text-[#645E7E] dark:text-[#ABA5C6]">
          Preferences are stored persistently in your SQLite workspace database.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="settings-username"
              className="block text-xs font-semibold text-[#4A4366] dark:text-[#D5D0F0]"
            >
              Display Name
            </label>
            <input
              id="settings-username"
              type="text"
              maxLength={48}
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="mt-1.5 h-10 w-full max-w-sm rounded-xl border border-[#7656E8]/18 dark:border-[#B9A5FF]/18 bg-[#F7F5FF]/60 dark:bg-[#110F1D] px-3.5 text-sm text-[#25213A] dark:text-[#F3F1FC] focus:border-[#7656E8] focus:outline-none focus:ring-2 focus:ring-[#7656E8]/20"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#4A4366] dark:text-[#D5D0F0]">
              Default New Note Color
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              {(Object.keys(NOTE_COLORS) as NoteColor[]).map((colorKey) => {
                const item = NOTE_COLORS[colorKey];
                const isSelected = defaultColor === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => setDefaultColor(colorKey)}
                    className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-[#7656E8] bg-[#7656E8]/10 text-[#7656E8] dark:text-[#B9A5FF]'
                        : 'border-[#7656E8]/14 dark:border-[#B9A5FF]/16 text-[#5A5472] dark:text-[#ABA5C6] hover:border-[#7656E8]/35'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: item.swatch }}
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-default-sort"
              className="block text-xs font-semibold text-[#4A4366] dark:text-[#D5D0F0]"
            >
              Default Sort Order
            </label>
            <select
              id="settings-default-sort"
              value={defaultSort}
              onChange={(e) => setDefaultSort(e.target.value as SortOrder)}
              className="mt-1.5 h-10 w-full max-w-xs rounded-xl border border-[#7656E8]/18 dark:border-[#B9A5FF]/18 bg-[#F7F5FF]/60 dark:bg-[#110F1D] px-3 text-sm text-[#25213A] dark:text-[#F3F1FC] focus:border-[#7656E8] focus:outline-none focus:ring-2 focus:ring-[#7656E8]/20"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="updated">Recently Updated</option>
            </select>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#7656E8]/10 dark:border-[#B9A5FF]/12 flex justify-end">
          <button
            type="submit"
            disabled={saving || !userName.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#7656E8] px-5 text-sm font-semibold text-white shadow-sm shadow-[#7656E8]/25 transition-all hover:bg-[#6746DF] disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>

      {/* Appearance */}
      <div className="rounded-2xl border border-[#7656E8]/12 dark:border-[#B9A5FF]/14 bg-white dark:bg-[#19162B] p-6">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#25213A] dark:text-[#F3F1FC]">
          Appearance
        </h2>
        <p className="mt-1 text-sm text-[#645E7E] dark:text-[#ABA5C6]">
          Switch between soft lavender daylight and high-contrast obsidian dark mode.
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              settings.theme === 'light'
                ? 'border-[#7656E8] bg-[#F4F0FF] dark:bg-[#231C3E]'
                : 'border-[#7656E8]/14 dark:border-[#B9A5FF]/14 hover:border-[#7656E8]/35'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#7656E8] shadow-xs">
              <Sun className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC]">
                Lavender Light
              </p>
              <p className="text-xs text-[#645E7E] dark:text-[#ABA5C6]">
                Soft pastel canvas
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              settings.theme === 'dark'
                ? 'border-[#B9A5FF] bg-[#F4F0FF] dark:bg-[#231C3E]'
                : 'border-[#7656E8]/14 dark:border-[#B9A5FF]/14 hover:border-[#7656E8]/35'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#110F1D] text-[#B9A5FF]">
              <Moon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC]">
                Obsidian Dark
              </p>
              <p className="text-xs text-[#645E7E] dark:text-[#ABA5C6]">
                Low-glare night studio
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="rounded-2xl border border-[#7656E8]/12 dark:border-[#B9A5FF]/14 bg-white dark:bg-[#19162B] p-6">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#25213A] dark:text-[#F3F1FC]">
          Library Data & Export
        </h2>
        <p className="mt-1 text-sm text-[#645E7E] dark:text-[#ABA5C6]">
          Download a plain-text backup of your notes or clear soft-deleted items.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportAllNotes}
            disabled={totalNotes === 0}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#7656E8]/20 dark:border-[#B9A5FF]/20 bg-[#F7F5FF] dark:bg-[#231E3A] px-4 text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC] transition-colors hover:border-[#7656E8]/45 disabled:opacity-45 whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-[#7656E8] dark:text-[#B9A5FF]" />
            <span>Export All Notes (.txt)</span>
          </button>

          <button
            type="button"
            onClick={onRequestEmptyTrash}
            disabled={trashCount === 0}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-50 dark:bg-rose-950/35 px-4 text-sm font-semibold text-rose-700 dark:text-rose-300 transition-colors hover:bg-rose-100 dark:hover:bg-rose-950/60 disabled:opacity-45 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>Empty Trash ({trashCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

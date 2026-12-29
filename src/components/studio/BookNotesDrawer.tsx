import { BookMarked, Download, Upload, X } from 'lucide-react';
import { useRef } from 'react';

interface BookNotesDrawerProps {
  isOpen: boolean;
  contextId: string;
  contextTitle: string;
  noteValue: string;
  onChangeNote: (contextId: string, value: string) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onClose: () => void;
}

export function BookNotesDrawer({
  isOpen,
  contextId,
  contextTitle,
  noteValue,
  onChangeNote,
  onExportBackup,
  onImportBackup,
  onClose,
}: BookNotesDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-zinc-800 bg-[#0b0b0e] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-2xl">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <BookMarked className="h-4 w-4 text-zinc-300" />
          <div>
            <h3 className="text-sm font-semibold text-white">Study Notes &amp; Bookmarks</h3>
            <p className="text-[11px] text-zinc-400 line-clamp-1">{contextTitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-[11px] text-zinc-400">
          Saved automatically offline for <span className="font-mono text-zinc-200">{contextId}</span>.
          Keep chapter references, packet filters, or CLI notes here.
        </div>

        <textarea
          value={noteValue}
          onChange={(e) => onChangeNote(contextId, e.target.value)}
          placeholder="Write your notes, commands, or quick reminders..."
          className="flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-200 outline-none focus:border-zinc-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <Download className="h-3.5 w-3.5" />
            Export Progress + Notes
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Backup
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  onImportBackup(reader.result);
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </div>
  );
}

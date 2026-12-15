import { CheckCircle2, Circle, Trophy } from 'lucide-react';

export interface LabMission {
  id: string;
  title: string;
  hint: string;
  passed: boolean;
}

interface MissionBannerProps {
  title?: string;
  missions: LabMission[];
}

export function MissionBanner({ title = 'Guided Practice Missions', missions }: MissionBannerProps) {
  const passedCount = missions.filter((m) => m.passed).length;

  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-emerald-300">
          <Trophy className="h-4 w-4 text-amber-400" />
          {title} ({passedCount}/{missions.length} Completed)
        </div>
        <span className="text-[11px] text-slate-400">
          Complete tasks below inside the lab — status updates live!
        </span>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-3">
        {missions.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl border px-3 py-2.5 text-xs transition ${
              m.passed
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-100'
                : 'border-slate-800 bg-slate-950/75 text-slate-300'
            }`}
          >
            <div className="flex items-start gap-2">
              {m.passed ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
              )}
              <div>
                <div className="font-semibold text-white">{m.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{m.hint}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

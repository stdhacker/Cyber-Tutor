import { BookOpen, Clock, Layers, PlusCircle, Shield, Terminal } from 'lucide-react';

const FUTURE_MODULES = [
  {
    title: 'Endpoint DFIR (Memory & Disk Forensics)',
    status: 'Next Recommended Volume for L2/L3 IR',
    plannedTopics: [
      'Volatility 3 Memory Forensics (pslist/psscan, malfind process injection, netscan)',
      'Windows Disk Artifacts (Prefetch, Amcache, Shimcache, $MFT, USN Journal, SRUM)',
      'Linux Memory & Rootkit Forensics (/proc/<pid>/maps, LD_PRELOAD, LKM)',
    ],
    plannedLabs: [
      'Interactive Volatility 3 RAM Dump Triage Lab',
      'Windows Shimcache & Prefetch Execution Timeline Builder',
    ],
  },
  {
    title: 'Cloud Identity IR & Malware Triage (AWS / Entra ID / M365)',
    status: 'Modular Track Slot',
    plannedTopics: [
      'Entra ID MFA Fatigue, OAuth Consent Grants & M365 BEC Inbox Rules',
      'AWS CloudTrail AssumeRole Escalation & S3 Exfiltration Triage',
      'Static/Dynamic Malware Triage (.eml Phishing Headers & PowerShell Deobfuscation)',
    ],
    plannedLabs: [
      'CloudTrail & M365 Unified Audit Log Investigator',
      'Phishing .eml Header Alignment & Deobfuscation Studio',
    ],
  },
];

export function RoadmapTrack() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <PlusCircle className="h-3.5 w-3.5" />
          Networking Vol 1–4 Complete! Future L2/L3 Expansion Slots
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">
          Endpoint DFIR, Cloud IAM IR &amp; Malware Triage
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          Master Networking Volumes 1–4 are now live in the main studio with dedicated volume labs. This slot is reserved for upcoming L2/L3 DFIR, Cloud Identity, and Malware Analysis volumes plugging directly into{' '}
          <code className="font-mono text-cyan-300">src/data/</code> and{' '}
          <code className="font-mono text-cyan-300">src/components/workbenches/</code>.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {FUTURE_MODULES.map((mod, idx) => (
          <div
            key={mod.title}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/65 p-6"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  <Clock className="h-3 w-3 text-amber-400" />
                  {mod.status}
                </span>
                {idx === 0 ? (
                  <Layers className="h-4 w-4 text-cyan-400" />
                ) : (
                  <Shield className="h-4 w-4 text-violet-400" />
                )}
              </div>

              <h3 className="text-lg font-semibold text-white">{mod.title}</h3>

              <div className="mt-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" /> Planned Book Coverage
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {mod.plannedTopics.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                <Terminal className="h-3 w-3" /> Planned Interactive Labs
              </div>
              <ul className="space-y-1 text-xs text-slate-400">
                {mod.plannedLabs.map((l) => (
                  <li key={l}>• {l}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

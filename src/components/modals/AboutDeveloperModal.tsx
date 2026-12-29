import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface AboutDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INTERESTS = [
  'Cybersecurity',
  'SOC & Threat Analysis',
  'Digital Forensics',
  'Incident Response',
  'Ethical Hacking',
  'Network Security',
];

const SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@n1tesh_0x',
    url: 'https://instagram.com/n1tesh_0x',
    icon: Instagram,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'stdhacker',
    url: 'https://github.com/stdhacker',
    icon: Github,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'stdnitesh',
    url: 'https://linkedin.com/in/stdnitesh',
    icon: Linkedin,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: '@stdhackerbot',
    url: 'https://t.me/stdhackerbot',
    icon: Send,
  },
];

function openSafeExternal(url: string) {
  const api = (window as unknown as {
    stdhackerAPI?: { openExternal?: (u: string) => Promise<{ ok: boolean }> };
  }).stdhackerAPI;
  if (api?.openExternal) {
    void api.openExternal(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export function AboutDeveloperModal({ isOpen, onClose }: AboutDeveloperModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e] text-zinc-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Close Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            About Developer
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About Developer"
            className="rounded-md p-1 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[82vh] overflow-y-auto px-6 py-5 space-y-5">
          {/* Identity Header matching Nitesh's Minimal Card */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-[#1a1f2b]">
              <ShieldCheck className="h-8 w-8 text-slate-100" />
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-white">Nitesh</h2>
            <p className="mt-0.5 text-xs text-slate-400">Aspiring Cybersecurity Enthusiast</p>
          </div>

          <div className="border-t border-white/[0.08] pt-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              About Me
            </h3>
            <p className="text-xs leading-relaxed text-slate-200">
              I am a Computer Science student and an aspiring cybersecurity enthusiast
              passionate about cybersecurity, technology, and digital security.
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              I enjoy exploring security tools, learning new technologies, and building
              practical projects to enhance my technical knowledge.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Areas of Interest
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-200">
              {INTERESTS.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified Contact & Social Links */}
          <div className="border-t border-white/[0.08] pt-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Connect &amp; Contact
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {SOCIAL_LINKS.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      const api = (
                        window as unknown as {
                          stdhackerAPI?: { openExternal?: (u: string) => Promise<unknown> };
                        }
                      ).stdhackerAPI;
                      if (api?.openExternal) {
                        e.preventDefault();
                        void openSafeExternal(s.url);
                      }
                    }}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-left text-xs transition hover:border-zinc-600 hover:bg-zinc-900"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                      <span className="min-w-0">
                        <span className="block text-[10px] text-slate-400">{s.label}</span>
                        <span className="block truncate font-medium text-white">{s.handle}</span>
                      </span>
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-slate-500" />
                  </a>
                );
              })}
            </div>

            {/* Email Row with Open + Copy */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs">
              <a
                href="mailto:ethicalhackerzyx@gmail.com"
                onClick={(e) => {
                  const api = (
                    window as unknown as {
                      stdhackerAPI?: { openExternal?: (u: string) => Promise<unknown> };
                    }
                  ).stdhackerAPI;
                  if (api?.openExternal) {
                    e.preventDefault();
                    void openSafeExternal('mailto:ethicalhackerzyx@gmail.com');
                  }
                }}
                className="flex items-center gap-2 min-w-0 text-left hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                <span className="min-w-0">
                  <span className="block text-[10px] text-slate-400">Email</span>
                  <span className="block truncate font-mono text-[11px] text-white">
                    ethicalhackerzyx@gmail.com
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('ethicalhackerzyx@gmail.com');
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 1400);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-slate-300 hover:text-white"
              >
                {copiedEmail ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedEmail ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.07] bg-white/[0.02] px-6 py-2.5 text-center text-[11px] text-slate-500">
          Designed &amp; Developed by <span className="text-slate-300 font-medium">Nitesh</span>
        </div>
      </div>
    </div>
  );
}

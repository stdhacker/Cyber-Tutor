# StdHacker v2.1.0 — Project Backup, Architecture & AI Handoff

This document records the complete structure, build setup, and continuation guide so you (or any AI assistant) can clone this repository on a fresh machine, run `npm install`, and resume development immediately.

---

## 1. Developer & Brand Identity
- **Owner / Developer:** Nitesh
- **Title:** Aspiring Cybersecurity Enthusiast
- **Instagram:** `@n1tesh_0x` (`https://instagram.com/n1tesh_0x`)
- **GitHub:** `stdnitesh` (`https://github.com/stdnitesh`)
- **LinkedIn:** `stdnitesh` (`https://linkedin.com/in/stdnitesh`)
- **Telegram:** `@stdhackerbot` (`https://t.me/stdhackerbot`)
- **Email:** `ethicalhackerzyx@gmail.com`
- **Brand Emblem:** Monochrome geometric `STD` logo (`public/stdhacker-logo.svg`, `public/icon.png`, `public/icon.ico`, `src/components/layout/StdHackerLogo.tsx`)

---

## 2. Repository Map

| Path | Purpose |
| :--- | :--- |
| `src/App.tsx` | Root shell, `#studio-shell` (`obsidian` Night / `paper` Day), `AccessPolicy` gating, keyboard shortcuts (`Ctrl+K`, `Alt+Left/Right`, `F`, `Space`, `Esc`) |
| `src/index.css` | Monochrome Black & White theme tokens & Day-mode overrides (auth overlays stay constant dark via `.auth-constant-surface`) |
| `src/data/books/` | All 10 book JSONs + `chapter_questions.json` + `english_questions.json` + `.md` source handbooks (321 chapters total) |
| `src/data/bookRegistry.ts` | Loads all books, attaches MCQs/Interview QAs, assigns workbenches |
| `src/data/catalog.ts` | Track & 26 Interactive Workbench metadata |
| `src/data/visualDiagrams.ts` & `src/components/studio/VisualDiagramView.tsx` | Inline SVG visual diagrams + Samjho analogies & memory hooks |
| `src/components/studio/LessonChapterView.tsx` & `MarkdownContent.tsx` | 4-tab chapter reader, `A- / A / A+` (`13px / 15px / 18px`) font scale, `focused / wide` width, `Speak Topic` pills |
| `src/components/studio/ChapterAudioTeacherBar.tsx` & `src/utils/audioPlayer.ts` | Bilingual Hindi + English neural TTS (`msedge-tts` via Electron IPC + Web Speech fallback) & `setSpeechAccessEnabled` runtime guard |
| `src/components/studio/AiTutorDrawer.tsx`, `src/utils/aiClient.ts`, `offlineTutor.ts`, `englishAiCoach.ts` | Unified AI Tutor (Offline Books, Online Books, Online WWW) + English Coach mode |
| `src/components/workbenches/` | All 26 interactive labs (Networking, Linux, Windows, Python, C, Excel, Spoken English) |
| `src/components/modals/AppLockModal.tsx` & `src/utils/accessPolicy.ts` | Constant-theme Passcode Gate & 5-tier SHA-256 `AccessPolicy` enforcement |
| `src/components/auth/ProfileGateModal.tsx` & `src/utils/userVault.ts` | Constant-theme name-only local profile vault (never saves API keys) |
| `src/components/modals/AboutDeveloperModal.tsx` & `CommandPaletteModal.tsx` | Developer card & `Ctrl+K` quick search |
| `electron/main.cjs` & `electron/preload.cjs` | Electron main process, IPC (`verifyAppPin`, `ttsAudio`, `translateToHindi`, `aiChat`, `listModels`, `saveVaultFile`, `loadVaultFile`, `openExternal`) |

---

## 3. Rebuilding After Cloning From GitHub

```bash
# 1. Install all dependencies (recreates node_modules/)
npm install

# 2. Verify TypeScript & Vite production bundle
npm run build

# 3. Run desktop app in development mode
npm run electron:dev

# 4. Build portable Windows x64 .exe (outputs to release/)
npx electron-builder --win portable --x64 -c.electronDist=node_modules/electron/dist
```

---

## 4. Access Passcode Architecture (SHA-256)
Passcodes are verified via `SHA-256("stdhacker-lock:" + pin)` in both `electron/main.cjs` (`ACCESS_PIN_DIGESTS`) and `src/utils/accessPolicy.ts` (`resolveAccessPolicyByDigest`):
- `full` (`FULL ACCESS`) — All books, 26 labs, AI Tutor, Speech
- `no-english` (`TECH ONLY`) — All tech books/labs, Tech AI, Speech; English locked
- `no-speech` (`SILENT MODE`) — All books/labs/AI; Speech/TTS locked
- `no-ai-no-speech` (`BOOKS + LABS`) — All books/labs/Mock Tests; AI & Speech locked
- `net12-english` (`NET 1-2 + ENG`) — Networking Vol 1–2 + English Course + AI + Speech

*(Keep your plaintext `StdHacker-Passcodes.txt` offline/local — it is gitignored.)*

---

## 5. Deferred Future Feature (Planned)
- **Admin Panel:** Toggle individual books/features or update developer links dynamically (deferred from `v2.1.0`; ready to implement in `v2.2.0`).

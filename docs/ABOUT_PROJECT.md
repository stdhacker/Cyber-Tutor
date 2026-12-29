# StdHacker v3.0 — Project Architecture, Build & AI Handoff Guide

This document records the complete **StdHacker (Cyber-Tutor)** architecture and reproducible build setup for **both Windows Desktop (`.exe`) and Android Mobile (`.apk`)**, so Nitesh (`@n1tesh_0x`) or an authorized AI assistant can resume, inspect, or extend the project cleanly from any computer without needing the original laptop.

> **Security & Confidentiality Policy (Zero Secrets in Repo):**
> - **NO** full-access passcodes, PINs, API keys, `.jks` keystores, or signing passwords are stored anywhere in this document or repository.
> - **Do not overwrite** the existing release download badge/link in `README.md` unless explicitly requested by the repository owner.
> - Official signed updates can only be built using the owner's private GitHub Secrets + local signing keystore (`stdhacker-release.jks`), and only the authenticated owner can push to `main` or publish official Releases.

---

## 1. Developer & Brand Identity
- **Owner / Developer:** Nitesh (`@n1tesh_0x`)
- **Brand Emblem:** Logo 1 ("Architectural Monogram" `STD` inside `#090D16` obsidian frame)
  - Vector: `public/stdhacker-logo.svg`, `docs/stdhacker-logo.svg`, `src/components/layout/StdHackerLogo.tsx`
  - Raster / Icons: `public/icon.png` (`256x256`), `public/icon.ico`, `android/app/src/main/res/mipmap-*`
- **Official Repository:** `https://github.com/stdhacker/Cyber-Tutor`

---

## 2. Core UI & Curriculum Architecture (`v3.0.0`)

| Area | Key Files | What It Implements |
| :--- | :--- | :--- |
| **Root Shell & Navigation** | `src/App.tsx`, `src/index.css` | Editorial Docs Studio (Concept A), Night (`obsidian`) / Day (`paper`) theme (`#studio-shell`), animated slide-collapsible desktop sidebar + seam chevron handle (auto-collapses after 5s untouched or chapter scroll `>80px`, hidden on Studio Home/Overview), Android hardware Back button handler, safe-area & `100dvh` mobile support |
| **Header & Library Sidebar** | `src/components/layout/TopBar.tsx`, `Sidebar.tsx` | Mobile & collapsed-desktop 3-line drawer/reopen menu, `Studio Home` pinned at top, 2x4 Book Shelf, Volume Picker dropdown, Chapters, Volume Labs, Search (`Ctrl+K`), Mock Test, Samjho toggle, Notes, Theme toggle, AI Tutor, Lock |
| **Curriculum Books (321 ch)** | `src/data/books/`, `src/data/bookRegistry.ts`, `src/data/catalog.ts` | 7 Books (Master Networking Vol 1–4, Linux/Kali/Bash, Windows & AD, Python, C Programming, Excel, English Mastery), 3,200+ MCQs & Interview QAs |
| **Visual Explorer (216 topics)** | `src/features/learning/data/`, `src/features/learning/visualizer/`, `src/components/explorer/ChapterVisualExplorer.tsx` | Per-heading inline `Visualize` toggles, animated protocol/memory/OS flow cards, `SIMULATE:` failure modes, end-of-chapter capstone visualizers |
| **26 Interactive Labs** | `src/components/workbenches/` | Packet Flow, Subnetting, VLANs, DNS/TLS, Zeek & Suricata, Splunk SPL, Linux/Windows Forensics, Python, C Memory, Excel, Spoken English Coach |
| **Chapter Reader & Audio** | `src/components/studio/LessonChapterView.tsx`, `MarkdownContent.tsx`, `ChapterAudioTeacherBar.tsx`, `src/utils/audioPlayer.ts` | 5-tab chapter layout, `A- / A / A+` (`13px / 15px / 18px`) scaling, bilingual Hinglish `Samjho` boxes, desktop Edge Neural TTS + Android native `TextToSpeech` (`@capacitor-community/text-to-speech`) |
| **Unified AI Tutor** | `src/components/studio/AiTutorDrawer.tsx`, `src/utils/aiClient.ts`, `offlineTutor.ts`, `englishAiCoach.ts` | Offline Book RAG + English Coach + Online BYOK (Gemini, Groq, OpenRouter, FreeLLMAPI, Ollama, Custom) + DuckDuckGo WWW web search (`CapacitorHttp` CORS-free on Android) |
| **Auth & Local Vault** | `src/components/modals/AppLockModal.tsx`, `src/components/auth/ProfileGateModal.tsx`, `src/utils/accessPolicy.ts`, `src/utils/userVault.ts` | Constant-dark Passcode Gate (`preview` `6147` vs Full Master Access via SHA-256 verification) & local profile storage (never stores API keys) |
| **Cross-Platform Bridge** | `src/utils/platform.ts` | Unified adapter for Electron IPC vs Android Capacitor (`openExternalUrl`, fallback `copyTextToClipboard`, native Android `Share` sheet for JSON backup export) |

---

## 3. Building Windows Desktop (`.exe`)

### Prerequisites
- Node.js 24+ (`npm`) — required by Capacitor CLI v9+
- Windows 10/11 x64 (for packaging portable `.exe`)

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Verify TypeScript + Vite production bundle (outputs dist/)
npm run build

# 3. Run Electron desktop app locally in dev mode
npm run electron:dev

# 4. Build Portable Windows x64 .exe (outputs release/StdHacker-v<version>-Portable.exe)
npm run build:exe
```

### Desktop Packaging Files
- `electron/main.cjs`: Window lifecycle, IPC handlers (`verifyAppPin`, `ttsAudio` via `msedge-tts` + Google TTS + Windows SAPI fallback, `translateToHindi`, `aiChat`, `listModels`, `saveVaultFile`, `loadVaultFile`, `openExternal`).
- `electron/preload.cjs`: Context-isolated `window.stdhackerAPI` bridge.
- `package.json` (`build` key): `electron-builder` target (`portable` x64, `public/icon.ico`, `asar: true`).

---

## 4. Building Android Mobile (`.apk`)

### Local Quick Sync (Whenever Web UI Changes)
```bash
# Rebuilds dist/ and syncs into android/app/src/main/assets/public
npm run cap:sync
```

### Cloud Build via GitHub Actions (No Local Android Studio Required)
Workflow file: `.github/workflows/build-android-apk.yml` (runs on Ubuntu + Node 24 + Java 21 + preinstalled Android SDK).

#### Required Repository Secrets (Owner-Only — Stored in GitHub Settings → Secrets → Actions)
Before running a signed release build on a fork or new repo, the owner configures these 4 secret variables (never committed to Git):
1. `ANDROID_KEYSTORE_BASE64` — Base64-encoded `.jks` release keystore
2. `ANDROID_KEYSTORE_PASSWORD` — Keystore password
3. `ANDROID_KEY_ALIAS` — Signing key alias
4. `ANDROID_KEY_PASSWORD` — Key password

#### Triggering a Signed APK Build
- **Manual build:** GitHub **Actions → Build Signed Android APK → Run workflow** (downloads `StdHacker-v<version>-Android-Signed.apk` under Workflow Artifacts; optionally pass a release tag such as `v3.0.0` to attach directly to that Release).
- **Tag release:** Push any tag matching `v*` (e.g., `git tag v3.1.0 && git push origin v3.1.0`) to build, verify with `apksigner`, and attach to GitHub Releases automatically.

### Android Project Key Files
- `capacitor.config.ts`: `appId: 'com.nitesh.stdhacker'`, `appName: 'StdHacker'`, `webDir: 'dist'`, `CapacitorHttp.enabled: true`.
- `android/app/build.gradle`: Version `3.0.0` (`versionCode 300`), environment-variable release signing (`ANDROID_KEYSTORE_PATH`, etc.), `minifyEnabled false` to preserve Capacitor plugin classes cleanly.
- `android/app/src/main/AndroidManifest.xml`: `INTERNET` permission + `<queries>` visibility for Android 11+ `TTS_SERVICE`, HTTPS browser intents, and `mailto:` intents.

---

## 5. Safe Continuation Checklist for Future AI / Developer Sessions
1. Keep all Passcodes, API Keys, `.jks` keystores, `.b64` files, and `StdHacker-Passcodes.txt` **outside** tracked git commits (`.gitignore` already blocks `*.jks`, `*.keystore`, `*.b64`, `key.properties`, `release/`, `dist/`).
2. Always run `npm run build` (`tsc -b && vite build`) after edits, and `npm run cap:sync` whenever Capacitor/mobile code changes.
3. Preserve existing `README.md` release download URLs unless the owner explicitly requests updating them.

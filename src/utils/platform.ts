import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';

/**
 * True when running inside the Capacitor native shell (Android/iOS APK).
 */
export function isCapacitorNative(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isAndroidNative(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

/**
 * Opens an external URL across Electron Desktop, Android APK, and Web cleanly.
 */
export async function openExternalUrl(url: string): Promise<void> {
  const cleanUrl = String(url || '').trim();
  if (!cleanUrl) return;

  const api = (window as unknown as {
    stdhackerAPI?: { openExternal?: (u: string) => Promise<{ ok: boolean }> };
  }).stdhackerAPI;

  if (api?.openExternal) {
    await api.openExternal(cleanUrl).catch(() => undefined);
    return;
  }

  if (isCapacitorNative()) {
    if (/^https?:\/\//i.test(cleanUrl)) {
      try {
        await Browser.open({ url: cleanUrl });
        return;
      } catch {
        // fall through to window.open
      }
    } else if (/^(mailto:|tel:|tg:)/i.test(cleanUrl)) {
      window.location.href = cleanUrl;
      return;
    }
  }

  window.open(cleanUrl, '_blank', 'noopener,noreferrer');
}

/**
 * Safe clipboard write with hidden-textarea fallback for Android WebViews.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  const value = String(text ?? '');
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below handles Android WebView / non-HTTPS permission restrictions
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Exports a JSON backup cleanly on Desktop (file download) and Android APK (Native Share + Clipboard).
 */
export async function exportJsonData(
  filename: string,
  jsonString: string,
  shareTitle = 'StdHacker Backup'
): Promise<void> {
  if (isCapacitorNative()) {
    await copyTextToClipboard(jsonString);
    try {
      await Share.share({
        title: shareTitle,
        text: jsonString,
        dialogTitle: filename,
      });
      return;
    } catch {
      alert(
        'Backup JSON copied to clipboard! Paste it into Notes, Keep, or Drive to save safely.'
      );
      return;
    }
  }

  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

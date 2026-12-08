/** Best guess at the visitor's OS, for the download button. */
export function detectPlatform(): { platform: 'windows' | 'macos' | 'linux' | null; name: string | null; mobile: boolean } {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } };
  const p = (nav.userAgentData?.platform || navigator.platform || '').toLowerCase();
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return { platform: null, name: 'Android', mobile: true };
  if (/iphone|ipad|ipod/.test(ua) || (/mac/.test(p) && navigator.maxTouchPoints > 1)) {
    return { platform: null, name: 'iOS', mobile: true };
  }
  if (/win/.test(p) || /windows/.test(ua)) return { platform: 'windows', name: 'Windows', mobile: false };
  if (/mac/.test(p) || /mac os/.test(ua)) return { platform: 'macos', name: 'macOS', mobile: false };
  if (/linux|x11|cros/.test(p + ua)) return { platform: 'linux', name: 'Linux', mobile: false };
  return { platform: null, name: null, mobile: false };
}

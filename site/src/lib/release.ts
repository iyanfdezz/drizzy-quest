/**
 * Latest GitHub release, fetched once at build time.
 * If the API fails, the page falls back to src/data/release-fallback.json and says so.
 */
import fallback from '../data/release-fallback.json';

export const REPO = 'iyanfdezz/drizzy-quest';

export type Platform = 'windows' | 'macos' | 'linux';

export interface Asset {
  name: string;
  size: number;
  sha256: string | null;
  url: string;
  platform: Platform;
}

export interface Release {
  tag: string;
  version: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
  assets: Asset[];
  /** true when the GitHub API couldn't be reached and the static fallback is shown */
  isFallback: boolean;
}

export const PLATFORM_LABEL: Record<Platform, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

export function platformOf(name: string): Platform | null {
  const n = name.toLowerCase();
  if (/sha256|checksum|\.txt$|\.sig$|\.asc$/.test(n)) return null;
  if (/(win|windows)/.test(n)) return 'windows';
  if (/(mac|osx|darwin)/.test(n)) return 'macos';
  if (/(linux|x11|appimage)/.test(n)) return 'linux';
  return null;
}

interface ApiAsset {
  name: string;
  size: number;
  digest?: string | null;
  browser_download_url: string;
}

function parseSums(text: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    if (m) map.set(m[2].trim(), m[1].toLowerCase());
  }
  return map;
}

async function fromApi(): Promise<Release> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'drizzy-quest-site-build',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const r = await res.json();
  const apiAssets: ApiAsset[] = r.assets ?? [];

  // Prefer the API's own digest; fall back to a SHA256SUMS.txt asset.
  let sums = new Map<string, string>();
  const sumsAsset = apiAssets.find((a) => /sha256sums/i.test(a.name));
  if (sumsAsset && apiAssets.some((a) => !a.digest)) {
    try {
      const t = await fetch(sumsAsset.browser_download_url, { signal: AbortSignal.timeout(10_000) });
      if (t.ok) sums = parseSums(await t.text());
    } catch {
      /* checksums stay null and the page says so */
    }
  }

  const assets: Asset[] = [];
  for (const a of apiAssets) {
    const platform = platformOf(a.name);
    if (!platform) continue;
    const digest = a.digest?.startsWith('sha256:') ? a.digest.slice(7) : null;
    assets.push({
      name: a.name,
      size: a.size,
      sha256: digest ?? sums.get(a.name) ?? null,
      url: a.browser_download_url,
      platform,
    });
  }
  if (assets.length === 0) throw new Error('Latest release has no platform builds');

  return {
    tag: r.tag_name,
    version: String(r.tag_name).replace(/^v/, ''),
    name: r.name || r.tag_name,
    publishedAt: r.published_at,
    htmlUrl: r.html_url,
    body: r.body ?? '',
    assets,
    isFallback: false,
  };
}

let cached: Promise<Release> | null = null;

export function getRelease(): Promise<Release> {
  if (process.env.FORCE_RELEASE_FALLBACK) {
    cached ??= Promise.resolve(staticFallback());
  }
  cached ??= fromApi().catch((err) => {
    console.warn(`[release] ${err?.message ?? err}. Using release-fallback.json`);
    return staticFallback();
  });
  return cached;
}

function staticFallback(): Release {
  return {
    ...fallback,
    assets: fallback.assets.map((a) => ({ ...a, platform: platformOf(a.name) ?? 'windows' })),
    isFallback: true,
  };
}

/** "51 MB", in the 1024-based units Windows Explorer shows. */
export function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

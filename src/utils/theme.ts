import { SiteSettings } from '../types';

export const DEFAULT_THEME_COLORS = {
  accentColor: '#DC2626',
  whiteColor: '#FFFFFF',
  bgColor: '#09090B',
  themeMode: 'dark' as 'dark' | 'light',
} as const;

export function normalizeHexColor(val: string | undefined, fallback: string): string {
  const clean = (val || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const r = clean[1];
    const g = clean[2];
    const b = clean[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHexColor(hex, '#DC2626').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function mixRgb(
  base: { r: number; g: number; b: number },
  target: { r: number; g: number; b: number },
  ratio: number,
): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(base.r + (target.r - base.r) * ratio);
  const g = clamp(base.g + (target.g - base.g) * ratio);
  const b = clamp(base.b + (target.b - base.b) * ratio);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
}

export function applySiteThemeColors(
  settings: Pick<SiteSettings, 'accentColor' | 'whiteColor' | 'bgColor'> & {
    themeMode?: 'dark' | 'light';
  },
): void {
  if (typeof document === 'undefined') return;
  const isDark = settings.themeMode !== 'light';
  const accent = normalizeHexColor(settings.accentColor, DEFAULT_THEME_COLORS.accentColor);
  const white = normalizeHexColor(settings.whiteColor, DEFAULT_THEME_COLORS.whiteColor);
  const bg = normalizeHexColor(settings.bgColor, DEFAULT_THEME_COLORS.bgColor);

  const accentRgb = hexToRgb(accent);
  const bgRgb = hexToRgb(bg);

  const accentHover = mixRgb(accentRgb, { r: 0, g: 0, b: 0 }, 0.16);
  const accentLight = isDark
    ? mixRgb(accentRgb, { r: 255, g: 255, b: 255 }, 0.18)
    : mixRgb(accentRgb, { r: 0, g: 0, b: 0 }, 0.04);
  const accentGlow = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.22)`;
  const cardBg = mixRgb(bgRgb, { r: 255, g: 255, b: 255 }, 0.04);

  const htmlEl = document.documentElement;
  htmlEl.classList.toggle('dark', isDark);
  htmlEl.style.colorScheme = isDark ? 'dark' : 'light';

  const root = htmlEl.style;
  root.setProperty('--theme-accent', accent);
  root.setProperty('--theme-accent-hover', accentHover);
  root.setProperty('--theme-accent-light', accentLight);
  root.setProperty('--theme-accent-glow', accentGlow);
  root.setProperty('--theme-white', white);
  root.setProperty('--theme-bg', bg);
  root.setProperty('--theme-card', cardBg);

  if (document.body) {
    document.body.style.backgroundColor = isDark ? bg : '#F8FAFC';
    document.body.style.color = isDark ? white : '#09090B';
  }
}

export const GYM_TIME_OPTIONS: string[] = [
  '4:00 AM',
  '4:30 AM',
  '5:00 AM',
  '5:30 AM',
  '6:00 AM',
  '6:30 AM',
  '7:00 AM',
  '7:30 AM',
  '8:00 AM',
  '8:30 AM',
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
  '10:00 PM',
  '10:30 PM',
  '11:00 PM',
  '11:30 PM',
  '12:00 AM',
];

export interface ParsedSchedule {
  openTime: string;
  closeTime: string;
}

function normalizeTimeToken(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, ' ');
  if (cleaned === 'CLOSED') return 'Closed';
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
  if (!match) return '';
  const hour = match[1];
  const min = match[2] ?? '00';
  const normalized = `${hour}:${min} ${match[3]}`;
  return GYM_TIME_OPTIONS.includes(normalized) ? normalized : '';
}

export function parseHoursSchedule(hoursText: string): ParsedSchedule {
  const defaults: ParsedSchedule = {
    openTime: '5:00 AM',
    closeTime: '10:30 PM',
  };

  if (!hoursText.trim()) return defaults;

  const firstPart = hoursText.split('·')[0] ?? hoursText;
  if (/closed/i.test(firstPart)) {
    defaults.openTime = 'Closed';
    return defaults;
  }

  const times = firstPart.match(/\d{1,2}(?::\d{2})?\s*(?:AM|PM)/gi);
  if (times && times.length >= 2) {
    const o = normalizeTimeToken(times[0]);
    const c = normalizeTimeToken(times[1]);
    if (o) defaults.openTime = o;
    if (c) defaults.closeTime = c;
  }

  return defaults;
}

export function formatHoursSchedule(s: ParsedSchedule): string {
  if (s.openTime === 'Closed') {
    return 'Open 7 Days: Closed';
  }
  return `Open 7 Days: ${s.openTime} – ${s.closeTime}`;
}

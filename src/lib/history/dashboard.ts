import type { RecentVideo } from './recent';
/** Only RADAS-ready, unexpired videos may appear as playable dashboard entries. */
export function dashboardRecent(items: RecentVideo[], now: number): RecentVideo[] {
  const ids = new Set<string>();
  return items.filter(item => item.generation.status === 'done' && item.generation.videoState === 'ready' &&
    !item.generation.refunded && item.id === item.generation.id && Date.parse(item.generation.expiresAt) > now &&
    Number.isFinite(Date.parse(item.completedAt)))
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .filter(item => { if (ids.has(item.id)) return false; ids.add(item.id); return true; }).slice(0, 5);
}
export type DashboardHistoryStatus = 'loading' | 'ready' | 'unavailable';
export type HistoryNavigation = { id: string | null; sequence: number };

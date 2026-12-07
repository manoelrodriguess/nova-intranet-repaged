import { directorates, type ManualGroup } from '../data/manual';
const KEY = 'senac-manual-groups-v1';
export function saveManualGroups(slug: string, groups: ManualGroup[]) {
  const saved = readGroups();
  localStorage.setItem(KEY, JSON.stringify({ ...saved, [slug]: groups }));
}
function readGroups(): Record<string, ManualGroup[]> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; }
}
export function getDirectorateBySlug(slug: string) {
  const dir = directorates.find(d => d.slug === slug);
  if (!dir) return undefined;
  const groups = readGroups()[slug];
  return { ...dir, groups: Array.isArray(groups) ? groups : dir.groups };
}
export function getGroupBySlug(directorateSlug: string, groupSlug: string) {
  const dir = getDirectorateBySlug(directorateSlug);
  const group = dir?.groups.find(g => g.slug === groupSlug);
  return { dir, group };
}

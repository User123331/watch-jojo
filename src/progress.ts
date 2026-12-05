import { releasedIds, characterIds } from "./catalogue";
export const STORAGE_KEY = "watch-jojo.progress.v1";
export const MAX_IMPORT_BYTES = 2_000_000;
export type Progress = {
  app: "watch-jojo";
  version: 1;
  completed: string[];
  favorites: string[];
  spoilerPart: number;
  showTitles: boolean;
};
export const freshProgress = (): Progress => ({
  app: "watch-jojo",
  version: 1,
  completed: [],
  favorites: [],
  spoilerPart: 1,
  showTitles: false,
});
export function parseProgress(text: string): {
  progress: Progress;
  ignored: number;
} {
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES)
    throw new Error("Use a file smaller than 2 MB.");
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("This is not a valid JSON file.");
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw new Error("This is not a Watch JoJo backup.");
  const v = raw as Record<string, unknown>;
  if (v.app !== "watch-jojo" || v.version !== 1 || !Array.isArray(v.completed))
    throw new Error("Use a version 1 Watch JoJo backup.");
  if (
    v.completed.length > 10000 ||
    v.completed.some((id) => typeof id !== "string" || id.length > 200)
  )
    throw new Error("The progress list is not valid.");
  if (
    v.favorites !== undefined &&
    (!Array.isArray(v.favorites) ||
      v.favorites.length > 5000 ||
      v.favorites.some((id) => typeof id !== "string" || id.length > 200))
  )
    throw new Error("The saved character list is not valid.");
  const ids = [...new Set(v.completed as string[])];
  return {
    progress: {
      app: "watch-jojo",
      version: 1,
      completed: ids.filter((id) => releasedIds.has(id)),
      favorites: [...new Set((v.favorites ?? []) as string[])].filter((id) =>
        characterIds.has(id),
      ),
      spoilerPart:
        typeof v.spoilerPart === "number" &&
        Number.isInteger(v.spoilerPart) &&
        v.spoilerPart >= 1 &&
        v.spoilerPart <= 9
          ? v.spoilerPart
          : 1,
      showTitles: v.showTitles === true,
    },
    ignored: ids.filter((id) => !releasedIds.has(id)).length,
  };
}
export function markProgress(
  progress: Progress,
  ids: string[],
  value: boolean,
): Progress {
  const completed = new Set(progress.completed);
  ids.forEach((id) => {
    if (releasedIds.has(id)) {
      if (value) completed.add(id);
      else completed.delete(id);
    }
  });
  return { ...progress, completed: [...completed] };
}
export function mergeProgress(current: Progress, incoming: Progress): Progress {
  return {
    ...current,
    completed: [...new Set([...current.completed, ...incoming.completed])],
    favorites: [...new Set([...current.favorites, ...incoming.favorites])],
  };
}
export function exportProgress(progress: Progress): string {
  return JSON.stringify(
    { ...progress, exportedAt: new Date().toISOString() },
    null,
    2,
  );
}

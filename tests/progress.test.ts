import test from "node:test";
import assert from "node:assert/strict";
import { catalogue } from "../src/catalogue";
import {
  exportProgress,
  freshProgress,
  markProgress,
  mergeProgress,
  parseProgress,
} from "../src/progress";

test("progress survives a backup round trip and individual unmark", () => {
  const ids = ["anime-p1-e1", "manga-p9-c42", "film-1-watched"];
  const marked = markProgress(freshProgress(), ids, true);
  const restored = parseProgress(exportProgress(marked)).progress;
  assert.deepEqual(restored, marked);
  assert.deepEqual(
    markProgress(restored, ["anime-p1-e1"], false).completed,
    ids.slice(1),
  );
  assert.deepEqual(freshProgress().completed, []);
});
test("invalid imports do not produce progress", () => {
  for (const bad of [
    "{",
    "null",
    "[]",
    "{}",
    JSON.stringify({ app: "watch-jojo", version: 2, completed: [] }),
    JSON.stringify({ app: "watch-jojo", version: 1, completed: [{}] }),
  ])
    assert.throws(() => parseProgress(bad));
  assert.throws(() => parseProgress("x".repeat(2_000_001)));
});
test("unknown, duplicate, and future IDs are filtered", () => {
  const value = {
    ...freshProgress(),
    completed: ["anime-p1-e1", "anime-p1-e1", "not-real", "anime-p7-e13"],
    favorites: ["bad-id"],
  };
  const result = parseProgress(JSON.stringify(value));
  assert.deepEqual(result.progress.completed, ["anime-p1-e1"]);
  assert.equal(result.ignored, 2);
  assert.deepEqual(result.progress.favorites, []);
  assert.deepEqual(
    markProgress(freshProgress(), ["anime-p7-e13", "not-real"], true).completed,
    [],
  );
});
test("merge keeps existing progress and spoiler settings without duplicates", () => {
  const current = {
    ...markProgress(freshProgress(), ["anime-p1-e1"], true),
    spoilerPart: 2,
  };
  const incoming = {
    ...markProgress(freshProgress(), ["anime-p1-e1", "manga-p1-c1"], true),
    spoilerPart: 9,
    favorites: [catalogue.characters[0].id],
  };
  const merged = mergeProgress(current, incoming);
  assert.deepEqual(merged.completed, ["anime-p1-e1", "manga-p1-c1"]);
  assert.equal(merged.spoilerPart, 2);
  assert.deepEqual(merged.favorites, incoming.favorites);
});
test("a full part batch does not affect other media and can be reversed", () => {
  const part = catalogue.groups
    .find((g) => g.id === "anime-1")!
    .units.map((u) => u.id);
  const initial = markProgress(freshProgress(), ["manga-p1-c1"], true);
  const full = markProgress(initial, part, true);
  assert.equal(full.completed.length, 10);
  assert.deepEqual(markProgress(full, part, false), initial);
});

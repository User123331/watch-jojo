import test from "node:test";
import assert from "node:assert/strict";
import {
  catalogue,
  characterNote,
  released,
  releasedIds,
} from "../src/catalogue";
import coverage from "../docs/source-coverage.json";

test("stable IDs are unique, with valid sources and trackable units", () => {
  const groupIds = catalogue.groups.map((g) => g.id),
    unitIds = catalogue.groups.flatMap((g) => g.units.map((u) => u.id));
  assert.equal(new Set(groupIds).size, groupIds.length);
  assert.equal(new Set(unitIds).size, unitIds.length);
  assert.equal(
    new Set(catalogue.characters.map((c) => c.id)).size,
    catalogue.characters.length,
  );
  for (const g of catalogue.groups) {
    assert.ok(g.units.length > 0);
    assert.match(g.source, /^https:\/\//);
    for (const u of g.units) {
      assert.ok(u.id && u.title);
      assert.match(u.source, /^https:\/\//);
    }
  }
});
test("all main manga chapters and first six anime parts match reviewed counts", () => {
  assert.deepEqual(
    catalogue.groups
      .filter((g) => g.kind === "Main manga")
      .map((g) => g.units.length),
    [44, 69, 152, 174, 155, 158, 95, 110, 42],
  );
  assert.deepEqual(
    catalogue.groups
      .filter((g) => g.kind === "Main series" && g.part < 7)
      .map((g) => g.units.length),
    [9, 17, 48, 39, 39, 38],
  );
  assert.equal(catalogue.groups.filter((g) => g.medium === "films").length, 4);
  assert.equal(
    catalogue.groups.find((g) => g.id === "anime-ova")?.units.length,
    13,
  );
  assert.equal(
    catalogue.groups.find((g) => g.id === "anime-rohan")?.units.length,
    4,
  );
});
test("future releases cannot count as completed", () => {
  const sbr = catalogue.groups.find((g) => g.id === "anime-7")!;
  assert.equal(released(sbr).length, 12);
  assert.equal(sbr.units.filter((u) => !u.released).length, 12);
  for (const u of sbr.units.filter((u) => !u.released))
    assert.equal(releasedIds.has(u.id), false);
});
test("every included bibliography source has a catalogue record", () => {
  const sources = new Set(
    catalogue.groups.map((g) =>
      decodeURIComponent(g.source.split("jojowiki.com/")[1] ?? ""),
    ),
  );
  for (const category of coverage.categories)
    for (const source of category.included)
      assert.ok(sources.has(source), `Missing ${source}`);
  assert.equal(catalogue.groups.filter((g) => g.kind === "Magazine").length, 6);
  assert.ok(
    catalogue.groups.some((g) => g.title === "Kishibe Rohan Meets Gucci"),
  );
});
test("the character index covers all nine parts without wiki navigation entries", () => {
  for (let part = 1; part <= 9; part++)
    assert.ok(catalogue.characters.some((c) => c.parts.includes(part)));
  assert.ok(catalogue.characters.length > 500);
  for (const c of catalogue.characters) {
    assert.ok(c.parts.length > 0);
    assert.ok(c.parts.every((p) => p >= 1 && p <= 9));
    assert.doesNotMatch(
      c.source,
      /Template:|File:|Category:|Minor_Characters|\(Anime\)|\(Season\)|\(OVA\)|\(Film\)/,
    );
    assert.doesNotMatch(c.name, /^(?:Anime|Minor|OVA|Film)$/);
  }
});
test("Rohan episodes retain source numbers and stories have distinct labels", () => {
  assert.deepEqual(
    catalogue.groups
      .find((g) => g.id === "anime-rohan")!
      .units.map((u) => u.label),
    ["Episode 5", "Episode 2", "Episode 9", "Episode 16"],
  );
  const stories = catalogue.groups.find(
    (g) => g.title === "Thus Spoke Kishibe Rohan" && g.medium === "manga",
  )!.units;
  assert.equal(new Set(stories.map((u) => u.label)).size, stories.length);
});
test("character notes respect part limits and do not cross between namesakes", () => {
  const jotaro = catalogue.characters.find((c) =>
    c.source.endsWith("/Jotaro_Kujo"),
  )!;
  assert.equal(characterNote(jotaro, 2), undefined);
  assert.equal(characterNote(jotaro, 3)?.ability, "Star Platinum");
  for (const slug of [
    "Joseph_Joestar_(JoJolion)",
    "Rohan_Kishibe_(The_JOJOLands)",
  ]) {
    const character = catalogue.characters.find((c) =>
      c.source.endsWith("/" + slug),
    )!;
    assert.ok(character);
    assert.equal(characterNote(character, 9), undefined);
  }
});

import raw from "./catalogue.json";
export type Medium = "anime" | "manga" | "films" | "literature";
export type Unit = {
  id: string;
  title: string;
  label: string;
  source: string;
  released: boolean;
};
export type Group = {
  id: string;
  title: string;
  medium: Medium;
  kind: string;
  part: number;
  source: string;
  note: string;
  related?: boolean;
  units: Unit[];
};
export type Character = {
  id: string;
  name: string;
  source: string;
  parts: number[];
};
export const catalogue = raw as {
  reviewed: string;
  parts: {
    number: number;
    title: string;
    source: string;
    years: string;
    setting: string;
    color: string;
  }[];
  groups: Group[];
  characters: Character[];
};
export const releasedIds = new Set(
  catalogue.groups.flatMap((g) =>
    g.units.filter((u) => u.released).map((u) => u.id),
  ),
);
export const characterIds = new Set(catalogue.characters.map((c) => c.id));
export const released = (g: Group) => g.units.filter((u) => u.released);
export const partName = (part: number) =>
  catalogue.parts.find((p) => p.number === part)?.title ?? "Across the series";
export const colorFor = (part: number) =>
  catalogue.parts.find((p) => p.number === part)?.color ?? "purple";
// Canonical source slugs distinguish namesakes in different story worlds.
const characterNotes: Record<string, [number, string, string]> = {
  Jonathan_Joestar: [
    1,
    "Jonathan is the first JoJo. He lives in England and learns the Ripple from Will Anthonio Zeppeli.",
    "Ripple (Hamon)",
  ],
  Joseph_Joestar: [
    2,
    "Joseph leads Battle Tendency. He uses quick plans and the Ripple.",
    "Ripple (Hamon)",
  ],
  Jotaro_Kujo: [
    3,
    "Jotaro leads Stardust Crusaders. He travels with Joseph and their allies.",
    "Star Platinum",
  ],
  Giorno_Giovanna: [
    5,
    "Giorno leads Golden Wind. His story takes place in Italy.",
    "Gold Experience",
  ],
  Jolyne_Cujoh: [
    6,
    "Jolyne leads Stone Ocean. Her story starts in a prison in Florida.",
    "Stone Free",
  ],
  Johnny_Joestar: [
    7,
    "Johnny enters a horse race across the United States in Steel Ball Run.",
    "Tusk",
  ],
  Jodio_Joestar: [
    9,
    "Jodio leads The JOJOLands. He lives in Hawaii.",
    "November Rain",
  ],
  "Robert_E._O._Speedwagon": [
    1,
    "Speedwagon meets Jonathan in London. He becomes an ally of the Joestar family.",
    "Companion and guide",
  ],
  Will_Anthonio_Zeppeli: [
    1,
    "Zeppeli teaches Jonathan how to use the Ripple.",
    "Ripple (Hamon)",
  ],
  Caesar_Anthonio_Zeppeli: [
    2,
    "Caesar trains with Joseph in Battle Tendency.",
    "Ripple (Hamon)",
  ],
  Noriaki_Kakyoin: [
    3,
    "Kakyoin travels with Jotaro in Stardust Crusaders.",
    "Hierophant Green",
  ],
  Jean_Pierre_Polnareff: [
    3,
    "Polnareff is a French Stand user. He joins the group in Stardust Crusaders.",
    "Silver Chariot",
  ],
  Koichi_Hirose: [
    4,
    "Koichi is a student in Morioh. He is a friend of Josuke.",
    "Echoes",
  ],
  Okuyasu_Nijimura: [
    4,
    "Okuyasu is a student in Morioh. He becomes a friend of Josuke.",
    "The Hand",
  ],
  Rohan_Kishibe: [
    4,
    "Rohan is a manga artist from Diamond is Unbreakable. He also leads Thus Spoke Kishibe Rohan.",
    "Heaven’s Door",
  ],
  Bruno_Bucciarati: [
    5,
    "Bucciarati leads a team in Golden Wind.",
    "Sticky Fingers",
  ],
  Guido_Mista: [5, "Mista is a member of Bucciarati’s team.", "Sex Pistols"],
  Ermes_Costello: [6, "Ermes is an ally of Jolyne in Stone Ocean.", "Kiss"],
  Gyro_Zeppeli: [
    7,
    "Gyro enters the Steel Ball Run race. He uses steel balls and the Spin.",
    "Spin",
  ],
  Yasuho_Hirose: [8, "Yasuho is a key ally in JoJolion.", "Paisley Park"],
  Dragona_Joestar: [
    9,
    "Dragona is Jodio’s older sibling in The JOJOLands.",
    "Smooth Operators",
  ],
};
export function characterNote(character: Character, spoilerPart: number) {
  const slug = decodeURIComponent(new URL(character.source).pathname.slice(1));
  const note = characterNotes[slug];
  return note && note[0] <= spoilerPart
    ? { summary: note[1], ability: note[2] }
    : undefined;
}

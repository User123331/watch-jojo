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
export const characterNotes: Record<string, [string, string]> = {
  "Jonathan Joestar": [
    "Jonathan is the first JoJo. He lives in England and learns the Ripple from Will Anthonio Zeppeli.",
    "Ripple (Hamon)",
  ],
  "Joseph Joestar": [
    "Joseph leads Battle Tendency. He uses quick plans and the Ripple.",
    "Ripple (Hamon)",
  ],
  "Jotaro Kujo": [
    "Jotaro leads Stardust Crusaders. He travels with Joseph and their allies.",
    "Star Platinum",
  ],
  "Giorno Giovanna": [
    "Giorno leads Golden Wind. His story takes place in Italy.",
    "Gold Experience",
  ],
  "Jolyne Cujoh": [
    "Jolyne leads Stone Ocean. Her story starts in a prison in Florida.",
    "Stone Free",
  ],
  "Johnny Joestar": [
    "Johnny enters a horse race across the United States in Steel Ball Run.",
    "Tusk",
  ],
  "Jodio Joestar": [
    "Jodio leads The JOJOLands. He lives in Hawaii.",
    "November Rain",
  ],
  "Robert E. O. Speedwagon": [
    "Speedwagon meets Jonathan in London. He becomes an ally of the Joestar family.",
    "No Stand in Phantom Blood",
  ],
  "Will Anthonio Zeppeli": [
    "Zeppeli teaches Jonathan how to use the Ripple.",
    "Ripple (Hamon)",
  ],
  "Caesar Anthonio Zeppeli": [
    "Caesar trains with Joseph in Battle Tendency.",
    "Ripple (Hamon)",
  ],
  "Noriaki Kakyoin": [
    "Kakyoin travels with Jotaro in Stardust Crusaders.",
    "Hierophant Green",
  ],
  "Jean Pierre Polnareff": [
    "Polnareff is a French Stand user. He joins the group in Stardust Crusaders.",
    "Silver Chariot",
  ],
  "Koichi Hirose": [
    "Koichi is a student in Morioh. He is a friend of Josuke.",
    "Echoes",
  ],
  "Okuyasu Nijimura": [
    "Okuyasu is a student in Morioh. He becomes a friend of Josuke.",
    "The Hand",
  ],
  "Rohan Kishibe": [
    "Rohan is a manga artist from Diamond is Unbreakable. He also leads Thus Spoke Kishibe Rohan.",
    "Heaven’s Door",
  ],
  "Bruno Bucciarati": [
    "Bucciarati leads a team in Golden Wind.",
    "Sticky Fingers",
  ],
  "Guido Mista": ["Mista is a member of Bucciarati’s team.", "Sex Pistols"],
  "Ermes Costello": ["Ermes is an ally of Jolyne in Stone Ocean.", "Kiss"],
  "Gyro Zeppeli": [
    "Gyro enters the Steel Ball Run race. He uses steel balls and the Spin.",
    "Spin",
  ],
  "Yasuho Hirose": ["Yasuho is a key ally in JoJolion.", "Paisley Park"],
  "Dragona Joestar": [
    "Dragona is Jodio’s older sibling in The JOJOLands.",
    "Smooth Operators",
  ],
};

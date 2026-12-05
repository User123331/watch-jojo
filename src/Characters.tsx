import { useEffect, useRef, useState } from "react";
import { BookMarked, Heart, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  catalogue,
  characterNote,
  colorFor,
  partName,
  type Character,
} from "./catalogue";
import { Empty, SearchField, SourceLink, useTracker } from "./ui";

export default function Characters() {
  const opener = useRef<HTMLButtonElement | null>(null);
  const { progress, update } = useTracker();
  const [query, setQuery] = useState(""),
    [part, setPart] = useState("all"),
    [favoriteOnly, setFavoriteOnly] = useState(false),
    [page, setPage] = useState(1),
    [selected, setSelected] = useState<Character | null>(null);
  const favorites = new Set(progress.favorites);
  useEffect(
    () => setPage(1),
    [query, part, favoriteOnly, progress.spoilerPart],
  );
  const chars = catalogue.characters.filter(
    (c) =>
      Math.min(...c.parts) <= progress.spoilerPart &&
      c.name.toLowerCase().includes(query.toLowerCase()) &&
      (part === "all" || c.parts.includes(Number(part))) &&
      (!favoriteOnly || favorites.has(c.id)),
  );
  const toggle = (c: Character) =>
    update((p) => ({
      ...p,
      favorites: p.favorites.includes(c.id)
        ? p.favorites.filter((id) => id !== c.id)
        : [...p.favorites, c.id],
    }));
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            Character book
            <span className="title-star" aria-hidden="true">
              ✦
            </span>
          </h1>
          <p>Find a familiar face. Save a character for later.</p>
        </div>
        <BookMarked className="heading-icon" />
      </div>
      <div className="spoiler-control">
        <ShieldCheck size={22} />
        <div>
          <strong>Choose your spoiler limit</strong>
          <p>Names can reveal the story. Sources contain more spoilers.</p>
        </div>
        <label>
          Show through
          <select
            aria-label="Spoiler limit"
            value={progress.spoilerPart}
            onChange={(e) => {
              update((p) => ({ ...p, spoilerPart: Number(e.target.value) }));
              setPart("all");
              setSelected(null);
            }}
          >
            {catalogue.parts.map((p) => (
              <option key={p.number} value={p.number}>
                Part {p.number} · {p.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="toolbar">
        <SearchField
          label="Search characters"
          value={query}
          onChange={setQuery}
        />
        <select
          aria-label="Character part"
          value={part}
          onChange={(e) => setPart(e.target.value)}
        >
          <option value="all">All visible parts</option>
          {catalogue.parts
            .filter((p) => p.number <= progress.spoilerPart)
            .map((p) => (
              <option key={p.number} value={p.number}>
                Part {p.number}
              </option>
            ))}
        </select>
        <Button
          variant={favoriteOnly ? "default" : "outline"}
          onClick={() => setFavoriteOnly(!favoriteOnly)}
          aria-pressed={favoriteOnly}
        >
          <Heart size={16} fill={favoriteOnly ? "currentColor" : "none"} />
          Saved characters
        </Button>
      </div>
      <div className="section-line">
        <h2>The people of JoJo</h2>
        <span>{chars.length} visible entries</span>
      </div>
      <div className="character-grid">
        {chars.slice(0, page * 36).map((c) => (
          <article className="character-card" key={c.id}>
            <button
              className="character-main"
              onClick={(event) => {
                opener.current = event.currentTarget;
                setSelected(c);
              }}
            >
              <div
                className={`character-monogram ${colorFor(Math.min(...c.parts))}`}
              >
                {c.name
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div>
                <h3>{c.name}</h3>
                <p>
                  {c.parts
                    .filter((p) => p <= progress.spoilerPart)
                    .map((p) => `Part ${p}`)
                    .join(" · ")}
                </p>
              </div>
            </button>
            <button
              className="favorite-button"
              aria-label={`${favorites.has(c.id) ? "Remove" : "Save"} ${c.name}`}
              aria-pressed={favorites.has(c.id)}
              onClick={() => toggle(c)}
            >
              <Heart
                size={17}
                fill={favorites.has(c.id) ? "currentColor" : "none"}
              />
            </button>
          </article>
        ))}
      </div>
      {chars.length === 0 && (
        <Empty
          onClear={() => {
            setQuery("");
            setPart("all");
            setFavoriteOnly(false);
          }}
        />
      )}
      {chars.length > page * 36 && (
        <Button
          variant="outline"
          className="load-more"
          onClick={() => setPage((p) => p + 1)}
        >
          Show more characters ({chars.length - page * 36} left)
        </Button>
      )}
      <p className="catalogue-note">
        A source index for all nine parts. It includes named people, creatures,
        groups, and cameo entries. Core characters have short notes. Source
        pages have full profiles.
      </p>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          className="character-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = opener.current?.isConnected
              ? opener.current
              : document.getElementById("main");
            target?.focus({ preventScroll: true });
          }}
        >
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  {selected.parts
                    .filter((p) => p <= progress.spoilerPart)
                    .map((p) => `Part ${p} · ${partName(p)}`)
                    .join(" / ")}
                </DialogDescription>
              </DialogHeader>
              <div
                className={`dialog-monogram ${colorFor(Math.min(...selected.parts))}`}
              >
                {selected.name
                  .split(" ")
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")}
              </div>
              <p>
                {characterNote(selected, progress.spoilerPart)?.summary ??
                  `This entry appears in the source index for ${selected.parts
                    .filter((p) => p <= progress.spoilerPart)
                    .map((p) => partName(p))
                    .join(", ")}. Open the source for the full profile.`}
              </p>
              {characterNote(selected, progress.spoilerPart) && (
                <div className="power-note">
                  <strong>Power / ability</strong>
                  <span>
                    {characterNote(selected, progress.spoilerPart)?.ability}
                  </span>
                </div>
              )}
              <p className="muted small">
                The source can contain spoilers beyond your limit.
              </p>
              <div className="dialog-actions">
                <Button variant="outline" onClick={() => toggle(selected)}>
                  <Heart
                    fill={favorites.has(selected.id) ? "currentColor" : "none"}
                  />
                  {favorites.has(selected.id) ? "Saved" : "Save character"}
                </Button>
                <SourceLink url={selected.source}>
                  Full source profile
                </SourceLink>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

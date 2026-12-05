import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCheck,
  ListFilter,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  catalogue,
  partName,
  released,
  type Group,
  type Medium,
} from "./catalogue";
import {
  Empty,
  Motif,
  ProgressBar,
  SearchField,
  SourceLink,
  useTracker,
} from "./ui";

export const mediaCopy: Record<
  Medium,
  { title: string; description: string; unit: string; verb: string }
> = {
  anime: {
    title: "Anime",
    description: "Every part. Every episode. Keep your place.",
    unit: "episodes",
    verb: "watched",
  },
  manga: {
    title: "Manga",
    description: "Nine parts, plus stories beyond the main series.",
    unit: "chapters / works",
    verb: "read",
  },
  films: {
    title: "Films",
    description: "The animated film and the three live-action films.",
    unit: "films",
    verb: "watched",
  },
  literature: {
    title: "Literature",
    description: "Novels, short stories, artbooks, guides, and magazines.",
    unit: "works",
    verb: "read",
  },
};
type Status = "all" | "new" | "active" | "done";
export default function Library({
  medium,
  onSources,
}: {
  medium: Medium;
  onSources: () => void;
}) {
  const { progress, completed, update, mark, confirm } = useTracker();
  const [selected, setSelected] = useState<Group | null>(null);
  const [query, setQuery] = useState(""),
    [part, setPart] = useState("all"),
    [status, setStatus] = useState<Status>("all"),
    [kind, setKind] = useState("all"),
    [page, setPage] = useState(1);
  useEffect(() => setPage(1), [query, part, status, kind]);
  const info = mediaCopy[medium];
  const groups = catalogue.groups.filter((g) => g.medium === medium);
  const availableParts = catalogue.parts.filter((p) =>
    groups.some((g) => g.part === p.number),
  );
  const showTitles = medium !== "anime" || progress.showTitles;
  const count = (g: Group) =>
    released(g).filter((u) => completed.has(u.id)).length;
  const clear = () => {
    setQuery("");
    setPart("all");
    setStatus("all");
    setKind("all");
  };
  const open = (g: Group) => {
    setSelected(g);
    clear();
    setPage(1);
    window.scrollTo(0, 0);
  };
  const batch = (g: Group, value: boolean) =>
    confirm({
      title: value ? "Mark all released items complete?" : "Clear this part?",
      description: `${g.title}. This changes ${released(g).length} released items. Other parts do not change.`,
      action: () =>
        mark(
          released(g).map((u) => u.id),
          value,
          true,
        ),
    });
  if (selected) {
    const units = selected.units.filter(
      (u) =>
        (showTitles ? `${u.label} ${u.title}` : u.label)
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (status === "all" ||
          (status === "done" && completed.has(u.id)) ||
          (status === "new" && !completed.has(u.id))),
    );
    return (
      <>
        <button
          className="back-link"
          onClick={() => {
            setSelected(null);
            clear();
          }}
        >
          <ArrowLeft size={16} />
          All {info.title.toLowerCase()}
        </button>
        <div className="detail-heading">
          <Motif part={selected.part} />
          <div>
            <div className="meta">
              {selected.part > 0 ? `Part ${selected.part} · ` : ""}
              {selected.kind}
            </div>
            <h1>{selected.title}</h1>
            <p>{selected.note}</p>
            <SourceLink url={selected.source} />
          </div>
        </div>
        <div className="detail-progress">
          <div>
            <strong>
              {count(selected)} <span>/ {released(selected).length}</span>
            </strong>
            <span>{info.verb}</span>
          </div>
          <ProgressBar
            done={count(selected)}
            total={released(selected).length}
          />
          <Button variant="outline" onClick={() => batch(selected, true)}>
            <CheckCheck />
            Mark all
          </Button>
          <Button variant="ghost" onClick={() => batch(selected, false)}>
            Clear
          </Button>
        </div>
        <div className="toolbar detail-toolbar">
          <SearchField
            label={
              medium === "anime"
                ? "Find an episode"
                : medium === "films"
                  ? "Find a film"
                  : "Find a chapter or story"
            }
            value={query}
            onChange={setQuery}
          />
          <select
            aria-label="Item status"
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
          >
            <option value="all">All items</option>
            <option value="new">Not {info.verb}</option>
            <option value="done">{info.verb}</option>
          </select>
          {medium === "anime" && (
            <label className="inline-check">
              <Checkbox
                checked={progress.showTitles}
                onCheckedChange={(checked) =>
                  update((p) => ({ ...p, showTitles: checked === true }))
                }
              />
              Show episode titles (spoilers)
            </label>
          )}
        </div>
        <div className="episode-list">
          {units.slice(0, page * 60).map((u) => (
            <div
              key={u.id}
              className={`episode-row ${completed.has(u.id) ? "completed" : ""} ${!u.released ? "upcoming" : ""}`}
            >
              <Checkbox
                id={u.id}
                aria-label={`Mark ${u.label} ${info.verb}`}
                checked={completed.has(u.id)}
                disabled={!u.released}
                onCheckedChange={(checked) => mark([u.id], checked === true)}
              />
              <label htmlFor={u.id}>
                <span className="episode-number">{u.label}</span>
                <strong>
                  {u.released
                    ? showTitles
                      ? u.title
                      : "Title hidden"
                    : "Not released"}
                </strong>
              </label>
              {u.released ? (
                <>
                  <span className="item-state">
                    {completed.has(u.id) ? (
                      <>
                        <Check size={14} />
                        {info.verb}
                      </>
                    ) : (
                      `Not ${info.verb}`
                    )}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Mark through ${u.label}`}
                    onClick={() => {
                      const end = selected.units.findIndex(
                        (x) => x.id === u.id,
                      );
                      const ids = selected.units
                        .slice(0, end + 1)
                        .filter((x) => x.released)
                        .map((x) => x.id);
                      confirm({
                        title: `Mark through ${u.label}?`,
                        description: `This marks the first ${ids.length} released items in ${selected.title}.`,
                        action: () => mark(ids, true, true),
                      });
                    }}
                  >
                    Through here
                  </Button>
                </>
              ) : (
                <span className="release-label">Upcoming</span>
              )}
              <SourceLink url={u.source} />
            </div>
          ))}
        </div>
        {units.length === 0 && <Empty onClear={clear} />}{" "}
        {units.length > page * 60 && (
          <Button
            className="load-more"
            variant="outline"
            onClick={() => setPage((p) => p + 1)}
          >
            Show more items ({units.length - page * 60} left)
          </Button>
        )}
      </>
    );
  }
  const visible = groups.filter((g) => {
    const done = count(g),
      total = released(g).length;
    return (
      (part === "all" || g.part === Number(part)) &&
      (kind === "all" || g.kind === kind) &&
      (status === "all" ||
        (status === "new" && done === 0) ||
        (status === "active" && done > 0 && done < total) ||
        (status === "done" && total > 0 && done === total)) &&
      `${g.title} ${g.kind} ${g.note} ${partName(g.part)}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  });
  const total = groups.reduce((n, g) => n + released(g).length, 0),
    done = groups.reduce((n, g) => n + count(g), 0);
  const next =
    groups.find((g) => count(g) > 0 && count(g) < released(g).length) ??
    groups.find((g) => count(g) < released(g).length);
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            {info.title}
            <span className="title-star" aria-hidden="true">
              ✦
            </span>
          </h1>
          <p>{info.description}</p>
        </div>
        <span className="review-date">Reviewed 06 Dec 2026</span>
      </div>
      <div className="library-progress">
        <div>
          <span className="progress-value">
            {done}
            <span> / {total}</span>
          </span>
          <span>
            {info.unit} {info.verb}
          </span>
        </div>
        <ProgressBar done={done} total={total} />
        <span className="progress-percent">
          {total ? Math.round((done / total) * 100) : 0}%
        </span>
      </div>
      {next && (medium === "anime" || medium === "manga") && (
        <button className="continue-row" onClick={() => open(next)}>
          <span className="continue-icon">
            {medium === "anime" ? (
              <Play size={18} fill="currentColor" />
            ) : (
              <Bookmark size={18} />
            )}
          </span>
          <span>
            <small>
              {count(next) > 0 ? "Continue" : "Start"}{" "}
              {medium === "anime" ? "watching" : "reading"}
            </small>
            <strong>{next.title}</strong>
          </span>
          <span className="continue-next">
            {released(next).find((u) => !completed.has(u.id))?.label}
            <ArrowRight size={18} />
          </span>
        </button>
      )}
      <div className="toolbar">
        <SearchField
          label={`Search ${info.title.toLowerCase()}`}
          value={query}
          onChange={setQuery}
        />
        <div className="filters">
          <ListFilter size={16} />
          {availableParts.length > 0 && (
            <select
              aria-label="Filter by part"
              value={part}
              onChange={(e) => setPart(e.target.value)}
            >
              <option value="all">All parts</option>
              {groups.some((g) => g.part === 0) && (
                <option value="0">Across parts</option>
              )}
              {availableParts.map((p) => (
                <option key={p.number} value={p.number}>
                  Part {p.number}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Filter by progress"
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
          >
            <option value="all">All progress</option>
            <option value="new">Not started</option>
            <option value="active">In progress</option>
            <option value="done">Complete</option>
          </select>
          <select
            aria-label="Filter by type"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="all">All types</option>
            {[...new Set(groups.map((g) => g.kind))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="section-line">
        <h2>
          {medium === "literature"
            ? "The bookshelf"
            : medium === "films"
              ? "Film library"
              : "The collection"}
        </h2>
        <span>
          {visible.length} {medium === "literature" ? "works" : "titles"}
        </span>
      </div>
      {visible.length === 0 ? (
        <Empty onClear={clear} />
      ) : medium === "literature" ? (
        <div className="book-list">
          <div className="book-table-heading">
            <span>Read</span>
            <span>Title / type</span>
            <span>Source</span>
          </div>
          {visible.map((g) => (
            <div
              className={`book-row ${count(g) > 0 ? "completed" : ""}`}
              key={g.id}
            >
              <Checkbox
                aria-label={`Mark ${g.title} read`}
                checked={count(g) === released(g).length}
                onCheckedChange={(checked) =>
                  mark(
                    released(g).map((u) => u.id),
                    checked === true,
                  )
                }
              />
              <div>
                <button className="text-button" onClick={() => open(g)}>
                  {g.title}
                </button>
                <span className="book-type">
                  {g.kind}
                  {g.related ? " · Related Araki work" : ""}
                </span>
              </div>
              <SourceLink url={g.source} />
            </div>
          ))}
        </div>
      ) : (
        <div className="collection-grid">
          {visible.map((g) => (
            <article key={g.id} className="collection-card">
              <button
                className="collection-main"
                onClick={() => open(g)}
                aria-label={`Open ${g.title}`}
              >
                <Motif part={g.part} />
                <div>
                  <div className="meta">
                    {g.part ? `Part ${g.part} · ` : ""}
                    {g.kind}
                  </div>
                  <h3>{g.title}</h3>
                  <p>
                    {g.medium === "manga" && g.kind === "Main manga"
                      ? catalogue.parts[g.part - 1].years
                      : g.note.split(".")[0]}
                  </p>
                  <span className="card-open">
                    View{" "}
                    {g.medium === "anime"
                      ? "episodes"
                      : g.medium === "films"
                        ? "film"
                        : "chapters / work"}
                    <ArrowRight size={15} />
                  </span>
                </div>
              </button>
              <div className="card-progress">
                <ProgressBar done={count(g)} total={released(g).length} />
                <span>
                  {count(g)} / {released(g).length}
                </span>
                {g.units.some((u) => !u.released) && (
                  <span className="upcoming-count">
                    + {g.units.filter((u) => !u.released).length} upcoming
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="catalogue-note">
        {medium === "anime"
          ? "Main series, recaps, and OVAs have separate entries. Future episodes do not count as watched."
          : medium === "manga"
            ? "Main manga uses chapter tracking. Most short spin-offs use one work entry. The JOJOLands is current through Chapter 42."
            : medium === "literature"
              ? "Collections and their stories have separate marks. Translations share one entry. Related Araki works are marked."
              : "The 2007 Phantom Blood film has no public home-video release."}{" "}
        <button onClick={onSources}>Read the scope notes</button>.
      </p>
    </>
  );
}

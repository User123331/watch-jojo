import { useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronRight,
  HardDrive,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { catalogue, released, type Medium } from "./catalogue";
import {
  exportProgress,
  freshProgress,
  MAX_IMPORT_BYTES,
  mergeProgress,
  parseProgress,
} from "./progress";
import { ProgressBar, SourceLink, useTracker } from "./ui";
import { mediaCopy } from "./Library";

export function downloadBackup(progress: ReturnType<typeof freshProgress>) {
  const url = URL.createObjectURL(
    new Blob([exportProgress(progress)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `watch-jojo-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.success("Backup exported.");
}
export function Backup({
  onNavigate,
}: {
  onNavigate: (medium: Medium) => void;
}) {
  const { progress, completed, update, confirm } = useTracker();
  const input = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<ReturnType<
      typeof parseProgress
    > | null>(null),
    [mode, setMode] = useState<"merge" | "replace">("merge");
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > MAX_IMPORT_BYTES)
        throw new Error("Use a file smaller than 2 MB.");
      setIncoming(parseProgress(await file.text()));
      setMode("merge");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "The file could not be read.",
      );
    } finally {
      if (input.current) input.current.value = "";
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Your progress</h1>
          <p>Your story stays on this device. Keep a backup.</p>
        </div>
        <HardDrive className="heading-icon" />
      </div>
      <section className="settings-section">
        <h2>Saved in this browser</h2>
        <p>
          You have {progress.completed.length} completed items and{" "}
          {progress.favorites.length} saved characters. There is no account or
          automatic sync.
        </p>
        <p>
          Clearing browser data or using a private window can remove your
          progress. A different web address has a separate save.
        </p>
        <div className="backup-actions">
          <Button onClick={() => downloadBackup(progress)}>
            <ArrowDownToLine />
            Export backup
          </Button>
          <Button variant="outline" onClick={() => input.current?.click()}>
            <ArrowUpFromLine />
            Import backup
          </Button>
        </div>
        <input
          className="sr-only"
          ref={input}
          type="file"
          accept="application/json,.json"
          aria-label="Import a Watch JoJo backup"
          onChange={(e) => void importFile(e.target.files?.[0])}
        />
      </section>
      <section className="settings-section">
        <h2>Progress by collection</h2>
        {(["anime", "manga", "films", "literature"] as Medium[]).map((m) => {
          const gs = catalogue.groups.filter((g) => g.medium === m);
          const n = gs.reduce((v, g) => v + released(g).length, 0);
          const d = gs.reduce(
            (v, g) => v + released(g).filter((u) => completed.has(u.id)).length,
            0,
          );
          return (
            <button
              className="overview-progress"
              key={m}
              onClick={() => onNavigate(m)}
            >
              <span>{mediaCopy[m].title}</span>
              <ProgressBar done={d} total={n} />
              <strong>
                {d} / {n}
              </strong>
              <ChevronRight size={16} />
            </button>
          );
        })}
      </section>
      <section className="settings-section danger-zone">
        <h2>Clear this device</h2>
        <p>
          Export a backup first. This removes all progress and saved characters
          from this browser.
        </p>
        <Button
          variant="destructive"
          onClick={() =>
            confirm({
              title: "Clear all saved progress?",
              description:
                "This clears all marks, saved characters, and settings in this browser. Export a backup if you want to keep them.",
              action: () => {
                update(() => freshProgress());
                toast.success("All progress cleared.");
              },
            })
          }
        >
          <Trash2 />
          Clear all progress
        </Button>
      </section>
      <Dialog
        open={incoming !== null}
        onOpenChange={(open) => {
          if (!open) setIncoming(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import this backup?</DialogTitle>
            <DialogDescription>
              The file has {incoming?.progress.completed.length} completed items
              and {incoming?.progress.favorites.length} saved characters.
              {!!incoming?.ignored &&
                ` ${incoming.ignored} unknown or unreleased items will be ignored.`}
            </DialogDescription>
          </DialogHeader>
          <label className="import-option">
            <input
              type="radio"
              name="import-mode"
              checked={mode === "merge"}
              onChange={() => setMode("merge")}
            />
            <span>
              <strong>Add to my progress</strong>
              <small>Keep your current marks and settings.</small>
            </span>
          </label>
          <label className="import-option">
            <input
              type="radio"
              name="import-mode"
              checked={mode === "replace"}
              onChange={() => setMode("replace")}
            />
            <span>
              <strong>Replace my progress</strong>
              <small>Replace all marks, saved characters, and settings.</small>
            </span>
          </label>
          <Button
            onClick={() => {
              if (incoming) {
                const data = incoming.progress;
                update((p) =>
                  mode === "merge" ? mergeProgress(p, data) : data,
                );
                setIncoming(null);
                toast.success("Backup imported.");
              }
            }}
          >
            Import backup
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function About() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>About & sources</h1>
          <p>A fan-made reading and watch list. Not a streaming site.</p>
        </div>
        <Star className="heading-icon" />
      </div>
      <section className="settings-section prose">
        <h2>A place for the whole JoJo library</h2>
        <p>
          Watch JoJo tracks anime, all nine manga parts, manga spin-offs, four
          films, novels, short stories, artbooks, guidebooks, and magazine
          issues. It does not provide videos, scans, or book files.
        </p>
        <p>
          The catalogue was reviewed on 6 December 2026. It is a fixed source
          review, not a live release feed. It can miss new or uncategorised
          works. Check the source pages for current releases and editions.
        </p>
        <h2>How the catalogue works</h2>
        <ul>
          <li>
            Main manga chapters use local numbers for each part. The chapter
            counts are 44, 69, 152, 174, 155, 158, 95, 110, and 42.
          </li>
          <li>
            Anime Parts 1–6 contain 190 main episodes. Steel Ball Run has 12
            released and 12 upcoming episodes in this review.
          </li>
          <li>
            The list has 13 original OVAs, four Rohan OVAs, and three Golden
            Wind recaps. Rohan episode numbers are story numbers, not a release
            count.
          </li>
          <li>
            Literature combines the reviewed book, novel, short story, artbook,
            guidebook, and spin-off categories. It removes translation
            duplicates, wiki indexes, and screen or audio adaptations.
          </li>
          <li>
            Collections and their stories have separate marks. Totals count
            reading entries, not unique stories. Language editions do not each
            get a new mark.
          </li>
          <li>
            JOJO magazine has six sourced issues, from Spring 2022 to Spring
            2026.
          </li>
          <li>
            Related Araki works have a clear label. This does not make them part
            of the JoJo story.
          </li>
          <li>
            The character book is a source index for Parts 1–9. Core characters
            have short notes. It includes cameo entries, creatures, and groups.
            Part lists mean source appearances, not first appearances.
          </li>
        </ul>
        <h2>Research sources</h2>
        <div className="source-list">
          {[
            ["Official anime portal", "https://jojo-portal.com/en/anime/"],
            ["Episode list", "https://jojowiki.com/List_of_Episodes"],
            [
              "Steel Ball Run releases",
              "https://www.netflix.com/tudum/articles/steel-ball-run-jojos-bizarre-adventure-2nd-3rd-stage-how-to-watch",
            ],
            [
              "Manga parts and chapters",
              "https://jojowiki.com/JoJo%27s_Bizarre_Adventure",
            ],
            ["Novels", "https://jojowiki.com/Category:Light_Novels"],
            ["Short stories", "https://jojowiki.com/Category:Short_Stories"],
            ["Books", "https://jojowiki.com/Category:Books"],
            ["Artbooks", "https://jojowiki.com/Category:Artbooks"],
            ["Guidebooks", "https://jojowiki.com/Category:Guidebooks"],
            ["Spin-offs", "https://jojowiki.com/Category:Spin-Offs"],
            ["JOJO magazine", "https://jojowiki.com/JOJO_magazine"],
            ["Character lists", "https://jojowiki.com/Category:Characters"],
            ["Film list", "https://jojowiki.com/Category:Films"],
          ].map(([title, url]) => (
            <SourceLink key={url} url={url}>
              {title}
            </SourceLink>
          ))}
        </div>
        <h2>Credits</h2>
        <p>
          JoJo’s Bizarre Adventure belongs to Hirohiko Araki and its rights
          holders. This is an unofficial fan project. Titles and links identify
          the works. The app uses original shapes and letters, not copied
          character art.
        </p>
        <p>
          Source metadata was reviewed with Firecrawl. JoJo Wiki is a community
          source. See its pages for credits and corrections. The interface
          follows the{" "}
          <SourceLink url="https://github.com/LeoStehlik/no-slop-ui">
            no-slop-ui rules
          </SourceLink>
          .
        </p>
        <p>
          See the{" "}
          <SourceLink url="https://github.com/User123331/watch-jojo">
            project repository
          </SourceLink>{" "}
          for the source-coverage manifest and update steps.
        </p>
      </section>
    </>
  );
}

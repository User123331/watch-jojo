import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  CircleHelp,
  Clapperboard,
  ExternalLink,
  HardDrive,
  Library as LibraryIcon,
  Play,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import Library from "./Library";
import Characters from "./Characters";
import { About, Backup, downloadBackup } from "./Pages";
import {
  exportProgress,
  freshProgress,
  markProgress,
  parseProgress,
  STORAGE_KEY,
  type Progress,
} from "./progress";
import { TrackerContext, type Confirmation } from "./ui";
import type { Medium } from "./catalogue";

type View = Medium | "characters" | "backup" | "sources";
const navigation: { id: View; title: string; icon: typeof Play }[] = [
  { id: "anime", title: "Anime", icon: Play },
  { id: "manga", title: "Manga", icon: BookOpen },
  { id: "films", title: "Films", icon: Clapperboard },
  { id: "literature", title: "Literature", icon: LibraryIcon },
  { id: "characters", title: "Character book", icon: Users },
];
export default function App() {
  const [loaded] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return {
        progress: saved ? parseProgress(saved).progress : freshProgress(),
        error: "",
      };
    } catch {
      return {
        progress: freshProgress(),
        error:
          "Saved progress could not be read. New marks will replace the old save.",
      };
    }
  });
  const [progress, setProgress] = useState<Progress>(loaded.progress),
    [dirty, setDirty] = useState(false),
    [saveError, setSaveError] = useState(loaded.error),
    [view, setView] = useState<View>("anime"),
    [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const completed = useMemo(
    () => new Set(progress.completed),
    [progress.completed],
  );
  const [navigationVersion, setNavigationVersion] = useState(0);
  const revision = useRef(0);
  const currentProgress = useRef(progress);
  const update = (f: (p: Progress) => Progress) => {
    const next = f(currentProgress.current);
    currentProgress.current = next;
    revision.current += 1;
    setProgress(next);
    setDirty(true);
  };
  function mark(ids: string[], value: boolean, notify = false) {
    // A confirmation can retain this callback across a storage event.
    const current = new Set(currentProgress.current.completed);
    const changed = ids.filter((id) => current.has(id) !== value);
    if (!changed.length) {
      if (notify) toast.info("No progress needs to change.");
      return;
    }
    update((p) => markProgress(p, ids, value));
    const actionRevision = revision.current;
    if (notify)
      toast.success(value ? "Progress marked complete." : "Progress cleared.", {
        action: {
          label: "Undo",
          onClick: () => {
            if (revision.current !== actionRevision) {
              toast.info(
                "Progress has changed. This undo is no longer available.",
              );
              return;
            }
            update((p) => markProgress(p, changed, !value));
          },
        },
      });
  }
  useEffect(() => {
    if (!dirty) return;
    try {
      localStorage.setItem(STORAGE_KEY, exportProgress(progress));
      setSaveError("");
      setDirty(false);
    } catch {
      setSaveError(
        "This browser cannot save progress. Keep this page open and export a backup.",
      );
      setDirty(false);
    }
  }, [progress, dirty]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        revision.current += 1;
        const incoming = event.newValue
          ? parseProgress(event.newValue).progress
          : freshProgress();
        currentProgress.current = incoming;
        setProgress(incoming);
        setDirty(false);
        toast.info("Progress updated from another tab.");
      } catch {
        toast.error("Another tab saved data that could not be read.");
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const navigate = (next: View) => {
    setView(next);
    setNavigationVersion((n) => n + 1);
    requestAnimationFrame(() => {
      document.getElementById("main")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  };
  return (
    <TrackerContext.Provider
      value={{ progress, completed, update, mark, confirm: setConfirmation }}
    >
      <div className="app-shell">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <aside className="sidebar">
          <button
            className="brand"
            onClick={() => navigate("anime")}
            aria-label="Watch JoJo home"
          >
            <Star size={29} fill="currentColor" />
            <span>
              WATCH
              <br />
              <b>JOJO</b>
              <i>非公式</i>
            </span>
          </button>
          <p className="sidebar-intro">
            Your place in the
            <br />
            Joestar story.
          </p>
          <nav aria-label="Main navigation">
            {navigation.map(({ id, title, icon: Icon }) => (
              <button
                key={id}
                aria-current={view === id ? "page" : undefined}
                onClick={() => navigate(id)}
              >
                <Icon size={19} />
                <span>{title}</span>
                {view === id && <ChevronRight size={16} />}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <button
              onClick={() => navigate("backup")}
              aria-current={view === "backup" ? "page" : undefined}
            >
              <HardDrive size={18} />
              Your progress
            </button>
            <button
              onClick={() => navigate("sources")}
              aria-current={view === "sources" ? "page" : undefined}
            >
              <CircleHelp size={18} />
              About & sources
            </button>
            <div className="local-note">
              <ShieldCheck size={16} />
              <span>
                No account. No ads.
                <br />
                Saved in this browser.
              </span>
            </div>
            <a
              href="https://github.com/User123331/watch-jojo"
              target="_blank"
              rel="noreferrer"
            >
              Open-source fan project <ExternalLink size={12} />
            </a>
          </div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <span>
              JoJo’s Bizarre Adventure <span className="topbar-divider">/</span>{" "}
              <strong>
                {navigation.find((n) => n.id === view)?.title ??
                  (view === "backup" ? "Your progress" : "About & sources")}
              </strong>
            </span>
            <button className="save-state" onClick={() => navigate("backup")}>
              <HardDrive size={14} />
              {saveError
                ? "Backup needed"
                : dirty
                  ? "Saving…"
                  : "Saved on this device"}
            </button>
          </header>
          <main id="main" className="main-content" tabIndex={-1}>
            {saveError && (
              <div className="warning" role="alert">
                {saveError}{" "}
                <button onClick={() => downloadBackup(progress)}>
                  Export now
                </button>
              </div>
            )}
            {view === "characters" ? (
              <Characters key={navigationVersion} />
            ) : view === "backup" ? (
              <Backup onNavigate={navigate} />
            ) : view === "sources" ? (
              <About />
            ) : (
              <Library
                key={`${view}-${navigationVersion}`}
                medium={view}
                onSources={() => navigate("sources")}
              />
            )}
            <footer>
              <span>
                WATCH JOJO <span aria-hidden="true">✦</span> An unofficial fan
                project.
              </span>
              <a
                href="https://app.devin.ai/sessions/44a10af248644be58cbfe17e210b54a0"
                target="_blank"
                rel="noreferrer"
              >
                Request a change <ArrowRight size={13} />
              </a>
            </footer>
          </main>
        </div>
        <AlertDialog
          open={confirmation !== null}
          onOpenChange={(open) => {
            if (!open) setConfirmation(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{confirmation?.title}</AlertDialogTitle>
              <AlertDialogDescription>
                {confirmation?.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  confirmation?.action();
                  setConfirmation(null);
                }}
              >
                Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Toaster position="bottom-right" theme="light" richColors closeButton />
      </div>
    </TrackerContext.Provider>
  );
}

import { createContext, useContext, type ReactNode } from "react";
import { ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { colorFor } from "./catalogue";
import type { Progress } from "./progress";

export type Confirmation = {
  title: string;
  description: string;
  action: () => void;
};
export type Tracker = {
  progress: Progress;
  completed: Set<string>;
  update: (f: (p: Progress) => Progress) => void;
  mark: (ids: string[], value: boolean, notify?: boolean) => void;
  confirm: (value: Confirmation) => void;
};
export const TrackerContext = createContext<Tracker | null>(null);
export function useTracker() {
  const value = useContext(TrackerContext);
  if (!value) throw new Error("Tracker is not available");
  return value;
}
export function SourceLink({
  url,
  children = "Source",
}: {
  url: string;
  children?: ReactNode;
}) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="source-link">
      {children}
      <ExternalLink size={13} />
      <span className="sr-only">
        {" "}
        (opens a new tab; source pages can contain spoilers)
      </span>
    </a>
  );
}
export function ProgressBar({ done, total }: { done: number; total: number }) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label="Completed items"
      aria-valuenow={done}
      aria-valuemin={0}
      aria-valuemax={total || 1}
    >
      <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
    </div>
  );
}
export function Motif({ part }: { part: number }) {
  return (
    <div className={`motif ${colorFor(part)}`} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <path
          d="M50 6 61 35 92 35 67 54 76 85 50 66 24 85 33 54 8 35 39 35Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle
          cx="50"
          cy="48"
          r="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
      <span>{String(part || "J").padStart(2, "0")}</span>
    </div>
  );
}
export function Empty({ onClear }: { onClear: () => void }) {
  return (
    <div className="empty-state">
      <Search size={28} />
      <h2>No matches</h2>
      <p>Try another title, or clear the filters.</p>
      <Button variant="outline" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}
export function SearchField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className="search-field">
      <Search size={18} />
      <input
        aria-label={label}
        placeholder={label + "…"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button aria-label="Clear search" onClick={() => onChange("")}>
          ×
        </button>
      )}
    </label>
  );
}

import { useEffect, useRef, useState } from "react";
import type { Target } from "../../types/models";

type Props = {
  targets: Target[];
  targetId: string;
  onChange: (id: string) => void;

  // optional controls (Dashboard only)
  onAddClick?: () => void;
  onEditFilters?: () => void;
  filtersEnabled?: boolean;
  filteredCount?: number;
};

export function AppHeader({
  targets,
  targetId,
  onChange,
  onAddClick,
  onEditFilters,
  filtersEnabled,
  filteredCount,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = targets.find((t) => t.id === targetId);
  const fe = !!filtersEnabled;
  const fc = filteredCount ?? 0;

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="flex items-center justify-between mb-6">
      {/* ===== TITLE ===== */}
      <div>
        <h1 className="text-xl font-semibold">postgres-doctor</h1>
        <p className="text-sm text-zinc-400">
          Live PostgreSQL diagnostics
        </p>
      </div>

      {/* ===== RIGHT CONTROLS ===== */}
      <div className="flex items-center gap-2">
        {/* ===== FILTER BUTTON (Dashboard only) ===== */}
        {onEditFilters && (
          <button
            type="button"
            onClick={onEditFilters}
            className={`
              flex items-center gap-2
              h-10 px-3
              rounded-xl
              text-sm
              ring-1
              whitespace-nowrap
              ${
                fe
                  ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                  : "bg-zinc-800/60 text-zinc-300 ring-zinc-700"
              }
              hover:bg-zinc-700/60
            `}
          >
            <span className="font-medium">Filters</span>

            <span
              className={`
                text-[11px] px-2 py-[1px] rounded-full
                ${
                  fe
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-zinc-700 text-zinc-300"
                }
              `}
            >
              {fe ? "ON" : "OFF"}
            </span>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-4 h-4"
            >
              <path d="M3 4h18" />
              <path d="M6 9h12" />
              <path d="M10 14h4" />
              <path d="M11 19h2" />
            </svg>

            {fe && fc > 0 && (
              <span className="text-[11px] px-2 py-[1px] rounded-full bg-zinc-900/70 ring-1 ring-zinc-700">
                {fc}
              </span>
            )}
          </button>
        )}

        {/* ===== TARGET SELECT ===== */}
        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="
              flex items-center justify-between
              min-w-[220px]
              h-10 px-3
              rounded-xl
              bg-zinc-900
              text-zinc-100
              text-sm
              ring-1 ring-zinc-800
              hover:bg-zinc-800
            "
          >
            <span className="truncate">
              {selected ? selected.name : "Select target"}
            </span>
            <span
              className={`text-zinc-400 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            >
              ▾
            </span>
          </button>

          {open && (
            <div className="absolute z-40 mt-2 w-full rounded-xl bg-zinc-900 ring-1 ring-zinc-800 shadow-xl max-h-64 overflow-auto">
              {targets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    onChange(t.id);
                    setOpen(false);
                  }}
                  className={`px-3 py-2 text-sm cursor-pointer hover:bg-zinc-800 ${
                    t.id === targetId
                      ? "bg-emerald-600/20 text-emerald-300"
                      : "text-zinc-100"
                  }`}
                >
                  {t.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ===== ADD TARGET (Dashboard only) ===== */}
        {onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            title="Add Target"
            className="
              flex items-center justify-center
              h-10 w-10
              rounded-xl
              bg-emerald-600
              hover:bg-emerald-500
              ring-1 ring-emerald-700
              text-white
              text-lg
              font-semibold
            "
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}

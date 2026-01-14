export function FilterInitPrompt({
  onEnable,
  onSkip,
}: {
  onEnable: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="mb-4 rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/30 p-4">
      <div className="font-medium text-amber-300 mb-1">
        Noise filtering is disabled
      </div>
      <div className="text-sm text-amber-200 mb-3">
        Enable recommended filters to hide idle client noise
        (DataGrip, JDBC keep-alives).
      </div>

      <div className="flex gap-2">
        <button
          onClick={onEnable}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Enable recommended filters
        </button>
        <button
          onClick={onSkip}
          className="rounded-lg bg-zinc-800 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-700"
        >
          Skip
        </button>
      </div>
    </div>
  );
}

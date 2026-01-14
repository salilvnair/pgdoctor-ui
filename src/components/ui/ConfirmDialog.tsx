type Props = {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-zinc-950 ring-1 ring-zinc-800 p-5">
        <div className="text-lg font-semibold text-zinc-100">
          {title}
        </div>

        {description && (
          <div className="mt-2 text-sm text-zinc-400">
            {description}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-xl px-4 py-2 text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-200 ring-1 ring-zinc-700"
          >
            {cancelText}
          </button>

          <button
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ring-1 ${
              danger
                ? "bg-red-600 hover:bg-red-500 ring-red-700"
                : "bg-emerald-600 hover:bg-emerald-500 ring-emerald-700"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

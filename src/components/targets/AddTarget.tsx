import { useState } from "react";
import { createTarget } from "../../api/pgdoctorApi";

type Props = {
  onCreated: () => Promise<void>;
  onCancel?: () => void;
  mode?: "page" | "modal";
};

export function AddTarget({ onCreated, onCancel, mode = "page" }: Props) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    jdbcUrl: "",
    username: "",
    password: "",
  });

  async function onSave() {
    try {
      setSaving(true);
      setError("");
      await createTarget(form);
      setForm({ name: "", jdbcUrl: "", username: "", password: "" });
      await onCreated();
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 p-4 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold">Add Target</div>

        {mode === "modal" && (
          <button
            onClick={onCancel}
            title="Close"
            aria-label="Close"
            className="
              flex items-center justify-center
              w-8 h-8
              rounded-lg
              bg-zinc-950 hover:bg-zinc-900
              text-zinc-300 hover:text-zinc-100
              ring-1 ring-zinc-800
            "
          >
            ❌
          </button>
        )}
      </div>

      {error && (
        <div className="mb-3 rounded-xl bg-red-500/10 ring-1 ring-red-500/30 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <form autoComplete="off">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 w-full">
          <input
            className="md:col-span-1 rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />

          <input
            className="md:col-span-2 rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
            placeholder="JDBC URL"
            value={form.jdbcUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, jdbcUrl: e.target.value }))
            }
          />

          <input
            className="md:col-span-1 rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm((f) => ({ ...f, username: e.target.value }))
            }
          />

          <input
            type="password"
            className="md:col-span-3 rounded-xl bg-zinc-950 ring-1 ring-zinc-800 px-3 py-2 text-sm"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm((f) => ({ ...f, password: e.target.value }))
            }
          />

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="
              md:col-span-1
              rounded-xl
              bg-emerald-600 hover:bg-emerald-500
              disabled:opacity-60
              text-white
              px-4 py-2
              text-sm font-semibold
              ring-1 ring-emerald-700
            "
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>

      {mode === "page" && (
        <div className="mt-3 text-xs text-zinc-400">
          Add at least one target to start monitoring sessions and locks.
        </div>
      )}
    </div>
  );
}

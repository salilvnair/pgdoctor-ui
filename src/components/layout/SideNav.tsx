import { NavLink } from "react-router-dom";
import { useState } from "react";

type Item = {
  to: string;
  label: string;
  icon: React.ReactNode;
};

const items: Item[] = [
  { to: "/dashboard", label: "Dashboard", icon: <IconDashboard /> },
  { to: "/sessions", label: "Sessions", icon: <IconSessions /> },
  { to: "/locks", label: "Locks", icon: <IconLocks /> },
  { to: "/queries", label: "Query Stats", icon: <IconQueries /> },
  { to: "/waits", label: "Wait Events", icon: <IconWaits /> },
  { to: "/maintenance", label: "Maintenance", icon: <IconWrench /> },
  { to: "/settings", label: "Settings", icon: <IconGear /> },
];

export function SideNav() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        ${collapsed ? "w-16" : "w-64"}
        shrink-0 border-r border-zinc-900 bg-zinc-950/80
        transition-all duration-200
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4">
        {!collapsed && (
          <div>
            <div className="text-lg font-semibold">postgres-doctor</div>
            <div className="text-xs text-zinc-400">Live diagnostics</div>
          </div>
        )}

        <button
          onClick={() => setCollapsed(v => !v)}
          className="p-2 rounded-lg hover:bg-zinc-800"
          title="Toggle navigation"
        >
          ☰
        </button>
      </div>

      {/* Nav */}
      <nav className="px-2 space-y-1">
        {items.map(it => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 px-3 py-2 rounded-xl text-sm",
                isActive
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "text-zinc-300 hover:bg-zinc-900/60",
              ].join(" ")
            }
          >
            <span className="w-5 h-5">{it.icon}</span>
            {!collapsed && <span>{it.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

/* icons same as before (unchanged) */


/* ---------- icons (inline SVG, no deps) ---------- */

function IconDashboard() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 13h8V3H3v10z" />
      <path d="M13 21h8V11h-8v10z" />
      <path d="M13 3h8v6h-8V3z" />
      <path d="M3 17h8v4H3v-4z" />
    </svg>
  );
}

function IconSessions() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconLocks() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function IconQueries() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16v6H4z" />
      <path d="M4 14h10v6H4z" />
      <path d="M18 14h2v6h-2z" />
    </svg>
  );
}

function IconWaits() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6l4 2" />
    </svg>
  );
}

function IconWrench() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14.7 6.3a5 5 0 0 0-6.6 6.6L3 18v3h3l5.1-5.1a5 5 0 0 0 6.6-6.6l-3 3-2.4-2.4 3-3z" />
    </svg>
  );
}

function IconGear() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
      <path d="M19.4 15a7.9 7.9 0 0 0 .1-2l2-1.1-2-3.4-2.2.6a7.3 7.3 0 0 0-1.7-1l-.3-2.3H10l-.3 2.3a7.3 7.3 0 0 0-1.7 1L5.8 8.5l-2 3.4 2 1.1a7.9 7.9 0 0 0 .1 2l-2 1.1 2 3.4 2.2-.6a7.3 7.3 0 0 0 1.7 1l.3 2.3h4.6l.3-2.3a7.3 7.3 0 0 0 1.7-1l2.2.6 2-3.4-2-1.1z" />
    </svg>
  );
}

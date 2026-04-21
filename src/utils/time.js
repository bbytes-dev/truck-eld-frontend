export function formatHours(h) {
  if (h == null) return "—";
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function fmtTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function statusLabel(s) {
  return (
    {
      OFF: "Off Duty",
      SB: "Sleeper Berth",
      D: "Driving",
      ON: "On Duty",
    }[s] || s
  );
}

export function statusColor(s) {
  return (
    {
      OFF: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      SB: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
      D: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
      ON: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    }[s] || "bg-slate-100 text-slate-700"
  );
}

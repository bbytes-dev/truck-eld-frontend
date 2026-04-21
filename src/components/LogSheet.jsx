import { useMemo } from "react";
import { motion } from "framer-motion";
import { fmtDate, fmtTime, statusLabel, statusColor } from "../utils/time";

const STATUS_ROW = { OFF: 0, SB: 1, D: 2, ON: 3 };
const ROW_LABELS = [
  { key: "OFF", label: "1. Off Duty" },
  { key: "SB", label: "2. Sleeper Berth" },
  { key: "D", label: "3. Driving" },
  { key: "ON", label: "4. On Duty (not driving)" },
];

export default function LogSheet({ log, trip }) {
  // --- SVG geometry ---
  const W = 1200;
  const H = 320;
  const padLeft = 180;
  const padRight = 96;
  const padTop = 44;
  const padBottom = 24;
  const gridW = W - padLeft - padRight;
  const gridH = H - padTop - padBottom;
  const rowH = gridH / 4;

  // --- time → x ---
  const { pathD, shading, totals, driveOnDuty } = useMemo(() => {
    if (!log.entries?.length)
      return { pathD: "", shading: [], totals: [], driveOnDuty: 0 };

    // day-start in UTC of the first entry's calendar-day (UTC)
    const first = new Date(log.entries[0].start_time);
    const dayStart = new Date(
      Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), first.getUTCDate())
    );
    const dayStartMs = dayStart.getTime();

    const xFor = (iso) => {
      const hours = (new Date(iso).getTime() - dayStartMs) / 3600000;
      const clamped = Math.max(0, Math.min(24, hours));
      return padLeft + (clamped / 24) * gridW;
    };
    const yFor = (status) =>
      padTop + ((STATUS_ROW[status] ?? 0) + 0.5) * rowH;

    // path: step pattern (horizontal segment + vertical transition)
    let d = "";
    const shadeRects = [];
    log.entries.forEach((e, i) => {
      const x1 = xFor(e.start_time);
      const x2 = xFor(e.end_time);
      const y = yFor(e.status);

      if (i === 0) d += `M ${x1.toFixed(1)} ${y.toFixed(1)} `;
      else d += `L ${x1.toFixed(1)} ${y.toFixed(1)} `;
      d += `L ${x2.toFixed(1)} ${y.toFixed(1)} `;

      // light status shading under the row line
      const rowTop = padTop + (STATUS_ROW[e.status] ?? 0) * rowH;
      shadeRects.push({
        x: x1,
        y: rowTop,
        w: Math.max(0.5, x2 - x1),
        h: rowH,
        status: e.status,
      });
    });

    const tots = [
      { k: "OFF", v: log.off_duty_hrs },
      { k: "SB", v: log.sleeper_hrs },
      { k: "D", v: log.driving_hrs },
      { k: "ON", v: log.on_duty_hrs },
    ];
    const driveOn = log.driving_hrs + log.on_duty_hrs;

    return { pathD: d, shading: shadeRects, totals: tots, driveOnDuty: driveOn };
  }, [log, padLeft, gridW, rowH]);

  const shadeColor = {
    OFF: "rgba(148,163,184,.12)",
    SB: "rgba(99,102,241,.18)",
    D: "rgba(16,185,129,.18)",
    ON: "rgba(245,158,11,.22)",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="card p-5 md:p-6"
    >
      {/* header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-500 font-medium">
            Daily Log
          </div>
          <div className="text-lg font-semibold">{fmtDate(log.date)}</div>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <div>
            <div className="text-xs text-slate-500">From</div>
            <div className="font-medium truncate max-w-[16rem]">
              {log.from_location || "—"}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">To</div>
            <div className="font-medium truncate max-w-[16rem]">
              {log.to_location || "—"}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Miles</div>
            <div className="font-semibold font-mono">{log.total_miles}</div>
          </div>
        </div>
      </div>

      {/* SVG grid */}
      <div className="overflow-x-auto -mx-1 px-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[860px] h-auto text-slate-600 dark:text-slate-300"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* row shading (per-status colored blocks) */}
          {shading.map((s, i) => (
            <rect
              key={i}
              x={s.x}
              y={s.y}
              width={s.w}
              height={s.h}
              fill={shadeColor[s.status]}
            />
          ))}

          {/* row dividers + labels */}
          {ROW_LABELS.map((r, i) => {
            const y = padTop + i * rowH;
            return (
              <g key={r.key}>
                <rect
                  x={padLeft}
                  y={y}
                  width={gridW}
                  height={rowH}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                />
                <text
                  x={padLeft - 10}
                  y={y + rowH / 2 + 4}
                  textAnchor="end"
                  fontSize="12"
                  fontWeight="500"
                  fill="currentColor"
                >
                  {r.label}
                </text>
              </g>
            );
          })}

          {/* 15-minute minor ticks */}
          {Array.from({ length: 24 * 4 + 1 }).map((_, q) => {
            const x = padLeft + (q / (24 * 4)) * gridW;
            const isHour = q % 4 === 0;
            return (
              <line
                key={`q-${q}`}
                x1={x}
                x2={x}
                y1={padTop}
                y2={padTop + gridH}
                stroke="currentColor"
                strokeOpacity={isHour ? 0.22 : 0.08}
              />
            );
          })}

          {/* hour numbers (top + bottom) */}
          {Array.from({ length: 25 }).map((_, h) => {
            const x = padLeft + (h / 24) * gridW;
            const label =
              h === 0 || h === 24 ? "Mid" : h === 12 ? "Noon" : h % 12 || 12;
            return (
              <g key={`h-${h}`}>
                <text
                  x={x}
                  y={padTop - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="currentColor"
                  opacity="0.9"
                >
                  {label}
                </text>
                <text
                  x={x}
                  y={padTop + gridH + 14}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  opacity="0.6"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* the duty-status step line */}
          <path
            d={pathD}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* totals column */}
          <g>
            <text
              x={W - padRight + 14}
              y={padTop - 10}
              fontSize="11"
              fontWeight="600"
              fill="currentColor"
              opacity="0.7"
            >
              Total
            </text>
            {totals.map((t, i) => {
              const y = padTop + i * rowH + rowH / 2 + 4;
              return (
                <text
                  key={t.k}
                  x={W - padRight + 14}
                  y={y}
                  fontSize="13"
                  fontWeight="700"
                  fill="currentColor"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {t.v.toFixed(2)}h
                </text>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Remarks + totals below */}
      <div className="mt-5 grid md:grid-cols-2 gap-5">
        <div>
          <div className="label mb-2">Remarks</div>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 max-h-48 overflow-y-auto pr-1">
            {log.entries
              .filter(
                (e) =>
                  e.remark &&
                  e.remark.toLowerCase() !== "off duty" &&
                  e.remark.toLowerCase() !== "driving"
              )
              .map((e, i) => (
                <li key={i} className="flex gap-2 items-start">
                  <span className={`chip shrink-0 ${statusColor(e.status)}`}>
                    {fmtTime(e.start_time)}
                  </span>
                  <span className="flex-1 leading-snug">
                    <span className="font-medium">{e.remark}</span>{" "}
                    <span className="text-slate-500">· {e.location}</span>
                  </span>
                </li>
              ))}
          </ul>
        </div>

        <div>
          <div className="label mb-2">Daily Totals</div>
          <div className="grid grid-cols-2 gap-2">
            {totals.map((t) => (
              <div
                key={t.k}
                className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2"
              >
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {statusLabel(t.k)}
                </span>
                <span className="font-mono text-sm font-semibold">
                  {t.v.toFixed(2)}h
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-brand-500/40 bg-brand-50 dark:bg-brand-900/20 px-3 py-2.5">
            <span className="text-sm font-medium text-brand-800 dark:text-brand-200">
              Driving + On-Duty
            </span>
            <span className="font-mono text-base font-bold text-brand-700 dark:text-brand-200">
              {driveOnDuty.toFixed(2)}h
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

import { Route, Clock, Gauge, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";
import { formatHours } from "../utils/time";

function Stat({ icon: Icon, label, value, accent }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4 flex items-center gap-3"
    >
      <div className={`h-10 w-10 rounded-xl grid place-items-center ${accent}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">
          {label}
        </div>
        <div className="text-lg font-semibold tracking-tight">{value}</div>
      </div>
    </motion.div>
  );
}

export default function RouteSummary({ trip }) {
  const days = trip?.daily_logs?.length || 0;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat
        icon={Route}
        label="Distance"
        value={`${trip.total_miles.toLocaleString()} mi`}
        accent="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300"
      />
      <Stat
        icon={Clock}
        label="Drive Time"
        value={formatHours(trip.total_duration_hrs)}
        accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300"
      />
      <Stat
        icon={Gauge}
        label="Cycle Used"
        value={`${trip.current_cycle_used_hrs}h / 70h`}
        accent="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300"
      />
      <Stat
        icon={CalendarDays}
        label="Log Sheets"
        value={`${days} day${days === 1 ? "" : "s"}`}
        accent="bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-300"
      />
    </div>
  );
}

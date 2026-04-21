import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { getTrip } from "../api/client";
import MapView from "../components/MapView";
import RouteSummary from "../components/RouteSummary";
import LogSheet from "../components/LogSheet";
import DownloadPDFButton from "../components/DownloadPDFButton";

function Skeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 h-[500px] rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
      <div className="lg:col-span-3 flex flex-col gap-4">
        <div className="h-24 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
        <div className="h-64 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
        <div className="h-64 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
      </div>
    </div>
  );
}

export default function TripResultPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getTrip(id)
      .then((t) => { if (alive) setTrip(t); })
      .catch((e) => toast.error(e?.response?.data?.detail || "Failed to load trip"))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  if (loading) return <Skeleton />;
  if (!trip) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center">
        <p className="text-slate-600 dark:text-slate-300">Trip not found.</p>
        <Link to="/" className="btn-ghost mt-4 inline-flex">Go back</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link to="/" className="btn-ghost -ml-2">
          <ArrowLeft className="h-4 w-4" /> New Trip
        </Link>
        <DownloadPDFButton tripId={trip.id} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <div className="text-xs uppercase tracking-wide text-slate-500 font-medium">Route</div>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">
          <span className="text-slate-500 font-normal">{trip.current_location.split(",")[0]}</span>
          <span className="mx-2 text-slate-400">→</span>
          {trip.pickup_location.split(",")[0]}
          <span className="mx-2 text-slate-400">→</span>
          <span className="text-brand-600">{trip.dropoff_location.split(",")[0]}</span>
        </h1>
      </motion.div>

      <RouteSummary trip={trip} />

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-6 h-[420px] lg:h-[580px]">
            <MapView trip={trip} />
          </div>
        </div>
        <div className="lg:col-span-3 flex flex-col gap-4">
          {trip.daily_logs.length === 0 ? (
            <div className="card p-8 text-center text-slate-500">
              <Loader2 className="h-6 w-6 mx-auto mb-2 animate-spin" />
              Generating logs...
            </div>
          ) : (
            trip.daily_logs.map((log) => <LogSheet key={log.id} log={log} trip={trip} />)
          )}
        </div>
      </div>
    </div>
  );
}

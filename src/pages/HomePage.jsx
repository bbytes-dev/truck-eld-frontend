import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Truck, MapIcon, ClipboardCheck } from "lucide-react";
import TripForm from "../components/TripForm";

function Feature({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-start gap-3">
      <div className="h-9 w-9 rounded-xl bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 grid place-items-center shrink-0">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="font-semibold text-sm">{title}</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">{desc}</div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-14">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-3 mb-8 md:mb-12 text-center md:text-left"
      >
        <div className="inline-flex self-center md:self-start items-center gap-2 chip bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-200">
          <Truck className="h-3.5 w-3.5" /> FMCSA HOS compliant
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
          Plan your trip.{" "}
          <span className="bg-gradient-to-r from-brand-500 to-violet-500 bg-clip-text text-transparent">
            We draw your logs.
          </span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-2xl md:text-lg">
          Enter your route and current cycle hours. Get rest breaks, fuel stops and fully filled ELD
          daily log sheets — instantly.
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <TripForm onSuccess={(trip) => navigate(`/trips/${trip.id}`)} />
        </div>
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="card p-6 flex flex-col gap-4">
            <div className="font-semibold">How it works</div>
            <Feature icon={MapIcon} title="Route + stops" desc="Real road distances from OSM. Rest breaks, fuel stops and sleeper periods auto-planned." />
            <Feature icon={ClipboardCheck} title="HOS-compliant" desc="11h / 14h / 30-min / 70-hr rules enforced end-to-end." />
            <Feature icon={Truck} title="Paper-grade logs" desc="Downloadable PDF log sheets that look like the real thing." />
          </div>
          <div className="card p-6">
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-2">Assumptions</div>
            <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Property-carrying driver, 70-hr / 8-day</li>
              <li>~55 mph average, no adverse conditions</li>
              <li>Fueling every 1,000 miles (30 min)</li>
              <li>1 hour for pickup &amp; drop-off</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

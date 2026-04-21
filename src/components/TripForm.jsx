import { useState } from "react";
import { motion } from "framer-motion";
import { Navigation, Package, Flag, Timer, Truck, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import LocationInput from "./LocationInput";
import { createTrip } from "../api/client";

export default function TripForm({ onSuccess }) {
  const [form, setForm] = useState({
    current_location: "",
    pickup_location: "",
    dropoff_location: "",
    current_cycle_used_hrs: 0,
    driver_name: "",
    carrier_name: "",
    truck_number: "",
    trailer_number: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const handleInput = (k) => (e) => set(k)(e.target.value);

  const valid =
    form.current_location.trim() &&
    form.pickup_location.trim() &&
    form.dropoff_location.trim() &&
    form.current_cycle_used_hrs >= 0 &&
    form.current_cycle_used_hrs <= 70;

  async function submit(e) {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      const trip = await createTrip({
        ...form,
        current_cycle_used_hrs: Number(form.current_cycle_used_hrs),
      });
      toast.success("Trip planned — logs generated");
      onSuccess?.(trip);
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.message || "Failed to plan trip";
      toast.error(detail);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onSubmit={submit}
      className="card p-6 md:p-8 flex flex-col gap-5"
    >
      <div>
        <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Plan a Trip</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          We'll compute your route, rests, fuel stops, and fill your ELD logs.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <LocationInput
          label="Current Location"
          icon={Navigation}
          value={form.current_location}
          onChange={set("current_location")}
          placeholder="e.g. Chicago, IL"
          required
        />
        <LocationInput
          label="Pickup Location"
          icon={Package}
          value={form.pickup_location}
          onChange={set("pickup_location")}
          placeholder="e.g. Milwaukee, WI"
          required
        />
        <LocationInput
          label="Drop-off Location"
          icon={Flag}
          value={form.dropoff_location}
          onChange={set("dropoff_location")}
          placeholder="e.g. Dallas, TX"
          required
        />
        <div className="flex flex-col gap-1.5">
          <label className="label flex items-center gap-1.5">
            <Timer className="h-3.5 w-3.5" /> Current Cycle Used (hrs)
            <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            className="input"
            min={0}
            max={70}
            step={0.25}
            value={form.current_cycle_used_hrs}
            onChange={handleInput("current_cycle_used_hrs")}
            required
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hours already used in the 70-hr / 8-day cycle.
          </p>
        </div>
      </div>

      <details className="group">
        <summary className="cursor-pointer text-sm text-slate-600 dark:text-slate-300 hover:text-brand-600 flex items-center gap-2 select-none">
          <Truck className="h-4 w-4" />
          Driver &amp; vehicle info <span className="text-slate-400">(optional)</span>
        </summary>
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="flex flex-col gap-1.5">
            <label className="label">Driver Name</label>
            <input className="input" value={form.driver_name} onChange={handleInput("driver_name")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="label">Carrier Name</label>
            <input className="input" value={form.carrier_name} onChange={handleInput("carrier_name")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="label">Truck #</label>
            <input className="input" value={form.truck_number} onChange={handleInput("truck_number")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="label">Trailer #</label>
            <input className="input" value={form.trailer_number} onChange={handleInput("trailer_number")} />
          </div>
        </div>
      </details>

      <div className="flex items-center justify-end pt-2">
        <button type="submit" className="btn-primary" disabled={!valid || submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Planning...
            </>
          ) : (
            <>
              Plan Trip
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </motion.form>
  );
}

import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2 } from "lucide-react";
import { useGeocode } from "../hooks/useGeocode";
import { cn } from "../utils/cn";

export default function LocationInput({ label, value, onChange, placeholder, icon: Icon = MapPin, required }) {
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);
  const { results, loading } = useGeocode(query);
  const wrapRef = useRef(null);

  useEffect(() => { setQuery(value || ""); }, [value]);

  useEffect(() => {
    function onClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function pick(r) {
    onChange(r.display_name);
    setQuery(r.display_name);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-1.5" ref={wrapRef}>
      <label className="label flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" /> {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          className="input pr-9"
          value={query}
          onChange={(e) => { setQuery(e.target.value); onChange(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder || "Search city, address..."}
          autoComplete="off"
          required={required}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-slate-400" />
        )}
        {open && results.length > 0 && (
          <div className={cn(
            "absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700",
            "bg-white dark:bg-slate-900 shadow-card"
          )}>
            {results.map((r, i) => (
              <button
                type="button"
                key={i}
                onClick={() => pick(r)}
                className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-brand-50 dark:hover:bg-slate-800 transition-colors flex items-start gap-2"
              >
                <MapPin className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                <span className="truncate">{r.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

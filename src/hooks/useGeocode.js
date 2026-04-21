import { useEffect, useState } from "react";
import { geocodeAutocomplete } from "../api/client";

export function useGeocode(query, delay = 350) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.length < 3) {
      setResults([]);
      return;
    }
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const r = await geocodeAutocomplete(query);
        setResults(r);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, delay);
    return () => clearTimeout(handle);
  }, [query, delay]);

  return { results, loading };
}

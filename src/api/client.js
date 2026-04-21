import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 60000,
});

export async function createTrip(payload) {
  const { data } = await api.post("/trips/", payload);
  return data;
}

export async function getTrip(id) {
  const { data } = await api.get(`/trips/${id}/`);
  return data;
}

export async function listTrips() {
  const { data } = await api.get("/trips/");
  return data;
}

export async function geocodeAutocomplete(query) {
  if (!query || query.length < 3) return [];
  const { data } = await api.get("/geocode/", { params: { q: query } });
  return data;
}

export function tripPdfUrl(id) {
  return `${baseURL}/trips/${id}/logs/pdf/`;
}

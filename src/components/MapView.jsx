import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import { useMemo } from "react";

// Fix leaflet default icon paths for Vite
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function makeIcon(color, label) {
  return L.divIcon({
    className: "",
    html: `<div style="
      background:${color};
      color:white;font-weight:600;font-size:11px;
      border-radius:9999px;
      padding:4px 10px;
      box-shadow:0 2px 6px rgba(0,0,0,.25);
      border:2px solid white;
      white-space:nowrap;
    ">${label}</div>`,
    iconSize: [40, 24],
    iconAnchor: [20, 12],
  });
}

export default function MapView({ trip }) {
  const coords = useMemo(() => {
    const geom = trip?.route_geometry;
    if (!geom?.coordinates) return [];
    return geom.coordinates.map(([lng, lat]) => [lat, lng]);
  }, [trip]);

  const center = coords.length > 0
    ? coords[Math.floor(coords.length / 2)]
    : [trip.current_lat, trip.current_lng];

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
      <MapContainer center={center} zoom={6} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        {coords.length > 0 && (
          <Polyline positions={coords} pathOptions={{ color: "#4f46e5", weight: 5, opacity: 0.85 }} />
        )}
        <Marker position={[trip.current_lat, trip.current_lng]} icon={makeIcon("#0ea5e9", "Start")}>
          <Popup>{trip.current_location}</Popup>
        </Marker>
        <Marker position={[trip.pickup_lat, trip.pickup_lng]} icon={makeIcon("#f59e0b", "Pickup")}>
          <Popup>{trip.pickup_location}</Popup>
        </Marker>
        <Marker position={[trip.dropoff_lat, trip.dropoff_lng]} icon={makeIcon("#10b981", "Drop-off")}>
          <Popup>{trip.dropoff_location}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

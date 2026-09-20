import { MapPin } from 'lucide-react';

interface Props {
  coordinates?: [number, number];
  origin?: { lat: number; lng: number };
}

function distanceKm(from: { lat: number; lng: number }, to: [number, number]): number {
  const [lon2, lat2] = to;
  const R = 6371;
  const dLat = ((lat2 - from.lat) * Math.PI) / 180;
  const dLon = ((lon2 - from.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((from.lat * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function DistanceBadge({ coordinates, origin }: Props) {
  if (!coordinates || !origin) return null;
  const km = distanceKm(origin, coordinates);
  return <span className="pill"><MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>;
}

import { Request } from 'express';

export interface GeoFilter {
  lng: number;
  lat: number;
  maxDistanceMeters: number;
}

export function parseGeoQuery(req: Request): GeoFilter | null {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  const km = Number(req.query.distance) || 25;
  return { lat, lng, maxDistanceMeters: km * 1000 };
}

const EARTH_RADIUS_KM = 6371;

export function buildNearFilter(geo: GeoFilter) {
  return {
    $near: {
      $geometry: { type: 'Point', coordinates: [geo.lng, geo.lat] },
      $maxDistance: geo.maxDistanceMeters,
    },
  };
}

// countDocuments() runs as an aggregation under the hood, and $near/$nearSphere
// are rejected outside of a find() query — use $geoWithin for counting instead.
export function buildGeoWithinFilter(geo: GeoFilter) {
  return {
    $geoWithin: {
      $centerSphere: [[geo.lng, geo.lat], geo.maxDistanceMeters / 1000 / EARTH_RADIUS_KM],
    },
  };
}

export function distanceKm(from: [number, number], to: [number, number]): number {
  const [lon1, lat1] = from;
  const [lon2, lat2] = to;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

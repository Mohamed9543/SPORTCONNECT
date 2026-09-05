import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface Coordinates {
  lat: number;
  lng: number;
}

const TUNIS_FALLBACK: Coordinates = { lat: 36.8065, lng: 10.1815 };

interface LocationContextValue {
  coords: Coordinates;
  permission: 'granted' | 'denied' | 'prompt' | 'unsupported';
  requestLocation: () => void;
  setManualCity: (coords: Coordinates) => void;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [coords, setCoords] = useState<Coordinates>(TUNIS_FALLBACK);
  const [permission, setPermission] = useState<LocationContextValue['permission']>('prompt');

  function requestLocation() {
    if (!('geolocation' in navigator)) {
      setPermission('unsupported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPermission('granted');
      },
      () => setPermission('denied'),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setManualCity(newCoords: Coordinates) {
    setCoords(newCoords);
    setPermission('granted');
  }

  return (
    <LocationContext.Provider value={{ coords, permission, requestLocation, setManualCity }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used within LocationProvider');
  return ctx;
}

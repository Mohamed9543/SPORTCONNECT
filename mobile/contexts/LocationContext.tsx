import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import * as Location from 'expo-location';

interface Coordinates {
  lat: number;
  lng: number;
}

const TUNIS_FALLBACK: Coordinates = { lat: 36.8065, lng: 10.1815 };

interface LocationContextValue {
  coords: Coordinates;
  permission: 'granted' | 'denied' | 'prompt' | 'unavailable';
  requestLocation: () => void;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [coords, setCoords] = useState<Coordinates>(TUNIS_FALLBACK);
  const [permission, setPermission] = useState<LocationContextValue['permission']>('prompt');

  async function requestLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermission('denied');
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
      setPermission('granted');
    } catch {
      // GPS disabled, timeout, or position unavailable — fall back silently
      // to the default city center rather than blocking the app.
      setPermission('unavailable');
    }
  }

  useEffect(() => {
    requestLocation();
  }, []);

  return <LocationContext.Provider value={{ coords, permission, requestLocation }}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used within LocationProvider');
  return ctx;
}

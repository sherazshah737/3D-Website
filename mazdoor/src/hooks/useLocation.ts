import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCATION, LatLng } from '../data/geo';
import { tNow } from '../i18n';

type State = {
  coords: LatLng | null;
  place: string;
  denied: boolean;
  loading: boolean;
};

/** Gets the phone's current GPS location (falls back to Lahore if permission is denied). */
export function useLocation() {
  const [state, setState] = useState<State>({ coords: null, place: '', denied: false, loading: true });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState({ coords: DEFAULT_LOCATION, place: tNow().locationDefault, denied: true, loading: false });
        return;
      }
      const last = await Location.getLastKnownPositionAsync();
      if (last) {
        setState((s) => ({ ...s, coords: { latitude: last.coords.latitude, longitude: last.coords.longitude } }));
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      let place = '';
      try {
        const [addr] = await Location.reverseGeocodeAsync(coords);
        if (addr) place = [addr.district ?? addr.street, addr.city].filter(Boolean).join(', ');
      } catch {}
      setState({ coords, place: place || tNow().yourLocation, denied: false, loading: false });
    } catch {
      setState((s) => ({
        coords: s.coords ?? DEFAULT_LOCATION,
        place: s.place || tNow().locationDefault,
        denied: false,
        loading: false,
      }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...state, refresh };
}

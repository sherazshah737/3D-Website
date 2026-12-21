import { useEffect } from 'react';

/** Loads data when the screen mounts (tabs remount screens, so this re-runs on every visit). */
export function useFocusData(load: () => void | Promise<void>) {
  useEffect(() => {
    load();
  }, [load]);
}

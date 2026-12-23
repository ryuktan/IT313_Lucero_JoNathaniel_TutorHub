import { useEffect, useState } from 'react';
import { useFilterStore } from './useFilterStore';
import { useProfileStore } from './useProfileStore';

type Persistable = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (callback: () => void) => () => void;
  };
};

const stores: Persistable[] = [useFilterStore, useProfileStore];

export function useStoresHydrated(): boolean {
  const [ready, setReady] = useState(() => stores.every((store) => store.persist.hasHydrated()));

  useEffect(() => {
    if (ready) return;

    const check = () => {
      if (stores.every((store) => store.persist.hasHydrated())) setReady(true);
    };

    const unsubscribes = stores.map((store) => store.persist.onFinishHydration(check));
    check();
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }, [ready]);

  return ready;
}
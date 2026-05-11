import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsStore {
  dataSaver: boolean;
  toggleDataSaver: () => void;
  kinyarwandaUI: boolean;
  toggleKinyarwandaUI: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      dataSaver: false,
      toggleDataSaver: () => set((s) => ({ dataSaver: !s.dataSaver })),
      kinyarwandaUI: false,
      toggleKinyarwandaUI: () => set((s) => ({ kinyarwandaUI: !s.kinyarwandaUI })),
    }),
    { name: 'cinex-settings' }
  )
);

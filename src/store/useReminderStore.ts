import { create } from 'zustand';

type ReminderState = {
  reminders: Record<number, string>;
  setReminder: (sessionId: number, notificationId: string) => void;
  clearReminder: (sessionId: number) => void;
};

export const useReminderStore = create<ReminderState>()((set) => ({
  reminders: {},
  setReminder: (sessionId, notificationId) =>
    set((state) => ({ reminders: { ...state.reminders, [sessionId]: notificationId } })),
  clearReminder: (sessionId) =>
    set((state) => {
      const next = { ...state.reminders };
      delete next[sessionId];
      return { reminders: next };
    }),
}));
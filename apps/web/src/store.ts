import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LearningProgress, UserProfile } from "@fahimx/shared-types";

export interface AppSettings {
  experience: "beginner" | "intermediate" | "expert";
  uiMode: "beginner" | "developer" | "expert";
  themeId: string;
  accent: string;
  fontSize: number;
  aiProvider: "offline" | "gemini";
  aiModel: string;
  telemetryOptIn: boolean;
  sidebarCollapsed: boolean;
  onboardingDone: boolean;
}

interface AppState {
  profile: UserProfile | null;
  settings: AppSettings;
  progress: LearningProgress;
  favorites: string[];
  learnedCommands: string[];
  recentCommands: string[];
  snippets: { id: string; title: string; body: string; tags: string[] }[];

  setProfile: (p: UserProfile) => void;
  updateSettings: (s: Partial<AppSettings>) => void;
  completeLesson: (lessonId: string) => void;
  recordExercise: (exerciseId: string, solved: boolean) => void;
  addXp: (amount: number) => void;
  toggleFavorite: (commandId: string) => void;
  markCommandLearned: (commandId: string) => void;
  addRecentCommand: (cmd: string) => void;
  addSnippet: (s: { title: string; body: string; tags?: string[] }) => void;
  resetProgress: () => void;
}

const defaultProgress: LearningProgress = {
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  completedLessons: [],
  exerciseAttempts: {},
  favorites: [],
  recentCommands: [],
};

const today = () => new Date().toISOString().slice(0, 10);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: null,
      settings: {
        experience: "beginner",
        uiMode: "beginner",
        themeId: "fahimx-graphite",
        accent: "#34d399",
        fontSize: 14,
        aiProvider: "offline",
        aiModel: "gemini-2.5-flash",
        telemetryOptIn: false,
        sidebarCollapsed: false,
        onboardingDone: false,
      },
      progress: defaultProgress,
      favorites: [],
      learnedCommands: [],
      recentCommands: [],
      snippets: [],

      setProfile: (p) => set({ profile: p }),
      updateSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),

      completeLesson: (lessonId) =>
        set((st) => {
          if (st.progress.completedLessons.includes(lessonId)) return st;
          const last = st.progress.lastActiveDate;
          const streak = last === today() ? st.progress.streak : last === yesterday() ? st.progress.streak + 1 : 1;
          return {
            progress: {
              ...st.progress,
              streak,
              lastActiveDate: today(),
              completedLessons: [...st.progress.completedLessons, lessonId],
              xp: st.progress.xp + 50,
            },
          };
        }),

      recordExercise: (exerciseId, solved) =>
        set((st) => {
          const prev = st.progress.exerciseAttempts[exerciseId] ?? { attempts: 0, solved: false };
          return {
            progress: {
              ...st.progress,
              exerciseAttempts: {
                ...st.progress.exerciseAttempts,
                [exerciseId]: { attempts: prev.attempts + 1, solved: prev.solved || solved },
              },
              xp: solved && !prev.solved ? st.progress.xp + 20 : st.progress.xp,
            },
          };
        }),

      addXp: (amount) => set((st) => ({ progress: { ...st.progress, xp: st.progress.xp + amount } })),

      toggleFavorite: (id) =>
        set((st) => ({
          favorites: st.favorites.includes(id) ? st.favorites.filter((f) => f !== id) : [...st.favorites, id],
        })),

      markCommandLearned: (id) =>
        set((st) => {
          if (st.learnedCommands.includes(id)) return st;
          return {
            learnedCommands: [...st.learnedCommands, id],
            progress: { ...st.progress, xp: st.progress.xp + 10 },
          };
        }),

      addRecentCommand: (cmd) =>
        set((st) => ({
          recentCommands: [cmd, ...st.recentCommands.filter((c) => c !== cmd)].slice(0, 50),
        })),

      addSnippet: (s) =>
        set((st) => ({
          snippets: [...st.snippets, { id: crypto.randomUUID(), tags: [], ...s }],
        })),

      resetProgress: () => set({ progress: { ...defaultProgress }, favorites: [], learnedCommands: [], recentCommands: [], snippets: [] }),
    }),
    { name: "fahimx-store" }
  )
);

function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

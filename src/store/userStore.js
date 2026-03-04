import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useUserStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isLoggedIn: false,
      hydrated: false,
      hasSeenJobsScreen: false,
      userDetails: null,
      jobStatusSteps: {},
      refreshHomeJobsTrigger: 0,
      notificationsUnreadCount: 0,

      setUser: (userData, accessToken) =>
        set({
          user: userData ?? null,
          accessToken: accessToken ?? null,
          isLoggedIn: !!accessToken,
        }),

      setUserData: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : userData,
        })),

      setMeResponse: (data) =>
        set((state) => ({
          user: data ?? state.user,
        })),

      setHasSeenJobsScreen: (value) => set({ hasSeenJobsScreen: !!value }),

      setUserDetails: (payload) => set({ userDetails: payload ?? null }),

      setJobStatusSteps: (jobId, data) =>
        set((state) => ({
          jobStatusSteps: {
            ...state.jobStatusSteps,
            [String(jobId)]: data ?? null,
          },
        })),

      setHydrated: (value) => set({ hydrated: value }),

      setRefreshHomeJobsTrigger: (value) => set({ refreshHomeJobsTrigger: value ?? 0 }),

      setNotificationsUnreadCount: (value) => set({ notificationsUnreadCount: Math.max(0, value ?? 0) }),

      clearUser: async () => {
        await AsyncStorage.removeItem('accessToken');
        set({
          user: null,
          accessToken: null,
          isLoggedIn: false,
          hasSeenJobsScreen: false,
          userDetails: null,
        });
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isLoggedIn: state.isLoggedIn,
        hasSeenJobsScreen: state.hasSeenJobsScreen,
        userDetails: state.userDetails,
        jobStatusSteps: state.jobStatusSteps,
      }),
      onRehydrate: () => (persistedState, err) => {
        if (persistedState?.accessToken) {
          AsyncStorage.setItem('accessToken', persistedState.accessToken).catch(() => {});
        }
        useUserStore.getState().setHydrated(true);
      },
    },
  ),
);

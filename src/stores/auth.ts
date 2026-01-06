import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Employee, Station } from "@/types";
import { api } from "@/lib/api";

interface AuthState {
  employee: Employee | null;
  station: Station | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (employeeId: string, password: string) => Promise<void>;
  loginWithNfc: (cardId: string) => Promise<string>;
  logout: () => void;
  setStation: (station: Station) => void;
  loadSession: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      employee: null,
      station: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (employeeId: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.login({
            employee_id: employeeId,
            password,
          });

          if (response.code === 200 && response.data) {
            set({
              employee: response.data.employee,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            throw new Error(response.message || "Login failed");
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : "Login failed",
            isLoading: false,
          });
          throw error;
        }
      },

      loginWithNfc: async (cardId: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.authenticateNfc(cardId);

          if (response.code === 200 && response.data) {
            // NFC auth returns station_employee_id for per-transaction authentication
            // This doesn't create a full session, just validates the employee
            set({
              isLoading: false,
            });
            return response.data.station_employee_id;
          } else {
            throw new Error(response.message || "NFC authentication failed");
          }
        } catch (error) {
          set({
            error:
              error instanceof Error ? error.message : "NFC authentication failed",
            isLoading: false,
          });
          throw error;
        }
      },

      logout: () => {
        api.clearToken();
        set({
          employee: null,
          station: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setStation: (station: Station) => {
        set({ station });
      },

      loadSession: async () => {
        api.loadToken();
        const token = api.getToken();

        if (!token) {
          set({ isAuthenticated: false });
          return;
        }

        set({ isLoading: true });
        try {
          const response = await api.getProfile();
          if (response.code === 200 && response.data) {
            set({
              employee: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            api.clearToken();
            set({ isAuthenticated: false, isLoading: false });
          }
        } catch {
          api.clearToken();
          set({ isAuthenticated: false, isLoading: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        station: state.station,
      }),
    }
  )
);

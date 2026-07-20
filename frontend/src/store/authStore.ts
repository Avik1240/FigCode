"use client";

import { create } from "zustand";
import { api } from "@/services/api";

interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  _hydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setToken: (token: string, user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user:      null,
  token:     null,
  loading:   false,
  _hydrated: false,

  setToken: (token, user) => {
    localStorage.setItem("auth_token", token);
    set({ token, user });
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const data = await api.auth.login(email, password);
      const token = data.accessToken ?? data.access_token;
      localStorage.setItem("auth_token", token);
      set({ token, user: data.user, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const data = await api.auth.register(name, email, password);
      const token = data.accessToken ?? data.access_token;
      localStorage.setItem("auth_token", token);
      set({ token, user: data.user, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  logout: () => {
    localStorage.removeItem("auth_token");
    set({ token: null, user: null });
  },
}));

// Hydrate token from localStorage on client mount (safe — no SSR window access)
if (typeof window !== "undefined") {
  const stored = localStorage.getItem("auth_token");
  if (stored) {
    useAuthStore.setState({ token: stored, _hydrated: true });
  } else {
    useAuthStore.setState({ _hydrated: true });
  }
}

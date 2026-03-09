import { create } from 'zustand';
import api from '../utils/api';

export const useAuthStore = create((set, get) => ({
    user: null,
    isAuthenticated: false,
    token: localStorage.getItem('token') || null,
    isLoading: true,

    initialize: async () => {
        const token = get().token;
        if (!token) { set({ isLoading: false }); return; }
        try {
            const res = await api.get('/auth/me');
            const u = res.data.user;
            set({ user: { id: u._id, name: u.name, email: u.email, avatar: u.avatar }, isAuthenticated: true, isLoading: false });
        } catch {
            localStorage.removeItem('token');
            set({ user: null, isAuthenticated: false, token: null, isLoading: false });
        }
    },

    login: (userData, token) => {
        localStorage.setItem('token', token);
        set({ user: userData, isAuthenticated: true, token, isLoading: false });
    },

    logout: () => {
        localStorage.removeItem('token');
        set({ user: null, isAuthenticated: false, token: null });
    },
}));

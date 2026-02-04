import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Role {
    _id: string;
    name: string;
    permissions: string[];
}

interface User {
    id: string;
    name: string;
    email: string;
    role: string | Role;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            setAuth: (user, token) => {
                localStorage.setItem('admin_token', token);
                set({ user, token, isAuthenticated: true });
            },
            logout: () => {
                localStorage.removeItem('admin_token');
                set({ user: null, token: null, isAuthenticated: false });
            },
        }),
        {
            name: 'admin-auth-storage',
        }
    )
);

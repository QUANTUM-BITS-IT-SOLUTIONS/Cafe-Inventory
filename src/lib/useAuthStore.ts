import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'cashier' | 'manager' | 'owner';

interface User {
    name: string;
    role: UserRole;
}

interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    passwords: {
        cashier: string;
        manager: string;
        owner: string;
    };
    login: (password: string) => { success: boolean; role?: UserRole };
    logout: () => void;
    updatePassword: (role: UserRole, newPassword: string) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            isAuthenticated: false,
            user: null,
            passwords: {
                cashier: 'cashier123',
                manager: 'manager123',
                owner: 'owner123',
            },
            login: (password: string) => {
                const { passwords } = get();

                // Check which role matches the password
                for (const [role, pwd] of Object.entries(passwords)) {
                    if (password === pwd) {
                        const roleKey = role as UserRole;
                        const names = {
                            cashier: 'Cashier',
                            manager: 'Manager',
                            owner: 'Owner',
                        };

                        set({
                            isAuthenticated: true,
                            user: { name: names[roleKey], role: roleKey }
                        });

                        return { success: true, role: roleKey };
                    }
                }

                return { success: false };
            },
            logout: () => set({ isAuthenticated: false, user: null }),
            updatePassword: (role: UserRole, newPassword: string) => {
                set((state) => ({
                    passwords: {
                        ...state.passwords,
                        [role]: newPassword,
                    }
                }));
            },
        }),
        {
            name: 'brew-bites-auth',
            storage: typeof window !== 'undefined' ? {
                getItem: (name) => {
                    const str = localStorage.getItem(name);
                    return str ? JSON.parse(str) : null;
                },
                setItem: (name, value) => {
                    localStorage.setItem(name, JSON.stringify(value));
                },
                removeItem: (name) => localStorage.removeItem(name),
            } : undefined,
        }
    )
);

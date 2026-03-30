import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'cashier' | 'manager' | 'owner';

interface User {
    name: string;
    role: UserRole;
}

interface RoleState {
    user: User;
    setRole: (role: UserRole) => void;
}

export const useRoleStore = create<RoleState>()(
    persist(
        (set) => ({
            user: {
                name: 'Admin',
                role: 'owner', // Default to owner (full access)
            },
            setRole: (role: UserRole) => {
                const names = {
                    cashier: 'Cashier',
                    manager: 'Manager',
                    owner: 'Owner',
                };
                set({ user: { name: names[role], role } });
            },
        }),
        {
            name: 'brew-bites-role',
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

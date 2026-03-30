'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'cashier' | 'manager' | 'owner';

interface User {
    name: string;
    role: UserRole;
}

interface AuthContextType {
    user: User | null;
    login: (role: UserRole) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Load persisted user (simple session persistence)
        const stored = localStorage.getItem('brewbites_user');
        if (stored) {
            setUser(JSON.parse(stored));
        } else {
            // Default to owner for first time demo
            setUser({ name: 'Admin', role: 'owner' });
        }
    }, []);

    const login = (role: UserRole) => {
        const newUser = { name: role.charAt(0).toUpperCase() + role.slice(1), role };
        setUser(newUser);
        localStorage.setItem('brewbites_user', JSON.stringify(newUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('brewbites_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

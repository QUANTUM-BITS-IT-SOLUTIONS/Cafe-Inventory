'use client';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    FileText,
    Truck,
    Settings,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { useAuthStore } from '@/lib/useAuthStore';
import { useState } from 'react';
import { toast } from 'sonner';

const navItems = [
    { href: '/billing', label: 'POS Terminal', icon: ShoppingCart, roles: ['cashier', 'manager', 'owner'] },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['cashier', 'manager', 'owner'] },
    { href: '/inventory', label: 'Inventory', icon: Package, roles: ['manager', 'owner'] },
    { href: '/orders', label: 'Purchase Orders', icon: Truck, roles: ['manager', 'owner'] },
    { href: '/suppliers', label: 'Suppliers', icon: Users, roles: ['manager', 'owner'] },
    { href: '/reports', label: 'Reports', icon: FileText, roles: ['owner'] },
    { href: '/settings', label: 'Settings', icon: Settings, roles: ['owner'] },
];

export function MainLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Hide sidebar on login page
    if (pathname === '/login') {
        return <>{children}</>;
    }

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        router.push('/login');
        setMobileMenuOpen(false);
    };

    const SidebarContent = () => (
        <>
            <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
                <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                    Brew&Bites
                </span>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    // Filter by role
                    if (item.roles && user && !item.roles.includes(user.role)) {
                        return null;
                    }

                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);

                    return (
                        <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                            <Button
                                variant="ghost"
                                className={cn(
                                    "w-full justify-start",
                                    isActive
                                        ? "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400 font-medium"
                                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                                )}
                            >
                                <Icon className="mr-3 h-5 w-5" />
                                {item.label}
                            </Button>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                {/* Logout Button */}
                <Button
                    variant="outline"
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    onClick={handleLogout}
                >
                    <LogOut className="mr-3 h-5 w-5" />
                    Logout
                </Button>

                {/* User Info */}
                <div className="flex items-center gap-3 pt-2">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
                        {user?.name.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
                        <p className="text-xs text-gray-500 capitalize">{user?.role || 'guest'}</p>
                    </div>
                </div>
            </div>
        </>
    );

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
            {/* Desktop Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
                <SidebarContent />
            </aside>

            {/* Mobile Menu Button */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 z-40">
                <span className="text-lg font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                    Brew&Bites
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
            </div>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Sidebar */}
            <aside
                className={cn(
                    "md:hidden fixed top-0 left-0 bottom-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-50 transform transition-transform duration-200",
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <SidebarContent />
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-gray-50/50 md:mt-0 mt-16">
                {children}
            </main>
        </div>
    );
}

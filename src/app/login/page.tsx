'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Coffee } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
    const [password, setPassword] = useState('');
    const { login } = useAuthStore();
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const result = login(password);

        if (result.success) {
            const roleNames = {
                cashier: 'Cashier',
                manager: 'Manager',
                owner: 'Owner',
            };
            toast.success(`Welcome ${roleNames[result.role!]}!`);
            router.push('/dashboard');
        } else {
            toast.error('Invalid password');
            setPassword('');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-900 dark:to-gray-800 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                            <Coffee className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">Brew & Bites POS</CardTitle>
                    <CardDescription>Enter your password to access the system</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>
                        <Button type="submit" className="w-full" size="lg">
                            Login
                        </Button>

                        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Default Passwords:</p>
                            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                                <div className="flex justify-between">
                                    <span className="font-medium">Cashier:</span>
                                    <code className="bg-white dark:bg-gray-900 px-2 py-0.5 rounded">cashier123</code>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">Manager:</span>
                                    <code className="bg-white dark:bg-gray-900 px-2 py-0.5 rounded">manager123</code>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">Owner:</span>
                                    <code className="bg-white dark:bg-gray-900 px-2 py-0.5 rounded">owner123</code>
                                </div>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

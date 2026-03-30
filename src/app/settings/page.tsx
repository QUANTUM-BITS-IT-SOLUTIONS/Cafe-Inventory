'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload, AlertTriangle, Lock, LogOut } from "lucide-react";
import { toast } from "sonner";
import { backupService } from "@/lib/services";
import { useAuthStore } from "@/lib/useAuthStore";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function SettingsPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { logout, user, passwords, updatePassword } = useAuthStore();
    const router = useRouter();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleExport = async () => {
        try {
            const blob = await backupService.exportData();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `brew-bites-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success("Backup downloaded successfully!");
        } catch (e) {
            toast.error("Export failed: " + e);
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!confirm("WARNING: This will overwrite ALL current data with the backup. Are you sure?")) {
            return;
        }

        try {
            await backupService.importData(file);
            toast.success("Data restored successfully! Refreshing...");
            setTimeout(() => window.location.reload(), 1500);
        } catch (e) {
            toast.error("Import failed: " + e);
        }
    };

    const handlePasswordChange = (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.error("You must be logged in");
            return;
        }

        const currentRolePassword = passwords[user.role];

        if (currentPassword !== currentRolePassword) {
            toast.error("Current password is incorrect");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        updatePassword(user.role, newPassword);
        toast.success(`Password changed successfully for ${user.role}!`);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleLogout = () => {
        logout();
        router.push('/login');
        toast.success("Logged out successfully");
    };

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <Button onClick={handleLogout} variant="outline">
                    <LogOut className="mr-2 h-4 w-4" /> Logout
                </Button>
            </div>

            <div className="grid gap-6 max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="h-5 w-5" /> Security
                        </CardTitle>
                        <CardDescription>
                            Change your admin password to secure your POS system
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="current">Current Password</Label>
                                <Input
                                    id="current"
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="new">New Password</Label>
                                <Input
                                    id="new"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirm">Confirm New Password</Label>
                                <Input
                                    id="confirm"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit">Change Password</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Data Backup & Recovery</CardTitle>
                        <CardDescription>
                            Protect your business data. Download a backup of your entire database regularly.
                            <br />
                            <span className="text-orange-600 font-medium flex items-center gap-1 mt-1">
                                <AlertTriangle className="h-4 w-4" /> Backups include Customers, Inventory, Sales, and Orders.
                            </span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <Button onClick={handleExport} className="flex-1" variant="outline">
                                <Download className="mr-2 h-4 w-4" /> Download Backup
                            </Button>

                            <div className="relative flex-1">
                                <input
                                    type="file"
                                    accept=".json"
                                    ref={fileInputRef}
                                    onChange={handleImport}
                                    className="hidden"
                                />
                                <Button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                                >
                                    <Upload className="mr-2 h-4 w-4" /> Restore from Backup
                                </Button>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 text-center">
                            Restoring will replace all current data. Proceed with caution.
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Application Info</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm text-gray-500">
                            <p>Version: 1.0.0 (Beta)</p>
                            <p>Mode: Local-First (IndexedDB)</p>
                            <p>Support: support@brewbites.com</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

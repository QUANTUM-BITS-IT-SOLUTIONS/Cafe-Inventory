'use client';

import { useAnalytics } from './useAnalytics';
// import { useReorderSuggestions } from './useReorderSuggestions'; // reuse explicitly if needed, but we'll integrate
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, DollarSign, Package, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';

export default function ReportsPage() {
    const {
        sales, inventory, suppliers,
        dateRange, setToday, setWeek, setMonth, isLoading
    } = useAnalytics();

    if (isLoading) return <div className="p-8">Loading Analytics...</div>;

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
            </div>

            <Tabs defaultValue="sales" className="w-full">
                <TabsList>
                    <TabsTrigger value="sales">Sales Performance</TabsTrigger>
                    <TabsTrigger value="inventory">Inventory Health</TabsTrigger>
                    <TabsTrigger value="suppliers">Supplier Spend</TabsTrigger>
                </TabsList>

                {/* --- SALES REPORTS --- */}
                <TabsContent value="sales" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>Sales Overview</CardTitle>
                                <div className="flex gap-2">
                                    <Button variant={dateRange.start.getDate() === new Date().getDate() ? "default" : "outline"} onClick={setToday} size="sm">Today</Button>
                                    <Button variant="outline" onClick={setWeek} size="sm">Last 7 Days</Button>
                                    <Button variant="outline" onClick={setMonth} size="sm">Last 30 Days</Button>
                                </div>
                            </div>
                            <CardDescription>
                                {format(dateRange.start, 'MMM dd, yyyy')} - {format(dateRange.end, 'MMM dd, yyyy')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-3">
                            <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-900/20">
                                <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-medium mb-1">
                                    <DollarSign className="h-4 w-4" /> Total Revenue
                                </div>
                                <div className="text-2xl font-bold">₹{sales?.totalRevenue.toFixed(2)}</div>
                            </div>
                            <div className="p-4 border rounded-lg">
                                <div className="flex items-center gap-2 text-gray-500 font-medium mb-1">
                                    <TrendingUp className="h-4 w-4" /> Transactions
                                </div>
                                <div className="text-2xl font-bold">{sales?.totalTransactions}</div>
                            </div>
                            <div className="p-4 border rounded-lg">
                                <div className="flex items-center gap-2 text-gray-500 font-medium mb-1">
                                    <ShoppingBagIcon /> Avg Order Value
                                </div>
                                <div className="text-2xl font-bold">₹{sales?.avgOrderValue.toFixed(2)}</div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Top Selling Items</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {sales?.topItems.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center border-b pb-2 last:border-0">
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-gray-400">#{idx + 1}</span>
                                            <span className="font-medium">{item.name}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold">₹{item.revenue}</div>
                                            <div className="text-xs text-gray-500">{item.qty} sold</div>
                                        </div>
                                    </div>
                                ))}
                                {sales?.topItems.length === 0 && <div className="text-gray-500">No sales in this period.</div>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* --- INVENTORY HEALTH --- */}
                <TabsContent value="inventory" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader><CardTitle>Stock Valuation</CardTitle></CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-blue-600">
                                    ₹{inventory?.totalStockValue.toLocaleString()}
                                </div>
                                <p className="text-sm text-gray-500 mt-2">Total cost value of current assets</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><CardTitle>Dead Stock Risk</CardTitle></CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-red-600">
                                    {inventory?.deadStockCount} <span className="text-lg text-gray-500 font-normal">items</span>
                                </div>
                                <p className="text-sm text-gray-500 mt-2">Items not updated/sold in 30+ days</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader><CardTitle>Dead Stock Candidates</CardTitle></CardHeader>
                        <CardContent>
                            {inventory?.deadStockItems.map(item => (
                                <div key={item.id} className="flex justify-between py-2 border-b last:border-0">
                                    <span>{item.name}</span>
                                    <span className="text-gray-500 text-sm">Last update: {new Date(item.updatedAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                            {inventory?.deadStockItems.length === 0 && <p className="text-green-600">Inventory is moving fast! No dead stock.</p>}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* --- SUPPLIER SPEND --- */}
                <TabsContent value="suppliers">
                    <Card>
                        <CardHeader><CardTitle>Total Spend by Supplier</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {suppliers?.map(s => (
                                    <div key={s.name} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                                        <div className="flex flex-col">
                                            <span className="font-bold">{s.name}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-lg">₹{s.totalSpend.toLocaleString()}</div>
                                            <div className="text-xs text-gray-500">Lifetime Spend</div>
                                        </div>
                                    </div>
                                ))}
                                {suppliers?.length === 0 && <div>No supplier data available.</div>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

            </Tabs>
        </div>
    );
}

function ShoppingBagIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
    );
}

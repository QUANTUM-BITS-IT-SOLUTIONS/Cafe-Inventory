'use client';

import { usePurchaseOrders } from './usePurchaseOrders';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Check, Truck, RefreshCw, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEffect } from 'react';

export default function OrdersPage() {
    const { purchaseOrders, isLoading, markOrdered, receiveOrder, checkReorders } = usePurchaseOrders();

    // Auto-check on mount
    useEffect(() => {
        checkReorders.mutate();
    }, []);

    if (isLoading) return <div>Loading Orders...</div>;

    const renderTable = (orders: typeof purchaseOrders) => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>PO Number</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total Cost</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {orders?.map((po) => (
                    <TableRow key={po.id}>
                        <TableCell className="font-medium">{po.poNumber}</TableCell>
                        <TableCell>
                            <Badge variant={
                                po.status === 'received' ? 'default' :
                                    po.status === 'ordered' ? 'secondary' : 'outline'
                            }>
                                {po.status.toUpperCase()}
                            </Badge>
                        </TableCell>
                        <TableCell>{po.items.length} skus</TableCell>
                        <TableCell>₹{po.totalAmount}</TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                            {po.status === 'draft' && (
                                <Button size="sm" onClick={() => markOrdered.mutate(po.id)}>
                                    <Truck className="mr-2 h-4 w-4" /> Place Order
                                </Button>
                            )}
                            {po.status === 'ordered' && (
                                <Button size="sm" onClick={() => receiveOrder.mutate(po.id)} className="bg-green-600 hover:bg-green-700">
                                    <Check className="mr-2 h-4 w-4" /> Receive Stock
                                </Button>
                            )}
                            {po.status === 'received' && (
                                <span className="text-xs text-gray-500 flex items-center">
                                    <Check className="mr-1 h-3 w-3" /> Done
                                </span>
                            )}
                        </TableCell>
                    </TableRow>
                ))}
                {orders?.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center">No orders found.</TableCell></TableRow>
                )}
            </TableBody>
        </Table>
    );

    const drafts = purchaseOrders?.filter(p => p.status === 'draft');
    const active = purchaseOrders?.filter(p => p.status === 'ordered' || p.status === 'approved');
    const history = purchaseOrders?.filter(p => p.status === 'received' || p.status === 'cancelled');

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Purchase Orders</h1>
                <Button variant="outline" onClick={() => checkReorders.mutate()}>
                    <RefreshCw className="mr-2 h-4 w-4" /> Check Reorders Logic
                </Button>
            </div>

            <Tabs defaultValue="active" className="w-full">
                <TabsList>
                    <TabsTrigger value="active">Active Orders ({active?.length})</TabsTrigger>
                    <TabsTrigger value="drafts">Drafts ({drafts?.length})</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                <TabsContent value="active">
                    <Card>
                        <CardHeader><CardTitle>Orders In Transit</CardTitle></CardHeader>
                        <CardContent>{renderTable(active)}</CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="drafts">
                    <Card>
                        <CardHeader><CardTitle>Suggested / Draft Orders</CardTitle></CardHeader>
                        <CardContent>
                            <div className="mb-4 text-sm text-gray-500">
                                These are auto-generated based on low stock levels.
                            </div>
                            {renderTable(drafts)}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="history">
                    <Card>
                        <CardHeader><CardTitle>Past Orders</CardTitle></CardHeader>
                        <CardContent>{renderTable(history)}</CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

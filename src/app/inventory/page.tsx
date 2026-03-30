'use client';

import { useInventory } from './useInventory';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AddInventoryDialog } from './AddInventoryDialog';

export default function InventoryPage() {
    const { items, isLoading, deleteItem } = useInventory();
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    if (isLoading) return <div>Loading inventory...</div>;

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
                <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Item
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Current Stock</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead>Price (Sell)</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items?.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell>{item.category}</TableCell>
                                    <TableCell
                                        className={item.currentStock <= item.minStockLevel ? 'text-red-500 font-bold' : ''}
                                    >
                                        {item.currentStock}
                                    </TableCell>
                                    <TableCell>{item.unitType}</TableCell>
                                    <TableCell>₹{item.sellingPrice}</TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => deleteItem.mutate(item.id)}
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {items?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">
                                        No items found. Add one to get started.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AddInventoryDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
        </div>
    );
}

'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInventory } from './useInventory';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { InventoryItem } from '@/core/domain/InventoryItem';

interface AddInventoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function AddInventoryDialog({ open, onOpenChange }: AddInventoryDialogProps) {
    const { addItem } = useInventory();
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        type: 'raw' as 'raw' | 'product',
        unit: 'pcs',
        currentStock: 0,
        minStockLevel: 5,
        costPrice: 0,
        sellingPrice: 0,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        addItem.mutate({
            id: uuidv4(),
            name: formData.name,
            category: formData.category as any, // TODO: Proper category type
            unitType: formData.unit,
            currentStock: formData.currentStock,
            minStockLevel: formData.minStockLevel,
            costPrice: formData.costPrice,
            sellingPrice: formData.sellingPrice,
            type: 'product', // Default
            outletId: 'outlet-1',
            supplierId: 'unknown',
            updatedAt: new Date(),
        }, {
            onSuccess: () => {
                onOpenChange(false);
                setFormData({
                    name: '',
                    category: '',
                    type: 'raw',
                    unit: 'pcs',
                    currentStock: 0,
                    minStockLevel: 5,
                    costPrice: 0,
                    sellingPrice: 0,
                });
            }
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Add Inventory Item</DialogTitle>
                        <DialogDescription>
                            Add a new item to your stock. Click save when you're done.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="type" className="text-right">Type</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(val: 'raw' | 'product') => setFormData({ ...formData, type: val })}
                            >
                                <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="raw">Raw Material</SelectItem>
                                    <SelectItem value="product">Product (Sellable)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="col-span-3"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="category" className="text-right">Category</Label>
                            <Input
                                id="category"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="col-span-3"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="unit" className="text-right">Unit</Label>
                            <Select
                                value={formData.unit}
                                onValueChange={(val: string) => setFormData({ ...formData, unit: val })}
                            >
                                <SelectTrigger className="col-span-3"><SelectValue placeholder="Select unit" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pcs">Pcs</SelectItem>
                                    <SelectItem value="kg">Kg</SelectItem>
                                    <SelectItem value="gm">Gm</SelectItem>
                                    <SelectItem value="liter">Liter</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {formData.type === 'raw' && (
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="stock" className="text-right">Current Stock</Label>
                                <Input
                                    id="stock" type="number"
                                    value={formData.currentStock}
                                    onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                                    className="col-span-3" required
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="price" className="text-right">{formData.type === 'raw' ? 'Cost Price' : 'Sell Price'}</Label>
                            <Input
                                id="price" type="number"
                                value={formData.type === 'raw' ? formData.costPrice : formData.sellingPrice}
                                onChange={(e) => {
                                    const val = Number(e.target.value);
                                    if (formData.type === 'raw') setFormData({ ...formData, costPrice: val });
                                    else setFormData({ ...formData, sellingPrice: val });
                                }}
                                className="col-span-3" required
                            />
                        </div>

                        {formData.type === 'product' && (
                            <div className="col-span-4 space-y-2 border-t pt-4">
                                <h4 className="font-semibold text-sm">Recipe (Ingredients)</h4>
                                <p className="text-xs text-muted-foreground">Select raw materials needed for this product.</p>
                                {/* Todo: Add Ingredient Selector Component Here */}
                                <div className="p-4 border border-dashed rounded text-center text-sm text-gray-500">
                                    Recipe Management UI coming soon...
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

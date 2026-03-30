'use client';

import { useInventory } from '../inventory/useInventory';
import { useCartStore } from './useCartStore';
import { useBilling } from './useBilling';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PaymentMethod } from '@/core/domain/Invoice';

export default function BillingPage() {
    const { items: inventoryItems, isLoading } = useInventory();
    const { items: cartItems, addItem, removeItem, updateQuantity, clearCart, total } = useCartStore();
    const { createInvoice } = useBilling();

    const [search, setSearch] = useState('');
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

    const filteredItems = inventoryItems?.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase())
    );

    const handleCheckout = async () => {
        const subtotal = total();
        const tax = subtotal * 0.05; // 5% tax example

        createInvoice.mutate({
            items: cartItems,
            subtotal,
            tax,
            discount: 0,
            total: subtotal + tax,
            paymentMethod,
        }, {
            onSuccess: () => {
                setIsCheckoutOpen(false);
                clearCart();
            }
        });
    };

    if (isLoading) return <div>Loading POS...</div>;

    return (
        <div className="flex h-[calc(100vh-2rem)] gap-6 p-6">
            {/* Product Grid - Left Side */}
            <div className="flex-1 flex flex-col gap-4">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                        placeholder="Search products..."
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <ScrollArea className="flex-1">
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
                        {filteredItems?.map((item) => (
                            <Card
                                key={item.id}
                                className="cursor-pointer hover:border-orange-500 transition-colors"
                                onClick={() => addItem(item)}
                            >
                                <CardContent className="p-4 flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-semibold truncate" title={item.name}>{item.name}</h3>
                                        <Badge variant="secondary">₹{item.sellingPrice}</Badge>
                                    </div>
                                    <p className="text-sm text-gray-500">{item.category}</p>
                                    <p className={`text-xs ${item.currentStock < item.minStockLevel ? 'text-red-500' : 'text-gray-400'}`}>
                                        Stock: {item.currentStock} {item.unitType}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            {/* Cart Sidebar - Right Side */}
            <Card className="w-[400px] flex flex-col h-full">
                <CardHeader className="pb-3 border-b">
                    <CardTitle className="flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5" />
                        Current Order
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 p-0 overflow-hidden">
                    <ScrollArea className="h-full p-4">
                        <div className="space-y-4">
                            {cartItems.map((item) => (
                                <div key={item.itemId} className="flex items-center justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{item.name}</p>
                                        <p className="text-sm text-gray-500">₹{item.price} x {item.quantity}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="icon" variant="outline" className="h-8 w-8"
                                            onClick={() => item.quantity > 1 ? updateQuantity(item.itemId, item.quantity - 1) : removeItem(item.itemId)}
                                        >
                                            <Minus className="h-3 w-3" />
                                        </Button>
                                        <span className="w-4 text-center text-sm">{item.quantity}</span>
                                        <Button
                                            size="icon" variant="outline" className="h-8 w-8"
                                            onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                                        >
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    <div className="w-16 text-right font-semibold">
                                        ₹{item.totalPrice}
                                    </div>
                                </div>
                            ))}
                            {cartItems.length === 0 && (
                                <div className="text-center text-gray-500 py-10">Cart is empty</div>
                            )}
                        </div>
                    </ScrollArea>
                </CardContent>
                <CardFooter className="flex-col gap-4 border-t p-6 bg-gray-50 dark:bg-gray-800/50">
                    <div className="w-full space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Subtotal</span>
                            <span>₹{total()}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-500">
                            <span>Tax (5%)</span>
                            <span>₹{(total() * 0.05).toFixed(2)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>₹{(total() * 1.05).toFixed(2)}</span>
                        </div>
                    </div>
                    <Button
                        className="w-full"
                        size="lg"
                        disabled={cartItems.length === 0}
                        onClick={() => setIsCheckoutOpen(true)}
                    >
                        Checkout
                    </Button>
                </CardFooter>
            </Card>

            {/* Checkout Dialog */}
            <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Complete Payment</DialogTitle>
                    </DialogHeader>
                    <div className="py-6 space-y-6">
                        <div className="text-center space-y-2">
                            <p className="text-gray-500">Total Amount</p>
                            <h2 className="text-4xl font-bold">₹{(total() * 1.05).toFixed(2)}</h2>
                        </div>

                        <div className="space-y-3">
                            <p className="font-medium text-sm">Payment Method</p>
                            <div className="flex gap-4">
                                <Button
                                    variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                                    className="flex-1 h-16"
                                    onClick={() => setPaymentMethod('cash')}
                                >
                                    Cash
                                </Button>
                                <Button
                                    variant={paymentMethod === 'upi' ? 'default' : 'outline'}
                                    className="flex-1 h-16"
                                    onClick={() => setPaymentMethod('upi')}
                                >
                                    UPI
                                </Button>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCheckoutOpen(false)}>Cancel</Button>
                        <Button onClick={handleCheckout} disabled={createInvoice.isPending}>
                            {createInvoice.isPending ? 'Processing...' : 'Confirm Payment'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

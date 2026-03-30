import { create } from 'zustand';
import { InventoryItem } from '@/core/domain/InventoryItem';
import { CartItem } from '@/core/domain/Invoice';

interface CartState {
    items: CartItem[];
    addItem: (item: InventoryItem) => void;
    removeItem: (itemId: string) => void;
    updateQuantity: (itemId: string, quantity: number) => void;
    clearCart: () => void;
    total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    addItem: (product: InventoryItem) => {
        set((state) => {
            const existing = state.items.find(i => i.itemId === product.id);
            if (existing) {
                return {
                    items: state.items.map(i =>
                        i.itemId === product.id
                            ? { ...i, quantity: i.quantity + 1, totalPrice: (i.quantity + 1) * i.price }
                            : i
                    )
                };
            }
            return {
                items: [...state.items, {
                    itemId: product.id,
                    name: product.name,
                    price: product.sellingPrice || 0,
                    quantity: 1,
                    discount: 0,
                    totalPrice: product.sellingPrice || 0
                }]
            };
        });
    },
    removeItem: (itemId) => set((state) => ({
        items: state.items.filter((i) => i.itemId !== itemId),
    })),
    updateQuantity: (itemId, quantity) => set((state) => ({
        items: state.items.map((i) =>
            i.itemId === itemId
                ? { ...i, quantity, totalPrice: quantity * i.price }
                : i
        ),
    })),
    clearCart: () => set({ items: [] }),
    total: () => {
        return get().items.reduce((sum, item) => sum + item.totalPrice, 0);
    }
}));

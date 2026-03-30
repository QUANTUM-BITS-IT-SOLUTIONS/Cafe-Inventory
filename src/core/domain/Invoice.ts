// Removed circular import
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'other';

export interface CartItem {
    itemId: string;
    name: string;
    quantity: number;
    price: number;
    totalPrice: number;
}

export interface Invoice {
    id: string;
    outletId: string;
    invoiceNo: string;
    items: CartItem[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    paymentMethod: PaymentMethod;
    createdAt: Date;
}

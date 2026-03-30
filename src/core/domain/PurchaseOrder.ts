export type PurchaseOrderStatus = 'draft' | 'approved' | 'ordered' | 'received' | 'cancelled';

export interface PurchaseOrderItem {
    itemId: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
}

export interface PurchaseOrder {
    id: string;
    outletId: string;
    poNumber: string;
    supplierId: string;
    status: PurchaseOrderStatus;
    items: PurchaseOrderItem[];
    totalAmount: number;
    createdAt: Date;
    updatedAt: Date;
    receivedAt?: Date;
}

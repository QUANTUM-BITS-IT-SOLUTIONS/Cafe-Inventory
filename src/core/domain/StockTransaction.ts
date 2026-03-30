export type TransactionType = 'SALE' | 'RESTOCK' | 'WASTAGE' | 'ADJUSTMENT' | 'RETURN';

export interface StockTransaction {
    id: string;
    outletId: string;
    itemId: string;
    type: TransactionType;
    quantity: number; // Negative for outflow, Positive for inflow
    referenceId?: string; // e.g. Invoice ID, PO ID
    notes?: string;
    createdAt: Date;
}

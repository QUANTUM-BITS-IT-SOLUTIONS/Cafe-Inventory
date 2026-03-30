export type WastageReason = 'expired' | 'damaged' | 'lost' | 'other';

export interface WastageLog {
    id: string;
    outletId: string;
    itemId: string;
    quantity: number;
    reason: WastageReason;
    costByUnit: number; // Cost at time of wastage
    totalLoss: number;
    date: Date;
    notes?: string;
}

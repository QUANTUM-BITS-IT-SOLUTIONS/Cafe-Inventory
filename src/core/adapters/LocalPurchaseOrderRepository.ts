import { IPurchaseOrderRepository } from '../repositories/IPurchaseOrderRepository';
import { PurchaseOrder, PurchaseOrderStatus } from '../domain/PurchaseOrder';
import { db } from './DexieDatabase';

export class LocalPurchaseOrderRepository implements IPurchaseOrderRepository {
    async createPO(po: PurchaseOrder): Promise<void> {
        await db.purchaseOrders.add(po);
    }

    async updatePO(po: PurchaseOrder): Promise<void> {
        await db.purchaseOrders.put(po);
    }

    async getPO(id: string): Promise<PurchaseOrder | undefined> {
        return await db.purchaseOrders.get(id);
    }

    async getAllPOs(): Promise<PurchaseOrder[]> {
        return await db.purchaseOrders.orderBy('createdAt').reverse().toArray();
    }

    async getPOsByStatus(status: PurchaseOrderStatus): Promise<PurchaseOrder[]> {
        return await db.purchaseOrders.where('status').equals(status).toArray();
    }

    async getPOsBySupplier(supplierId: string): Promise<PurchaseOrder[]> {
        return await db.purchaseOrders.where('supplierId').equals(supplierId).toArray();
    }
}

import { PurchaseOrder, PurchaseOrderStatus } from '../domain/PurchaseOrder';

export interface IPurchaseOrderRepository {
    createPO(po: PurchaseOrder): Promise<void>;
    updatePO(po: PurchaseOrder): Promise<void>;
    getPO(id: string): Promise<PurchaseOrder | undefined>;
    getAllPOs(): Promise<PurchaseOrder[]>;
    getPOsByStatus(status: PurchaseOrderStatus): Promise<PurchaseOrder[]>;
    getPOsBySupplier(supplierId: string): Promise<PurchaseOrder[]>;
}

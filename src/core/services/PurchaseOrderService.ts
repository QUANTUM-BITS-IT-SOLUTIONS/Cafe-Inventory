import { IPurchaseOrderRepository } from '../repositories/IPurchaseOrderRepository';
import { IInventoryRepository } from '../repositories/IInventoryRepository';
import { PurchaseOrder, PurchaseOrderStatus } from '../domain/PurchaseOrder';
import { v4 as uuidv4 } from 'uuid';
import { DEFAULT_OUTLET_ID } from './InventoryService';

export class PurchaseOrderService {
    constructor(
        private poRepo: IPurchaseOrderRepository,
        private inventoryRepo: IInventoryRepository
    ) { }

    async createPO(po: PurchaseOrder): Promise<void> {
        await this.poRepo.createPO(po);
    }

    async updatePO(po: PurchaseOrder): Promise<void> {
        await this.poRepo.updatePO(po);
    }

    async getAllPOs(): Promise<PurchaseOrder[]> {
        return await this.poRepo.getAllPOs();
    }

    async getPO(id: string): Promise<PurchaseOrder | undefined> {
        return await this.poRepo.getPO(id);
    }

    // --- Core Phase 2 Logic ---

    // 1. Auto Re-order Logic
    async generateDraftOrders(): Promise<void> {
        const lowStockItems = await this.inventoryRepo.getLowStockItems();

        // Group by supplier
        const supplierItemsMap = new Map<string, typeof lowStockItems>();
        for (const item of lowStockItems) {
            if (!item.supplierId) continue;

            const existing = supplierItemsMap.get(item.supplierId) || [];
            existing.push(item);
            supplierItemsMap.set(item.supplierId, existing);
        }

        for (const [supplierId, items] of supplierItemsMap.entries()) {
            // Check if there is already a DRAFT PO for this supplier
            const existingDrafts = await this.poRepo.getPOsByStatus('draft'); // Ineffecient if many drafts, but fine for local
            const draftForSupplier = existingDrafts.find(p => p.supplierId === supplierId);

            if (draftForSupplier) {
                // Update existing draft? For simplicity, we skip if draft exists. 
                // User should approve/edit the existing draft.
                continue;
            }

            // Create new Draft PO
            const poItems = items.map(item => {
                const qty = (item.minStockLevel * 2) - item.currentStock;
                return {
                    itemId: item.id,
                    quantity: qty > 0 ? qty : 0,
                    unitCost: item.costPrice,
                    totalCost: (qty > 0 ? qty : 0) * item.costPrice
                };
            }).filter(i => i.quantity > 0);

            if (poItems.length === 0) continue;

            const newPO: PurchaseOrder = {
                id: uuidv4(),
                outletId: DEFAULT_OUTLET_ID,
                poNumber: `PO-${Date.now().toString().slice(-6)}`,
                supplierId,
                status: 'draft',
                items: poItems,
                totalAmount: poItems.reduce((sum, i) => sum + i.totalCost, 0),
                createdAt: new Date(),
                updatedAt: new Date()
            };

            await this.poRepo.createPO(newPO);
        }
    }

    // 2. Lifecycle Logic
    async updateStatus(id: string, status: PurchaseOrderStatus): Promise<void> {
        const po = await this.poRepo.getPO(id);
        if (!po) throw new Error('PO not found');

        // State validation could go here (e.g. can't go from draft to received directly)
        if (status === 'received' && po.status !== 'received') {
            return this.receiveOrder(id);
        }

        po.status = status;
        po.updatedAt = new Date();
        await this.poRepo.updatePO(po);
    }

    // 3. Receive Order (Stock Update)
    async receiveOrder(id: string): Promise<void> {
        const po = await this.poRepo.getPO(id);
        if (!po) throw new Error('PO not found');
        if (po.status === 'received') throw new Error('PO already received');

        // Update Inventory
        for (const poItem of po.items) {
            const item = await this.inventoryRepo.getItem(poItem.itemId);
            if (item) {
                item.currentStock += poItem.quantity;
                item.costPrice = poItem.unitCost; // Update latest cost price
                item.updatedAt = new Date();
                await this.inventoryRepo.updateItem(item);
            }
        }

        po.status = 'received';
        po.receivedAt = new Date();
        po.updatedAt = new Date();
        await this.poRepo.updatePO(po);
    }
}

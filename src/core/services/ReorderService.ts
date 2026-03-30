import { IInventoryRepository } from '../repositories/IInventoryRepository';
import { ISupplierRepository } from '../repositories/ISupplierRepository';
import { InventoryItem } from '../domain/InventoryItem';
import { Supplier } from '../domain/Supplier';

export interface ReorderSuggestion {
    supplier: Supplier;
    items: {
        item: InventoryItem;
        suggestedQuantity: number; // Simple logic: Top up to minStock * 2
    }[];
}

export class ReorderService {
    constructor(
        private inventoryRepo: IInventoryRepository,
        private supplierRepo: ISupplierRepository
    ) { }

    async getReorderSuggestions(): Promise<ReorderSuggestion[]> {
        const lowStockItems = await this.inventoryRepo.getLowStockItems();
        const suggestions: Map<string, ReorderSuggestion> = new Map();

        for (const item of lowStockItems) {
            if (!item.supplierId) continue;

            let supplier = await this.supplierRepo.getSupplier(item.supplierId);

            // If no supplier linked, group under "Unknown" or skip.
            // For this MVP, we'll create a dummy supplier if missing for display purposes, 
            // or really we should just fetch it.
            if (!supplier) {
                // Try to find a supplier that claims to supply this item? 
                // For now, let's assume direct link. 
                // If generic item, skip.
                continue;
            }

            if (!suggestions.has(supplier.id)) {
                suggestions.set(supplier.id, { supplier, items: [] });
            }

            const suggestion = suggestions.get(supplier.id)!;
            // Suggest restocking to 2x minStockLevel
            const suggestedQty = (item.minStockLevel * 2) - item.currentStock;

            if (suggestedQty > 0) {
                suggestion.items.push({
                    item,
                    suggestedQuantity: suggestedQty
                });
            }
        }

        return Array.from(suggestions.values());
    }
}

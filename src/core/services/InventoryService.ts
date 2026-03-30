import { IInventoryRepository } from '../repositories/IInventoryRepository';
import { InventoryItem, ItemCategory } from '../domain/InventoryItem';
import { v4 as uuidv4 } from 'uuid';

export const DEFAULT_OUTLET_ID = 'outlet-1'; // MVP Constant

export class InventoryService {
    constructor(private repo: IInventoryRepository) { }

    async addItem(item: Omit<InventoryItem, 'id' | 'updatedAt' | 'currentStock' | 'outletId' | 'type'> & { currentStock?: number, type?: 'raw' | 'product', recipe?: any[], outletId?: string }): Promise<void> {
        const newItem: InventoryItem = {
            ...item,
            id: uuidv4(),
            outletId: item.outletId || DEFAULT_OUTLET_ID,
            currentStock: item.currentStock || 0,
            type: item.type || 'product', // Default to product for back-compat
            updatedAt: new Date(),
        };
        await this.repo.addItem(newItem);
    }

    async updateItem(item: InventoryItem): Promise<void> {
        item.updatedAt = new Date();
        await this.repo.updateItem(item);
    }

    async deleteItem(id: string): Promise<void> {
        await this.repo.deleteItem(id);
    }

    async getItem(id: string): Promise<InventoryItem | undefined> {
        return await this.repo.getItem(id);
    }

    async getAllItems(): Promise<InventoryItem[]> {
        // In real app, filter by DEFAULT_OUTLET_ID here or in repo
        const all = await this.repo.getAllItems();
        return all.filter(i => i.outletId === DEFAULT_OUTLET_ID || !i.outletId /* legacy items */);
    }

    async getLowStockItems(): Promise<InventoryItem[]> {
        const all = await this.getAllItems();
        return all.filter(item => item.currentStock <= item.minStockLevel && item.type === 'raw'); // Only care about raw material stock mostly? Or products too?
    }

    async adjustStock(id: string, adjustment: number, type: 'add' | 'remove' | 'set'): Promise<void> {
        const item = await this.repo.getItem(id);
        if (!item) throw new Error('Item not found');

        let newStock = item.currentStock;
        if (type === 'add') newStock += adjustment;
        if (type === 'remove') newStock -= adjustment;
        if (type === 'set') newStock = adjustment;

        item.currentStock = newStock < 0 ? 0 : newStock;
        item.updatedAt = new Date();

        await this.repo.updateItem(item);
    }

    // --- PHASE 5: RECIPE DEDUCTION ---

    /**
     * Deducts stock for an item. 
     * If item is 'product' with recipe, deducts ingredients.
     * If item is 'raw' or no recipe, deducts item itself.
     */
    async deductStockDetailed(itemId: string, quantity: number): Promise<void> {
        const item = await this.repo.getItem(itemId);
        if (!item) return; // Should log error

        if (item.type === 'product' && item.recipe && item.recipe.length > 0) {
            // It's a composite item (e.g. Latte). Deduct ingredients.
            for (const ingredient of item.recipe) {
                // Recursion? Ideally yes, but 1-level for now is safe.
                // We call deductStockDetailed recursively to handle sub-recipes if needed.
                await this.deductStockDetailed(ingredient.itemId, ingredient.quantity * quantity);
            }

            // Do we track stock of the Latte itself? 
            // Usually "Made to order" items have 0 stock or we don't track it.
            // But if it's a pre-made sandwich, we might.
            // For this MVP, if it has a recipe, we assume it's made-to-order, so we DON'T deduct the main item stock 
            // OR we assume the main item stock is just a cache. 
            // Let's NOT deduct the main item stock if we deducted ingredients, unless explicitly managing pre-made stock.
            // Requirement: "Selling 1 Latte deducts ingredients automatically". 
            // This implies we don't care about "Latte" stock count, only ingredients.

        } else {
            // Raw item or Product without recipe (Direct sell).
            // Deduct this item directly.
            await this.adjustStock(itemId, quantity, 'remove');
        }
    }
    async calculateProductCost(recipe: { itemId: string, quantity: number }[]): Promise<number> {
        let totalCost = 0;
        for (const ingredient of recipe) {
            const item = await this.repo.getItem(ingredient.itemId);
            if (item) {
                totalCost += item.costPrice * ingredient.quantity;
            }
        }
        return totalCost;
    }
}

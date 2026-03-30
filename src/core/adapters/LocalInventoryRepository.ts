import { IInventoryRepository } from '../repositories/IInventoryRepository';
import { InventoryItem } from '../domain/InventoryItem';
import { db } from './DexieDatabase';

export class LocalInventoryRepository implements IInventoryRepository {
    async addItem(item: InventoryItem): Promise<void> {
        await db.inventoryItems.add(item);
    }

    async updateItem(item: InventoryItem): Promise<void> {
        await db.inventoryItems.put(item);
    }

    async deleteItem(id: string): Promise<void> {
        await db.inventoryItems.delete(id);
    }

    async getItem(id: string): Promise<InventoryItem | undefined> {
        return await db.inventoryItems.get(id);
    }

    async getAllItems(): Promise<InventoryItem[]> {
        return await db.inventoryItems.toArray();
    }

    async getLowStockItems(): Promise<InventoryItem[]> {
        return await db.inventoryItems
            .filter((item) => item.currentStock <= item.minStockLevel)
            .toArray();
    }
}

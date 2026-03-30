import { InventoryItem } from '../domain/InventoryItem';

export interface IInventoryRepository {
    addItem(item: InventoryItem): Promise<void>;
    updateItem(item: InventoryItem): Promise<void>;
    deleteItem(id: string): Promise<void>;
    getItem(id: string): Promise<InventoryItem | undefined>;
    getAllItems(): Promise<InventoryItem[]>;
    getLowStockItems(): Promise<InventoryItem[]>;
}

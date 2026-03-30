import { IInventoryRepository } from '../repositories/IInventoryRepository';
import { IStockTransactionRepository } from '../repositories/IStockTransactionRepository';
import { StockTransaction, TransactionType } from '../domain/StockTransaction';
import { v4 as uuidv4 } from 'uuid';

export class StockService {
    constructor(
        private inventoryRepo: IInventoryRepository,
        private transactionRepo: IStockTransactionRepository
    ) { }

    /**
     * The Single Source of Truth for ANY stock change.
     * Updates current stock AND writes to ledger.
     */
    private async mutateStock(
        itemId: string,
        quantityChange: number,
        type: TransactionType,
        referenceId?: string,
        notes?: string
    ) {
        const item = await this.inventoryRepo.getItem(itemId);
        if (!item) throw new Error(`StockService: Item ${itemId} not found`);

        // 1. Update Current Stock
        // Prevent potential negative stock? 
        // For now we allow going negative to track debt/errors rather than blocking operations hard, 
        // BUT for 'SALE' ideally we block or warn. 
        // Let's just do math.
        item.currentStock += quantityChange;
        item.updatedAt = new Date();
        await this.inventoryRepo.updateItem(item);

        // 2. Write to Ledger
        const transaction: StockTransaction = {
            id: uuidv4(),
            outletId: item.outletId,
            itemId: item.id,
            type,
            quantity: quantityChange,
            referenceId,
            notes,
            createdAt: new Date()
        };
        await this.transactionRepo.addTransaction(transaction);
    }

    /**
     * Process a Sale (Invoice Items).
     * Handles Recipes recursively.
     */
    async processSale(items: { itemId: string, quantity: number }[], invoiceId: string) {
        for (const item of items) {
            await this.deductForSale(item.itemId, item.quantity, invoiceId);
        }
    }

    private async deductForSale(itemId: string, quantity: number, refId: string) {
        const item = await this.inventoryRepo.getItem(itemId);
        if (!item) return;

        if (item.type === 'product' && item.recipe && item.recipe.length > 0) {
            // Is composite -> Deduct ingredients
            for (const ingredient of item.recipe) {
                // Recursive deduction
                // We map the ingredient qty * sold qty
                await this.deductForSale(ingredient.itemId, ingredient.quantity * quantity, refId);
            }
            // We do NOT deduct the composite item stock itself unless we explicitly track pre-made stock.
            // For this MVP, we ignore composite stock.
        } else {
            // Raw item or Product without recipe -> Deduct directly
            await this.mutateStock(itemId, -quantity, 'SALE', refId, 'POS Sale');
        }
    }

    async processRestock(itemId: string, quantity: number, refId?: string, note?: string) {
        await this.mutateStock(itemId, quantity, 'RESTOCK', refId, note);
    }

    async processWastage(itemId: string, quantity: number, refId?: string, note?: string) {
        await this.mutateStock(itemId, -quantity, 'WASTAGE', refId, note);
    }

    async processAdjustment(itemId: string, newQuantity: number, note?: string) {
        const item = await this.inventoryRepo.getItem(itemId);
        if (!item) return;
        const diff = newQuantity - item.currentStock;
        if (diff === 0) return;

        await this.mutateStock(itemId, diff, 'ADJUSTMENT', undefined, note);
    }
}

import { IStockTransactionRepository } from '../repositories/IStockTransactionRepository';
import { StockTransaction } from '../domain/StockTransaction';
import { db } from './DexieDatabase';

export class LocalStockTransactionRepository implements IStockTransactionRepository {
    async addTransaction(transaction: StockTransaction): Promise<void> {
        await db.stockTransactions.add(transaction);
    }

    async getTransactionsByItem(itemId: string): Promise<StockTransaction[]> {
        return await db.stockTransactions.where('itemId').equals(itemId).reverse().sortBy('createdAt');
    }

    async getTransactionsByReference(refId: string): Promise<StockTransaction[]> {
        return await db.stockTransactions.where('referenceId').equals(refId).toArray();
    }

    async getAllTransactions(): Promise<StockTransaction[]> {
        return await db.stockTransactions.orderBy('createdAt').reverse().toArray();
    }
}

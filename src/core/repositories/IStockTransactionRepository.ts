import { StockTransaction } from '../domain/StockTransaction';

export interface IStockTransactionRepository {
    addTransaction(transaction: StockTransaction): Promise<void>;
    getTransactionsByItem(itemId: string): Promise<StockTransaction[]>;
    getTransactionsByReference(refId: string): Promise<StockTransaction[]>;
    getAllTransactions(): Promise<StockTransaction[]>;
}

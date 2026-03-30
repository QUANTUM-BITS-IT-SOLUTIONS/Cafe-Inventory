if (typeof global.self === 'undefined') {
    (global as any).self = global;
}
import Dexie, { Table } from 'dexie';
import { InventoryItem } from '../domain/InventoryItem';
import { Supplier } from '../domain/Supplier';
import { Invoice } from '../domain/Invoice';
import { PurchaseOrder } from '../domain/PurchaseOrder';
import { WastageLog } from '../domain/WastageLog';
import { StockTransaction } from '../domain/StockTransaction';

export class BrewBitesDatabase extends Dexie {
    inventoryItems!: Table<InventoryItem, string>;
    suppliers!: Table<Supplier, string>;
    invoices!: Table<Invoice, string>;
    purchaseOrders!: Table<PurchaseOrder, string>;
    wastageLogs!: Table<WastageLog, string>;
    stockTransactions!: Table<StockTransaction, string>;

    constructor() {
        super('BrewBitesDB');
        this.version(4).stores({ // Bump version to 4
            inventoryItems: 'id, outletId, name, category, supplierId, minStockLevel',
            suppliers: 'id, outletId, name, email',
            invoices: 'invoiceNo, outletId, paymentMethod, createdAt',
            purchaseOrders: 'id, outletId, poNumber, supplierId, status, createdAt',
            wastageLogs: 'id, outletId, itemId, reason, date',
            stockTransactions: 'id, outletId, itemId, type, referenceId, createdAt',
            settings: 'id, outletId'
        });
    }
}

export const db = typeof window !== 'undefined' ? new BrewBitesDatabase() : {} as BrewBitesDatabase;

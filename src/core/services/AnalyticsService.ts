import { IBillingRepository } from '../repositories/IBillingRepository';
import { IInventoryRepository } from '../repositories/IInventoryRepository';
import { ISupplierRepository } from '../repositories/ISupplierRepository';
import { IPurchaseOrderRepository } from '../repositories/IPurchaseOrderRepository';
import { IWastageRepository } from '../repositories/IWastageRepository';
import { differenceInDays } from 'date-fns';

export class AnalyticsService {
    constructor(
        private billingRepo: IBillingRepository,
        private inventoryRepo: IInventoryRepository,
        private supplierRepo: ISupplierRepository,
        private poRepo: IPurchaseOrderRepository,
        private wastageRepo: IWastageRepository
    ) { }

    // --- SALES METRICS ---
    async getSalesMetrics(start: Date, end: Date) {
        const invoices = await this.billingRepo.getAllInvoices();
        // Filter locally for now, Dexie between can work too if indexed
        const filtered = invoices.filter(i => {
            const d = new Date(i.createdAt);
            return d >= start && d <= filteredEnd(end);
        });

        const totalRevenue = filtered.reduce((sum, i) => sum + i.total, 0);
        const totalTransactions = filtered.length;
        const avgOrderValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

        // Top Selling Items
        const itemMap = new Map<string, { name: string, qty: number, revenue: number }>();
        filtered.forEach(inv => {
            inv.items.forEach(item => {
                const existing = itemMap.get(item.itemId) || { name: item.name, qty: 0, revenue: 0 };
                existing.qty += item.quantity;
                existing.revenue += item.totalPrice;
                itemMap.set(item.itemId, existing);
            });
        });

        const topItems = Array.from(itemMap.values())
            .sort((a, b) => b.qty - a.qty)
            .slice(0, 5);

        return { totalRevenue, totalTransactions, avgOrderValue, topItems };
    }

    // --- INVENTORY METRICS ---
    async getInventoryHealth() {
        const items = await this.inventoryRepo.getAllItems();
        const wastage = await this.wastageRepo.getAllWastage(); // all time wastage for now

        const totalStockValue = items.reduce((sum, i) => sum + (i.costPrice * i.currentStock), 0);

        // Dead Stock: No sales/updates in 30 days?
        // Note: We need transaction history per item to do this accurately. 
        // For MVP we check `updatedAt`. If item hasn't been updated (stock change) in 30 days, it's dead?
        // Or better: Filter items with stock > 0 and updatedAt > 30 days ago.
        const deadStockCutoff = new Date();
        deadStockCutoff.setDate(deadStockCutoff.getDate() - 30);

        const deadStock = items.filter(i =>
            i.currentStock > 0 &&
            new Date(i.updatedAt) < deadStockCutoff
        );

        return { totalStockValue, deadStockCount: deadStock.length, deadStockItems: deadStock };
    }

    // --- SUPPLIER METRICS ---
    async getSupplierMetics() {
        const pos = await this.poRepo.getPOsByStatus('received');
        const suppliers = await this.supplierRepo.getAllSuppliers();

        const spendMap = new Map<string, number>();
        pos.forEach(po => {
            const current = spendMap.get(po.supplierId) || 0;
            spendMap.set(po.supplierId, current + po.totalAmount);
        });

        return suppliers.map(s => ({
            name: s.name,
            totalSpend: spendMap.get(s.id) || 0,
            openOrders: 0 // Placeholder
        })).sort((a, b) => b.totalSpend - a.totalSpend);
    }
}

function filteredEnd(date: Date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
}

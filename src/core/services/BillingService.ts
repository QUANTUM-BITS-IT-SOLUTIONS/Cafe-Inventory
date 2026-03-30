import { IBillingRepository } from '../repositories/IBillingRepository';
import { InventoryService } from './InventoryService'; // Import Service
import { Invoice, CartItem } from '../domain/Invoice';
import { v4 as uuidv4 } from 'uuid';

export class BillingService {
    constructor(
        private billingRepo: IBillingRepository,
        private inventoryService: InventoryService // Inject Service
    ) { }

    calculateTotal(items: CartItem[], discount: number = 0, taxRate: number = 0.05): { subtotal: number; tax: number; total: number } {
        const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
        const tax = subtotal * taxRate;
        const total = subtotal + tax - discount;
        return { subtotal, tax, total };
    }

    async createInvoice(invoiceData: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt' | 'outletId'>): Promise<Invoice> {
        // 1. Validate Stock
        for (const item of invoiceData.items) {
            const inventoryItem = await this.inventoryService.getItem(item.itemId); // Use Service
            if (!inventoryItem) throw new Error(`Item ${item.name} not found`);

            // Logic nuance: If recipe, we should check ingredients stock.
            // For MVP, we skip complex pre-validation of ingredients depth 
            // and assume if "product" type, stock is infinite/made-to-order OR we check raw materials.
            // Let's stick to simple validation: if item has stock > 0, we sell. 
            // If item is type 'product' (virtual stock like Latte), we might ignore check or checkingredients.

            // SIMPLE FIX: Only check stock if it's NOT a recipe item (type 'raw' or 'product' without recipe).
            // OR if we track stock of finished goods.
            if (!inventoryItem.recipe || inventoryItem.recipe.length === 0) {
                if (inventoryItem.currentStock < item.quantity) {
                    throw new Error(`Insufficient stock for ${item.name}`);
                }
            }
        }

        // 2. Deduct Stock (Recipe Aware)
        for (const item of invoiceData.items) {
            await this.inventoryService.deductStockDetailed(item.itemId, item.quantity);
        }

        // 3. Create Invoice
        const invoice: Invoice = {
            ...invoiceData,
            id: uuidv4(),
            outletId: 'outlet-1', // Default
            invoiceNo: `INV-${Date.now()}`,
            createdAt: new Date(),
        };

        await this.billingRepo.createInvoice(invoice);
        return invoice;
    }

    async getDailySales(date: Date): Promise<Invoice[]> {
        return await this.billingRepo.getDailySales(date);
    }
}

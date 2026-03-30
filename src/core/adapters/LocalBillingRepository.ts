import { IBillingRepository } from '../repositories/IBillingRepository';
import { Invoice } from '../domain/Invoice';
import { db } from './DexieDatabase';

export class LocalBillingRepository implements IBillingRepository {
    async createInvoice(invoice: Invoice): Promise<void> {
        await db.invoices.add(invoice);
    }

    async getInvoice(invoiceNo: string): Promise<Invoice | undefined> {
        return await db.invoices.get(invoiceNo);
    }

    async getAllInvoices(): Promise<Invoice[]> {
        return await db.invoices.orderBy('createdAt').reverse().toArray();
    }

    async getDailySales(date: Date): Promise<Invoice[]> {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        return await db.invoices
            .where('createdAt')
            .between(startOfDay, endOfDay)
            .toArray();
    }
}

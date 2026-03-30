import { Invoice } from '../domain/Invoice';

export interface IBillingRepository {
    createInvoice(invoice: Invoice): Promise<void>;
    getInvoice(invoiceNo: string): Promise<Invoice | undefined>;
    getAllInvoices(): Promise<Invoice[]>;
    getDailySales(date: Date): Promise<Invoice[]>;
}

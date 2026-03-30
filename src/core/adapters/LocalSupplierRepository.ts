import { ISupplierRepository } from '../repositories/ISupplierRepository';
import { Supplier } from '../domain/Supplier';
import { db } from './DexieDatabase';

export class LocalSupplierRepository implements ISupplierRepository {
    async addSupplier(supplier: Supplier): Promise<void> {
        await db.suppliers.add(supplier);
    }

    async updateSupplier(supplier: Supplier): Promise<void> {
        await db.suppliers.put(supplier);
    }

    async deleteSupplier(id: string): Promise<void> {
        await db.suppliers.delete(id);
    }

    async getSupplier(id: string): Promise<Supplier | undefined> {
        return await db.suppliers.get(id);
    }

    async getAllSuppliers(): Promise<Supplier[]> {
        return await db.suppliers.toArray();
    }
}

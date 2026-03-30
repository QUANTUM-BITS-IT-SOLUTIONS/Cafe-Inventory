import { ISupplierRepository } from '../repositories/ISupplierRepository';
import { Supplier } from '../domain/Supplier';

export class SupplierService {
    constructor(private supplierRepo: ISupplierRepository) { }

    async addSupplier(supplier: Supplier): Promise<void> {
        await this.supplierRepo.addSupplier(supplier);
    }

    async updateSupplier(supplier: Supplier): Promise<void> {
        await this.supplierRepo.updateSupplier(supplier);
    }

    async deleteSupplier(id: string): Promise<void> {
        await this.supplierRepo.deleteSupplier(id);
    }

    async getAllSuppliers(): Promise<Supplier[]> {
        return await this.supplierRepo.getAllSuppliers();
    }

    async getSupplier(id: string): Promise<Supplier | undefined> {
        return await this.supplierRepo.getSupplier(id);
    }
}

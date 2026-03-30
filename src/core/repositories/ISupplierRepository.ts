import { Supplier } from '../domain/Supplier';

export interface ISupplierRepository {
    addSupplier(supplier: Supplier): Promise<void>;
    updateSupplier(supplier: Supplier): Promise<void>;
    deleteSupplier(id: string): Promise<void>;
    getSupplier(id: string): Promise<Supplier | undefined>;
    getAllSuppliers(): Promise<Supplier[]>;
}

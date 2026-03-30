import { db } from '@/core/adapters/DexieDatabase';
import { InventoryItem } from '@/core/domain/InventoryItem';
import { Supplier } from '@/core/domain/Supplier';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_OUTLET = 'outlet-1';

export const seedData = async () => {
    // Check if data exists
    const count = await db.inventoryItems.count();
    if (count > 0) {
        if (!confirm('Data already exists. Clear and re-seed?')) return;
        await db.inventoryItems.clear();
        await db.suppliers.clear();
        // await db.date.clear(); // Removed invalid table access
    }

    // Suppliers
    const s1Id = uuidv4();
    const s2Id = uuidv4();
    const s3Id = uuidv4();

    const suppliers: Supplier[] = [
        {
            id: s1Id,
            outletId: DEFAULT_OUTLET,
            name: 'Bean Source Inc.',
            email: 'orders@beansource.com',
            contactPerson: 'Jim Bean',
            phone: '555-0101',
            address: '123 Coffee Lane'
        },
        {
            id: s2Id,
            outletId: DEFAULT_OUTLET,
            name: 'Dairy Delights',
            email: 'fresh@dairydelights.com',
            contactPerson: 'Mary Milk',
            phone: '555-0102',
            address: '456 Cow Pasture'
        },
        {
            id: s3Id,
            outletId: DEFAULT_OUTLET,
            name: 'Bakery Supplies Co.',
            email: 'yeast@bakeryco.com',
            contactPerson: 'Bob Baker',
            phone: '555-0103',
            address: '789 Flour St'
        }
    ];

    // Inventory Items
    const items: InventoryItem[] = [
        {
            id: uuidv4(),
            outletId: DEFAULT_OUTLET,
            name: 'Premium Coffee Beans',
            category: 'ingredients', // Fixed category
            currentStock: 5000,
            unitType: 'gm',
            minStockLevel: 1000,
            costPrice: 0.8, // per gm
            sellingPrice: 0, // Raw material
            supplierId: s1Id,
            type: 'raw',
            updatedAt: new Date()
        },
        {
            id: uuidv4(),
            outletId: DEFAULT_OUTLET,
            name: 'Full Cream Milk',
            category: 'ingredients', // Fixed category
            currentStock: 20,
            unitType: 'liter',
            minStockLevel: 10,
            costPrice: 60,
            sellingPrice: 0,
            supplierId: s2Id,
            type: 'raw',
            updatedAt: new Date()
        },
        {
            id: uuidv4(),
            outletId: DEFAULT_OUTLET,
            name: 'Butter Croissant',
            category: 'bakery', // Fixed category
            currentStock: 15,
            unitType: 'pcs',
            minStockLevel: 5,
            costPrice: 25,
            sellingPrice: 85, // Sellable
            supplierId: s3Id,
            type: 'product',
            updatedAt: new Date()
        },
        {
            id: uuidv4(),
            outletId: DEFAULT_OUTLET,
            name: 'Sugar Sackets',
            category: 'packaging', // Fixed category
            currentStock: 500,
            unitType: 'pcs',
            minStockLevel: 100,
            costPrice: 1,
            sellingPrice: 0,
            supplierId: s1Id,
            type: 'raw',
            updatedAt: new Date()
        },
        {
            id: uuidv4(),
            outletId: DEFAULT_OUTLET,
            name: 'Cappuccino (Menu Item)',
            category: 'beverages', // Fixed category
            currentStock: 999, // Virtual stock
            unitType: 'pcs',
            minStockLevel: 0,
            costPrice: 0,
            sellingPrice: 150,
            type: 'product',
            recipe: [], // TODO: Add ingredients later
            updatedAt: new Date()
        }
    ];

    await db.suppliers.bulkAdd(suppliers);
    await db.inventoryItems.bulkAdd(items);

    alert('Seed data loaded successfully!');
    window.location.reload();
};

export type ItemCategory = 'ingredients' | 'bakery' | 'beverages' | 'packaging' | 'other';
export type ItemType = 'raw' | 'product';

export interface RecipeIngredient {
  itemId: string;
  quantity: number;
}

export interface InventoryItem {
  id: string;
  outletId: string; // Multi-outlet
  name: string;
  category: ItemCategory;
  type: ItemType;   // Recipe support

  // Stock Levels
  currentStock: number;
  unitType: string; // kg, liters, pcs
  minStockLevel: number;

  // Pricing
  costPrice: number;
  sellingPrice?: number; // Optional for raw materials

  // Recipe (Optional)
  recipe?: RecipeIngredient[];

  // Supplier Info
  supplierId?: string;

  updatedAt: Date;
}

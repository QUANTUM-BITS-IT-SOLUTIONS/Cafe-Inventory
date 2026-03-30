import { LocalInventoryRepository } from '../core/adapters/LocalInventoryRepository';
import { LocalSupplierRepository } from '../core/adapters/LocalSupplierRepository';
import { LocalBillingRepository } from '../core/adapters/LocalBillingRepository';
import { InventoryService } from '../core/services/InventoryService';
import { SupplierService } from '../core/services/SupplierService';
import { BillingService } from '../core/services/BillingService';

import { ReorderService } from '../core/services/ReorderService';
import { PurchaseOrderService } from '../core/services/PurchaseOrderService';
import { AnalyticsService } from '../core/services/AnalyticsService';
import { BackupService } from '../core/services/BackupService';
import { StockService } from '../core/services/StockService'; // Import
import { LocalPurchaseOrderRepository } from '../core/adapters/LocalPurchaseOrderRepository';
import { LocalWastageRepository } from '../core/adapters/LocalWastageRepository';
import { LocalStockTransactionRepository } from '../core/adapters/LocalStockTransactionRepository'; // Import

// Singleton instances
const inventoryRepo = new LocalInventoryRepository();
const supplierRepo = new LocalSupplierRepository();
const billingRepo = new LocalBillingRepository();
const poRepo = new LocalPurchaseOrderRepository();
const wastageRepo = new LocalWastageRepository();
const transactionRepo = new LocalStockTransactionRepository(); // New

export const inventoryService = new InventoryService(inventoryRepo);
export const supplierService = new SupplierService(supplierRepo);
export const stockService = new StockService(inventoryRepo, transactionRepo); // New Service
// Inject stockService
export const billingService = new BillingService(billingRepo, inventoryService);
export const reorderService = new ReorderService(inventoryRepo, supplierRepo);
export const poService = new PurchaseOrderService(poRepo, inventoryRepo);
export const analyticsService = new AnalyticsService(billingRepo, inventoryRepo, supplierRepo, poRepo, wastageRepo);
export const backupService = new BackupService();

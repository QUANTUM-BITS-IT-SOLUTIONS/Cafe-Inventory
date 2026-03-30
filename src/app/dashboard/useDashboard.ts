'use client';

import { useQuery } from '@tanstack/react-query';
import { billingService, inventoryService } from '@/lib/services';

export function useDashboard() {
    const { data: todaysSales, isLoading: isLoadingSales } = useQuery({
        queryKey: ['sales', 'today'],
        queryFn: async () => {
            const today = new Date();
            return await billingService.getDailySales(today);
        },
    });

    const { data: lowStockItems, isLoading: isLoadingStock } = useQuery({
        queryKey: ['inventory', 'low-stock'],
        queryFn: () => inventoryService.getLowStockItems(),
    });

    const stats = {
        totalRevenue: todaysSales?.reduce((sum, inv) => sum + inv.total, 0) || 0,
        totalOrders: todaysSales?.length || 0,
        lowStockCount: lowStockItems?.length || 0,
        // Calculate COGS (Cost of Goods Sold) - simplified
        totalCost: todaysSales?.reduce((sum, inv) => {
            return sum + inv.items.reduce((itemSum, item) => {
                // Simplified: assume cost is 40% of selling price if no recipe
                return itemSum + (item.totalPrice * 0.4);
            }, 0);
        }, 0) || 0,
    };

    const grossProfit = stats.totalRevenue - stats.totalCost;
    const profitMargin = stats.totalRevenue > 0 ? (grossProfit / stats.totalRevenue) * 100 : 0;

    return {
        todaysSales,
        lowStockItems,
        stats: {
            ...stats,
            grossProfit,
            profitMargin,
        },
        isLoading: isLoadingSales || isLoadingStock,
    };
}

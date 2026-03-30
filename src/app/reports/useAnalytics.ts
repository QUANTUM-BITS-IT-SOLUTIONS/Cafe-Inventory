'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/lib/services';
import { startOfDay, endOfDay, subDays } from 'date-fns';
import { useState } from 'react';

export function useAnalytics() {
    const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
        start: startOfDay(new Date()),
        end: endOfDay(new Date())
    });

    const salesQuery = useQuery({
        queryKey: ['analytics', 'sales', dateRange],
        queryFn: () => analyticsService.getSalesMetrics(dateRange.start, dateRange.end)
    });

    const inventoryQuery = useQuery({
        queryKey: ['analytics', 'inventory'],
        queryFn: () => analyticsService.getInventoryHealth()
    });

    const supplierQuery = useQuery({
        queryKey: ['analytics', 'suppliers'],
        queryFn: () => analyticsService.getSupplierMetics()
    });

    // Range helpers
    const setToday = () => setDateRange({ start: startOfDay(new Date()), end: endOfDay(new Date()) });
    const setWeek = () => setDateRange({ start: subDays(startOfDay(new Date()), 7), end: endOfDay(new Date()) });
    const setMonth = () => setDateRange({ start: subDays(startOfDay(new Date()), 30), end: endOfDay(new Date()) });

    return {
        dateRange,
        setToday,
        setWeek,
        setMonth,
        sales: salesQuery.data,
        inventory: inventoryQuery.data,
        suppliers: supplierQuery.data,
        isLoading: salesQuery.isLoading || inventoryQuery.isLoading || supplierQuery.isLoading
    };
}

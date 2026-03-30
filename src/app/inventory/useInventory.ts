'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryService } from '@/lib/services';
import { InventoryItem } from '@/core/domain/InventoryItem';
import { toast } from 'sonner';

export function useInventory() {
    const queryClient = useQueryClient();

    const { data: items, isLoading } = useQuery({
        queryKey: ['inventory'],
        queryFn: () => inventoryService.getAllItems(),
    });

    const { data: lowStockItems } = useQuery({
        queryKey: ['inventory', 'low-stock'],
        queryFn: () => inventoryService.getLowStockItems(),
    });

    const addItem = useMutation({
        mutationFn: (item: InventoryItem) => inventoryService.addItem(item),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory'] });
            toast.success('Item added successfully');
        },
        onError: (err) => {
            toast.error('Failed to add item: ' + err);
        }
    });

    const updateItem = useMutation({
        mutationFn: (item: InventoryItem) => inventoryService.updateItem(item),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory'] });
            toast.success('Item updated successfully');
        },
    });

    const deleteItem = useMutation({
        mutationFn: (id: string) => inventoryService.deleteItem(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory'] });
            toast.success('Item deleted successfully');
        },
    });

    return {
        items,
        isLoading,
        lowStockItems,
        addItem,
        updateItem,
        deleteItem,
    };
}

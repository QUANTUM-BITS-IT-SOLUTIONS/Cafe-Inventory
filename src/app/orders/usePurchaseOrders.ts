'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { poService } from '@/lib/services';
import { PurchaseOrder } from '@/core/domain/PurchaseOrder';
import { toast } from 'sonner';

export function usePurchaseOrders() {
    const queryClient = useQueryClient();

    const { data: purchaseOrders, isLoading } = useQuery({
        queryKey: ['purchaseOrders'],
        queryFn: () => poService.getAllPOs(),
    });

    const { data: pendingOrders } = useQuery({
        queryKey: ['purchaseOrders', 'pending'],
        queryFn: async () => {
            const all = await poService.getAllPOs();
            return all.filter(po => po.status !== 'received' && po.status !== 'cancelled');
        }
    });

    // Action: Approve (Draft -> Ordered) ... For simpler MVP we skip 'approved' and go Draft -> Ordered
    const markOrdered = useMutation({
        mutationFn: (id: string) => poService.updateStatus(id, 'ordered'),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
            toast.success('Order marked as Sent/Ordered');
        },
        onError: (e) => toast.error('Failed to update order: ' + e)
    });

    // Action: Receive (Ordered -> Received)
    const receiveOrder = useMutation({
        mutationFn: (id: string) => poService.receiveOrder(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
            queryClient.invalidateQueries({ queryKey: ['inventory'] }); // Update inventory too
            toast.success('Stock received and inventory updated!');
        },
        onError: (e) => toast.error('Failed to receive order: ' + e)
    });

    // Auto-Generate drafts trigger
    const checkReorders = useMutation({
        mutationFn: () => poService.generateDraftOrders(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
        }
    });

    return {
        purchaseOrders,
        pendingOrders,
        isLoading,
        markOrdered,
        receiveOrder,
        checkReorders
    };
}

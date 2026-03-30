'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingService } from '@/lib/services';
import { Invoice } from '@/core/domain/Invoice';
import { toast } from 'sonner';

export function useBilling() {
    const queryClient = useQueryClient();

    const createInvoice = useMutation({
        mutationFn: (invoiceData: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt' | 'outletId'>) =>
            billingService.createInvoice(invoiceData),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['inventory'] }); // Update stock
            queryClient.invalidateQueries({ queryKey: ['sales'] });
            toast.success(`Invoice ${data.invoiceNo} created!`);
        },
        onError: (err) => {
            toast.error('Transaction Failed: ' + err);
        }
    });

    return {
        createInvoice,
    };
}

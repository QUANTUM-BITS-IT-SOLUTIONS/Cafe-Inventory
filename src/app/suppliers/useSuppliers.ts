'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supplierService } from '@/lib/services';
import { Supplier } from '@/core/domain/Supplier';
import { toast } from 'sonner';

export function useSuppliers() {
    const queryClient = useQueryClient();

    const { data: suppliers, isLoading } = useQuery({
        queryKey: ['suppliers'],
        queryFn: () => supplierService.getAllSuppliers(),
    });

    const addSupplier = useMutation({
        mutationFn: (supplier: Supplier) => supplierService.addSupplier(supplier),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            toast.success('Supplier added successfully');
        },
        onError: (err) => {
            toast.error('Failed to add supplier: ' + err);
        }
    });

    const updateSupplier = useMutation({
        mutationFn: (supplier: Supplier) => supplierService.updateSupplier(supplier),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            toast.success('Supplier updated successfully');
        },
    });

    const deleteSupplier = useMutation({
        mutationFn: (id: string) => supplierService.deleteSupplier(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            toast.success('Supplier deleted successfully');
        },
    });

    return {
        suppliers,
        isLoading,
        addSupplier,
        updateSupplier,
        deleteSupplier,
    };
}

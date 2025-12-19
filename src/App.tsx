import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { SortingState } from '@tanstack/react-table';
import { useSearchParams } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DataTable } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { EquipmentForm } from '@/components/EquipmentForm';
import { createColumns } from '@/components/columns';
import {
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from '@/lib/api';
import type {
  Equipment,
  EquipmentFormData,
  EquipmentFilters,
  EquipmentResponse,
  EquipmentType,
  EquipmentStatus,
} from '@/types/equipment';
import './App.css';

// Helper to parse URL params
const parseSearchParams = (searchParams: URLSearchParams) => {
  return {
    search: searchParams.get('search') || '',
    type: (searchParams.get('type') as EquipmentType | 'all') || 'all',
    status: (searchParams.get('status') as EquipmentStatus | 'all') || 'all',
    sortBy: (searchParams.get('sortBy') as EquipmentFilters['sortBy']) || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'asc',
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: parseInt(searchParams.get('limit') || '10', 10),
  };
};

function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Parse URL params into state
  const urlParams = useMemo(() => parseSearchParams(searchParams), [searchParams]);

  // Data state
  const [data, setData] = useState<EquipmentResponse>({
    data: [],
    pagination: {
      page: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [equipmentToDelete, setEquipmentToDelete] = useState<Equipment | null>(null);

  // Convert URL params to sorting state for TanStack Table
  const sorting: SortingState = useMemo(() => {
    if (urlParams.sortBy) {
      return [{ id: urlParams.sortBy, desc: urlParams.sortOrder === 'desc' }];
    }
    return [];
  }, [urlParams.sortBy, urlParams.sortOrder]);

  // Build filters object from URL params
  const filters: EquipmentFilters = useMemo(() => ({
    search: urlParams.search || undefined,
    type: urlParams.type,
    status: urlParams.status,
    sortBy: urlParams.sortBy,
    sortOrder: urlParams.sortOrder,
    page: urlParams.page,
    limit: urlParams.limit,
  }), [urlParams]);

  // Update URL params helper
  const updateUrlParams = useCallback((updates: Partial<typeof urlParams>) => {
    const newParams = new URLSearchParams(searchParams);
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === '' || value === 'all' || (key === 'page' && value === 1)) {
        newParams.delete(key);
      } else {
        newParams.set(key, String(value));
      }
    });

    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  // Fetch equipment data from Supabase (server-side filtering/sorting/pagination)
  const fetchEquipment = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getEquipment(filters);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch equipment');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  // Handle search change - reset to page 1
  const handleSearchChange = useCallback((value: string) => {
    updateUrlParams({ search: value, page: 1 });
  }, [updateUrlParams]);

  // Handle type filter change - reset to page 1
  const handleTypeFilterChange = useCallback((value: EquipmentType | 'all') => {
    updateUrlParams({ type: value, page: 1 });
  }, [updateUrlParams]);

  // Handle status filter change - reset to page 1
  const handleStatusFilterChange = useCallback((value: EquipmentStatus | 'all') => {
    updateUrlParams({ status: value, page: 1 });
  }, [updateUrlParams]);

  // Handle sorting change - reset to page 1
  const handleSortingChange = useCallback((newSorting: SortingState) => {
    if (newSorting.length > 0) {
      updateUrlParams({
        sortBy: newSorting[0].id as EquipmentFilters['sortBy'],
        sortOrder: newSorting[0].desc ? 'desc' : 'asc',
        page: 1,
      });
    } else {
      updateUrlParams({ sortBy: undefined, sortOrder: undefined, page: 1 });
    }
  }, [updateUrlParams]);

  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    updateUrlParams({ page: newPage });
  }, [updateUrlParams]);

  // Handle clear filters
  const handleClearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  // Handle form submit (create or update)
  const handleFormSubmit = async (formData: EquipmentFormData) => {
    try {
      setIsSubmitting(true);
      if (editingEquipment) {
        await updateEquipment(editingEquipment.id, formData);
      } else {
        await createEquipment(formData);
      }
      setIsFormOpen(false);
      setEditingEquipment(undefined);
      await fetchEquipment();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save equipment');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle edit
  const handleEdit = (equipment: Equipment) => {
    setEditingEquipment(equipment);
    setIsFormOpen(true);
  };

  // Handle delete
  const handleDeleteClick = (equipment: Equipment) => {
    setEquipmentToDelete(equipment);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!equipmentToDelete) return;

    try {
      setIsSubmitting(true);
      await deleteEquipment(equipmentToDelete.id);
      setDeleteConfirmOpen(false);
      setEquipmentToDelete(null);
      await fetchEquipment();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete equipment');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle modal close
  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingEquipment(undefined);
  };

  // Create columns with actions
  const columns = useMemo(
    () => createColumns({ onEdit: handleEdit, onDelete: handleDeleteClick }),
    []
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Equipment Tracker</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track your equipment inventory
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 rounded-md bg-destructive/15 p-4 text-destructive">
            <p className="text-sm font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-2 text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterBar
            search={urlParams.search}
            onSearchChange={handleSearchChange}
            typeFilter={urlParams.type}
            onTypeFilterChange={handleTypeFilterChange}
            statusFilter={urlParams.status}
            onStatusFilterChange={handleStatusFilterChange}
            onClearFilters={handleClearFilters}
          />
          <Button onClick={() => setIsFormOpen(true)} className="shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            Add Equipment
          </Button>
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={data.data}
          pagination={data.pagination}
          onPageChange={handlePageChange}
          sorting={sorting}
          onSortingChange={handleSortingChange}
          isLoading={isLoading}
        />

        {/* Add/Edit Equipment Dialog */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingEquipment ? 'Edit Equipment' : 'Add New Equipment'}
              </DialogTitle>
              <DialogDescription>
                {editingEquipment
                  ? 'Update the equipment details below.'
                  : 'Fill in the details to add new equipment.'}
              </DialogDescription>
            </DialogHeader>
            <EquipmentForm
              equipment={editingEquipment}
              onSubmit={handleFormSubmit}
              onCancel={handleFormClose}
              isLoading={isSubmitting}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Delete Equipment</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{equipmentToDelete?.name}"? This
                action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteConfirm}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default App;

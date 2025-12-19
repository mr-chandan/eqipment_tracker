import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { ArrowUp, ArrowDown, ArrowUpDown, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Equipment } from '@/types/equipment';

interface ColumnActions {
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
}

// Helper to render sort indicator
const SortIcon = ({ isSorted }: { isSorted: false | 'asc' | 'desc' }) => {
  if (isSorted === 'asc') {
    return <ArrowUp className="ml-2 h-4 w-4" />;
  }
  if (isSorted === 'desc') {
    return <ArrowDown className="ml-2 h-4 w-4" />;
  }
  return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
};

export const createColumns = ({ onEdit, onDelete }: ColumnActions): ColumnDef<Equipment>[] => [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Name
        <SortIcon isSorted={column.getIsSorted()} />
      </Button>
    ),
    cell: ({ row }) => <span className="font-medium">{row.getValue('name')}</span>,
  },
  {
    accessorKey: 'type',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Type
        <SortIcon isSorted={column.getIsSorted()} />
      </Button>
    ),
    cell: ({ row }) => (
      <Badge variant="outline">{row.getValue('type')}</Badge>
    ),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Status
        <SortIcon isSorted={column.getIsSorted()} />
      </Button>
    ),
    cell: ({ row }) => (
      <Badge variant="secondary">{row.getValue('status')}</Badge>
    ),
  },
  {
    accessorKey: 'last_cleaned_date',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="-ml-4"
      >
        Last Cleaned
        <SortIcon isSorted={column.getIsSorted()} />
      </Button>
    ),
    cell: ({ row }) => {
      const date = row.getValue('last_cleaned_date') as string;
      return format(new Date(date), 'MMM dd, yyyy');
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const equipment = row.original;
      return (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(equipment)}
            title="Edit equipment"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(equipment)}
            className="text-destructive hover:text-destructive"
            title="Delete equipment"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      );
    },
  },
];

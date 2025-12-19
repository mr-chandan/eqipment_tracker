import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import type { Equipment, EquipmentFormData } from '@/types/equipment';
import { EQUIPMENT_TYPES, EQUIPMENT_STATUSES } from '@/types/equipment';

const equipmentSchema = z.object({
  name: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters'),
  type: z.enum(['Machine', 'Vessel', 'Tank', 'Mixer'], {
    message: 'Please select an equipment type',
  }),
  status: z.enum(['Active', 'Inactive', 'Under Maintenance'], {
    message: 'Please select a status',
  }),
  last_cleaned_date: z.string().min(1, 'Last cleaned date is required'),
});

interface EquipmentFormProps {
  equipment?: Equipment;
  onSubmit: (data: EquipmentFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function EquipmentForm({ equipment, onSubmit, onCancel, isLoading }: EquipmentFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EquipmentFormData>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: {
      name: equipment?.name || '',
      type: equipment?.type || undefined,
      status: equipment?.status || undefined,
      last_cleaned_date: equipment?.last_cleaned_date || '',
    },
  });

  const selectedDate = watch('last_cleaned_date');

  const handleFormSubmit = async (data: EquipmentFormData) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Name Field */}
      <div className="space-y-2">
        <Label htmlFor="name">Equipment Name</Label>
        <Input
          id="name"
          placeholder="Enter equipment name"
          {...register('name')}
          className={cn(errors.name && 'border-destructive')}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      {/* Type Field */}
      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <Select
          defaultValue={equipment?.type}
          onValueChange={(value) => setValue('type', value as EquipmentFormData['type'])}
        >
          <SelectTrigger className={cn(errors.type && 'border-destructive')}>
            <SelectValue placeholder="Select equipment type" />
          </SelectTrigger>
          <SelectContent>
            {EQUIPMENT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.type && (
          <p className="text-sm text-destructive">{errors.type.message}</p>
        )}
      </div>

      {/* Status Field */}
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select
          defaultValue={equipment?.status}
          onValueChange={(value) => setValue('status', value as EquipmentFormData['status'])}
        >
          <SelectTrigger className={cn(errors.status && 'border-destructive')}>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {EQUIPMENT_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.status && (
          <p className="text-sm text-destructive">{errors.status.message}</p>
        )}
      </div>

      {/* Last Cleaned Date Field */}
      <div className="space-y-2">
        <Label>Last Cleaned Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !selectedDate && 'text-muted-foreground',
                errors.last_cleaned_date && 'border-destructive'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(new Date(selectedDate), 'PPP') : 'Pick a date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate ? new Date(selectedDate) : undefined}
              onSelect={(date) => {
                if (date) {
                  setValue('last_cleaned_date', format(date, 'yyyy-MM-dd'));
                }
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {errors.last_cleaned_date && (
          <p className="text-sm text-destructive">{errors.last_cleaned_date.message}</p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : equipment ? 'Update Equipment' : 'Add Equipment'}
        </Button>
      </div>
    </form>
  );
}

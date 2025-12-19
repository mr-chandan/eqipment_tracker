import { supabase } from '@/lib/supabase';
import type { Equipment, EquipmentFilters, EquipmentFormData, EquipmentResponse } from '@/types/equipment';

// Get all equipment with filters and pagination
export const getEquipment = async (filters: EquipmentFilters = {}): Promise<EquipmentResponse> => {
  const {
    search,
    type,
    status,
    sortBy = 'created_at',
    sortOrder = 'desc',
    page = 1,
    limit = 10
  } = filters;

  // Calculate range for pagination
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // Build query
  let query = supabase
    .from('equipment')
    .select('*', { count: 'exact' });

  // Apply search filter
  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  // Apply type filter
  if (type && type !== 'all') {
    query = query.eq('type', type);
  }

  // Apply status filter
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  // Apply sorting
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  // Apply pagination
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const totalItems = count || 0;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    data: data as Equipment[],
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

// Get single equipment by ID
export const getEquipmentById = async (id: string): Promise<Equipment> => {
  const { data, error } = await supabase
    .from('equipment')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Equipment;
};

// Create new equipment
export const createEquipment = async (formData: EquipmentFormData): Promise<Equipment> => {
  const { data, error } = await supabase
    .from('equipment')
    .insert([formData])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Equipment;
};

// Update equipment
export const updateEquipment = async (id: string, formData: EquipmentFormData): Promise<Equipment> => {
  const { data, error } = await supabase
    .from('equipment')
    .update(formData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Equipment;
};

// Delete equipment
export const deleteEquipment = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('equipment')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

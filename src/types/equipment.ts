export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  last_cleaned_date: string;
  created_at?: string;
}

export type EquipmentType = 'Machine' | 'Vessel' | 'Tank' | 'Mixer';
export type EquipmentStatus = 'Active' | 'Inactive' | 'Under Maintenance';

export const EQUIPMENT_TYPES: EquipmentType[] = ['Machine', 'Vessel', 'Tank', 'Mixer'];
export const EQUIPMENT_STATUSES: EquipmentStatus[] = ['Active', 'Inactive', 'Under Maintenance'];

export interface PaginationInfo {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface EquipmentResponse {
  data: Equipment[];
  pagination: PaginationInfo;
}

export interface EquipmentFilters {
  search?: string;
  type?: EquipmentType | 'all';
  status?: EquipmentStatus | 'all';
  sortBy?: 'name' | 'type' | 'status' | 'last_cleaned_date';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export type EquipmentFormData = Omit<Equipment, 'id' | 'created_at'>;

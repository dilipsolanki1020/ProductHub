export interface ApiResponse<T> {
  data: T;
  total?: number;
  skip?: number;
  limit?: number;
}

export interface PaginationParams {
  limit: number;
  skip: number;
}

export interface SortParams {
  sortBy: string;
  order: 'asc' | 'desc';
}

export interface AppNotification {
  id: string;
  type: 'product_updated' | 'user_created' | 'low_stock' | 'order_placed' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  link?: string;
}

export type Theme = 'dark' | 'light';

export interface NotificationSettings {
  productUpdates: boolean;
  userCreated: boolean;
  lowStock: boolean;
  orderPlaced: boolean;
}

export interface AppSettings {
  theme: Theme;
  notifications: NotificationSettings;
  dashboardLayout: 'grid' | 'list';
  apiBaseUrl: string;
}

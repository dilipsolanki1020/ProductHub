import { Injectable, signal, computed, effect } from '@angular/core';
import { User } from '../models/user.model';
import { Product, ProductFilters, Category } from '../models/product.model';
import { AppNotification, AppSettings, Theme, NotificationSettings } from '../models/api-response.model';

const STORAGE_KEYS = {
  SETTINGS: 'ph_settings',
  NOTIFICATIONS: 'ph_notifications',
} as const;

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  notifications: {
    productUpdates: true,
    userCreated: true,
    lowStock: true,
    orderPlaced: true,
  },
  dashboardLayout: 'grid',
  apiBaseUrl: 'https://dummyjson.com',
};

@Injectable({ providedIn: 'root' })
export class AppStore {
  // ── Auth ──────────────────────────────────────────────────────────────────
  readonly currentUser = signal<User | null>(null);

  // ── Products ──────────────────────────────────────────────────────────────
  readonly products = signal<Product[]>([]);
  readonly filters  = signal<ProductFilters>({});
  readonly searchText       = signal<string>('');
  readonly selectedCategory = signal<string>('');
  readonly categories       = signal<Category[]>([]);

  // ── UI State ─────────────────────────────────────────────────────────────
  readonly sidebarCollapsed = signal<boolean>(false);
  readonly globalLoading    = signal<number>(0);

  // ── Settings ─────────────────────────────────────────────────────────────
  readonly settings = signal<AppSettings>(this.#loadSettings());
  readonly theme    = computed<Theme>(() => this.settings().theme);

  // ── Notifications ─────────────────────────────────────────────────────────
  readonly notifications = signal<AppNotification[]>(this.#loadNotifications());

  // ── Computed ─────────────────────────────────────────────────────────────
  readonly unreadCount = computed(() =>
    this.notifications().filter(n => !n.read).length
  );

  readonly isLoading = computed(() => this.globalLoading() > 0);

  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  constructor() {
    // Persist theme to DOM
    effect(() => {
      document.documentElement.setAttribute('data-theme', this.theme());
    });

    // Persist settings to localStorage
    effect(() => {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings()));
    });

    // Persist notifications to localStorage
    effect(() => {
      const notifs = this.notifications();
      // Only keep last 50
      const toStore = notifs.slice(-50);
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(toStore));
    });
  }

  // ── Methods ──────────────────────────────────────────────────────────────
  startLoading(): void {
    this.globalLoading.update(n => n + 1);
  }

  stopLoading(): void {
    this.globalLoading.update(n => Math.max(0, n - 1));
  }

  setTheme(theme: Theme): void {
    this.settings.update(s => ({ ...s, theme }));
  }

  toggleTheme(): void {
    this.settings.update(s => ({
      ...s,
      theme: s.theme === 'dark' ? 'light' : 'dark',
    }));
  }

  updateNotificationSettings(notif: Partial<NotificationSettings>): void {
    this.settings.update(s => ({
      ...s,
      notifications: { ...s.notifications, ...notif },
    }));
  }

  addNotification(notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): void {
    const notif: AppNotification = {
      ...notification,
      id: crypto.randomUUID(),
      timestamp: new Date(),
      read: false,
    };
    this.notifications.update(n => [notif, ...n]);
  }

  markNotificationRead(id: string): void {
    this.notifications.update(n =>
      n.map(notif => notif.id === id ? { ...notif, read: true } : notif)
    );
  }

  markAllNotificationsRead(): void {
    this.notifications.update(n => n.map(notif => ({ ...notif, read: true })));
  }

  clearNotifications(): void {
    this.notifications.set([]);
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  resetFilters(): void {
    this.filters.set({});
    this.searchText.set('');
    this.selectedCategory.set('');
  }

  // ── Private ──────────────────────────────────────────────────────────────
  #loadSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
      }
    } catch {
      // ignore parse errors
    }
    return DEFAULT_SETTINGS;
  }

  #loadNotifications(): AppNotification[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (stored) {
        const parsed = JSON.parse(stored) as AppNotification[];
        return parsed.map(n => ({ ...n, timestamp: new Date(n.timestamp) }));
      }
    } catch {
      // ignore
    }
    return this.#generateMockNotifications();
  }

  #generateMockNotifications(): AppNotification[] {
    const now = new Date();
    const minus = (mins: number) => new Date(now.getTime() - mins * 60 * 1000);

    return [
      {
        id: '1',
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: 'iPhone 14 has only 3 units left in stock.',
        timestamp: minus(5),
        read: false,
        link: '/products/1',
      },
      {
        id: '2',
        type: 'user_created',
        title: 'New User Registered',
        message: 'John Doe just created an account.',
        timestamp: minus(15),
        read: false,
        link: '/users/1',
      },
      {
        id: '3',
        type: 'product_updated',
        title: 'Product Updated',
        message: 'MacBook Pro pricing has been updated to $1,299.',
        timestamp: minus(45),
        read: true,
        link: '/products/6',
      },
      {
        id: '4',
        type: 'order_placed',
        title: 'New Order Placed',
        message: 'Order #4521 for Samsung Galaxy has been placed.',
        timestamp: minus(120),
        read: true,
      },
      {
        id: '5',
        type: 'system',
        title: 'System Maintenance',
        message: 'Scheduled maintenance on Sunday at 2 AM UTC.',
        timestamp: minus(180),
        read: true,
      },
    ];
  }
}

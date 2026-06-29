import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppStore } from '../../core/store/app.store';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Customize your ProductHub experience</p>
      </div>
    </div>

    <div class="settings-layout">
      <!-- Appearance -->
      <div class="card settings-card">
        <div class="settings-card-header">
          <div class="settings-icon">🎨</div>
          <div>
            <h3 class="settings-title">Appearance</h3>
            <p class="settings-desc">Customize the look and feel</p>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Theme</span>
            <span class="setting-hint">Switch between dark and light mode</span>
          </div>
          <div class="theme-toggle-group">
            <button
              class="theme-btn"
              [class.active]="store.theme() === 'dark'"
              (click)="store.setTheme('dark')"
              id="theme-dark-btn"
            >🌙 Dark</button>
            <button
              class="theme-btn"
              [class.active]="store.theme() === 'light'"
              (click)="store.setTheme('light')"
              id="theme-light-btn"
            >☀️ Light</button>
          </div>
        </div>
      </div>

      <!-- Notifications -->
      <div class="card settings-card">
        <div class="settings-card-header">
          <div class="settings-icon">🔔</div>
          <div>
            <h3 class="settings-title">Notifications</h3>
            <p class="settings-desc">Control which notifications you receive</p>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Product Updates</span>
            <span class="setting-hint">When a product is created or modified</span>
          </div>
          <label class="toggle" [for]="'toggle-product-updates'">
            <input
              type="checkbox"
              id="toggle-product-updates"
              [checked]="store.settings().notifications.productUpdates"
              (change)="toggleNotif('productUpdates', $event)"
            />
            <span class="toggle-track">
              <span class="toggle-thumb"></span>
            </span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">User Created</span>
            <span class="setting-hint">When a new user registers</span>
          </div>
          <label class="toggle" [for]="'toggle-user-created'">
            <input
              type="checkbox"
              id="toggle-user-created"
              [checked]="store.settings().notifications.userCreated"
              (change)="toggleNotif('userCreated', $event)"
            />
            <span class="toggle-track"><span class="toggle-thumb"></span></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Low Stock Alerts</span>
            <span class="setting-hint">When a product has less than 10 units</span>
          </div>
          <label class="toggle" [for]="'toggle-low-stock'">
            <input
              type="checkbox"
              id="toggle-low-stock"
              [checked]="store.settings().notifications.lowStock"
              (change)="toggleNotif('lowStock', $event)"
            />
            <span class="toggle-track"><span class="toggle-thumb"></span></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Order Placed</span>
            <span class="setting-hint">When a new order is placed</span>
          </div>
          <label class="toggle" [for]="'toggle-order-placed'">
            <input
              type="checkbox"
              id="toggle-order-placed"
              [checked]="store.settings().notifications.orderPlaced"
              (change)="toggleNotif('orderPlaced', $event)"
            />
            <span class="toggle-track"><span class="toggle-thumb"></span></span>
          </label>
        </div>
      </div>

      <!-- About -->
      <div class="card settings-card">
        <div class="settings-card-header">
          <div class="settings-icon">ℹ️</div>
          <div>
            <h3 class="settings-title">About ProductHub</h3>
            <p class="settings-desc">Application information</p>
          </div>
        </div>

        <div class="about-info">
          <div class="about-item">
            <span class="about-label">Version</span>
            <span class="badge badge-primary">1.0.0</span>
          </div>
          <div class="about-item">
            <span class="about-label">Framework</span>
            <span class="about-val">Angular 21</span>
          </div>
          <div class="about-item">
            <span class="about-label">API</span>
            <a href="https://dummyjson.com" target="_blank" rel="noopener" class="about-link">DummyJSON ↗</a>
          </div>
          <div class="about-item">
            <span class="about-label">Theme</span>
            <span class="about-val">{{ store.theme() === 'dark' ? '🌙 Dark' : '☀️ Light' }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;

      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .settings-card {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .settings-card-header {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--color-border);
    }

    .settings-icon {
      width: 44px;
      height: 44px;
      background: var(--color-primary-subtle);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .settings-title { font-size: 1rem; font-weight: 700; }
    .settings-desc { font-size: 0.8rem; color: var(--color-text-muted); margin-top: 2px; }

    .setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 0;
      border-bottom: 1px solid var(--color-border);
      gap: 16px;

      &:last-child { border-bottom: none; }
    }

    .setting-info { display: flex; flex-direction: column; gap: 3px; }
    .setting-label { font-size: 0.875rem; font-weight: 500; color: var(--color-text); }
    .setting-hint { font-size: 0.75rem; color: var(--color-text-muted); }

    .toggle {
      position: relative;
      cursor: pointer;
      flex-shrink: 0;

      input { display: none; }

      &:has(input:checked) .toggle-track { background: var(--color-primary); }
      &:has(input:checked) .toggle-thumb { transform: translateX(20px); }
    }

    .toggle-track {
      display: block;
      width: 44px;
      height: 24px;
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: 12px;
      transition: background var(--transition-base);
      position: relative;
    }

    .toggle-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #fff;
      transition: transform var(--transition-base);
      box-shadow: 0 1px 4px rgba(0,0,0,0.3);
    }

    .theme-toggle-group {
      display: flex;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .theme-btn {
      padding: 8px 16px;
      background: none;
      border: none;
      color: var(--color-text-muted);
      font-size: 0.8rem;
      cursor: pointer;
      transition: all var(--transition-fast);

      &.active {
        background: var(--color-primary);
        color: #fff;
      }

      &:hover:not(.active) { background: var(--color-surface-raised); }
    }

    .about-info { display: flex; flex-direction: column; gap: 14px; }

    .about-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid var(--color-border);
      &:last-child { border-bottom: none; }
    }

    .about-label { font-size: 0.875rem; color: var(--color-text-muted); }
    .about-val { font-size: 0.875rem; font-weight: 500; color: var(--color-text); }
    .about-link { font-size: 0.875rem; color: var(--color-primary); text-decoration: none; &:hover { text-decoration: underline; } }
  `],
})
export class SettingsComponent {
  readonly store = inject(AppStore);

  toggleNotif(key: string, e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    this.store.updateNotificationSettings({ [key]: checked });
  }
}

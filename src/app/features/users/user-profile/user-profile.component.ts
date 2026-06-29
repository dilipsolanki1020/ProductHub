import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    @if (user()) {
      <div class="user-profile">
        <!-- Back -->
        <a routerLink="/users" class="back-link" id="back-to-users">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          Back to Users
        </a>

        <!-- Profile Header -->
        <div class="card profile-header">
          <div class="profile-avatar-wrap">
            <img [src]="user()!.image" [alt]="user()!.firstName" class="profile-avatar"
              (error)="onAvatarError($event)"/>
          </div>
          <div class="profile-info">
            <h1 class="profile-name">{{ user()!.firstName }} {{ user()!.lastName }}</h1>
            @if (user()!.maidenName) {
              <p class="profile-maiden text-muted">née {{ user()!.maidenName }}</p>
            }
            <div class="profile-meta">
              <span class="badge badge-{{ getRoleBadge(user()!.role) }}">{{ user()!.role }}</span>
              <span class="text-muted font-medium">&#64;{{ user()!.username }}</span>
              <span class="profile-meta-sep">·</span>
              <span class="text-muted">{{ user()!.age }} years old</span>
              <span class="profile-meta-sep">·</span>
              <span class="text-muted">{{ user()!.gender | titlecase }}</span>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="tabs">
          @for (tab of tabs; track tab.id) {
            <button
              class="tab-btn"
              [class.active]="activeTab() === tab.id"
              (click)="activeTab.set(tab.id)"
              [id]="'tab-' + tab.id"
            >
              {{ tab.icon }} {{ tab.label }}
            </button>
          }
        </div>

        <!-- Tab Content -->
        @switch (activeTab()) {
          @case ('general') {
            <div class="tab-content card">
              <h3 class="tab-title">General Information</h3>
              <div class="info-grid">
                <div class="info-item"><span class="info-label">Email</span><span class="info-value">{{ user()!.email }}</span></div>
                <div class="info-item"><span class="info-label">Phone</span><span class="info-value">{{ user()!.phone }}</span></div>
                <div class="info-item"><span class="info-label">Username</span><span class="info-value">&#64;{{ user()!.username }}</span></div>
                <div class="info-item"><span class="info-label">Birth Date</span><span class="info-value">{{ user()!.birthDate | date:'mediumDate' }}</span></div>
                <div class="info-item"><span class="info-label">Blood Group</span><span class="info-value">{{ user()!.bloodGroup }}</span></div>
                <div class="info-item"><span class="info-label">Height</span><span class="info-value">{{ user()!.height }} cm</span></div>
                <div class="info-item"><span class="info-label">Weight</span><span class="info-value">{{ user()!.weight }} kg</span></div>
                <div class="info-item"><span class="info-label">Eye Color</span><span class="info-value">{{ user()!.eyeColor }}</span></div>
                <div class="info-item"><span class="info-label">Hair</span><span class="info-value">{{ user()!.hair.color }} {{ user()!.hair.type }}</span></div>
                <div class="info-item"><span class="info-label">University</span><span class="info-value">{{ user()!.university }}</span></div>
              </div>
            </div>
          }
          @case ('address') {
            <div class="tab-content card">
              <h3 class="tab-title">Address</h3>
              <div class="info-grid">
                <div class="info-item full"><span class="info-label">Street</span><span class="info-value">{{ user()!.address.address }}</span></div>
                <div class="info-item"><span class="info-label">City</span><span class="info-value">{{ user()!.address.city }}</span></div>
                <div class="info-item"><span class="info-label">State</span><span class="info-value">{{ user()!.address.state }} ({{ user()!.address.stateCode }})</span></div>
                <div class="info-item"><span class="info-label">Postal Code</span><span class="info-value">{{ user()!.address.postalCode }}</span></div>
                <div class="info-item"><span class="info-label">Country</span><span class="info-value">{{ user()!.address.country }}</span></div>
                <div class="info-item"><span class="info-label">Coordinates</span><span class="info-value">{{ user()!.address.coordinates.lat }}, {{ user()!.address.coordinates.lng }}</span></div>
              </div>
            </div>
          }
          @case ('company') {
            <div class="tab-content card">
              <h3 class="tab-title">Company</h3>
              <div class="info-grid">
                <div class="info-item"><span class="info-label">Company</span><span class="info-value">{{ user()!.company.name }}</span></div>
                <div class="info-item"><span class="info-label">Department</span><span class="info-value">{{ user()!.company.department }}</span></div>
                <div class="info-item"><span class="info-label">Title</span><span class="info-value">{{ user()!.company.title }}</span></div>
                <div class="info-item full"><span class="info-label">Address</span><span class="info-value">{{ user()!.company.address.address }}, {{ user()!.company.address.city }}, {{ user()!.company.address.country }}</span></div>
              </div>
            </div>
          }
          @case ('bank') {
            <div class="tab-content card">
              <h3 class="tab-title">Banking</h3>
              <div class="info-grid">
                <div class="info-item"><span class="info-label">Card Type</span><span class="info-value">{{ user()!.bank.cardType }}</span></div>
                <div class="info-item"><span class="info-label">Card Number</span><span class="info-value">{{ maskCard(user()!.bank.cardNumber) }}</span></div>
                <div class="info-item"><span class="info-label">Expires</span><span class="info-value">{{ user()!.bank.cardExpire }}</span></div>
                <div class="info-item"><span class="info-label">Currency</span><span class="info-value">{{ user()!.bank.currency }}</span></div>
                <div class="info-item full"><span class="info-label">IBAN</span><span class="info-value" style="font-family: monospace; font-size: 0.85rem;">{{ user()!.bank.iban }}</span></div>
              </div>
            </div>
          }
          @case ('crypto') {
            <div class="tab-content card">
              <h3 class="tab-title">Cryptocurrency</h3>
              <div class="info-grid">
                <div class="info-item"><span class="info-label">Coin</span><span class="info-value">{{ user()!.crypto.coin }}</span></div>
                <div class="info-item"><span class="info-label">Network</span><span class="info-value">{{ user()!.crypto.network }}</span></div>
                <div class="info-item full"><span class="info-label">Wallet</span><span class="info-value" style="font-family: monospace; font-size: 0.8rem; word-break: break-all;">{{ user()!.crypto.wallet }}</span></div>
              </div>
            </div>
          }
        }
      </div>
    }
  `,
  styles: [`
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.875rem;
      color: var(--color-text-muted);
      text-decoration: none;
      margin-bottom: 20px;
      transition: color var(--transition-fast);
      &:hover { color: var(--color-primary); }
    }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 24px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .profile-avatar {
      width: 96px;
      height: 96px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid var(--color-border);
      flex-shrink: 0;
    }

    .profile-name { font-size: 1.5rem; font-weight: 800; letter-spacing: -0.02em; }

    .profile-maiden { font-size: 0.875rem; margin-top: 2px; }

    .profile-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 10px;
      flex-wrap: wrap;
    }

    .profile-meta-sep { color: var(--color-text-faint); }

    .tab-content { margin-bottom: 24px; }

    .tab-title {
      font-size: 1rem;
      font-weight: 700;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--color-border);
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;

      &.full { grid-column: 1 / -1; }
    }

    .info-label {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-faint);
    }

    .info-value {
      font-size: 0.9rem;
      color: var(--color-text);
      font-weight: 500;
    }
  `],
})
export class UserProfileComponent implements OnInit {
  readonly #route = inject(ActivatedRoute);

  readonly user      = signal<User | null>(null);
  readonly activeTab = signal('general');

  readonly tabs = [
    { id: 'general', label: 'General',  icon: '👤' },
    { id: 'address', label: 'Address',  icon: '📍' },
    { id: 'company', label: 'Company',  icon: '🏢' },
    { id: 'bank',    label: 'Bank',     icon: '🏦' },
    { id: 'crypto',  label: 'Crypto',   icon: '₿' },
  ];

  ngOnInit(): void {
    const u = this.#route.snapshot.data['user'] as User;
    if (u) this.user.set(u);
  }

  getRoleBadge(role: string): string {
    return { admin: 'danger', moderator: 'warning', user: 'muted' }[role] ?? 'muted';
  }

  maskCard(num: string): string {
    return num.replace(/\d(?=\d{4})/g, '•');
  }

  onAvatarError(e: Event): void {
    const el = e.target as HTMLImageElement;
    const u = this.user();
    if (!u) return;
    el.style.display = 'none';
  }
}

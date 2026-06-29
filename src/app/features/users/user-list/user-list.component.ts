import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';
import { SearchBoxComponent } from '../../../shared/components/search-box/search-box.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule, SearchBoxComponent, PaginationComponent, SkeletonComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Users</h1>
        <p class="page-subtitle">Manage your platform users</p>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="card" style="margin-bottom: 20px; padding: 16px;">
      <div class="toolbar">
        <app-search-box
          placeholder="Search users by name, email…"
          [isSearching]="loading()"
          (search)="onSearch($event)"
          inputId="user-search-input"
        ></app-search-box>
        <div class="toolbar-right">
          <select class="form-control" (change)="onSortChange($event)" id="user-sort-select">
            <option value="">Sort by…</option>
            <option value="firstName-asc">Name: A → Z</option>
            <option value="firstName-desc">Name: Z → A</option>
            <option value="age-asc">Age: Low → High</option>
            <option value="age-desc">Age: High → Low</option>
          </select>
          <select class="form-control" (change)="onRoleFilter($event)" id="user-role-filter">
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="moderator">Moderator</option>
            <option value="user">User</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card" style="padding: 0; overflow: hidden;">
      @if (loading()) {
        <app-skeleton variant="table" [rows]="10"></app-skeleton>
      } @else if (filteredUsers().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">👥</div>
          <div class="empty-title">No users found</div>
          <p class="empty-message">Try adjusting your filters.</p>
        </div>
      } @else {
        <div class="scroll-x">
          <table class="data-table" role="grid">
            <thead>
              <tr>
                <th id="col-user">User</th>
                <th id="col-email">Email</th>
                <th id="col-phone">Phone</th>
                <th id="col-role">Role</th>
                <th id="col-age">Age</th>
                <th id="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (user of pagedUsers(); track user.id) {
                <tr class="table-row" [routerLink]="['/users', user.id]">
                  <td>
                    <div class="user-cell">
                      @if (user.image) {
                        <img [src]="user.image" [alt]="user.firstName" class="avatar avatar-md" loading="lazy"
                          (error)="onAvatarError($event, user)"/>
                      } @else {
                        <div class="avatar avatar-md avatar-placeholder">
                          {{ user.firstName[0] }}{{ user.lastName[0] }}
                        </div>
                      }
                      <div>
                        <div class="user-name">{{ user.firstName }} {{ user.lastName }}</div>
                        <div class="user-username">&#64;{{ user.username }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="text-muted">{{ user.email }}</td>
                  <td class="text-muted">{{ user.phone }}</td>
                  <td>
                    <span class="badge badge-{{ getRoleBadge(user.role) }}">{{ user.role }}</span>
                  </td>
                  <td class="text-muted">{{ user.age }}</td>
                  <td>
                    <a [routerLink]="['/users', user.id]" class="btn btn-ghost btn-sm" [id]="'view-user-' + user.id">
                      View Profile
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <app-pagination
            [currentPage]="currentPage()"
            [pageSize]="pageSize"
            [total]="totalCount()"
            (pageChange)="onPageChange($event)"
          ></app-pagination>
        </div>
      }
    </div>
  `,
  styles: [`
    .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .toolbar-right {
      display: flex;
      gap: 8px;
      margin-left: auto;
      flex-wrap: wrap;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;

      th {
        padding: 12px 16px;
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--color-text-muted);
        border-bottom: 1px solid var(--color-border);
        text-align: left;
        background: var(--color-surface);
        white-space: nowrap;
      }

      td {
        padding: 14px 16px;
        border-bottom: 1px solid var(--color-border);
        font-size: 0.875rem;
        vertical-align: middle;
      }

      tbody tr.table-row {
        cursor: pointer;
        transition: background var(--transition-fast);
        &:hover { background: var(--color-surface-raised); }
        &:last-child td { border-bottom: none; }
      }
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      border-radius: 50%;
      object-fit: cover;
      flex-shrink: 0;
    }

    .avatar-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      background: var(--color-primary-subtle);
      color: var(--color-primary);
    }

    .user-name { font-size: 0.875rem; font-weight: 600; color: var(--color-text); }
    .user-username { font-size: 0.72rem; color: var(--color-text-faint); }

    .table-footer {
      display: flex;
      justify-content: flex-end;
      padding: 14px 16px;
      border-top: 1px solid var(--color-border);
    }
  `],
})
export class UserListComponent implements OnInit {
  readonly #userSvc = inject(UserService);

  readonly loading     = signal(true);
  readonly users       = signal<User[]>([]);
  readonly searchQuery = signal('');
  readonly roleFilter  = signal('');
  readonly sortKey     = signal('');
  readonly currentPage = signal(1);
  readonly totalCount  = signal(0);

  readonly pageSize = 20;

  readonly filteredUsers = computed(() => {
    let u = [...this.users()];

    if (this.roleFilter()) {
      u = u.filter(user => user.role === this.roleFilter());
    }

    if (this.sortKey()) {
      const [key, dir] = this.sortKey().split('-');
      u = u.sort((a, b) => {
        const av = (a as any)[key];
        const bv = (b as any)[key];
        if (typeof av === 'string') return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        return dir === 'asc' ? av - bv : bv - av;
      });
    }

    return u;
  });

  readonly pagedUsers = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredUsers().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    const q = this.searchQuery();
    const obs = q ? this.#userSvc.search(q, 100) : this.#userSvc.getAll(100);
    obs.subscribe({
      next: res => {
        this.users.set(res.users);
        this.totalCount.set(res.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(q: string): void {
    this.searchQuery.set(q);
    this.currentPage.set(1);
    this.loadUsers();
  }

  onSortChange(e: Event): void { this.sortKey.set((e.target as HTMLSelectElement).value); }

  onRoleFilter(e: Event): void {
    this.roleFilter.set((e.target as HTMLSelectElement).value);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void { this.currentPage.set(page); }

  getRoleBadge(role: string): string {
    return { admin: 'danger', moderator: 'warning', user: 'muted' }[role] ?? 'muted';
  }

  onAvatarError(e: Event, user: User): void {
    const el = e.target as HTMLImageElement;
    el.style.display = 'none';
  }
}

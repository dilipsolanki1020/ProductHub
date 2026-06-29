import { Component, inject, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { ToastComponent } from '../../shared/components/toast/toast.component';
import { GlobalSearchComponent } from '../../features/global-search/global-search.component';
import { AppStore } from '../../core/store/app.store';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SidebarComponent,
    HeaderComponent,
    ToastComponent,
    GlobalSearchComponent,
  ],
  template: `
    <div class="app-shell" [class.sidebar-collapsed]="store.sidebarCollapsed()">
      <!-- Sidebar -->
      <app-sidebar></app-sidebar>

      <!-- Main Content Area -->
      <div class="main-area">
        <app-header></app-header>
        <main class="main-content" id="main-content" role="main">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>

    <!-- Toast Notifications -->
    <app-toast></app-toast>

    <!-- Global Search Overlay -->
    <app-global-search [show]="showGlobalSearch" (closed)="showGlobalSearch = false"></app-global-search>
  `,
  styles: [`
    .app-shell {
      display: flex;
      min-height: 100vh;
      background: var(--color-bg);
      transition: all var(--transition-base);
    }

    .main-area {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .main-content {
      flex: 1;
      padding: 28px;
      overflow-y: auto;
      overflow-x: hidden;
    }

    @media (max-width: 768px) {
      .main-content { padding: 16px; }
    }
  `],
})
export class ShellComponent implements OnInit {
  readonly store = inject(AppStore);
  showGlobalSearch = false;

  ngOnInit(): void {
    // Auto-collapse sidebar on smaller screens
    if (window.innerWidth < 1024) {
      this.store.sidebarCollapsed.set(true);
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      this.showGlobalSearch = !this.showGlobalSearch;
    }
    if (e.key === 'Escape' && this.showGlobalSearch) {
      this.showGlobalSearch = false;
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth < 1024 && !this.store.sidebarCollapsed()) {
      this.store.sidebarCollapsed.set(true);
    }
  }
}

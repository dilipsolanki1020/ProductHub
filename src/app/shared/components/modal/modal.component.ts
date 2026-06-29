import { Component, input, output, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="onBackdropClick($event)" role="dialog" aria-modal="true" [attr.aria-label]="title()">
        <div class="modal-container modal-{{ size() }}" (click)="$event.stopPropagation()">
          @if (title()) {
            <div class="modal-header">
              <h3 class="modal-title">{{ title() }}</h3>
              <button
                class="modal-close"
                (click)="close.emit()"
                aria-label="Close modal"
                id="modal-close-btn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6 6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          }
          <div class="modal-body">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(6px);
      z-index: var(--z-modal-backdrop);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      animation: backdropIn 0.2s ease;
    }

    .modal-container {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      animation: modalIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

      &.modal-sm  { max-width: 420px; }
      &.modal-md  { max-width: 560px; }
      &.modal-lg  { max-width: 760px; }
      &.modal-xl  { max-width: 960px; }
      &.modal-full{ max-width: 100%; margin: 16px; }
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px 16px;
      border-bottom: 1px solid var(--color-border);
    }

    .modal-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--color-text);
    }

    .modal-close {
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      color: var(--color-text-muted);
      cursor: pointer;
      padding: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);

      &:hover {
        background: var(--color-danger-subtle);
        border-color: rgba(239, 68, 68, 0.2);
        color: var(--color-danger);
      }
    }

    .modal-body { padding: 24px; }
  `],
})
export class ModalComponent {
  open  = input.required<boolean>();
  title = input<string>('');
  size  = input<'sm' | 'md' | 'lg' | 'xl' | 'full'>('md');
  closeOnBackdrop = input<boolean>(true);

  close = output<void>();

  @HostListener('document:keydown.escape')
  onEscKey(): void {
    if (this.open()) this.close.emit();
  }

  onBackdropClick(e: Event): void {
    if (this.closeOnBackdrop()) this.close.emit();
  }
}

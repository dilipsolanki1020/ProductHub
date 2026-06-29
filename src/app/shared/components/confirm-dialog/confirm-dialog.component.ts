import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  template: `
    <app-modal [open]="open()" [title]="title()" size="sm" (close)="onCancel()">
      <div class="confirm-body">
        <div class="confirm-icon" [class]="danger() ? 'danger' : 'warning'">
          @if (danger()) {
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/>
            </svg>
          } @else {
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/>
            </svg>
          }
        </div>
        <p class="confirm-message">{{ message() }}</p>
        <div class="confirm-actions">
          <button
            class="btn btn-secondary"
            (click)="onCancel()"
            id="confirm-cancel-btn"
            type="button"
          >{{ cancelLabel() }}</button>
          <button
            class="btn"
            [class]="danger() ? 'btn-danger' : 'btn-primary'"
            (click)="onConfirm()"
            id="confirm-accept-btn"
            type="button"
          >{{ confirmLabel() }}</button>
        </div>
      </div>
    </app-modal>
  `,
  styles: [`
    .confirm-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 16px;
    }

    .confirm-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      &.danger {
        background: var(--color-danger-subtle);
        color: var(--color-danger);
        border: 1px solid rgba(239, 68, 68, 0.2);
      }

      &.warning {
        background: var(--color-warning-subtle);
        color: var(--color-warning);
        border: 1px solid rgba(245, 158, 11, 0.2);
      }
    }

    .confirm-message {
      color: var(--color-text);
      font-size: 0.9375rem;
      line-height: 1.5;
      max-width: 280px;
    }

    .confirm-actions {
      display: flex;
      gap: 10px;
      width: 100%;
      justify-content: center;
      margin-top: 8px;
    }
  `],
})
export class ConfirmDialogComponent {
  open         = input.required<boolean>();
  title        = input<string>('Confirm Action');
  message      = input<string>('Are you sure you want to proceed?');
  confirmLabel = input<string>('Confirm');
  cancelLabel  = input<string>('Cancel');
  danger       = input<boolean>(false);

  confirmed  = output<void>();
  cancelled  = output<void>();

  onConfirm(): void { this.confirmed.emit(); }
  onCancel(): void  { this.cancelled.emit(); }
}

import {
  Component,
  input,
  output,
  signal,
  OnInit,
  OnDestroy,
  ElementRef,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-search-box',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-box" [class.searching]="isSearching()">
      <span class="search-icon" aria-hidden="true">
        @if (isSearching()) {
          <span class="spinner" aria-label="Searching..."></span>
        } @else {
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        }
      </span>
      <input
        #searchInput
        type="search"
        class="search-input"
        [placeholder]="placeholder()"
        [(ngModel)]="searchValue"
        (ngModelChange)="onInputChange($event)"
        (keydown.escape)="clearSearch()"
        [id]="inputId()"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        aria-label="Search"
      />
      @if (searchValue) {
        <button
          class="clear-btn"
          (click)="clearSearch()"
          type="button"
          aria-label="Clear search"
          id="search-clear-btn"
        >✕</button>
      }
    </div>
  `,
  styles: [`
    .search-box {
      position: relative;
      display: flex;
      align-items: center;

      &.searching .search-input {
        padding-right: 36px;
      }
    }

    .search-icon {
      position: absolute;
      left: 12px;
      color: var(--color-text-faint);
      display: flex;
      align-items: center;
      pointer-events: none;
      z-index: 1;
    }

    .spinner {
      width: 15px;
      height: 15px;
      border: 2px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      display: block;
    }

    .search-input {
      width: 100%;
      padding: 9px 36px 9px 38px;
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      color: var(--color-text);
      font-size: 0.875rem;
      font-family: inherit;
      transition: border-color var(--transition-fast), box-shadow var(--transition-fast);

      &::placeholder { color: var(--color-text-faint); }

      &:focus {
        outline: none;
        border-color: var(--color-primary);
        box-shadow: 0 0 0 3px var(--color-primary-glow);
      }

      &::-webkit-search-cancel-button { display: none; }
    }

    .clear-btn {
      position: absolute;
      right: 10px;
      background: none;
      border: none;
      color: var(--color-text-faint);
      cursor: pointer;
      font-size: 0.7rem;
      padding: 4px 6px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      transition: color var(--transition-fast), background var(--transition-fast);

      &:hover {
        color: var(--color-text);
        background: var(--color-surface-hover);
      }
    }
  `],
})
export class SearchBoxComponent implements OnInit, OnDestroy {
  placeholder = input<string>('Search…');
  debounce    = input<number>(300);
  inputId     = input<string>('search-input');
  isSearching = input<boolean>(false);

  search = output<string>();

  searchValue = '';
  readonly #subject = new Subject<string>();
  readonly #destroy = new Subject<void>();

  ngOnInit(): void {
    this.#subject.pipe(
      debounceTime(this.debounce()),
      distinctUntilChanged(),
      takeUntil(this.#destroy),
    ).subscribe(value => this.search.emit(value));
  }

  ngOnDestroy(): void {
    this.#destroy.next();
    this.#destroy.complete();
  }

  onInputChange(value: string): void {
    this.#subject.next(value);
  }

  clearSearch(): void {
    this.searchValue = '';
    this.#subject.next('');
    this.search.emit('');
  }
}

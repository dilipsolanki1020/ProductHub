import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'filter', standalone: true, pure: false })
export class FilterPipe implements PipeTransform {
  transform<T extends Record<string, any>>(
    items: T[],
    query: string,
    keys: string[]
  ): T[] {
    if (!query || !items?.length) return items;

    const lq = query.toLowerCase().trim();

    return items.filter(item =>
      keys.some(key => {
        const val = key.split('.').reduce((o, k) => o?.[k], item as any);
        return String(val ?? '').toLowerCase().includes(lq);
      })
    );
  }
}

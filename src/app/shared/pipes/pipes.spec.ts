import { CurrencyFormatPipe } from './currency-format.pipe';
import { FilterPipe } from './filter.pipe';

describe('Pipes', () => {
  describe('CurrencyFormatPipe', () => {
    let pipe: CurrencyFormatPipe;

    beforeEach(() => {
      pipe = new CurrencyFormatPipe();
    });

    it('should format null/undefined as em-dash', () => {
      expect(pipe.transform(null)).toBe('—');
      expect(pipe.transform(undefined)).toBe('—');
    });

    it('should format numbers to USD format by default', () => {
      const formatted = pipe.transform(1234.56).replace(/\u00a0/g, ' '); // normalize non-breaking spaces
      expect(formatted).toContain('$1,234.56');
    });

    it('should format numbers with specific currency and locale', () => {
      const formatted = pipe.transform(1234.56, 'EUR', 'de-DE').replace(/\u00a0/g, ' ');
      // expect German format: 1.234,56 € or € 1.234,56 depending on node/browser environment
      expect(formatted).toContain('1.234,56');
    });
  });

  describe('FilterPipe', () => {
    let pipe: FilterPipe;
    const testItems = [
      { id: 1, name: 'Apple iPhone', category: 'smartphones', details: { brand: 'Apple' } },
      { id: 2, name: 'Samsung Galaxy', category: 'smartphones', details: { brand: 'Samsung' } },
      { id: 3, name: 'MacBook Pro', category: 'laptops', details: { brand: 'Apple' } },
    ];

    beforeEach(() => {
      pipe = new FilterPipe();
    });

    it('should return original list if query is empty', () => {
      expect(pipe.transform(testItems, '', ['name'])).toEqual(testItems);
      expect(pipe.transform(testItems, null as any, ['name'])).toEqual(testItems);
    });

    it('should filter items by a top-level key', () => {
      const result = pipe.transform(testItems, 'samsung', ['name']);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(2);
    });

    it('should filter items by nested properties (dot-notation)', () => {
      const result = pipe.transform(testItems, 'Apple', ['details.brand']);
      expect(result.length).toBe(2);
      expect(result.map(i => i.id)).toEqual([1, 3]);
    });

    it('should perform case-insensitive and whitespace trimmed matching', () => {
      const result = pipe.transform(testItems, '  IPHONE  ', ['name']);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(1);
    });
  });
});

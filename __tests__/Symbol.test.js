import Symbol from '../src/js/Symbol';

describe('Symbol Class', () => {
  beforeEach(() => {
    Symbol.clearCache();
  });

  describe('Constructor', () => {
    it('should create a symbol with valid name', () => {
      const symbol = new Symbol('7');
      expect(symbol.name).toBe('7');
      expect(symbol.img).toBeDefined();
    });

    it('should throw error for invalid symbol name', () => {
      expect(() => {
        new Symbol('InvalidSymbol');
      }).toThrow('Invalid symbol');
    });

    it('should create random symbol if no name provided', () => {
      const symbol = new Symbol();
      expect(Symbol.symbols).toContain(symbol.name);
    });
  });

  describe('Symbol.random()', () => {
    it('should return a valid symbol', () => {
      const symbol = Symbol.random();
      expect(Symbol.symbols).toContain(symbol);
    });

    it('should return different symbols on multiple calls (statistically)', () => {
      const symbols = new Set();
      for (let i = 0; i < 50; i++) {
        symbols.add(Symbol.random());
      }
      expect(symbols.size).toBeGreaterThan(1);
    });
  });

  describe('Symbol.symbols (getter)', () => {
    it('should return array of valid symbol names', () => {
      const symbols = Symbol.symbols;
      expect(Array.isArray(symbols)).toBe(true);
      expect(symbols.length).toBeGreaterThan(0);
      expect(symbols).toContain('7');
      expect(symbols).toContain('Cherry');
    });

    it('should contain all expected symbols', () => {
      const expected = ['7', '3xBAR', 'BAR', '2xBAR', 'Cherry', 'rsz_dollar', 'rsz_char'];
      const symbols = Symbol.symbols;
      expected.forEach((symbol) => {
        expect(symbols).toContain(symbol);
      });
    });
  });

  describe('Symbol.preload()', () => {
    it('should preload all symbols without throwing', () => {
      expect(() => {
        Symbol.preload();
      }).not.toThrow();
    });

    it('should populate cache with all symbols', () => {
      Symbol.preload();
      const symbols = Symbol.symbols;
      symbols.forEach((name) => {
        expect(() => {
          new Symbol(name);
        }).not.toThrow();
      });
    });
  });

  describe('Symbol.clearCache()', () => {
    it('should clear the image cache', () => {
      const symbol1 = new Symbol('7');
      Symbol.clearCache();
      const symbol2 = new Symbol('7');
      expect(symbol1.img).not.toBe(symbol2.img);
    });
  });

  describe('Image caching (singleton pattern)', () => {
    it('should reuse cached images for same symbol', () => {
      const symbol1 = new Symbol('7');
      const symbol2 = new Symbol('7');
      // Both should reference cache, cloned nodes should be independent
      expect(symbol1.img.alt).toBe(symbol2.img.alt);
    });

    it('should have unique image for each symbol type', () => {
      const symbol7 = new Symbol('7');
      const symbolCherry = new Symbol('Cherry');
      expect(symbol7.img.alt).not.toBe(symbolCherry.img.alt);
    });
  });
});

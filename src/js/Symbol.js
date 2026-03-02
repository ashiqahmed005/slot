/**
 * Symbol class manages slot machine symbols with image caching.
 * Implements singleton pattern for image caching to optimize memory.
 */
const SYMBOL_CACHE = {};
const VALID_SYMBOLS = ['7', '3xBAR', 'BAR', '2xBAR', 'Cherry', 'rsz_dollar', 'rsz_char'];

export default class Symbol {
  /**
   * Creates a Symbol instance with cached image.
   * @param {string} [name=random] - Symbol name; must exist in VALID_SYMBOLS
   * @throws {Error} If symbol name is invalid
   */
  constructor(name = Symbol.random()) {
    if (!VALID_SYMBOLS.includes(name)) {
      throw new Error(
        `Invalid symbol: "${name}". Must be one of: ${VALID_SYMBOLS.join(', ')}`
      );
    }
    this.name = name;
    this.img = this._getOrCreateImage(name);
  }

  /**
   * Gets cached image or creates new one (private).
   * @private
   */
  _getOrCreateImage(name) {
    if (SYMBOL_CACHE[name]) {
      return SYMBOL_CACHE[name].cloneNode();
    }
    const img = new Image();
    img.alt = name;
    try {
      img.src = require(`../assets/symbols/${name}.png`);
    } catch (error) {
      console.error(`Failed to load symbol image: ${name}`, error);
      img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22%3E%3C/svg%3E';
    }
    SYMBOL_CACHE[name] = img;
    return img;
  }

  static preload() {
    VALID_SYMBOLS.forEach(symbol => {
      try {
        new Symbol(symbol);
      } catch (error) {
        console.warn(`Failed to preload symbol: ${symbol}`, error);
      }
    });
  }

  static get symbols() {
    return VALID_SYMBOLS;
  }

  static random() {
    const index = Math.floor(Math.random() * VALID_SYMBOLS.length);
    return VALID_SYMBOLS[index];
  }

  static clearCache() {
    Object.keys(SYMBOL_CACHE).forEach(key => {
      delete SYMBOL_CACHE[key];
    });
  }
}

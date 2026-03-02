/**
 * Reel class represents a single reel with symbols that spin.
 * Manages DOM manipulation and Web Animations API for spinning effect.
 */
import Symbol from './Symbol.js';

// Animation configuration constants
const ANIMATION_CONFIG = {
  BLUR_STRENGTH: 2,
  BASE_DURATION: 2000, // ms
  TIMEOUT_MULTIPLIER: 3,
  SYMBOL_CYCLE: 10,
  VISIBLE_SYMBOLS: 3,
};

export default class Reel {
  /**
   * Creates a Reel instance.
   * @param {HTMLElement} reelContainer - DOM element to attach reel to
   * @param {number} idx - Reel index (0=left, 1=middle, 2=right)
   * @param {string[]} initialSymbols - Initial symbol names to display
   */
  constructor(reelContainer, idx, initialSymbols) {
    this.reelContainer = reelContainer;
    this.idx = idx;
    this.isAnimating = false;

    this.symbolContainer = document.createElement('div');
    this.symbolContainer.classList.add('icons');
    this.reelContainer.appendChild(this.symbolContainer);

    this.animation = this._createAnimation();
    this._renderInitialSymbols(initialSymbols);
  }

  /**
   * Gets animation speed factor based on reel position.
   * Right reels spin slower for visual effect.
   * @private
   * @returns {number} Speed factor (>= 1)
   */
  get _speedFactor() {
    return 1 + Math.pow(this.idx / 2, 2);
  }

  /**
   * Creates the Web Animations API animation for spinning.
   * @private
   * @returns {Animation} Configured animation
   */
  _createAnimation() {
    const factor = this._speedFactor;
    const translatePercent = (factor * ANIMATION_CONFIG.SYMBOL_CYCLE / (ANIMATION_CONFIG.VISIBLE_SYMBOLS + factor * ANIMATION_CONFIG.SYMBOL_CYCLE)) * 100;

    const animation = this.symbolContainer.animate([
      { transform: 'none', filter: 'blur(0)' },
      { filter: `blur(${ANIMATION_CONFIG.BLUR_STRENGTH}px)`, offset: 0.5 },
      { transform: `translateY(-${translatePercent}%)`, filter: 'blur(0)' },
    ], {
      duration: factor * ANIMATION_CONFIG.BASE_DURATION,
      easing: 'ease-in-out',
    });
    animation.cancel();
    return animation;
  }

  /**
   * Renders initial symbols into the reel.
   * @private
   */
  _renderInitialSymbols(initialSymbols) {
    initialSymbols.forEach((symbolName) => {
      const symbol = new Symbol(symbolName);
      this.symbolContainer.appendChild(symbol.img);
    });
  }

  /**
   * Appends additional symbols for the spinning animation.
   * @param {string[]} currentSymbols - Current display symbols
   * @param {string[]} nextSymbols - Next symbols to show after spin
   */
  renderSymbols(currentSymbols, nextSymbols) {
    const fragment = document.createDocumentFragment();
    const factor = this._speedFactor;
    const factorFloor = Math.floor(factor);
    const totalSymbols = ANIMATION_CONFIG.VISIBLE_SYMBOLS + factorFloor * ANIMATION_CONFIG.SYMBOL_CYCLE;
    const nextSymbolStart = factorFloor * ANIMATION_CONFIG.SYMBOL_CYCLE - 2;

    for (let i = ANIMATION_CONFIG.VISIBLE_SYMBOLS; i < totalSymbols; i++) {
      const symbolIndex = i - ANIMATION_CONFIG.VISIBLE_SYMBOLS;
      const symbolName = i >= nextSymbolStart
        ? nextSymbols[symbolIndex % nextSymbols.length]
        : currentSymbols[symbolIndex % currentSymbols.length];
      
      const symbol = new Symbol(symbolName);
      fragment.appendChild(symbol.img);
    }

    this.symbolContainer.appendChild(fragment);
  }

  /**
   * Executes the spinning animation.
   * @returns {Promise} Resolves when animation completes
   */
  spin() {
    if (this.isAnimating) {
      return Promise.resolve();
    }

    this.isAnimating = true;

    const factor = this._speedFactor;
    const animationPromise = new Promise(resolve => {
      this.animation.onfinish = () => resolve();
      this.animation.oncancel = () => resolve();
    });
    const timeoutPromise = new Promise(resolve => 
      setTimeout(resolve, factor * ANIMATION_CONFIG.TIMEOUT_MULTIPLIER * 1000)
    );

    try {
      this.animation.play();
    } catch (error) {
      console.error('Failed to play animation:', error);
      this.isAnimating = false;
      return Promise.resolve();
    }

    return Promise.race([animationPromise, timeoutPromise])
      .then(() => this._cleanupAnimation())
      .finally(() => { this.isAnimating = false; });
  }

  /**
   * Finishes animation and removes old symbols.
   * @private
   */
  _cleanupAnimation() {
    if (this.animation.playState !== 'finished') {
      try {
        this.animation.finish();
      } catch (error) {
        console.warn('Failed to finish animation:', error);
      }
    }

    const removeCount = this.symbolContainer.children.length - ANIMATION_CONFIG.VISIBLE_SYMBOLS;
    for (let i = 0; i < removeCount; i++) {
      this.symbolContainer.firstChild?.remove();
    }
  }
}


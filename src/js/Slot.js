/**
 * Slot Machine Main Controller
 * Orchestrates game state, reel management, and reward calculations.
 * 
 * Architecture:
 * - Manages 3 Reel instances for spinning
 * - Calculates rewards using Reward class
 * - Tracks player balance and game state
 */
import Reel from './Reel.js';
import Symbol from './Symbol.js';
import Reward from './Reward.js';

// Game configuration constants
const GAME_CONFIG = {
  STARTING_CREDITS: 100,
  SPIN_COST: 1,
  PAYLINES: 3,
  SYMBOLS_PER_REEL: 3,
  AUTOPLAY_DELAY: 200, // ms between spins in autoplay
};

/**
 * Initial symbol matrix - displayed when game starts.
 * Format: [reel][row] = symbol name
 */
const INITIAL_SYMBOLS = [
  ['7', 'Cherry', '3xBAR'],
  ['Cherry', '3xBAR', 'Cherry'],
  ['Cherry', 'Cherry', '3xBAR'],
];

export default class Slot {
  /**
   * Initializes the slot machine game.
   * @param {HTMLElement} domElement - Main game container
   * @param {Object} [config={}] - Configuration options
   * @param {boolean} [config.inverted] - Reverse spin direction
   * @param {boolean} [config.debug] - Show debug output
   * @throws {Error} If required DOM elements not found
   */
  constructor(domElement, config = {}) {
    if (!domElement) {
      throw new Error('Slot container element required');
    }

    // Initialize symbols (must run before creating Reels)
    Symbol.preload();

    // Game state
    this.isSpinning = false;
    this.currentSymbols = this._deepCopyMatrix(INITIAL_SYMBOLS);
    this.nextSymbols = this._generateRandomSymbols();

    // DOM elements
    this._initDOMElements(domElement);

    // Configuration
    if (config.inverted) {
      this.container.classList.add('inverted');
    }

    // Debug mode
    if (config.debug) {
      this._setupDebugger();
    }

    this.logger('Game initialized successfully');
  }

  /**
   * Initializes and caches DOM element references.
   * @private
   */
  _initDOMElements(domElement) {
    this.container = domElement;

    this.jackpot = document.getElementById('jackpot');
    if (!this.jackpot) throw new Error('Jackpot element (#jackpot) not found');

    this.spinButton = document.getElementById('spin');
    if (!this.spinButton) throw new Error('Spin button (#spin) not found');
    this.spinButton.addEventListener('click', () => this.spin());

    this.autoPlayCheckbox = document.getElementById('autoplay');
    this.balanceInput = document.getElementById('balance');
    if (!this.balanceInput) throw new Error('Balance input (#balance) not found');
    this.balanceInput.value = GAME_CONFIG.STARTING_CREDITS;

    // Create Reel instances from DOM
    this.reels = Array.from(this.container.getElementsByClassName('reel')).map(
      (reelEl, idx) => new Reel(reelEl, idx, this.currentSymbols[idx])
    );

    if (this.reels.length !== GAME_CONFIG.PAYLINES) {
      throw new Error(`Expected ${GAME_CONFIG.PAYLINES} reels, found ${this.reels.length}`);
    }
  }

  /**
   * Sets up debug output textarea.
   * @private
   */
  _setupDebugger() {
    this.payTableDiv = document.getElementById('pay-table');
    if (!this.payTableDiv) return;

    const debugContainer = document.createElement('div');
    debugContainer.classList.add('debug');
    debugContainer.style.marginTop = '10px';

    this.debuggerArea = document.createElement('textarea');
    this.debuggerArea.cols = 30;
    this.debuggerArea.rows = 4;
    this.debuggerArea.readOnly = true;
    this.debuggerArea.style.fontFamily = 'monospace';
    this.debuggerArea.style.fontSize = '12px';

    debugContainer.appendChild(this.debuggerArea);
    this.payTableDiv.appendChild(debugContainer);
  }

  /**
   * Logs debug messages to debugger area if enabled.
   * @private
   */
  logger(message) {
    if (this.debuggerArea) {
      const timestamp = new Date().toLocaleTimeString();
      this.debuggerArea.textContent += `[${timestamp}] ${message}\n`;
      this.debuggerArea.scrollTop = this.debuggerArea.scrollHeight;
    }
  }

  /**
   * Generates random 3x3 symbol matrix.
   * @private
   */
  _generateRandomSymbols() {
    return Array(GAME_CONFIG.PAYLINES).fill(null).map(() =>
      Array(GAME_CONFIG.SYMBOLS_PER_REEL).fill(null).map(() => Symbol.random())
    );
  }

  /**
   * Deep copies a 2D array (symbol matrix).
   * @private
   */
  _deepCopyMatrix(matrix) {
    return matrix.map(row => [...row]);
  }

  /**
   * Gets a column from the symbol matrix (represents one payline).
   * @private
   */
  _getPayline(matrix, lineIndex) {
    return matrix.map(reel => reel[lineIndex]);
  }

  /**
   * Counts symbols in a payline.
   * Returns array matching Symbol.symbols order.
   * @private
   */
  _countSymbols(payline) {
    const counts = [];
    Symbol.symbols.forEach(symbol => {
      counts.push(payline.filter(s => s === symbol).length);
    });
    return counts;
  }

  /**
   * Initiates a spin. Deducts credits, triggers animations, calculates rewards.
   * @returns {Promise} Resolves when spin animation completes
   */
  spin() {
    // Guard: prevent concurrent spins or when out of balance
    const balance = parseInt(this.balanceInput.value);
    if (this.isSpinning || balance <= 0) {
      this.spinButton.disabled = true;
      return Promise.resolve();
    }

    this.isSpinning = true;
    this._onSpinStart();

    // Swap symbol matrices (current becomes visible, next is animated in)
    this.currentSymbols = this._deepCopyMatrix(this.nextSymbols);
    this.nextSymbols = this._generateRandomSymbols();

    // Render new symbols and animate all reels in parallel
    const spinPromises = this.reels.map(reel => {
      reel.renderSymbols(this.currentSymbols[reel.idx], this.nextSymbols[reel.idx]);
      return reel.spin();
    });

    return Promise.all(spinPromises)
      .then(() => this._onSpinEnd())
      .catch(error => this.logger(`Spin error: ${error.message}`))
      .finally(() => { this.isSpinning = false; });
  }

  /**
   * Handles spin start: disable button, deduct credits, clear highlights.
   * @private
   */
  _onSpinStart() {
    this.spinButton.disabled = true;
    const newBalance = Math.max(0, parseInt(this.balanceInput.value) - GAME_CONFIG.SPIN_COST);
    this.balanceInput.value = newBalance;
    Reward.clearHighlights();
    this.logger(`Spin started. Balance: ${newBalance}`);
  }

  /**
   * Handles spin end: calculates rewards, updates balance, checks game over.
   * @private
   */
  _onSpinEnd() {
    this.spinButton.disabled = false;

    // Calculate rewards for all three paylines
    const rewards = this._calculateRewards();
    const totalReward = rewards.reduce((sum, r) => sum + r.amount, 0);

    // Update balance
    let newBalance = parseInt(this.balanceInput.value) + totalReward;
    this.balanceInput.value = newBalance;

    // Highlight winning paylines
    rewards.forEach((reward, idx) => {
      if (reward.amount > 0) {
        Reward.highlight(idx + 1);
      }
    });

    this.logger(`Spin ended. Rewards: [${rewards.map(r => r.amount).join(', ')}]. Balance: ${newBalance}`);

    // Check game over condition
    if (newBalance <= 0) {
      this._onGameOver();
      return;
    }

    // Auto-play if enabled
    if (this.autoPlayCheckbox?.checked) {
      this.logger('Auto-playing next spin...');
      setTimeout(() => this.spin(), GAME_CONFIG.AUTOPLAY_DELAY);
    }
  }

  /**
   * Calculates rewards for all paylines.
   * @private
   * @returns {Array} Array of reward objects [{amount, lineNumber}, ...]
   */
  _calculateRewards() {
    const rewards = [];
    for (let lineIdx = 0; lineIdx < GAME_CONFIG.PAYLINES; lineIdx++) {
      const payline = this._getPayline(this.nextSymbols, lineIdx);
      const symbolCounts = this._countSymbols(payline);
      const rewardCalculator = new Reward(symbolCounts, lineIdx + 1);
      const amount = rewardCalculator.rewardCalculation();
      rewards.push({ lineNumber: lineIdx + 1, amount });
    }
    return rewards;
  }

  /**
   * Handles game over state.
   * @private
   */
  _onGameOver() {
    this.spinButton.disabled = true;
    this.jackpot.textContent = '🎰 Game Over';
    this.jackpot.classList.add('game-over');
    this.logger('GAME OVER - Balance depleted');
  }
}

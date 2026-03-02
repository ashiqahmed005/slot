/**
 * Reward class calculates and displays slot machine payouts.
 * Single source of truth for all winning combinations via PAY_TABLE.
 */

// Reward amounts for different combinations
const REWARD_AMOUNTS = {
  SEVEN_THREE: 150,
  THREE_BAR_THREE: 50,
  TWO_BAR_THREE: 20,
  BAR_THREE: 10,
  BAR_ONE: 5,
  CHERRY_SEVEN_COMBO: 75,
};

// Cherry rewards vary by payline (left=1, middle=2, right=3)
const CHERRY_REWARDS = { 1: 2000, 2: 1000, 3: 4000 };

/**
 * Pay table - single source of truth for all winning combinations.
 * This is the configuration that determines all payouts.
 * @type {Array<{symbols: string[], count: string|number, line: string, amount: number}>}
 */
const PAY_TABLE = [
  { symbols: ['7'], count: '3', line: 'Any', amount: REWARD_AMOUNTS.SEVEN_THREE },
  { symbols: ['3xBAR'], count: '3', line: 'Any', amount: REWARD_AMOUNTS.THREE_BAR_THREE },
  { symbols: ['2xBAR'], count: '3', line: 'Any', amount: REWARD_AMOUNTS.TWO_BAR_THREE },
  { symbols: ['BAR'], count: '3', line: 'Any', amount: REWARD_AMOUNTS.BAR_THREE },
  { symbols: ['BAR'], count: '1', line: 'Any', amount: REWARD_AMOUNTS.BAR_ONE },
  { symbols: ['Cherry'], count: '3', line: '1', amount: CHERRY_REWARDS[1] },
  { symbols: ['Cherry'], count: '3', line: '2', amount: CHERRY_REWARDS[2] },
  { symbols: ['Cherry'], count: '3', line: '3', amount: CHERRY_REWARDS[3] },
  { symbols: ['Cherry', '7'], count: 'Combo', line: 'Any', amount: REWARD_AMOUNTS.CHERRY_SEVEN_COMBO },
];

/**
 * Symbol order for matching (must align with Symbol.symbols array).
 * Index order: [7, 3xBAR, BAR, 2xBAR, Cherry]
 * This determines how matchResult array is indexed.
 */
const SYMBOL_ORDER = ['7', '3xBAR', 'BAR', '2xBAR', 'Cherry'];

export default class Reward {
  /**
   * Creates a Reward calculator for a specific payline.
   * @param {number[]} matchData - Array of symbol counts [7s, 3xBARs, BARs, 2xBARs, Cherries]
   * @param {number} lineNumber - Payline number (1=top, 2=middle, 3=bottom)
   */
  constructor(matchData, lineNumber) {
    this.matchData = matchData;
    this.lineNumber = lineNumber;
  }

  /**
   * Calculates reward amount for this payline.
   * @returns {number} Reward amount in credits
   */
  rewardCalculation() {
    // Index mapping: [7s=0, 3xBARs=1, BARs=2, 2xBARs=3, Cherries=4]
    const [sevens, threeBars, bars, twoBars, cherries] = this.matchData;

    // Three of a kind checks (highest priority)
    if (cherries === 3) return CHERRY_REWARDS[this.lineNumber];
    if (twoBars === 3) return REWARD_AMOUNTS.TWO_BAR_THREE;
    if (bars === 3) return REWARD_AMOUNTS.BAR_THREE;
    if (threeBars === 3) return REWARD_AMOUNTS.THREE_BAR_THREE;
    if (sevens === 3) return REWARD_AMOUNTS.SEVEN_THREE;

    // Cherry + 7 combo (if both present but not three of a kind)
    if (cherries > 0 && cherries < 3 && sevens > 0 && sevens < 3) {
      if (bars === 1) {
        return REWARD_AMOUNTS.CHERRY_SEVEN_COMBO + REWARD_AMOUNTS.BAR_ONE;
      }
      return REWARD_AMOUNTS.CHERRY_SEVEN_COMBO;
    }

    // Single BAR anywhere
    if (bars > 0 && bars < 3) return REWARD_AMOUNTS.BAR_ONE;

    return 0;
  }

  /**
   * Gets the pay table configuration.
   * @returns {Array} Array of payable combinations
   */
  static get payTable() {
    return PAY_TABLE;
  }

  /**
   * Renders pay table into DOM.
   * @param {HTMLElement} tableBody - tbody element to populate
   */
  static renderPayTable(tableBody) {
    if (!tableBody) {
      console.warn('Pay table body element not found');
      return;
    }

    tableBody.innerHTML = '';

    PAY_TABLE.forEach(entry => {
      const row = document.createElement('tr');

      // Symbols column
      const symbolsCell = document.createElement('td');
      entry.symbols.forEach(symbolName => {
        const img = document.createElement('img');
        img.alt = symbolName;
        img.height = 32;
        img.width = 32;
        try {
          img.src = require(`../assets/symbols/${symbolName}.png`);
        } catch (error) {
          console.warn(`Failed to load symbol image for ${symbolName}:`, error);
        }
        symbolsCell.appendChild(img);
      });
      row.appendChild(symbolsCell);

      // Count column
      const countCell = document.createElement('td');
      countCell.textContent = entry.count;
      row.appendChild(countCell);

      // Line column
      const lineCell = document.createElement('td');
      lineCell.textContent = entry.line;
      row.appendChild(lineCell);

      // Amount column
      const amountCell = document.createElement('td');
      amountCell.textContent = entry.amount;
      row.appendChild(amountCell);

      tableBody.appendChild(row);
    });
  }

  /**
   * Highlights winning symbols on a payline with red background.
   * @param {number} lineNumber - Payline to highlight (1-3)
   */
  static highlight(lineNumber) {
    const reelsContainer = document.getElementById('reels');
    if (!reelsContainer) {
      console.warn('Reels container not found');
      return;
    }

    const reels = reelsContainer.getElementsByClassName('icons');
    const lineIndex = lineNumber - 1; // Convert 1-based to 0-based

    for (let reel of reels) {
      const symbol = reel.childNodes[lineIndex];
      if (symbol) {
        symbol.style.background = 'red';
      }
    }
  }

  /**
   * Clears all highlight colors from symbols.
   */
  static clearHighlights() {
    const reelsContainer = document.getElementById('reels');
    if (!reelsContainer) return;

    const reels = reelsContainer.getElementsByClassName('icons');
    for (let reel of reels) {
      for (let child of reel.childNodes) {
        child.style.background = '';
      }
    }
  }
}


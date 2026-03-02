# Copilot Instructions for Slot Machine Game

## Project Overview
A vanilla JavaScript slot machine game with 3 reels, symbols, and a reward system. Built with Webpack, Babel, and CSS animations. The app runs in the browser with no backend dependencies.

## Architecture

### Component Hierarchy
- **Slot** (main controller): Orchestrates the game state, manages 3 Reel instances, handles spin logic and win calculations
  - **Reel** (3 instances): Renders individual reel with DOM animations, manages symbol cycling and spin timing
    - **Symbol**: Wraps symbol images (cached), handles preloading and random symbol selection
  - **Reward**: Calculates winnings based on symbol matches across 3 paylines (vertical columns)

### Data Flow
1. `index.js` creates a Slot instance bound to `#slot` DOM element
2. Slot constructor initializes 3 Reel objects from `.reel` elements in HTML
3. User clicks spin button → Slot.spin() method:
   - Swaps currentSymbols ↔ nextSymbols
   - Calls Reel.renderSymbols() to append new symbols to DOM
   - Triggers Reel.spin() animations in parallel with Promise.all()
   - After all reels finish: onSpinEnd() calculates rewards for 3 paylines
4. Reward.rewardCalculation() checks PAY_TABLE matches, Reward.highlight() marks winning payline

### Symbol System
- Symbols: `['7', '3xBAR', 'BAR', '2xBAR', 'Cherry', 'rsz_dollar', 'rsz_char']`
- Each symbol has a PNG file in `src/assets/symbols/{name}.png`
- Symbol class uses file-loader to require images; Symbol.preload() caches all images at startup
- currentSymbols and nextSymbols are 3x3 matrices (3 reels × 3 visible rows per reel)

### Reward Logic (Reward.js)
- PAY_TABLE is the single source of truth for all winning combinations
- Rewards are checked per payline (column): top (1), middle (2), bottom (3)
- Cherry on line 1 = 2000 credits; line 2 = 1000; line 3 = 4000
- Cherry + 7 combo = 75 credits (if Cherry and 7 both present, regardless of 3-match)
- rewardCalculation() uses match array format: [sevenCount, 3xBARCount, BARCount, 2xBARCount, cherryCount]

## Build & Development

### Key Commands
- `npm start`: Runs webpack-dev-server on `http://localhost:8080` with auto-reload
- `npm run build`: Production build to `/dist` folder
- `npm run deploy`: Deploys `/dist` to GitHub Pages (requires gh-pages setup)

### Webpack Config
- Entry: `src/js/index.js` + `src/css/style.css`
- Loaders: babel-loader (JS), style-loader+css-loader (CSS), file-loader (images)
- Plugins: HtmlWebpackPlugin (injects bundle into HTML), CleanWebpackPlugin (cleans dist/)
- Dev server serves from `/dist`

## Conventions

### Class Structure
- Use ES6 classes with constructors that bind to DOM elements
- Export classes as default exports
- Static methods for shared utilities (Symbol.preload(), Symbol.random(), Reward.highlight())

### DOM Binding Pattern
- Classes accept domElement or container as first constructor parameter
- Use `getElementsByClassName()` or `getElementById()` to find child elements
- Append created elements to containers using `appendChild()` or `appendFragment()`

### CSS Classes
- Reel adds class `.icons` to symbol container div
- Slot adds class `.inverted` to main container if config.inverted=true (reverses spin direction)
- Reward.highlight() adds inline background:red style to matched symbols

### Animation Pattern (Reel.js)
- Uses Web Animations API (element.animate())
- Animation runs translateY transform with blur effect
- Spin timing: factor = (1 + (idx/2)²), duration = factor × 2000ms (longer for right reels)
- Uses Promise.race() to handle animation finish or timeout (factor × 3000ms fallback)

## Testing & Debugging
- No automated tests; manual testing in browser
- Debugger div with textarea outputs debug info (see Slot constructor)
- Symbol.random() and Reward.rewardCalculation() are pure functions—easy to test in isolation
- Use Chrome DevTools to inspect DOM during spin animations

## Common Tasks

### Adding a New Symbol
1. Add PNG file to `src/assets/symbols/{symbolName}.png`
2. Add name string to Symbol.symbols getter in Symbol.js
3. Update PAY_TABLE in Reward.js with new winning combinations
4. Update HTML pay table display in index.html

### Adjusting Reward Values
- Edit the `reward` object and `cherryRewardByLine` in Reward.js
- Update PAY_TABLE with new amounts
- Update HTML pay table to match (lines 40–70 in index.html)

### Modifying Spin Timing
- Edit Reel.factor getter to change relative reel speeds
- Edit duration formula in Reel.animate() call
- Edit timeout multiplier in spin() Promise.race()

### Changing Payline Logic
- Modify getCol() in Slot.js to select different rows/columns for paylines
- Update matchResult() if new matching logic needed
- Add/remove Reward.highlight() calls in onSpinEnd() for different paylines

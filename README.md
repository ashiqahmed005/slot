# Slot Machine Game

A professional vanilla JavaScript slot machine game featuring 3 reels, dynamic pay table generation, Web Animations API, and comprehensive E2E testing with Cypress.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Build Status](https://img.shields.io/badge/build-passing-brightgreen)

## Features

✨ **Game Mechanics**
- 3 reels with 7 unique symbols (7, 3xBAR, BAR, 2xBAR, Cherry, Dollar, Character)
- 3 paylines (top, middle, bottom) for winning combinations
- Smooth Web Animations API with blur effects
- Dynamic reward calculation based on PAY_TABLE
- Real-time balance updates and win highlighting
- Autoplay mode with configurable delays

✨ **Professional Code Quality**
- Enterprise-grade architecture with separation of concerns
- Comprehensive JSDoc documentation
- Private method naming conventions with underscores
- Centralized GAME_CONFIG and constants
- Proper error handling and logging
- Immutable data patterns (deep copy for symbol matrices)

✨ **Testing & Quality Assurance**
- 80+ E2E tests with Cypress covering all game features
- Jest unit tests for individual components
- ESLint + Prettier for code consistency
- Pre-commit hooks with Husky
- GitHub Actions CI/CD pipeline
- Code coverage reporting (80%+ target)

✨ **User Experience**
- Responsive Bootstrap-based UI design
- Professional card-based layout
- Readonly balance display with real-time updates
- Toggle pay table for space efficiency
- Keyboard-accessible controls
- Game-over state with visual feedback

✨ **Developer Experience**
- Hot module reloading during development
- Webpack bundling with Babel transpilation
- Custom Cypress commands for testing
- Debug mode with detailed logging
- Well-organized file structure

## Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/slot.git
cd slot

# Install dependencies
npm install
```

### Development

```bash
# Start dev server with hot reload (opens browser automatically)
npm start

# Watch mode for development
npm run watch

# Build for production
npm run build
```

Visit `http://localhost:8080` in your browser.

### Testing

```bash
# Run E2E tests interactively (requires dev server running)
npm run test:e2e:open

# Run E2E tests headless
npm run test:e2e

# Run unit tests
npm run test:unit

# Run unit tests with coverage
npm run test:unit:coverage

# Lint code
npm run lint

# Format code
npm run format
```

### Deployment

```bash
# Deploy to GitHub Pages
npm run deploy
```

## Project Structure

```
slot/
├── src/
│   ├── js/
│   │   ├── index.js          # Entry point
│   │   ├── Slot.js           # Main game controller
│   │   ├── Reel.js           # Individual reel animations
│   │   ├── Reward.js         # Win calculation & pay table
│   │   └── Symbol.js         # Symbol management & caching
│   ├── css/
│   │   └── style.css         # Game styling
│   ├── assets/
│   │   └── symbols/          # Symbol PNG images
│   └── index.html            # Game template
├── cypress/
│   ├── e2e/
│   │   └── slot-game.cy.js   # E2E test suite
│   └── support/
│       └── e2e.js            # Custom Cypress commands
├── __tests__/
│   ├── Symbol.test.js        # Symbol unit tests
│   ├── Reward.test.js        # Reward unit tests
│   └── Reel.test.js          # Reel unit tests
├── .github/
│   ├── workflows/            # GitHub Actions CI/CD
│   └── copilot-instructions.md
├── cypress.config.js         # Cypress configuration
├── webpack.config.js         # Webpack bundler config
├── .eslintrc.js             # ESLint rules
├── .prettierrc               # Prettier formatting
├── jest.config.js           # Jest testing config
└── package.json             # Dependencies & scripts
```

## Architecture

### Component Hierarchy

```
Slot (Main Controller)
├── Reel #1 → Symbol instances
├── Reel #2 → Symbol instances
├── Reel #3 → Symbol instances
└── Reward (Win Calculator)
```

### Data Flow

1. User clicks SPIN button
2. `Slot.spin()` swaps symbol matrices
3. `Reel.renderSymbols()` appends symbols to DOM
4. `Reel.spin()` animates reels in parallel
5. `Reward.rewardCalculation()` checks all 3 paylines
6. `Reward.highlight()` marks winning symbols
7. Balance updated + autoplay timer triggered

### Symbol System

- **Cache**: Singleton pattern for image optimization (prevent duplicate Image objects)
- **Validation**: VALID_SYMBOLS array ensures only valid symbols are used
- **Preload**: Symbol.preload() called on game startup

### Reward Logic (PAY_TABLE)

Single source of truth for all winning combinations:

| Symbols | Count | Line | Reward |
|---------|-------|------|--------|
| 7 | 3 | Any | 150 |
| 3xBAR | 3 | Any | 50 |
| 2xBAR | 3 | Any | 20 |
| BAR | 3 | Any | 10 |
| BAR | 1 | Any | 5 |
| Cherry | 3 | 1 (Top) | 2000 |
| Cherry | 3 | 2 (Mid) | 1000 |
| Cherry | 3 | 3 (Bot) | 4000 |
| Cherry + 7 | Combo | Any | 75 |

## API Reference

### Slot Class

**Constructor**
```javascript
new Slot(domElement, config = {})
```

**Config Options**
```javascript
{
  startingCredits: 10000,      // Initial balance
  spinCost: 100,               // Credits per spin
  paylines: 3,                 // Number of paylines
  autoplayDelay: 2000,         // ms between auto-spins
  inverted: false,             // Reverse spin direction
  debug: false                 // Enable debug textarea
}
```

**Public Methods**
```javascript
slot.spin()          // Initiate a spin
```

### Reward Class

**Static Methods**
```javascript
Reward.renderPayTable(tableBody)    // Populate pay table DOM
Reward.highlight(lineNumber)        // Highlight winning payline (1-3)
Reward.clearHighlights()            // Remove all highlights
```

**Instance Methods**
```javascript
new Reward(matchData, lineNumber).rewardCalculation()
// Returns: number (credit reward amount)
```

### Reel Class

**Public Methods**
```javascript
reel.renderSymbols(symbols)  // Render symbols for animation
reel.spin()                  // Execute spin animation
```

### Symbol Class

**Static Methods**
```javascript
Symbol.preload()             // Preload all symbols
Symbol.random()              // Get random symbol name
Symbol.clearCache()          // Clear image cache
```

**Instance Properties**
```javascript
symbol.name                  // Symbol identifier string
symbol.img                   // Cached Image DOM element
```

## Testing

### E2E Tests (Cypress)

80+ integration tests covering:
- Game initialization
- Spin mechanics and timing
- Win detection and highlighting
- Balance calculations
- Game-over states
- Autoplay functionality
- UI responsiveness

**Run tests** (ensure `npm start` is running):
```bash
npm run test:e2e:open    # Interactive
npm run test:e2e         # Headless
```

### Unit Tests (Jest)

Component tests for:
- Symbol caching and validation
- Reward calculations for all combinations
- Reel animation timing
- Balance state management

**Run tests**:
```bash
npm run test:unit                # Run tests
npm run test:unit:coverage       # With coverage report
npm run test:unit -- --watch     # Watch mode
```

## Code Quality

### ESLint + Prettier

Automatic code formatting and linting:

```bash
npm run lint              # Check for linting issues
npm run lint:fix          # Auto-fix linting issues
npm run format            # Format all code with Prettier
```

Configuration files:
- `.eslintrc.js` - ESLint rules
- `.prettierrc` - Prettier formatting options

### Pre-commit Hooks

Husky automatically runs before every commit:
- Lint staged files
- Format code
- Run unit tests
- Prevent commits with issues

## Performance

### Bundle Size
- Unminified: ~504 KB (includes webpack dev server)
- Minified: ~150 KB (production build)
- Gzipped: ~45 KB

### Animations
- Reel 1 (left): 2000ms
- Reel 2 (middle): 3000ms
- Reel 3 (right): 4000ms
- Blur effect during spin
- GPU-accelerated with translateY transform

### Image Caching
- Symbol.SYMBOL_CACHE singleton prevents duplicate Image objects
- Images loaded once, cloned for reuse
- Fallback SVG if image fails to load

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Requires ES6 support (transpiled via Babel for older browsers)

## Development Workflow

### Before Committing

```bash
# Lint and format code
npm run lint:fix && npm run format

# Run unit tests
npm run test:unit

# Manually test in browser
npm start
# Visit http://localhost:8080
```

### CI/CD Pipeline

GitHub Actions automatically:
1. Runs ESLint on all commits
2. Runs unit tests
3. Builds production bundle
4. Runs E2E tests (on PR)
5. Publishes coverage reports

View workflows in `.github/workflows/`

## Configuration

### Game Settings (src/js/Slot.js)

```javascript
const GAME_CONFIG = {
  STARTING_CREDITS: 10000,
  SPIN_COST: 100,
  PAYLINES: 3,
  SYMBOLS_PER_REEL: 7,
  AUTOPLAY_DELAY: 2000,
};
```

### Animation Timing (src/js/Reel.js)

```javascript
const ANIMATION_CONFIG = {
  BASE_DURATION: 2000,      // ms for first reel
  DURATION_INCREMENT: 1000, // ms per reel
  BLUR_INTENSITY: 20,       // px blur amount
  TIMEOUT_MULTIPLIER: 1.5,  // fallback timeout multiplier
};
```

### Reward Configuration (src/js/Reward.js)

Edit `REWARD_AMOUNTS` and `CHERRY_REWARDS` objects to adjust payout values.
Update `PAY_TABLE` array to add new winning combinations.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make changes and run tests: `npm run test:unit`
4. Commit with husky pre-commit hooks: `git commit -m "feat: description"`
5. Push and open a Pull Request

Code must pass:
- ESLint linting
- Prettier formatting
- All unit tests
- All E2E tests

## Troubleshooting

**Issue: "Compiled successfully" but page shows nothing**
- Clear browser cache: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Win)
- Check console for JS errors
- Ensure dev server is running on port 8080

**Issue: E2E tests fail with "element not found"**
- Ensure dev server is running: `npm start`
- Check that webpack compiled successfully
- Increase timeout in `cypress.config.js`

**Issue: Animation feels slow or janky**
- Check browser performance in DevTools (Perf tab)
- Close other tabs to free memory
- Try on latest Chrome/Firefox

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and breaking changes.

## License

MIT License - see [LICENSE](LICENSE) file for details

## Author

Ashiq — Developed with enterprise-grade code quality standards

## Support

For issues and questions:
- Open a GitHub issue
- Check existing issues/discussions
- Review documentation in `E2E_TESTING.md` and `.github/copilot-instructions.md`

---

**Happy spinning! 🎰**

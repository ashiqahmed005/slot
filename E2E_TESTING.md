# End-to-End Testing Guide

## Cypress E2E Tests

Comprehensive E2E tests for the slot machine game have been added using Cypress. This setup tests all critical game functionality.

### Installation

```bash
npm install cypress --save-dev
```

### Running Tests

**Interactive Mode (Recommended for Development)**
```bash
npm run test:e2e:open
```
This opens the Cypress Test Runner where you can see tests run in real-time.

**Headless Mode (CI/CD)**
```bash
npm run test:e2e
```
Runs all tests in the terminal without opening a browser.

### Test Coverage

The test suite covers the following areas:

#### 1. **Game Initialization** ✓
- Game loads with correct initial state (10000 balance, 0 jackpot)
- Three reels are displayed
- Pay table renders dynamically
- All symbol images load correctly

#### 2. **Spin Functionality** ✓
- Spin button triggers animation
- Spin cost (100 credits) is deducted from balance
- Concurrent spins are prevented (spin button disabled during animation)
- Reel symbols update after each spin

#### 3. **Win Detection & Highlighting** ✓
- Winning paylines are highlighted with red background
- Highlights are cleared on the next spin
- Jackpot display updates when wins occur

#### 4. **Balance Management** ✓
- Winnings are added to player balance
- Balance doesn't go negative
- Win calculations are correct based on pay table

#### 5. **Game Over State** ✓
- Spin button disables when balance reaches zero
- Game-over styling is applied (red text)
- Player cannot spin without sufficient balance

#### 6. **Autoplay Feature** ✓
- Autoplay checkbox is functional
- Auto-spins occur with correct timing delays
- Autoplay respects balance constraints

#### 7. **Pay Table Display** ✓
- Pay table is hidden by default
- Toggle button shows/hides pay table
- Pay table displays correct symbols and reward amounts
- All rows render with symbol images

#### 8. **UI Responsiveness** ✓
- All three reels remain visible on all screen sizes
- Button controls are accessible and labeled
- Balance input field is readonly

### Test Configuration

**File**: `cypress.config.js`
- Base URL: `http://localhost:8080`
- Viewport: 1280x720
- Command timeout: 5 seconds
- Test pattern: `cypress/e2e/**/*.cy.js`

### Custom Cypress Commands

Custom commands in `cypress/support/e2e.js`:
- `cy.waitForSpinComplete()` - Wait for spin animation
- `cy.performSpin()` - Click spin and wait for completion
- `cy.getBalance()` - Get current player balance
- `cy.getJackpot()` - Get current jackpot amount

### Running Tests Before Committing

```bash
# 1. Start dev server in one terminal
npm start

# 2. In another terminal, run tests
npm run test:e2e
```

### CI/CD Integration

For GitHub Actions or other CI/CD systems:

```yaml
- name: Run E2E Tests
  run: |
    npm start &
    sleep 5
    npm run test:e2e
```

### Troubleshooting

**Tests fail with "element not found"**
- Ensure dev server is running on `http://localhost:8080`
- Check that webpack compilation succeeded

**Animation timeout errors**
- Longest animation is ~6 seconds; timeout is set to 8 seconds
- Adjust timeout in `cypress.config.js` if needed

**Balance not updating**
- Tests may run faster than DOM updates
- Increase `defaultCommandTimeout` in config if flaky

### Best Practices

1. ✓ Always start dev server before running tests
2. ✓ Run tests in headless mode for CI/CD
3. ✓ Use `npm run test:e2e:open` for debugging test failures
4. ✓ Tests are deterministic - results depend on random reel outcomes
5. ✓ Some tests have longer timeouts (60s) for game-over testing due to random outcomes

### Test Data

Tests use the existing game configuration:
- Starting balance: 10,000 credits
- Spin cost: 100 credits per spin
- Win amounts: Vary by symbol combination (PAY_TABLE)
- Animation duration: 2-6 seconds depending on reel position

### Future Enhancements

- Add visual regression testing with Cypress plugins
- Add performance benchmarks for spin animations
- Add accessibility testing (a11y)
- Add keyboard shortcut testing
- Add sound/mute toggle testing (if audio is added)

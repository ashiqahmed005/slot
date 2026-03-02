// Cypress support file for common utilities and commands
// Place any common test utilities here

/**
 * Custom command to wait for a spin to complete
 */
Cypress.Commands.add('waitForSpinComplete', () => {
  cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
});

/**
 * Custom command to perform a spin and wait for completion
 */
Cypress.Commands.add('performSpin', () => {
  cy.get('button.spin-btn').click();
  cy.waitForSpinComplete();
});

/**
 * Custom command to get current balance
 */
Cypress.Commands.add('getBalance', () => {
  return cy.get('#balance').then(($el) => {
    return parseInt($el.val());
  });
});

/**
 * Custom command to get current jackpot
 */
Cypress.Commands.add('getJackpot', () => {
  return cy.get('#jackpot').then(($el) => {
    return parseInt($el.text());
  });
});

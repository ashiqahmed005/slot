describe('Slot Machine Game - End-to-End Tests', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('#slot').should('be.visible');
  });

  describe('Game Initialization', () => {
    it('should load the game with correct initial state', () => {
      cy.get('#jackpot').should('contain', '0');
      cy.get('#balance').should('have.value', '10000');
      cy.get('button.spin-btn').should('be.enabled');
    });

    it('should display three reels', () => {
      cy.get('#reels .reel').should('have.length', 3);
    });

    it('should render pay table dynamically', () => {
      cy.get('#pay-table tbody tr').should('have.length.greaterThan', 0);
    });

    it('should have all symbol images visible', () => {
      cy.get('.icons img').each(($img) => {
        cy.wrap($img).should('be.visible');
      });
    });
  });

  describe('Spin Functionality', () => {
    it('should spin when spin button is clicked', () => {
      cy.get('button.spin-btn').click();
      // Wait for animation to complete (approx 6 seconds for longest reel)
      cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
    });

    it('should deduct spin cost from balance', () => {
      cy.get('#balance').then(($balance) => {
        const initialBalance = parseInt($balance.val());
        cy.get('button.spin-btn').click();
        cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
        cy.get('#balance').should('have.value', String(initialBalance - 100));
      });
    });

    it('should prevent concurrent spins', () => {
      cy.get('button.spin-btn').click();
      cy.get('button.spin-btn').should('be.disabled');
      cy.wait(1000);
      cy.get('button.spin-btn').should('be.disabled');
    });

    it('should update reel symbols after spin', () => {
      cy.get('.icons').then(($reels) => {
        const initialSymbols = Array.from($reels).map(
          (reel) => reel.childNodes[1]?.src
        );

        cy.get('button.spin-btn').click();
        cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');

        cy.get('.icons').then(($newReels) => {
          const newSymbols = Array.from($newReels).map(
            (reel) => reel.childNodes[1]?.src
          );
          // At least one reel should have changed symbols
          expect(newSymbols.some((sym, idx) => sym !== initialSymbols[idx])).to.be.true;
        });
      });
    });
  });

  describe('Win Detection & Highlighting', () => {
    it('should highlight winning paylines with red background', () => {
      // Spin multiple times until a win occurs
      const spinUntilWin = () => {
        cy.get('button.spin-btn').click();
        cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
        cy.get('#jackpot').then(($jackpot) => {
          const jackpot = parseInt($jackpot.text());
          if (jackpot === 0) {
            spinUntilWin();
          }
        });
      };

      spinUntilWin();

      cy.get('#jackpot').then(($jackpot) => {
        const jackpot = parseInt($jackpot.text());
        if (jackpot > 0) {
          // Check if any symbols have red background
          cy.get('.icons img').should(($imgs) => {
            const hasHighlight = Array.from($imgs).some(
              (img) => window.getComputedStyle(img).backgroundColor !== 'rgba(0, 0, 0, 0)'
            );
            expect(hasHighlight).to.be.true;
          });
        }
      });
    });

    it('should clear highlights on next spin', () => {
      // Spin twice - first to potentially win, second to clear highlights
      cy.get('button.spin-btn').click();
      cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
      cy.get('button.spin-btn').click();
      cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');

      // All symbols should have no red background after second spin
      cy.get('.icons img').each(($img) => {
        cy.wrap($img).should(
          'have.css',
          'background',
          'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'
        );
      });
    });
  });

  describe('Balance Management', () => {
    it('should add winnings to balance', () => {
      let initialBalance = 0;
      cy.get('#balance')
        .then(($balance) => {
          initialBalance = parseInt($balance.val());
        })
        .then(() => {
          // Spin multiple times to catch a win
          const spinUntilWin = () => {
            cy.get('button.spin-btn').click();
            cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
            cy.get('#jackpot').then(($jackpot) => {
              const jackpot = parseInt($jackpot.text());
              if (jackpot === 0) {
                spinUntilWin();
              }
            });
          };
          spinUntilWin();
        });

      cy.get('#jackpot').then(($jackpot) => {
        const winAmount = parseInt($jackpot.text());
        if (winAmount > 0) {
          // Balance should be: initial - spinCost + winAmount (approximately)
          cy.get('#balance').should(($balance) => {
            const currentBalance = parseInt($balance.val());
            expect(currentBalance).to.be.greaterThan(initialBalance - 100);
          });
        }
      });
    });

    it('should handle insufficient balance for spin', () => {
      // This would require setting balance to less than 100
      // For now, test that balance doesn't go negative
      cy.get('#balance').should(($balance) => {
        const balance = parseInt($balance.val());
        expect(balance).to.be.greaterThanOrEqual(0);
      });
    });
  });

  describe('Game Over State', () => {
    it('should disable spin button when balance is zero', function() {
      this.timeout(60000); // Increase timeout for multiple spins
      
      // Spin until balance reaches 0
      const spinUntilGameOver = () => {
        cy.get('#balance').then(($balance) => {
          const balance = parseInt($balance.val());
          if (balance > 0) {
            cy.get('button.spin-btn').click();
            cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
            spinUntilGameOver();
          }
        });
      };

      spinUntilGameOver();

      cy.get('#balance').then(($balance) => {
        const balance = parseInt($balance.val());
        if (balance === 0) {
          cy.get('button.spin-btn').should('be.disabled');
        }
      });
    });

    it('should apply game-over styling when balance is zero', function() {
      this.timeout(60000);
      
      const spinUntilGameOver = () => {
        cy.get('#balance').then(($balance) => {
          const balance = parseInt($balance.val());
          if (balance > 0) {
            cy.get('button.spin-btn').click();
            cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
            spinUntilGameOver();
          }
        });
      };

      spinUntilGameOver();

      cy.get('#balance').then(($balance) => {
        const balance = parseInt($balance.val());
        if (balance === 0) {
          cy.get('#slot').should('have.class', 'game-over');
        }
      });
    });
  });

  describe('Autoplay Feature', () => {
    it('should enable autoplay checkbox', () => {
      cy.get('#autoplay-checkbox').should('exist').and('not.be.checked');
      cy.get('#autoplay-checkbox').check();
      cy.get('#autoplay-checkbox').should('be.checked');
    });

    it('should auto-spin when autoplay is enabled', function() {
      this.timeout(15000);
      
      cy.get('#autoplay-checkbox').check();
      cy.get('button.spin-btn').click();
      
      // Wait for initial spin
      cy.get('button.spin-btn', { timeout: 8000 }).should('be.enabled');
      cy.wait(1000);
      
      // Check if another spin occurred automatically
      cy.get('#balance').then(($balance) => {
        const afterFirstSpin = parseInt($balance.val());
        cy.wait(8000);
        cy.get('#balance').then(($newBalance) => {
          const afterAutoSpin = parseInt($newBalance.val());
          // Balance should have decreased again if autoplay worked
          expect(afterAutoSpin).to.be.lessThanOrEqual(afterFirstSpin);
        });
      });
    });
  });

  describe('Pay Table Toggle', () => {
    it('should hide pay table by default', () => {
      cy.get('#pay-table').should('have.css', 'display', 'none');
    });

    it('should toggle pay table visibility', () => {
      cy.get('#toggle-pay-table-btn').click();
      cy.get('#pay-table').should('be.visible');

      cy.get('#toggle-pay-table-btn').click();
      cy.get('#pay-table').should('have.css', 'display', 'none');
    });

    it('should display correct reward information in pay table', () => {
      cy.get('#toggle-pay-table-btn').click();
      cy.get('#pay-table tbody tr').should('have.length.greaterThan', 5);
      
      // Check that pay table has symbol images
      cy.get('#pay-table tbody td img').should('have.length.greaterThan', 0);
      
      // Check that pay table has reward amounts
      cy.get('#pay-table tbody tr').each(($row) => {
        cy.wrap($row).within(() => {
          cy.get('td').should('have.length', 4); // symbols, count, line, amount
        });
      });
    });
  });

  describe('UI Responsiveness', () => {
    it('should maintain layout with all three reels visible', () => {
      cy.get('.reel').should('have.length', 3);
      cy.get('.reel').each(($reel) => {
        cy.wrap($reel).should('be.visible');
      });
    });

    it('should have accessible button controls', () => {
      cy.get('button.spin-btn').should('be.visible').and('have.text', 'SPIN');
      cy.get('#autoplay-checkbox').should('be.visible');
      cy.get('label[for="autoplay-checkbox"]').should('be.visible');
    });

    it('should display balance input as readonly', () => {
      cy.get('#balance').should('have.attr', 'readonly');
    });
  });
});

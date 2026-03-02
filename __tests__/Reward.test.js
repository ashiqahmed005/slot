import Reward from '../src/js/Reward';

describe('Reward Class', () => {
  describe('rewardCalculation()', () => {
    it('should return 150 for three 7s', () => {
      const matchData = [3, 0, 0, 0, 0]; // [7s, 3xBARs, BARs, 2xBARs, Cherries]
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(150);
    });

    it('should return 50 for three 3xBARs', () => {
      const matchData = [0, 3, 0, 0, 0];
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(50);
    });

    it('should return 20 for three 2xBARs', () => {
      const matchData = [0, 0, 0, 3, 0];
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(20);
    });

    it('should return 10 for three BARs', () => {
      const matchData = [0, 0, 3, 0, 0];
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(10);
    });

    it('should return 5 for single BAR', () => {
      const matchData = [0, 0, 1, 0, 0];
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(5);
    });

    it('should return 2000 for three Cherries on line 1', () => {
      const matchData = [0, 0, 0, 0, 3];
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(2000);
    });

    it('should return 1000 for three Cherries on line 2', () => {
      const matchData = [0, 0, 0, 0, 3];
      const reward = new Reward(matchData, 2).rewardCalculation();
      expect(reward).toBe(1000);
    });

    it('should return 4000 for three Cherries on line 3', () => {
      const matchData = [0, 0, 0, 0, 3];
      const reward = new Reward(matchData, 3).rewardCalculation();
      expect(reward).toBe(4000);
    });

    it('should return 75 for Cherry + 7 combo with no BAR', () => {
      const matchData = [1, 0, 0, 0, 1]; // 1 seven, 1 cherry
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(75);
    });

    it('should return 80 for Cherry + 7 combo with single BAR', () => {
      const matchData = [1, 0, 1, 0, 1]; // 1 seven, 1 BAR, 1 cherry
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(80);
    });

    it('should return 0 for no matching combination', () => {
      const matchData = [0, 0, 0, 0, 0];
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(0);
    });

    it('should prioritize three-of-a-kind over combos', () => {
      const matchData = [3, 0, 0, 0, 1]; // 3 sevens + 1 cherry
      const reward = new Reward(matchData, 1).rewardCalculation();
      expect(reward).toBe(150); // Seven reward, not combo
    });
  });

  describe('PAY_TABLE', () => {
    it('should contain valid pay table entries', () => {
      const payTable = Reward.payTable;
      expect(Array.isArray(payTable)).toBe(true);
      expect(payTable.length).toBeGreaterThan(0);
    });

    it('should have symbol, count, line, and amount in each entry', () => {
      Reward.payTable.forEach((entry) => {
        expect(entry.symbols).toBeDefined();
        expect(Array.isArray(entry.symbols)).toBe(true);
        expect(entry.count).toBeDefined();
        expect(entry.line).toBeDefined();
        expect(entry.amount).toBeDefined();
        expect(typeof entry.amount).toBe('number');
      });
    });
  });

  describe('renderPayTable()', () => {
    it('should populate table body with rows', () => {
      const tbody = document.createElement('tbody');
      Reward.renderPayTable(tbody);
      expect(tbody.children.length).toBeGreaterThan(0);
    });

    it('should clear existing rows before rendering', () => {
      const tbody = document.createElement('tbody');
      tbody.innerHTML = '<tr><td>Old</td></tr>';
      Reward.renderPayTable(tbody);
      expect(tbody.textContent).not.toContain('Old');
    });

    it('should handle null table body gracefully', () => {
      expect(() => {
        Reward.renderPayTable(null);
      }).not.toThrow();
    });

    it('should create rows with correct cell structure', () => {
      const tbody = document.createElement('tbody');
      Reward.renderPayTable(tbody);
      const rows = tbody.querySelectorAll('tr');
      rows.forEach((row) => {
        expect(row.children.length).toBe(4); // symbols, count, line, amount
      });
    });
  });
});

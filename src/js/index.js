import Slot from './Slot.js';
import Reward from './Reward.js';

const config = {
  inverted: false // true: reels spin from top to bottom; false: reels spin from bottom to top
}

// render the pay table dynamically before creating the game
const payBody = document.getElementById('pay-table-body');
Reward.renderPayTable(payBody);

// hook up toggle button to show/hide pay table
const toggleBtn = document.getElementById('toggle-paytable');
toggleBtn.addEventListener('click', () => {
  const pay = document.getElementById('pay-table');
  const visible = pay.style.display !== 'none';
  pay.style.display = visible ? 'none' : 'block';
  toggleBtn.textContent = visible ? 'Show Pay Table' : 'Hide Pay Table';
});

const slot = new Slot(document.getElementById('slot'), config);
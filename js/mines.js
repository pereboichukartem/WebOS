document.addEventListener('DOMContentLoaded', () => {
  initMinesApp();
});

function initMinesApp() {
  const container = document.getElementById('mines-app');
  if (!container) return;

  const TOTAL_CELLS = 25;
  let bet = 100;
  let minesCount = 5;
  let isPlaying = false;
  let minesSet = new Set();
  let revealedSet = new Set();
  let explodedIndex = -1;
  let statusText = 'Зробіть ставку та почніть гру';
  let statusType = '';

  function getBalance() {
    const saved = localStorage.getItem('nexus_crypto_balance');
    if (saved === null) {
      localStorage.setItem('nexus_crypto_balance', '10000');
      return 10000;
    }
    return parseFloat(saved);
  }

  function setBalance(val) {
    localStorage.setItem('nexus_crypto_balance', val.toFixed(2));
    window.dispatchEvent(new Event('balanceUpdated'));
  }

  function calcMultiplier(openedCount) {
    if (openedCount === 0) return 1;
    let mult = 1;
    for (let i = 0; i < openedCount; i++) {
      mult *= (TOTAL_CELLS - i) / (TOTAL_CELLS - minesCount - i);
    }
    return +mult.toFixed(2);
  }

  function startGame() {
    const balance = getBalance();
    if (isNaN(bet) || bet <= 0) {
      statusText = 'Введіть коректну ставку';
      statusType = 'lose';
      render();
      return;
    }
    if (bet > balance) {
      statusText = 'Недостатньо коштів на балансі';
      statusType = 'lose';
      render();
      return;
    }

    setBalance(balance - bet);
    minesSet.clear();
    revealedSet.clear();
    explodedIndex = -1;

    while (minesSet.size < minesCount) {
      minesSet.add(Math.floor(Math.random() * TOTAL_CELLS));
    }

    isPlaying = true;
    statusText = 'Обирайте безпечні клітинки';
    statusType = '';
    render();
  }

  function cashOut() {
    if (!isPlaying || revealedSet.size === 0) return;
    const mult = calcMultiplier(revealedSet.size);
    const winAmount = +(bet * mult).toFixed(2);
    setBalance(getBalance() + winAmount);
    isPlaying = false;
    statusText = `Виграш: +$${winAmount.toFixed(2)} (x${mult})`;
    statusType = 'win';
    render();
  }

  function handleCellClick(index) {
    if (!isPlaying || revealedSet.has(index)) return;

    if (minesSet.has(index)) {
      explodedIndex = index;
      isPlaying = false;
      statusText = `Вірус! Втрачено $${bet.toFixed(2)}`;
      statusType = 'lose';
      render();
      return;
    }

    revealedSet.add(index);
    const safeTotal = TOTAL_CELLS - minesCount;
    if (revealedSet.size === safeTotal) {
      cashOut();
    } else {
      const mult = calcMultiplier(revealedSet.size);
      statusText = `Множник: x${mult}`;
      statusType = 'win';
      render();
    }
  }

  function render() {
    const balance = getBalance();
    const mult = calcMultiplier(revealedSet.size);
    const currentWin = +(bet * mult).toFixed(2);
    const showAll = !isPlaying && minesSet.size > 0;

    let cellsHtml = '';
    for (let i = 0; i < TOTAL_CELLS; i++) {
      let cls = 'mine-cell';
      let content = '';

      if (revealedSet.has(i)) {
        cls += ' revealed safe';
        content = '💎';
      } else if (showAll && minesSet.has(i)) {
        cls += i === explodedIndex ? ' revealed bomb' : ' revealed bomb dim';
        content = '💣';
      } else if (!isPlaying) {
        cls += ' locked';
      }

      cellsHtml += `<div class="${cls}" data-index="${i}">${content}</div>`;
    }

    container.innerHTML = `
      <div class="mines-sidebar">
        <div class="mines-balance-box">
          <span class="mines-label">Баланс CryptoEx</span>
          <span class="mines-balance">$${balance.toFixed(2)}</span>
        </div>

        <div class="mines-control-group">
          <label class="mines-label" for="mines-bet">Ставка ($)</label>
          <input type="number" id="mines-bet" class="mines-input" min="10" step="50" value="${bet}" ${isPlaying ? 'disabled' : ''}>
        </div>

        <div class="mines-control-group">
          <label class="mines-label" for="mines-count">Кількість мін</label>
          <select id="mines-count" class="mines-select" ${isPlaying ? 'disabled' : ''}>
            <option value="3" ${minesCount === 3 ? 'selected' : ''}>3 міни (Легко)</option>
            <option value="5" ${minesCount === 5 ? 'selected' : ''}>5 мін (Середньо)</option>
            <option value="8" ${minesCount === 8 ? 'selected' : ''}>8 мін (Хардкор)</option>
          </select>
        </div>

        <div class="mines-stats">
          <span>Множник: <b class="mines-mult">x${mult}</b></span>
          <span>$${isPlaying ? currentWin.toFixed(0) : bet}</span>
        </div>

        <div class="mines-status ${statusType}">${statusText}</div>

        ${isPlaying
          ? `<button class="mines-btn cashout" id="mines-action" ${revealedSet.size === 0 ? 'disabled' : ''}>Забрати $${currentWin.toFixed(2)}</button>`
          : `<button class="mines-btn start" id="mines-action">Грати</button>`
        }
      </div>

      <div class="mines-board-wrap">
        <div class="mines-grid">${cellsHtml}</div>
      </div>
    `;

    const betInput = document.getElementById('mines-bet');
    const countSelect = document.getElementById('mines-count');
    const actionBtn = document.getElementById('mines-action');

    betInput.addEventListener('change', () => {
      bet = Math.max(1, parseFloat(betInput.value) || 0);
    });

    countSelect.addEventListener('change', () => {
      minesCount = parseInt(countSelect.value, 10);
    });

    actionBtn.addEventListener('click', () => {
      if (isPlaying) {
        cashOut();
      } else {
        bet = Math.max(1, parseFloat(betInput.value) || 0);
        startGame();
      }
    });

    container.querySelectorAll('.mine-cell').forEach(cell => {
      cell.addEventListener('click', () => {
        handleCellClick(parseInt(cell.dataset.index, 10));
      });
    });
  }

  window.addEventListener('balanceUpdated', () => {
    const balEl = container.querySelector('.mines-balance');
    if (balEl) balEl.textContent = `$${getBalance().toFixed(2)}`;
  });

  render();
}
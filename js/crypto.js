document.addEventListener('DOMContentLoaded', () => {
  initCryptoApp();
});

function initCryptoApp() {
  const container = document.getElementById('crypto-app');
  if (!container) return;

  const COINS = [
    { symbol: 'BTC', pair: 'BTCUSDT', name: 'Bitcoin', price: 89500, change: 1.42 },
    { symbol: 'ETH', pair: 'ETHUSDT', name: 'Ethereum', price: 3120, change: -0.65 },
    { symbol: 'SOL', pair: 'SOLUSDT', name: 'Solana', price: 185.4, change: 3.18 },
    { symbol: 'DOGE', pair: 'DOGEUSDT', name: 'Dogecoin', price: 0.34, change: 2.05 }
  ];

  const TRADE_STEP_USD = 500;
  const MAX_POINTS = 25;
  let selectedSymbol = 'BTC';
  let isLive = false;

  const priceHistory = {};
  COINS.forEach(c => {
    const arr = [];
    let p = c.price;
    for (let i = 0; i < 15; i++) {
      p = p * (1 + (Math.random() - 0.5) * 0.008);
      arr.push(p);
    }
    arr.push(c.price);
    priceHistory[c.symbol] = arr;
  });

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
  }

  function getPortfolio() {
    const saved = localStorage.getItem('nexus_crypto_portfolio');
    return saved ? JSON.parse(saved) : { BTC: 0, ETH: 0, SOL: 0, DOGE: 0 };
  }

  function setPortfolio(data) {
    localStorage.setItem('nexus_crypto_portfolio', JSON.stringify(data));
  }

  function getHistory() {
    const saved = localStorage.getItem('nexus_crypto_history');
    return saved ? JSON.parse(saved) : [];
  }

  function addHistory(type, symbol, coinAmount, usdAmount) {
    const list = getHistory();
    list.unshift({
      time: new Date().toLocaleTimeString('uk-UA'),
      type,
      symbol,
      coinAmount,
      usdAmount
    });
    if (list.length > 15) list.pop();
    localStorage.setItem('nexus_crypto_history', JSON.stringify(list));
  }

  async function fetchPrices() {
    try {
      const requests = COINS.map(c =>
        fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${c.pair}`).then(r => r.json())
      );
      const results = await Promise.all(requests);
      results.forEach((data, i) => {
        if (data.lastPrice) {
          COINS[i].price = parseFloat(data.lastPrice);
          COINS[i].change = parseFloat(data.priceChangePercent);
        }
      });
      isLive = true;
    } catch (e) {
      isLive = false;
      COINS.forEach(c => {
        const diff = (Math.random() - 0.5) * 0.015;
        c.price = +(c.price * (1 + diff)).toFixed(c.price < 1 ? 4 : 2);
        c.change = +(c.change + diff * 100).toFixed(2);
      });
    }

    COINS.forEach(c => {
      const arr = priceHistory[c.symbol];
      arr.push(c.price);
      if (arr.length > MAX_POINTS) arr.shift();
    });

    render();
  }

  function trade(symbol, type) {
    const coin = COINS.find(c => c.symbol === symbol);
    if (!coin) return;

    let balance = getBalance();
    const portfolio = getPortfolio();
    const amountCoin = TRADE_STEP_USD / coin.price;

    if (type === 'buy') {
      if (balance < TRADE_STEP_USD) return;
      balance -= TRADE_STEP_USD;
      portfolio[symbol] = (portfolio[symbol] || 0) + amountCoin;
      addHistory('BUY', symbol, amountCoin, TRADE_STEP_USD);
    } else if (type === 'sell') {
      const owned = portfolio[symbol] || 0;
      if (owned <= 0) return;
      const sellAmount = Math.min(owned, amountCoin);
      const usdEarned = sellAmount * coin.price;
      portfolio[symbol] = owned - sellAmount;
      balance += usdEarned;
      addHistory('SELL', symbol, sellAmount, usdEarned);
    }

    setBalance(balance);
    setPortfolio(portfolio);
    render();
  }

  function drawChart() {
    const canvas = document.getElementById('crypto-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const data = priceHistory[selectedSymbol] || [];
    if (data.length < 2) return;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const padY = 16;
    const padX = 8;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const points = data.map((val, idx) => {
      const x = padX + (idx / (data.length - 1)) * (w - padX * 2);
      const y = h - padY - ((val - min) / range) * (h - padY * 2);
      return { x, y };
    });

    const isUp = data[data.length - 1] >= data[0];
    const lineColor = isUp ? '#00ff66' : '#ff5555';

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, isUp ? 'rgba(0, 255, 102, 0.28)' : 'rgba(255, 85, 85, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, h);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    const last = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '10px monospace';
    ctx.fillText(`H: $${max < 1 ? max.toFixed(4) : max.toFixed(2)}`, 6, 12);
    ctx.fillText(`L: $${min < 1 ? min.toFixed(4) : min.toFixed(2)}`, 6, h - 4);
  }

  function render() {
    const balance = getBalance();
    const portfolio = getPortfolio();
    const history = getHistory();
    const activeCoin = COINS.find(c => c.symbol === selectedSymbol) || COINS[0];

    let assetsValue = 0;
    COINS.forEach(c => {
      assetsValue += (portfolio[c.symbol] || 0) * c.price;
    });

    const totalNetWorth = balance + assetsValue;

    container.innerHTML = `
      <div class="crypto-header">
        <div class="crypto-stat">
          <span class="crypto-stat-label">Готівка (USD)</span>
          <span class="crypto-stat-value">$${balance.toFixed(2)}</span>
        </div>
        <div class="crypto-stat">
          <span class="crypto-stat-label">У монетах</span>
          <span class="crypto-stat-value">$${assetsValue.toFixed(2)}</span>
        </div>
        <div class="crypto-stat">
          <span class="crypto-stat-label">Всього</span>
          <span class="crypto-stat-value">$${totalNetWorth.toFixed(2)}</span>
        </div>
        <span class="crypto-status ${isLive ? '' : 'offline'}">
          ${isLive ? '● LIVE API' : '● SIMULATED'}
        </span>
      </div>

      <div class="crypto-chart-box">
        <div class="crypto-chart-title">
          <span>Графік: <b>${activeCoin.name} (${activeCoin.symbol})</b></span>
          <span>$${activeCoin.price < 1 ? activeCoin.price.toFixed(4) : activeCoin.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        <canvas id="crypto-chart"></canvas>
      </div>

      <div class="crypto-list">
        ${COINS.map(c => {
          const owned = portfolio[c.symbol] || 0;
          const changeClass = c.change >= 0 ? 'up' : 'down';
          const sign = c.change >= 0 ? '+' : '';
          const isSelected = c.symbol === selectedSymbol ? 'active' : '';
          return `
            <div class="crypto-row ${isSelected}" data-select="${c.symbol}">
              <div class="crypto-coin">
                ${c.symbol}
                <span>${c.name}</span>
              </div>
              <div class="crypto-price">
                $${c.price < 1 ? c.price.toFixed(4) : c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <div class="crypto-change ${changeClass}">${sign}${c.change.toFixed(2)}%</div>
              </div>
              <div class="crypto-owned">
                ${owned.toFixed(c.price > 1000 ? 4 : 2)} ${c.symbol}
              </div>
              <div class="crypto-actions">
                <button class="btn-trade btn-buy" data-symbol="${c.symbol}" data-type="buy">+$500</button>
                <button class="btn-trade btn-sell" data-symbol="${c.symbol}" data-type="sell">-$500</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="crypto-history-box">
        <div class="crypto-history-title">Історія угод</div>
        <div class="crypto-history-list">
          ${history.length === 0
            ? '<div class="history-empty">Угод ще немає. Натисніть +$500 для купівлі.</div>'
            : history.map(item => `
                <div class="history-item">
                  <span>${item.time}</span>
                  <span class="history-type ${item.type.toLowerCase()}">${item.type} ${item.symbol}</span>
                  <span>${item.coinAmount.toFixed(item.coinAmount < 1 ? 4 : 2)}</span>
                  <span>$${item.usdAmount.toFixed(2)}</span>
                </div>
              `).join('')
          }
        </div>
      </div>
    `;

    container.querySelectorAll('.crypto-row').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') return;
        selectedSymbol = row.dataset.select;
        render();
      });
    });

    container.querySelectorAll('.btn-trade').forEach(btn => {
      btn.addEventListener('click', () => {
        trade(btn.dataset.symbol, btn.dataset.type);
      });
    });

    drawChart();
  }

  window.addEventListener('balanceUpdated', render);

  render();
  fetchPrices();
  setInterval(fetchPrices, 5000);
}
document.addEventListener('DOMContentLoaded', () => {
  initTerminal();
});

function initTerminal() {
  const container = document.getElementById('terminal-app');
  if (!container) return;

  container.innerHTML = `
    <canvas class="matrix-canvas" id="matrix-canvas"></canvas>
    <div class="terminal-output" id="terminal-output">
      <div class="terminal-line accent">NexusOS Terminal v2.0 [PRO]</div>
      <div class="terminal-line">Введіть 'help' для списку команд.</div>
    </div>
    <div class="terminal-input-row">
      <span class="terminal-prompt">root@nexus:~$</span>
      <input type="text" class="terminal-input" id="terminal-input" autocomplete="off" spellcheck="false">
    </div>
  `;

  const output = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  const canvas = document.getElementById('matrix-canvas');
  const ctx = canvas.getContext('2d');

  const history = [];
  let historyIndex = -1;
  let miningInterval = null;
  let matrixInterval = null;
  let isMuted = false;

  const virtualFiles = {
    'system.log': '[OK] Kernel loaded\n[OK] WindowManager active\n[WARN] CryptoEx API standby',
    'notes_backup.txt': 'Не забудь додати графік у CryptoEx перед захистом.',
    'secret.enc': 'ACCESS KEY: NX-9941-BETA\nСпробуй ввести команду "bsod" або "hack pentagon".'
  };

  function playBeep(freq = 600, duration = 0.05) {
    if (isMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  container.addEventListener('click', (e) => {
    if (e.target !== canvas) {
      input.focus();
    }
  });

  function printLine(text, className = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`.trim();
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
    return line;
  }

  function randomHash(length = 16) {
    const chars = '0123456789abcdef';
    let res = '';
    for (let i = 0; i < length; i++) {
      res += chars[Math.floor(Math.random() * chars.length)];
    }
    return res;
  }

  function startMining() {
    if (miningInterval) {
      printLine('Майнінг вже запущено. Введіть "stop" для зупинки.', 'warn');
      return;
    }
    printLine('Запуск NexusMiner v1.4... Введіть "stop" для зупинки.', 'accent');
    miningInterval = setInterval(() => {
      const reward = +(Math.random() * 15 + 5).toFixed(2);
      const current = parseFloat(localStorage.getItem('nexus_crypto_balance') || '10000');
      const updated = +(current + reward).toFixed(2);
      localStorage.setItem('nexus_crypto_balance', updated);
      window.dispatchEvent(new Event('balanceUpdated'));
      printLine(`[BLOCK FOUND] 0000${randomHash(12)} | +$${reward.toFixed(2)} | Баланс: $${updated.toFixed(2)}`, 'success');
      playBeep(880, 0.03);
    }, 900);
  }

  function stopMining() {
    if (!miningInterval) {
      printLine('Активних процесів майнінгу немає.', 'warn');
      return;
    }
    clearInterval(miningInterval);
    miningInterval = null;
    printLine('Майнінг зупинено. Кошти збережено на гаманці.', 'accent');
  }

  function runHack(target) {
    const host = target || 'mainframe.gov';
    printLine(`Підключення до ${host}...`, 'warn');
    const ip = `${Math.floor(Math.random() * 200 + 20)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.14`;
    const steps = [
      `Визначено IP: ${ip} | Сканування портів...`,
      'Знайдено відкритий порт 443 (HTTPS) та 22 (SSH)',
      'Обхід брандмауера [####------] 40%',
      'Ін\'єкція пакетів [########--] 80%',
      'Розшифрування бази даних [##########] 100%',
      `ДОСТУП ОТРИМАНО: ${host} успішно зламано!`
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        const isLast = idx === steps.length - 1;
        printLine(step, isLast ? 'success' : '');
        playBeep(isLast ? 1000 : 450, isLast ? 0.12 : 0.04);
      }, (idx + 1) * 550);
    });
  }

  function startMatrix() {
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    canvas.classList.add('active');

    const letters = '01アイウエオカキクケコサシスセソタチツテトNEXUS';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = Array(columns).fill(1);

    matrixInterval = setInterval(() => {
      ctx.fillStyle = 'rgba(9, 12, 16, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#00ff41';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = letters[Math.floor(Math.random() * letters.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }, 45);
  }

  function stopMatrix() {
    if (!matrixInterval) return;
    clearInterval(matrixInterval);
    matrixInterval = null;
    canvas.classList.remove('active');
    input.focus();
  }

  canvas.addEventListener('click', stopMatrix);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') stopMatrix();
  });

  function triggerBSOD() {
    playBeep(180, 0.35);
    const bsod = document.createElement('div');
    bsod.className = 'bsod-screen';
    bsod.innerHTML = `
      <div class="bsod-face">:(</div>
      <div class="bsod-text">На вашому NexusOS виникла критична помилка, і систему потрібно перезавантажити. Збір даних про помилку завершено на 100%.</div>
      <div class="bsod-code">STOP CODE: CRITICAL_CRYPTO_OVERFLOW<br><br>Натисніть будь-яку клавішу або клікніть мишкою для відновлення...</div>
    `;
    document.body.appendChild(bsod);

    const closeBSOD = () => {
      bsod.remove();
      document.removeEventListener('keydown', closeBSOD);
      input.focus();
    };
    bsod.addEventListener('click', closeBSOD);
    setTimeout(() => document.addEventListener('keydown', closeBSOD), 200);
  }

  function executeCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.push(trimmed);
    historyIndex = history.length;
    printLine(`root@nexus:~$ ${trimmed}`);
    playBeep(620, 0.04);

    const parts = trimmed.split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (cmd) {
      case 'help':
        printLine('--- Системні команди ---', 'accent');
        printLine('  ls             - список файлів у системі');
        printLine('  cat [файл]     - прочитати вміст файлу');
        printLine('  open [app]     - відкрити вікно (crypto, notes, settings)');
        printLine('  balance        - перевірити баланс CryptoEx');
        printLine('  clear          - очистити консоль');
        printLine('  mute           - увімкнути/вимкнути звук термінала');
        printLine('--- Спец-модулі ---', 'accent');
        printLine('  mine / stop    - запустити або зупинити крипто-майнер');
        printLine('  hack [ціль]    - симуляція злому сервера');
        printLine('  matrix         - запуск анімації Матриці (Esc — вихід)');
        printLine('  bsod           - викликати синій екран смерті');
        break;

      case 'ls':
        printLine(Object.keys(virtualFiles).join('    '), 'accent');
        break;

      case 'cat':
        const fileName = args[0];
        if (virtualFiles[fileName]) {
          printLine(virtualFiles[fileName]);
        } else {
          printLine(`Файл '${fileName || ''}' не знайдено. Введіть 'ls'.`, 'error');
        }
        break;

      case 'mine':
        startMining();
        break;

      case 'stop':
        stopMining();
        break;

      case 'hack':
        runHack(args[0]);
        break;

      case 'matrix':
        startMatrix();
        break;

      case 'bsod':
        triggerBSOD();
        break;

      case 'mute':
        isMuted = !isMuted;
        printLine(isMuted ? 'Звук термінала вимкнено.' : 'Звук термінала увімкнено.');
        break;

      case 'clear':
        output.innerHTML = '';
        break;

      case 'balance':
        const savedBalance = localStorage.getItem('nexus_crypto_balance') || '10000.00';
        printLine(`Баланс CryptoEx: $${Number(savedBalance).toFixed(2)}`, 'success');
        break;

      case 'open':
        const appName = args[0]?.toLowerCase();
        const validApps = ['crypto', 'notes', 'settings', 'terminal', 'mines'];
        if (validApps.includes(appName)) {
          const targetWin = document.getElementById(`window-${appName}`);
          if (targetWin) {
            targetWin.classList.remove('hidden');
            if (typeof bringToFront === 'function') bringToFront(targetWin);
            printLine(`Відкрито модуль: ${appName}`, 'accent');
          }
        } else {
          printLine('Вкажіть коректний модуль: crypto, notes, settings', 'error');
        }
        break;

      default:
        printLine(`Невідома команда: '${cmd}'. Введіть 'help'.`, 'error');
        playBeep(220, 0.08);
    }
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      executeCommand(input.value);
      input.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex--;
        input.value = history[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex++;
        input.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        input.value = '';
      }
    }
  });
}
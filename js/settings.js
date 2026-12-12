document.addEventListener('DOMContentLoaded', () => {
  initSettingsApp();
});

function initSettingsApp() {
  const container = document.getElementById('settings-app');
  if (!container) return;

  const COLORS = [
    { name: 'Cyan', value: '#00f0ff' },
    { name: 'Matrix Green', value: '#00ff66' },
    { name: 'Neon Purple', value: '#a855f7' },
    { name: 'Cyber Pink', value: '#f43f5e' },
    { name: 'Amber', value: '#facc15' }
  ];

  const WALLPAPERS = [
    { id: 'default', name: 'Темний космос', value: 'radial-gradient(circle at center, #1e293b 0%, #090d16 100%)' },
    { id: 'cyber', name: 'Кібер-фіолет', value: 'radial-gradient(circle at top right, #3b0764 0%, #090d16 70%)' },
    { id: 'matrix', name: 'Матриця', value: 'radial-gradient(circle at bottom left, #052e16 0%, #050a07 75%)' },
    { id: 'sunset', name: 'Неоновий захід', value: 'linear-gradient(135deg, #0f172a 0%, #311036 50%, #090d16 100%)' }
  ];

  let currentColor = localStorage.getItem('nexus_accent_color') || COLORS[0].value;
  let currentWp = localStorage.getItem('nexus_wallpaper') || WALLPAPERS[0].id;

  function applySettings() {
    document.documentElement.style.setProperty('--accent-color', currentColor);
    const wp = WALLPAPERS.find(w => w.id === currentWp) || WALLPAPERS[0];
    document.body.style.background = wp.value;
  }

  function render() {
    container.innerHTML = `
      <div class="settings-group">
        <span class="settings-label">Колір акценту системи</span>
        <div class="settings-colors">
          ${COLORS.map(c => `
            <button
              class="color-btn ${c.value === currentColor ? 'active' : ''}"
              style="background: ${c.value}"
              data-color="${c.value}"
              title="${c.name}">
            </button>
          `).join('')}
        </div>
      </div>

      <div class="settings-group">
        <span class="settings-label">Шпалери робочого столу</span>
        <div class="settings-wallpapers">
          ${WALLPAPERS.map(w => `
            <button
              class="wp-btn ${w.id === currentWp ? 'active' : ''}"
              data-wp="${w.id}">
              ${w.name}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentColor = btn.dataset.color;
        localStorage.setItem('nexus_accent_color', currentColor);
        applySettings();
        render();
      });
    });

    container.querySelectorAll('.wp-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentWp = btn.dataset.wp;
        localStorage.setItem('nexus_wallpaper', currentWp);
        applySettings();
        render();
      });
    });
  }

  applySettings();
  render();
}
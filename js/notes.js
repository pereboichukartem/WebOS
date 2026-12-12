document.addEventListener('DOMContentLoaded', () => {
  initNotesApp();
});

function initNotesApp() {
  const container = document.getElementById('notes-app');
  if (!container) return;

  const STORAGE_KEY = 'nexus_cyber_notes';
  const savedText = localStorage.getItem(STORAGE_KEY) || '';

  container.innerHTML = `
    <div class="notes-toolbar">
      <span id="notes-status">Автозбереження увімкнено</span>
      <button class="notes-clear-btn" id="notes-clear">Очистити</button>
    </div>
    <textarea class="notes-textarea" id="notes-input" placeholder="Введіть ваші нотатки..."></textarea>
  `;

  const textarea = document.getElementById('notes-input');
  const status = document.getElementById('notes-status');
  const clearBtn = document.getElementById('notes-clear');

  textarea.value = savedText;

  textarea.addEventListener('input', () => {
    localStorage.setItem(STORAGE_KEY, textarea.value);
    status.textContent = `Збережено (${textarea.value.length} симв.)`;
  });

  clearBtn.addEventListener('click', () => {
    textarea.value = '';
    localStorage.removeItem(STORAGE_KEY);
    status.textContent = 'Очищено';
  });
}
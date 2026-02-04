// Popup script for controlling translation

// Load saved settings
chrome.storage.sync.get(['autoTranslate', 'targetLanguage'], (result) => {
  document.getElementById('autoTranslate').checked = result.autoTranslate || false;
  document.getElementById('targetLanguage').value = result.targetLanguage || 'en';
});

// Translate button
document.getElementById('translateBtn').addEventListener('click', async () => {
  const targetLanguage = document.getElementById('targetLanguage').value;

  // Save selected language
  chrome.storage.sync.set({ targetLanguage: targetLanguage });

  // Get active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Send message to content script
  chrome.tabs.sendMessage(
    tab.id,
    { action: 'translate', targetLanguage: targetLanguage },
    (response) => {
      if (response && response.status === 'started') {
        showStatus('Translation started...', 'success');
      }
    }
  );
});

// Restore button
document.getElementById('restoreBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.tabs.sendMessage(
    tab.id,
    { action: 'restore' },
    (response) => {
      if (response && response.status === 'restored') {
        showStatus('Original text restored', 'success');
      }
    }
  );
});

// Auto-translate checkbox
document.getElementById('autoTranslate').addEventListener('change', (e) => {
  const autoTranslate = e.target.checked;
  chrome.storage.sync.set({ autoTranslate: autoTranslate });

  if (autoTranslate) {
    showStatus('Auto-translate enabled', 'success');
  } else {
    showStatus('Auto-translate disabled', 'info');
  }
});

// Target language change
document.getElementById('targetLanguage').addEventListener('change', (e) => {
  const targetLanguage = e.target.value;
  chrome.storage.sync.set({ targetLanguage: targetLanguage });
});

// Show status message
function showStatus(message, type) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = 'status show';

  setTimeout(() => {
    statusEl.classList.remove('show');
  }, 3000);
}

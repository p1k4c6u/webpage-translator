// Content script for live webpage translation
let isTranslating = false;
let targetLanguage = 'en';
let originalTexts = new Map(); // Store original texts for toggling

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    targetLanguage = request.targetLanguage;
    translatePage();
    sendResponse({ status: 'started' });
  } else if (request.action === 'toggleTranslation') {
    toggleTranslation();
    sendResponse({ status: isTranslating ? 'enabled' : 'disabled' });
  } else if (request.action === 'restore') {
    restoreOriginalText();
    sendResponse({ status: 'restored' });
  }
  return true;
});

// Main translation function
async function translatePage() {
  if (isTranslating) return;
  isTranslating = true;

  // Show translation indicator
  showTranslationBanner('Translating page...');

  // Get all text nodes
  const textNodes = getTextNodes(document.body);

  // Batch texts for translation
  const textsToTranslate = [];
  const nodesToUpdate = [];

  for (const node of textNodes) {
    const text = node.textContent.trim();
    if (text && text.length > 0 && !isAlreadyTranslated(node)) {
      textsToTranslate.push(text);
      nodesToUpdate.push(node);
      // Store original text
      originalTexts.set(node, text);
    }
  }

  // Translate in batches
  const batchSize = 10;
  for (let i = 0; i < textsToTranslate.length; i += batchSize) {
    const batch = textsToTranslate.slice(i, i + batchSize);
    const nodes = nodesToUpdate.slice(i, i + batchSize);

    try {
      const translations = await translateBatch(batch, targetLanguage);

      // Update DOM with translations
      translations.forEach((translation, index) => {
        if (translation && nodes[index]) {
          nodes[index].textContent = translation;
          nodes[index].setAttribute('data-translated', 'true');
        }
      });

      // Update progress
      const progress = Math.min(100, Math.round(((i + batchSize) / textsToTranslate.length) * 100));
      updateTranslationBanner(`Translating... ${progress}%`);
    } catch (error) {
      console.error('Translation error:', error);
    }
  }

  hideTranslationBanner();
}

// Get all text nodes from the document
function getTextNodes(element) {
  const textNodes = [];
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        // Skip script, style, and other non-visible elements
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;

        const tagName = parent.tagName.toLowerCase();
        if (['script', 'style', 'noscript', 'iframe', 'object'].includes(tagName)) {
          return NodeFilter.FILTER_REJECT;
        }

        // Skip if text is only whitespace
        if (!node.textContent.trim()) {
          return NodeFilter.FILTER_REJECT;
        }

        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let node;
  while (node = walker.nextNode()) {
    textNodes.push(node);
  }

  return textNodes;
}

// Check if node is already translated
function isAlreadyTranslated(node) {
  return node.parentElement?.getAttribute('data-translated') === 'true';
}

// Send batch of texts to background for translation
async function translateBatch(texts, targetLang) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      {
        action: 'translateTexts',
        texts: texts,
        targetLanguage: targetLang
      },
      (response) => {
        if (response && response.translations) {
          resolve(response.translations);
        } else {
          reject(new Error('Translation failed'));
        }
      }
    );
  });
}

// Toggle translation on/off
function toggleTranslation() {
  if (isTranslating) {
    restoreOriginalText();
  } else {
    translatePage();
  }
}

// Restore original text
function restoreOriginalText() {
  originalTexts.forEach((originalText, node) => {
    if (node && node.parentElement) {
      node.textContent = originalText;
      node.parentElement.removeAttribute('data-translated');
    }
  });
  originalTexts.clear();
  isTranslating = false;
  hideTranslationBanner();
}

// UI feedback functions
function showTranslationBanner(message) {
  let banner = document.getElementById('webpage-translator-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'webpage-translator-banner';
    banner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #4CAF50;
      color: white;
      padding: 10px;
      text-align: center;
      z-index: 999999;
      font-family: Arial, sans-serif;
      font-size: 14px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(banner);
  }
  banner.textContent = message;
  banner.style.display = 'block';
}

function updateTranslationBanner(message) {
  const banner = document.getElementById('webpage-translator-banner');
  if (banner) {
    banner.textContent = message;
  }
}

function hideTranslationBanner() {
  const banner = document.getElementById('webpage-translator-banner');
  if (banner) {
    setTimeout(() => {
      banner.style.display = 'none';
    }, 2000);
  }
}

// Auto-translate on page load if enabled
chrome.storage.sync.get(['autoTranslate', 'targetLanguage'], (result) => {
  if (result.autoTranslate) {
    targetLanguage = result.targetLanguage || 'en';
    setTimeout(() => translatePage(), 1000); // Wait for page to settle
  }
});

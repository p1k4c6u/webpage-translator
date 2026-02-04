// Background service worker for translation API

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translateTexts') {
    translateTexts(request.texts, request.targetLanguage)
      .then(translations => {
        sendResponse({ translations: translations });
      })
      .catch(error => {
        console.error('Translation error:', error);
        sendResponse({ translations: request.texts }); // Return original on error
      });
    return true; // Keep message channel open for async response
  }
});

// Translate multiple texts using LibreTranslate (free and open-source)
async function translateTexts(texts, targetLang) {
  const translations = [];

  // Use LibreTranslate free API (or you can use Google Translate, DeepL, etc.)
  const API_URL = 'https://libretranslate.de/translate';

  for (const text of texts) {
    try {
      const translation = await translateSingle(text, targetLang, API_URL);
      translations.push(translation);
    } catch (error) {
      console.error('Translation failed for:', text, error);
      translations.push(text); // Return original text on error
    }
  }

  return translations;
}

// Translate a single text
async function translateSingle(text, targetLang, apiUrl) {
  // Detect source language (auto)
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      q: text,
      source: 'auto',
      target: targetLang,
      format: 'text'
    })
  });

  if (!response.ok) {
    throw new Error(`Translation API error: ${response.status}`);
  }

  const data = await response.json();
  return data.translatedText || text;
}

// Alternative: Use Google Translate (requires API key)
async function translateWithGoogle(text, targetLang, apiKey) {
  const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      q: text,
      target: targetLang
    })
  });

  const data = await response.json();
  return data.data.translations[0].translatedText;
}

// Alternative: Use MyMemory (free, no API key needed)
async function translateWithMyMemory(text, targetLang) {
  const sourceLang = 'auto';
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.responseStatus === 200) {
    return data.responseData.translatedText;
  } else {
    throw new Error('MyMemory translation failed');
  }
}

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  // Set default settings
  chrome.storage.sync.set({
    autoTranslate: false,
    targetLanguage: 'en'
  });

  console.log('Webpage Translator extension installed!');
});

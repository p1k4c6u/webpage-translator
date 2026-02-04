# Webpage Translator Extension - Complete Build Guide

This guide will walk you through building a Chrome/Opera browser extension that translates webpages in real-time (live translation).

## 📋 Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Files Breakdown](#files-breakdown)
4. [How It Works](#how-it-works)
5. [Setup Instructions](#setup-instructions)
6. [Testing the Extension](#testing-the-extension)
7. [Customization Options](#customization-options)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This extension creates a **live webpage translator** that:
- Translates webpage content directly in the browser
- Preserves HTML structure and formatting
- Supports 20+ languages
- Offers auto-translate on page load
- Allows toggle between original and translated text

### Tech Stack
- **Manifest V3** (latest Chrome extension format)
- **Vanilla JavaScript** (no frameworks needed)
- **LibreTranslate API** (free translation service)
- **Chrome Extension APIs** (storage, tabs, scripting)

---

## 🏗️ Architecture

The extension has 4 main components:

```
┌─────────────────────────────────────────────────────────┐
│                     Browser Tab                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Webpage (DOM)                                  │    │
│  │  ↕                                              │    │
│  │  Content Script (content.js)                    │    │
│  │  - Finds text nodes                             │    │
│  │  - Replaces text with translations              │    │
│  │  - Shows translation banner                     │    │
│  └─────────────────┬──────────────────────────────┘    │
└────────────────────┼───────────────────────────────────┘
                     │ Messages
                     ↕
┌────────────────────┴───────────────────────────────────┐
│  Background Service Worker (background.js)              │
│  - Handles translation API calls                        │
│  - Manages batch translations                           │
│  - Caches results                                       │
└────────────────────┬───────────────────────────────────┘
                     ↕
                  Internet
                     ↕
         ┌──────────────────────┐
         │  LibreTranslate API  │
         │  (Translation Server)│
         └──────────────────────┘

         User Controls
              ↓
    ┌──────────────────┐
    │  Popup Interface │
    │  (popup.html/.js)│
    │  - Language picker│
    │  - Translate btn  │
    │  - Auto-translate │
    └──────────────────┘
```

---

## 📁 Files Breakdown

### 1. `manifest.json` - Extension Configuration

This is the **blueprint** of your extension. It tells Chrome:
- What permissions you need
- What files to load
- Extension metadata (name, version, icons)

```json
{
  "manifest_version": 3,          // Chrome extension format version
  "permissions": [
    "storage",                     // Save user preferences
    "activeTab",                   // Access current tab
    "scripting"                    // Inject scripts into pages
  ],
  "host_permissions": ["<all_urls>"], // Access all websites
  "content_scripts": [...],       // Runs on every webpage
  "background": {...},            // Background service worker
  "action": {...}                 // Popup interface
}
```

**Key Points:**
- `manifest_version: 3` is required for modern Chrome/Opera
- `content_scripts` run automatically on webpages
- `background.service_worker` runs persistently in the background
- `action.default_popup` is the UI when you click the extension icon

---

### 2. `content.js` - DOM Manipulation & Text Detection

This script runs **on every webpage** and does the heavy lifting.

#### Main Functions:

**a) `getTextNodes(element)`**
```javascript
// Walks through the entire DOM tree
// Finds all text nodes (actual text content)
// Filters out scripts, styles, and hidden elements
const walker = document.createTreeWalker(
  element,
  NodeFilter.SHOW_TEXT,  // Only text nodes
  { acceptNode: filterFunction }
);
```

**Why TreeWalker?**
- Efficiently traverses the DOM without recursion
- Filters nodes during traversal (faster than post-filtering)
- Handles dynamically loaded content

**b) `translatePage()`**
```javascript
// 1. Get all text nodes from page
// 2. Store original texts (for restoring later)
// 3. Batch texts (10 at a time to avoid API limits)
// 4. Send to background script for translation
// 5. Update DOM with translated text
// 6. Mark nodes as translated
```

**Why Batching?**
- APIs have rate limits
- Reduces network requests
- Shows progress incrementally

**c) Message Listener**
```javascript
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    translatePage();
  }
});
```

**How Messages Work:**
- Popup → Content Script: "Start translation"
- Content Script → Background: "Translate these texts"
- Background → Content Script: "Here are translations"

---

### 3. `background.js` - Translation API Handler

Runs as a **service worker** (always available, even when tab is closed).

#### Main Functions:

**a) `translateTexts(texts, targetLang)`**
```javascript
// Receives array of texts from content script
// Calls translation API for each text
// Returns array of translated texts
```

**b) Translation API Call**
```javascript
fetch('https://libretranslate.de/translate', {
  method: 'POST',
  body: JSON.stringify({
    q: text,           // Text to translate
    source: 'auto',    // Auto-detect source language
    target: targetLang, // Target language code
    format: 'text'     // Plain text (not HTML)
  })
})
```

**Why LibreTranslate?**
- ✅ Free and open-source
- ✅ No API key required
- ✅ Privacy-friendly
- ⚠️ Rate limits apply (slower for large pages)

**Alternatives:**
- **Google Translate API** (requires API key, paid, very accurate)
- **DeepL API** (requires API key, free tier available, best quality)
- **MyMemory API** (free, no key, but has daily limits)

---

### 4. `popup.html` & `popup.js` - User Interface

The popup appears when you click the extension icon.

**Features:**
1. **Language Selector** - Choose target language
2. **Translate Button** - Start translation
3. **Restore Button** - Revert to original text
4. **Auto-translate Toggle** - Automatically translate new pages

**How Auto-translate Works:**
```javascript
// When page loads, check if auto-translate is enabled
chrome.storage.sync.get(['autoTranslate'], (result) => {
  if (result.autoTranslate) {
    setTimeout(() => translatePage(), 1000);
  }
});
```

**Storage API:**
```javascript
chrome.storage.sync.set({ key: value });  // Save
chrome.storage.sync.get(['key'], callback); // Load
```

---

## 🔧 How It Works (Step-by-Step)

### User clicks "Translate This Page"

```
1. popup.js detects button click
   ↓
2. Reads selected language from dropdown
   ↓
3. Sends message to content.js:
   { action: 'translate', targetLanguage: 'es' }
   ↓
4. content.js receives message
   ↓
5. Walks through DOM, finds all text nodes
   ↓
6. Stores original text in Map (for restoring)
   ↓
7. Batches texts (10 at a time)
   ↓
8. Sends batch to background.js:
   { action: 'translateTexts', texts: [...], targetLanguage: 'es' }
   ↓
9. background.js calls LibreTranslate API
   ↓
10. API returns translations
   ↓
11. background.js sends translations back to content.js
   ↓
12. content.js updates DOM text nodes
   ↓
13. Marks nodes as translated (data-translated="true")
   ↓
14. Shows "Translation complete" banner
```

---

## 🚀 Setup Instructions

### Step 1: Verify Files
You should have these files:
```
webpage-translator/
├── manifest.json
├── content.js
├── background.js
├── popup.html
├── popup.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── GUIDE.md
```

### Step 2: Create Icons
You need 3 icon sizes. You can:

**Option A: Use online tools**
- Go to https://www.favicon-generator.org/
- Upload any image (e.g., a globe or translation symbol)
- Generate 16x16, 48x48, and 128x128 PNG files
- Save them in the `icons/` folder

**Option B: Use placeholder icons**
For testing, you can use simple colored squares:
- Create 16x16, 48x48, 128x128 PNG files
- Any image will work temporarily

### Step 3: Load Extension in Chrome/Opera

1. **Open Extensions page:**
   - Chrome: `chrome://extensions/`
   - Opera: `opera://extensions/`

2. **Enable Developer Mode:**
   - Toggle switch in top-right corner

3. **Click "Load unpacked"**

4. **Select your `webpage-translator` folder**

5. **Extension should appear in your extensions list**

### Step 4: Pin Extension
- Click the puzzle piece icon in toolbar
- Find "Webpage Translator"
- Click the pin icon to pin it

---

## 🧪 Testing the Extension

### Test 1: Basic Translation
1. Go to any webpage (e.g., Wikipedia)
2. Click the extension icon
3. Select a target language (e.g., Spanish)
4. Click "Translate This Page"
5. Watch the page translate in real-time
6. Click "Restore Original" to revert

### Test 2: Auto-translate
1. Open extension popup
2. Check "Auto-translate new pages"
3. Open a new tab with any webpage
4. Page should automatically translate after loading

### Test 3: Language Switching
1. Translate a page to Spanish
2. Open popup, change language to French
3. Click "Translate This Page" again
4. Page should translate to French

### Common Issues:

**"Translation started" but nothing happens:**
- Check browser console (F12 → Console tab)
- Look for network errors
- LibreTranslate might be down (try later)

**Text appears garbled:**
- Some websites use JavaScript to render text
- Extension might translate before JS loads
- Try waiting 2-3 seconds before translating

**Extension icon doesn't appear:**
- Check `chrome://extensions/` for errors
- Make sure manifest.json has no syntax errors
- Verify all file paths are correct

---

## 🎨 Customization Options

### 1. Change Translation API

**Switch to Google Translate:**
```javascript
// In background.js, replace translateSingle function:
async function translateSingle(text, targetLang) {
  const apiKey = 'YOUR_API_KEY';
  const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      q: text,
      target: targetLang
    })
  });

  const data = await response.json();
  return data.data.translations[0].translatedText;
}
```

**Switch to DeepL:**
```javascript
async function translateSingle(text, targetLang) {
  const apiKey = 'YOUR_DEEPL_API_KEY';
  const url = 'https://api-free.deepl.com/v2/translate';

  const params = new URLSearchParams({
    auth_key: apiKey,
    text: text,
    target_lang: targetLang.toUpperCase()
  });

  const response = await fetch(`${url}?${params}`);
  const data = await response.json();
  return data.translations[0].text;
}
```

### 2. Add More Languages

In `popup.html`, add more options to the select:
```html
<select id="targetLanguage">
  <option value="th">Thai</option>
  <option value="vi">Vietnamese</option>
  <option value="uk">Ukrainian</option>
  <!-- Add more... -->
</select>
```

### 3. Improve Translation Speed

**Add caching:**
```javascript
// In background.js
const translationCache = new Map();

async function translateSingle(text, targetLang) {
  const cacheKey = `${text}:${targetLang}`;

  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  const translation = await /* API call */;
  translationCache.set(cacheKey, translation);
  return translation;
}
```

### 4. Add Keyboard Shortcut

In `manifest.json`, add:
```json
{
  "commands": {
    "translate-page": {
      "suggested_key": {
        "default": "Ctrl+Shift+T"
      },
      "description": "Translate current page"
    }
  }
}
```

Then in `background.js`:
```javascript
chrome.commands.onCommand.addListener((command) => {
  if (command === 'translate-page') {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'translate'});
    });
  }
});
```

### 5. Improve UI Styling

**Add dark mode to popup:**
```css
/* In popup.html <style> section */
@media (prefers-color-scheme: dark) {
  body {
    background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  }
}
```

### 6. Skip Certain Elements

In `content.js`, modify `getTextNodes`:
```javascript
// Skip translation for code blocks
if (['code', 'pre', 'kbd', 'samp'].includes(tagName)) {
  return NodeFilter.FILTER_REJECT;
}
```

---

## 🐛 Troubleshooting

### Extension doesn't load
**Check:**
- All files are in the same folder
- manifest.json has no syntax errors (use JSONLint.com)
- Icon files exist in icons/ folder

**Fix:**
```bash
# Validate JSON
cat manifest.json | python -m json.tool
```

### Translations fail
**Possible causes:**
- LibreTranslate is down
- Network firewall blocks requests
- API rate limit exceeded

**Solutions:**
1. Check API status: https://libretranslate.de/
2. Try a different translation API (see Customization section)
3. Add retry logic in background.js
4. Add error handling:
```javascript
try {
  const translation = await translateSingle(text, targetLang);
  translations.push(translation);
} catch (error) {
  console.error('Translation failed:', error);
  translations.push(text); // Keep original text
}
```

### Page looks broken after translation
**Causes:**
- Some websites use JS to manipulate text
- Dynamic content loads after translation
- Special characters not handled properly

**Fixes:**
1. Wait longer before translating:
```javascript
setTimeout(() => translatePage(), 2000); // Wait 2 seconds
```

2. Skip dynamic elements:
```javascript
// In getTextNodes filter
if (parent.classList.contains('dynamic-content')) {
  return NodeFilter.FILTER_REJECT;
}
```

### High memory usage
**Cause:** Storing too many original texts

**Fix:** Clear cache after restoration:
```javascript
function restoreOriginalText() {
  originalTexts.forEach((originalText, node) => {
    node.textContent = originalText;
  });
  originalTexts.clear(); // Free memory
}
```

---

## 📚 Next Steps

### Beginner Level:
✅ Get extension working
✅ Test on different websites
✅ Try different languages
✅ Customize UI colors

### Intermediate Level:
- Add translation history
- Implement phrase detection (don't split sentences)
- Add context menu option (right-click to translate)
- Support translation of input fields
- Add language auto-detection display

### Advanced Level:
- Implement MutationObserver for dynamic content
- Add translation memory (save common phrases)
- Support PDF translation
- Add OCR for images
- Implement progressive translation (translate as you scroll)
- Add A/B testing for translation quality
- Build analytics dashboard

---

## 🔗 Resources

**Chrome Extension Docs:**
- https://developer.chrome.com/docs/extensions/mv3/
- https://developer.chrome.com/docs/extensions/reference/

**Translation APIs:**
- LibreTranslate: https://libretranslate.com/
- Google Translate: https://cloud.google.com/translate
- DeepL: https://www.deepl.com/pro-api
- MyMemory: https://mymemory.translated.net/doc/

**Learning Resources:**
- Chrome Extension Tutorial: https://developer.chrome.com/docs/extensions/mv3/getstarted/
- DOM Manipulation: https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model
- Async JavaScript: https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous

---

## 🎓 Understanding the Code

### Why use TreeWalker instead of querySelectorAll?
```javascript
// ❌ Slower, gets all elements first
document.querySelectorAll('*').forEach(el => {
  // Then check text nodes
});

// ✅ Faster, filters during traversal
document.createTreeWalker(element, NodeFilter.SHOW_TEXT, filterFn);
```

### Why store original text in a Map?
```javascript
// Map allows O(1) lookup by node reference
originalTexts.set(node, text);  // Store
originalTexts.get(node);        // Retrieve
```

### Why batch translations?
```javascript
// ❌ 100 texts = 100 API calls (slow, expensive)
for (const text of texts) {
  await translate(text);
}

// ✅ 100 texts = 10 API calls (10 texts per batch)
for (let i = 0; i < texts.length; i += 10) {
  await translateBatch(texts.slice(i, i + 10));
}
```

### Why use chrome.storage.sync instead of localStorage?
- Syncs across devices (if user is logged into Chrome)
- Available in all extension contexts
- Automatically serializes/deserializes JSON

---

Good luck building your webpage translator! 🚀

If you encounter issues or want to add features, refer back to this guide or check the Chrome Extension documentation.

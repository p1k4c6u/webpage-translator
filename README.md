# 🌐 Webpage Translator - Browser Extension

A Chrome/Opera browser extension that translates webpages in **real-time** (live translation). Translate any webpage instantly while preserving the original layout and formatting.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- 🚀 **Live Translation** - Translates text directly on the webpage
- 🌍 **20+ Languages** - Support for major world languages
- ⚡ **Auto-Translate** - Automatically translate new pages
- 🔄 **Toggle Translation** - Switch between original and translated text
- 💾 **Save Preferences** - Remembers your language settings
- 🎨 **Clean UI** - Beautiful popup interface
- 🆓 **Free & Open Source** - Uses LibreTranslate API

## 🚀 Quick Start

### 1. Generate Icons
Open `create-icons.html` in your browser and download the 3 icon files to the `icons/` folder.

### 2. Load Extension
1. Open Chrome/Opera and go to `chrome://extensions/`
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Select the `webpage-translator` folder
5. Pin the extension to your toolbar

### 3. Use It!
1. Visit any webpage
2. Click the extension icon
3. Select your target language
4. Click "Translate This Page"
5. Watch the magic happen! ✨

## 📖 Complete Build Guide

For a **comprehensive guide** on how the extension works and how to customize it, see:

👉 **[GUIDE.md](./GUIDE.md)** - Complete build guide with explanations

The guide includes:
- Architecture overview
- How each file works
- Step-by-step explanations
- Customization options
- Troubleshooting tips
- Advanced features

## 📂 Project Structure

```
webpage-translator/
├── manifest.json       # Extension configuration
├── content.js         # DOM manipulation & text detection
├── background.js      # Translation API handler
├── popup.html         # Extension popup UI
├── popup.js          # Popup controls & logic
├── create-icons.html # Icon generator tool
├── icons/            # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── GUIDE.md          # Complete build guide
└── README.md         # This file
```

## 🎯 How It Works

1. **Content Script** (`content.js`) scans the webpage for text nodes
2. Text is batched and sent to **Background Worker** (`background.js`)
3. Background worker calls **LibreTranslate API** for translation
4. Translations are returned and injected back into the DOM
5. Original text is stored for easy restoration

## 🔧 Supported Languages

English, Spanish, French, German, Italian, Portuguese, Russian, Japanese, Korean, Chinese, Arabic, Hindi, Dutch, Polish, Turkish, Swedish, Danish, Finnish, Norwegian, Czech, and more!

## 🛠️ Customization

### Change Translation API

The extension uses LibreTranslate by default (free, open-source). You can switch to:
- **Google Translate** (requires API key, more accurate)
- **DeepL** (requires API key, best quality)
- **MyMemory** (free, no key needed)

See [GUIDE.md](./GUIDE.md#customization-options) for instructions.

### Add More Languages

Edit `popup.html` and add more `<option>` elements to the language selector.

### Keyboard Shortcuts

Add keyboard shortcuts by modifying `manifest.json`. See guide for details.

## 🐛 Troubleshooting

**Extension doesn't load?**
- Check that all files exist
- Validate `manifest.json` syntax
- Make sure icons are in the `icons/` folder

**Translations fail?**
- LibreTranslate might be down - try later
- Check browser console for errors
- Consider switching to a different API

**Page looks broken?**
- Some sites use JavaScript to render content
- Wait 2-3 seconds before translating
- Use "Restore Original" button

For more troubleshooting, see [GUIDE.md](./GUIDE.md#troubleshooting).

## 📚 Learning Resources

This project is perfect for learning:
- Chrome Extension development
- DOM manipulation
- Async JavaScript
- API integration
- Browser APIs (storage, messaging, tabs)

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Links

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/mv3/)
- [LibreTranslate API](https://libretranslate.com/)
- [Complete Build Guide](./GUIDE.md)

## ⭐ Show Your Support

If you find this project helpful, give it a star! ⭐

---

**Happy Translating!** 🌍✨
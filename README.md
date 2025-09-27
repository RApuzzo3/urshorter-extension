# URShorter Chrome Extension

URShorter is a Chrome browser extension that allows users to create custom shortcuts for URLs using the omnibox (address bar).

## Features

### Free Version
- Create up to 20 custom word-URL pairs
- Type "go [word]" in the address bar to navigate
- Cross-browser support (Chrome, Edge)
- URL safety checking via APIVoid
- Fallback to Google search if word not found

### Pro Version
- Unlimited word-URL pairs
- Hidden shortcuts feature
- Advanced security settings
- Priority support
- Lifetime updates

## Installation

### From Chrome Web Store
1. Visit the Chrome Web Store (link coming soon)
2. Click "Add to Chrome"
3. Follow the installation prompts

### Manual Installation (Developer Mode)
1. Download the latest release ZIP file
2. Extract the contents
3. Open Chrome and go to `chrome://extensions/`
4. Enable "Developer mode" (toggle in top right)
5. Click "Load unpacked"
6. Select the extracted extension folder

## Usage

1. **Add Shortcuts:**
   - Click the URShorter icon in your browser toolbar
   - Enter a word and corresponding URL
   - Click "Add Shortcut"

2. **Use Shortcuts:**
   - Type "go" in the address bar
   - Press Tab or Space
   - Type your shortcut word
   - Press Enter

3. **Manage Shortcuts:**
   - Right-click the extension icon
   - Select "Options" to manage all shortcuts

## Pro License

To upgrade to Pro:
1. Visit [urshorter.com](https://urshorter.com)
2. Purchase a Pro license
3. Enter your license code in the extension options

## Support

- **Website:** [urshorter.com](https://urshorter.com)
- **Email:** helpfulhands@digitalatmospheres.com
- **Issues:** [GitHub Issues](https://github.com/yourusername/urshorter-extension/issues)

## Version History

See [CHANGELOG.md](CHANGELOG.md) for detailed version history.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Development

### Building the Extension
```bash
# No build process required - extension runs directly from source
# Just zip the files for distribution
```

### File Structure
```
urshorter-extension/
├── manifest.json          # Extension manifest
├── background.js          # Service worker
├── popup.html            # Main popup interface
├── popup.js              # Popup functionality
├── options.html          # Options page
├── options.js            # Options functionality
├── styles.css            # Main styles
├── options-styles.css    # Options page styles
├── images/               # Extension icons
└── README.md            # This file
```

## Privacy

URShorter respects your privacy:
- All shortcuts are stored locally in your browser
- Optional URL safety checking via APIVoid API
- No personal data is collected or transmitted
- Pro license validation is anonymous

---

Made with ❤️ for productivity enthusiasts.

# URShorter Browser Extension

## 🚀 Quick URL Access Extension

URShorter is a powerful Chrome browser extension that allows users to create custom shortcuts for URLs using the omnibox (address bar). Simply type "go [word]" to navigate to your saved URLs instantly.

## ✨ Features

### Free Version:
- ✅ **20 URL shortcuts** - Create word-based shortcuts for your favorite sites
- ✅ **Omnibox integration** - Type "go [word]" in the address bar
- ✅ **Incognito mode support** - Open URLs in private browsing
- ✅ **URL safety checking** - Built-in security with smart pattern detection
- ✅ **Smart fallback** - Searches Google if shortcut not found
- ✅ **Modern UI** - Clean, intuitive interface

### Pro Version ($4.99):
- 🔓 **Unlimited shortcuts** - No limit on URL pairs
- 👁️ **Hidden shortcuts** - Private shortcuts with PIN protection
- 🔐 **Security settings** - PIN codes and delete codes
- 🛡️ **Enhanced privacy** - Advanced security features
- 💎 **Priority support** - Get help when you need it
- 🎯 **Lifetime license** - One-time payment, no subscriptions

## 📦 Installation Files

This package contains all files needed for Chrome Web Store submission:

```
extension-package/
├── manifest.json          # Extension configuration (Manifest V3)
├── background.js          # Service worker for omnibox handling
├── popup.html             # Main popup interface
├── popup.js               # Popup functionality
├── options.html           # Pro settings page
├── options.js             # Pro features and security
├── styles.css             # Main styling
├── options-styles.css     # Options page styling
├── images/                # Icons and UI elements
│   ├── icon16.png        # 16x16 toolbar icon (URShorter branded)
│   ├── icon32.png        # 32x32 taskbar icon (URShorter branded)
│   ├── icon48.png        # 48x48 management icon (URShorter branded)
│   ├── icon128.png       # 128x128 store icon (URShorter branded)
│   ├── icon.svg          # Source SVG for icon generation
│   ├── trash.png         # Delete button icon
│   └── trash-icon.svg    # Source SVG for trash icon
├── ICON-GENERATION.md     # Guide for creating PNG icons
└── README.md             # This file
```

## 🛠️ Setup Instructions

### 1. Add Icons
- Create or add the required icon files in the `images/` folder
- Follow the icon guidelines in `images/README.md`
- Ensure all 4 icon sizes are present (16, 32, 48, 128 pixels)

### 2. Update Website URL
- In `manifest.json`, update `homepage_url` to your actual website
- Currently set to: `https://urshorter.com`

### 3. Test the Extension
- Load as unpacked extension in Chrome
- Test all features (shortcuts, Pro unlock, etc.)
- Verify omnibox functionality with "go [word]"

### 4. Chrome Web Store Submission
- Zip the entire `extension-package` folder
- Submit to Chrome Web Store Developer Dashboard
- Include promotional images and description

## 🔑 Pro Code Information

**Your Pro Unlock Code**: `100535452995551561005349485755100102100101525498501015448545510154989851555152101565398549748531019`

This code is generated from the SHA-256 hash of "Thank you for donating!" and matches the validation logic in the extension.

## 📝 Chrome Web Store Listing

### Title:
URShorter - Quick URL Access

### Short Description:
Create custom shortcuts for URLs. Type "go [word]" in the address bar to navigate instantly. Pro version includes unlimited shortcuts and privacy features.

### Detailed Description:
```
🚀 URShorter - The Ultimate URL Shortcut Extension

Transform your browsing experience with URShorter! Create custom word-based shortcuts for your favorite websites and access them instantly from the address bar.

✨ KEY FEATURES:
• Type "go [word]" in the address bar to navigate instantly
• Create up to 20 shortcuts (Free) or unlimited (Pro)
• Incognito mode support for private browsing
• Built-in URL safety checking
• Smart Google search fallback
• Modern, intuitive interface

🔓 PRO FEATURES ($4.99 one-time):
• Unlimited URL shortcuts
• Hidden shortcuts with PIN protection
• Advanced security settings
• Priority customer support
• Lifetime license - no subscriptions!

🛡️ PRIVACY & SECURITY:
• Smart URL safety checking with pattern detection
• Local storage - your data stays private
• Optional incognito mode for sensitive sites
• Pro version includes enhanced security features

💡 HOW TO USE:
1. Click the extension icon to add shortcuts
2. Enter a word and target URL
3. Type "go [word]" in the address bar
4. Navigate instantly to your saved sites!

Perfect for developers, researchers, students, and anyone who visits the same sites regularly. Boost your productivity and save time with URShorter!

🌐 Website: https://urshorter.com
📧 Support: support@urshorter.com
```

### Categories:
- Productivity
- Developer Tools

### Keywords:
- URL shortcuts
- Quick access
- Productivity
- Bookmarks
- Navigation
- Omnibox
- Address bar

## 🎯 Marketing Strategy

### Target Audience:
- **Developers** - Quick access to documentation, repos, tools
- **Students** - Fast navigation to learning resources
- **Professionals** - Streamlined workflow for work sites
- **Power Users** - Enhanced browsing efficiency

### Key Selling Points:
1. **Time Saver** - Instant access to frequently visited sites
2. **Simple to Use** - Just type "go [word]" in address bar
3. **Affordable Pro** - One-time $4.99 payment, no subscriptions
4. **Privacy Focused** - Data stays local, optional security features
5. **Modern Design** - Clean, professional interface

## 📊 Monetization

### Revenue Model:
- **Freemium** - Free version with 20 shortcuts
- **Pro Upgrade** - $4.99 one-time payment
- **Target** - 2-5% conversion rate (industry standard)

### Pro Features Value:
- Unlimited shortcuts (vs 20 limit)
- Hidden shortcuts with security
- Advanced privacy features
- Priority support

## 🚀 Launch Checklist

### Before Submission:
- [ ] All icons added to `images/` folder
- [ ] Extension tested in Chrome
- [ ] Pro unlock code verified
- [ ] Website URL updated in manifest
- [ ] All features working correctly
- [ ] Privacy policy created
- [ ] Support email configured

### Chrome Web Store:
- [ ] Developer account created
- [ ] Extension package zipped
- [ ] Store listing completed
- [ ] Screenshots and promotional images ready
- [ ] Privacy policy linked
- [ ] Payment setup for Pro features

### Marketing:
- [ ] Website live at urshorter.com
- [ ] PayPal integration working
- [ ] Email delivery system active
- [ ] Social media accounts created
- [ ] Launch announcement prepared

## 📞 Support

### For Users:
- **Website**: https://urshorter.com
- **Email**: support@urshorter.com
- **Pro Code Issues**: Include transaction ID

### For Developers:
- **Source Code**: Available in parent directory
- **Documentation**: See individual file comments
- **Security**: Local pattern-based URL safety checking

## 📄 License

This extension is proprietary software. All rights reserved.

---

**Ready to launch your URShorter extension! 🚀**

**Next Steps:**
1. Add icons to `images/` folder
2. Test the extension thoroughly
3. Submit to Chrome Web Store
4. Launch marketing campaign
5. Monitor user feedback and iterate

**Expected Timeline:**
- Chrome Web Store review: 1-7 days
- Initial users: Within first week
- Revenue generation: Immediate with Pro sales
- Growth: Depends on marketing efforts

**Success Metrics:**
- Downloads: Track weekly growth
- Conversion Rate: Monitor free → Pro upgrades
- User Ratings: Maintain 4+ stars
- Revenue: Track monthly Pro sales

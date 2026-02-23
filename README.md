# Cookie Manager - Chrome Extension

A simple Chrome extension to export and import cookies from all websites. Perfect for backing up cookies before formatting your PC.

## Features

- ✅ Export all cookies to a JSON file
- ✅ Import cookies from a JSON file
- ✅ Filter cookies by domain (include/exclude)
- ✅ View total cookie count
- ✅ Simple, functional UI
- ✅ Works with all Chromium-based browsers (Chrome, Edge, Brave, Opera)

## Installation

### Method 1: Load Unpacked (Developer Mode)

1. Open your Chrome-based browser
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the `CookieManager` folder
6. The extension icon should appear in your toolbar

### Method 2: Pin Extension

After installation, click the puzzle piece icon in your toolbar and pin "Cookie Manager" for easy access.

## Usage

### Export All Cookies

1. Click the Cookie Manager extension icon
2. Click **Export All Cookies**
3. A JSON file will download automatically (`cookies-{timestamp}.json`)
4. Store this file safely (contains sensitive session data!)

### Import Cookies

1. Click the Cookie Manager extension icon
2. Click **Import Cookies**
3. Select your previously exported JSON file
4. Wait for the import to complete
5. You should now be logged into your websites again

### Filter Cookies by Domain

#### Include Only Specific Domains

1. Enter domains in the "Include domains" field (comma-separated)
   - Example: `google.com, github.com, facebook.com`
2. Click **Export Filtered**
3. Only cookies from those domains will be exported

#### Exclude Specific Domains

1. Enter domains in the "Exclude domains" field (comma-separated)
   - Example: `ads.com, tracker.com, analytics.com`
2. Click **Export Filtered**
3. All cookies EXCEPT those from excluded domains will be exported

#### Combine Filters

You can use both include and exclude filters together:
- Include filter is applied first
- Then exclude filter removes unwanted domains
- Example: Include "google" but exclude "google-analytics"

## File Format

Exported JSON structure:

```json
{
  "exportDate": "2026-02-23T10:30:00.000Z",
  "version": 1,
  "totalCookies": 1234,
  "cookies": [
    {
      "name": "sessionId",
      "value": "abc123xyz",
      "domain": ".example.com",
      "path": "/",
      "secure": true,
      "httpOnly": false,
      "sameSite": "Lax",
      "expirationDate": 1735689600
    }
  ]
}
```

## Important Notes

### Security Warnings

⚠️ **Exported files contain sensitive data!**
- Cookie files contain session tokens and authentication data
- Anyone with access to these files can impersonate you on websites
- Store exported files securely (encrypted drive, password manager)
- Never share cookie files with others
- Delete old exports when no longer needed

### Limitations

- **httpOnly cookies**: Can be exported but cannot be reimported (browser security restriction)
- **Session cookies**: May expire quickly after import
- **Some cookies may fail**: This is normal due to browser security policies
- **Browser must be open**: Chrome APIs only work when browser is running

### Browser Compatibility

Tested and working on:
- ✅ Google Chrome
- ✅ Microsoft Edge
- ✅ Brave Browser
- ✅ Opera Browser
- ✅ Any Chromium-based browser

## Use Cases

1. **PC Formatting**: Export cookies before formatting, import after reinstalling browser
2. **Browser Migration**: Transfer cookies between different browsers
3. **Backup**: Regular backups of important sessions
4. **Development**: Save/restore test environments
5. **Multi-Device**: Sync cookies between different computers (manual transfer)

## Troubleshooting

### "No cookies to export"
- Make sure you've visited websites and are logged in
- Check if you're in incognito mode (different cookie storage)

### Import shows "X failed"
- Normal - some cookies cannot be restored due to httpOnly or other restrictions
- Most important session cookies should still work

### Extension not working
- Make sure you granted all permissions when installing
- Try reloading the extension in `chrome://extensions/`
- Check browser console for errors (F12 → Console)

### Cookies not persisting after import
- Some cookies are session-only and expire when browser closes
- Check if the cookie has a valid `expirationDate` in the JSON file

## Development

### File Structure

```
CookieManager/
├── manifest.json       # Extension configuration
├── popup.html         # Main UI
├── popup.js           # Core logic
├── styles.css         # Styling
├── icons/
│   ├── icon-48.png   # 48x48 icon
│   └── icon-128.png  # 128x128 icon
└── README.md         # This file
```

### Technologies Used

- Vanilla JavaScript (no frameworks)
- Chrome Extensions API (Manifest V3)
- Chrome Cookies API

### Building

No build process required! Just load the folder as an unpacked extension.

## Privacy

This extension:
- ✅ Works completely offline (no network requests)
- ✅ Does not send data anywhere
- ✅ Does not track usage
- ✅ Stores nothing except what you explicitly export
- ✅ Open source - you can review all code

## License

Free to use for personal and commercial purposes.

## Support

For issues or questions, check:
1. This README troubleshooting section
2. Browser console for error messages
3. Ensure all permissions are granted

## Version History

### v1.0.0 (2026-02-23)
- Initial release
- Export/import all cookies
- Domain filtering (include/exclude)
- Cookie count display
- Simple, functional UI

# 🏗️ Build Guide - TypeScript + React Version

## Prerequisites

- **Node.js** 18+ and npm
- Chrome browser for testing

## Initial Setup

```bash
# Install dependencies
npm install
```

## Development

### Build in Development Mode (with watch)
```bash
npm run dev
```

This will:
- Build the extension in development mode
- Watch for changes and rebuild automatically
- Output to `dist/` directory
- Include source maps for debugging

### Build for Production
```bash
npm run build
```

This will:
- Build optimized production bundle
- Minify code
- Output to `dist/` directory

### Type Checking
```bash
npm run type-check
```

Check TypeScript types without building.

## Loading the Extension

1. Build the extension: `npm run build`
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked**
5. Select the `dist/` folder

## Project Structure

```
src/
├── types/
│   └── index.ts              # TypeScript type definitions
├── background/
│   └── background.ts         # Service worker
├── content/
│   └── content.ts           # Content script
└── sidepanel/
    ├── App.tsx              # Main React component
    ├── index.tsx            # Entry point
    ├── index.html           # HTML template
    ├── styles.css           # Styles
    ├── components/          # React components
    │   ├── Header.tsx
    │   ├── Settings.tsx
    │   ├── ArticleInfo.tsx
    │   ├── ExplanationPanel.tsx
    │   └── DiagramTabs.tsx
    └── hooks/               # Custom React hooks
        ├── useOpenAI.ts
        └── useArticle.ts
```

## Development Workflow

1. **Start development mode:**
   ```bash
   npm run dev
   ```

2. **Make changes** to TypeScript/React files in `src/`

3. **Webpack automatically rebuilds** when files change

4. **Reload extension** in Chrome:
   - Go to `chrome://extensions/`
   - Click the refresh icon on the extension card
   - Or reload the page you're testing on

5. **Test your changes**

## Build Output

The `dist/` folder contains:
```
dist/
├── sidepanel.html          # Side panel HTML
├── sidepanel.js            # Side panel bundle
├── background.js           # Background script
├── content.js              # Content script
├── vendor.js               # Vendor libraries (React, Mermaid, etc.)
├── manifest.json           # Extension manifest
├── libs/
│   └── readability.js      # Readability library
└── icons/                  # Extension icons
```

## Troubleshooting

### Build Errors

**Module not found errors:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors:**
```bash
npm run type-check
```

### Extension Not Loading

- Make sure you load the `dist/` folder, not the root folder
- Check that `dist/manifest.json` exists
- Look for errors in Chrome DevTools console

### Changes Not Reflecting

- Make sure `npm run dev` is running
- Reload the extension in `chrome://extensions/`
- Hard refresh the page you're testing (Cmd+Shift+R)

## Benefits of TypeScript + React

✅ **Type Safety** - Catch errors at compile time  
✅ **Better IDE Support** - Autocomplete and refactoring  
✅ **Component Reusability** - Modular React components  
✅ **Modern Tooling** - Hot reload, source maps, minification  
✅ **Easier Testing** - React Testing Library support  
✅ **Maintainability** - Clear interfaces and component structure  

## Migration Notes

The extension is now built from TypeScript + React source files:
- Original `background.js` → `src/background/background.ts`
- Original `content/content.js` → `src/content/content.ts`
- Original `sidepanel/*.{js,html,css}` → `src/sidepanel/**/*`

All functionality remains the same, just with better tooling! 🎉


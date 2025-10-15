# 📊 Article Visualizer - Chrome Extension

A powerful Chrome extension that automatically visualizes article content with interactive diagrams in a side panel. Perfect for understanding the structure and key concepts of news articles, blog posts, and documentation.

## ✨ Features

- **🤖 AI-Powered Analysis**: Uses OpenAI's GPT models to intelligently understand and visualize articles
- **🎯 One-Click Visualization**: Click the extension icon to instantly visualize any article
- **📊 Multiple Diagram Types**:
  - **Article Structure Tree**: AI-generated hierarchy showing logical organization
  - **Key Points Flow**: Sequential diagram of main ideas identified by AI
  - **Concept Map**: Network visualization of key concepts and their relationships
- **🔍 Smart Content Extraction**: Uses Mozilla's Readability library for accurate article detection
- **🎨 Clean, Modern UI**: Beautiful side panel interface with smooth animations
- **🔐 Privacy-Focused**: API key stored locally, content only sent to OpenAI for analysis
- **📱 Responsive Design**: Works seamlessly on any screen size
- **⚙️ Configurable Models**: Choose between GPT-4o, GPT-4o Mini, or GPT-3.5 Turbo

## 🚀 Installation

### Install from Source

1. **Clone or download this repository**:
   ```bash
   git clone <your-repo-url>
   cd article-visualizer
   ```

2. **Open Chrome and navigate to**:
   ```
   chrome://extensions/
   ```

3. **Enable "Developer mode"** (toggle in the top-right corner)

4. **Click "Load unpacked"** and select the extension directory

5. **The Article Visualizer icon** should now appear in your Chrome toolbar

### Verify Installation

- You should see the Article Visualizer icon in your Chrome toolbar
- The extension should have permissions for all websites
- Click the icon to test the side panel

## 📖 How to Use

### Initial Setup

1. **Get an OpenAI API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/api-keys)
   - Sign up or log in
   - Create a new API key
   - Copy the key (starts with `sk-...`)

2. **Configure the Extension**:
   - Click the Article Visualizer icon in your toolbar
   - Click the settings (⚙️) button
   - Paste your API key
   - Select your preferred model:
     - **GPT-4o Mini** - Fastest and most cost-effective (recommended)
     - **GPT-4o** - More accurate for complex articles
     - **GPT-3.5 Turbo** - Budget option
   - Click "Save Settings"

### Basic Usage

1. **Navigate to any article** (news site, blog, documentation page)
2. **Click the Article Visualizer icon** in your Chrome toolbar
3. **Wait for AI analysis** - the extension will extract content and generate intelligent visualizations
4. **Explore different views** using the tabs:
   - **Structure**: AI-generated hierarchy of the article's organization
   - **Key Points**: Logical flow of main ideas identified by AI
   - **Concepts**: Relationship map of key concepts

### Supported Content Types

The extension works best on:
- 📰 News articles (CNN, NYTimes, Medium, etc.)
- 📝 Blog posts (WordPress, Ghost, Substack, etc.)
- 📚 Documentation (GitHub wikis, technical docs, etc.)
- 📄 Long-form content with clear heading structure

### Tips for Best Results

- **Articles with clear headings** (H1, H2, H3) generate the most detailed structure diagrams
- **Well-organized content** with proper paragraph breaks produces better key point extraction
- **Longer articles** (500+ words) provide more comprehensive visualizations
- If no article is detected, try **refreshing the page** and clicking the icon again

## 🛠️ Technical Details

### Architecture

```
article-visualizer/
├── manifest.json           # Extension configuration (Manifest V3)
├── background.js          # Service worker for side panel management
├── content/
│   └── content.js        # Article extraction and analysis
├── sidepanel/
│   ├── sidepanel.html    # Side panel interface
│   ├── sidepanel.js      # Diagram generation logic
│   └── sidepanel.css     # Modern UI styling
├── libs/
│   └── readability.js    # Mozilla Readability library
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Technologies Used

- **Chrome Manifest V3**: Latest extension platform
- **Side Panel API**: Native Chrome side panel support
- **@mozilla/readability**: Article content extraction
- **Mermaid.js**: Diagram generation and rendering
- **Vanilla JavaScript**: No framework dependencies for maximum performance

### Key Components

#### Content Script (`content.js`)
- Runs on every webpage
- Uses Readability to parse article content
- Extracts headings, paragraphs, and lists
- Identifies key points and structure
- Sends data to side panel

#### Side Panel (`sidepanel.js`)
- Receives article data
- Generates Mermaid diagram syntax
- Renders three types of visualizations
- Manages UI states and user interactions

#### Background Service Worker (`background.js`)
- Opens side panel on icon click
- Routes messages between content script and side panel
- Manages extension lifecycle

### Permissions

The extension requires:
- `sidePanel`: To display the visualization panel
- `activeTab`: To access the current tab's content
- `scripting`: To inject the content script
- `storage`: To securely store your API key locally
- `<all_urls>`: To work on any website

### API Costs

The extension uses OpenAI's API, which has costs associated with usage:
- **GPT-4o Mini**: ~$0.0001-0.0003 per article (recommended)
- **GPT-4o**: ~$0.001-0.003 per article
- **GPT-3.5 Turbo**: ~$0.00005-0.0001 per article

Most users will spend less than $0.10 per month with typical usage.

## 🎨 Customization

### Modifying Diagram Styles

Edit the Mermaid theme in `sidepanel/sidepanel.js`:

```javascript
mermaid.initialize({
  theme: 'default', // Options: 'default', 'dark', 'forest', 'neutral'
  themeVariables: {
    primaryColor: '#e0e7ff',
    primaryTextColor: '#1e293b',
    primaryBorderColor: '#4f46e5',
    // ... customize colors
  }
});
```

### Adjusting Extraction Logic

Modify extraction parameters in `content/content.js`:

```javascript
// Change number of key points
const keyPoints = extractKeyPoints(paragraphs).slice(0, 8); // Default: 8

// Adjust text length limits
.substring(0, 100); // Modify character limits
```

### Styling the Side Panel

Edit `sidepanel/sidepanel.css` to customize:
- Color scheme (CSS variables in `:root`)
- Layout and spacing
- Fonts and typography
- Animations and transitions

## 🐛 Troubleshooting

### Extension Not Working

**Problem**: Asked to configure API key on first launch
- **Solution**: This is expected! Click the settings button and add your OpenAI API key
- **Solution**: Get a key from https://platform.openai.com/api-keys

**Problem**: "API error" or failed to analyze
- **Solution**: Check that your API key is correct in settings
- **Solution**: Verify your OpenAI account has available credits
- **Solution**: Try a different model (GPT-4o Mini is most reliable)

**Problem**: Icon doesn't appear or side panel won't open
- **Solution**: Make sure Developer Mode is enabled in `chrome://extensions/`
- **Solution**: Try reloading the extension

**Problem**: "No article detected" error
- **Solution**: The page might not have article content - try a different page
- **Solution**: Some websites block content extraction - this is expected behavior
- **Solution**: Refresh the page and wait for it to fully load before clicking the icon

### Diagrams Not Rendering

**Problem**: Blank diagrams or loading spinner stays forever
- **Solution**: Check the browser console for errors (F12 → Console tab)
- **Solution**: The article might be too long or complex - try a different article
- **Solution**: Refresh the side panel using the refresh button

### Content Script Errors

**Problem**: "Could not connect to the page" error
- **Solution**: Refresh the webpage and try again
- **Solution**: Some pages (like Chrome internal pages) can't have scripts injected
- **Solution**: Make sure the extension has permissions for the current website

## 🔧 Development

### Local Development

1. Make your changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the Article Visualizer extension
4. Test your changes

### Debugging

- **Content Script**: Open DevTools on the webpage (F12)
- **Side Panel**: Right-click the side panel → Inspect
- **Background Script**: `chrome://extensions/` → Details → Inspect service worker

### Testing

Test on various types of content:
- Short articles (< 500 words)
- Long articles (> 2000 words)
- Technical documentation
- Blog posts with images
- Pages with nested headings

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📬 Support

If you encounter any issues or have questions:
1. Check the Troubleshooting section above
2. Look for similar issues in the repository
3. Open a new issue with details about your problem

## 🎯 Future Enhancements

Potential features for future versions:
- Export diagrams as images
- Dark mode support
- Customizable diagram themes
- Save and compare multiple articles
- Summary generation
- Additional diagram types (timelines, mind maps)
- Keyboard shortcuts

## 🙏 Credits

- **Mozilla Readability**: Article extraction library
- **Mermaid.js**: Diagram generation library
- **Chrome Extensions**: Platform and APIs

---

**Made with ❤️ for better content understanding**

Enjoy visualizing articles! 📊✨


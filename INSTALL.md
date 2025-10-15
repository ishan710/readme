# 🚀 Quick Installation Guide

## Install the Article Visualizer Extension

### Step 1: Open Chrome Extensions Page
1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Or click the three-dot menu → More Tools → Extensions

### Step 2: Enable Developer Mode
1. Look for the **"Developer mode"** toggle in the top-right corner
2. Click to **enable** it
3. New buttons will appear: "Load unpacked", "Pack extension", "Update"

### Step 3: Load the Extension
1. Click the **"Load unpacked"** button
2. Navigate to the folder containing this extension:
   ```
   /Users/ishanmalhotra/Desktop/Dev/readme
   ```
3. Select the **readme** folder and click "Select" (or "Open")

### Step 4: Verify Installation
✅ You should see "Article Visualizer" in your extensions list  
✅ The extension icon should appear in your Chrome toolbar  
✅ Extension should show as "Enabled"

## 🔑 Configure Your API Key

### Get OpenAI API Key:
1. Visit **https://platform.openai.com/api-keys**
2. Sign up or log in to your OpenAI account
3. Click **"Create new secret key"**
4. Copy the key (starts with `sk-...`)
5. **Save it somewhere safe** - you won't be able to see it again!

### Add to Extension:
1. Click the **Article Visualizer** icon in your toolbar
2. Click the **⚙️ Settings** button (top-right)
3. Paste your API key in the field
4. Select a model:
   - **GPT-4o Mini** (recommended) - Fast and cheap (~$0.0002/article)
   - **GPT-4o** - More accurate for complex content
   - **GPT-3.5 Turbo** - Budget option
5. Click **"Save Settings"**
6. You'll see a success message ✓

**Note**: Your API key is stored locally in your browser and never shared with anyone except OpenAI when analyzing articles.

## 🎯 Test It Out

### Quick Test:
1. Go to any news article, for example:
   - https://medium.com (any article)
   - https://www.theverge.com (any article)
   - https://dev.to (any article)

2. Click the **Article Visualizer** icon in your toolbar

3. The side panel should open and show:
   - Loading spinner
   - "Analyzing article with AI..."
   - Article title and metadata
   - Three tabs: Structure, Key Points, Concepts
   - Interactive AI-generated diagrams

## 🔧 Troubleshooting

### Icon Not Showing?
- **Click the puzzle icon** (Extensions) in Chrome toolbar
- **Pin** the Article Visualizer extension

### Extension Not Loading?
- Make sure you selected the correct folder (the one with `manifest.json`)
- Check that Developer Mode is enabled
- Try clicking the refresh icon on the extension card

### Side Panel Not Opening?
- Refresh the webpage you're trying to analyze
- Make sure the page has loaded completely
- Try a different article/webpage

### "No Article Detected" Error?
This is normal for:
- Chrome internal pages (`chrome://...`)
- Search engine results pages
- Pages without article content
- Some sites that block content extraction

**Try visiting a real article** on sites like Medium, Wikipedia, news sites, or blogs.

### "Please configure your OpenAI API key"?
- Click the **settings (⚙️)** button
- Add your API key from https://platform.openai.com/api-keys
- See the "Configure Your API Key" section above

### API Errors?
- **Invalid API key**: Check you copied the full key correctly
- **Insufficient quota**: Add credits to your OpenAI account
- **Rate limit**: Wait a moment and try again

## 📱 Usage Tips

- Works best on **articles with clear headings** (H1, H2, H3)
- **Longer articles** (500+ words) produce better visualizations
- Use the **refresh button** in the side panel to re-analyze
- Switch between **tabs** to see different visualization types

## 🎉 You're All Set!

The extension is now ready to help you visualize and understand articles better.

Enjoy! 📊✨


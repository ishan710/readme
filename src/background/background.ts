// Background service worker for Article Visualizer extension

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  
  // Open the side panel for the current tab
  await chrome.sidePanel.open({ tabId: tab.id });
  
  // Send message to side panel that it was opened
  chrome.runtime.sendMessage({
    type: 'PANEL_OPENED',
    tabId: tab.id
  }).catch(() => {
    // Side panel might not be ready yet, that's ok
  });
});

// Listen for messages from content script and side panel
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_ARTICLE_DATA') {
    // Forward request to content script in the active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'EXTRACT_ARTICLE' }, (response) => {
          sendResponse(response);
        });
      } else {
        sendResponse({ error: 'No active tab found' });
      }
    });
    return true; // Keep channel open for async response
  }
  
  if (message.type === 'ARTICLE_EXTRACTED') {
    // Forward extracted article data to side panel
    chrome.runtime.sendMessage({
      type: 'ARTICLE_DATA',
      data: message.data
    }).catch(() => {
      // Side panel might not be open, that's ok
    });
    return true;
  }
  
  return false;
});

// Set up side panel behavior
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error) => {
    console.error('Error setting panel behavior:', error);
  });
});

export {};


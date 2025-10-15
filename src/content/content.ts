// Content script for article extraction and analysis

import type { 
  ArticleData, 
  SelectionResponse,
  ArticleHeading,
  ArticleList
} from '../types';

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'EXTRACT_ARTICLE') {
    try {
      const articleData = extractArticleContent();
      sendResponse(articleData);
    } catch (error) {
      sendResponse({ 
        error: 'Failed to extract article',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
    return true;
  }
  
  if (message.type === 'GET_SELECTION') {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim() || '';
    
    if (selectedText) {
      sendResponse({
        success: true,
        text: selectedText,
        length: selectedText.length
      } as SelectionResponse);
    } else {
      sendResponse({
        success: false,
        error: 'No text selected'
      } as SelectionResponse);
    }
    return true;
  }
  
  return false;
});

// Extract article content using Readability
function extractArticleContent(): Partial<ArticleData> {
  // Clone the document to avoid modifying the original
  const documentClone = document.cloneNode(true) as Document;
  
  // Check if Readability is available
  if (typeof (window as any).Readability === 'undefined') {
    return {
      error: 'Readability library not loaded',
      fallback: true,
      data: extractFallbackContent()
    } as any;
  }
  
  // Use Readability to parse the article
  const reader = new (window as any).Readability(documentClone);
  const article = reader.parse();
  
  if (!article) {
    return {
      error: 'No article content detected',
      fallback: true,
      data: extractFallbackContent()
    } as any;
  }
  
  // Analyze the article structure
  const structure = analyzeArticleStructure(article);
  
  return {
    success: true,
    article: {
      title: article.title || document.title,
      byline: article.byline || '',
      excerpt: article.excerpt || '',
      content: article.textContent || '',
      length: article.length || 0,
      publishedTime: article.publishedTime || '',
      siteName: article.siteName || window.location.hostname
    },
    structure: structure,
    url: window.location.href
  };
}

// Fallback content extraction if Readability fails
function extractFallbackContent() {
  const title = document.title;
  const headings = extractHeadings();
  const paragraphs = Array.from(document.querySelectorAll('p'))
    .map(p => p.textContent?.trim() || '')
    .filter(text => text.length > 50)
    .slice(0, 20);
  
  return {
    title: title,
    content: paragraphs.join('\n\n'),
    headings: headings,
    url: window.location.href
  };
}

// Extract heading structure from the page
function extractHeadings(): ArticleHeading[] {
  const headings: ArticleHeading[] = [];
  const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headingElements.forEach((heading) => {
    const level = parseInt(heading.tagName.substring(1));
    const text = heading.textContent?.trim() || '';
    
    if (text && text.length > 0) {
      headings.push({
        level: level,
        text: text,
        id: heading.id || generateId(text)
      });
    }
  });
  
  return headings;
}

// Analyze article structure to generate diagram data
function analyzeArticleStructure(article: any) {
  // Parse the HTML content to extract structure
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = article.content;
  
  // Extract headings
  const headings: ArticleHeading[] = [];
  const headingElements = tempDiv.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headingElements.forEach((heading) => {
    const level = parseInt(heading.tagName.substring(1));
    const text = heading.textContent?.trim() || '';
    
    if (text && text.length > 0 && text.length < 200) {
      headings.push({
        level: level,
        text: sanitizeText(text)
      });
    }
  });
  
  // Extract key points from paragraphs
  const paragraphs = Array.from(tempDiv.querySelectorAll('p'));
  const keyPoints = extractKeyPoints(paragraphs);
  
  // Extract lists
  const lists = extractLists(tempDiv);
  
  return {
    headings: headings,
    keyPoints: keyPoints,
    lists: lists,
    wordCount: article.textContent.split(/\s+/).length
  };
}

// Extract key points from paragraphs
function extractKeyPoints(paragraphs: Element[]): string[] {
  const points: string[] = [];
  
  paragraphs.forEach((p) => {
    const text = p.textContent?.trim() || '';
    
    // Look for paragraphs that might be key points
    if (text.length > 100 && text.length < 500) {
      const firstSentence = text.split(/[.!?]/)[0];
      if (firstSentence && firstSentence.length > 30 && firstSentence.length < 200) {
        points.push(sanitizeText(firstSentence));
      }
    }
  });
  
  return points.slice(0, 8);
}

// Extract lists from content
function extractLists(container: HTMLElement): ArticleList[] {
  const lists: ArticleList[] = [];
  const listElements = container.querySelectorAll('ul, ol');
  
  listElements.forEach((list) => {
    const items = Array.from(list.querySelectorAll('li'))
      .map(li => sanitizeText(li.textContent?.trim() || ''))
      .filter(text => text.length > 0 && text.length < 200);
    
    if (items.length > 0 && items.length <= 10) {
      lists.push({
        type: list.tagName.toLowerCase() as 'ul' | 'ol',
        items: items
      });
    }
  });
  
  return lists.slice(0, 3);
}

// Sanitize text for use in diagrams
function sanitizeText(text: string): string {
  return text
    .replace(/[\r\n]+/g, ' ')
    .replace(/["\[\]{}()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 100);
}

// Generate a simple ID from text
function generateId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .substring(0, 50);
}

// Auto-extract on page load if needed
if (document.readyState === 'complete') {
  setTimeout(() => {
    const articleData = extractArticleContent();
    if (articleData.success || articleData.fallback) {
      chrome.runtime.sendMessage({
        type: 'ARTICLE_EXTRACTED',
        data: articleData
      }).catch(() => {});
    }
  }, 500);
} else {
  window.addEventListener('load', () => {
    setTimeout(() => {
      const articleData = extractArticleContent();
      if (articleData.success || articleData.fallback) {
        chrome.runtime.sendMessage({
          type: 'ARTICLE_EXTRACTED',
          data: articleData
        }).catch(() => {});
      }
    }, 500);
  });
}

export {};


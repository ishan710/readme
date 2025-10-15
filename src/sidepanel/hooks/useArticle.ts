import { useState, useCallback, useEffect } from 'react';
import type { ArticleData, SelectionResponse } from '@/types';

interface UseArticleReturn {
  articleData: ArticleData | null;
  selectedText: string | null;
  loadArticle: () => Promise<void>;
  getSelection: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export const useArticle = (): UseArticleReturn => {
  const [articleData, setArticleData] = useState<ArticleData | null>(null);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ensureContentScriptLoaded = useCallback(async (tabId: number): Promise<void> => {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['libs/readability.js', 'content.js']
      });
    } catch (error) {
      console.log('Content script injection note:', error);
    }
  }, []);

  const loadArticle = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const currentTab = tabs[0];

      if (!currentTab || !currentTab.id) {
        setError('No active tab found');
        setIsLoading(false);
        return;
      }

      if (currentTab.url?.startsWith('chrome://') || currentTab.url?.startsWith('chrome-extension://')) {
        setError('Cannot analyze Chrome internal pages');
        setIsLoading(false);
        return;
      }

      await ensureContentScriptLoaded(currentTab.id);

      chrome.tabs.sendMessage(currentTab.id, { type: 'EXTRACT_ARTICLE' }, (response: ArticleData) => {
        if (chrome.runtime.lastError) {
          setError('Could not connect to the page. Please refresh and try again.');
          setIsLoading(false);
          return;
        }

        if (response.error && !response.fallback) {
          setError(response.error);
        } else {
          setArticleData(response);
        }
        setIsLoading(false);
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load article';
      setError(errorMsg);
      setIsLoading(false);
    }
  }, [ensureContentScriptLoaded]);

  const getSelection = useCallback(async () => {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const currentTab = tabs[0];

      if (!currentTab?.id) return;
      if (currentTab.url?.startsWith('chrome://') || currentTab.url?.startsWith('chrome-extension://')) {
        return;
      }

      chrome.tabs.sendMessage(currentTab.id, { type: 'GET_SELECTION' }, (response: SelectionResponse) => {
        if (chrome.runtime.lastError || !response) {
          setSelectedText(null);
          return;
        }

        if (response.success && response.text && response.text.length > 10) {
          setSelectedText(response.text);
        } else {
          setSelectedText(null);
        }
      });
    } catch (error) {
      setSelectedText(null);
    }
  }, []);

  // Check for text selection periodically
  useEffect(() => {
    if (!articleData) return;

    const interval = setInterval(getSelection, 500);
    return () => clearInterval(interval);
  }, [articleData, getSelection]);

  return {
    articleData,
    selectedText,
    loadArticle,
    getSelection,
    isLoading,
    error
  };
};


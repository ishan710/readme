import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Settings } from './components/Settings';
import { ArticleInfo } from './components/ArticleInfo';
import { ExplanationPanel } from './components/ExplanationPanel';
import { DiagramTabs } from './components/DiagramTabs';
import { useArticle } from './hooks/useArticle';
import { useOpenAI } from './hooks/useOpenAI';
import type { OpenAISettings, StateType } from '@/types';
import './styles.css';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [model, setModel] = useState<'gpt-4o-mini' | 'gpt-4o' | 'gpt-3.5-turbo'>('gpt-4o-mini');
  const [showSettings, setShowSettings] = useState(false);
  const [state, setState] = useState<StateType>('loading');
  const [explanation, setExplanation] = useState<string>('');
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationLoading, setExplanationLoading] = useState(false);

  const { articleData, selectedText, loadArticle, isLoading, error } = useArticle();
  const { callOpenAI, explainText } = useOpenAI(apiKey, model);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Auto-trigger explanation when text is selected
  useEffect(() => {
    if (selectedText && selectedText.length > 10 && apiKey && articleData) {
      handleExplainSelection();
    } else {
      setShowExplanation(false);
    }
  }, [selectedText]);

  // Load article when API key is set
  useEffect(() => {
    if (apiKey && !articleData) {
      loadArticle();
    }
  }, [apiKey]);

  // Update state based on loading/error/data
  useEffect(() => {
    if (isLoading) {
      setState('loading');
    } else if (error) {
      setState('error');
    } else if (!apiKey) {
      setState('error');
      setShowSettings(true);
    } else if (articleData) {
      setState('content');
    } else {
      setState('empty');
    }
  }, [isLoading, error, apiKey, articleData]);

  const loadSettings = async () => {
    try {
      const result = await chrome.storage.local.get(['openai_api_key', 'openai_model']);
      setApiKey(result.openai_api_key || null);
      setModel(result.openai_model || 'gpt-4o-mini');
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (settings: OpenAISettings) => {
    try {
      await chrome.storage.local.set({
        openai_api_key: settings.apiKey,
        openai_model: settings.model
      });
      setApiKey(settings.apiKey);
      setModel(settings.model);
      loadArticle();
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const handleExplainSelection = async () => {
    if (!selectedText || !apiKey) return;

    setShowExplanation(true);
    setExplanationLoading(true);
    setExplanation('');

    try {
      const articleContext = articleData?.article?.title || undefined;
      const result = await explainText(selectedText, articleContext);
      setExplanation(result);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      setExplanation(`Error generating explanation: ${errorMsg}`);
    } finally {
      setExplanationLoading(false);
    }
  };

  return (
    <div className="container">
      <Header
        onSettingsClick={() => setShowSettings(true)}
        onRefreshClick={loadArticle}
      />

      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={saveSettings}
        currentSettings={apiKey ? { apiKey, model } : null}
      />

      {state === 'loading' && (
        <div className="state-container">
          <div className="spinner"></div>
          <p className="state-text">Analyzing article...</p>
        </div>
      )}

      {state === 'error' && (
        <div className="state-container">
          <svg className="state-icon error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p className="state-text">{error || 'Please configure your OpenAI API key to use this extension.'}</p>
          {!apiKey && <p className="state-subtext">Click the settings button above to get started.</p>}
        </div>
      )}

      {state === 'empty' && (
        <div className="state-container">
          <svg className="state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <path d="M14 2v6h6"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <line x1="10" y1="9" x2="8" y2="9"/>
          </svg>
          <p className="state-text">Navigate to an article to visualize</p>
          <p className="state-subtext">Open a news article, blog post, or documentation page to see its structure visualized.</p>
        </div>
      )}

      {state === 'content' && articleData && (
        <div className="content">
          <ArticleInfo articleData={articleData} />

          {showExplanation && selectedText && (
            <ExplanationPanel
              selectedText={selectedText}
              explanation={explanation}
              isLoading={explanationLoading}
              onClose={() => setShowExplanation(false)}
            />
          )}

          <DiagramTabs
            articleData={articleData}
            apiKey={apiKey!}
            callOpenAI={callOpenAI}
          />
        </div>
      )}
    </div>
  );
};

export default App;


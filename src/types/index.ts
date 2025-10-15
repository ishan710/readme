// Type definitions for Article Visualizer

export interface ArticleHeading {
  level: number;
  text: string;
  id?: string;
}

export interface ArticleList {
  type: 'ul' | 'ol';
  items: string[];
}

export interface ArticleStructure {
  headings: ArticleHeading[];
  keyPoints: string[];
  lists: ArticleList[];
  wordCount: number;
}

export interface Article {
  title: string;
  byline?: string;
  excerpt?: string;
  content: string;
  length?: number;
  publishedTime?: string;
  siteName?: string;
}

export interface ArticleData {
  success?: boolean;
  error?: string;
  fallback?: boolean;
  article: Article;
  structure: ArticleStructure;
  url: string;
}

export interface MessageExtractArticle {
  type: 'EXTRACT_ARTICLE';
}

export interface MessageGetSelection {
  type: 'GET_SELECTION';
}

export interface MessageArticleData {
  type: 'ARTICLE_DATA';
  data: ArticleData;
}

export interface MessagePanelOpened {
  type: 'PANEL_OPENED';
  tabId: number;
}

export interface SelectionResponse {
  success: boolean;
  text?: string;
  length?: number;
  error?: string;
}

export interface OpenAISettings {
  apiKey: string;
  model: 'gpt-4o-mini' | 'gpt-4o' | 'gpt-3.5-turbo';
}

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenAIRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature: number;
  max_tokens: number;
}

export interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export interface OpenAIError {
  error: {
    message: string;
  };
}

export type TabName = 'structure' | 'keypoints' | 'concepts';

export type StateType = 'loading' | 'error' | 'empty' | 'content';


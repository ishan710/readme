import { useState, useCallback } from 'react';
import type { OpenAIRequest, OpenAIResponse, OpenAIError } from '@/types';

interface UseOpenAIReturn {
  callOpenAI: (prompt: string, temperature?: number, systemPrompt?: string) => Promise<string>;
  explainText: (selectedText: string, articleContext?: string) => Promise<string>;
  isLoading: boolean;
  error: string | null;
}

export const useOpenAI = (apiKey: string | null, model: string): UseOpenAIReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callOpenAI = useCallback(async (
    prompt: string, 
    temperature = 0.3, 
    systemPrompt = 'You are an expert at analyzing article content and creating clear, valid Mermaid diagram syntax. Always return ONLY valid Mermaid code with no explanations or markdown formatting.'
  ): Promise<string> => {
    if (!apiKey) {
      throw new Error('API key not configured');
    }

    setIsLoading(true);
    setError(null);

    try {
      const request: OpenAIRequest = {
        model: model,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature,
        max_tokens: 1000
      };

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        let errorMessage = `API error: ${response.status}`;
        try {
          const error: OpenAIError = await response.json();
          errorMessage = error.error?.message || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data: OpenAIResponse = await response.json();
      return data.choices[0].message.content.trim();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, model]);

  const explainText = useCallback(async (selectedText: string, articleContext?: string): Promise<string> => {
    if (!apiKey) {
      throw new Error('API key not configured');
    }

    setIsLoading(true);
    setError(null);

    try {
      const contextPrefix = articleContext ? `From article: "${articleContext}"\n\n` : '';
      
      const request: OpenAIRequest = {
        model: model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that provides brief, clear explanations. Keep responses concise (2-3 sentences max). Focus on the key point. Never use code or diagrams.'
          },
          {
            role: 'user',
            content: `${contextPrefix}Explain this briefly:\n\n"${selectedText}"\n\nKeep it short and simple.`
          }
        ],
        temperature: 0.5,
        max_tokens: 200
      };

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        let errorMessage = `API error: ${response.status}`;
        try {
          const error: OpenAIError = await response.json();
          errorMessage = error.error?.message || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data: OpenAIResponse = await response.json();
      return data.choices[0].message.content.trim();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, model]);

  return { callOpenAI, explainText, isLoading, error };
};


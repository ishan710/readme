import React, { useState, useEffect } from 'react';
import type { OpenAISettings } from '@/types';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: OpenAISettings) => void;
  currentSettings: OpenAISettings | null;
}

export const Settings: React.FC<SettingsProps> = ({ isOpen, onClose, onSave, currentSettings }) => {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState<'gpt-4o-mini' | 'gpt-4o' | 'gpt-3.5-turbo'>('gpt-4o-mini');
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (currentSettings) {
      setApiKey(currentSettings.apiKey);
      setModel(currentSettings.model);
    }
  }, [currentSettings]);

  const handleSave = () => {
    if (!apiKey) {
      setStatus({ message: 'Please enter an API key', type: 'error' });
      return;
    }

    if (!apiKey.startsWith('sk-')) {
      setStatus({ message: 'Invalid API key format. Should start with "sk-"', type: 'error' });
      return;
    }

    onSave({ apiKey, model });
    setStatus({ message: 'Settings saved successfully! ✓', type: 'success' });

    setTimeout(() => {
      onClose();
      setStatus(null);
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>⚙️ Settings</h2>
          <button onClick={onClose} className="btn-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="modal-body">
          <div className="settings-section">
            <label htmlFor="api-key" className="label">
              <strong>OpenAI API Key</strong>
              <span className="label-hint">Required for AI-powered summarization</span>
            </label>
            <input 
              type="password"
              id="api-key"
              className="input"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              autoComplete="off"
            />
            <p className="help-text">
              Get your API key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">OpenAI Platform</a>. 
              Your key is stored locally and never shared.
            </p>
          </div>
          <div className="settings-section">
            <label className="label">
              <strong>Model</strong>
            </label>
            <select 
              id="model-select" 
              className="select"
              value={model}
              onChange={(e) => setModel(e.target.value as any)}
            >
              <option value="gpt-4o-mini">GPT-4o Mini (Faster, Cheaper)</option>
              <option value="gpt-4o">GPT-4o (More Accurate)</option>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Fastest)</option>
            </select>
          </div>
          <div className="settings-actions">
            <button onClick={handleSave} className="btn btn-primary">Save Settings</button>
          </div>
          {status && (
            <div className={`settings-status ${status.type}`}>
              {status.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


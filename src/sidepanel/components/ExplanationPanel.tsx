import React from 'react';

interface ExplanationPanelProps {
  selectedText: string;
  explanation: string;
  isLoading: boolean;
  onClose: () => void;
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  selectedText,
  explanation,
  isLoading,
  onClose
}) => {
  const truncatedText = selectedText.length > 60 
    ? selectedText.substring(0, 60) + '...' 
    : selectedText;
  return (
    <div className="explanation-panel">
      <div className="explanation-header">
        <h3>💡 "{truncatedText}"</h3>
        <button onClick={onClose} className="btn-icon-small">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div className="explanation-content">
        {isLoading ? (
          <div className="explanation-loading">
            <div className="spinner small"></div>
            <span>Generating explanation...</span>
          </div>
        ) : (
          <div className="explanation-text">
            {explanation}
          </div>
        )}
      </div>
    </div>
  );
};


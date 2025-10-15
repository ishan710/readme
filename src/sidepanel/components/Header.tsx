import React from 'react';

interface HeaderProps {
  onSettingsClick: () => void;
  onRefreshClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSettingsClick, onRefreshClick }) => {
  return (
    <header className="header">
      <h1 className="title">
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/>
          <path d="M2 17l10 5 10-5"/>
          <path d="M2 12l10 5 10-5"/>
        </svg>
        Article Visualizer
      </h1>
      <div className="header-actions">
        <button onClick={onSettingsClick} className="btn-icon" title="Settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 1v6m0 6v6m5.656-15.657l-4.243 4.243m-2.827 2.828l-4.242 4.243M23 12h-6m-6 0H1m20.657-5.656l-4.243 4.243m-2.828 2.828l-4.242 4.243"/>
          </svg>
        </button>
        <button onClick={onRefreshClick} className="btn-icon" title="Refresh visualization">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
          </svg>
        </button>
      </div>
    </header>
  );
};


import React from 'react';
import type { ArticleData } from '@/types';

interface ArticleInfoProps {
  articleData: ArticleData;
}

export const ArticleInfo: React.FC<ArticleInfoProps> = ({ articleData }) => {
  const { article, structure } = articleData;
  const readTime = structure.wordCount > 0 ? Math.ceil(structure.wordCount / 200) : 0;

  return (
    <div className="article-info">
      <h2 className="article-title">{article.title || 'Untitled Article'}</h2>
      <div className="article-meta">
        {article.byline && <span className="meta-item">📝 {article.byline}</span>}
        {article.siteName && <span className="meta-item">🌐 {article.siteName}</span>}
        {structure.wordCount > 0 && (
          <span className="meta-item">
            📖 {structure.wordCount} words · {readTime} min read
          </span>
        )}
      </div>
    </div>
  );
};


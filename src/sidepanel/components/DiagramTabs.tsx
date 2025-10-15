import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import type { ArticleData, TabName } from '@/types';

interface DiagramTabsProps {
  articleData: ArticleData;
  apiKey: string;
  callOpenAI: (prompt: string, temperature?: number) => Promise<string>;
}

export const DiagramTabs: React.FC<DiagramTabsProps> = ({ articleData, apiKey, callOpenAI }) => {
  const [activeTab, setActiveTab] = useState<TabName>('structure');
  const [diagrams, setDiagrams] = useState<Record<TabName, string>>({
    structure: '',
    keypoints: '',
    concepts: ''
  });
  const [loading, setLoading] = useState<Record<TabName, boolean>>({
    structure: true,
    keypoints: true,
    concepts: true
  });
  const [errors, setErrors] = useState<Record<TabName, string | null>>({
    structure: null,
    keypoints: null,
    concepts: null
  });

  const diagramRefs = useRef<Record<TabName, HTMLDivElement | null>>({
    structure: null,
    keypoints: null,
    concepts: null
  });

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    });
  }, []);

  useEffect(() => {
    if (articleData && apiKey) {
      generateAllDiagrams();
    }
  }, [articleData, apiKey]);

  const generateAllDiagrams = async () => {
    const title = articleData.article.title;
    const content = articleData.article.content.substring(0, 8000);

    await Promise.allSettled([
      generateDiagram('structure', title, content),
      generateDiagram('keypoints', title, content),
      generateDiagram('concepts', title, content)
    ]);
  };

  const generateDiagram = async (type: TabName, title: string, content: string) => {
    setLoading(prev => ({ ...prev, [type]: true }));
    setErrors(prev => ({ ...prev, [type]: null }));

    try {
      const prompt = getPromptForType(type, title, content);
      const mermaidCode = await callOpenAI(prompt, 0.3);
      const cleanedCode = cleanMermaidCode(mermaidCode);
      
      const diagramId = `mermaid-${type}-${Date.now()}`;
      const { svg } = await mermaid.render(diagramId, cleanedCode);
      
      setDiagrams(prev => ({ ...prev, [type]: svg }));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      setErrors(prev => ({ ...prev, [type]: errorMsg }));
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  const getPromptForType = (type: TabName, title: string, content: string): string => {
    const basePrompt = `Article Title: ${title}\n\nArticle Content:\n${content}\n\n`;

    switch (type) {
      case 'structure':
        return basePrompt + `Generate ONLY valid Mermaid syntax for a flowchart (graph TD) that shows the article's structure with main topic, sections, and subsections. Use simple, clear node labels (max 50 chars each). Include 5-10 nodes maximum. 

Rules:
- Start with: graph TD
- Use format: NodeID["Label Text"]
- Connect with: NodeID1 --> NodeID2
- Keep labels under 50 characters
- Use meaningful node IDs (A, B, C, etc or Topic, Section1, etc)
- No special characters in labels except spaces
- Return ONLY the Mermaid code, no explanations`;

      case 'keypoints':
        return basePrompt + `Generate ONLY valid Mermaid syntax for a left-to-right flowchart (graph LR) showing the flow of 4-6 key points from the article.

Rules:
- Start with: graph LR
- Use format: NodeID["Point description"]
- Connect sequentially: A --> B --> C
- Keep each point under 60 characters
- Use simple node IDs (A, B, C, etc)
- Start with Start([Start]) and end with End([End])
- No special characters in labels except spaces
- Return ONLY the Mermaid code, no explanations`;

      case 'concepts':
        return basePrompt + `Generate ONLY valid Mermaid syntax for a concept map (graph TB) showing the main concept and 4-6 related concepts with their relationships.

Rules:
- Start with: graph TB
- Use format: NodeID["Concept name"]
- Use different arrow types: --> for primary, -.-> for secondary
- Keep concept names under 40 characters
- Use simple node IDs (Main, C1, C2, etc)
- Maximum 7 nodes total
- No special characters in labels except spaces
- Return ONLY the Mermaid code, no explanations`;

      default:
        return '';
    }
  };

  const cleanMermaidCode = (code: string): string => {
    code = code.replace(/```mermaid\n?/g, '').replace(/```\n?/g, '');
    code = code.trim();
    
    if (!code.startsWith('graph ')) {
      throw new Error('Invalid Mermaid syntax: must start with "graph"');
    }
    
    return code;
  };

  return (
    <>
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'structure' ? 'active' : ''}`}
          onClick={() => setActiveTab('structure')}
        >
          <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="6" x2="21" y2="6"/>
            <line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/>
            <line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/>
            <line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
          Structure
        </button>
        <button
          className={`tab ${activeTab === 'keypoints' ? 'active' : ''}`}
          onClick={() => setActiveTab('keypoints')}
        >
          <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          Key Points
        </button>
        <button
          className={`tab ${activeTab === 'concepts' ? 'active' : ''}`}
          onClick={() => setActiveTab('concepts')}
        >
          <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"/>
            <circle cx="19" cy="5" r="2"/>
            <circle cx="5" cy="19" r="2"/>
            <circle cx="19" cy="19" r="2"/>
            <line x1="13.59" y1="13.59" x2="17" y2="17"/>
            <line x1="6.41" y1="17.59" x2="10.41" y2="13.59"/>
            <line x1="13.59" y1="10.41" x2="17" y2="7"/>
          </svg>
          Concepts
        </button>
      </div>

      <div className="diagram-container">
        {(['structure', 'keypoints', 'concepts'] as TabName[]).map((tab) => (
          <div
            key={tab}
            className={`diagram-panel ${activeTab === tab ? 'active' : ''}`}
          >
            {loading[tab] ? (
              <div className="diagram-loading">
                <div className="spinner small"></div>
                <span>Generating {tab} diagram...</span>
              </div>
            ) : errors[tab] ? (
              <div className="diagram-error">
                <p>Error: {errors[tab]}</p>
              </div>
            ) : (
              <div
                className="diagram-content visible"
                ref={el => diagramRefs.current[tab] = el}
                dangerouslySetInnerHTML={{ __html: diagrams[tab] }}
              />
            )}
          </div>
        ))}
      </div>
    </>
  );
};


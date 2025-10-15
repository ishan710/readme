import React, { useState, useEffect } from 'react';
import { Node, Edge } from 'reactflow';
import { FlowDiagram } from './FlowDiagram';
import { createNodesAndEdges, layoutNodes, DiagramData } from '../utils/diagramUtils';
import type { ArticleData, TabName } from '@/types';

interface DiagramTabsProps {
  articleData: ArticleData;
  apiKey: string;
  callOpenAI: (prompt: string, temperature?: number, systemPrompt?: string) => Promise<string>;
}

export const DiagramTabs: React.FC<DiagramTabsProps> = ({ articleData, apiKey, callOpenAI }) => {
  const [activeTab, setActiveTab] = useState<TabName>('structure');
  const [diagrams, setDiagrams] = useState<Record<TabName, { nodes: Node[]; edges: Edge[] }>>({
    structure: { nodes: [], edges: [] },
    keypoints: { nodes: [], edges: [] },
    concepts: { nodes: [], edges: [] }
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
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [expandingNode, setExpandingNode] = useState<string | null>(null);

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
      const systemPrompt = 'You are an expert at analyzing articles and extracting structured information. Always return ONLY valid JSON with no markdown formatting or explanations.';
      
      const jsonResponse = await callOpenAI(prompt, 0.3, systemPrompt);
      const data: DiagramData = JSON.parse(jsonResponse);
      
      const { nodes, edges } = createNodesAndEdges(data, type);
      setDiagrams(prev => ({ ...prev, [type]: { nodes, edges } }));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      setErrors(prev => ({ ...prev, [type]: errorMsg }));
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  const handleNodeClick = async (nodeId: string, nodeLabel: string) => {
    // Check if node is already expanded - if so, collapse it
    if (expandedNodes.has(nodeId)) {
      collapseNode(nodeId);
      return;
    }
    
    setExpandingNode(nodeId);
    
    try {
      const title = articleData.article.title;
      const content = articleData.article.content.substring(0, 8000);
      
      const prompt = `Article Title: ${title}\n\nArticle Content:\n${content}\n\nThe user clicked on this topic: "${nodeLabel}"\n\nProvide 3-4 detailed sub-points or aspects of this topic. Return JSON:\n\n{"nodes": [{"id": "sub1", "label": "Detail 1"}, {"id": "sub2", "label": "Detail 2"}], "edges": [{"from": "${nodeId}", "to": "sub1"}, {"from": "${nodeId}", "to": "sub2"}]}\n\nRules:\n- Create 3-4 sub-nodes\n- Keep labels under 60 characters\n- Use IDs like ${nodeId}_1, ${nodeId}_2, etc\n- All edges should connect FROM "${nodeId}"\n- Return ONLY JSON`;
      
      const systemPrompt = 'You are an expert at breaking down topics into detailed sub-points. Always return ONLY valid JSON.';
      
      const jsonResponse = await callOpenAI(prompt, 0.3, systemPrompt);
      const data: DiagramData = JSON.parse(jsonResponse);
      
      // Create new nodes and edges
      const newNodes: Node[] = data.nodes.map((node) => ({
        id: node.id,
        type: 'default',
        position: { x: 0, y: 0 },
        data: { label: node.label },
        style: {
          padding: '10px 14px',
          borderRadius: '6px',
          fontSize: '12px',
          background: '#f0fdf4',
          borderColor: '#86efac',
          color: '#166534',
          border: '2px solid',
        },
      }));
      
      const newEdges: Edge[] = data.edges.map((edge) => ({
        id: `e-${edge.from}-${edge.to}`,
        source: edge.from,
        target: edge.to,
        animated: true,
        style: { stroke: '#86efac', strokeWidth: 2 },
      }));
      
      // Update current diagram with new nodes
      const currentDiagram = diagrams[activeTab];
      const updatedNodes = [...currentDiagram.nodes, ...newNodes];
      const updatedEdges = [...currentDiagram.edges, ...newEdges];
      
      // Mark parent node as expanded
      const nodesWithExpanded = updatedNodes.map(n => 
        n.id === nodeId ? { ...n, data: { ...n.data, expanded: true } } : n
      );
      
      // Re-layout (always vertical/top-to-bottom)
      const { nodes: layoutedNodes, edges: layoutedEdges } = layoutNodes(nodesWithExpanded, updatedEdges, 'TB');
      
      setDiagrams(prev => ({
        ...prev,
        [activeTab]: { nodes: layoutedNodes, edges: layoutedEdges }
      }));
      
      setExpandedNodes(prev => new Set(prev).add(nodeId));
    } catch (error) {
      console.error('Error expanding node:', error);
    } finally {
      setExpandingNode(null);
    }
  };

  const collapseNode = (nodeId: string) => {
    const currentDiagram = diagrams[activeTab];
    
    // Find all child nodes (nodes connected from this node)
    const childNodeIds = new Set<string>();
    const findChildren = (parentId: string) => {
      currentDiagram.edges.forEach(edge => {
        if (edge.source === parentId) {
          childNodeIds.add(edge.target);
          findChildren(edge.target); // Recursively find nested children
        }
      });
    };
    findChildren(nodeId);
    
    // Remove child nodes and their edges
    const filteredNodes = currentDiagram.nodes.filter(n => !childNodeIds.has(n.id));
    const filteredEdges = currentDiagram.edges.filter(e => 
      !childNodeIds.has(e.source) && !childNodeIds.has(e.target)
    );
    
    // Mark parent as not expanded
    const nodesWithCollapsed = filteredNodes.map(n => 
      n.id === nodeId ? { ...n, data: { ...n.data, expanded: false } } : n
    );
    
    // Re-layout
    const { nodes: layoutedNodes, edges: layoutedEdges } = layoutNodes(nodesWithCollapsed, filteredEdges, 'TB');
    
    setDiagrams(prev => ({
      ...prev,
      [activeTab]: { nodes: layoutedNodes, edges: layoutedEdges }
    }));
    
    // Remove from expanded set
    const newExpandedNodes = new Set(expandedNodes);
    newExpandedNodes.delete(nodeId);
    childNodeIds.forEach(id => newExpandedNodes.delete(id));
    setExpandedNodes(newExpandedNodes);
  };

  const getPromptForType = (type: TabName, title: string, content: string): string => {
    const basePrompt = `Article Title: ${title}\n\nArticle Content:\n${content}\n\n`;

    switch (type) {
      case 'structure':
        return basePrompt + `Analyze the article structure IN READING ORDER (top to bottom as it appears in the document) and return JSON for a hierarchical diagram.

Return format:
{
  "nodes": [
    {"id": "root", "label": "Main Topic", "type": "main"},
    {"id": "s1", "label": "First Section (as it appears)"},
    {"id": "s2", "label": "Second Section"},
    {"id": "s3", "label": "Third Section"}
  ],
  "edges": [
    {"from": "root", "to": "s1"},
    {"from": "root", "to": "s2"},
    {"from": "root", "to": "s3"}
  ]
}

Rules:
- Follow document reading order (top to bottom)
- Create 5-10 nodes max
- Keep labels under 50 characters
- Use sequential IDs (s1, s2, s3... in order)
- Mark main topic with "type": "main"
- Return ONLY JSON, no explanations`;

      case 'keypoints':
        return basePrompt + `Extract 4-6 key points IN THE ORDER THEY APPEAR in the article and return JSON for a sequential flow diagram.

Return format:
{
  "nodes": [
    {"id": "start", "label": "Introduction", "type": "main"},
    {"id": "p1", "label": "First key point (as it appears)"},
    {"id": "p2", "label": "Second key point"},
    {"id": "p3", "label": "Third key point"},
    {"id": "end", "label": "Conclusion", "type": "main"}
  ],
  "edges": [
    {"from": "start", "to": "p1"},
    {"from": "p1", "to": "p2"},
    {"from": "p2", "to": "p3"},
    {"from": "p3", "to": "end"}
  ]
}

Rules:
- Follow article flow from beginning to end
- 4-6 points total (sequential)
- Keep labels under 60 characters
- Connect in reading order
- Return ONLY JSON`;

      case 'concepts':
        return basePrompt + `Extract main concepts and relationships, return JSON for a concept map.

Return format:
{
  "nodes": [
    {"id": "main", "label": "Central Concept", "type": "main"},
    {"id": "c1", "label": "Related Concept 1"},
    {"id": "c2", "label": "Related Concept 2"}
  ],
  "edges": [
    {"from": "main", "to": "c1"},
    {"from": "main", "to": "c2", "type": "secondary"}
  ]
}

Rules:
- 4-7 nodes total
- Keep labels under 40 characters
- Use "type": "secondary" for weaker connections
- Return ONLY JSON`;

      default:
        return '';
    }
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
              <div className="diagram-content visible">
                {expandingNode && activeTab === tab && (
                  <div style={{ 
                    position: 'absolute', 
                    top: '10px', 
                    right: '10px', 
                    background: '#86efac', 
                    padding: '8px 12px', 
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#166534',
                    fontWeight: '500',
                    zIndex: 10
                  }}>
                    Expanding node...
                  </div>
                )}
                <FlowDiagram
                  nodes={diagrams[tab].nodes}
                  edges={diagrams[tab].edges}
                  type={tab}
                  onNodeClick={activeTab === tab ? handleNodeClick : undefined}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

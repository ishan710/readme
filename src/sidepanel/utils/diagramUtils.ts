import { Node, Edge, MarkerType } from 'reactflow';
import dagre from 'dagre';

export interface DiagramData {
  nodes: Array<{ id: string; label: string; type?: string }>;
  edges: Array<{ from: string; to: string; type?: string }>;
}

export const layoutNodes = (
  nodes: Node[],
  edges: Edge[],
  direction: 'TB' | 'LR' = 'TB'
): { nodes: Node[]; edges: Edge[] } => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  const nodeWidth = 200;
  const nodeHeight = 80;

  dagreGraph.setGraph({ 
    rankdir: direction,
    nodesep: 50,    // Horizontal spacing between nodes at same level
    ranksep: 100    // Vertical spacing between levels
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

export const createNodesAndEdges = (
  data: DiagramData,
  type: 'structure' | 'keypoints' | 'concepts'
): { nodes: Node[]; edges: Edge[] } => {
  const nodes: Node[] = data.nodes.map((node) => ({
    id: node.id,
    type: node.type || 'default',
    position: { x: 0, y: 0 }, // Will be set by layout
    data: { 
      label: node.label 
    },
    style: getNodeStyle(type, node.type),
  }));

  const edges: Edge[] = data.edges.map((edge) => ({
    id: `e-${edge.from}-${edge.to}`,
    source: edge.from,
    target: edge.to,
    type: edge.type === 'secondary' ? 'smoothstep' : 'default',
    animated: type === 'keypoints',
    style: getEdgeStyle(edge.type),
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
    },
  }));

  // Always use vertical top-to-bottom layout for linear flow
  return layoutNodes(nodes, edges, 'TB');
};

const getNodeStyle = (type: string, nodeType?: string) => {
  const baseStyle = {
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    border: '2px solid',
    minWidth: '180px',
    textAlign: 'center' as const,
  };

  if (nodeType === 'main') {
    return {
      ...baseStyle,
      background: '#dbeafe',
      borderColor: '#3b82f6',
      color: '#1e3a8a',
      fontWeight: '600',
    };
  }

  switch (type) {
    case 'structure':
      return {
        ...baseStyle,
        background: '#e0e7ff',
        borderColor: '#4f46e5',
        color: '#1e293b',
      };
    case 'keypoints':
      return {
        ...baseStyle,
        background: '#fef3c7',
        borderColor: '#f59e0b',
        color: '#78350f',
      };
    case 'concepts':
      return {
        ...baseStyle,
        background: '#fce7f3',
        borderColor: '#ec4899',
        color: '#831843',
      };
    default:
      return baseStyle;
  }
};

const getEdgeStyle = (edgeType?: string) => {
  if (edgeType === 'secondary') {
    return {
      strokeDasharray: '5,5',
      stroke: '#94a3b8',
    };
  }
  return {
    stroke: '#64748b',
    strokeWidth: 2,
  };
};


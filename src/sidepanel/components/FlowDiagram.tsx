import React, { useCallback, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  NodeMouseHandler,
} from 'reactflow';
import 'reactflow/dist/style.css';

interface FlowDiagramProps {
  nodes: Node[];
  edges: Edge[];
  type: 'structure' | 'keypoints' | 'concepts';
  onNodeClick?: (nodeId: string, nodeLabel: string) => void;
}

export const FlowDiagram: React.FC<FlowDiagramProps> = ({ nodes, edges, onNodeClick }) => {
  const [nodesState, setNodes, onNodesChange] = useNodesState(nodes);
  const [edgesState, setEdges, onEdgesChange] = useEdgesState(edges);

  // Update nodes and edges when props change
  useEffect(() => {
    setNodes(nodes);
  }, [nodes, setNodes]);

  useEffect(() => {
    setEdges(edges);
  }, [edges, setEdges]);

  const handleNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    if (onNodeClick) {
      // Allow both expand and collapse
      onNodeClick(node.id, node.data.label);
    }
  }, [onNodeClick]);

  return (
    <div style={{ width: '100%', height: '500px' }}>
      <ReactFlow
        nodes={nodesState}
        edges={edgesState}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        connectionLineType={ConnectionLineType.SmoothStep}
        fitView
        attributionPosition="bottom-right"
      >
        <Controls />
        <Background color="#aaa" gap={16} />
      </ReactFlow>
    </div>
  );
};


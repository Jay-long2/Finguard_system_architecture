/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, MouseEvent } from 'react';
import { SandboxNode, SandboxEdge } from '../types';
import { 
  Plus, 
  Trash2, 
  Download, 
  Layout, 
  Users, 
  Database, 
  Server, 
  Smartphone, 
  Layers,
  HelpCircle,
  Sparkles
} from 'lucide-react';

export default function DiagramBuilder() {
  const [nodes, setNodes] = useState<SandboxNode[]>([
    { id: 'actor_1', label: 'Chama Member', type: 'actor', description: 'User making M-Pesa payments', tech: 'Kenyan Mobile Citizen', x: 150, y: 180 },
    { id: 'api_1', label: 'Express Wallet API', type: 'api', description: 'Handles transactions', tech: 'Node.js Express', x: 450, y: 180 },
    { id: 'db_1', label: 'Ledger database', type: 'database', description: 'Decimal(12,2) records storage', tech: 'PostgreSQL DB', x: 450, y: 380 }
  ]);

  const [edges, setEdges] = useState<SandboxEdge[]>([
    { id: 'edge_1', from: 'actor_1', to: 'api_1', label: 'Enters PIN via STK prompt', protocol: 'HTTPS/REST' },
    { id: 'edge_2', from: 'api_1', to: 'db_1', label: 'Saves ledger balances', protocol: 'TCP/SQL' }
  ]);

  // Editor states
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [nodeType, setNodeType] = useState<'actor' | 'system' | 'database' | 'api' | 'external'>('api');
  const [nodeLabel, setNodeLabel] = useState<string>('Custom Service');
  const [nodeTech, setNodeTech] = useState<string>('NestJS / JWT');
  const [nodeDesc, setNodeDesc] = useState<string>('Exposes REST end-points for collections');
  
  // Connection setups
  const [fromNodeId, setFromNodeId] = useState<string>('');
  const [toNodeId, setToNodeId] = useState<string>('');
  const [edgeLabel, setEdgeLabel] = useState<string>('Exchanges payload data');
  const [edgeProtocol, setEdgeProtocol] = useState<string>('HTTPS/REST');

  // Drag nodes states
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const offsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Add custom node
  const handleAddNode = () => {
    const id = `node_${Date.now()}`;
    const newNode: SandboxNode = {
      id,
      label: nodeLabel,
      type: nodeType,
      tech: nodeTech,
      description: nodeDesc,
      x: 300 + Math.random() * 100,
      y: 200 + Math.random() * 100
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
    // Reset defaults slightly
    setNodeLabel('New Box Node');
  };

  // Add edge connection
  const handleAddEdge = () => {
    if (!fromNodeId || !toNodeId || fromNodeId === toNodeId) return;
    const newEdge: SandboxEdge = {
      id: `edge_${Date.now()}`,
      from: fromNodeId,
      to: toNodeId,
      label: edgeLabel,
      protocol: edgeProtocol
    };
    setEdges((prev) => [...prev, newEdge]);
    setEdgeLabel('Exchanges message parameters');
  };

  // Delete node & downstream connections
  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((edge) => edge.from !== id && edge.to !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  // Delete connection
  const handleDeleteEdge = (id: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== id));
  };

  // Drag implementations
  const handleMouseDown = (e: MouseEvent, id: string) => {
    const node = nodes.find((n) => n.id === id);
    if (!node) return;
    
    setDraggingId(id);
    setSelectedNodeId(id);
    
    // Position of cursor relative to node center
    offsetRef.current = {
      x: e.clientX - node.x,
      y: e.clientY - node.y
    };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!draggingId || !containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const newX = Math.round(e.clientX - offsetRef.current.x);
    const newY = Math.round(e.clientY - offsetRef.current.y);
    
    // Bounds clamping
    const clampedX = Math.min(Math.max(newX, 40), 1050);
    const clampedY = Math.min(Math.max(newY, 40), 650);

    setNodes((prev) => 
      prev.map((n) => (n.id === draggingId ? { ...n, x: clampedX, y: clampedY } : n))
    );
  };

  const handleMouseUp = () => {
    setDraggingId(null);
  };

  // Compile & Export complete workspace as a beautifully styled raw .svg file!
  const handleExportSVG = () => {
    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 700" width="100%" height="100%">
        <!-- Dark Background -->
        <rect width="100%" height="100%" fill="#030712" />
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#111827" stroke-width="1" />
          </pattern>
          <marker id="arrow" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
          </marker>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        <!-- Connection Edges -->
        ${edges.map((edge) => {
          const from = nodes.find((n) => n.id === edge.from);
          const to = nodes.find((n) => n.id === edge.to);
          if (!from || !to) return '';
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;
          return `
            <g>
              <line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="#10b981" stroke-width="1.5" marker-end="url(#arrow)" stroke-dasharray="2 2" />
              <rect x="${midX - 50}" y="${midY - 9}" width="100" height="18" rx="4" fill="#030712" stroke="#1f2937" />
              <text x="${midX}" y="${midY + 3}" fill="#9ca3af" font-size="8" font-family="monospace" text-anchor="middle">${edge.protocol}</text>
              <text x="${midX}" y="${midY - 14}" fill="#e2e8f0" font-size="9" font-family="sans-serif" text-anchor="middle">${edge.label}</text>
            </g>
          `;
        }).join('')}

        <!-- Interactive Nodes -->
        ${nodes.map((node) => {
          let nodeColor = '#3b82f6'; // Actor
          if (node.type === 'database') nodeColor = '#6366f1';
          if (node.type === 'api') nodeColor = '#14b8a6';
          if (node.type === 'system') nodeColor = '#10b981';
          if (node.type === 'external') nodeColor = '#f97316';
          
          return `
            <g transform="translate(${node.x - 85}, ${node.y - 45})">
              <rect width="170" height="90" rx="6" fill="#1f2937" stroke="${nodeColor}" stroke-width="1.5" />
              <text x="85" y="24" fill="#f8fafc" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle">${node.label}</text>
              <text x="85" y="42" fill="#9ca3af" font-size="9" font-family="monospace" text-anchor="middle">tech: ${node.tech}</text>
              <text x="85" y="64" fill="#6b7280" font-size="8" font-family="sans-serif" text-anchor="middle">${node.description.slice(0, 32)}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zetu-custom-chama-diagram.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getSboxNodeIcon = (type: string) => {
    switch (type) {
      case 'actor': return <Users className="w-4 h-4 text-sky-400" />;
      case 'database': return <Database className="w-4 h-4 text-indigo-400" />;
      case 'api': return <Server className="w-4 h-4 text-teal-400" />;
      case 'system': return <Layers className="w-4 h-4 text-emerald-400" />;
      default: return <Smartphone className="w-4 h-4 text-orange-400" />;
    }
  };

  return (
    <div className="space-y-6" id="diagram-builder-wrapper">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Workspace Canvas (3 columns) */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-200">Interactive Modeling Sandbox</h3>
                <p className="text-[10.5px] text-slate-400 font-sans">Craft, modify, drag boxes to map customized chama data sequences dynamically.</p>
              </div>
            </div>
            <button
              onClick={handleExportSVG}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow transition duration-150 shrink-0"
              id="btn-export-svg"
            >
              <Download className="w-4 h-4" />
              <span>Export Vector SVG Asset</span>
            </button>
          </div>

          <div 
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="bg-slate-950 border border-slate-900/80 rounded-xl min-h-[500px] lg:min-h-[580px] relative overflow-hidden select-none cursor-crosshair"
            id="builder-workspace-canvas"
          >
            {/* Custom Background grid lines */}
            <div className="absolute inset-0 bg-space-grid opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '16px 16px' }} />

            <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
              <defs>
                <marker id="sandbox-arrow" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
                </marker>
              </defs>

              {/* Render connector lines */}
              {edges.map((edge) => {
                const fromNode = nodes.find(n => n.id === edge.from);
                const toNode = nodes.find(n => n.id === edge.to);
                if (!fromNode || !toNode) return null;

                const midX = (fromNode.x + toNode.x) / 2;
                const midY = (fromNode.y + toNode.y) / 2;

                return (
                  <g key={edge.id}>
                    <line 
                      x1={fromNode.x} 
                      y1={fromNode.y} 
                      x2={toNode.x} 
                      y2={toNode.y} 
                      stroke="#10b981" 
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      markerEnd="url(#sandbox-arrow)"
                    />
                    <g className="pointer-events-auto cursor-pointer" onClick={() => handleDeleteEdge(edge.id)}>
                      <title>Click Connection to Delete</title>
                      <rect x={midX - 45} y={midY - 8} width={90} height={16} rx={4} fill="#090d16" stroke="#10b981" strokeWidth="1" />
                      <text x={midX} y={midY + 3} textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="bold">
                        {edge.protocol}
                      </text>
                      <text x={midX} y={midY - 12} textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="sans-serif">
                        {edge.label}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>

            {/* Render block representations as HTML absolute divs for perfect layout mouse tracking */}
            {nodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              let borderClass = 'border-slate-800';
              let badgeFill = 'bg-slate-950';
              
              if (node.type === 'actor') { borderClass = isSelected ? 'border-sky-400 ring-2 ring-sky-400/20' : 'border-sky-900'; badgeFill='bg-sky-950/80 text-sky-400'; }
              else if (node.type === 'database') { borderClass = isSelected ? 'border-indigo-400 ring-2 ring-indigo-400/20' : 'border-indigo-900'; badgeFill='bg-indigo-950/80 text-indigo-400'; }
              else if (node.type === 'api') { borderClass = isSelected ? 'border-teal-400 ring-2 ring-teal-400/20' : 'border-teal-900'; badgeFill='bg-teal-950/80 text-teal-400'; }
              else if (node.type === 'system') { borderClass = isSelected ? 'border-emerald-400 ring-2 ring-emerald-400/20' : 'border-emerald-900'; badgeFill='bg-emerald-950/80 text-emerald-400'; }
              else if (node.type === 'external') { borderClass = isSelected ? 'border-orange-400 ring-2 ring-orange-400/20' : 'border-orange-900'; badgeFill='bg-orange-950/80 text-orange-400'; }

              return (
                <div
                  key={node.id}
                  onMouseDown={(e) => handleMouseDown(e, node.id)}
                  style={{ left: node.x - 85, top: node.y - 45 }}
                  className={`absolute w-[170px] h-[90px] bg-slate-900 rounded-lg border p-3 flex flex-col justify-between cursor-grab active:cursor-grabbing transition-shadow ${borderClass} shadow-xl select-none`}
                  title="Drag and Move Node around. Click properties to customize terms"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-1">
                      {getSboxNodeIcon(node.type)}
                      <span className="text-[8px] uppercase tracking-wider font-bold font-mono text-slate-500">
                        {node.type}
                      </span>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteNode(node.id); }}
                      className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition"
                      title="Delete Block"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-1">
                    <p className="text-xs font-bold text-slate-100 truncate">{node.label}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{node.tech}</p>
                  </div>

                  <div className="flex justify-between items-center text-[8px] text-slate-500 font-mono mt-1">
                    <span>X: {node.x} Y: {node.y}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Builder Sidebar Control Panels (1 column) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6" id="builder-sidebar-card">
          
          {/* 1. Node Spawner Section */}
          <div className="space-y-4" id="tool-new-node">
            <h4 className="text-xs font-bold font-mono text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-500" />
              <span>Create New UML Shape</span>
            </h4>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">Shape Type</label>
              <select
                value={nodeType}
                onChange={(e) => setNodeType(e.target.value as any)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-sans"
              >
                <option value="actor">Actor / Mobile Client</option>
                <option value="system">App System Core</option>
                <option value="api">Backend Microservice</option>
                <option value="database">PostgreSQL / Ledger Store</option>
                <option value="external">Third-Party SMS / M-Pesa API</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">Label Name</label>
              <input
                type="text"
                value={nodeLabel}
                onChange={(e) => setNodeLabel(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">Sub-Heading / Tech</label>
              <input
                type="text"
                value={nodeTech}
                onChange={(e) => setNodeTech(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">Description</label>
              <textarea
                value={nodeDesc}
                onChange={(e) => setNodeDesc(e.target.value)}
                className="w-full mt-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 h-16 font-sans resize-none"
              />
            </div>

            <button
              onClick={handleAddNode}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-850 border border-slate-700 text-slate-200 hover:text-slate-100 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              id="spawn-node-submission"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Spawn Shape Block</span>
            </button>
          </div>

          {/* 2. Connection Spawner Section */}
          <div className="space-y-4" id="tool-new-connection">
            <h4 className="text-xs font-bold font-mono text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-500" />
              <span>Join / Map Connection</span>
            </h4>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">From Node</label>
              <select
                value={fromNodeId}
                onChange={(e) => setFromNodeId(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-sans"
              >
                <option value="">-- Choose Origin --</option>
                {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">To Node</label>
              <select
                value={toNodeId}
                onChange={(e) => setToNodeId(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-sans"
              >
                <option value="">-- Choose Target --</option>
                {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">Flow Description Label</label>
              <input
                type="text"
                value={edgeLabel}
                onChange={(e) => setEdgeLabel(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-sans"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono font-semibold text-slate-400 uppercase">Protocol / Channel</label>
              <input
                type="text"
                value={edgeProtocol}
                onChange={(e) => setEdgeProtocol(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-mono"
              />
            </div>

            <button
              onClick={handleAddEdge}
              disabled={!fromNodeId || !toNodeId || fromNodeId === toNodeId}
              className="w-full py-2 bg-emerald-950 hover:bg-emerald-900 disabled:opacity-40 border border-emerald-900 text-emerald-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              id="spawn-connection-submission"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Establish Connection Line</span>
            </button>
          </div>

          {/* Guidelines Box */}
          <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-850 text-[10px] text-slate-500 space-y-1 font-sans">
            <span className="font-semibold text-slate-400 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Workspace Instructions
            </span>
            <p>● Drag boxes around by clicking & holding their centers.</p>
            <p>● Eliminate connector lines instantly by tapping on their connection label tag.</p>
            <p>● Export SVG compiles vector graphics for local slide imports.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

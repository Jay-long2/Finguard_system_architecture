/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { DiagramData, DiagramNode, DiagramEdge } from '../types';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Search, 
  ArrowRight, 
  CheckCircle2, 
  Server, 
  Database, 
  Users, 
  ShieldAlert, 
  Smartphone, 
  Mail, 
  DollarSign, 
  Clock, 
  Info,
  Settings
} from 'lucide-react';

interface DiagramViewerProps {
  diagram: DiagramData;
}

export default function DiagramViewer({ diagram }: DiagramViewerProps) {
  const [selectedNode, setSelectedNode] = useState<DiagramNode | null>(diagram.nodes[0] || null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(0.95);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);

  // Helper to zoom / pan
  const handleZoom = (factor: number) => {
    setZoom((prev) => Math.min(Math.max(prev + factor, 0.5), 1.8));
  };

  const handleReset = () => {
    setZoom(0.95);
    setPanX(0);
    setPanY(0);
    setSelectedNode(diagram.nodes[0] || null);
  };

  // Extract type-specific icons
  const getNodeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'actor':
        return <Users className="w-4 h-4 text-sky-400" />;
      case 'system':
        return <Server className="w-4 h-4 text-emerald-400" />;
      case 'database':
        return <Database className="w-4 h-4 text-indigo-400" />;
      case 'api':
        return <Server className="w-4 h-4 text-teal-400" />;
      case 'device':
        return <Smartphone className="w-4 h-4 text-amber-400" />;
      case 'webhook':
        return <Mail className="w-4 h-4 text-orange-400" />;
      case 'entity':
        return <Database className="w-4 h-4 text-indigo-300" />;
      case 'use case':
        return <CheckCircle2 className="w-4 h-4 text-teal-300" />;
      default:
        return <Info className="w-4 h-4 text-slate-400" />;
    }
  };

  // Render SVG nodes
  const renderNodes = () => {
    return diagram.nodes.map((node) => {
      const isSelected = selectedNode?.id === node.id;
      const isHovered = hoveredNode === node.id || (hoveredNode === null && selectedNode?.id === node.id);
      
      let fillClass = 'fill-slate-800 stroke-slate-700';
      let textClass = 'text-slate-200';
      
      if (node.type.toLowerCase() === 'actor') {
        fillClass = isSelected 
          ? 'fill-sky-950/70 stroke-sky-400 stroke-2' 
          : 'fill-sky-950/20 stroke-sky-700 hover:stroke-sky-500';
      } else if (node.type.toLowerCase() === 'system') {
        fillClass = isSelected 
          ? 'fill-emerald-950/80 stroke-emerald-400 stroke-2' 
          : 'fill-emerald-950/20 stroke-emerald-800 hover:stroke-emerald-600';
      } else if (node.type.toLowerCase() === 'database') {
        fillClass = isSelected 
          ? 'fill-indigo-950/80 stroke-indigo-400 stroke-2' 
          : 'fill-indigo-950/20 stroke-indigo-800 hover:stroke-indigo-600';
      } else if (node.type.toLowerCase() === 'api') {
        fillClass = isSelected 
          ? 'fill-teal-950/80 stroke-teal-400 stroke-2' 
          : 'fill-teal-950/20 stroke-teal-800 hover:stroke-teal-600';
      } else if (node.type.toLowerCase() === 'webhook' || node.type.toLowerCase() === 'external') {
        fillClass = isSelected 
          ? 'fill-orange-950/80 stroke-orange-400 stroke-2' 
          : 'fill-orange-950/20 stroke-orange-850 hover:stroke-orange-600';
      } else if (node.type.toLowerCase() === 'use case') {
        // Oval shapes for Use Cases
        const cx = node.x;
        const cy = node.y;
        return (
          <g 
            key={node.id}
            onClick={() => setSelectedNode(node)}
            onMouseEnter={() => setHoveredNode(node.id)}
            onMouseLeave={() => setHoveredNode(null)}
            className="cursor-pointer select-none transition-all duration-200"
          >
            <ellipse 
              cx={cx}
              cy={cy}
              rx={110}
              ry={30}
              className={`transition ${isSelected ? 'fill-emerald-950/80 stroke-emerald-400 stroke-2 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'fill-slate-900 stroke-slate-755 hover:stroke-emerald-600'}`}
            />
            <text 
              x={cx}
              y={cy + 4}
              textAnchor="middle"
              className="text-[11px] font-medium fill-slate-200 tracking-tight font-sans"
            >
              {node.label}
            </text>
          </g>
        );
      } else if (node.type.toLowerCase() === 'entity') {
        // Database table block representation
        const width = 190;
        const height = 150;
        const rx = 6;
        return (
          <g
            key={node.id}
            onClick={() => setSelectedNode(node)}
            onMouseEnter={() => setHoveredNode(node.id)}
            onMouseLeave={() => setHoveredNode(null)}
            className="cursor-pointer select-none transition"
          >
            {/* Table Card Body */}
            <rect 
              x={node.x - width / 2}
              y={node.y - 75}
              width={width}
              height={height}
              rx={rx}
              className={`transition ${isSelected ? 'fill-slate-900 stroke-indigo-400 stroke-2 drop-shadow-[0_0_10px_rgba(99,102,241,0.25)]' : 'fill-slate-950 stroke-slate-800 hover:stroke-indigo-700'}`}
            />
            
            {/* Table Header Section */}
            <path 
              d={`M ${node.x - width / 2} ${node.y - 75 + rx} 
                  A ${rx} ${rx} 0 0 1 ${node.x - width / 2 + rx} ${node.y - 75} 
                  L ${node.x + width / 2 - rx} ${node.y - 75} 
                  A ${rx} ${rx} 0 0 1 ${node.x + width / 2} ${node.y - 75 + rx} 
                  L ${node.x + width / 2} ${node.y - 45} 
                  L ${node.x - width / 2} ${node.y - 45} Z`}
              className={`transition ${isSelected ? 'fill-indigo-950/40 border-b border-indigo-400' : 'fill-slate-900 border-b border-slate-800'}`}
            />
            
            <Database className={`w-3.5 h-3.5 absolute ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} style={{ transform: `translate(${node.x - 80}px, ${node.y - 68}px)` }} />
            <text 
              x={node.x - 60} 
              y={node.y - 56} 
              className="text-[11px] font-mono font-bold fill-slate-200"
            >
              {node.label.split(' ')[0]}
            </text>

            {/* Render top 3 table fields inside box */}
            {node.meta?.fields?.slice(0, 4).map((f, i) => (
              <g key={f.name} className="font-mono text-[9px]">
                <text x={node.x - 80} y={node.y - 25 + i * 16} className="fill-slate-300 font-semibold">{f.name}</text>
                <text x={node.x + 80} y={node.y - 25 + i * 16} textAnchor="end" className="fill-slate-500">{f.type.split(' ')[0]}</text>
              </g>
            ))}
            {node.meta?.fields && node.meta.fields.length > 4 && (
              <text x={node.x} y={node.y + 55} textAnchor="middle" className="text-[9px] font-mono font-medium fill-slate-500 animate-pulse">
                + {node.meta.fields.length - 4} columns ...
              </text>
            )}
          </g>
        );
      }

      // Default Standard rounded C4 architecture box
      const width = 175;
      const height = 90;
      return (
        <g 
          key={node.id} 
          onClick={() => setSelectedNode(node)}
          onMouseEnter={() => setHoveredNode(node.id)}
          onMouseLeave={() => setHoveredNode(null)}
          className={`cursor-pointer select-none transition-transform duration-200`}
        >
          <rect 
            x={node.x - width/2} 
            y={node.y - height/2} 
            width={width} 
            height={height} 
            rx={8} 
            className={`transition-all duration-300 ${fillClass} ${isSelected ? 'drop-shadow-[0_0_12px_rgba(34,197,94,0.15)] stroke-2' : ''}`}
          />
          {/* Node Category label top-level */}
          <rect
            x={node.x - 45}
            y={node.y - height/2 - 8}
            width={90}
            height={16}
            rx={4}
            className="fill-slate-950 stroke-slate-800"
          />
          <text 
            x={node.x} 
            y={node.y - height/2 + 3} 
            textAnchor="middle" 
            className="text-[8px] font-semibold tracking-wider uppercase fill-slate-400 font-mono"
          >
            {node.type}
          </text>

          {/* Icon */}
          <g transform={`translate(${node.x - width/2 + 12}, ${node.y - height/2 + 18})`}>
            {getNodeIcon(node.type)}
          </g>

          <text 
            x={node.x} 
            y={node.y - 5} 
            textAnchor="middle" 
            className="text-[11px] font-bold fill-slate-100 font-sans [text-shadow:_0_1px_1px_rgb(0_0_0_/_60%)]"
          >
            {node.label}
          </text>
          
          <text 
            x={node.x} 
            y={node.y + 12} 
            textAnchor="middle" 
            className="text-[9px] fill-slate-400/90 font-mono italic"
          >
            {node.tech || ''}
          </text>

          <text
            x={node.x}
            y={node.y + 26}
            textAnchor="middle"
            className="text-[8px] fill-slate-500 font-sans max-w-[150px] overflow-ellipsis"
          >
            {node.description ? node.description.slice(0, 30) + '...' : ''}
          </text>
        </g>
      );
    });
  };

  // Render SVG connections / paths
  const renderEdges = () => {
    return diagram.edges.map((edge) => {
      const fromNode = diagram.nodes.find(n => n.id === edge.from);
      const toNode = diagram.nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return null;

      const isRelated = selectedNode?.id === edge.from || selectedNode?.id === edge.to;
      const strokeClass = isRelated 
        ? 'stroke-slate-100 opacity-100 stroke-2' 
        : 'stroke-slate-600/80 opacity-60 hover:stroke-slate-400';

      const isSequence = edge.pathType === 'sequence';

      if (isSequence) {
        // Linear sequence vertical model (STK flow lifeline chart!)
        // Lifelines are vertical dotted lines, sequence events are horizontal arrows
        // X-coordinates are columns as configured in Zetu sequence node
        const fromX = fromNode.x;
        const toX = toNode.x;
        const seqNum = edge.sequenceNumber || 1;
        
        // Compute discrete height line steps based on order sequence number
        const yCoord = 60 + seqNum * 52;
        const arrowLength = toX - fromX;
        const isForward = arrowLength > 0;
        const lineLength = Math.abs(arrowLength);
        
        // Text placing
        const midX = (fromX + toX) / 2;

        return (
          <g key={edge.id} className="transition duration-150">
            {/* Draw lifeline dotted column traces for nodes on initial sequence rendering */}
            {seqNum === 1 && (
              <g opacity="0.3">
                <line x1={fromNode.x} y1={40} x2={fromNode.x} y2={740} stroke="#475569" strokeDasharray="4 6" />
                <line x1={toNode.x} y1={40} x2={toNode.x} y2={740} stroke="#475569" strokeDasharray="4 6" />
              </g>
            )}
            
            {/* Horizontal Arrow Line */}
            <line 
              x1={fromX} 
              y1={yCoord} 
              x2={isForward ? toX - 8 : toX + 8} 
              y2={yCoord} 
              className={strokeClass} 
              markerEnd={isForward ? "url(#arrow-emerald)" : "url(#arrow-emerald-backward)"}
            />

            {/* Sequence circle order tags */}
            <circle 
              cx={fromX} 
              cy={yCoord} 
              r={9} 
              className="fill-slate-900 stroke-slate-600"
            />
            <text 
              x={fromX} 
              y={yCoord + 3} 
              textAnchor="middle" 
              className="text-[9px] font-bold font-mono fill-emerald-400"
            >
              {seqNum}
            </text>

            <text 
              x={midX} 
              y={yCoord - 6} 
              textAnchor="middle" 
              className="text-[9.5px] font-sans font-medium fill-slate-350 tracking-tight select-none [text-shadow:_0_1px_2px_rgb(0_0_0_/_90%)] bg-slate-950 px-1"
            >
              {edge.label}
            </text>
          </g>
        );
      }

      // C4 Model / ERD orthogonal paths with smooth cubic curvatures or lines
      const dx = toNode.x - fromNode.x;
      const dy = toNode.y - fromNode.y;
      
      let pathD = `M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`;
      const midX = (fromNode.x + toNode.x) / 2;
      const midY = (fromNode.y + toNode.y) / 2;

      // Draw beautiful curved paths for structured mesh diagram layout feel
      if (Math.abs(dx) > 200 && Math.abs(dy) > 100) {
        // S-curve connector
        pathD = `M ${fromNode.x} ${fromNode.y} C ${midX} ${fromNode.y}, ${midX} ${toNode.y}, ${toNode.x} ${toNode.y}`;
      }

      return (
        <g key={edge.id} className="transition duration-150">
          <path 
            d={pathD} 
            fill="none" 
            className={`transition-all duration-300 ${strokeClass}`}
            markerEnd="url(#arrow-head)"
          />
          
          {/* Connection Protocol/Usage badge trigger */}
          <g transform={`translate(${midX}, ${midY})`}>
            <rect 
              x={-55} 
              y={-9} 
              width={110} 
              height={18} 
              rx={4} 
              className="fill-slate-950/95 stroke-slate-800"
            />
            <text 
              y={3} 
              textAnchor="middle" 
              className="text-[8px] font-mono font-bold fill-slate-400 select-none uppercase tracking-wide"
            >
              {edge.protocol || 'INTERFACES'}
            </text>
            
            {/* Tiny hover alert to display description flow */}
            <title>{edge.label}</title>
          </g>
        </g>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="dashboard-viewer-core">
      {/* SVG Canvas Workspace (3/4 responsive width) */}
      <div className="lg:col-span-3 bg-slate-950 border border-slate-900 rounded-xl relative overflow-hidden flex flex-col min-h-[500px] lg:min-h-[640px]" id="canvas-card">
        {/* Canvas Toolbar Controls */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur border border-slate-800 p-1.5 rounded-lg shadow-xl shrink-0" id="toolbar-container">
          <button 
            onClick={() => handleZoom(0.1)} 
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleZoom(-0.1)} 
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button 
            onClick={handleReset} 
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition border-l border-slate-800 pl-2"
            title="Reset Scope"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-mono font-medium text-slate-500 px-2 select-none">
            Scale {Math.round(zoom * 100)}%
          </span>
        </div>

        {/* Instructions banner */}
        <div className="absolute top-4 right-4 z-10 text-[10px] bg-slate-900/80 backdrop-blur border border-slate-800/80 text-emerald-400 font-mono px-3 py-1.5 rounded flex items-center gap-1.5 shadow" id="tip-indicator">
          <Search className="w-3 h-3 text-emerald-500" />
          <span>Click any block to inspect deep details</span>
        </div>

        {/* Dynamic Drag/Pan Grid Workspace */}
        <div className="flex-1 overflow-auto cursor-grab active:cursor-grabbing relative scrollbar-thin scrollbar-thumb-slate-900" id="canvas-workspace">
          <svg 
            width="100%" 
            height="100%" 
            viewBox="0 0 1100 780" 
            className="transition-transform duration-250 ease-out origin-center"
            style={{ 
              transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`
            }}
          >
            <defs>
              {/* Custom SVG grid background pattern */}
              <pattern id="canvas-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#101827" strokeWidth="1" />
                <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#131e35" strokeWidth="0.5" />
              </pattern>
              
              {/* Arrow Head markers */}
              <marker 
                id="arrow-head" 
                viewBox="0 0 10 10" 
                refX="22" 
                refY="5" 
                markerWidth="6" 
                markerHeight="6" 
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
              </marker>

              <marker 
                id="arrow-emerald" 
                viewBox="0 0 10 10" 
                refX="6" 
                refY="5" 
                markerWidth="7" 
                markerHeight="7" 
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
              </marker>

              <marker 
                id="arrow-emerald-backward" 
                viewBox="0 0 10 10" 
                refX="4" 
                refY="5" 
                markerWidth="7" 
                markerHeight="7" 
                orient="auto-start-reverse"
              >
                <path d="M 10 0 L 0 5 L 10 10 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Grid Fill Backdrop */}
            <rect width="100%" height="100%" fill="url(#canvas-grid)" />

            {/* Render interactive vector diagram systems */}
            {renderEdges()}
            {renderNodes()}
          </svg>
        </div>

        {/* Canvas Bottom Technical Overview Panel */}
        <div className="bg-slate-950 p-4 border-t border-slate-900 flex items-center gap-3" id="diagram-meta-panel">
          <Info className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            <b className="text-slate-200">Architect Specs:</b> {diagram.description}
          </p>
        </div>
      </div>

      {/* Right Drawer Inspector Pane (1/4 columns wide) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between" id="inspector-card">
        <div id="inspector-container">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
            <Settings className="w-4 h-4 text-emerald-500 animate-spin-slow" />
            <h3 className="text-sm font-bold font-mono text-slate-200">Properties Inspector</h3>
          </div>

          {selectedNode ? (
            <div className="space-y-4" id="inspector-expanded-payload">
              <div>
                <span className="text-[10px] font-mono font-extrabold uppercase bg-emerald-950/80 text-emerald-400 border border-emerald-900/60 px-2 py-0.5 rounded">
                  {selectedNode.type}
                </span>
                <h4 className="text-base font-bold text-white mt-2 font-sans">{selectedNode.label}</h4>
                {selectedNode.tech && (
                  <span className="text-[11px] font-mono text-slate-400 block mt-1">
                    Tech: <strong className="text-slate-300 font-medium">{selectedNode.tech}</strong>
                  </span>
                )}
              </div>

              {selectedNode.description && (
                <div>
                  <h5 className="text-[11px] font-semibold text-slate-400 font-mono uppercase tracking-wider mb-1">Definition</h5>
                  <p className="text-xs text-slate-350 leading-relaxed font-sans">{selectedNode.description}</p>
                </div>
              )}

              {/* Conditional schema metadata rendering (Tables) */}
              {selectedNode.type.toLowerCase() === 'entity' && selectedNode.meta?.fields && (
                <div>
                  <h5 className="text-[11px] font-mono font-semibold text-indigo-400 uppercase tracking-wider mb-2">Columns Schema Details</h5>
                  <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg space-y-2 max-h-[220px] overflow-y-auto scrollbar-thin">
                    {selectedNode.meta.fields.map(f => (
                      <div key={f.name} className="flex flex-col border-b border-slate-900/50 pb-1.5 last:border-none">
                        <div className="flex justify-between items-center">
                          <span className="text-[11.5px] font-mono font-bold text-slate-200">{f.name}</span>
                          <span className="text-[10px] font-mono text-indigo-450">{f.type}</span>
                        </div>
                        {f.constraints && (
                          <span className="text-[9.5px] font-sans text-amber-500 mt-0.5 font-medium">⚠️ {f.constraints}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Database Constraints & Invariants */}
              {selectedNode.meta?.rules && (
                <div>
                  <h5 className="text-[11px] font-mono font-semibold text-indigo-400 uppercase tracking-wider mb-1.5">Database Constraints</h5>
                  <ul className="space-y-1">
                    {selectedNode.meta.rules.map((rule, idx) => (
                      <li key={idx} className="text-xs text-amber-500/90 leading-tight font-mono bg-slate-950/60 p-2 rounded border border-slate-900/50 flex items-start gap-1.5">
                        <span className="text-amber-500 font-bold">●</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Conditional router details rendering (APIs) */}
              {selectedNode.type.toLowerCase() === 'api' && selectedNode.meta?.endpoints && (
                <div>
                  <h5 className="text-[11px] font-mono font-semibold text-teal-400 uppercase tracking-wider mb-2">Endpoint Specifications</h5>
                  <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg space-y-2 max-h-[220px] overflow-y-auto scrollbar-thin">
                    {selectedNode.meta.endpoints.map(ep => (
                      <div key={ep.path} className="flex flex-col gap-1 border-b border-slate-900/80 pb-2 last:border-none">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded ${ep.method === 'POST' ? 'bg-teal-950 text-teal-400 border border-teal-900' : 'bg-blue-900/50 text-blue-400'}`}>
                            {ep.method}
                          </span>
                          <span className="text-[10px] font-mono text-slate-250 select-all font-medium">{ep.path}</span>
                        </div>
                        <p className="text-[10px] font-sans text-slate-450 leading-normal">{ep.description}</p>
                        {ep.auth && (
                          <span className="text-[8.5px] font-mono font-semibold text-amber-400">🔒 JWT JwAuthGuard Active</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 font-mono text-xs" id="inspector-placeholder">
              Select or hover a diagram block element above to load technical properties
            </div>
          )}
        </div>

        {/* Highlights/Rules listing Box */}
        <div className="mt-6 border-t border-slate-800 pt-4" id="diagram-highlights-shelf">
          <h4 className="text-[10px] font-semibold text-slate-400 font-mono uppercase tracking-wider mb-2">Architect Highlights</h4>
          <div className="space-y-1.5">
            {diagram.technicalHighlights?.slice(0, 3).map((hl, i) => (
              <div key={i} className="flex gap-2 text-[10.5px] text-slate-400 leading-relaxed">
                <ArrowRight className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                <span>{hl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

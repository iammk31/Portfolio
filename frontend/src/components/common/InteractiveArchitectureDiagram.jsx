import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Server, Database, Globe, Cpu, Box, ZoomIn, ZoomOut } from 'lucide-react';

const NODE_COLORS = {
  client: { border: '#38bdf8', bg: 'rgba(56, 189, 248, 0.12)', text: '#bae6fd', Icon: Globe },
  gateway: { border: '#3b82f6', bg: 'rgba(59, 130, 246, 0.14)', text: '#bfdbfe', Icon: Layers },
  service: { border: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.14)', text: '#ddd6fe', Icon: Server },
  database: { border: '#10b981', bg: 'rgba(16, 185, 129, 0.14)', text: '#a7f3d0', Icon: Database },
  queue: { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)', text: '#fde68a', Icon: Cpu },
  default: { border: '#64748b', bg: 'rgba(100, 116, 139, 0.14)', text: '#e2e8f0', Icon: Box },
};

export function InteractiveArchitectureDiagram({ diagram }) {
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [zoom, setZoom] = useState(1);

  if (!diagram) return null;

  const nodes = Array.isArray(diagram.nodes_json) ? diagram.nodes_json : [];
  const edges = Array.isArray(diagram.edges_json) ? diagram.edges_json : [];
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono uppercase bg-blue-500/15 text-blue-300 border border-blue-500/30">
            {diagram.diagram_type?.replace('_', ' ')}
          </span>
          <h3 className="text-lg font-semibold text-white mt-2">{diagram.title}</h3>
          {diagram.description && <p className="text-sm text-slate-400 mt-1">{diagram.description}</p>}
        </div>
        {nodes.length > 0 && (
          <div className="flex items-center gap-1.5 bg-slate-900/80 border border-white/10 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(1)))}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-300 px-1.5">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {nodes.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl bg-slate-950/80 border border-white/10 overflow-auto p-3">
            <svg
              viewBox="0 0 820 420"
              className="w-full h-auto min-h-[280px]"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
            >
              <defs>
                <marker id="arrow-head" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#60a5fa" />
                </marker>
                <marker id="arrow-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#a78bfa" />
                </marker>
              </defs>

              {edges.map((edge, idx) => {
                const from = nodes.find((n) => n.id === edge.from);
                const to = nodes.find((n) => n.id === edge.to);
                if (!from || !to) return null;
                const x1 = (from.x ?? 80) + 75;
                const y1 = (from.y ?? 80) + 32;
                const x2 = (to.x ?? 300) + 75;
                const y2 = (to.y ?? 80) + 32;
                const highlighted = selectedNodeId && (edge.from === selectedNodeId || edge.to === selectedNodeId);
                return (
                  <g key={idx}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={highlighted ? '#a78bfa' : 'rgba(96, 165, 250, 0.45)'}
                      strokeWidth={highlighted ? 2.5 : 1.6}
                      strokeDasharray={edge.dashed ? '5,5' : undefined}
                      markerEnd={highlighted ? 'url(#arrow-active)' : 'url(#arrow-head)'}
                    />
                    {edge.label && (
                      <text
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 - 6}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {edge.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {nodes.map((node) => {
                const style = NODE_COLORS[node.type] || NODE_COLORS.default;
                const isSelected = selectedNodeId === node.id;
                const x = node.x ?? 60;
                const y = node.y ?? 60;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      width="150"
                      height="64"
                      rx="12"
                      fill={style.bg}
                      stroke={isSelected ? '#ffffff' : style.border}
                      strokeWidth={isSelected ? 2.2 : 1.4}
                    />
                    <text x="14" y="27" fill="#ffffff" fontSize="12" fontWeight="600" fontFamily="Inter, sans-serif">
                      {String(node.label || node.id).slice(0, 19)}
                    </text>
                    <text x="14" y="45" fill={style.text} fontSize="10" fontFamily="JetBrains Mono, monospace">
                      {String(node.tech || node.type || 'component').slice(0, 21)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-xl bg-slate-900/70 border border-white/10 p-4 flex flex-col justify-between">
            {selectedNode ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400">
                  {selectedNode.type || 'Component'}
                </span>
                <h4 className="text-base font-semibold text-white">{selectedNode.label}</h4>
                {selectedNode.tech && (
                  <p className="text-xs font-mono text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-md inline-block">
                    {selectedNode.tech}
                  </p>
                )}
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedNode.description || 'Click nodes on the diagram to inspect component details and connections.'}
                </p>
              </motion.div>
            ) : (
              <div className="text-sm text-slate-400 space-y-2">
                <p className="font-medium text-slate-200">Interactive Inspector</p>
                <p>Click any node in the diagram to highlight its connections and inspect its technical role.</p>
                <p className="text-xs text-slate-500 pt-2">
                  {nodes.length} nodes · {edges.length} connections
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {diagram.image_url && (
        <div className="rounded-xl overflow-hidden border border-white/10 bg-slate-950">
          <img src={diagram.image_url} alt={diagram.title} className="w-full max-h-[520px] object-contain mx-auto" />
        </div>
      )}

      {diagram.mermaid_definition && (
        <details className="rounded-xl bg-slate-950/70 border border-white/10 p-3">
          <summary className="text-xs font-mono text-slate-300 cursor-pointer select-none">
            View Diagram Specification
          </summary>
          <pre className="mt-3 text-xs font-mono text-blue-200 overflow-x-auto whitespace-pre-wrap">
            {diagram.mermaid_definition}
          </pre>
        </details>
      )}
    </div>
  );
}

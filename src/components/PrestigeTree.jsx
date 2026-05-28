import { useState, useRef, useEffect } from 'react';
import useGameStore from '../store/gameStore';
import { PRESTIGE_TREE, BRANCH_COLORS } from '../config/gameConfig';
import { fmt } from '../utils/format';
import { playResearch } from '../utils/sounds';

const COL_W = 112;
const ROW_H = 100;
const NODE_R = 30;
const PAD_X = 56;
const PAD_Y = 52;

const MAX_COL = Math.max(...PRESTIGE_TREE.map(n => n.col));
const MAX_ROW = Math.max(...PRESTIGE_TREE.map(n => n.row));
const SVG_W = MAX_COL * COL_W + PAD_X * 2;
const SVG_H = MAX_ROW * ROW_H + PAD_Y * 2 + 30;

function nc(col, row) {
  return { x: col * COL_W + PAD_X, y: row * ROW_H + PAD_Y };
}

export default function PrestigeTree({ onClose }) {
  const resources        = useGameStore(s => s.resources);
  const prestigeTree     = useGameStore(s => s.prestigeTree);
  const buyPrestigeNode  = useGameStore(s => s.buyPrestigeNode);
  const canBuy           = useGameStore(s => s.canBuyPrestigeNode);
  const isAvailable      = useGameStore(s => s.isPrestigeNodeAvailable);
  const [hovered, setHovered] = useState(null);
  const scrollRef = useRef(null);

  // Fix scroll glitch — always start at top
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  function handleBuy(id) {
    if (!canBuy(id)) return;
    buyPrestigeNode(id);
    playResearch();
  }

  const hoveredNode = hovered ? PRESTIGE_TREE.find(n => n.id === hovered) : null;

  // Build SVG connection lines
  const lines = PRESTIGE_TREE.flatMap(node =>
    node.requires.map(reqId => {
      const req = PRESTIGE_TREE.find(n => n.id === reqId);
      if (!req) return null;
      const from = nc(req.col, req.row);
      const to   = nc(node.col, node.row);
      const bothOwned = prestigeTree.includes(node.id) && prestigeTree.includes(reqId);
      const parentOwned = prestigeTree.includes(reqId);
      const color = BRANCH_COLORS[node.branch] || '#888';
      return { from, to, bothOwned, parentOwned, color, id: `${reqId}-${node.id}` };
    }).filter(Boolean)
  );

  return (
    <div className="ptree-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="ptree-modal">

        {/* Header */}
        <div className="ptree-header">
          <div className="ptree-title">✨ Prestige Skill Tree</div>
          <div className="ptree-essence">
            <span>✨</span>
            <span className="ptree-ess-val">{fmt(resources.essence)} Essence</span>
          </div>
          <button className="ptree-close" onClick={onClose}>✕</button>
        </div>

        {/* Legend */}
        <div className="ptree-legend">
          {Object.entries(BRANCH_COLORS).map(([branch, color]) => (
            <span key={branch} className="legend-item" style={{ color }}>
              ● {branch[0].toUpperCase() + branch.slice(1)}
            </span>
          ))}
          <span className="legend-item" style={{ color: '#606080', marginLeft: 'auto', fontSize: 11 }}>
            {prestigeTree.length} / {PRESTIGE_TREE.length} unlocked
          </span>
        </div>

        {/* Scrollable SVG canvas */}
        <div className="ptree-scroll" ref={scrollRef}>
          <svg
            width={SVG_W}
            height={SVG_H}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="ptree-svg"
          >
            <defs>
              <filter id="glow-sm"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              <filter id="glow-lg"><feGaussianBlur stdDeviation="5"   result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>

            {/* Lines */}
            {lines.map(l => (
              <line key={l.id}
                x1={l.from.x} y1={l.from.y} x2={l.to.x} y2={l.to.y}
                stroke={l.bothOwned ? l.color : l.parentOwned ? l.color + '55' : '#1e1e38'}
                strokeWidth={l.bothOwned ? 2.5 : 1.5}
                strokeDasharray={l.parentOwned && !l.bothOwned ? '5 4' : undefined}
                filter={l.bothOwned ? 'url(#glow-sm)' : undefined}
                opacity={l.bothOwned ? 1 : l.parentOwned ? 0.55 : 0.2}
              />
            ))}

            {/* Nodes */}
            {PRESTIGE_TREE.map(node => {
              const { x, y } = nc(node.col, node.row);
              const owned     = prestigeTree.includes(node.id);
              const available = isAvailable(node.id);
              const affordable = canBuy(node.id);
              const isHov    = hovered === node.id;
              const color    = BRANCH_COLORS[node.branch] || '#888';

              return (
                <g key={node.id}
                  transform={`translate(${x},${y})`}
                  opacity={owned ? 1 : available ? 0.9 : 0.28}
                  style={{ cursor: affordable ? 'pointer' : 'default' }}
                  onClick={() => handleBuy(node.id)}
                  onMouseEnter={() => setHovered(node.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Outer pulse ring for available+affordable */}
                  {affordable && !owned && (
                    <circle r={NODE_R + 10} fill="none" stroke={color} strokeWidth="1" opacity="0.25"
                      style={{ animation: 'ptree-pulse 2s ease-in-out infinite' }} />
                  )}
                  {/* Glow halo for owned */}
                  {owned && (
                    <circle r={NODE_R + 7} fill={color + '18'} stroke={color + '40'} strokeWidth="1"
                      filter="url(#glow-lg)" />
                  )}
                  {/* Main circle */}
                  <circle r={NODE_R}
                    fill={owned ? color + '28' : available ? '#14142a' : '#0a0a18'}
                    stroke={owned ? color : available ? color + '60' : '#1e1e38'}
                    strokeWidth={owned ? 2.5 : isHov ? 1.5 : 1}
                    filter={owned ? 'url(#glow-sm)' : undefined}
                  />
                  {/* Cost badge */}
                  {!owned && (
                    <g transform={`translate(${NODE_R - 1},${-NODE_R + 1})`}>
                      <circle r={10} fill="#0d0d1e" stroke={affordable ? '#00d4ff' : '#252540'} strokeWidth="1"/>
                      <text textAnchor="middle" dy="4" fontSize="8.5" fontWeight="bold"
                        fill={affordable ? '#00d4ff' : '#404060'}>{node.cost}</text>
                    </g>
                  )}
                  {/* Icon */}
                  <text textAnchor="middle" dy="7" fontSize={owned ? 19 : 17}
                    opacity={owned ? 1 : available ? 0.95 : 0.5}>
                    {owned ? node.icon : available ? node.icon : '🔒'}
                  </text>
                  {/* Label */}
                  <text textAnchor="middle" y={NODE_R + 13} fontSize="8.5" fontWeight={owned ? 'bold' : 'normal'}
                    fill={owned ? color : available ? '#8888b0' : '#303050'}>
                    {node.name.length > 13 ? node.name.slice(0, 12) + '…' : node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Tooltip bar */}
        <div className="ptree-tooltip">
          {hoveredNode ? (
            <>
              <div className="ptt-header" style={{ color: BRANCH_COLORS[hoveredNode.branch] }}>
                {hoveredNode.icon} {hoveredNode.name}
                <span className="ptt-cost">✨ {hoveredNode.cost} Essence</span>
              </div>
              <div className="ptt-desc">{hoveredNode.desc}</div>
              <div className="ptt-status-row">
                {prestigeTree.includes(hoveredNode.id) && <span className="ptt-tag ptt-owned">✓ Purchased</span>}
                {!prestigeTree.includes(hoveredNode.id) && canBuy(hoveredNode.id) &&
                  <span className="ptt-tag ptt-buyable">Click to purchase</span>}
                {!prestigeTree.includes(hoveredNode.id) && isAvailable(hoveredNode.id) && !canBuy(hoveredNode.id) &&
                  <span className="ptt-tag ptt-need">Need {hoveredNode.cost} Essence (have {fmt(resources.essence)})</span>}
                {!isAvailable(hoveredNode.id) && !prestigeTree.includes(hoveredNode.id) &&
                  <span className="ptt-tag ptt-locked">
                    Requires: {hoveredNode.requires.map(r => PRESTIGE_TREE.find(n => n.id === r)?.name).filter(Boolean).join(', ')}
                  </span>}
              </div>
            </>
          ) : (
            <div className="ptt-hint">Hover a node to see details · Click to purchase</div>
          )}
        </div>
      </div>
    </div>
  );
}

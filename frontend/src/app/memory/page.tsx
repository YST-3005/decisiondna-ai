"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Search, Brain, Filter, ArrowUpRight, ShieldAlert, Users, 
  Trash2, Archive, RefreshCw, ZoomIn, ZoomOut, Move
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface MemoryNode {
  id: number;
  title: string;
  content: string;
  category: string;
  tags: string[];
  original_importance: number;
  decayed_importance: number;
  metadata: any;
  created_at: string;
  // Canvas coordinate placements
  x: number;
  y: number;
  size: number;
  color: string;
}

export default function MemoryGalaxy() {
  const [memories, setMemories] = useState<MemoryNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<MemoryNode | null>(null);
  
  // Controls
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string | null>(null);

  // Canvas zoom & pan state
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 250, y: 250 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Fetch memories from backend API
  const fetchMemories = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/memories");
      if (res.ok) {
        const data = await res.json();
        
        // Map data to canvas positions in a circular galaxy cluster
        const mapped = data.map((m: any, idx: number) => {
          const angle = (idx * 360) / data.length;
          const radius = 100 + Math.random() * 80;
          
          let color = "#3b82f6"; // Document Blue
          if (m.category === "Meeting") color = "#a855f7"; // Meeting Purple
          else if (m.category === "Policy") color = "#eab308"; // Policy Gold
          else if (m.category === "Contract") color = "#06b6d4"; // Contract Cyan
          else if (m.category === "Architecture") color = "#f97316"; // Architecture Orange

          return {
            id: m.id,
            title: m.title,
            content: m.content,
            category: m.category,
            tags: m.tags,
            original_importance: m.importance_score,
            decayed_importance: m.importance_score, // matches from API
            metadata: m.metadata_json,
            created_at: m.created_at,
            x: radius * Math.cos((angle * Math.PI) / 180),
            y: radius * Math.sin((angle * Math.PI) / 180),
            size: 6 + m.importance_score * 8,
            color
          };
        });
        setMemories(mapped);
      }
    } catch (e) {
      console.error("Failed to load Hindsight memories:", e);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  // Canvas drawing cycle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI displays
    const dpi = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * dpi;
    canvas.height = canvas.clientHeight * dpi;
    ctx.scale(dpi, dpi);

    // Clear canvas
    ctx.fillStyle = "#030712";
    ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

    // Draw background nebula dust particles
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    for (let i = 0; i < 40; i++) {
      const px = (Math.sin(i * 452) * 0.5 + 0.5) * canvas.clientWidth;
      const py = (Math.cos(i * 123) * 0.5 + 0.5) * canvas.clientHeight;
      ctx.beginPath();
      ctx.arc(px, py, 1.2, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.save();
    // Apply pan and zoom transforms
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // 1. Draw connections/neural links
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;
    for (let i = 0; i < memories.length; i++) {
      for (let j = i + 1; j < memories.length; j++) {
        // Connect nodes if they share a category or tag
        const sharesTag = memories[i].tags.some(t => memories[j].tags.includes(t));
        if (sharesTag || memories[i].category === memories[j].category) {
          ctx.beginPath();
          ctx.moveTo(memories[i].x, memories[i].y);
          ctx.lineTo(memories[j].x, memories[j].y);
          ctx.stroke();
        }
      }
    }

    // 2. Draw memory node stars
    memories.forEach((node) => {
      // Check search and category filters
      const matchesSearch = node.title.toLowerCase().includes(search.toLowerCase()) || 
                            node.content.toLowerCase().includes(search.toLowerCase());
      const matchesCat = !filterCategory || node.category === filterCategory;

      const isDimmed = !matchesSearch || !matchesCat;
      const opacity = isDimmed ? 0.15 : 0.85;

      // Draw node glow aura
      const gradient = ctx.createRadialGradient(
        node.x, node.y, 1,
        node.x, node.y, node.size * 2
      );
      gradient.addColorStop(0, hexToRgba(node.color, opacity));
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.size * 2, 0, 2 * Math.PI);
      ctx.fill();

      // Draw node center star
      ctx.fillStyle = hexToRgba(node.color, isDimmed ? 0.3 : 1.0);
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.size / 2, 0, 2 * Math.PI);
      ctx.fill();

      // Draw text label next to node if matches and zoom is decent
      if (zoom > 0.6 && !isDimmed) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.font = "8px monospace";
        ctx.fillText(node.title, node.x + node.size + 4, node.y + 3);
      }
    });

    ctx.restore();
  }, [memories, zoom, pan, search, filterCategory]);

  // Click coordinate inspection to select nodes
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Convert screen coordinates back to canvas scale coordinates
    const targetX = (clickX - pan.x) / zoom;
    const targetY = (clickY - pan.y) / zoom;

    // Find clicked node
    let foundNode: MemoryNode | null = null;
    for (const node of memories) {
      const dist = Math.hypot(node.x - targetX, node.y - targetY);
      if (dist < node.size * 2.5) {
        foundNode = node;
        break;
      }
    }

    setSelectedNode(foundNode);
  };

  // Drag-and-pan canvas logic
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="pl-80 h-screen w-full flex overflow-hidden">
      
      {/* Middle: The Galaxy Canvas Viewer */}
      <div className="flex-1 h-full flex flex-col justify-between bg-slate-900/10 relative">
        
        {/* Header Controls */}
        <div className="px-8 py-5 border-b border-white/[0.04] flex justify-between items-center z-10 bg-slate-950/20">
          <div>
            <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">Hindsight storage</span>
            <h2 className="text-xl font-extrabold text-white mt-1">Enterprise Memory Galaxy</h2>
          </div>

          {/* Quick Filters */}
          <div className="flex gap-3 items-center">
            {/* Category selection */}
            <div className="flex items-center gap-1.5 p-1 bg-white/[0.02] border border-white/[0.06] rounded-xl text-[10px]">
              {[
                { label: "All", value: null },
                { label: "Policy", value: "Policy" },
                { label: "Meeting", value: "Meeting" },
                { label: "Contract", value: "Contract" },
                { label: "Architecture", value: "Architecture" }
              ].map((c) => (
                <button
                  key={c.label}
                  onClick={() => setFilterCategory(c.value)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                    filterCategory === c.value 
                      ? "bg-agentPurple/20 text-white border border-agentPurple/30" 
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The Star Canvas */}
        <div className="flex-1 w-full relative cursor-grab active:cursor-grabbing">
          
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full h-full block"
          />

          {/* Search bar inside Canvas */}
          <div className="absolute top-4 left-6 w-80 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search memories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-white/10 rounded-xl outline-none text-xs text-slate-300 backdrop-blur-lg"
            />
          </div>

          {/* Zoom Controls inside canvas */}
          <div className="absolute bottom-4 right-6 flex flex-col gap-2 p-1.5 bg-slate-950/80 border border-white/10 rounded-xl backdrop-blur-lg">
            <button 
              onClick={() => setZoom(z => Math.min(z + 0.15, 2.5))}
              className="p-2 hover:bg-white/[0.05] rounded-lg text-slate-400 hover:text-white"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setZoom(z => Math.max(z - 0.15, 0.4))}
              className="p-2 hover:bg-white/[0.05] rounded-lg text-slate-400 hover:text-white"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setZoom(1.0); setPan({ x: 250, y: 250 }); }}
              className="p-2 hover:bg-white/[0.05] rounded-lg text-slate-400 hover:text-white"
              title="Reset Zoom"
            >
              <Move className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Right Side: Memory Inspector Panel */}
      <div className="w-[380px] h-full border-l border-white/[0.06] bg-slate-950/40 p-6 flex flex-col gap-6 overflow-y-auto text-left">
        <div>
          <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">Hindsight details</span>
          <h3 className="text-lg font-bold text-white mt-1">Memory Explorer</h3>
        </div>

        <AnimatePresence mode="wait">
          {selectedNode ? (
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-5 text-sm"
            >
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-white/[0.03] border border-white/[0.06]" style={{ color: selectedNode.color }}>
                  {selectedNode.category}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Access: {new Date(selectedNode.created_at).toLocaleDateString()}
                </span>
              </div>

              <div>
                <h4 className="text-base font-bold text-white leading-snug">{selectedNode.title}</h4>
              </div>

              <div className="flex gap-4 p-3 bg-white/[0.01] border border-white/[0.03] rounded-xl text-xs justify-between">
                <div>
                  <span className="text-[10px] text-slate-500">Importance Rating</span>
                  <div className="font-mono text-white mt-0.5">{selectedNode.original_importance.toFixed(2)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500">Hindsight Decay Value</span>
                  <div className="font-mono text-agentGold mt-0.5 font-bold">{selectedNode.decayed_importance.toFixed(2)}</div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-500">Memory Contents</span>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-4 rounded-xl max-h-[220px] overflow-y-auto whitespace-pre-wrap select-text">
                  {selectedNode.content}
                </p>
              </div>

              {selectedNode.metadata && (
                <div className="flex flex-col gap-3 border-t border-white/[0.04] pt-4">
                  <span className="text-xs font-semibold text-slate-500">Node Connections</span>
                  
                  {selectedNode.metadata.departments && (
                    <div className="flex gap-2.5 items-start">
                      <Users className="w-4 h-4 text-agentBlue mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-500">Impacted Departments</span>
                        <div className="text-xs text-white mt-0.5">{selectedNode.metadata.departments.join(", ")}</div>
                      </div>
                    </div>
                  )}

                  {selectedNode.metadata.projects && (
                    <div className="flex gap-2.5 items-start">
                      <Brain className="w-4 h-4 text-agentPurple mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-500">Associated Projects</span>
                        <div className="text-xs text-white mt-0.5">{selectedNode.metadata.projects.join(", ")}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center gap-2 mt-20">
              <Brain className="w-8 h-8 text-slate-600 animate-pulse" />
              <span className="text-xs font-semibold">Select a memory star in the galaxy</span>
              <span className="text-[10px] text-slate-600 max-w-xs leading-normal">
                Click any glowing memory coordinate to review raw document transcripts, decay logs, and connected project entities.
              </span>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

// Rgba helper
function hexToRgba(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

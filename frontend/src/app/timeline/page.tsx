"use client";

import { useState, useEffect } from "react";
import { 
  GitFork, Calendar, Search, Users, ChevronRight, 
  Sparkles, CheckCircle2, AlertTriangle, ArrowRightRight 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DecisionItem {
  id: number;
  title: string;
  summary: string;
  alternatives: string[];
  makers: string[];
  confidence: number;
  expected_outcome: string;
  actual_outcome: string | null;
  lessons_learned: string | null;
  risks: string[];
  business_impact: any;
  score: number;
  fingerprint: string;
  project: string;
  department: string;
  created_at: string;
}

export default function DecisionTimeline() {
  const [decisions, setDecisions] = useState<DecisionItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1.0); // Spacing scale factor

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const fetchDecisions = async () => {
    try {
      const requestUrl = `${API_URL}/api/timeline/decisions`;
      const res = await fetch(requestUrl);
      if (!res.ok) {
        throw new Error(`Timeline API responded with status ${res.status}`);
      }
      const data = await res.json();
      
      // Parse JSON lists safely
      const parsed = data.map((d: any) => ({
        ...d,
        alternatives: typeof d.alternatives === "string" ? JSON.parse(d.alternatives) : d.alternatives,
        makers: typeof d.makers === "string" ? JSON.parse(d.makers) : d.makers,
        risks: typeof d.risks === "string" ? JSON.parse(d.risks) : d.risks,
        business_impact: typeof d.business_impact === "string" ? JSON.parse(d.business_impact) : d.business_impact
      }));
      setDecisions(parsed);
    } catch (e) {
      console.error("Failed to load timeline decisions:", e);
    }
  };

  useEffect(() => {
    fetchDecisions();
  }, []);

  // Filtered decisions list
  const filtered = decisions.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase()) || 
                          d.summary.toLowerCase().includes(search.toLowerCase());
    const matchesDept = !selectedDept || d.department === selectedDept;
    const matchesProj = !selectedProject || d.project.toLowerCase().includes(selectedProject.toLowerCase());
    return matchesSearch && matchesDept && matchesProj;
  });

  const selectedDecision = decisions.find(d => d.id === selectedId);

  return (
    <div className="pl-80 h-screen w-full flex overflow-hidden">
      
      {/* Middle: The Timeline Feed */}
      <div className="flex-1 h-full flex flex-col justify-between bg-slate-900/10 relative overflow-hidden">
        
        {/* Top Controls */}
        <div className="px-8 py-5 border-b border-white/[0.04] flex justify-between items-center bg-slate-950/20 z-10">
          <div>
            <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">Audit timeline</span>
            <h2 className="text-xl font-extrabold text-white mt-1">Corporate Decision DNA Timeline</h2>
          </div>

          <div className="flex gap-4 items-center">
            {/* Zoom density slider control */}
            <div className="flex items-center gap-2 bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-1.5 text-xs text-slate-500">
              <span>Zoom</span>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={zoomLevel}
                onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                className="w-20 accent-agentPurple"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-8 py-3 bg-white/[0.01] border-b border-white/[0.04] flex gap-4 text-xs">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search decisions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950/80 border border-white/10 rounded-lg outline-none text-xs text-slate-300"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-white/[0.02] border border-white/[0.06] rounded-lg">
            {[
              { label: "All Depts", value: null },
              { label: "Engineering", value: "Engineering" },
              { label: "Finance", value: "Finance" }
            ].map(d => (
              <button
                key={d.label}
                onClick={() => setSelectedDept(d.value)}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  selectedDept === d.value ? "bg-agentPurple/20 text-white" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-white/[0.02] border border-white/[0.06] rounded-lg">
            {[
              { label: "All Projects", value: null },
              { label: "Horizon", value: "Horizon" },
              { label: "Cosmos", value: "Cosmos" }
            ].map(p => (
              <button
                key={p.label}
                onClick={() => setSelectedProject(p.value)}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  selectedProject === p.value ? "bg-agentCyan/20 text-white" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                Project {p.label || "All"}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline Scrolling Track */}
        <div className="flex-1 overflow-y-auto px-12 py-10 relative">
          {/* Vertical axis line */}
          <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-white/[0.04] pointer-events-none" />

          <div className="flex flex-col gap-8 relative" style={{ gap: `${32 * zoomLevel}px` }}>
            <AnimatePresence>
              {filtered.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`flex gap-8 items-start relative cursor-pointer group`}
                  onClick={() => setSelectedId(item.id)}
                >
                  {/* Timeline bullet dot */}
                  <div className="absolute left-[13px] top-1.5 w-3 h-3 rounded-full bg-slate-950 border-2 border-agentPurple group-hover:bg-agentPurple transition-all z-10 shadow-neon-purple" />

                  {/* Date badge */}
                  <div className="w-24 text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1.5 mt-1 pl-6">
                    <Calendar className="w-3.5 h-3.5 text-slate-600" />
                    {new Date(item.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </div>

                  {/* Decision summary glass card */}
                  <div className="flex-1 glass-card p-5 rounded-2xl flex flex-col gap-2 relative text-left">
                    <div className="flex justify-between items-start">
                      <h4 className="text-sm font-bold text-white group-hover:text-agentCyan transition-all">
                        {item.title}
                      </h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-slate-400">
                        {item.fingerprint}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-normal line-clamp-2">
                      {item.summary}
                    </p>

                    <div className="flex gap-4 text-[10px] text-slate-500 font-semibold mt-3">
                      <span className="text-agentPurple">{item.project}</span>
                      <span className="text-agentGold">{item.department}</span>
                      <span>Quality Score: {item.score.toFixed(1)}/10</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Right Side: Decision DNA Inspector Card */}
      <div className="w-[420px] h-full border-l border-white/[0.06] bg-slate-950/40 p-6 flex flex-col gap-6 overflow-y-auto text-left">
        <div>
          <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">DNA inspection</span>
          <h3 className="text-lg font-bold text-white mt-1">Decision DNA Card</h3>
        </div>

        <AnimatePresence mode="wait">
          {selectedDecision ? (
            <motion.div
              key={selectedDecision.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-5 text-xs text-slate-300"
            >
              <div>
                <h4 className="text-sm font-extrabold text-white leading-snug">{selectedDecision.title}</h4>
                <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-mono">
                  <span>Fingerprint: {selectedDecision.fingerprint}</span>
                  <span>Date: {new Date(selectedDecision.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Stat block */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-white/[0.01] border border-white/[0.03] rounded-xl text-center">
                <div>
                  <span className="text-[9px] text-slate-500">Quality Score</span>
                  <div className="text-sm font-bold text-agentGold mt-0.5">{selectedDecision.score}/10</div>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500">Confidence</span>
                  <div className="text-sm font-bold text-agentCyan mt-0.5">{Math.round(selectedDecision.confidence * 100)}%</div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-500">Deciders</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedDecision.makers.map((m, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-white/[0.03] border border-white/[0.05] text-[10px]">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-500">Alternatives Evaluated</span>
                <ul className="flex flex-col gap-1.5 list-disc pl-4 text-slate-400">
                  {selectedDecision.alternatives.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 border-t border-white/[0.04] pt-4">
                <div className="flex gap-2 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500">Expected Outcome</span>
                    <p className="mt-0.5">{selectedDecision.expected_outcome}</p>
                  </div>
                </div>

                <div className="flex gap-2 items-start">
                  <CheckCircle2 className="w-4 h-4 text-agentBlue mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500">Actual Outcome</span>
                    <p className="mt-0.5">{selectedDecision.actual_outcome || "Awaiting learning agent updates..."}</p>
                  </div>
                </div>

                <div className="flex gap-2 items-start">
                  <AlertTriangle className="w-4 h-4 text-agentRed mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500">Flagged Risks</span>
                    <p className="mt-0.5">{selectedDecision.risks.join(", ")}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center gap-2 mt-20">
              <GitFork className="w-8 h-8 text-slate-600 animate-pulse" />
              <span className="text-xs font-semibold">Select a timeline item</span>
              <span className="text-[10px] text-slate-600 max-w-xs leading-normal">
                Click any decision node on the timeline history to review its alternatives, deciders, expected vs actual outcomes, and auditing fingerprint details.
              </span>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

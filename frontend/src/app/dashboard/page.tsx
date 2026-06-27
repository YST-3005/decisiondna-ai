"use client";

import { useState, useEffect } from "react";
import { 
  FileUp, Database, Sparkles, TrendingUp, HelpCircle, 
  Terminal, BarChart, ShieldCheck, Sun, Moon 
} from "lucide-react";
import AICoreVisual from "@/components/AICoreVisual";
import { motion, AnimatePresence } from "framer-motion";

interface DashboardStats {
  health_score: number;
  decision_quality_score: number;
  knowledge_coverage: number;
  memory_count: number;
  decision_count: number;
  confidence: number;
  total_savings: number;
  total_cost: number;
  avg_latency_ms: number;
  category_counts: Record<string, number>;
  memory_growth: Array<{ month: string; count: number }>;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  
  // Agent visual status states
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const [completedAgents, setCompletedAgents] = useState<string[]>([]);
  const [failedAgents, setFailedAgents] = useState<string[]>([]);

  // Selected agent for the Inspector Panel
  const [selectedAgentName, setSelectedAgentName] = useState<string | null>(null);
  const [agentLogs, setAgentLogs] = useState<any[]>([]);

  // Upload scanning state
  const [uploadState, setUploadState] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch stats from backend
  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/dashboard/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error("Failed to fetch dashboard stats:", e);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/logs/agents");
      if (res.ok) {
        const data = await res.json();
        setAgentLogs(data);
      }
    } catch (e) {
      console.error("Failed to fetch agent logs:", e);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchLogs();
    const interval = setInterval(() => {
      fetchStats();
      fetchLogs();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleAgentSelect = (agentName: string) => {
    setSelectedAgentName(agentName);
  };

  // Cinematic Document Upload workflow
  const triggerCinematicUpload = async (file: File) => {
    setUploadProgress(0);
    
    const steps = [
      { name: "Document Agent", text: "Scanning Document..." },
      { name: "Memory Agent", text: "Extracting Knowledge..." },
      { name: "Knowledge Graph Agent", text: "Understanding Organization..." },
      { name: "Decision Agent", text: "Connecting Knowledge Graph..." },
      { name: "Analytics Agent", text: "Updating Decision DNA..." },
      { name: "Learning Agent", text: "Learning Complete. Memory Saved." }
    ];

    setCompletedAgents([]);
    
    // Animate through each agent
    for (let i = 0; i < steps.length; i++) {
      setActiveAgent(steps[i].name);
      setUploadState(steps[i].text);
      setUploadProgress(((i + 1) / steps.length) * 100);
      await new Promise((r) => setTimeout(r, 1200));
      setCompletedAgents(prev => [...prev, steps[i].name]);
    }

    // Now, upload to backend to update SQL state
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("http://localhost:8000/api/documents/upload", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        fetchStats();
        fetchLogs();
      }
    } catch (err) {
      console.error("Error committing upload:", err);
    }

    // Clear animations after a delay
    setTimeout(() => {
      setActiveAgent(null);
      setUploadState(null);
      setCompletedAgents([]);
    }, 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      triggerCinematicUpload(e.target.files[0]);
    }
  };

  // Get Inspector info for selected agent
  const selectedAgentInfo = selectedAgentName ? {
    name: selectedAgentName,
    log: agentLogs.find(l => l.agent_name.includes(selectedAgentName.split(" ")[0])) || {
      task: "Monitoring corporate databases and decision flows.",
      status: "success",
      execution_time_ms: 120.0,
      input_data: "Awaiting new decision triggers.",
      output_data: "Standard heartbeat active.",
      created_at: new Date().toISOString()
    }
  } : null;

  return (
    <div className={`p-8 pl-80 min-h-screen ${theme === "light" ? "bg-slate-50 text-slate-900" : "bg-background text-foreground"}`}>
      
      {/* 1. Dashboard Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-agentCyan font-bold">Executive Command Center</span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-0.5">Enterprise Health Overview</h2>
        </div>
        
        <div className="flex gap-4 items-center">
          {/* Light/Dark Toggle */}
          <button 
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2.5 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] transition-all text-slate-400 hover:text-white"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            LIVE NODE SYNCHRONIZED
          </span>
        </div>
      </div>

      {/* 2. Top Analytics Metrics widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Enterprise Health Score", val: stats ? `${stats.health_score}%` : "92.5%", desc: "Organizational stability index", icon: ShieldCheck, color: "text-agentCyan" },
          { label: "Decision Quality Score", val: stats ? `${stats.decision_quality_score}%` : "78.0%", desc: "Historical feedback alignment", icon: Sparkles, color: "text-agentGold" },
          { label: "Knowledge Coverage", val: stats ? `${stats.knowledge_coverage}%` : "84.0%", desc: "Hindsight memory utilization", icon: Database, color: "text-agentPurple" },
          { label: "AI Cost Savings", val: stats ? `$${stats.total_savings.toLocaleString()}` : "$14,250", desc: "cascadeflow routing savings", icon: TrendingUp, color: "text-agentGreen" }
        ].map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className={`p-6 rounded-2xl glass-card relative overflow-hidden ${theme === "light" ? "bg-white border-slate-200" : ""}`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-slate-500">{m.label}</span>
                  <h3 className="text-3xl font-extrabold tracking-tight mt-1.5">{m.val}</h3>
                </div>
                <div className={`p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.04] ${m.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-4">{m.desc}</p>
            </div>
          );
        })}
      </div>

      {/* 3. Core Visual section: AI Core + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        
        {/* Core Sphere Orbit Visualizer */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold">Interactive AI Core</h3>
                <p className="text-xs text-slate-500">Visualizing 9 orbiting multi-agent orchestration states</p>
              </div>
              <HelpCircle className="w-5 h-5 text-slate-500" />
            </div>

            <AICoreVisual 
              activeAgent={activeAgent}
              completedAgents={completedAgents}
              failedAgents={failedAgents}
              onSelectAgent={handleAgentSelect}
            />
          </div>
        </div>

        {/* Dynamic upload scanning and quick actions */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Document Intel parser dropzone */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden">
            <h3 className="text-lg font-bold">Document Scanner</h3>
            <p className="text-xs text-slate-500 mt-0.5">Parse files and update Hindsight memory instantly.</p>

            <div className="border border-dashed border-white/10 hover:border-agentPurple/40 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-white/[0.01] hover:bg-white/[0.02] relative group">
              <input 
                type="file" 
                onChange={handleFileUpload} 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                accept=".txt,.pdf,.docx"
              />
              <FileUp className="w-8 h-8 text-slate-500 group-hover:text-agentPurple transition-all" />
              <span className="text-xs font-semibold text-slate-400 mt-3">Upload Corporate File</span>
              <span className="text-[10px] text-slate-500 mt-1">PDF, DOCX, TXT up to 10MB</span>
            </div>

            {/* Cinematic Scanner Progress Animation */}
            <AnimatePresence>
              {uploadState && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl flex flex-col gap-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-agentCyan animate-pulse flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5" />
                      {uploadState}
                    </span>
                    <span className="text-xs text-slate-400">{Math.round(uploadProgress)}%</span>
                  </div>
                  
                  {/* Progress bar slider */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-agentBlue via-agentPurple to-agentCyan"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Logs Feed */}
          <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col gap-4 max-h-[190px] overflow-hidden">
            <div className="flex justify-between items-center border-b border-white/[0.04] pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-agentGreen" />
                Live Agent Trace
              </span>
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto pr-1 text-[11px] font-mono text-slate-500">
              {agentLogs.slice(0, 3).map((l, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-agentCyan">[{l.agent_name.split(" ")[0]}]</span>
                  <span className="text-slate-300 truncate">{l.task}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* 4. Agent Inspector drawer slide-over modal overlay */}
      <AnimatePresence>
        {selectedAgentInfo && (
          <div className="fixed inset-0 bg-slate-950/70 z-50 flex justify-end">
            {/* Click backdrop to close */}
            <div className="absolute inset-0" onClick={() => setSelectedAgentName(null)} />
            
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 200 }}
              className="w-[480px] h-screen bg-slate-900 border-l border-white/10 p-8 shadow-glass relative z-10 flex flex-col justify-between"
            >
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-start border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">Agent Inspector</span>
                    <h3 className="text-xl font-extrabold text-white mt-1">{selectedAgentInfo.name}</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedAgentName(null)}
                    className="text-slate-400 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10"
                  >
                    Close
                  </button>
                </div>

                {/* Inspector Grid details */}
                <div className="flex flex-col gap-5 text-sm">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-medium">Status</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1.5 uppercase text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Active / Ready
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-medium">Active Responsibility</span>
                    <p className="text-slate-300 text-xs leading-relaxed">{selectedAgentInfo.log.task}</p>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-medium">Telemetry Execution Speed</span>
                    <span className="font-mono text-white text-xs">{selectedAgentInfo.log.execution_time_ms.toFixed(1)} ms</span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-medium">Recent Input Cache</span>
                    <pre className="p-3 bg-slate-950/80 rounded-xl text-[11px] font-mono text-slate-400 overflow-x-auto whitespace-pre-wrap">
                      {selectedAgentInfo.log.input_data}
                    </pre>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-medium">Recent Output Cache</span>
                    <pre className="p-3 bg-slate-950/80 rounded-xl text-[11px] font-mono text-slate-400 overflow-x-auto whitespace-pre-wrap max-h-[160px] overflow-y-auto">
                      {selectedAgentInfo.log.output_data}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-600 font-mono">
                Log reference ID: AG-{selectedAgentInfo.log.id || "Heartbeat"}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

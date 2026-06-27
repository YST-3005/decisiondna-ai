"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Send, Bot, User, Sparkles, FolderOpen, Search, 
  Trash2, ShieldCheck, Download, Mic, Volume2, ChevronRight, Sliders, Dna, HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  session_id?: string;
  model_used?: string;
  why_model_selected?: string;
  confidence?: number;
  explainability?: any;
  steps?: any[];
}

export default function ChatPage() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "# Welcome to DecisionDNA Workspace\nAsk any enterprise decision request. The system will coordinate 10 specialized AI agents to analyze Hindsight memories, build graph connections, execute risk testing via the Devil's Advocate, and route the prompt using cascadeflow.",
      model_used: "Local Coordinator",
      confidence: 1.0
    }
  ]);
  
  // UI controls
  const [searchQuery, setSearchQuery] = useState("");
  const [isVoiceInput, setIsVoiceInput] = useState(false);
  const [isSpeechOutput, setIsSpeechOutput] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  // Pipeline details for the currently running query
  const [currentThinkingText, setCurrentThinkingText] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [pipelineSteps, setPipelineSteps] = useState<any[]>([]);

  // Routing override configuration controls
  const [showConfig, setShowConfig] = useState(false);
  const [complexity, setComplexity] = useState("high");
  const [latencyPriority, setLatencyPriority] = useState("medium");
  const [privacyRequired, setPrivacyRequired] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentThinkingText]);

  // Master Orchestration Query Caller
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    const userText = query;
    setQuery("");
    setMessages(prev => [...prev, { role: "user", text: userText }]);
    setIsLoading(true);
    setPipelineSteps([]);
    setActiveStepIndex(null);

    // Initial cinematic thinking stages
    const thinkingStages = [
      { text: "Searching Enterprise Memory...", step: 1 },
      { text: "Building Context & Graph Nodes...", step: 2 },
      { text: "Evaluating Alternatives & Scoring...", step: 3 },
      { text: "Executing Devil's Advocate Risk Shield...", step: 4 },
      { text: "Running What-if Stress Simulator...", step: 5 },
      { text: "Selecting Best AI Model (cascadeflow)...", step: 6 },
      { text: "Generating Recommendation...", step: 7 },
      { text: "Updating Enterprise Intelligence...", step: 8 }
    ];

    // Mock visual progress tracker in case backend takes time
    let stageIndex = 0;
    const interval = setInterval(() => {
      if (stageIndex < thinkingStages.length) {
        setCurrentThinkingText(thinkingStages[stageIndex].text);
        setActiveStepIndex(thinkingStages[stageIndex].step);
        
        // Push a simulated loading step to sidebar
        setPipelineSteps(prev => {
          const nameList = [
            "Memory Agent", "Knowledge Graph Agent", "Decision Agent", 
            "Devil's Advocate Agent", "What-if Simulation Agent", "Model Routing Agent", 
            "Response Agent", "Learning Agent"
          ];
          const newStep = {
            agent_name: nameList[stageIndex] || "Agent Node",
            status: "processing",
            execution_time_ms: 120.0,
            confidence: 0.90,
            reasoning_summary: thinkingStages[stageIndex].text
          };
          return [...prev.filter(s => s.status !== "processing"), newStep];
        });

        stageIndex++;
      } else {
        clearInterval(interval);
      }
    }, 1000);

    try {
      const response = await fetch("http://localhost:8000/api/orchestrator/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userText,
          filters: {
            complexity,
            latency_priority: latencyPriority,
            privacy_required: privacyRequired
          }
        })
      });

      clearInterval(interval);

      if (response.ok) {
        const data = await response.json();
        
        // Transform backend steps to show complete
        const completed = data.steps.map((s: any) => ({
          ...s,
          status: "success"
        }));
        setPipelineSteps(completed);

        setMessages(prev => [...prev, {
          role: "assistant",
          text: data.answer,
          session_id: data.session_id,
          model_used: data.model_used,
          why_model_selected: data.why_model_selected,
          confidence: data.confidence,
          explainability: data.explainability,
          steps: data.steps
        }]);
      } else {
        setMessages(prev => [...prev, {
          role: "assistant",
          text: "> [!CAUTION]\n> **Execution Error**: Failed to retrieve responses from the master orchestrator. Please verify API endpoints.",
          confidence: 0.0
        }]);
      }
    } catch (err) {
      clearInterval(interval);
      setMessages(prev => [...prev, {
        role: "assistant",
        text: "> [!CAUTION]\n> **Network Error**: Failed to connect to Python backend server (localhost:8000). Verify FastAPI is running.",
        confidence: 0.0
      }]);
    } finally {
      setIsLoading(false);
      setCurrentThinkingText(null);
      setActiveStepIndex(null);
    }
  };

  const handleSpeechToggle = () => {
    setIsSpeechOutput(!isSpeechOutput);
  };

  const handleVoiceToggle = () => {
    setIsVoiceInput(!isVoiceInput);
  };

  return (
    <div className="pl-80 h-screen w-full flex overflow-hidden">
      
      {/* 1. Left Sidebar - Chat History Explorer */}
      <div className="w-80 h-full border-r border-white/[0.06] bg-slate-950/40 p-6 flex flex-col gap-6">
        <div>
          <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">Workspace folders</span>
          <h3 className="text-lg font-bold text-white mt-1">Decision Briefs</h3>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search decisions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-xs text-slate-300 transition-all"
          />
        </div>

        {/* Conversation List Folders */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider px-1">
              <span>Active Workspace</span>
              <FolderOpen className="w-3.5 h-3.5" />
            </div>
            
            {[
              "Billing Modules Containerization",
              "Single-Vendor Cloud Selection",
              "Multi-Region VPC Deployments",
              "Enterprise Policy Refinement"
            ].map((folder, i) => (
              <div 
                key={i} 
                className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-transparent hover:border-white/[0.04] hover:bg-white/[0.02] text-xs text-slate-400 hover:text-white cursor-pointer transition-all"
              >
                <span className="truncate">{folder}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              </div>
            ))}
          </div>
        </div>

        <button className="w-full py-3 rounded-xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.04] transition-all text-xs font-semibold text-slate-300 flex items-center justify-center gap-2">
          <Download className="w-4 h-4 text-agentBlue" />
          Export Decision Briefs
        </button>
      </div>

      {/* 2. Middle Panel - Chats list & Inputs */}
      <div className="flex-1 h-full flex flex-col justify-between bg-slate-900/10 relative">
        {/* Top bar controls */}
        <div className="px-8 py-4 border-b border-white/[0.04] flex justify-between items-center bg-slate-950/20 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-agentBlue/10 text-agentBlue border border-agentBlue/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Master Orchestration Feed</h4>
              <span className="text-[10px] text-slate-500 font-medium">Coordinating 10 Specialized Agent modules</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setShowConfig(!showConfig)}
              className={`p-2.5 rounded-xl border border-white/[0.06] transition-all ${
                showConfig ? "bg-agentPurple/10 border-agentPurple/30 text-agentPurple" : "bg-white/[0.01] hover:bg-white/[0.04] text-slate-400"
              }`}
              title="Routing preferences overrides"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Override controls */}
        <AnimatePresence>
          {showConfig && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-0 right-0 p-6 glass-panel border-b border-border z-20 flex gap-8 text-xs"
            >
              <div className="flex flex-col gap-2">
                <span className="font-semibold text-slate-400">Request Complexity</span>
                <select 
                  value={complexity} 
                  onChange={(e) => setComplexity(e.target.value)}
                  className="px-3 py-2 bg-slate-950 border border-white/10 rounded-lg text-slate-300 outline-none"
                >
                  <option value="high">High (Deep reasoning)</option>
                  <option value="medium">Medium (Standard operations)</option>
                  <option value="low">Low (Fast query)</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-semibold text-slate-400">Latency Priority</span>
                <select 
                  value={latencyPriority} 
                  onChange={(e) => setLatencyPriority(e.target.value)}
                  className="px-3 py-2 bg-slate-950 border border-white/10 rounded-lg text-slate-300 outline-none"
                >
                  <option value="high">Sub-second (Groq focus)</option>
                  <option value="medium">Balanced (Standard latency)</option>
                </select>
              </div>

              <div className="flex items-center gap-3 mt-5">
                <input 
                  type="checkbox" 
                  checked={privacyRequired} 
                  onChange={(e) => setPrivacyRequired(e.target.checked)}
                  className="rounded border-white/10 bg-slate-950 text-agentPurple"
                />
                <span className="font-semibold text-slate-400">Strict local VPC data privacy (Force local Ollama)</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages Content Stream */}
        <div className="flex-1 overflow-y-auto px-8 py-8 flex flex-col gap-8">
          {messages.map((msg, i) => (
            <div 
              key={i} 
              className={`flex gap-5 items-start max-w-4xl ${
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div className={`p-2.5 rounded-xl border ${
                msg.role === "user" 
                  ? "bg-agentPurple/10 border-agentPurple/20 text-agentPurple" 
                  : "bg-white/[0.02] border-white/[0.04] text-slate-300"
              }`}>
                {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>

              <div className="flex flex-col gap-3">
                {/* Text Markdown message render */}
                <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line text-left bg-white/[0.01] p-5 rounded-2xl border border-white/[0.03]">
                  {msg.text}
                </div>

                {/* Show Explainability tag under answers */}
                {msg.role === "assistant" && msg.explainability && (
                  <details className="text-xs text-slate-500 bg-white/[0.01] border border-white/[0.03] rounded-xl p-4 cursor-pointer hover:bg-white/[0.02]">
                    <summary className="font-semibold text-slate-400 select-none flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-agentGold" />
                      AI Decision Explainability Panel
                    </summary>
                    <div className="flex flex-col gap-3 mt-4 text-[11px] text-slate-400">
                      <div>
                        <strong>Primary Logic:</strong> {msg.explainability.why_generated}
                      </div>
                      <div>
                        <strong>Citations Utilized:</strong> {msg.explainability.documents_used.join(", ") || "No document memories"}
                      </div>
                      <div>
                        <strong>cascadeflow Selector:</strong> {msg.explainability.model_selected} ({msg.explainability.why_cascadeflow})
                      </div>
                      <div className="flex gap-4 font-semibold text-[10px] text-agentGreen">
                        <span>Cost: ${msg.explainability.cost_estimate.toFixed(5)}</span>
                        <span>Telemetry Latency: {msg.explainability.latency_ms.toFixed(1)}ms</span>
                      </div>
                    </div>
                  </details>
                )}
              </div>
            </div>
          ))}

          {/* Cinematic stage subtitles while processing */}
          {currentThinkingText && (
            <div className="flex gap-5 items-start mr-auto max-w-4xl">
              <div className="p-2.5 rounded-xl border bg-white/[0.02] border-white/[0.04] text-slate-500">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex flex-col gap-1 text-left">
                <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-agentPurple animate-ping" />
                  Orchestrator Pipeline Executing
                </span>
                <span className="text-sm font-bold text-agentPurple animate-pulse mt-0.5">
                  {currentThinkingText}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Controls Bar */}
        <form onSubmit={handleSend} className="p-6 border-t border-white/[0.04] bg-slate-950/20 flex gap-4">
          <div className="flex-1 relative flex items-center bg-white/[0.02] border border-white/[0.06] rounded-xl focus-within:border-agentPurple/50 transition-all">
            
            <input
              type="text"
              required
              disabled={isLoading}
              placeholder="Ask for an enterprise decision recommendation..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent px-5 py-4 outline-none text-slate-200 text-sm placeholder:text-slate-500"
            />
            
            <div className="flex gap-2.5 px-4 items-center">
              <button 
                type="button"
                onClick={handleVoiceToggle}
                className={`p-2 rounded-lg transition-all ${isVoiceInput ? "text-red-400 bg-red-400/10" : "text-slate-500 hover:text-slate-300"}`}
              >
                <Mic className="w-4.5 h-4.5" />
              </button>
              <button 
                type="button"
                onClick={handleSpeechToggle}
                className={`p-2 rounded-lg transition-all ${isSpeechOutput ? "text-agentCyan bg-agentCyan/10" : "text-slate-500 hover:text-slate-300"}`}
              >
                <Volume2 className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="px-6 rounded-xl bg-gradient-to-r from-agentBlue to-agentPurple text-white hover:brightness-110 active:brightness-95 transition-all shadow-neon-purple flex items-center justify-center"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

      {/* 3. Right Sidebar - Live AI Execution Pipeline Viewer */}
      <div className="w-[320px] h-full border-l border-white/[0.06] bg-slate-950/40 p-6 flex flex-col gap-6 overflow-y-auto">
        <div>
          <span className="text-[10px] text-agentCyan uppercase tracking-widest font-bold">Execution Viewer</span>
          <h3 className="text-lg font-bold text-white mt-1">Live Pipeline</h3>
        </div>

        {/* Pipeline steps rendering */}
        <div className="flex flex-col gap-4">
          {[
            { name: "Memory Agent", color: "border-agentPurple/40 text-agentPurple bg-agentPurple/5", desc: "Hindsight memory check" },
            { name: "Knowledge Graph Agent", color: "border-agentCyan/40 text-agentCyan bg-agentCyan/5", desc: "Relationship lookup" },
            { name: "Decision Agent", color: "border-agentGold/40 text-agentGold bg-agentGold/5", desc: "Alternatives score" },
            { name: "Devil's Advocate Agent", color: "border-agentRed/40 text-agentRed bg-agentRed/5", desc: "Risk checks" },
            { name: "What-if Simulation Agent", color: "border-agentOrange/40 text-agentOrange bg-agentOrange/5", desc: "Simulation" },
            { name: "Model Routing Agent", color: "border-agentGreen/40 text-agentGreen bg-agentGreen/5", desc: "cascadeflow router" },
            { name: "Response Agent", color: "border-white/20 text-white bg-white/5", desc: "Markdown builder" },
            { name: "Learning Agent", color: "border-agentHelix/40 text-agentHelix bg-agentHelix/5", desc: "Helix feedback train" }
          ].map((step, idx) => {
            const actualStep = pipelineSteps.find(s => s.agent_name.includes(step.name.split(" ")[0]));
            const isProcessing = activeStepIndex === idx + 1;
            const isSuccess = !!actualStep && actualStep.status === "success";

            let ringState = "border-white/[0.04] bg-white/[0.01] opacity-30";
            if (isProcessing) {
              ringState = `${step.color} animate-pulse scale-102 shadow-glass`;
            } else if (isSuccess) {
              ringState = "border-emerald-500/30 bg-emerald-500/5 text-emerald-400";
            }

            return (
              <div 
                key={idx}
                className={`p-3.5 rounded-xl border flex flex-col gap-1.5 transition-all duration-300 text-left ${ringState}`}
              >
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="truncate">{step.name}</span>
                  {isSuccess ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">✓ Done</span>
                  ) : isProcessing ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-agentPurple/20 text-agentPurple animate-pulse">Pulse...</span>
                  ) : (
                    <span className="text-[9px] text-slate-600 font-mono">Idle</span>
                  )}
                </div>
                
                {/* Mini descriptions */}
                <p className="text-[10px] text-slate-500 truncate leading-none">
                  {isSuccess ? actualStep.reasoning_summary : step.desc}
                </p>

                {/* Telemetry log speed */}
                {isSuccess && (
                  <div className="flex justify-between text-[9px] text-slate-500 font-mono border-t border-white/[0.03] pt-1.5 mt-0.5">
                    <span>Speed: {actualStep.execution_time_ms.toFixed(0)}ms</span>
                    <span>Confidence: {intPct(actualStep.confidence)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}

// Helpers
const intPct = (val: number) => `${Math.round(val * 100)}%`;

"use client";

import { motion } from "framer-motion";
import { 
  FileText, Brain, Network, Scale, ShieldAlert, Cpu, MessageSquareDashed, BarChart3, Dna 
} from "lucide-react";

// 9 Orbiting Agents config
export const AGENTS_CONFIG = [
  { name: "Document Agent", icon: FileText, color: "text-agentBlue", bg: "bg-agentBlue", border: "border-agentBlue/40", shadow: "shadow-neon-blue" },
  { name: "Memory Agent", icon: Brain, color: "text-agentPurple", bg: "bg-agentPurple", border: "border-agentPurple/40", shadow: "shadow-neon-purple" },
  { name: "Knowledge Graph Agent", icon: Network, color: "text-agentCyan", bg: "bg-agentCyan", border: "border-agentCyan/40", shadow: "shadow-neon-blue" },
  { name: "Decision Agent", icon: Scale, color: "text-agentGold", bg: "bg-agentGold", border: "border-agentGold/40", shadow: "shadow-neon-gold" },
  { name: "Devil's Advocate Agent", icon: ShieldAlert, color: "text-agentRed", bg: "bg-agentRed", border: "border-agentRed/40", shadow: "shadow-neon-red" },
  { name: "Model Router Agent", icon: Cpu, color: "text-agentGreen", bg: "bg-agentGreen", border: "border-agentGreen/40", shadow: "shadow-neon-green" },
  { name: "Response Agent", icon: MessageSquareDashed, color: "text-white", bg: "bg-white", border: "border-white/40", shadow: "shadow-glass" },
  { name: "Analytics Agent", icon: BarChart3, color: "text-agentOrange", bg: "bg-agentOrange", border: "border-agentOrange/40", shadow: "shadow-neon-gold" },
  { name: "Learning Agent", icon: Dna, color: "text-agentHelix", bg: "bg-agentHelix", border: "border-agentHelix/40", shadow: "shadow-neon-green" }
];

interface AICoreVisualProps {
  activeAgent: string | null;      // Current processing agent name
  completedAgents: string[];       // List of completed agent names
  failedAgents: string[];          // List of failed agent names
  onSelectAgent: (name: string) => void;
}

export default function AICoreVisual({
  activeAgent,
  completedAgents,
  failedAgents,
  onSelectAgent
}: AICoreVisualProps) {

  return (
    <div className="relative w-full h-[400px] flex items-center justify-center overflow-hidden bg-white/[0.01] border border-white/[0.03] rounded-2xl p-6">
      
      {/* 3D background grids & concentric orbit rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[180px] h-[180px] rounded-full border border-white/[0.04] absolute" />
        <div className="w-[280px] h-[280px] rounded-full border border-white/[0.03] border-dashed absolute" />
        <div className="w-[360px] h-[360px] rounded-full border border-white/[0.02] absolute" />
      </div>

      {/* ==================================================== */}
      {/* 1. CENTRAL AI CORE                                  */}
      {/* ==================================================== */}
      <div className="relative z-10 flex items-center justify-center">
        {/* Core outer energy pulses */}
        <motion.div
          animate={{
            scale: activeAgent ? [1, 1.25, 1] : [1, 1.08, 1],
            opacity: activeAgent ? [0.4, 0.9, 0.4] : [0.2, 0.5, 0.2]
          }}
          transition={{
            duration: activeAgent ? 1.5 : 4.0,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`absolute w-36 h-36 rounded-full bg-gradient-to-tr from-agentPurple/30 to-agentCyan/20 filter blur-xl`}
        />

        {/* Rotating Neural Rings */}
        <motion.div 
          animate={{ rotate: activeAgent ? 360 : 60 }}
          transition={{ duration: activeAgent ? 3 : 15, repeat: Infinity, ease: "linear" }}
          className="absolute w-28 h-28 rounded-full border-2 border-dashed border-agentCyan/30 p-1"
        >
          <div className="w-full h-full rounded-full border-2 border-agentPurple/20 border-dotted" />
        </motion.div>

        {/* Core floating holographic sphere */}
        <motion.div
          animate={{ 
            y: activeAgent ? [-4, 4, -4] : [-6, 6, -6],
            rotate: 360 
          }}
          transition={{ 
            y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 40, repeat: Infinity, ease: "linear" }
          }}
          className={`w-20 h-20 rounded-full bg-gradient-to-tr from-[#1e1b4b] via-agentPurple/30 to-agentCyan/40 border border-white/20 shadow-neon-purple flex items-center justify-center cursor-pointer`}
        >
          <div className="relative w-12 h-12 rounded-full bg-slate-950/80 flex items-center justify-center border border-white/10">
            <Dna className={`w-6 h-6 text-white ${activeAgent ? "animate-spin" : "animate-pulse"}`} />
            {activeAgent && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-agentCyan opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-agentCyan"></span>
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* ==================================================== */}
      {/* 2. ORBITING AGENT MODULES                            */}
      {/* ==================================================== */}
      <div className="absolute inset-0 flex items-center justify-center">
        {AGENTS_CONFIG.map((agent, index) => {
          const count = AGENTS_CONFIG.length;
          const angle = (index * 360) / count;
          // Calculate positions along the outer orbit ring
          const radius = 145; // Pixel radius
          const x = radius * Math.cos((angle * Math.PI) / 180);
          const y = radius * Math.sin((angle * Math.PI) / 180);

          const isActive = activeAgent === agent.name;
          const isCompleted = completedAgents.includes(agent.name);
          const isFailed = failedAgents.includes(agent.name);
          
          let stateColor = "bg-slate-900 border-white/10 text-slate-500 opacity-40";
          let shadowStyle = "";
          
          if (isActive) {
            stateColor = `${agent.bg} border-white/20 text-white brightness-125`;
            shadowStyle = agent.shadow;
          } else if (isCompleted) {
            stateColor = "bg-emerald-500/20 border-emerald-500/50 text-emerald-400";
            shadowStyle = "shadow-neon-green";
          } else if (isFailed) {
            stateColor = "bg-red-500/20 border-red-500/50 text-red-400 animate-bounce";
            shadowStyle = "shadow-neon-red";
          }

          const AgentIcon = agent.icon;

          return (
            <motion.div
              key={agent.name}
              style={{ x, y }}
              whileHover={{ scale: 1.15, zIndex: 30 }}
              onClick={() => onSelectAgent(agent.name)}
              className={`absolute w-12 h-12 rounded-xl flex items-center justify-center border cursor-pointer transition-all duration-300 ${stateColor} ${shadowStyle}`}
              title={agent.name}
            >
              {/* Core Pulse line connection when active */}
              {isActive && (
                <svg className="absolute w-[200px] h-[200px] pointer-events-none z-[-1]" style={{ transform: `rotate(${-angle}deg)` }}>
                  <line 
                    x1="100" 
                    y1="100" 
                    x2="100" 
                    y2="20" 
                    stroke="rgba(6, 182, 212, 0.4)" 
                    strokeWidth="2" 
                    strokeDasharray="4"
                    className="animate-pulse"
                  />
                </svg>
              )}
              
              <AgentIcon className="w-5 h-5" />
            </motion.div>
          );
        })}
      </div>

      {/* Legend Indicator labels */}
      <div className="absolute bottom-4 left-6 flex items-center gap-4 text-[10px] text-slate-500 font-medium">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded bg-slate-800 border border-white/10" />
          <span>Idle</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded bg-agentPurple animate-ping" />
          <span>Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded bg-emerald-500" />
          <span>Completed</span>
        </div>
      </div>
    </div>
  );
}

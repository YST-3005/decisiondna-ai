"use client";

import { useState, useEffect } from "react";
import { 
  Settings as SettingsIcon, Key, Sliders, Cpu, Save, 
  CheckCircle2, AlertTriangle, ShieldCheck, Database 
} from "lucide-react";

export default function Settings() {
  // Key inputs
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [groqKey, setGroqKey] = useState("");
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");

  // Routing preferences weights
  const [complexityWeight, setComplexityWeight] = useState(70);
  const [latencyWeight, setLatencyWeight] = useState(50);
  const [budgetWeight, setBudgetWeight] = useState(30);

  // Status indicator
  const [status, setStatus] = useState<any>({
    simulation_mode_active: true,
    openai_configured: false,
    anthropic_configured: false,
    gemini_configured: false,
    groq_configured: false,
    ollama_url: "http://localhost:11434"
  });

  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/settings");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
        if (data.ollama_url) setOllamaUrl(data.ollama_url);
      }
    } catch (e) {
      console.error("Failed to load settings status:", e);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus("saving");
    try {
      const res = await fetch("http://localhost:8000/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          openai_key: openaiKey || null,
          anthropic_key: anthropicKey || null,
          gemini_key: geminiKey || null,
          groq_key: groqKey || null,
          ollama_url: ollamaUrl || null
        })
      });
      if (res.ok) {
        setSaveStatus("success");
        fetchSettings();
        // Clear forms for security visibility
        setOpenaiKey("");
        setAnthropicKey("");
        setGeminiKey("");
        setGroqKey("");
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        setSaveStatus("error");
      }
    } catch (err) {
      setSaveStatus("error");
    }
  };

  return (
    <div className="pl-80 p-8 min-h-screen bg-background text-foreground text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-white/[0.04] pb-5">
        <div>
          <span className="text-xs uppercase tracking-widest text-agentCyan font-bold">Preferences</span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-0.5">System Preferences</h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">Configure LLM Integrations</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Keys Config Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl flex flex-col gap-5">
            <div className="flex items-center gap-2 text-white font-bold border-b border-white/[0.04] pb-3">
              <Key className="w-5 h-5 text-agentPurple" />
              <span>API Credentials</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">OpenAI API Key</label>
                <input
                  type="password"
                  placeholder={status.openai_configured ? "••••••••••••••••" : "Enter OpenAI key..."}
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-xs transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Anthropic API Key</label>
                <input
                  type="password"
                  placeholder={status.anthropic_configured ? "••••••••••••••••" : "Enter Anthropic key..."}
                  value={anthropicKey}
                  onChange={(e) => setAnthropicKey(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-xs transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Gemini API Key</label>
                <input
                  type="password"
                  placeholder={status.gemini_configured ? "••••••••••••••••" : "Enter Gemini key..."}
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-xs transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Groq API Key</label>
                <input
                  type="password"
                  placeholder={status.groq_configured ? "••••••••••••••••" : "Enter Groq key..."}
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-xs transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400">Local Ollama Endpoint</label>
                <input
                  type="text"
                  placeholder="e.g. http://localhost:11434"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-xs transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saveStatus === "saving"}
              className="mt-2 py-3.5 rounded-xl bg-gradient-to-r from-agentBlue via-agentPurple to-agentCyan text-white hover:brightness-110 active:brightness-95 transition-all text-xs font-bold flex items-center justify-center gap-2 shadow-neon-purple"
            >
              <Save className="w-4 h-4" />
              {saveStatus === "saving" ? "Saving..." : saveStatus === "success" ? "Preferences Saved!" : "Save Keys Configuration"}
            </button>
          </form>
        </div>

        {/* Right Side: cascadeflow Indicators and sliders */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Status Panel */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/[0.04] pb-3">
              <Cpu className="w-5 h-5 text-agentGreen" />
              Routing Model Status
            </h3>

            <div className="flex flex-col gap-3 mt-1">
              {status.simulation_mode_active ? (
                <div className="p-3.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl flex gap-3 text-xs leading-normal items-start">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 animate-pulse" />
                  <div>
                    <strong className="text-slate-200 block">Simulation Mode Enabled</strong>
                    No model API credentials found. The platform uses a high-fidelity local simulator model to construct agent orchestration telemetry.
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex gap-3 text-xs leading-normal items-start">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-200 block">Active Routing Enabled</strong>
                    Model API credentials detected. cascadeflow routes prompts dynamically to selected cloud service providers.
                  </div>
                </div>
              )}

              {/* Status details grid */}
              <div className="flex flex-col gap-2 mt-2 font-mono text-[10px] text-slate-500">
                <div className="flex justify-between">
                  <span>OpenAI Engine</span>
                  <span className={status.openai_configured ? "text-emerald-400" : "text-slate-600"}>
                    {status.openai_configured ? "CONFIGURED" : "OFFLINE"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Anthropic Engine</span>
                  <span className={status.anthropic_configured ? "text-emerald-400" : "text-slate-600"}>
                    {status.anthropic_configured ? "CONFIGURED" : "OFFLINE"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Gemini Engine</span>
                  <span className={status.gemini_configured ? "text-emerald-400" : "text-slate-600"}>
                    {status.gemini_configured ? "CONFIGURED" : "OFFLINE"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Groq Accelerator</span>
                  <span className={status.groq_configured ? "text-emerald-400" : "text-slate-600"}>
                    {status.groq_configured ? "CONFIGURED" : "OFFLINE"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* cascadeflow Weights Adjustments */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/[0.04] pb-3">
              <Sliders className="w-5 h-5 text-agentCyan" />
              cascadeflow Parameters
            </h3>

            {/* Slider 1: complexity weight */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>Reasoning Depth Weight</span>
                <span className="font-mono text-agentPurple">{complexityWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={complexityWeight}
                onChange={(e) => setComplexityWeight(parseInt(e.target.value))}
                className="w-full accent-agentPurple"
              />
            </div>

            {/* Slider 2: latency weight */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>Latency Threshold Weight</span>
                <span className="font-mono text-agentCyan">{latencyWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={latencyWeight}
                onChange={(e) => setLatencyWeight(parseInt(e.target.value))}
                className="w-full accent-agentCyan"
              />
            </div>

            {/* Slider 3: budget weight */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>Cost Limit Weight</span>
                <span className="font-mono text-agentGold">{budgetWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={budgetWeight}
                onChange={(e) => setBudgetWeight(parseInt(e.target.value))}
                className="w-full accent-agentGold"
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

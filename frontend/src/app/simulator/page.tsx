"use client";

import { useState } from "react";
import { 
  Sliders, TrendingUp, AlertTriangle, RefreshCw, BarChart2, ShieldCheck, HelpCircle 
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";

export default function WhatIfSimulator() {
  // Simulator inputs
  const [budget, setBudget] = useState(0);
  const [timeline, setTimeline] = useState(0);
  const [vendor, setVendor] = useState("Default");
  const [loading, setLoading] = useState(false);

  // Simulation output data
  const [results, setResults] = useState<any>({
    success_probability: 0.85,
    expected_roi: 145.0,
    risks_detected: ["No severe simulation flags raised."],
    comparison_chart_data: [
      { scenario: "Base Case", success_probability: 85, roi: 145 },
      { scenario: "Simulated Case", success_probability: 85, roi: 145 },
      { scenario: "Worst Case Risk", success_probability: 60, roi: 105 }
    ]
  });

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/simulator/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variable_changes: {
            budget,
            timeline_weeks: timeline,
            vendor
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
    } catch (e) {
      console.error("Failed to run simulator stress-test:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pl-80 p-8 min-h-screen bg-background text-foreground text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-white/[0.04] pb-5">
        <div>
          <span className="text-xs uppercase tracking-widest text-agentCyan font-bold">Stress analysis</span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-0.5">What-If Decision Simulator</h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">Predicting Success & ROI Metrics</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Parameters Sliders Card */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-5">
            <div className="flex items-center gap-2 text-white font-bold border-b border-white/[0.04] pb-3">
              <Sliders className="w-5 h-5 text-agentPurple" />
              <span>Simulation Controls</span>
            </div>

            {/* Budget slide */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>Budget Adjustment</span>
                <span className={`font-mono ${budget < 0 ? "text-red-400" : "text-emerald-400"}`}>
                  {budget >= 0 ? "+" : ""}{budget.toLocaleString()} USD
                </span>
              </div>
              <input
                type="range"
                min="-150000"
                max="150000"
                step="10000"
                value={budget}
                onChange={(e) => setBudget(parseInt(e.target.value))}
                className="w-full accent-agentPurple"
              />
              <div className="flex justify-between text-[9px] text-slate-600 font-mono">
                <span>-$150k (Cut)</span>
                <span>+$150k (Boost)</span>
              </div>
            </div>

            {/* Timeline compression */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>Timeline Variance</span>
                <span className={`font-mono ${timeline < 0 ? "text-red-400" : "text-emerald-400"}`}>
                  {timeline >= 0 ? "+" : ""}{timeline} weeks
                </span>
              </div>
              <input
                type="range"
                min="-6"
                max="6"
                step="1"
                value={timeline}
                onChange={(e) => setTimeline(parseInt(e.target.value))}
                className="w-full accent-agentCyan"
              />
              <div className="flex justify-between text-[9px] text-slate-600 font-mono">
                <span>-6w (Compression)</span>
                <span>+6w (Extension)</span>
              </div>
            </div>

            {/* Vendor Swap */}
            <div className="flex flex-col gap-2">
              <span className="text-xs text-slate-400 font-semibold">Vendor Override</span>
              <select
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                className="px-3.5 py-3 bg-slate-950 border border-white/10 rounded-xl text-xs text-slate-300 outline-none w-full"
              >
                <option value="Default">Standard Corporate Vendor</option>
                <option value="Alternative Premium">Alternative Premium Tier (High SLA, +$50k)</option>
                <option value="Low Cost Vendor">Low Cost Local Outsource (-40% cost)</option>
              </select>
            </div>

            <button
              onClick={runSimulation}
              disabled={loading}
              className="mt-2 py-3.5 rounded-xl bg-gradient-to-r from-agentBlue via-agentPurple to-agentCyan text-white hover:brightness-110 active:brightness-95 transition-all text-xs font-bold flex items-center justify-center gap-2 shadow-neon-purple"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Run What-If Simulation"}
            </button>
          </div>
        </div>

        {/* Right Side: Charts & Analysis Metrics */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Recharts chart block */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-white/[0.04] pb-3">
              <div className="flex items-center gap-2 text-white font-bold">
                <BarChart2 className="w-5 h-5 text-agentGreen" />
                <span>Scenario Comparison</span>
              </div>
              <HelpCircle className="w-4.5 h-4.5 text-slate-500" />
            </div>

            {/* Recharts chart rendering */}
            <div className="w-full h-64 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={results.comparison_chart_data}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="scenario" stroke="rgba(255,255,255,0.4)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0b0f19", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px" }}
                    itemStyle={{ fontSize: "11px" }}
                    labelStyle={{ color: "#fff", fontSize: "11px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "10px", marginTop: "10px" }} />
                  <Bar name="Success Probability (%)" dataKey="success_probability" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar name="Expected ROI (%)" dataKey="roi" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Metrics display */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card p-5 rounded-2xl flex flex-col gap-1">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Success Probability</span>
              <h4 className="text-2xl font-extrabold text-agentBlue mt-1">
                {Math.round(results.success_probability * 100)}%
              </h4>
              <span className="text-[9px] text-slate-600 mt-2">Target hurdle is set at 75%</span>
            </div>
            
            <div className="glass-card p-5 rounded-2xl flex flex-col gap-1">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Expected Return ROI</span>
              <h4 className="text-2xl font-extrabold text-agentPurple mt-1">
                {results.expected_roi}%
              </h4>
              <span className="text-[9px] text-slate-600 mt-2">Historical mean is 145%</span>
            </div>
          </div>

          {/* Warning summary list */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col gap-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-agentRed" />
              Flagged Failure Risks
            </span>
            <div className="flex flex-col gap-2 mt-1">
              {results.risks_detected.map((risk: string, i: number) => (
                <p key={i} className="text-xs text-slate-400 leading-normal pl-4 border-l border-white/10 py-0.5">
                  {risk}
                </p>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

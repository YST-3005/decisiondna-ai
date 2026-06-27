"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dna, ShieldAlert, Cpu, Database, ArrowRight, Chrome, Github } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const router = useRouter();
  const [email, setEmail] = useState("executive@decisiondna.ai");
  const [password, setPassword] = useState("••••••••");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 1200);
  };

  const handleOAuth = () => {
    setIsLoading(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 1000);
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 relative overflow-hidden py-16">
      {/* Dynamic Background Light Rings */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-agentBlue/10 to-transparent rounded-full filter blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-br from-agentPurple/10 to-transparent rounded-full filter blur-[80px] animate-pulse" />

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
        
        {/* Left Side: Product Intro */}
        <div className="lg:col-span-7 flex flex-col gap-8 text-left">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-agentCyan/10 border border-agentCyan/20 text-agentCyan uppercase tracking-widest">
              Platform Release 1.4.0
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
              An AI Operating System for{" "}
              <span className="bg-gradient-to-r from-agentBlue via-agentPurple to-agentCyan bg-clip-text text-transparent">
                Decision Intelligence
              </span>
            </h1>
            <p className="text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed">
              DecisionDNA AI stores persistent corporate memory with Hindsight and routes real-time workloads with cascadeflow. Watch multiple autonomous agents collaborate visually in an explainable neural framework.
            </p>
          </div>

          {/* Key Value Pill Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
            <div className="flex gap-3 px-4 py-3.5 bg-white/[0.02] border border-white/[0.04] rounded-xl items-start">
              <Database className="w-5 h-5 text-agentPurple mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-white">Hindsight Memory</h4>
                <p className="text-xs text-slate-500 mt-0.5">Persistent semantic storage with decay weights.</p>
              </div>
            </div>
            <div className="flex gap-3 px-4 py-3.5 bg-white/[0.02] border border-white/[0.04] rounded-xl items-start">
              <Cpu className="w-5 h-5 text-agentGreen mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-white">cascadeflow Router</h4>
                <p className="text-xs text-slate-500 mt-0.5">Runtime AI selector based on cost & latency.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="lg:col-span-5 w-full flex justify-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md glass-panel p-8 rounded-2xl relative shadow-glass"
          >
            {/* Holographic Glowing Header border */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-agentPurple/60 to-transparent" />

            <div className="flex flex-col gap-6 text-center">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Access DecisionDNA</h2>
                <p className="text-xs text-slate-500 mt-1">Authenticate using your corporate account</p>
              </div>

              {/* OAuth Buttons */}
              <div className="grid grid-cols-3 gap-3">
                <button 
                  onClick={handleOAuth}
                  disabled={isLoading}
                  className="flex items-center justify-center py-2.5 rounded-xl border border-white/[0.06] hover:bg-white/[0.03] transition-all text-xs font-semibold text-slate-300 gap-1.5"
                >
                  <Chrome className="w-4 h-4 text-red-400" />
                  Google
                </button>
                <button 
                  onClick={handleOAuth}
                  disabled={isLoading}
                  className="flex items-center justify-center py-2.5 rounded-xl border border-white/[0.06] hover:bg-white/[0.03] transition-all text-xs font-semibold text-slate-300 gap-1.5"
                >
                  <Github className="w-4 h-4 text-slate-200" />
                  GitHub
                </button>
                <button 
                  onClick={handleOAuth}
                  disabled={isLoading}
                  className="flex items-center justify-center py-2.5 rounded-xl border border-white/[0.06] hover:bg-white/[0.03] transition-all text-xs font-semibold text-slate-300 gap-1.5"
                >
                  <Dna className="w-4 h-4 text-agentBlue" />
                  Microsoft
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-[1px] flex-1 bg-white/[0.06]" />
                <span className="text-[10px] text-slate-600 uppercase tracking-widest font-semibold">Or use email</span>
                <div className="h-[1px] flex-1 bg-white/[0.06]" />
              </div>

              {/* Form Input fields */}
              <form onSubmit={handleLogin} className="flex flex-col gap-4 text-left">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Enterprise Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-sm transition-all focus:bg-white/[0.04]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-400">Password</label>
                    <span className="text-[10px] text-agentPurple cursor-pointer hover:underline">Forgot?</span>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] focus:border-agentPurple/50 outline-none text-slate-200 text-sm transition-all focus:bg-white/[0.04]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-2 py-3.5 rounded-xl bg-gradient-to-r from-agentBlue to-agentPurple hover:brightness-110 active:brightness-95 transition-all text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-neon-purple"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Enter Workspace
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Demo Hint */}
              <div className="p-3 bg-agentBlue/5 border border-agentBlue/10 rounded-xl flex gap-2.5 items-start text-left">
                <ShieldAlert className="w-4 h-4 text-agentBlue mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-slate-400 leading-normal">
                  <strong className="text-slate-200">Demo Access:</strong> Simply click the Enter Workspace button. Credentials are pre-configured to seed realistic corporate data.
                </p>
              </div>

            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}

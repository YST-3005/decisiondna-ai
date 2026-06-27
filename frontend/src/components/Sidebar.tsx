"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  MessageSquare, 
  BrainCircuit, 
  GitFork, 
  Sliders, 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Dna
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { href: "/dashboard", label: "Command Center", icon: LayoutDashboard },
  { href: "/chat", label: "Agent Orchestration", icon: MessageSquare },
  { href: "/memory", label: "Hindsight Galaxy", icon: BrainCircuit },
  { href: "/timeline", label: "Decision Timeline", icon: GitFork },
  { href: "/simulator", label: "What-If Simulator", icon: Sliders },
  { href: "/admin", label: "Audit Logs", icon: ShieldCheck },
  { href: "/settings", label: "System Preferences", icon: SettingsIcon }
];

export default function Sidebar() {
  const pathname = usePathname();

  // Hide sidebar on the login landing page
  if (pathname === "/") return null;

  return (
    <aside className="w-72 h-screen fixed left-0 top-0 glass-panel border-r border-border flex flex-col justify-between py-6 px-4 z-40">
      <div className="flex flex-col gap-8">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-3">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-agentBlue via-agentPurple to-agentCyan flex items-center justify-center shadow-neon-blue">
            <Dna className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-lg bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
              DecisionDNA AI
            </h1>
            <span className="text-[10px] text-agentCyan uppercase tracking-widest font-semibold">
              Enterprise OS
            </span>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link key={item.href} href={item.href} className="relative">
                <div
                  className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                    isActive 
                      ? "text-white" 
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-glow"
                      className="absolute inset-0 bg-white/[0.05] rounded-xl border border-white/10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  
                  <Icon className={`w-[18px] h-[18px] z-10 transition-colors ${
                    isActive ? "text-agentCyan" : "text-slate-400 group-hover:text-slate-200"
                  }`} />
                  <span className="z-10 tracking-wide">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Branding */}
      <div className="px-4 py-3 bg-white/[0.02] border border-white/[0.04] rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] text-slate-400 tracking-wider">SYSTEM SECURE</span>
        </div>
        <span className="text-[9px] text-slate-500 font-mono">v1.4.0-prod</span>
      </div>
    </aside>
  );
}

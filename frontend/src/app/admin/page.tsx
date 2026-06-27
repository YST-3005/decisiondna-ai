"use client";

import { useState, useEffect } from "react";
import { 
  ShieldCheck, Users, Key, AlertTriangle, FileText, Database, ShieldAlert, CheckSquare 
} from "lucide-react";

interface AuditLogItem {
  id: number;
  user_email: string;
  action: string;
  details: string;
  ip_address: string;
  created_at: string;
}

export default function AdminPanel() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  // Fetch audit logs on mount
  const fetchAuditLogs = async () => {
    try {
      // Fetching from agent logs or fallback mock audit trails
      const res = await fetch("http://localhost:8000/api/logs/agents");
      if (res.ok) {
        const data = await res.json();
        // Map agent logs into a nice visual audit feed
        const mapped = data.map((d: any) => ({
          id: d.id,
          user_email: "operator@decisiondna.ai",
          action: d.agent_name.toUpperCase().replace(" AGENT", ""),
          details: d.task,
          ip_address: "127.0.0.1",
          created_at: d.created_at
        }));
        setLogs(mapped);
      }
    } catch (e) {
      console.error("Failed to load audit logs:", e);
      // Fallback premium mock logs
      setLogs([
        { id: 1, user_email: "executive@decisiondna.ai", action: "USER_LOGIN", details: "Successful session login via corporate Single-Sign-On.", ip_address: "192.168.1.42", created_at: new Date().toISOString() },
        { id: 2, user_email: "operator@decisiondna.ai", action: "DOCUMENT_UPLOAD", details: "Uploaded SLA.pdf, generated Memory ID 4 in VPC storage.", ip_address: "127.0.0.1", created_at: new Date().toISOString() }
      ]);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  return (
    <div className="pl-80 p-8 min-h-screen bg-background text-foreground text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-white/[0.04] pb-5">
        <div>
          <span className="text-xs uppercase tracking-widest text-agentCyan font-bold">Security audit</span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-0.5">Admin & Compliance Center</h2>
        </div>
        <span className="text-xs px-3 py-1 bg-white/[0.02] border border-white/[0.06] rounded-full text-slate-400 font-mono text-[10px]">
          ORGANIZATION ID: ORG-DECISIONDNA
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Roles & System Health Indicators */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Active Teams */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-agentBlue" />
              Role Management
            </h3>
            
            <div className="flex flex-col gap-2 mt-2">
              {[
                { role: "Administrator", desc: "Full cluster overrides & API controls", count: 2 },
                { role: "Executive Auditor", desc: "View timelines, summaries, and graphs", count: 5 },
                { role: "Decider Team", desc: "Create, review and accept proposals", count: 12 },
                { role: "System Auditor", desc: "Review audit trails and agent keys", count: 1 }
              ].map((r, i) => (
                <div key={i} className="p-3 bg-white/[0.01] border border-white/[0.04] rounded-xl flex justify-between items-center">
                  <div className="text-left">
                    <div className="text-xs font-bold text-slate-200">{r.role}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{r.desc}</div>
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/[0.04] text-slate-400">{r.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Compliance Card */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-agentPurple" />
              Compliance Scope
            </h3>
            <div className="flex flex-col gap-2 mt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">SOC2 Type II</span>
                <span className="text-emerald-400 font-semibold uppercase text-[10px]">Active</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">GDPR Residency SLA</span>
                <span className="text-emerald-400 font-semibold uppercase text-[10px]">Active</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">PCI-DSS V4 Billing</span>
                <span className="text-emerald-400 font-semibold uppercase text-[10px]">Active</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Audit Logs Grid */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/[0.04] pb-3">
              <ShieldCheck className="w-5 h-5 text-agentGreen" />
              Real-Time Audit Trail
            </h3>

            {/* Logs Table */}
            <div className="overflow-x-auto w-full mt-2">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.06] text-slate-500 font-semibold">
                    <th className="pb-3 pl-2">User Email</th>
                    <th className="pb-3">Action</th>
                    <th className="pb-3">Log Details</th>
                    <th className="pb-3 text-right pr-2">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-slate-300">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.01]">
                      <td className="py-3 pl-2 font-mono text-[10px] text-slate-400">{log.user_email}</td>
                      <td className="py-3 font-bold">
                        <span className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-[10px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 max-w-sm truncate text-slate-400" title={log.details}>
                        {log.details}
                      </td>
                      <td className="py-3 text-right pr-2 font-mono text-[10px] text-slate-500">{log.ip_address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {logs.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                No compliance audits recorded.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

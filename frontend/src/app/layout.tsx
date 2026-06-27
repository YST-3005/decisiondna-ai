import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "DecisionDNA AI - Enterprise Decision Intelligence Platform",
  description: "Futuristic Multi-Agent AI OS combining persistent memory (Hindsight) and runtime model routing (cascadeflow).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🧬</text></svg>" />
      </head>
      <body className="antialiased min-h-screen text-slate-100 bg-background select-none">
        {/* Holographic background gradients */}
        <div className="neural-bg" />
        
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <Sidebar />

          {/* Main workspace layout */}
          <main className="flex-1 min-h-screen relative transition-all duration-300">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

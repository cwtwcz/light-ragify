// ui/src/App.tsx
import { useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { DocumentList } from "@/components/DocumentList";
import type { QueryMode } from "@/lib/types";
import { Database, Search } from "lucide-react";

function App() {
  const [mode, setMode] = useState<QueryMode>("hybrid");

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-50 text-slate-900 antialiased font-sans overflow-hidden">
      {/* Header */}
      <header className="flex h-16 items-center gap-4 border-b bg-white/80 backdrop-blur-md px-6 shrink-0 z-10">
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-indigo-200 shadow-lg">
            <Database className="text-white" size={18} />
          </div>
          <span className="font-bold text-lg tracking-tight">light-ragify</span>
        </div>
        
        <div className="flex-1" />
        
        <div className="flex items-center gap-3 bg-slate-100/80 p-1 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 px-3 py-1.5">
            <Search size={14} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mode</span>
          </div>
          <select 
            className="bg-white border shadow-sm rounded-lg px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-all"
            value={mode}
            onChange={(e) => setMode(e.target.value as QueryMode)}
          >
            <option value="naive">Naive</option>
            <option value="local">Local</option>
            <option value="global">Global</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden p-4 gap-4">
        {/* Sidebar - Always visible in flex container */}
        <aside className="w-80 flex flex-col shrink-0 overflow-hidden">
          <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
             <DocumentList />
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
            <ChatPanel mode={mode} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

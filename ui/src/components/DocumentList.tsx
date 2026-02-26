// ui/src/components/DocumentList.tsx
import { useState, useEffect } from "react";
import { FileText, RefreshCw, AlertCircle, CheckCircle2, Clock, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiClient } from "@/lib/api-client";
import type { Document } from "@/lib/types";
import { cn } from "@/lib/utils";

export const DocumentList = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocs = async () => {
    setLoading(true);
    setError(null);
    try {
      const docs = await apiClient.getDocuments();
      setDocuments(docs);
    } catch (err) {
      setError("Failed to fetch documents");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRescan = async () => {
    setLoading(true);
    try {
      await apiClient.rescan();
      await fetchDocs();
    } catch (err) {
      setError("Rescan failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "indexed":
        return <CheckCircle2 size={14} className="text-emerald-500" />;
      case "failed":
        return <AlertCircle size={14} className="text-rose-500" />;
      case "pending":
        return <Clock size={14} className="text-amber-500" />;
      default:
        return <FileText size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 py-4 border-b bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-indigo-600" />
          <h3 className="font-bold text-sm text-slate-700">Index</h3>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRescan} 
          disabled={loading}
          className="h-8 gap-2 bg-white hover:bg-slate-50 border-slate-200 text-xs font-semibold shadow-sm"
        >
          <RefreshCw size={14} className={cn(loading && "animate-spin")} />
          {loading ? "Scanning" : "Re-scan"}
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          {error && (
            <div className="m-2 p-3 text-xs text-rose-600 bg-rose-50 rounded-xl border border-rose-100 flex items-center gap-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}
          
          {documents.length === 0 && !loading && !error && (
            <div className="py-12 px-6 text-center">
              <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <FileText size={20} className="text-slate-300" />
              </div>
              <p className="text-xs text-slate-500 font-medium">No documents yet.</p>
              <p className="text-[10px] text-slate-400 mt-1">Add files to 'inputs' folder.</p>
            </div>
          )}

          {documents.map((doc, idx) => (
            <div 
              key={idx} 
              className="group flex flex-col p-3 rounded-xl hover:bg-indigo-50/50 transition-all cursor-default border border-transparent hover:border-indigo-100"
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="shrink-0">{getStatusIcon(doc.status)}</div>
                <span className="text-xs font-bold text-slate-700 truncate flex-1">
                  {doc.file_path.split('/').pop()}
                </span>
              </div>
              <div className="flex items-center justify-between pl-6 text-[10px]">
                <span className="text-slate-400 truncate max-w-[140px] font-medium" title={doc.file_path}>
                  {doc.file_path}
                </span>
                <span className="text-slate-400 tabular-nums">
                  {new Date(doc.last_modified).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          ))}
          
          {loading && documents.length === 0 && (
            <div className="py-12 flex flex-col items-center gap-3">
              <RefreshCw className="animate-spin text-indigo-500" size={24} />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loading Index</span>
            </div>
          )}
        </div>
      </ScrollArea>
      
      <div className="p-4 border-t bg-slate-50/30">
        <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100/50">
          <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-tight mb-1">Support</p>
          <p className="text-[10px] text-indigo-600/70 leading-relaxed">
            Phase 1 supports PDF, Markdown, HTML, and Text files.
          </p>
        </div>
      </div>
    </div>
  );
};

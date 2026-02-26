// ui/src/components/SourceChip.tsx
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

interface SourceChipProps {
  path: string;
}

export const SourceChip = ({ path }: SourceChipProps) => {
  return (
    <Badge 
      variant="secondary" 
      className="flex items-center gap-1.5 py-1 px-2.5 text-[10px] font-bold bg-white hover:bg-slate-50 border-slate-200 text-slate-600 transition-colors shadow-sm cursor-default"
    >
      <FileText size={10} className="text-indigo-500" />
      <span className="truncate max-w-[120px]" title={path}>
        {path.split('/').pop()}
      </span>
    </Badge>
  );
};

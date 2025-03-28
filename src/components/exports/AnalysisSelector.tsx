
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Clock, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/hooks/useAuth";

interface AnalysisSelectorProps {
  onAnalysisSelected: (analysisId: string) => void;
}

type Analysis = {
  id: string;
  url: string | null;
  created_at: string;
  status: string;
  analysis_type: string;
  html_content: string | null;
};

const AnalysisSelector: React.FC<AnalysisSelectorProps> = ({ onAnalysisSelected }) => {
  const { user } = useAuth();
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string>("");

  const { data: analyses, isLoading } = useQuery({
    queryKey: ["user-analyses"],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("analyses")
        .select("id, url, html_content, created_at, status, analysis_type")
        .eq("status", "completed")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      return data as Analysis[];
    },
    enabled: !!user,
  });

  const handleSelectAnalysis = () => {
    if (selectedAnalysisId) {
      onAnalysisSelected(selectedAnalysisId);
    }
  };

  const getAnalysisLabel = (analysis: Analysis) => {
    const source = analysis.url || "HTML Content";
    const timeAgo = formatDistanceToNow(new Date(analysis.created_at), { addSuffix: true });
    return `${source} (${analysis.analysis_type}) - ${timeAgo}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2">
        <Loader2 className="animate-spin h-4 w-4" />
        <span>Loading analyses...</span>
      </div>
    );
  }

  if (!analyses || analyses.length === 0) {
    return (
      <div className="text-center p-6 bg-muted/30 rounded-lg">
        <p className="text-muted-foreground mb-2">No completed analyses found</p>
        <p className="text-sm">Run an analysis first to export the results</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <div className="w-full sm:w-3/4">
        <Select value={selectedAnalysisId} onValueChange={setSelectedAnalysisId}>
          <SelectTrigger>
            <SelectValue placeholder="Select an analysis to export" />
          </SelectTrigger>
          <SelectContent>
            {analyses.map((analysis) => (
              <SelectItem key={analysis.id} value={analysis.id}>
                <div className="flex items-center">
                  <Clock className="mr-2 h-4 w-4" />
                  <span className="truncate">{getAnalysisLabel(analysis)}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button 
        onClick={handleSelectAnalysis} 
        disabled={!selectedAnalysisId}
        className="w-full sm:w-auto"
      >
        Load Analysis
      </Button>
    </div>
  );
};

export default AnalysisSelector;

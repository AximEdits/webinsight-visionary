
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BatchAnalysis } from "./types";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export const useBatchData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState<Error | null>(null);

  // Get all batch analyses for the current user
  const batchAnalysesQuery = useQuery<BatchAnalysis[], Error>({
    queryKey: ["batch-analyses", user?.id],
    queryFn: async (): Promise<BatchAnalysis[]> => {
      try {
        if (!user) return [] as BatchAnalysis[];
        
        const { data, error: supabaseError } = await supabase
          .from("analyses")
          .select("id, url, status, analysis_type, created_at")
          .eq("user_id", user.id)
          .eq("is_batch", true)
          .order("created_at", { ascending: false });
          
        if (supabaseError) {
          throw new Error(`Failed to fetch batch analyses: ${supabaseError.message}`);
        }
        
        return (data || []) as BatchAnalysis[];
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        console.error("Error fetching batch analyses:", errorMessage);
        setError(err instanceof Error ? err : new Error(String(err)));
        
        toast({
          title: "Error fetching batch analyses",
          description: errorMessage,
          variant: "destructive",
        });
        
        return [] as BatchAnalysis[];
      }
    },
    enabled: !!user,
    meta: {
      onError: (err: Error) => {
        console.error("Query error:", err.message);
        toast({
          title: "Error",
          description: `Failed to load batch analyses: ${err.message}`,
          variant: "destructive",
        });
      }
    }
  });

  return {
    batchAnalyses: batchAnalysesQuery.data || [],
    refetchBatchAnalyses: batchAnalysesQuery.refetch,
    isLoadingBatchAnalyses: batchAnalysesQuery.isLoading,
    isErrorBatchAnalyses: batchAnalysesQuery.isError,
    errorBatchAnalyses: error || batchAnalysesQuery.error,
    statusBatchAnalyses: batchAnalysesQuery.status
  };
};


import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BatchAnalysis } from "./types";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Define a concrete return type for the fetch function
const fetchBatchAnalyses = async (userId?: string): Promise<BatchAnalysis[]> => {
  if (!userId) return [];
  
  const { data, error: supabaseError } = await supabase
    .from("analyses")
    .select("id, url, status, analysis_type, created_at")
    .eq("user_id", userId)
    .eq("is_batch", true)
    .order("created_at", { ascending: false });
    
  if (supabaseError) {
    throw new Error(`Failed to fetch batch analyses: ${supabaseError.message}`);
  }
  
  return (data || []) as BatchAnalysis[];
};

export const useBatchData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState<Error | null>(null);

  // Use a separate query function to break the type inference cycle
  const batchAnalysesQuery = useQuery<BatchAnalysis[], Error>({
    queryKey: ["batch-analyses", user?.id],
    queryFn: async () => {
      try {
        return await fetchBatchAnalyses(user?.id);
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


import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BatchAnalysis } from "./types";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Use a completely separate function with no return type inference
async function fetchBatchAnalyses(userId?: string) {
  if (!userId) {
    return [] as BatchAnalysis[];
  }
  
  try {
    // Use explicit any type to break inference chain
    const response: any = await supabase
      .from("analyses")
      .select("id, url, status, analysis_type, created_at")
      .eq("user_id", userId)
      .eq("is_batch", true)
      .order("created_at", { ascending: false });
      
    if (response.error) {
      throw new Error(`Failed to fetch batch analyses: ${response.error.message}`);
    }
    
    // Explicitly cast the result to break type inference
    return (response.data || []) as BatchAnalysis[];
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(message);
  }
}

export const useBatchData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState<Error | null>(null);

  // Specify the exact return type to avoid inference issues
  const batchAnalysesQuery = useQuery<BatchAnalysis[], Error>({
    queryKey: ["batch-analyses", user?.id],
    queryFn: async () => {
      try {
        // Call the function that returns the explicitly typed result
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

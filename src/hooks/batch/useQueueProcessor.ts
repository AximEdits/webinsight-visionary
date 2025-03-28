
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisType } from "@/types/analysis";
import { BatchStatus, QueueItem } from "./types";

export const useQueueProcessor = (onBatchComplete: () => void) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [batchStatus, setBatchStatus] = useState<BatchStatus>({
    total: 0,
    completed: 0,
    failed: 0,
    inProgress: 0
  });
  const [isProcessingCancelled, setIsProcessingCancelled] = useState(false);
  const [analysisIds, setAnalysisIds] = useState<string[]>([]);

  // Process a single item in the queue
  const processItem = async (item: QueueItem, analysisType: AnalysisType): Promise<string | null> => {
    try {
      // Insert analysis record
      const { data, error } = await supabase
        .from("analyses")
        .insert({
          url: item.url,
          analysis_type: item.analysisType || analysisType,
          status: "pending",
          user_id: user?.id,
          is_batch: true
        })
        .select()
        .single();

      if (error) throw error;

      // Call the analyze function
      await supabase.functions.invoke("analyze-content", {
        body: { analysisId: data.id },
      });

      return data.id;
    } catch (error) {
      console.error("Error processing item:", error);
      return null;
    }
  };

  // Process the queue with intelligent chunking
  const processQueue = async (items: QueueItem[], analysisType: AnalysisType) => {
    // Calculate how many items to process in parallel
    // Start with a conservative number for parallel processing
    const batchSize = 3;
    const newIds: string[] = [];
    let completedCount = 0;
    let failedCount = 0;
    
    // Process the queue in batches
    for (let i = 0; i < items.length; i += batchSize) {
      if (isProcessingCancelled) {
        toast({
          title: "Batch processing cancelled",
          description: `Completed ${completedCount} of ${items.length} analyses`,
        });
        break;
      }

      const currentBatch = items.slice(i, i + batchSize);
      const batchPromises = currentBatch.map(item => 
        processItem(item, analysisType)
          .then(id => {
            if (id) {
              newIds.push(id);
              completedCount++;
              setBatchStatus(prev => ({
                ...prev,
                completed: prev.completed + 1,
                inProgress: Math.max(0, prev.inProgress - 1)
              }));
            } else {
              failedCount++;
              setBatchStatus(prev => ({
                ...prev,
                failed: prev.failed + 1,
                inProgress: Math.max(0, prev.inProgress - 1)
              }));
            }
            
            // Update progress
            const currentProgress = Math.round(((completedCount + failedCount) / items.length) * 100);
            setProgress(currentProgress);
            
            return id;
          })
          .catch(err => {
            console.error("Error processing item:", err);
            failedCount++;
            setBatchStatus(prev => ({
              ...prev,
              failed: prev.failed + 1,
              inProgress: Math.max(0, prev.inProgress - 1)
            }));
            return null;
          })
      );

      // Update in-progress count
      setBatchStatus(prev => ({
        ...prev,
        inProgress: prev.inProgress + currentBatch.length
      }));

      // Wait for current batch to complete
      await Promise.all(batchPromises);
      
      // Implement a small delay between batches to avoid rate limits
      if (i + batchSize < items.length && !isProcessingCancelled) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    setAnalysisIds(newIds.filter(Boolean) as string[]);
    onBatchComplete();
    
    toast({
      title: "Batch processing complete",
      description: `Completed ${completedCount} of ${items.length} analyses`,
    });
  };

  const cancelProcessing = () => {
    setIsProcessingCancelled(true);
    toast({
      title: "Cancelling batch processing",
      description: "Waiting for current analyses to complete...",
    });
  };

  const startProcessing = (items: QueueItem[], analysisType: AnalysisType) => {
    // Setup initial state
    setIsProcessingCancelled(false);
    setIsProcessing(true);
    setBatchStatus({
      total: items.length,
      completed: 0,
      failed: 0,
      inProgress: 0
    });
    setProgress(0);
    
    // Start processing
    processQueue(items, analysisType);
  };

  return {
    isProcessing,
    progress,
    batchStatus,
    analysisIds,
    startProcessing,
    cancelProcessing,
    setIsProcessing
  };
};

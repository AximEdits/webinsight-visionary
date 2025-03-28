
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CustomPrompt } from "@/types/analysis";
import { useAuth } from "@/hooks/useAuth";

export const usePrompts = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [activePrompt, setActivePrompt] = useState<CustomPrompt | null>(null);

  // Fetch all prompts (public + user's own)
  const { data: prompts, isLoading: promptsLoading } = useQuery({
    queryKey: ["custom-prompts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_prompts")
        .select("*")
        .order("name", { ascending: true });
        
      if (error) throw error;
      return data as CustomPrompt[];
    },
  });

  // Create new prompt
  const createPromptMutation = useMutation({
    mutationFn: async (prompt: Omit<CustomPrompt, "id" | "user_id" | "created_at" | "updated_at">) => {
      if (!user) throw new Error("User must be logged in to create a prompt");
      
      const { data, error } = await supabase
        .from("custom_prompts")
        .insert({
          ...prompt,
          user_id: user.id
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as CustomPrompt;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-prompts"] });
      toast({
        title: "Prompt created",
        description: "Your custom prompt has been saved",
      });
    },
    onError: (error) => {
      toast({
        title: "Error creating prompt",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update existing prompt
  const updatePromptMutation = useMutation({
    mutationFn: async ({ id, ...prompt }: CustomPrompt) => {
      const { data, error } = await supabase
        .from("custom_prompts")
        .update(prompt)
        .eq("id", id)
        .select()
        .single();
        
      if (error) throw error;
      return data as CustomPrompt;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-prompts"] });
      toast({
        title: "Prompt updated",
        description: "Your custom prompt has been updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating prompt",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete prompt
  const deletePromptMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("custom_prompts")
        .delete()
        .eq("id", id);
        
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-prompts"] });
      toast({
        title: "Prompt deleted",
        description: "Your custom prompt has been removed",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting prompt",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Test a prompt using the analyze-content edge function
  const testPromptMutation = useMutation({
    mutationFn: async ({ prompt, sampleText }: { prompt: CustomPrompt, sampleText: string }) => {
      // Invoke a simplified version of the analysis only for testing
      const { data, error } = await supabase.functions.invoke("analyze-content", {
        body: { 
          testMode: true,
          promptText: prompt.prompt_text,
          promptType: prompt.prompt_type,
          modelType: prompt.model_type,
          sampleText 
        },
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Prompt tested",
        description: "Your prompt has been tested successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error testing prompt",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    prompts,
    promptsLoading,
    activePrompt,
    setActivePrompt,
    createPrompt: createPromptMutation.mutate,
    updatePrompt: updatePromptMutation.mutate,
    deletePrompt: deletePromptMutation.mutate,
    testPrompt: testPromptMutation.mutate,
    testResult: testPromptMutation.data,
    isCreating: createPromptMutation.isPending,
    isUpdating: updatePromptMutation.isPending,
    isDeleting: deletePromptMutation.isPending,
    isTesting: testPromptMutation.isPending,
  };
};


import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AnalysisPreset, AnalysisConfiguration } from "@/types/analysis";
import { useAuth } from "@/hooks/useAuth";

export const usePresets = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [activePreset, setActivePreset] = useState<AnalysisPreset | null>(null);

  // Fetch all presets (public + user's own)
  const { data: presets, isLoading: presetsLoading } = useQuery({
    queryKey: ["analysis-presets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("analysis_presets")
        .select("*")
        .order("name", { ascending: true });
        
      if (error) throw error;
      return data as AnalysisPreset[];
    },
  });

  // Create new preset
  const createPresetMutation = useMutation({
    mutationFn: async (preset: Omit<AnalysisPreset, "id" | "user_id" | "created_at" | "updated_at">) => {
      if (!user) throw new Error("User must be logged in to create a preset");
      
      const { data, error } = await supabase
        .from("analysis_presets")
        .insert({
          ...preset,
          user_id: user.id
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as AnalysisPreset;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analysis-presets"] });
      toast({
        title: "Preset created",
        description: "Your analysis preset has been saved",
      });
    },
    onError: (error) => {
      toast({
        title: "Error creating preset",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update existing preset
  const updatePresetMutation = useMutation({
    mutationFn: async ({ id, ...preset }: AnalysisPreset) => {
      const { data, error } = await supabase
        .from("analysis_presets")
        .update(preset)
        .eq("id", id)
        .select()
        .single();
        
      if (error) throw error;
      return data as AnalysisPreset;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analysis-presets"] });
      toast({
        title: "Preset updated",
        description: "Your analysis preset has been updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating preset",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete preset
  const deletePresetMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("analysis_presets")
        .delete()
        .eq("id", id);
        
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analysis-presets"] });
      toast({
        title: "Preset deleted",
        description: "Your analysis preset has been removed",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting preset",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    presets,
    presetsLoading,
    activePreset,
    setActivePreset,
    createPreset: createPresetMutation.mutate,
    updatePreset: updatePresetMutation.mutate,
    deletePreset: deletePresetMutation.mutate,
    isCreating: createPresetMutation.isPending,
    isUpdating: updatePresetMutation.isPending,
    isDeleting: deletePresetMutation.isPending,
  };
};

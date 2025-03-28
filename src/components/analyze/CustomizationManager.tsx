
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import PresetSelector from "./PresetSelector";
import PromptLaboratory from "./PromptLaboratory";
import { AnalysisPreset, TeamWorkspace } from "@/types/analysis";
import { useTeams } from "@/hooks/useTeams";

export type CustomizationProps = {
  onPresetSelected: (preset: AnalysisPreset) => void;
  selectedPreset: AnalysisPreset | null;
  onTeamSelected?: (teamId: string | null) => void;
  selectedTeamId?: string | null;
};

export default function CustomizationManager({ 
  onPresetSelected, 
  selectedPreset, 
  onTeamSelected,
  selectedTeamId 
}: CustomizationProps) {
  const [activeTab, setActiveTab] = useState<string>("presets");
  const { userTeams, teamsLoading } = useTeams();

  const handleTeamChange = (teamId: string) => {
    if (onTeamSelected) {
      onTeamSelected(teamId === "personal" ? null : teamId);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Advanced Customization</CardTitle>
          <CardDescription>
            Customize your analysis with templates, custom prompts, and team settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {onTeamSelected && userTeams && userTeams.length > 0 && (
            <div className="mb-6">
              <Label htmlFor="team-select">Save analysis to</Label>
              <Select
                value={selectedTeamId || "personal"}
                onValueChange={handleTeamChange}
              >
                <SelectTrigger id="team-select" className="mt-1">
                  <SelectValue placeholder="Select where to save" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal (Just for me)</SelectItem>
                  {userTeams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name} (Team)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedTeamId 
                  ? "This analysis will be shared with your team" 
                  : "This analysis will only be visible to you"}
              </p>
            </div>
          )}
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full mb-4">
              <TabsTrigger value="presets">Analysis Templates</TabsTrigger>
              <TabsTrigger value="prompts">Prompt Laboratory</TabsTrigger>
            </TabsList>
            
            <TabsContent value="presets">
              <PresetSelector onPresetSelected={onPresetSelected} />
            </TabsContent>
            
            <TabsContent value="prompts">
              <PromptLaboratory />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

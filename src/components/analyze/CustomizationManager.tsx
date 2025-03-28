
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PresetSelector from "./PresetSelector";
import PromptLaboratory from "./PromptLaboratory";
import { AnalysisPreset } from "@/types/analysis";

export type CustomizationProps = {
  onPresetSelected: (preset: AnalysisPreset) => void;
  selectedPreset: AnalysisPreset | null;
};

export default function CustomizationManager({ onPresetSelected, selectedPreset }: CustomizationProps) {
  const [activeTab, setActiveTab] = useState<string>("presets");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Advanced Customization</CardTitle>
          <CardDescription>
            Customize your analysis with templates and custom prompts
          </CardDescription>
        </CardHeader>
        <CardContent>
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

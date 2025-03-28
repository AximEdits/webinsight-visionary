
import { useState } from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { usePresets } from "@/hooks/usePresets";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import PresetEditor from "./PresetEditor";
import { AnalysisPreset } from "@/types/analysis";
import { useAuth } from "@/hooks/useAuth";

export default function PresetSelector({ 
  onPresetSelected 
}: { 
  onPresetSelected: (preset: AnalysisPreset) => void 
}) {
  const { presets, presetsLoading, setActivePreset, deletePreset } = usePresets();
  const [presetToEdit, setPresetToEdit] = useState<AnalysisPreset | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const { user } = useAuth();

  const handleSelect = (presetId: string) => {
    const selected = presets?.find(p => p.id === presetId) || null;
    if (selected) {
      setActivePreset(selected);
      onPresetSelected(selected);
    }
  };

  const handleEdit = (preset: AnalysisPreset) => {
    setPresetToEdit(preset);
    setShowEditor(true);
  };

  const handleNewPreset = () => {
    setPresetToEdit(null);
    setShowEditor(true);
  };

  const handleSaveComplete = () => {
    setShowEditor(false);
    setPresetToEdit(null);
  };

  const userCanEdit = (preset: AnalysisPreset) => {
    return user && preset.user_id === user.id;
  };

  if (presetsLoading) {
    return (
      <Card className="mb-4">
        <CardContent className="pt-4">
          <Skeleton className="h-10 w-full mb-2" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <Select onValueChange={handleSelect}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a template..." />
            </SelectTrigger>
            <SelectContent>
              {presets?.map(preset => (
                <SelectItem key={preset.id} value={preset.id}>
                  <div className="flex items-center">
                    <span>{preset.name}</span>
                    {preset.is_public && (
                      <Badge variant="outline" className="ml-2">Public</Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="ml-2">
          <Sheet open={showEditor} onOpenChange={setShowEditor}>
            <SheetTrigger asChild>
              <Button 
                size="sm" 
                variant="outline" 
                className="flex items-center gap-1"
                onClick={handleNewPreset}
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden md:inline">New Template</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="sm:max-w-md w-full">
              <SheetHeader>
                <SheetTitle>{presetToEdit ? 'Edit Template' : 'Create New Template'}</SheetTitle>
                <SheetDescription>
                  {presetToEdit 
                    ? 'Modify your existing analysis template' 
                    : 'Create a new template for your content analysis'}
                </SheetDescription>
              </SheetHeader>
              <PresetEditor 
                preset={presetToEdit} 
                onSaveComplete={handleSaveComplete} 
              />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {presets?.map(preset => (
        <Card 
          key={preset.id} 
          className="cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => handleSelect(preset.id)}
        >
          <CardContent className="pt-4">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-semibold flex items-center">
                  {preset.name}
                  {preset.is_public && (
                    <Badge variant="outline" className="ml-2">Public</Badge>
                  )}
                </h4>
                <p className="text-sm text-muted-foreground">{preset.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {preset.configuration.focusAreas.map(area => (
                    <Badge key={area} variant="secondary" className="text-xs">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {userCanEdit(preset) && (
                <div className="flex space-x-1">
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(preset);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePreset(preset.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

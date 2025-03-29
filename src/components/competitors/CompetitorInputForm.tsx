
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Plus } from "lucide-react";

interface CompetitorInputFormProps {
  onAddCompetitor: (url: string) => void;
  isAnalyzing: boolean;
  competitorCount: number;
}

export function CompetitorInputForm({ 
  onAddCompetitor, 
  isAnalyzing, 
  competitorCount 
}: CompetitorInputFormProps) {
  const [competitorUrl, setCompetitorUrl] = useState("");
  const MAX_COMPETITORS = 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!competitorUrl) return;
    
    // Basic URL validation
    let url = competitorUrl;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `https://${url}`;
    }
    
    onAddCompetitor(url);
    setCompetitorUrl("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Competitors</CardTitle>
        <CardDescription>
          Enter competitor URLs to benchmark against your content
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Enter competitor URL"
              className="pl-8"
              value={competitorUrl}
              onChange={(e) => setCompetitorUrl(e.target.value)}
              disabled={isAnalyzing || competitorCount >= MAX_COMPETITORS}
            />
          </div>
          <Button 
            type="submit" 
            disabled={!competitorUrl || isAnalyzing || competitorCount >= MAX_COMPETITORS}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </form>
        {competitorCount >= MAX_COMPETITORS && (
          <p className="text-xs text-muted-foreground mt-2">
            Maximum of {MAX_COMPETITORS} competitors reached. Remove some to add more.
          </p>
        )}
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Tips for competitive analysis:</h4>
          <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
            <li>Add direct competitors in your industry</li>
            <li>Include top-ranking sites for your target keywords</li>
            <li>Compare sites with similar content structure</li>
            <li>Analyze both larger and smaller competitors</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

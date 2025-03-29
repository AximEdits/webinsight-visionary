
import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  Copy, 
  ExternalLink, 
  ThumbsDown, 
  ThumbsUp 
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";

interface RecommendationProps {
  title: string;
  items: Array<{
    suggestion: string;
    reasoning?: string;
    example?: string;
    rewrite?: string;
  }>;
  type: string;
  onImplement?: (id: string, implemented: boolean) => void;
}

export default function RecommendationCard({ 
  title, 
  items, 
  type,
  onImplement 
}: RecommendationProps) {
  const { toast } = useToast();
  const [implementedItems, setImplementedItems] = useState<Record<string, boolean>>({});
  
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "You can now paste this content where needed",
    });
  };
  
  const handleImplementation = (index: number, implemented: boolean) => {
    setImplementedItems(prev => ({
      ...prev,
      [index]: implemented
    }));
    
    if (onImplement) {
      onImplement(`${type}-${index}`, implemented);
    }
  };
  
  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {type === 'contentImprovements' && 'Specific suggestions to improve your content'}
          {type === 'rewritingProposals' && 'Alternative ways to write problematic sections'}
          {type === 'structureRecommendations' && 'Ideas to reorganize your content for better flow'}
          {type === 'topicExpansionIdeas' && 'Related topics that could enhance your content'}
          {type === 'seoOpportunities' && 'Suggestions to improve search engine visibility'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item, index) => (
          <Collapsible key={index} className="border rounded-md">
            <div className="p-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <h4 className="font-medium flex items-center">
                    {implementedItems[index] && (
                      <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                    )}
                    {item.suggestion}
                  </h4>
                </div>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
              </div>
            </div>
            
            <CollapsibleContent>
              <div className="px-4 pb-4 space-y-3 border-t pt-3">
                {item.reasoning && (
                  <div>
                    <h5 className="text-sm font-medium mb-1">Why this matters:</h5>
                    <p className="text-sm text-muted-foreground">{item.reasoning}</p>
                  </div>
                )}
                
                {item.example && (
                  <div>
                    <h5 className="text-sm font-medium mb-1">Example:</h5>
                    <div className="bg-muted/50 p-2 rounded text-sm relative">
                      <p>{item.example}</p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => handleCopy(item.example!)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
                
                {item.rewrite && (
                  <div>
                    <h5 className="text-sm font-medium mb-1">Suggested rewrite:</h5>
                    <div className="bg-muted/50 p-2 rounded text-sm relative">
                      <p>{item.rewrite}</p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => handleCopy(item.rewrite!)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
                
                {onImplement && (
                  <div className="flex justify-end gap-2 mt-2">
                    <Button 
                      variant={implementedItems[index] === false ? "destructive" : "outline"} 
                      size="sm"
                      onClick={() => handleImplementation(index, false)}
                    >
                      <ThumbsDown className="h-4 w-4 mr-1" />
                      Not useful
                    </Button>
                    <Button 
                      variant={implementedItems[index] === true ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleImplementation(index, true)}
                    >
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      Implemented
                    </Button>
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
}

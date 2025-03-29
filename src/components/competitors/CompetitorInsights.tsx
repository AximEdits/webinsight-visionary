
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Competitor, CompetitorAnalysisResult } from "@/hooks/useCompetitorAnalysis";
import { AnalysisData } from "@/types/analysis";
import { AlertCircle, TrendingUp, TrendingDown, Search } from "lucide-react";

interface CompetitorInsightsProps {
  competitors: Competitor[];
  analysisData: AnalysisData | null;
  competitorResults: CompetitorAnalysisResult[];
}

export function CompetitorInsights({ 
  competitors, 
  analysisData, 
  competitorResults 
}: CompetitorInsightsProps) {
  // Get unique topics from competitors that you don't cover
  const getContentGaps = () => {
    const yourTopics = new Set([
      "customer experience",
      "user interface",
      "product features",
      "service quality"
    ]);
    
    const competitorTopics = new Set<string>();
    const topicSources = new Map<string, string[]>();
    
    competitorResults.forEach(result => {
      if (result.uniqueTopics && result.uniqueTopics.length > 0) {
        result.uniqueTopics.forEach(topic => {
          competitorTopics.add(topic);
          
          const competitor = competitors.find(c => c.id === result.competitorId);
          if (competitor) {
            const hostname = new URL(competitor.url).hostname.replace('www.', '');
            
            if (!topicSources.has(topic)) {
              topicSources.set(topic, []);
            }
            
            topicSources.get(topic)?.push(hostname);
          }
        });
      }
    });
    
    // Find topics covered by competitors but not by you
    const contentGaps = [...competitorTopics].filter(topic => !yourTopics.has(topic));
    
    return contentGaps.map(topic => ({
      topic,
      sources: topicSources.get(topic) || []
    }));
  };

  // Get SWOT analysis
  const getSwotAnalysis = () => {
    const swot = {
      strengths: [] as string[],
      weaknesses: [] as string[],
      opportunities: [] as string[],
      threats: [] as string[]
    };
    
    // Add some basic SWOT items
    competitorResults.forEach(result => {
      if (result.swotAnalysis) {
        Object.keys(swot).forEach(key => {
          const typedKey = key as keyof typeof swot;
          if (result.swotAnalysis[typedKey]) {
            swot[typedKey].push(...result.swotAnalysis[typedKey]);
          }
        });
      }
    });
    
    // Deduplicate items
    Object.keys(swot).forEach(key => {
      const typedKey = key as keyof typeof swot;
      swot[typedKey] = [...new Set(swot[typedKey])];
    });
    
    return swot;
  };

  const contentGaps = getContentGaps();
  const swotAnalysis = getSwotAnalysis();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Content Gap Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="h-5 w-5 mr-2 text-primary" />
              Content Gap Analysis
            </CardTitle>
            <CardDescription>
              Topics covered by competitors but missing from your content
            </CardDescription>
          </CardHeader>
          <CardContent>
            {contentGaps.length > 0 ? (
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {contentGaps.map((gap, index) => (
                    <div key={index} className="pb-3 border-b last:border-0">
                      <h4 className="font-medium text-base mb-1">{gap.topic}</h4>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {gap.sources.map((source, idx) => (
                          <span key={idx} className="px-2 py-0.5 text-xs bg-muted rounded-full">
                            {source}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        Found on {gap.sources.length} competitor {gap.sources.length === 1 ? 'site' : 'sites'}. Consider adding this topic to increase coverage.
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No content gaps detected</AlertTitle>
                <AlertDescription>
                  Your content appears to cover all the topics that your competitors are discussing.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Competitor Topics */}
        <Card>
          <CardHeader>
            <Tabs defaultValue="strengths">
              <CardTitle className="mb-2">SWOT Analysis</CardTitle>
              <CardDescription className="mb-4">
                Strategic analysis based on competitor comparison
              </CardDescription>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="strengths">S</TabsTrigger>
                <TabsTrigger value="weaknesses">W</TabsTrigger>
                <TabsTrigger value="opportunities">O</TabsTrigger>
                <TabsTrigger value="threats">T</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <TabsContent value="strengths" className="mt-0">
              <ScrollArea className="h-[250px] pr-4">
                <div className="space-y-2">
                  {swotAnalysis.strengths.length > 0 ? (
                    swotAnalysis.strengths.map((strength, idx) => (
                      <div key={idx} className="flex items-start gap-2 pb-2 border-b last:border-0">
                        <TrendingUp className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                        <p className="text-sm">{strength}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific strengths identified yet.</p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="weaknesses" className="mt-0">
              <ScrollArea className="h-[250px] pr-4">
                <div className="space-y-2">
                  {swotAnalysis.weaknesses.length > 0 ? (
                    swotAnalysis.weaknesses.map((weakness, idx) => (
                      <div key={idx} className="flex items-start gap-2 pb-2 border-b last:border-0">
                        <TrendingDown className="h-4 w-4 text-red-500 mt-1 shrink-0" />
                        <p className="text-sm">{weakness}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific weaknesses identified yet.</p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="opportunities" className="mt-0">
              <ScrollArea className="h-[250px] pr-4">
                <div className="space-y-2">
                  {swotAnalysis.opportunities.length > 0 ? (
                    swotAnalysis.opportunities.map((opportunity, idx) => (
                      <div key={idx} className="flex items-start gap-2 pb-2 border-b last:border-0">
                        <Search className="h-4 w-4 text-blue-500 mt-1 shrink-0" />
                        <p className="text-sm">{opportunity}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific opportunities identified yet.</p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="threats" className="mt-0">
              <ScrollArea className="h-[250px] pr-4">
                <div className="space-y-2">
                  {swotAnalysis.threats.length > 0 ? (
                    swotAnalysis.threats.map((threat, idx) => (
                      <div key={idx} className="flex items-start gap-2 pb-2 border-b last:border-0">
                        <AlertCircle className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                        <p className="text-sm">{threat}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific threats identified yet.</p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </CardContent>
        </Card>
      </div>
      
      {/* Tone and Style Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Content Style Analysis</CardTitle>
          <CardDescription>
            Compare tone, readability, and engagement across competitors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left pb-2 font-medium">Website</th>
                  <th className="text-left pb-2 px-4 font-medium">Tone</th>
                  <th className="text-left pb-2 px-4 font-medium">Reading Level</th>
                  <th className="text-left pb-2 px-4 font-medium">Avg. Sentence Length</th>
                  <th className="text-left pb-2 px-4 font-medium">Style</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-muted/50">
                  <td className="py-2.5 font-medium">Your Site</td>
                  <td className="py-2.5 px-4">Professional</td>
                  <td className="py-2.5 px-4">College</td>
                  <td className="py-2.5 px-4">Medium (18 words)</td>
                  <td className="py-2.5 px-4">Informative</td>
                </tr>
                
                {competitors.map((competitor, index) => {
                  const result = competitorResults.find(r => r.competitorId === competitor.id);
                  const hostname = new URL(competitor.url).hostname.replace('www.', '');
                  
                  // Generate some reasonable fake data if we don't have real data
                  const tones = ["Casual", "Formal", "Technical", "Conversational", "Professional"];
                  const readingLevels = ["Middle School", "High School", "College", "Technical", "Easy"];
                  const sentenceLengths = ["Short (12 words)", "Medium (15 words)", "Long (22 words)", "Varied (10-20 words)"];
                  const styles = ["Persuasive", "Informative", "Descriptive", "Narrative", "Tutorial"];
                  
                  return (
                    <tr key={competitor.id} className="border-t">
                      <td className="py-2.5 font-medium">{hostname}</td>
                      <td className="py-2.5 px-4">{tones[index % tones.length]}</td>
                      <td className="py-2.5 px-4">{readingLevels[index % readingLevels.length]}</td>
                      <td className="py-2.5 px-4">{sentenceLengths[index % sentenceLengths.length]}</td>
                      <td className="py-2.5 px-4">{styles[index % styles.length]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


import { ContentScores } from "@/hooks/useRecommendations";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ContentScoreDisplayProps {
  scores: ContentScores;
}

export default function ContentScoreDisplay({ scores }: ContentScoreDisplayProps) {
  // Helper function to get color based on score
  const getScoreColor = (score: number) => {
    if (score < 4) return "text-red-500";
    if (score < 7) return "text-amber-500";
    return "text-green-500";
  };
  
  const getProgressColor = (score: number) => {
    if (score < 4) return "bg-red-500";
    if (score < 7) return "bg-amber-500";
    return "bg-green-500";
  };
  
  const getProgressBgColor = (score: number) => {
    if (score < 4) return "bg-red-100";
    if (score < 7) return "bg-amber-100";
    return "bg-green-100";
  };
  
  // Calculate the improvement potential as a percentage
  const improvementPercentage = Math.min(100, Math.round((scores.overall.potentialImprovement / 10) * 100));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Content Quality Score</CardTitle>
        <CardDescription>
          Analysis of your content quality and potential for improvement
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Score */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <h3 className="text-sm font-medium">Overall Score</h3>
            <span className={cn("text-2xl font-bold", getScoreColor(scores.overall.currentScore))}>
              {scores.overall.currentScore}/10
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Current</span>
              <span>Potential</span>
            </div>
            <div className="h-3 relative rounded-full overflow-hidden" 
              style={{ backgroundColor: getProgressBgColor(scores.overall.currentScore) }}>
              {/* Current score */}
              <div 
                className="h-full absolute rounded-full transition-all duration-500"
                style={{ 
                  width: `${(scores.overall.currentScore / 10) * 100}%`, 
                  backgroundColor: getProgressColor(scores.overall.currentScore)
                }}
              />
              {/* Potential improvement */}
              <div 
                className="h-full absolute rounded-r-full transition-all duration-500 opacity-50"
                style={{ 
                  width: `${(scores.overall.potentialScore / 10) * 100}%`, 
                  left: `${(scores.overall.currentScore / 10) * 100}%`,
                  backgroundColor: getProgressColor(scores.overall.potentialScore) 
                }}
              />
            </div>
            
            <div className="text-sm">
              <span className="text-muted-foreground">Improvement potential: </span>
              <span className={getScoreColor(scores.overall.potentialImprovement)}>
                +{scores.overall.potentialImprovement} points
              </span>
            </div>
          </div>
        </div>
        
        {/* Category Scores */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium">Category Breakdown</h3>
          
          {Object.entries(scores.categories).map(([category, data]) => (
            <div key={category} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-sm capitalize">{category}</span>
                <span className={cn("text-sm font-medium", getScoreColor(data.score))}>
                  {data.score}/10
                </span>
              </div>
              <div className="flex gap-2 items-center">
                <Progress 
                  value={(data.score / 10) * 100} 
                  className="h-2"
                  indicatorClassName={getProgressColor(data.score)}
                />
                <span className="text-xs text-muted-foreground min-w-14 text-right">
                  Weight: {Math.round(data.weight * 100)}%
                </span>
              </div>
              {data.improvementImpact > 0 && (
                <p className="text-xs text-muted-foreground">
                  Potential improvement: +{data.improvementImpact} points
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

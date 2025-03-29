
import { ContentScores } from "@/hooks/useRecommendations";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ContentScoreDisplayProps {
  scores: ContentScores;
}

export default function ContentScoreDisplay({ scores }: ContentScoreDisplayProps) {
  const { overall, categories } = scores;
  
  // Get category names for display
  const categoryItems = Object.entries(categories).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    score: value.score,
    weight: value.weight,
    impact: value.improvementImpact
  }));
  
  // Sort categories by potential impact (highest first)
  categoryItems.sort((a, b) => b.impact - a.impact);
  
  // Calculate the percentage for progress bars
  const currentScorePercent = overall.currentScore * 10;
  const potentialScorePercent = overall.potentialScore * 10;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Content Quality Score</span>
          <span className="text-3xl font-bold">
            {overall.currentScore.toFixed(1)}/10
          </span>
        </CardTitle>
        <CardDescription>
          Our AI analysis of your content quality with improvement opportunities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Current Score</span>
            <span className="font-medium">{overall.currentScore.toFixed(1)}/10</span>
          </div>
          <Progress value={currentScorePercent} className="h-2" />
          
          <div className="flex justify-between text-sm mt-4">
            <span>Potential Score (with improvements)</span>
            <span className="font-medium">{overall.potentialScore.toFixed(1)}/10</span>
          </div>
          <Progress value={potentialScorePercent} className="h-2 bg-muted" 
            indicatorClassName="bg-green-500" />
          
          <p className="text-sm text-muted-foreground mt-2">
            Potential improvement: +{overall.potentialImprovement.toFixed(1)} points
          </p>
        </div>
        
        <div>
          <h4 className="font-medium mb-3">Highest Impact Opportunities</h4>
          <div className="space-y-3">
            {categoryItems.map((category) => (
              <div key={category.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{category.name}</span>
                  <div>
                    <span className="font-medium">{category.score.toFixed(1)}</span>
                    <span className="text-muted-foreground">/10</span>
                    <span className="text-green-500 ml-2">
                      (+{category.impact.toFixed(1)})
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 h-1.5">
                  <div 
                    className="bg-primary rounded-full" 
                    style={{ width: `${category.score * 10}%` }}
                  />
                  <div 
                    className="bg-green-500/40 rounded-full" 
                    style={{ width: `${category.impact * 10}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

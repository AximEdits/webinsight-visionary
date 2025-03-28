
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Plus, Users, Activity, BarChart, MessageSquare, 
  ClipboardList, Settings, ChevronRight 
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTeams } from "@/hooks/useTeams";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

const Teams = () => {
  const { isLoading: authLoading, user } = useAuth();
  const { userTeams, teamsLoading, createTeam, isCreatingTeam } = useTeams();
  const [newTeam, setNewTeam] = useState({ name: "", description: "" });
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const navigate = useNavigate();

  if (authLoading || teamsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg">Loading teams...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    navigate("/auth");
    return null;
  }

  const handleCreateTeam = async () => {
    await createTeam(newTeam);
    setNewTeam({ name: "", description: "" });
    setCreateDialogOpen(false);
  };

  const handleTeamClick = (teamId: string) => {
    navigate(`/teams/${teamId}`);
  };

  return (
    <div className="container max-w-5xl py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Team Workspaces</h1>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={16} />
              <span>Create Workspace</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a new team workspace</DialogTitle>
              <DialogDescription>
                Create a collaborative workspace to analyze content with your team.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Team Name</Label>
                <Input
                  id="name"
                  placeholder="Marketing Team"
                  value={newTeam.name}
                  onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="A workspace for our content marketing team to collaborate"
                  rows={3}
                  value={newTeam.description || ""}
                  onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleCreateTeam}
                disabled={!newTeam.name.trim() || isCreatingTeam}
              >
                {isCreatingTeam ? "Creating..." : "Create Workspace"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="my-teams">
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="my-teams">My Teams</TabsTrigger>
          <TabsTrigger value="invitations">Invitations</TabsTrigger>
        </TabsList>

        <TabsContent value="my-teams">
          {userTeams && userTeams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userTeams.map((team) => (
                <Card 
                  key={team.id} 
                  className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleTeamClick(team.id)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between">
                      {team.name}
                      <ChevronRight size={16} />
                    </CardTitle>
                    <CardDescription>
                      {team.description || "No description provided"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="flex gap-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users size={16} /> 
                        <span>Members</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ClipboardList size={16} /> 
                        <span>Tasks</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Activity size={16} /> 
                        <span>Activity</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 text-xs text-muted-foreground">
                    Created {new Date(team.created_at).toLocaleDateString()}
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center bg-muted/50">
              <div className="mx-auto mb-4 bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-medium mb-2">No teams yet</h3>
              <p className="text-muted-foreground mb-6">
                Create your first team workspace to start collaborating on content analysis.
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Create Workspace
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="invitations">
          <Card className="p-8 text-center bg-muted/50">
            <div className="mx-auto mb-4 bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-medium mb-2">No pending invitations</h3>
            <p className="text-muted-foreground">
              When someone invites you to join their team, you'll see it here.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Teams;

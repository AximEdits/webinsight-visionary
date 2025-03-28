
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTeams } from "@/hooks/useTeams";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, Settings, BarChart3, ClipboardList, 
  MessageSquare, PlusCircle, UserPlus, Edit
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Dialog, DialogContent, DialogDescription, 
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TeamWorkspace, TeamMember, AnalysisData } from "@/types/analysis";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const TeamDashboard = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { 
    userTeams, 
    useTeamMembers, 
    useTeamActivity, 
    addTeamMember, 
    updateTeamMember, 
    removeTeamMember
  } = useTeams();
  
  const [activeTab, setActiveTab] = useState("overview");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");

  // Fetch team data
  const { data: teamData, isLoading: teamLoading } = useQuery({
    queryKey: ["team", teamId],
    queryFn: async () => {
      if (!teamId) return null;
      
      const { data, error } = await supabase
        .from("team_workspaces")
        .select("*")
        .eq("id", teamId)
        .single();
        
      if (error) throw error;
      return data as TeamWorkspace;
    },
    enabled: !!teamId,
  });

  // Fetch team members
  const { data: teamMembers, isLoading: membersLoading } = useTeamMembers(teamId);

  // Fetch team activity
  const { data: teamActivity, isLoading: activityLoading } = useTeamActivity(teamId);

  // Fetch team analyses
  const { data: teamAnalyses, isLoading: analysesLoading } = useQuery({
    queryKey: ["team-analyses", teamId],
    queryFn: async () => {
      if (!teamId) return [];
      
      const { data, error } = await supabase
        .from("analyses")
        .select("*, analysis_results(*)")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      return data as AnalysisData[];
    },
    enabled: !!teamId,
  });

  // Fetch tasks assigned to user
  const { data: userTasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["user-tasks", teamId, user?.id],
    queryFn: async () => {
      if (!teamId || !user) return [];
      
      const { data, error } = await supabase
        .from("task_assignments")
        .select("*")
        .eq("team_id", teamId)
        .eq("assigned_to", user.id)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      return data;
    },
    enabled: !!teamId && !!user,
  });

  // Check if current user is team admin or owner
  const userRole = teamMembers?.find(member => member.user_id === user?.id)?.role || 
                   (teamData?.owner_id === user?.id ? 'owner' : null);
  const isAdminOrOwner = userRole === 'owner' || userRole === 'admin';

  // Handle invite submission
  const handleInviteSubmit = async () => {
    if (!teamId || !inviteEmail.trim()) return;
    
    try {
      await addTeamMember({
        teamId,
        userEmail: inviteEmail.trim(),
        role: inviteRole
      });
      
      setInviteEmail("");
      setInviteDialogOpen(false);
    } catch (error) {
      console.error("Error inviting user:", error);
    }
  };

  if (authLoading || teamLoading || !teamId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg">Loading team dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    navigate("/auth");
    return null;
  }

  if (!teamData) {
    return (
      <div className="container py-10">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Team Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The team you're looking for doesn't exist or you don't have access to it.
          </p>
          <Button onClick={() => navigate("/teams")}>Back to Teams</Button>
        </Card>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="container max-w-6xl py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">{teamData.name}</h1>
          {teamData.description && (
            <p className="text-muted-foreground mt-1">{teamData.description}</p>
          )}
        </div>
        {isAdminOrOwner && (
          <div className="flex gap-2">
            <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <UserPlus size={16} />
                  <span>Invite Member</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite team member</DialogTitle>
                  <DialogDescription>
                    Add someone to your team by email address.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="colleague@example.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                    <Select 
                      value={inviteRole} 
                      onValueChange={(value) => setInviteRole(value as "admin" | "member" | "viewer")}
                    >
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleInviteSubmit}>Send Invitation</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" className="gap-2">
              <Settings size={16} />
              <span>Settings</span>
            </Button>
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analyses">Analyses</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Members
                </CardTitle>
                <CardDescription>
                  {membersLoading ? "Loading..." : `${(teamMembers?.length || 0) + 1} members`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => setActiveTab("members")}
                >
                  View All Members
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Analyses
                </CardTitle>
                <CardDescription>
                  {analysesLoading ? "Loading..." : `${teamAnalyses?.length || 0} analyses`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setActiveTab("analyses")}
                >
                  View All Analyses
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5" />
                  Your Tasks
                </CardTitle>
                <CardDescription>
                  {tasksLoading ? "Loading..." : `${userTasks?.length || 0} assigned tasks`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setActiveTab("tasks")}
                >
                  View Your Tasks
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Latest actions from team members
                </CardDescription>
              </CardHeader>
              <CardContent>
                {activityLoading ? (
                  <div className="text-center py-8">
                    <div className="spinner animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p>Loading activity...</p>
                  </div>
                ) : teamActivity && teamActivity.length > 0 ? (
                  <div className="space-y-4">
                    {teamActivity.slice(0, 10).map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {activity.user_id.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm">{activity.activity_type.replace('_', ' ')}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(activity.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No activity recorded yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="analyses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Team Analyses</CardTitle>
                <CardDescription>
                  Content analyses performed by your team
                </CardDescription>
              </div>
              <Button onClick={() => navigate("/analyze")}>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Analysis
              </Button>
            </CardHeader>
            <CardContent>
              {analysesLoading ? (
                <div className="text-center py-8">
                  <div className="spinner animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p>Loading analyses...</p>
                </div>
              ) : teamAnalyses && teamAnalyses.length > 0 ? (
                <div className="space-y-4">
                  {teamAnalyses.map((analysis) => (
                    <Card key={analysis.id} className="p-4 hover:bg-muted/50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">{analysis.url || "HTML Analysis"}</h3>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline">
                              {analysis.analysis_type.toUpperCase()}
                            </Badge>
                            <Badge variant={analysis.status === "completed" ? "default" : "secondary"}>
                              {analysis.status}
                            </Badge>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => navigate(`/analysis/${analysis.id}`)}
                        >
                          View
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Created {formatDate(analysis.created_at)}
                      </p>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No analyses have been created by this team yet</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => navigate("/analyze")}
                  >
                    Create your first analysis
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tasks">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Your Tasks</CardTitle>
                <CardDescription>
                  Tasks assigned to you within this team
                </CardDescription>
              </div>
              {isAdminOrOwner && (
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Assign Task
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {tasksLoading ? (
                <div className="text-center py-8">
                  <div className="spinner animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p>Loading tasks...</p>
                </div>
              ) : userTasks && userTasks.length > 0 ? (
                <div className="space-y-4">
                  {/* Task list would go here */}
                  <p>Tasks would be displayed here</p>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>You have no assigned tasks</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="members">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  People with access to this workspace
                </CardDescription>
              </div>
              {isAdminOrOwner && (
                <Button onClick={() => setInviteDialogOpen(true)}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Invite Member
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {membersLoading ? (
                <div className="text-center py-8">
                  <div className="spinner animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p>Loading members...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Owner */}
                  <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {teamData.owner_id.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">
                          {teamData.owner_id === user.id ? "You" : "Team Owner"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {teamData.owner_id === user.id ? "Team Owner" : ""}
                        </p>
                      </div>
                    </div>
                    <Badge>Owner</Badge>
                  </div>
                  
                  {/* Members */}
                  {teamMembers && teamMembers.map((member) => (
                    <div 
                      key={member.id} 
                      className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {member.user_id.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {member.user_id === user.id ? "You" : "Team Member"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {member.created_at && `Joined ${formatDate(member.created_at)}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                        </Badge>
                        {isAdminOrOwner && member.user_id !== user.id && (
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TeamDashboard;

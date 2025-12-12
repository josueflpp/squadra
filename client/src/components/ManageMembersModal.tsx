import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMockData } from "@/lib/mockData";
import { Users, Plus, X, Shield, UserPlus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

interface ManageMembersModalProps {
  projectId: string;
}

export function ManageMembersModal({ projectId }: ManageMembersModalProps) {
  const { projects, mockUsers, addMemberToProject, removeMemberFromProject, getUserById } = useMockData();
  const [open, setOpen] = useState(false);

  const project = projects.find(p => p.id === projectId);
  if (!project) return null;

  const currentMembers = project.members.map(id => getUserById(id)).filter(Boolean);
  const availableUsers = mockUsers.filter(user => !project.members.includes(user.id));

  // Assuming first member is owner for this mock
  const ownerId = project.members[0];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 bg-white hover:bg-white/90">
          <Users className="w-4 h-4" />
          Membros
          <Badge variant="secondary" className="ml-1 h-5 px-1.5 min-w-5">
            {currentMembers.length}
          </Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Gerenciar Membros</DialogTitle>
          <DialogDescription>
            Adicione ou remova membros deste projeto.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Current Members */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Membros do Projeto
            </h3>
            <ScrollArea className="h-[200px] pr-4 -mr-4">
              <div className="space-y-3">
                {currentMembers.map((member) => (
                  <div key={member!.id} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-border">
                        <AvatarFallback>{member!.avatar || member!.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium leading-none">{member!.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{member!.email}</p>
                      </div>
                    </div>
                    
                    {member!.id === ownerId ? (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <Shield className="w-3 h-3" />
                        Admin
                      </Badge>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeMemberFromProject(projectId, member!.id)}
                      >
                        Remover
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <Separator />

          {/* Add Members */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Adicionar Pessoas
            </h3>
            <ScrollArea className="h-[150px] pr-4 -mr-4">
              <div className="space-y-3">
                {availableUsers.length > 0 ? (
                  availableUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border border-border">
                          <AvatarFallback>{user.avatar || user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-none">{user.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-1 h-8"
                        onClick={() => addMemberToProject(projectId, user.id)}
                      >
                        <Plus className="w-3 h-3" />
                        Adicionar
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center text-muted-foreground">
                    <UserPlus className="w-8 h-8 mb-2 opacity-20" />
                    <p className="text-sm">Todos os usuários disponíveis já estão no projeto.</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

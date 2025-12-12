import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlignLeft,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  MessageSquare,
  Paperclip,
  Plus,
  Tag,
  Trash2,
  Type,
  User as UserIcon,
  X,
  Activity,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, useMockData, Label as LabelType, Priority } from "@/lib/mockData";
import { cn } from "@/lib/utils";

interface CardModalProps {
  card: Card;
  columnId: string;
  boardId: string;
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  low: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200",
  medium: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200",
  high: "bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200",
  critical: "bg-red-100 text-red-700 hover:bg-red-200 border-red-200",
};

const LABEL_COLORS = [
  { name: "Verde", color: "bg-green-500" },
  { name: "Amarelo", color: "bg-yellow-500" },
  { name: "Vermelho", color: "bg-red-500" },
  { name: "Azul", color: "bg-blue-500" },
  { name: "Roxo", color: "bg-purple-500" },
  { name: "Rosa", color: "bg-pink-500" },
];

export function CardModal({
  card,
  columnId,
  boardId,
  projectId,
  open,
  onOpenChange,
}: CardModalProps) {
  const { updateCard, removeCard, projects, getUserById } = useMockData();
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || "");
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [subtaskText, setSubtaskText] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Get project members for assignment
  const project = projects.find(p => p.id === projectId);
  const members = project?.members.map(id => getUserById(id)).filter(Boolean) || [];
  const assignedUser = card.assignedMember ? getUserById(card.assignedMember) : null;

  // Sync state when card changes
  useEffect(() => {
    setTitle(card.title);
    setDescription(card.description || "");
  }, [card]);

  const handleTitleBlur = () => {
    if (title.trim() !== card.title) {
      updateCard(projectId, boardId, columnId, card.id, { title });
    }
  };

  const handleDescriptionSave = () => {
    if (description !== card.description) {
      updateCard(projectId, boardId, columnId, card.id, { description });
    }
    setIsEditingDesc(false);
  };

  const handlePriorityChange = (value: string) => {
    updateCard(projectId, boardId, columnId, card.id, { priority: value as Priority });
  };

  const handleMemberChange = (memberId: string) => {
    const newAssignedMember = memberId === "unassigned" ? null : memberId;
    updateCard(projectId, boardId, columnId, card.id, { assignedMember: newAssignedMember });
  };

  const toggleLabel = (labelColor: string, labelName: string) => {
    const exists = card.labels.some(l => l.color === labelColor);
    let newLabels;
    
    if (exists) {
      newLabels = card.labels.filter(l => l.color !== labelColor);
      
      // Add activity log
      const newActivityLog = [...card.activityLog];
      newActivityLog.unshift({
        id: Math.random().toString(36).substring(7),
        text: `Label removida`,
        createdAt: new Date(),
      });
      
      updateCard(projectId, boardId, columnId, card.id, { 
        labels: newLabels,
        activityLog: newActivityLog
      });
    } else {
      const newLabel: LabelType = {
        id: Math.random().toString(36).substring(7),
        name: labelName,
        color: labelColor,
      };
      newLabels = [...card.labels, newLabel];
      
      // Add activity log
      const newActivityLog = [...card.activityLog];
      newActivityLog.unshift({
        id: Math.random().toString(36).substring(7),
        text: `Label adicionada`,
        createdAt: new Date(),
      });

      updateCard(projectId, boardId, columnId, card.id, { 
        labels: newLabels,
        activityLog: newActivityLog
      });
    }
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;

    const newComment = {
      id: Math.random().toString(36).substring(7),
      text: commentText,
      createdAt: new Date(),
      author: "Você",
    };

    const newComments = [...card.comments, newComment];
    
    // Add activity log
    const newActivityLog = [...card.activityLog];
    newActivityLog.unshift({
      id: Math.random().toString(36).substring(7),
      text: `Comentou: "${commentText.substring(0, 20)}${commentText.length > 20 ? '...' : ''}"`,
      createdAt: new Date(),
    });

    updateCard(projectId, boardId, columnId, card.id, { 
      comments: newComments,
      activityLog: newActivityLog
    });
    setCommentText("");
  };

  const handleAddAttachment = () => {
    // Mock file upload
    const mockFiles = [
      { name: "design-mockup.png", type: "image/png" },
      { name: "requirements.pdf", type: "application/pdf" },
      { name: "screenshot.jpg", type: "image/jpeg" },
    ];
    const randomFile = mockFiles[Math.floor(Math.random() * mockFiles.length)];
    
    const newAttachment = {
      id: Math.random().toString(36).substring(7),
      name: randomFile.name,
      type: randomFile.type,
      url: "https://placehold.co/600x400/png", // Mock URL
    };

    const newAttachments = [...card.attachments, newAttachment];

    // Add activity log
    const newActivityLog = [...card.activityLog];
    newActivityLog.unshift({
      id: Math.random().toString(36).substring(7),
      text: `Anexou arquivo: ${randomFile.name}`,
      createdAt: new Date(),
    });

    updateCard(projectId, boardId, columnId, card.id, { 
      attachments: newAttachments,
      activityLog: newActivityLog
    });
  };

  const handleDeleteAttachment = (attachmentId: string) => {
    const newAttachments = card.attachments.filter(a => a.id !== attachmentId);
    updateCard(projectId, boardId, columnId, card.id, { attachments: newAttachments });
  };

  const handleAddSubtask = () => {
    if (!subtaskText.trim()) return;
    const newSubtask = {
      id: Math.random().toString(36).substring(7),
      text: subtaskText,
      completed: false
    };
    const newSubtasks = [...(card.subtasks || []), newSubtask];
    updateCard(projectId, boardId, columnId, card.id, { subtasks: newSubtasks });
    setSubtaskText("");
  };

  const handleToggleSubtask = (subtaskId: string) => {
    const newSubtasks = card.subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    updateCard(projectId, boardId, columnId, card.id, { subtasks: newSubtasks });
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const newSubtasks = card.subtasks.filter(s => s.id !== subtaskId);
    updateCard(projectId, boardId, columnId, card.id, { subtasks: newSubtasks });
  };

  const handleDeleteCard = () => {
    removeCard(projectId, boardId, columnId, card.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 gap-0 sm:rounded-xl overflow-hidden bg-[#F4F5F7]">
        {/* Header Image (Optional - could be cover) */}
        
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-6 pb-2 flex-shrink-0 bg-[#F4F5F7]">
            <div className="flex items-start gap-3 mb-4">
              <Type className="w-6 h-6 mt-1 text-squadra-dark" />
              <div className="flex-1">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleBlur}
                  className="text-xl font-bold border-transparent bg-transparent hover:bg-white hover:border-input focus:bg-white focus:border-ring px-2 h-9 -ml-2"
                  data-testid="card-modal-title-input"
                />
                <p className="text-sm text-muted-foreground mt-1 ml-1">
                  na lista <span className="underline decoration-dotted cursor-pointer">Colunas</span>
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-black/5"
                onClick={() => onOpenChange(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 px-6 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-8">
              {/* Main Content */}
              <div className="space-y-8">
                
                {/* Meta info row (Labels, Priority, etc if we wanted them inline) */}
                <div className="flex flex-wrap gap-6">
                  {/* Assigned Member Display (Inline) */}
                  {assignedUser && (
                     <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase">Membros</h3>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{assignedUser.avatar || assignedUser.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{assignedUser.name}</span>
                      </div>
                    </div>
                  )}

                  {card.labels.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase">Labels</h3>
                      <div className="flex flex-wrap gap-1">
                        {card.labels.map(label => (
                          <div 
                            key={label.id} 
                            className={cn("h-8 px-3 rounded-sm flex items-center text-white font-medium text-sm", label.color)}
                          >
                            {label.name}
                          </div>
                        ))}
                        <Button variant="secondary" size="sm" className="h-8 w-8 p-0 bg-black/5 hover:bg-black/10">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase">Prioridade</h3>
                    <Badge variant="outline" className={cn("h-8 px-3 text-sm font-medium border capitalize", PRIORITY_COLORS[card.priority])}>
                      {card.priority === 'critical' ? 'Crítica' : 
                       card.priority === 'high' ? 'Alta' : 
                       card.priority === 'medium' ? 'Média' : 'Baixa'}
                    </Badge>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <AlignLeft className="w-6 h-6 text-squadra-dark" />
                    <h3 className="text-lg font-semibold text-squadra-dark">Descrição</h3>
                  </div>
                  <div className="ml-9">
                    {isEditingDesc ? (
                      <div className="space-y-2">
                        <Textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Adicione uma descrição mais detalhada..."
                          className="min-h-[120px] bg-white"
                          autoFocus
                          data-testid="card-description-input"
                        />
                        <div className="flex gap-2">
                          <Button 
                            onClick={handleDescriptionSave}
                            className="bg-squadra-doing text-squadra-dark hover:bg-squadra-doing/90"
                          >
                            Salvar
                          </Button>
                          <Button 
                            variant="ghost" 
                            onClick={() => {
                              setDescription(card.description || "");
                              setIsEditingDesc(false);
                            }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => setIsEditingDesc(true)}
                        className={cn(
                          "min-h-[60px] p-3 rounded-md cursor-pointer hover:bg-black/5 transition-colors text-sm text-squadra-dark whitespace-pre-wrap",
                          !description && "bg-black/5 text-muted-foreground py-4"
                        )}
                        role="button"
                        data-testid="card-description-display"
                      >
                        {description || "Adicionar uma descrição mais detalhada..."}
                      </div>
                    )}
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckSquare className="w-6 h-6 text-squadra-dark" />
                      <h3 className="text-lg font-semibold text-squadra-dark">Checklist</h3>
                    </div>
                  </div>
                  
                  <div className="ml-9 space-y-4">
                    {/* Progress Bar */}
                    {card.subtasks && card.subtasks.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{Math.round((card.subtasks.filter(s => s.completed).length / card.subtasks.length) * 100)}% concluído</span>
                        </div>
                        <Progress value={(card.subtasks.filter(s => s.completed).length / card.subtasks.length) * 100} className="h-2" />
                      </div>
                    )}

                    {/* Subtasks List */}
                    <div className="space-y-2">
                      {card.subtasks && card.subtasks.map(subtask => (
                        <div key={subtask.id} className="flex items-center gap-3 group">
                          <Checkbox 
                            checked={subtask.completed} 
                            onCheckedChange={() => handleToggleSubtask(subtask.id)}
                            className="w-5 h-5 rounded-sm"
                          />
                          <span className={cn(
                            "flex-1 text-sm transition-all",
                            subtask.completed && "text-muted-foreground line-through decoration-muted-foreground/50"
                          )}>
                            {subtask.text}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleDeleteSubtask(subtask.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    {/* Add Subtask Input */}
                    <div className="flex items-center gap-3">
                      <div className="w-5" /> {/* Spacer for alignment */}
                      <Input
                        placeholder="Adicionar um item..."
                        value={subtaskText}
                        onChange={(e) => setSubtaskText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleAddSubtask();
                          }
                        }}
                        className="h-8 text-sm"
                      />
                      <Button size="sm" onClick={handleAddSubtask} disabled={!subtaskText.trim()}>Adicionar</Button>
                    </div>
                  </div>
                </div>

                {/* Attachments */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Paperclip className="w-6 h-6 text-squadra-dark" />
                      <h3 className="text-lg font-semibold text-squadra-dark">Anexos</h3>
                    </div>
                    <Button variant="secondary" size="sm" onClick={handleAddAttachment}>
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar
                    </Button>
                  </div>
                  
                  {card.attachments.length > 0 ? (
                    <div className="ml-9 space-y-3">
                      {card.attachments.map(attachment => (
                        <div key={attachment.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-black/5 group">
                          <div className="w-20 h-14 bg-muted rounded overflow-hidden flex items-center justify-center flex-shrink-0">
                            {attachment.type.startsWith('image') ? (
                              <img src={attachment.url} alt={attachment.name} className="w-full h-full object-cover" />
                            ) : (
                              <Paperclip className="w-6 h-6 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{attachment.name}</p>
                            <p className="text-xs text-muted-foreground uppercase">{attachment.type.split('/')[1] || 'file'} - Adicionado há pouco</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100"
                            onClick={() => handleDeleteAttachment(attachment.id)}
                          >
                            <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="ml-9 text-sm text-muted-foreground italic">
                      Nenhum anexo.
                    </div>
                  )}
                </div>

                {/* Activity & Comments */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Activity className="w-6 h-6 text-squadra-dark" />
                      <h3 className="text-lg font-semibold text-squadra-dark">Atividade</h3>
                    </div>
                  </div>

                  <div className="ml-9 space-y-4">
                    {/* Add Comment Input */}
                    <div className="flex gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback>VC</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <div className="bg-white rounded-md border border-input shadow-sm p-3 focus-within:ring-2 focus-within:ring-ring">
                          <Textarea
                            placeholder="Escreva um comentário..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="min-h-[40px] border-none shadow-none resize-none p-0 focus-visible:ring-0"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleAddComment();
                              }
                            }}
                          />
                          <div className="flex justify-between items-center mt-2 pt-2 border-t border-border/10">
                            <span className="text-xs text-muted-foreground">Pressione Enter para enviar</span>
                            <Button 
                              size="sm" 
                              onClick={handleAddComment}
                              disabled={!commentText.trim()}
                              className="bg-squadra-dark text-white hover:bg-squadra-dark/90"
                            >
                              Salvar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Activity Stream */}
                    <div className="space-y-4 mt-6">
                      {card.comments.map(comment => (
                        <div key={comment.id} className="flex gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm">{comment.author}</span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(comment.createdAt), "dd MMM 'às' HH:mm", { locale: ptBR })}
                              </span>
                            </div>
                            <div className="bg-white p-3 rounded-md border text-sm text-squadra-dark shadow-sm">
                              {comment.text}
                            </div>
                          </div>
                        </div>
                      ))}

                      {card.activityLog.map(activity => (
                        <div key={activity.id} className="flex gap-3 items-center">
                          <div className="w-8 flex justify-center">
                            <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium text-squadra-dark">Sistema</span> {activity.text.toLowerCase()}
                            <span className="ml-2 text-xs opacity-70">
                              {format(new Date(activity.createdAt), "dd MMM 'às' HH:mm", { locale: ptBR })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Sidebar */}
              <div className="space-y-6 pt-2">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-2">Adicionar ao card</h4>
                  
                  {/* Member Assignment */}
                   <Select 
                    value={card.assignedMember || "unassigned"} 
                    onValueChange={handleMemberChange}
                  >
                    <SelectTrigger className="w-full justify-start bg-black/5 hover:bg-black/10 text-squadra-dark border-none shadow-none h-9 px-4 py-2">
                      <UserIcon className="w-4 h-4 mr-2" />
                      Membros
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Sem responsável</SelectItem>
                      {members.map(member => (
                        <SelectItem key={member!.id} value={member!.id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback className="text-[10px]">{member!.avatar || member!.name.substring(0, 2)}</AvatarFallback>
                            </Avatar>
                            {member!.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Labels Popover */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="secondary" className="w-full justify-start bg-black/5 hover:bg-black/10 text-squadra-dark">
                        <Tag className="w-4 h-4 mr-2" />
                        Labels
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-60 p-2">
                      <h4 className="font-medium text-sm mb-2 px-1">Labels</h4>
                      <div className="space-y-1">
                        {LABEL_COLORS.map(label => {
                          const isSelected = card.labels.some(l => l.color === label.color);
                          return (
                            <div 
                              key={label.color}
                              onClick={() => toggleLabel(label.color, label.name)}
                              className="flex items-center gap-2 p-1 hover:bg-muted rounded cursor-pointer group"
                            >
                              <div className={cn("flex-1 h-8 rounded px-3 flex items-center text-white text-sm font-medium transition-all", label.color, isSelected && "ring-2 ring-offset-1 ring-ring")}>
                                {label.name}
                                {isSelected && <Check className="w-4 h-4 ml-auto" />}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* Priority Popover/Select */}
                  <Select value={card.priority} onValueChange={handlePriorityChange}>
                    <SelectTrigger className="w-full justify-start bg-black/5 hover:bg-black/10 text-squadra-dark border-none shadow-none h-9 px-4 py-2">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      <span className="capitalize">{card.priority === 'critical' ? 'Crítica' : card.priority === 'high' ? 'Alta' : card.priority === 'medium' ? 'Média' : 'Baixa'}</span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baixa</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="critical">Crítica</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="secondary" className="w-full justify-start bg-black/5 hover:bg-black/10 text-squadra-dark">
                    <Clock className="w-4 h-4 mr-2" />
                    Datas
                  </Button>
                  
                  <Button variant="secondary" className="w-full justify-start bg-black/5 hover:bg-black/10 text-squadra-dark" onClick={handleAddAttachment}>
                    <Paperclip className="w-4 h-4 mr-2" />
                    Anexo
                  </Button>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-2">Ações</h4>
                  {showDeleteConfirm ? (
                    <div className="bg-destructive/10 p-2 rounded-md space-y-2">
                      <p className="text-xs text-destructive font-medium">Tem certeza?</p>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="w-full"
                        onClick={handleDeleteCard}
                      >
                        Confirmar Exclusão
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full h-7 text-xs"
                        onClick={() => setShowDeleteConfirm(false)}
                      >
                        Cancelar
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      variant="secondary" 
                      className="w-full justify-start bg-black/5 hover:bg-destructive/10 hover:text-destructive text-squadra-dark"
                      onClick={() => setShowDeleteConfirm(true)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Excluir Card
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useEffect } from "react";
import { Layout } from "@/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useParams, useLocation } from "wouter";
import { useMockData, Column, Card as CardType } from "@/lib/mockData";
import {
  ArrowLeft,
  KanbanSquare,
  Plus,
  X,
  MoreHorizontal,
  Trash2,
  Calendar,
  AlignLeft,
  MessageSquare,
  Paperclip,
  CheckCircle2,
  User as UserIcon,
  UserCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CardModal } from "@/components/CardModal";
import { ManageMembersModal } from "@/components/ManageMembersModal";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

function SortableCard({
  card,
  columnId,
  onClick,
  onRemove,
}: {
  card: CardType;
  columnId: string;
  onClick: () => void;
  onRemove: () => void;
}) {
  const { getUserById } = useMockData();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card, columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColor = card.priority ? {
    low: "bg-blue-500",
    medium: "bg-yellow-500",
    high: "bg-orange-500",
    critical: "bg-red-500",
  }[card.priority] : "";

  const assignedUser = card.assignedMember ? getUserById(card.assignedMember) : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="group bg-white rounded-lg border border-border/60 p-3 shadow-sm hover:shadow-md hover:border-squadra-doing/30 transition-all cursor-pointer relative"
      data-testid={`card-${card.id}`}
    >
      {/* Priority Stripe */}
      {card.priority && card.priority !== 'low' && (
        <div className={cn("absolute left-0 top-3 bottom-3 w-1 rounded-r-full", priorityColor)} />
      )}

      {/* Labels */}
      {card.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2 ml-1">
          {card.labels.map(l => (
            <div 
              key={l.id} 
              className={cn("h-1.5 w-8 rounded-full", l.color)} 
              title={l.name}
            />
          ))}
        </div>
      )}

      <div className={cn("flex items-start gap-2", (card.priority && card.priority !== 'low') ? "ml-2" : "")}>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-squadra-dark break-words leading-tight">
            {card.title}
          </p>
          
          <div className="flex items-center gap-3 mt-2.5">
            {card.description && (
              <AlignLeft className="w-3.5 h-3.5 text-muted-foreground/70" />
            )}
            {card.comments?.length > 0 && (
              <div className="flex items-center text-xs text-muted-foreground/70">
                <MessageSquare className="w-3.5 h-3.5 mr-1" /> 
                {card.comments.length}
              </div>
            )}
            {card.attachments?.length > 0 && (
              <div className="flex items-center text-xs text-muted-foreground/70">
                <Paperclip className="w-3.5 h-3.5 mr-1" /> 
                {card.attachments.length}
              </div>
            )}
             {card.activityLog?.length > 1 && (!card.comments || card.comments.length === 0) && !card.description && (!card.attachments || card.attachments.length === 0) && (
               <div className="text-[10px] text-muted-foreground/50">
                 Atualizado
               </div>
             )}
          </div>
          
          {/* Assigned Member Avatar & Name */}
          <div className="mt-3 flex justify-end">
            {assignedUser ? (
               <TooltipProvider>
                 <Tooltip>
                   <TooltipTrigger asChild>
                     <div className="flex items-center gap-1.5 bg-muted/20 pr-2 pl-1 py-0.5 rounded-full border border-transparent hover:border-border/50 transition-colors">
                       <Avatar className="h-5 w-5 border border-white shadow-sm">
                          <AvatarFallback className="text-[9px] bg-slate-100 text-slate-600">{assignedUser.avatar || assignedUser.name.substring(0, 2)}</AvatarFallback>
                       </Avatar>
                       <span className="text-[10px] font-medium text-muted-foreground max-w-[80px] truncate">
                         {assignedUser.name.split(' ')[0]}
                       </span>
                     </div>
                   </TooltipTrigger>
                   <TooltipContent>
                     <p>{assignedUser.name}</p>
                   </TooltipContent>
                 </Tooltip>
               </TooltipProvider>
            ) : (
              <div className="flex items-center gap-1 opacity-40 hover:opacity-100 transition-opacity">
                 <UserCircle2 className="w-4 h-4 text-muted-foreground" />
                 <span className="text-[10px] text-muted-foreground">Sem membro</span>
              </div>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 -mt-1 -mr-1"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onRemove();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          data-testid={`remove-card-${card.id}`}
        >
          <X className="w-3 h-3 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>
    </div>
  );
}

function CardOverlay({ card }: { card: CardType }) {
  return (
    <div className="bg-white rounded-lg border border-squadra-doing p-3 shadow-lg cursor-grabbing w-64 opacity-90 rotate-2">
       {/* Labels */}
       {card.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {card.labels.map(l => (
            <div 
              key={l.id} 
              className={cn("h-1.5 w-8 rounded-full", l.color)} 
            />
          ))}
        </div>
      )}
      <p className="text-sm font-medium text-squadra-dark">{card.title}</p>
    </div>
  );
}

function DroppableColumn({
  column,
  projectId,
  boardId,
  onAddCard,
  onRemoveColumn,
  onUpdateTitle,
  onCardClick,
}: {
  column: Column;
  projectId: string;
  boardId: string;
  onAddCard: (title: string) => void;
  onRemoveColumn: () => void;
  onUpdateTitle: (title: string) => void;
  onCardClick: (card: CardType) => void;
}) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(column.title);
  const { removeCard } = useMockData();

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { type: "column", columnId: column.id },
  });

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(newCardTitle.trim());
      setNewCardTitle("");
      setIsAddingCard(false);
    }
  };

  const handleUpdateTitle = () => {
    if (editTitle.trim()) {
      onUpdateTitle(editTitle.trim());
    }
    setIsEditingTitle(false);
  };

  return (
    <div
      className={`flex-shrink-0 w-72 bg-[#F4F5F7] rounded-xl border transition-colors ${
        isOver ? "border-squadra-doing ring-1 ring-squadra-doing" : "border-transparent"
      }`}
      data-testid={`column-${column.id}`}
    >
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          {isEditingTitle ? (
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleUpdateTitle}
              onKeyDown={(e) => e.key === "Enter" && handleUpdateTitle()}
              className="h-7 text-sm font-semibold bg-white"
              autoFocus
              data-testid={`edit-column-title-${column.id}`}
            />
          ) : (
            <h3
              className="font-semibold text-squadra-dark cursor-pointer hover:bg-black/5 px-2 py-1 rounded transition-colors text-sm"
              onClick={() => {
                setEditTitle(column.title);
                setIsEditingTitle(true);
              }}
              data-testid={`column-title-${column.id}`}
            >
              {column.title}
            </h3>
          )}
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground font-medium px-2">
              {column.cards.length}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-black/5">
                  <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={onRemoveColumn}
                  data-testid={`remove-column-${column.id}`}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remover Coluna
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div
          ref={setNodeRef}
          className="space-y-2 min-h-[100px] max-h-[calc(100vh-280px)] overflow-y-auto px-1"
        >
          <SortableContext
            items={column.cards.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
            <AnimatePresence>
              {column.cards.map((card) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                >
                  <SortableCard
                    card={card}
                    columnId={column.id}
                    onClick={() => onCardClick(card)}
                    onRemove={() =>
                      removeCard(projectId, boardId, column.id, card.id)
                    }
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </SortableContext>

          {isAddingCard ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-2 rounded-lg border shadow-sm space-y-2"
            >
              <Input
                placeholder="Insira o título do card..."
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCard()}
                autoFocus
                className="border-none shadow-none focus-visible:ring-0 p-1 h-auto resize-none font-medium placeholder:font-normal"
                data-testid={`new-card-input-${column.id}`}
              />
              <div className="flex items-center gap-2 pt-1">
                <Button
                  size="sm"
                  onClick={handleAddCard}
                  className="bg-squadra-doing hover:bg-squadra-doing/90 text-squadra-dark h-8 px-3"
                  data-testid={`confirm-add-card-${column.id}`}
                >
                  Adicionar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0"
                  onClick={() => {
                    setIsAddingCard(false);
                    setNewCardTitle("");
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-squadra-dark hover:bg-black/5"
              onClick={() => setIsAddingCard(true)}
              data-testid={`add-card-${column.id}`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Card
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function CreateBoardDialog({
  open,
  onOpenChange,
  onCreateBoard,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateBoard: (name: string, startDate: string, endDate: string) => void;
}) {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleCreate = () => {
    if (name.trim() && startDate && endDate) {
      onCreateBoard(name.trim(), startDate, endDate);
      setName("");
      setStartDate("");
      setEndDate("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-squadra-dark">
            Criar Novo Board
          </DialogTitle>
          <DialogDescription>
            Configure o nome e as datas do seu novo board.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome do Board</Label>
            <Input
              placeholder="Ex: Sprint 1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="new-board-name-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data de Início</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                data-testid="new-board-start-date"
              />
            </div>
            <div className="space-y-2">
              <Label>Data de Término</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                data-testid="new-board-end-date"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleCreate}
            className="w-full bg-squadra-dark hover:bg-squadra-dark/90 text-white"
            data-testid="confirm-create-board"
          >
            Criar Board
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BoardsPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const {
    projects,
    addBoard,
    setActiveBoard,
    addColumn,
    removeColumn,
    updateColumnTitle,
    addCard,
    moveCard,
    reorderCards,
    user
  } = useMockData();
  const project = projects.find((p) => p.id === id);

  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [addColumnOpen, setAddColumnOpen] = useState(false);
  
  // Drag state
  const [draggedCard, setDraggedCard] = useState<CardType | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  
  // Modal state
  const [selectedCardState, setSelectedCardState] = useState<{ card: CardType; columnId: string } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Permission Check
  useEffect(() => {
    if (project && user && !project.members.includes(user.id)) {
      // User not a member, redirect
      setLocation("/projects");
      // Ideally show a toast here
    }
  }, [project, user, setLocation]);

  if (!project) {
    return (
      <Layout showLogin={false}>
        <div className="container mx-auto py-20 px-4 text-center">
          <h1 className="text-2xl font-bold text-squadra-dark mb-4">
            Projeto não encontrado
          </h1>
          <Link href="/projects">
            <Button variant="outline">Voltar para Projetos</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  // Double check permissions (renders nothing while redirecting or if unauthorized)
  if (user && !project.members.includes(user.id)) {
    return null; 
  }

  const activeBoard = project.boards.find(
    (b) => b.id === project.activeBoardId
  );

  const handleCreateBoard = (name: string, startDate: string, endDate: string) => {
    addBoard(project.id, {
      name,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });
    setCreateBoardOpen(false);
  };

  const handleAddColumn = () => {
    if (newColumnName.trim() && activeBoard) {
      addColumn(project.id, activeBoard.id, newColumnName.trim());
      setNewColumnName("");
      setAddColumnOpen(false);
    }
  };

  const handleAddCardToColumn = (columnId: string, title: string) => {
    if (activeBoard) {
      const newCard = addCard(project.id, activeBoard.id, columnId, { title });
      // Auto open modal
      setSelectedCardState({ card: newCard, columnId });
    }
  };

  const handleCardClick = (card: CardType, columnId: string) => {
    setSelectedCardState({ card, columnId });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;
    if (activeData?.type === "card") {
      setDraggedCard(activeData.card);
      setActiveColumnId(activeData.columnId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedCard(null);
    setActiveColumnId(null);

    if (!over || !activeBoard) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== "card") return;

    const sourceColumnId = activeData.columnId;
    const cardId = active.id as string;

    if (overData?.type === "column") {
      const destColumnId = overData.columnId;
      if (sourceColumnId !== destColumnId) {
        moveCard(
          project.id,
          activeBoard.id,
          sourceColumnId,
          destColumnId,
          cardId,
          0
        );
      }
    } else if (overData?.type === "card") {
      const destColumnId = overData.columnId;
      const destColumn = activeBoard.columns.find((c) => c.id === destColumnId);
      if (!destColumn) return;

      const overIndex = destColumn.cards.findIndex((c) => c.id === over.id);

      if (sourceColumnId === destColumnId) {
        reorderCards(project.id, activeBoard.id, sourceColumnId, cardId, overIndex);
      } else {
        moveCard(
          project.id,
          activeBoard.id,
          sourceColumnId,
          destColumnId,
          cardId,
          overIndex
        );
      }
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !activeBoard) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== "card") return;

    const sourceColumnId = activeData.columnId;

    if (overData?.type === "column") {
      const destColumnId = overData.columnId;
      if (sourceColumnId !== destColumnId) {
        moveCard(
          project.id,
          activeBoard.id,
          sourceColumnId,
          destColumnId,
          active.id as string,
          0
        );
        activeData.columnId = destColumnId;
      }
    } else if (overData?.type === "card" && sourceColumnId !== overData.columnId) {
      const destColumnId = overData.columnId;
      const destColumn = activeBoard.columns.find((c) => c.id === destColumnId);
      if (!destColumn) return;

      const overIndex = destColumn.cards.findIndex((c) => c.id === over.id);

      moveCard(
        project.id,
        activeBoard.id,
        sourceColumnId,
        destColumnId,
        active.id as string,
        overIndex
      );

      activeData.columnId = destColumnId;
    }
  };

  // Find updated card data for the modal
  const selectedCard = selectedCardState 
    ? activeBoard?.columns
        .find(c => c.id === selectedCardState.columnId)
        ?.cards.find(c => c.id === selectedCardState.card.id) 
    : null;

  return (
    <Layout showLogin={false}>
      <div className="h-[calc(100vh-64px)] flex flex-col">
        <div className="container mx-auto py-4 px-4 md:px-6 border-b border-border/30 bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/projects">
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-squadra-dark/5"
                  data-testid="back-to-projects"
                >
                  <ArrowLeft className="w-5 h-5 text-squadra-dark" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-squadra-dark">
                  {project.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {project.description}
                </p>
                {activeBoard && (
                  <div className="flex items-center gap-2 mt-1 text-xs font-medium text-squadra-doing/80">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {format(new Date(activeBoard.startDate), "dd 'de' MMM", { locale: ptBR })} - {format(new Date(activeBoard.endDate), "dd 'de' MMM, yyyy", { locale: ptBR })}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Manage Members Button */}
              <ManageMembersModal projectId={project.id} />

              <div className="h-6 w-px bg-border/50 mx-1" />

              {project.boards.length > 0 && (
                <Select
                  value={project.activeBoardId || ""}
                  onValueChange={(value) => {
                    if (value === "new") {
                      setCreateBoardOpen(true);
                    } else {
                      setActiveBoard(project.id, value);
                    }
                  }}
                >
                  <SelectTrigger
                    className="w-[200px] bg-white"
                    data-testid="board-selector"
                  >
                    <SelectValue placeholder="Selecione um board" />
                  </SelectTrigger>
                  <SelectContent>
                    {project.boards.map((board) => (
                      <SelectItem
                        key={board.id}
                        value={board.id}
                        data-testid={`select-board-${board.id}`}
                      >
                        <div className="flex items-center gap-2">
                          <KanbanSquare className="w-4 h-4" />
                          {board.name}
                        </div>
                      </SelectItem>
                    ))}
                    <SelectItem value="new" className="text-squadra-doing">
                      <div className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Novo Board
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}

              {project.boards.length === 0 && (
                <Button
                  onClick={() => setCreateBoardOpen(true)}
                  className="bg-squadra-doing hover:bg-squadra-doing/90 text-squadra-dark"
                  data-testid="create-first-board"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeiro Board
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Board Content */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden bg-background">
          {activeBoard ? (
            <div className="h-full flex flex-col">
              <div className="container mx-auto px-4 md:px-6 py-6 h-full">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCorners}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                >
                  <div className="flex h-full gap-6 pb-4">
                    {activeBoard.columns.map((column) => (
                      <DroppableColumn
                        key={column.id}
                        column={column}
                        projectId={project.id}
                        boardId={activeBoard.id}
                        onAddCard={(title) => handleAddCardToColumn(column.id, title)}
                        onRemoveColumn={() =>
                          removeColumn(project.id, activeBoard.id, column.id)
                        }
                        onUpdateTitle={(title) =>
                          updateColumnTitle(
                            project.id,
                            activeBoard.id,
                            column.id,
                            title
                          )
                        }
                        onCardClick={(card) => handleCardClick(card, column.id)}
                      />
                    ))}

                    {/* Add Column Button */}
                    <div className="flex-shrink-0 w-72">
                      {!addColumnOpen ? (
                        <Button
                          variant="ghost"
                          className="w-full h-12 justify-start bg-[#F4F5F7]/50 hover:bg-[#F4F5F7] border border-transparent hover:border-border/40 text-muted-foreground"
                          onClick={() => setAddColumnOpen(true)}
                          data-testid="add-column-button"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Adicionar lista
                        </Button>
                      ) : (
                        <div className="bg-[#F4F5F7] p-3 rounded-xl border border-border">
                          <Input
                            value={newColumnName}
                            onChange={(e) => setNewColumnName(e.target.value)}
                            placeholder="Nome da lista..."
                            autoFocus
                            className="bg-white mb-2"
                            onKeyDown={(e) => e.key === "Enter" && handleAddColumn()}
                            data-testid="new-column-input"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={handleAddColumn}
                              className="bg-squadra-dark hover:bg-squadra-dark/90 text-white"
                              data-testid="confirm-add-column"
                            >
                              Adicionar
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setAddColumnOpen(false)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <DragOverlay>
                    {draggedCard ? <CardOverlay card={draggedCard} /> : null}
                  </DragOverlay>
                </DndContext>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <KanbanSquare className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Nenhum board selecionado</p>
              <p className="text-sm">Crie um board para começar a gerenciar suas tarefas</p>
            </div>
          )}
        </div>
      </div>

      <CreateBoardDialog
        open={createBoardOpen}
        onOpenChange={setCreateBoardOpen}
        onCreateBoard={handleCreateBoard}
      />

      {selectedCardState && selectedCard && activeBoard && (
        <CardModal
          open={!!selectedCardState}
          onOpenChange={(open) => !open && setSelectedCardState(null)}
          card={selectedCard}
          columnId={selectedCardState.columnId}
          boardId={activeBoard.id}
          projectId={project.id}
        />
      )}
    </Layout>
  );
}

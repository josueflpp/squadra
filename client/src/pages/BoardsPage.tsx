import { useState } from "react";
import { Layout } from "@/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Link, useParams } from "wouter";
import { useMockData, Column, Card as CardType } from "@/lib/mockData";
import {
  ArrowLeft,
  KanbanSquare,
  Plus,
  X,
  MoreHorizontal,
  Trash2,
  Calendar,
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

function SortableCard({
  card,
  columnId,
  onRemove,
}: {
  card: CardType;
  columnId: string;
  onRemove: () => void;
}) {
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group bg-white rounded-lg border border-border/60 p-3 shadow-sm hover:shadow-md hover:border-squadra-doing/30 transition-all cursor-grab active:cursor-grabbing"
      data-testid={`card-${card.id}`}
    >
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-squadra-dark break-words">
            {card.title}
          </p>
          {card.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {card.description}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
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
    <div className="bg-white rounded-lg border border-squadra-doing p-3 shadow-lg cursor-grabbing w-64">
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
}: {
  column: Column;
  projectId: string;
  boardId: string;
  onAddCard: (title: string) => void;
  onRemoveColumn: () => void;
  onUpdateTitle: (title: string) => void;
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
      className={`flex-shrink-0 w-72 bg-muted/40 rounded-xl border transition-colors ${
        isOver ? "border-squadra-doing bg-squadra-doing/5" : "border-border/50"
      }`}
      data-testid={`column-${column.id}`}
    >
      <div className="p-3 border-b border-border/30">
        <div className="flex items-center justify-between">
          {isEditingTitle ? (
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleUpdateTitle}
              onKeyDown={(e) => e.key === "Enter" && handleUpdateTitle()}
              className="h-7 text-sm font-semibold"
              autoFocus
              data-testid={`edit-column-title-${column.id}`}
            />
          ) : (
            <h3
              className="font-semibold text-squadra-dark cursor-pointer hover:text-squadra-doing transition-colors"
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
            <span className="text-xs text-muted-foreground bg-background px-2 py-0.5 rounded-full">
              {column.cards.length}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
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
      </div>

      <div
        ref={setNodeRef}
        className="p-2 space-y-2 min-h-[200px] max-h-[calc(100vh-320px)] overflow-y-auto"
      >
        <SortableContext
          items={column.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <AnimatePresence>
            {column.cards.map((card) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <SortableCard
                  card={card}
                  columnId={column.id}
                  onRemove={() =>
                    removeCard(projectId, boardId, column.id, card.id)
                  }
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </SortableContext>

        {column.cards.length === 0 && !isAddingCard && (
          <div className="h-20 flex items-center justify-center text-xs text-muted-foreground border-2 border-dashed border-border/40 rounded-lg">
            Arraste cards aqui
          </div>
        )}

        {isAddingCard ? (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <Input
              placeholder="Título do card..."
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddCard()}
              autoFocus
              data-testid={`new-card-input-${column.id}`}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleAddCard}
                className="bg-squadra-doing hover:bg-squadra-doing/90 text-squadra-dark"
                data-testid={`confirm-add-card-${column.id}`}
              >
                Adicionar
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsAddingCard(false);
                  setNewCardTitle("");
                }}
              >
                Cancelar
              </Button>
            </div>
          </motion.div>
        ) : (
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-squadra-dark hover:bg-background/50"
            onClick={() => setIsAddingCard(true)}
            data-testid={`add-card-${column.id}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Card
          </Button>
        )}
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
  } = useMockData();
  const project = projects.find((p) => p.id === id);

  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [addColumnOpen, setAddColumnOpen] = useState(false);
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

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

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;
    if (activeData?.type === "card") {
      setActiveCard(activeData.card);
      setActiveColumnId(activeData.columnId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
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
              </div>
            </div>

            <div className="flex items-center gap-3">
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

              {activeBoard && (
                <Dialog open={addColumnOpen} onOpenChange={setAddColumnOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-squadra-dark/20"
                      data-testid="add-column-button"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Nova Coluna
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                      <DialogTitle className="text-squadra-dark">
                        Adicionar Coluna
                      </DialogTitle>
                      <DialogDescription>
                        Crie uma nova coluna para organizar suas tarefas.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Nome da Coluna</Label>
                        <Input
                          placeholder="Ex: Em Revisão"
                          value={newColumnName}
                          onChange={(e) => setNewColumnName(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleAddColumn()
                          }
                          data-testid="new-column-name-input"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleAddColumn}
                        className="bg-squadra-dark hover:bg-squadra-dark/90 text-white"
                        data-testid="confirm-add-column"
                      >
                        Adicionar Coluna
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {activeBoard && (
            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>
                  {format(activeBoard.startDate, "dd MMM yyyy", {
                    locale: ptBR,
                  })}{" "}
                  -{" "}
                  {format(activeBoard.endDate, "dd MMM yyyy", { locale: ptBR })}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-hidden">
          {project.boards.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-20">
              <div className="p-4 bg-squadra-doing/10 rounded-full mb-4">
                <KanbanSquare className="w-12 h-12 text-squadra-doing" />
              </div>
              <h2 className="text-2xl font-bold text-squadra-dark mb-2">
                Nenhum board ainda
              </h2>
              <p className="text-muted-foreground max-w-md text-center mb-8">
                Crie seu primeiro board para começar a organizar as tarefas
                deste projeto.
              </p>
              <Button
                onClick={() => setCreateBoardOpen(true)}
                className="bg-squadra-doing hover:bg-squadra-doing/90 text-squadra-dark font-semibold"
                data-testid="create-first-board"
              >
                <Plus className="w-5 h-5 mr-2" />
                Criar Board
              </Button>
            </div>
          ) : activeBoard ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
            >
              <div className="h-full overflow-x-auto p-6">
                <div className="flex gap-4 h-full">
                  {activeBoard.columns.map((column) => (
                    <DroppableColumn
                      key={column.id}
                      column={column}
                      projectId={project.id}
                      boardId={activeBoard.id}
                      onAddCard={(title) =>
                        addCard(project.id, activeBoard.id, column.id, {
                          title,
                        })
                      }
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
                    />
                  ))}

                  <div className="flex-shrink-0 w-72">
                    <Button
                      variant="outline"
                      className="w-full h-12 border-dashed border-2 border-border/60 text-muted-foreground hover:text-squadra-dark hover:border-squadra-dark/30 hover:bg-muted/20"
                      onClick={() => setAddColumnOpen(true)}
                      data-testid="add-column-inline"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Adicionar Coluna
                    </Button>
                  </div>
                </div>
              </div>
              <DragOverlay>
                {activeCard && <CardOverlay card={activeCard} />}
              </DragOverlay>
            </DndContext>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">
                Selecione um board para visualizar
              </p>
            </div>
          )}
        </div>
      </div>

      <CreateBoardDialog
        open={createBoardOpen}
        onOpenChange={setCreateBoardOpen}
        onCreateBoard={handleCreateBoard}
      />
    </Layout>
  );
}

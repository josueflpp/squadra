import React, { createContext, useContext, useState, ReactNode } from "react";
import projectImage from "@assets/stock_images/abstract_modern_busi_2e1c3028.jpg";

export interface Card {
  id: string;
  title: string;
  description?: string;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
}

export interface Board {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  columns: Column[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  image: string;
  createdAt: Date;
  boards: Board[];
  activeBoardId: string | null;
}

interface MockDataContextType {
  user: { name: string; email: string } | null;
  login: (email: string) => void;
  logout: () => void;
  projects: Project[];
  addProject: (project: Omit<Project, "id" | "createdAt" | "boards" | "activeBoardId">) => void;
  addBoard: (projectId: string, board: Omit<Board, "id" | "columns">) => void;
  setActiveBoard: (projectId: string, boardId: string) => void;
  addColumn: (projectId: string, boardId: string, title: string) => void;
  removeColumn: (projectId: string, boardId: string, columnId: string) => void;
  updateColumnTitle: (projectId: string, boardId: string, columnId: string, title: string) => void;
  addCard: (projectId: string, boardId: string, columnId: string, card: Omit<Card, "id">) => void;
  removeCard: (projectId: string, boardId: string, columnId: string, cardId: string) => void;
  moveCard: (
    projectId: string,
    boardId: string,
    sourceColumnId: string,
    destColumnId: string,
    cardId: string,
    newIndex: number
  ) => void;
  reorderCards: (
    projectId: string,
    boardId: string,
    columnId: string,
    cardId: string,
    newIndex: number
  ) => void;
}

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export function MockDataProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  
  const [projects, setProjects] = useState<Project[]>([
    {
      id: "1",
      name: "PROJETO TESTE",
      description: "Projeto inicial de demonstração",
      image: projectImage,
      createdAt: new Date(),
      boards: [],
      activeBoardId: null,
    }
  ]);

  const login = (email: string) => {
    setUser({ name: "Usuário Squadra", email });
  };

  const logout = () => {
    setUser(null);
  };

  const addProject = (project: Omit<Project, "id" | "createdAt" | "boards" | "activeBoardId">) => {
    const newProject: Project = {
      ...project,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date(),
      boards: [],
      activeBoardId: null,
    };
    setProjects([...projects, newProject]);
  };

  const addBoard = (projectId: string, board: Omit<Board, "id" | "columns">) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        const newBoard: Board = {
          ...board,
          id: Math.random().toString(36).substring(7),
          columns: [
            { id: "col-1", title: "A Fazer", cards: [] },
            { id: "col-2", title: "Em Progresso", cards: [] },
            { id: "col-3", title: "Concluído", cards: [] },
          ],
        };
        return {
          ...project,
          boards: [...project.boards, newBoard],
          activeBoardId: newBoard.id,
        };
      }
      return project;
    }));
  };

  const setActiveBoard = (projectId: string, boardId: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return { ...project, activeBoardId: boardId };
      }
      return project;
    }));
  };

  const addColumn = (projectId: string, boardId: string, title: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              return {
                ...board,
                columns: [...board.columns, {
                  id: Math.random().toString(36).substring(7),
                  title,
                  cards: [],
                }],
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  const removeColumn = (projectId: string, boardId: string, columnId: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              return {
                ...board,
                columns: board.columns.filter(col => col.id !== columnId),
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  const updateColumnTitle = (projectId: string, boardId: string, columnId: string, title: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              return {
                ...board,
                columns: board.columns.map(col => 
                  col.id === columnId ? { ...col, title } : col
                ),
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  const addCard = (projectId: string, boardId: string, columnId: string, card: Omit<Card, "id">) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              return {
                ...board,
                columns: board.columns.map(col => {
                  if (col.id === columnId) {
                    return {
                      ...col,
                      cards: [...col.cards, {
                        ...card,
                        id: Math.random().toString(36).substring(7),
                      }],
                    };
                  }
                  return col;
                }),
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  const removeCard = (projectId: string, boardId: string, columnId: string, cardId: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              return {
                ...board,
                columns: board.columns.map(col => {
                  if (col.id === columnId) {
                    return {
                      ...col,
                      cards: col.cards.filter(card => card.id !== cardId),
                    };
                  }
                  return col;
                }),
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  const moveCard = (
    projectId: string,
    boardId: string,
    sourceColumnId: string,
    destColumnId: string,
    cardId: string,
    newIndex: number
  ) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              const sourceColumn = board.columns.find(col => col.id === sourceColumnId);
              const card = sourceColumn?.cards.find(c => c.id === cardId);
              if (!card) return board;

              return {
                ...board,
                columns: board.columns.map(col => {
                  if (col.id === sourceColumnId) {
                    return {
                      ...col,
                      cards: col.cards.filter(c => c.id !== cardId),
                    };
                  }
                  if (col.id === destColumnId) {
                    const newCards = [...col.cards];
                    newCards.splice(newIndex, 0, card);
                    return {
                      ...col,
                      cards: newCards,
                    };
                  }
                  return col;
                }),
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  const reorderCards = (
    projectId: string,
    boardId: string,
    columnId: string,
    cardId: string,
    newIndex: number
  ) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          boards: project.boards.map(board => {
            if (board.id === boardId) {
              return {
                ...board,
                columns: board.columns.map(col => {
                  if (col.id === columnId) {
                    const cardIndex = col.cards.findIndex(c => c.id === cardId);
                    if (cardIndex === -1) return col;
                    const newCards = [...col.cards];
                    const [movedCard] = newCards.splice(cardIndex, 1);
                    newCards.splice(newIndex, 0, movedCard);
                    return { ...col, cards: newCards };
                  }
                  return col;
                }),
              };
            }
            return board;
          }),
        };
      }
      return project;
    }));
  };

  return (
    <MockDataContext.Provider value={{
      user,
      login,
      logout,
      projects,
      addProject,
      addBoard,
      setActiveBoard,
      addColumn,
      removeColumn,
      updateColumnTitle,
      addCard,
      removeCard,
      moveCard,
      reorderCards,
    }}>
      {children}
    </MockDataContext.Provider>
  );
}

export function useMockData() {
  const context = useContext(MockDataContext);
  if (context === undefined) {
    throw new Error("useMockData must be used within a MockDataProvider");
  }
  return context;
}

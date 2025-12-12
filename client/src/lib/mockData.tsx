import React, { createContext, useContext, useState, ReactNode } from "react";
import projectImage from "@assets/stock_images/abstract_modern_busi_2e1c3028.jpg";

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export const mockUsers: User[] = [
  { id: "1", name: "Admin User", email: "admin@squadra.com", avatar: "AU" },
  { id: "2", name: "Maria Silva", email: "maria@example.com", avatar: "MS" },
  { id: "3", name: "João Santos", email: "joao@example.com", avatar: "JS" },
  { id: "4", name: "Pedro Lima", email: "pedro@example.com", avatar: "PL" }
];

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: Date;
  author: string;
}

export interface Activity {
  id: string;
  text: string;
  createdAt: Date;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  labels: Label[];
  priority: Priority;
  comments: Comment[];
  activityLog: Activity[];
  attachments: Attachment[];
  subtasks: Subtask[];
  assignedMember: string | null; // User ID
  createdAt: Date;
  updatedAt: Date;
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
  members: string[]; // User IDs
}

interface MockDataContextType {
  user: User | null;
  mockUsers: User[];
  login: (email: string) => void;
  logout: () => void;
  projects: Project[];
  addProject: (project: Omit<Project, "id" | "createdAt" | "boards" | "activeBoardId" | "members">) => void;
  addBoard: (projectId: string, board: Omit<Board, "id" | "columns">) => void;
  setActiveBoard: (projectId: string, boardId: string) => void;
  addColumn: (projectId: string, boardId: string, title: string) => void;
  removeColumn: (projectId: string, boardId: string, columnId: string) => void;
  updateColumnTitle: (projectId: string, boardId: string, columnId: string, title: string) => void;
  addCard: (projectId: string, boardId: string, columnId: string, card: Omit<Card, "id" | "createdAt" | "updatedAt" | "labels" | "priority" | "comments" | "activityLog" | "attachments" | "assignedMember" | "subtasks">) => Card;
  updateCard: (projectId: string, boardId: string, columnId: string, cardId: string, updates: Partial<Card>) => void;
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
  addMemberToProject: (projectId: string, userId: string) => void;
  removeMemberFromProject: (projectId: string, userId: string) => void;
  getUserById: (userId: string) => User | undefined;
}

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export function MockDataProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  
  const [projects, setProjects] = useState<Project[]>([
    {
      id: "1",
      name: "PROJETO TESTE",
      description: "Projeto inicial de demonstração",
      image: projectImage,
      createdAt: new Date(),
      boards: [],
      activeBoardId: null,
      members: ["1", "2", "3", "4", "999"], // Allow all mock users access to the demo project
    }
  ]);

  const login = (email: string) => {
    // Find mock user or default to Admin
    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
    } else {
       // Fallback for demo if email not found in mockUsers list, create a temp one or just use Admin
      setUser({ id: "999", name: "Usuário Squadra", email, avatar: "US" });
    }
  };

  const logout = () => {
    setUser(null);
  };

  const getUserById = (userId: string) => {
    return mockUsers.find(u => u.id === userId) || { id: userId, name: "Unknown", email: "", avatar: "??" };
  };

  const addProject = (project: Omit<Project, "id" | "createdAt" | "boards" | "activeBoardId" | "members">) => {
    const newProject: Project = {
      ...project,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date(),
      boards: [],
      activeBoardId: null,
      members: user ? [user.id] : ["1"], // Add creator as member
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

  const addCard = (projectId: string, boardId: string, columnId: string, card: Omit<Card, "id" | "createdAt" | "updatedAt" | "labels" | "priority" | "comments" | "activityLog" | "attachments" | "assignedMember" | "subtasks">) => {
    const newCard: Card = {
      ...card,
      id: Math.random().toString(36).substring(7),
      labels: [],
      priority: 'low',
      comments: [],
      activityLog: [{
        id: Math.random().toString(36).substring(7),
        text: `Card "${card.title}" criado`,
        createdAt: new Date(),
      }],
      attachments: [],
      subtasks: [],
      assignedMember: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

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
                      cards: [...col.cards, newCard],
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
    
    return newCard;
  };

  const updateCard = (projectId: string, boardId: string, columnId: string, cardId: string, updates: Partial<Card>) => {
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
                      cards: col.cards.map(card => {
                        if (card.id === cardId) {
                          // Add activity log for updates
                          const newActivityLog = [...card.activityLog];
                          
                          if (updates.title && updates.title !== card.title) {
                            newActivityLog.unshift({
                              id: Math.random().toString(36).substring(7),
                              text: `Título alterado para "${updates.title}"`,
                              createdAt: new Date(),
                            });
                          }
                          
                          if (updates.description && updates.description !== card.description) {
                            newActivityLog.unshift({
                              id: Math.random().toString(36).substring(7),
                              text: `Descrição atualizada`,
                              createdAt: new Date(),
                            });
                          }
                          
                          if (updates.priority && updates.priority !== card.priority) {
                            newActivityLog.unshift({
                              id: Math.random().toString(36).substring(7),
                              text: `Prioridade alterada para ${updates.priority}`,
                              createdAt: new Date(),
                            });
                          }

                          if (updates.assignedMember !== undefined && updates.assignedMember !== card.assignedMember) {
                            const newMember = updates.assignedMember ? getUserById(updates.assignedMember) : null;
                            const text = newMember 
                              ? `${newMember.name} foi atribuído a este card` 
                              : `Membro removido do card`;
                            
                            newActivityLog.unshift({
                              id: Math.random().toString(36).substring(7),
                              text,
                              createdAt: new Date(),
                            });
                          }
                          
                          return {
                            ...card,
                            ...updates,
                            activityLog: updates.activityLog || newActivityLog,
                            updatedAt: new Date(),
                          };
                        }
                        return card;
                      }),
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

  const addMemberToProject = (projectId: string, userId: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        if (project.members.includes(userId)) return project;
        return {
          ...project,
          members: [...project.members, userId]
        };
      }
      return project;
    }));
  };

  const removeMemberFromProject = (projectId: string, userId: string) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          members: project.members.filter(id => id !== userId)
        };
      }
      return project;
    }));
  };

  return (
    <MockDataContext.Provider value={{
      user,
      mockUsers,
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
      updateCard,
      removeCard,
      moveCard,
      reorderCards,
      addMemberToProject,
      removeMemberFromProject,
      getUserById,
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

import React, { createContext, useContext, useState, ReactNode } from "react";
import projectImage from "@assets/stock_images/abstract_modern_busi_2e1c3028.jpg";

export interface Project {
  id: string;
  name: string;
  description: string;
  image: string;
  createdAt: Date;
}

interface MockDataContextType {
  user: { name: string; email: string } | null;
  login: (email: string) => void;
  logout: () => void;
  projects: Project[];
  addProject: (project: Omit<Project, "id" | "createdAt">) => void;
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
    }
  ]);

  const login = (email: string) => {
    setUser({ name: "Usuário Squadra", email });
  };

  const logout = () => {
    setUser(null);
  };

  const addProject = (project: Omit<Project, "id" | "createdAt">) => {
    const newProject = {
      ...project,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date(),
    };
    setProjects([...projects, newProject]);
  };

  return (
    <MockDataContext.Provider value={{ user, login, logout, projects, addProject }}>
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

import { Layout } from "@/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { useMockData } from "@/lib/mockData";
import { ArrowLeft, KanbanSquare } from "lucide-react";

export default function BoardsPage() {
  const { id } = useParams();
  const { projects } = useMockData();
  const project = projects.find(p => p.id === id);

  if (!project) {
    return (
      <Layout showLogin={false}>
        <div className="container mx-auto py-20 px-4 text-center">
          <h1 className="text-2xl font-bold text-squadra-dark mb-4">Projeto não encontrado</h1>
          <Link href="/projects">
            <Button variant="outline">Voltar para Projetos</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showLogin={false}>
      <div className="container mx-auto py-8 px-4 md:px-6">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/projects">
            <Button variant="ghost" size="icon" className="hover:bg-squadra-dark/5">
              <ArrowLeft className="w-5 h-5 text-squadra-dark" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-squadra-dark">{project.name}</h1>
            <p className="text-muted-foreground">{project.description}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-xl bg-muted/20">
          <div className="p-4 bg-squadra-doing/10 rounded-full mb-4">
            <KanbanSquare className="w-12 h-12 text-squadra-doing" />
          </div>
          <h2 className="text-2xl font-bold text-squadra-dark mb-2">Página de Boards em breve</h2>
          <p className="text-muted-foreground max-w-md text-center mb-8">
            A funcionalidade de Kanban e gestão de tarefas será implementada na próxima etapa do desenvolvimento.
          </p>
          <Link href="/projects">
            <Button variant="outline" className="border-squadra-dark/20 text-squadra-dark hover:bg-squadra-dark/5">
              Voltar para Projetos
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}

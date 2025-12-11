import { Layout } from "@/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CheckCircle2, Kanban, Layout as LayoutIcon, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { FullLogo } from "@/components/Logo";

export default function LandingPage() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32 lg:py-40">
        <div className="container px-4 md:px-6 mx-auto relative z-10">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              <FullLogo className="mb-8" />
              <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-squadra-dark mb-4">
                Organize seu trabalho, <br />
                <span className="text-squadra-doing">libere seu potencial.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-[600px] mx-auto leading-relaxed">
                O SQUADRA é um gerenciador de tarefas moderno baseado em Kanban, projetado para equipes de alta performance. 
                Visualize o progresso, acompanhe tarefas e realize mais.
              </p>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
            >
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto bg-squadra-dark hover:bg-squadra-dark/90 text-white shadow-lg shadow-squadra-dark/20 text-md px-8 py-6 h-auto">
                  Começar Agora
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-md px-8 py-6 h-auto border-squadra-dark/20 text-squadra-dark hover:bg-squadra-dark/5">
                Saiba Mais
              </Button>
            </motion.div>
          </div>
        </div>
        
        {/* Abstract Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-squadra-doing/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-squadra-todo/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      </section>

      {/* Features Overview */}
      <section className="py-20 bg-white border-y border-border/50">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-squadra-dark mb-4">Por que usar o SQUADRA?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Feito para velocidade e clareza. Foque no que importa com uma ferramenta que não te atrapalha.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Kanban className="w-8 h-8 text-squadra-doing" />}
              title="Quadros Visuais"
              description="Visualize seu fluxo de trabalho com quadros Kanban intuitivos que mantêm todos alinhados."
            />
            <FeatureCard 
              icon={<Zap className="w-8 h-8 text-squadra-todo" />}
              title="Ultra Rápido"
              description="Feito para performance. Arraste, solte e atualize tarefas instantaneamente sem atrasos."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-8 h-8 text-squadra-done" />}
              title="Acompanhe o Progresso"
              description="Indicadores claros do que está feito, em andamento e o que vem a seguir."
            />
          </div>
        </div>
      </section>

      {/* Value Proposition / CTA */}
      <section className="py-20 bg-squadra-dark text-white">
        <div className="container px-4 md:px-6 mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Pronto para organizar sua equipe?</h2>
          <p className="text-white/80 max-w-2xl mx-auto mb-10 text-lg">
            Junte-se a milhares de equipes que usam o SQUADRA para entregar projetos no prazo e com eficiência.
          </p>
          <Link href="/login">
            <Button size="lg" className="bg-squadra-doing hover:bg-squadra-doing/90 text-squadra-dark font-bold text-md px-10 py-7 h-auto shadow-xl">
              Comece Grátis
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-2xl bg-background border border-border/50 hover:border-squadra-doing/50 transition-colors hover:shadow-lg hover:shadow-squadra-doing/5 group">
      <div className="mb-4 p-3 bg-muted/50 w-fit rounded-xl group-hover:bg-white transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-squadra-dark mb-2">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}

import { useState } from "react";
import { Layout } from "@/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useLocation } from "wouter";
import { useMockData } from "@/lib/mockData";
import { Plus, FolderOpen, Image as ImageIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const projectSchema = z.object({
  name: z.string().min(3, { message: "O nome do projeto deve ter pelo menos 3 caracteres" }),
  description: z.string().min(5, { message: "A descrição deve ter pelo menos 5 caracteres" }),
});

export default function ProjectsPage() {
  const { projects, addProject } = useMockData();
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  const form = useForm<z.infer<typeof projectSchema>>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Placeholder image for new projects since we don't have real upload
  const placeholderImage = "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=1000";

  function onSubmit(values: z.infer<typeof projectSchema>) {
    addProject({
      name: values.name,
      description: values.description,
      image: placeholderImage
    });
    setOpen(false);
    form.reset();
  }

  return (
    <Layout showLogin={false}>
      <div className="container mx-auto py-8 px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-squadra-dark">Meus Projetos</h1>
            <p className="text-muted-foreground">Gerencie seus projetos e acompanhe o progresso.</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-squadra-doing hover:bg-squadra-doing/90 text-squadra-dark font-semibold shadow-md">
                <Plus className="w-5 h-5 mr-2" />
                Novo Projeto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-squadra-dark">Criar Novo Projeto</DialogTitle>
                <DialogDescription>
                  Preencha os detalhes abaixo para começar um novo projeto.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Projeto</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Lançamento Site 2.0" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descrição Curta</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Descreva o objetivo deste projeto..." className="resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-2">
                    <Label>Imagem de Capa</Label>
                    <div className="h-32 w-full rounded-md border-2 border-dashed border-muted-foreground/25 flex flex-col items-center justify-center text-muted-foreground bg-muted/10 cursor-not-allowed">
                      <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                      <span className="text-xs">Upload desabilitado (Demo)</span>
                      <span className="text-[10px] opacity-70">Será usada uma imagem padrão</span>
                    </div>
                  </div>

                  <DialogFooter className="pt-4">
                    <Button type="submit" className="w-full bg-squadra-dark hover:bg-squadra-dark/90 text-white">Criar Projeto</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Link href={`/projects/${project.id}/boards`}>
                <Card className="overflow-hidden hover:shadow-lg hover:shadow-squadra-dark/10 transition-all duration-300 border-border/60 group cursor-pointer h-full flex flex-col">
                  <div className="h-48 w-full overflow-hidden relative">
                    <div className="absolute inset-0 bg-squadra-dark/0 group-hover:bg-squadra-dark/5 transition-colors z-10" />
                    <img 
                      src={project.image} 
                      alt={project.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <CardHeader>
                    <CardTitle className="text-xl text-squadra-dark group-hover:text-squadra-doing transition-colors">{project.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {project.description}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="mt-auto border-t border-border/30 pt-4">
                    <Button variant="ghost" className="w-full text-squadra-dark group-hover:bg-squadra-dark/5 justify-between">
                      Abrir Projeto
                      <FolderOpen className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

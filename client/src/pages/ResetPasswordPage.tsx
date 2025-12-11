import { Layout } from "@/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft } from "lucide-react";

const resetSchema = z.object({
  email: z.string().email({ message: "Por favor, insira um e-mail válido" }),
});

export default function ResetPasswordPage() {
  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      email: "",
    },
  });

  function onSubmit(values: z.infer<typeof resetSchema>) {
    console.log(values);
    // No logic yet
  }

  return (
    <Layout showLogin={true}>
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center py-12 px-4">
        <div className="w-full max-w-md space-y-8">
          <Card className="border-border/50 shadow-xl shadow-squadra-dark/5">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center text-squadra-dark">Redefinir Senha</CardTitle>
              <CardDescription className="text-center">
                Insira seu endereço de e-mail e enviaremos um link para redefinir sua senha.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>E-mail</FormLabel>
                        <FormControl>
                          <Input placeholder="nome@empresa.com" {...field} className="h-11" data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full bg-squadra-dark hover:bg-squadra-dark/90 text-white h-11 text-md font-medium" data-testid="button-reset">
                    Enviar Link de Redefinição
                  </Button>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Link href="/login">
                <Button variant="link" className="text-muted-foreground hover:text-squadra-dark flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Voltar para o login
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

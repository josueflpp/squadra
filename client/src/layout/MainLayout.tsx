import { Link, useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  showLogin?: boolean;
}

export function Navbar({ showLogin = true }: NavbarProps) {
  const [location] = useLocation();
  const isLoginPage = location === "/login";

  return (
    <nav className="w-full h-16 border-b border-border/50 bg-white/50 backdrop-blur-md fixed top-0 left-0 z-50">
      <div className="container mx-auto h-full flex items-center justify-between px-4 md:px-6">
        <Logo />
        
        {showLogin && !isLoginPage && (
          <Link href="/login">
            <Button variant="outline" className="font-semibold text-squadra-dark border-squadra-dark/20 hover:bg-squadra-dark/5">
              Entrar
            </Button>
          </Link>
        )}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="w-full py-8 border-t border-border bg-white text-sm text-muted-foreground">
      <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-squadra-dark">SQUADRA</span>
          <span>© 2025</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-squadra-dark transition-colors">Privacidade</a>
          <a href="#" className="hover:text-squadra-dark transition-colors">Termos</a>
          <a href="#" className="hover:text-squadra-dark transition-colors">Contato</a>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children, showLogin = true }: { children: React.ReactNode; showLogin?: boolean }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar showLogin={showLogin} />
      <main className="flex-1 pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}

import { Link } from "wouter";
import logoImage from "@assets/squadra_2_1765495068200.jpg";

export function Logo({ className = "", textClassName = "" }: { className?: string, textClassName?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-3 hover:opacity-90 transition-opacity ${className}`}>
      <div className="h-10 w-auto aspect-square overflow-hidden rounded-md">
        <img 
          src={logoImage} 
          alt="SQUADRA" 
          className="h-full w-full object-cover"
        />
      </div>
      <span className={`text-2xl font-bold tracking-tight text-squadra-dark ${textClassName}`}>
        squadra
      </span>
    </Link>
  );
}

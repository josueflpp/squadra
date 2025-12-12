import { Link } from "wouter";
import iconOnly from "@assets/squadra_logo_1765497275679.png";
import fullLogo from "@assets/squadra_2_1765497275678.jpg";

export function HeaderLogo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center hover:opacity-90 transition-opacity ${className}`}>
      <img 
        src={iconOnly} 
        alt="SQUADRA" 
        className="h-12 w-auto"
      />
    </Link>
  );
}

export function FullLogo({ className = "" }: { className?: string }) {
  return (
    <img 
      src={fullLogo} 
      alt="SQUADRA" 
      className={`h-16 md:h-20 w-auto ${className}`}
    />
  );
}

export function Logo({ className = "", textClassName = "" }: { className?: string, textClassName?: string }) {
  return <HeaderLogo className={className} />;
}

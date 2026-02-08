import { Link } from "wouter";
import { CyberButton } from "@/components/CyberButton";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground">
      <div className="max-w-md w-full p-8 bg-card border border-border rounded-lg shadow-2xl text-center space-y-6">
        <div className="flex justify-center">
          <AlertTriangle className="w-24 h-24 text-destructive animate-pulse" />
        </div>
        
        <h1 className="text-6xl font-cyber font-bold text-primary glitch-effect" data-text="404">
          404
        </h1>
        
        <p className="text-xl font-mono text-muted-foreground">
          SIGNAL LOST. SECTOR NOT FOUND.
        </p>

        <div className="pt-4">
          <Link href="/" className="inline-block w-full">
            <CyberButton variant="outline" className="w-full">
              RETURN TO BASE
            </CyberButton>
          </Link>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "destructive" | "outline";
  size?: "sm" | "md" | "lg" | "xl";
  loading?: boolean;
}

export const CyberButton = React.forwardRef<HTMLButtonElement, CyberButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, ...props }, ref) => {
    const baseStyles = "relative font-cyber uppercase font-bold tracking-wider transition-all duration-200 outline-none select-none disabled:opacity-50 disabled:cursor-not-allowed cyber-clip";
    
    const variants = {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] border-none",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 hover:shadow-[0_0_20px_rgba(255,0,153,0.5)] border-none",
      destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:shadow-[0_0_20px_rgba(255,0,0,0.5)] border-none",
      outline: "bg-transparent border-2 border-primary text-primary hover:bg-primary/10 hover:shadow-[0_0_15px_rgba(0,243,255,0.3)]",
    };

    const sizes = {
      sm: "px-4 py-2 text-xs",
      md: "px-6 py-3 text-sm",
      lg: "px-8 py-4 text-base",
      xl: "px-12 py-6 text-xl",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.02, x: -2 }}
        whileTap={{ scale: 0.98 }}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="animate-spin text-xl">⟳</span> INITIALIZING...
          </span>
        ) : (
          children
        )}
        
        {/* Decorative corner accent */}
        <div className="absolute bottom-0 right-0 w-3 h-3 bg-white/30 clip-polygon" />
      </motion.button>
    );
  }
);
CyberButton.displayName = "CyberButton";

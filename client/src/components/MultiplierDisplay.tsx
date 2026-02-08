import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface MultiplierDisplayProps {
  value: number;
  phase: "waiting" | "uploading" | "crashed";
  timeLeft?: number;
}

export function MultiplierDisplay({ value, phase, timeLeft }: MultiplierDisplayProps) {
  const isCrashed = phase === "crashed";
  const isHigh = value > 5.0 && !isCrashed;
  
  // Format to 2 decimal places always
  const formattedValue = value.toFixed(2) + "x";
  
  // Shake intensity increases with value
  const shakeIntensity = Math.min((value - 1) * 2, 10);

  return (
    <div className="relative w-full h-[400px] flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-primary/20 bg-black/40 backdrop-blur-sm shadow-[0_0_50px_rgba(0,0,0,0.5)]">
      {/* Background Grid Animation */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px] [transform-origin:center] animate-[spin_60s_linear_infinite]" />
      </div>

      <AnimatePresence mode="wait">
        {phase === "waiting" ? (
          <motion.div
            key="waiting"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            className="text-center z-10"
          >
            <h2 className="text-2xl font-cyber text-muted-foreground mb-4">SYSTEM REBOOT IN</h2>
            <div className="text-6xl font-mono text-primary animate-pulse">
              {((timeLeft || 0) / 1000).toFixed(1)}s
            </div>
            <p className="mt-4 text-sm text-primary/60 font-mono">WAITING FOR PLAYERS...</p>
          </motion.div>
        ) : (
          <motion.div
            key="active"
            className="z-10 text-center"
            animate={
              isHigh 
                ? { 
                    x: [0, -shakeIntensity, shakeIntensity, -shakeIntensity, 0],
                    y: [0, shakeIntensity, -shakeIntensity, shakeIntensity, 0]
                  } 
                : {}
            }
            transition={{ duration: 0.2, repeat: Infinity }}
          >
            {isCrashed && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-destructive font-cyber text-4xl mb-2 tracking-[0.5em] font-bold"
              >
                CRASHED
              </motion.div>
            )}
            
            <h1
              className={cn(
                "text-8xl md:text-9xl font-bold font-mono tracking-tighter tabular-nums transition-colors duration-100",
                isCrashed ? "text-destructive text-glow-lg glitch-effect" : 
                value > 10 ? "text-accent text-glow" : 
                value > 2 ? "text-secondary text-glow" : 
                "text-primary"
              )}
              data-text={formattedValue}
            >
              {formattedValue}
            </h1>
            
            {!isCrashed && (
              <p className="mt-4 text-lg font-cyber text-muted-foreground tracking-widest animate-pulse">
                UPLOADING DATA...
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-primary/50 rounded-tl-3xl" />
      <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-primary/50 rounded-tr-3xl" />
      <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-primary/50 rounded-bl-3xl" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-primary/50 rounded-br-3xl" />
    </div>
  );
}

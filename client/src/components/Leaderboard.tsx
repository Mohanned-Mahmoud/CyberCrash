import { motion, AnimatePresence } from "framer-motion";
import { User, Trophy, Skull, Wifi } from "lucide-react";
import { type PlayerState } from "@shared/schema";
import { cn } from "@/lib/utils";

interface LeaderboardProps {
  players: PlayerState[];
  currentUserId?: number;
}

export function Leaderboard({ players, currentUserId }: LeaderboardProps) {
  // Sort: Playing first, then cashed out (highest first), then crashed
  const sortedPlayers = [...players].sort((a, b) => {
    if (a.status === "playing" && b.status !== "playing") return -1;
    if (a.status !== "playing" && b.status === "playing") return 1;
    if (a.status === "cashed_out" && b.status === "cashed_out") {
      return (b.profit || 0) - (a.profit || 0);
    }
    return 0;
  });

  return (
    <div className="w-full h-full bg-card/30 backdrop-blur-md border-l border-white/10 flex flex-col">
      <div className="p-6 border-b border-white/10 bg-black/20">
        <h3 className="flex items-center gap-2 text-xl font-cyber text-primary tracking-wider">
          <Wifi className="w-5 h-5 animate-pulse" />
          ACTIVE NODES ({players.length}/8)
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <AnimatePresence initial={false}>
          {sortedPlayers.map((player) => (
            <motion.div
              key={player.userId}
              layout
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={cn(
                "relative overflow-hidden rounded-lg p-3 border transition-all duration-300",
                player.userId === currentUserId ? "border-primary/50 bg-primary/5" : "border-white/5 bg-white/5",
                player.status === "crashed" && "opacity-50 border-destructive/30 grayscale"
              )}
            >
              <div className="flex justify-between items-center relative z-10">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded bg-black/50 flex items-center justify-center font-bold text-sm",
                    player.status === "playing" ? "text-primary border border-primary/30" :
                    player.status === "cashed_out" ? "text-accent border border-accent/30" :
                    "text-destructive border border-destructive/30"
                  )}>
                    {player.status === "playing" && <span className="animate-spin duration-3000">⟳</span>}
                    {player.status === "cashed_out" && <Trophy size={14} />}
                    {player.status === "crashed" && <Skull size={14} />}
                  </div>
                  <div>
                    <div className="font-mono font-bold text-sm text-white/90">
                      {player.username} {player.userId === currentUserId && "(YOU)"}
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">
                      BET: {player.betAmount.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  {player.status === "playing" && (
                    <span className="text-xs text-primary font-mono animate-pulse">UPLOADING...</span>
                  )}
                  {player.status === "cashed_out" && (
                    <>
                      <div className="text-accent font-bold font-mono">
                        +{player.profit?.toFixed(2)}
                      </div>
                      <div className="text-xs text-accent/70 bg-accent/10 px-1.5 py-0.5 rounded">
                        @{player.cashOutMultiplier}x
                      </div>
                    </>
                  )}
                  {player.status === "crashed" && (
                    <span className="text-xs text-destructive font-mono uppercase tracking-wider">Failed</span>
                  )}
                </div>
              </div>

              {/* Progress Bar background for playing state */}
              {player.status === "playing" && (
                <motion.div 
                  className="absolute bottom-0 left-0 h-0.5 bg-primary/50"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {players.length === 0 && (
          <div className="text-center py-10 text-muted-foreground font-mono text-sm opacity-50">
            NO ACTIVE CONNECTIONS
          </div>
        )}
      </div>
    </div>
  );
}

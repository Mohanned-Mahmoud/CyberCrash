import { useEffect, useState } from "react";
import { useGameSocket } from "@/hooks/use-game-socket";
import { useUser, useCreateUser } from "@/hooks/use-users";
import { CyberButton } from "@/components/CyberButton";
import { MultiplierDisplay } from "@/components/MultiplierDisplay";
import { Leaderboard } from "@/components/Leaderboard";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Zap, ShieldCheck, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function GameRoom() {
  // Temporary: In a real app this would be persistent auth
  const [localUserId, setLocalUserId] = useState<number | undefined>(undefined);
  const [username, setUsername] = useState("");
  const [betAmount, setBetAmount] = useState("100");
  const [hasJoinedCurrentRound, setHasJoinedCurrentRound] = useState(false);
  
  const { data: user, refetch: refetchUser } = useUser(localUserId);
  const createUser = useCreateUser();
  
  const { 
    connected, 
    gameState, 
    players, 
    joinGame, 
    disconnectGame 
  } = useGameSocket(localUserId);

  const currentPlayer = players.find(p => p.userId === localUserId);
  const isPlaying = currentPlayer?.status === "playing";
  const hasCashedOut = currentPlayer?.status === "cashed_out";
  const hasCrashed = currentPlayer?.status === "crashed";

  // Reset join state when game goes back to waiting
  useEffect(() => {
    if (gameState.phase === "waiting") {
      setHasJoinedCurrentRound(false);
    }
  }, [gameState.phase]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    try {
      const newUser = await createUser.mutateAsync({ username, balance: "1000" });
      setLocalUserId(newUser.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoin = () => {
    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0) return;
    
    joinGame(amount, user?.username || "Player");
    setHasJoinedCurrentRound(true);
  };

  // Login Screen
  if (!localUserId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card/10 border-primary/20 backdrop-blur-lg p-8 cyber-clip">
          <h1 className="text-4xl font-cyber text-primary mb-2 text-center text-glow">CYBER<span className="text-white">CRASH</span></h1>
          <p className="text-center text-muted-foreground font-mono mb-8 text-sm">ENTER THE NEON NETWORK</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-mono text-primary uppercase">Identity</label>
              <Input 
                autoFocus
                placeholder="ENTER USERNAME" 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                className="bg-black/40 border-primary/30 text-white font-mono h-12 text-lg focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <CyberButton type="submit" className="w-full" loading={createUser.isPending}>
              INITIALIZE UPLINK
            </CyberButton>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden">
      {/* Main Game Area */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="p-4 md:p-6 flex justify-between items-center z-10 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500 shadow-[0_0_10px_#0f0]' : 'bg-red-500'} animate-pulse`} />
            <span className="font-mono text-xs text-muted-foreground tracking-widest">
              {connected ? "SYSTEM ONLINE" : "RECONNECTING..."}
            </span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-xs font-mono text-muted-foreground uppercase">Balance</div>
              <div className="text-xl font-cyber text-primary">
                {user?.balance || "0.00"} <span className="text-xs">CR</span>
              </div>
            </div>
          </div>
        </header>

        {/* Game Canvas */}
        <div className="flex-1 p-4 md:p-8 flex flex-col items-center justify-center relative">
          <div className="w-full max-w-4xl relative z-10">
            <MultiplierDisplay 
              value={gameState.multiplier} 
              phase={gameState.phase} 
              timeLeft={gameState.timeLeft}
            />

            {/* Action Area */}
            <div className="mt-8 flex justify-center">
              <AnimatePresence mode="wait">
                {gameState.phase === "waiting" ? (
                  !hasJoinedCurrentRound ? (
                    <motion.div 
                      key="bet-controls"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex gap-4 items-end w-full max-w-lg"
                    >
                      <div className="flex-1 space-y-2">
                        <label className="text-xs font-mono text-muted-foreground uppercase pl-1">Wager Amount</label>
                        <div className="relative">
                          <Input 
                            type="number" 
                            value={betAmount} 
                            onChange={e => setBetAmount(e.target.value)}
                            className="bg-black/40 border-white/10 h-14 text-xl font-mono text-center pr-12 focus:border-primary/50"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground">CR</span>
                        </div>
                      </div>
                      <CyberButton 
                        size="xl" 
                        onClick={handleJoin}
                        className="flex-1 h-14"
                      >
                        JOIN ROUND
                      </CyberButton>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="joined-msg"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-primary/10 border border-primary/30 px-8 py-4 rounded text-primary font-mono flex items-center gap-3"
                    >
                      <ShieldCheck className="w-5 h-5" />
                      SYSTEM LOCKED - WAITING FOR START
                    </motion.div>
                  )
                ) : (
                  // Game Active or Crashed
                  gameState.phase === "crashed" ? (
                    <motion.div 
                      key="crashed-state"
                      className="flex flex-col items-center gap-2"
                    >
                      <CyberButton disabled variant="destructive" size="xl" className="w-64 opacity-50">
                        SYSTEM FAILURE
                      </CyberButton>
                      <span className="text-xs font-mono text-destructive">CRITICAL ERROR AT {gameState.multiplier.toFixed(2)}x</span>
                    </motion.div>
                  ) : (
                    // Game is running (uploading)
                    isPlaying ? (
                      <CyberButton 
                        key="disconnect-btn"
                        variant="secondary" 
                        size="xl" 
                        className="w-80 h-20 text-2xl animate-pulse shadow-[0_0_30px_rgba(255,0,153,0.3)]"
                        onClick={disconnectGame}
                      >
                        <span className="flex flex-col items-center leading-none">
                          <span>DISCONNECT</span>
                          <span className="text-xs opacity-70 mt-1">
                            +{((parseFloat(betAmount) * gameState.multiplier) - parseFloat(betAmount)).toFixed(2)} CR PROFIT
                          </span>
                        </span>
                      </CyberButton>
                    ) : hasCashedOut ? (
                      <div className="bg-accent/10 border border-accent/30 px-8 py-4 rounded text-accent font-mono flex flex-col items-center">
                        <div className="flex items-center gap-2 text-lg font-bold">
                          <Zap className="w-5 h-5" />
                          DATA SECURED
                        </div>
                        <div className="text-sm opacity-80 mt-1">
                          You won {(currentPlayer?.profit || 0).toFixed(2)} CR
                        </div>
                      </div>
                    ) : (
                      // Spectating
                      <div className="bg-white/5 border border-white/10 px-8 py-4 rounded text-muted-foreground font-mono flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        SPECTATING MODE
                      </div>
                    )
                  )
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Sidebar - Desktop: Right side, Mobile: Bottom (could be sheet) */}
      <aside className="w-full md:w-80 h-[300px] md:h-screen border-t md:border-t-0 md:border-l border-white/10 relative z-20">
        <Leaderboard players={players} currentUserId={localUserId} />
      </aside>
    </div>
  );
}

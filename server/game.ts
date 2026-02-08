import { Server, Socket } from "socket.io";
import { IStorage } from "./storage";
import { GamePhase, GameState, PlayerState } from "@shared/schema";

export class GameEngine {
  private io: Server;
  private storage: IStorage;
  
  private phase: GamePhase = "waiting";
  private multiplier: number = 1.00;
  private crashPoint: number = 1.00;
  private startTime: number | null = null;
  private gameId: number | null = null;

  // Active players in the current round
  private players: Map<string, PlayerState> = new Map(); // socketId -> PlayerState

  constructor(io: Server, storage: IStorage) {
    this.io = io;
    this.storage = storage;
    this.setupSockets();
  }

  private setupSockets() {
    this.io.on("connection", (socket: Socket) => {
      console.log("New client connected:", socket.id);

      socket.on("join_game", (data: { username: string, betAmount: number }) => {
        // Simplified: In a real app, we'd verify userId from session
        // For MVP, we create a temporary player state
        if (this.phase !== "waiting") {
          socket.emit("error", { message: "Game already started" });
          return;
        }

        const player: PlayerState = {
          userId: Math.floor(Math.random() * 10000), // Temp ID
          username: data.username || "Guest",
          betAmount: data.betAmount || 100,
          status: "playing"
        };

        this.players.set(socket.id, player);
        this.broadcastPlayers();
      });

      socket.on("cash_out", () => {
        const player = this.players.get(socket.id);
        if (player && player.status === "playing" && this.phase === "uploading") {
          player.status = "cashed_out";
          player.cashOutMultiplier = this.multiplier;
          player.profit = player.betAmount * this.multiplier;
          
          this.broadcastPlayers();
          socket.emit("cashed_out_success", { 
            multiplier: this.multiplier, 
            profit: player.profit 
          });
        }
      });

      socket.on("disconnect", () => {
        this.players.delete(socket.id);
        this.broadcastPlayers();
      });
    });
  }

  public start() {
    this.startWaitingPhase();
  }

  private broadcastState() {
    const state: GameState = {
      phase: this.phase,
      multiplier: this.multiplier,
      startTime: this.startTime,
      crashPoint: null, // Don't reveal!
      timeLeft: this.phase === "waiting" && this.startTime 
        ? Math.max(0, 5000 - (Date.now() - this.startTime)) 
        : 0
    };
    this.io.emit("game_state", state);
  }

  private broadcastPlayers() {
    this.io.emit("player_update", Array.from(this.players.values()));
  }

  private startWaitingPhase() {
    this.phase = "waiting";
    this.multiplier = 1.00;
    this.startTime = Date.now();
    this.gameId = null;
    
    // Reset players for new round (or keep them if auto-betting, but for now clear/reset status)
    // For MVP, we'll keep connected players but mark them as 'playing' if they joined? 
    // Actually, players usually "bet" during waiting. 
    // Simplified: Players join during waiting.
    
    // Reset existing players status
    for (const [id, player] of this.players) {
        player.status = "playing";
        player.cashOutMultiplier = undefined;
        player.profit = undefined;
    }
    this.broadcastPlayers();

    const interval = setInterval(() => {
      const elapsed = Date.now() - (this.startTime || 0);
      if (elapsed >= 5000) {
        clearInterval(interval);
        this.startUploadPhase();
      } else {
        this.broadcastState();
      }
    }, 100);
  }

  private async startUploadPhase() {
    this.phase = "uploading";
    this.startTime = Date.now();
    this.multiplier = 1.00;
    
    // Generate Crash Point: 0.99 / (1 - Math.random())
    // 1% chance of instant crash (1.00x)
    this.crashPoint = Math.max(1.00, 0.99 / (1 - Math.random()));
    console.log(`New Game Started! Crash Point: ${this.crashPoint.toFixed(2)}x`);

    // Persist game to DB
    try {
      const game = await this.storage.createGame({
        crashPoint: this.crashPoint.toString(),
      });
      this.gameId = game.id;
    } catch (e) {
      console.error("Failed to create game in DB:", e);
    }

    const interval = setInterval(() => {
      if (this.phase !== "uploading") {
        clearInterval(interval);
        return;
      }

      // Exponential growth logic
      const elapsed = (Date.now() - (this.startTime || 0)) / 1000; // seconds
      // Formula: E(t) = 1.00 * e^(0.06 * t) - roughly common in crash games
      // Or simpler: Multiplier += speed * dt
      // Let's use a standard continuous growth
      this.multiplier = Math.pow(Math.E, 0.06 * elapsed);

      if (this.multiplier >= this.crashPoint) {
        this.multiplier = this.crashPoint;
        this.crash();
        clearInterval(interval);
      } else {
        this.broadcastState();
      }
    }, 100);
  }

  private crash() {
    this.phase = "crashed";
    this.broadcastState();
    this.io.emit("crash", { crashPoint: this.crashPoint });

    // Mark remaining players as crashed
    for (const [id, player] of this.players) {
      if (player.status === "playing") {
        player.status = "crashed";
      }
    }
    this.broadcastPlayers();

    // Save game end state
    if (this.gameId) {
      this.storage.updateGameCrashPoint(this.gameId, this.crashPoint.toString());
    }

    // Restart after delay
    setTimeout(() => {
      this.startWaitingPhase();
    }, 3000); // 3s cooldown after crash
  }
}

import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { type GamePhase, type GameState, type PlayerState } from "@shared/schema";
import { ws } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Types for socket data based on schema (simplified for frontend use)
// In a real app, these would be strictly inferred from shared/schema
interface JoinGamePayload {
  userId: number;
  betAmount: number;
  username: string; // Adding username to payload for simplicity in this demo
}

export function useGameSocket(userId?: number) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    phase: "waiting",
    multiplier: 1.0,
    startTime: null,
    crashPoint: null,
    timeLeft: 5000,
  });
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Connect to the server
    const socketInstance = io(window.location.host, {
      path: "/socket.io",
      transports: ["websocket"], // Force websocket
    });

    socketInstance.on("connect", () => {
      console.log("Connected to Game Server");
      setConnected(true);
    });

    socketInstance.on("disconnect", () => {
      console.log("Disconnected from Game Server");
      setConnected(false);
    });

    // Game State Updates
    socketInstance.on(ws.server.GAME_STATE, (state: GameState) => {
      setGameState(state);
    });

    socketInstance.on(ws.server.PLAYER_UPDATE, (updatedPlayers: PlayerState[]) => {
      setPlayers(updatedPlayers);
    });

    socketInstance.on(ws.server.CRASH, (data: { crashPoint: number }) => {
      // Handled by state update mostly, but can trigger FX here
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinGame = (amount: number, username: string) => {
    if (!socket || !userId) return;
    const payload: JoinGamePayload = { userId, betAmount: amount, username };
    socket.emit(ws.client.JOIN_GAME, payload);
    toast({
      title: "SYSTEM UPLINK ESTABLISHED",
      description: `Bet placed: ${amount} credits`,
      className: "border-primary text-primary font-mono",
    });
  };

  const disconnectGame = () => {
    if (!socket || !userId) return;
    socket.emit(ws.client.DISCONNECT_GAME, { userId });
  };

  return {
    socket,
    connected,
    gameState,
    players,
    joinGame,
    disconnectGame,
  };
}

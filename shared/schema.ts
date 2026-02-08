import { pgTable, text, serial, numeric, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  balance: numeric("balance").default("1000").notNull(), // Starting balance
  isGuest: boolean("is_guest").default(true),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  crashPoint: numeric("crash_point").notNull(),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
});

export const bets = pgTable("bets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  gameId: integer("game_id").notNull(),
  amount: numeric("amount").notNull(),
  cashOutMultiplier: numeric("cash_out_multiplier"), // Null if crashed
  profit: numeric("profit"), // Null if crashed
  cashedOutAt: timestamp("cashed_out_at"),
});

// === SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertGameSchema = createInsertSchema(games).omit({ id: true, startTime: true, endTime: true });
export const insertBetSchema = createInsertSchema(bets).omit({ id: true, cashOutMultiplier: true, profit: true, cashedOutAt: true });

// === EXPLICIT TYPES ===
export type User = typeof users.$inferSelect;
export type Game = typeof games.$inferSelect;
export type Bet = typeof bets.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertBet = z.infer<typeof insertBetSchema>;

// === GAME STATE TYPES (For Socket.io) ===
export type GamePhase = "waiting" | "uploading" | "crashed";

export interface GameState {
  phase: GamePhase;
  multiplier: number;
  startTime: number | null; // Timestamp for sync
  crashPoint: number | null; // Hidden from client until crash? (Or sent as null)
  timeLeft: number; // For waiting phase
}

export interface PlayerState {
  userId: number;
  username: string;
  betAmount: number;
  status: "playing" | "cashed_out" | "crashed";
  cashOutMultiplier?: number;
  profit?: number;
}

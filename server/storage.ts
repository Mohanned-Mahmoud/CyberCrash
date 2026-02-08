import { db } from "./db";
import { users, games, bets, type User, type InsertUser, type Game, type InsertGame, type Bet, type InsertBet } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  createUser(user: InsertUser): Promise<User>;
  getUser(id: number): Promise<User | undefined>;
  updateBalance(userId: number, newBalance: string): Promise<User>;

  // Game operations
  createGame(game: InsertGame): Promise<Game>;
  updateGameCrashPoint(gameId: number, crashPoint: string): Promise<void>;
  getRecentGames(limit: number): Promise<Game[]>;

  // Bet operations
  createBet(bet: InsertBet): Promise<Bet>;
  cashOutBet(betId: number, multiplier: string, profit: string): Promise<Bet>;
}

export class DatabaseStorage implements IStorage {
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateBalance(userId: number, newBalance: string): Promise<User> {
    const [user] = await db.update(users)
      .set({ balance: newBalance })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async createGame(game: InsertGame): Promise<Game> {
    const [newGame] = await db.insert(games).values(game).returning();
    return newGame;
  }

  async updateGameCrashPoint(gameId: number, crashPoint: string): Promise<void> {
    await db.update(games)
      .set({ crashPoint, endTime: new Date() })
      .where(eq(games.id, gameId));
  }

  async getRecentGames(limit: number): Promise<Game[]> {
    return await db.select()
      .from(games)
      .orderBy(desc(games.startTime))
      .limit(limit);
  }

  async createBet(bet: InsertBet): Promise<Bet> {
    const [newBet] = await db.insert(bets).values(bet).returning();
    return newBet;
  }

  async cashOutBet(betId: number, multiplier: string, profit: string): Promise<Bet> {
    const [updatedBet] = await db.update(bets)
      .set({
        cashOutMultiplier: multiplier,
        profit: profit,
        cashedOutAt: new Date()
      })
      .where(eq(bets.id, betId))
      .returning();
    return updatedBet;
  }
}

export const storage = new DatabaseStorage();

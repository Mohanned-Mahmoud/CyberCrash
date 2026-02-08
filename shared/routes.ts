import { z } from 'zod';
import { insertUserSchema, insertBetSchema } from './schema';

export const api = {
  users: {
    create: {
      method: 'POST' as const,
      path: '/api/users' as const,
      input: insertUserSchema,
      responses: {
        201: z.object({ id: z.number(), username: z.string(), balance: z.string() }),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/users/:id' as const,
      responses: {
        200: z.object({ id: z.number(), username: z.string(), balance: z.string() }),
        404: z.object({ message: z.string() }),
      },
    },
  },
  games: {
    recent: {
      method: 'GET' as const,
      path: '/api/games/recent' as const,
      responses: {
        200: z.array(z.object({ id: z.number(), crashPoint: z.string(), startTime: z.string().nullable() })),
      },
    },
  }
};

// WebSocket Events
export const ws = {
  client: {
    JOIN_GAME: 'join_game',       // { userId, betAmount }
    DISCONNECT_GAME: 'cash_out',  // { userId } (Renamed to match user's "DISCONNECT" button logic)
  },
  server: {
    GAME_STATE: 'game_state',     // GameState object (100ms broadcast)
    PLAYER_UPDATE: 'player_update', // List of PlayerState
    CRASH: 'crash',               // { crashPoint }
    GAME_END: 'game_end',
    GAME_START: 'game_start',
  }
};

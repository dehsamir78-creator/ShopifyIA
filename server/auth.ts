import { Request, Response, NextFunction } from 'express';
import { getUserById, getOrCreateDefaultGuestUser, UserRecord } from './db.js';

export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
}

// In-memory session store (token -> userId)
const sessions: Record<string, { userId: string; createdAt: number }> = {};

export function createSessionToken(userId: string): string {
  const token = `token_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  sessions[token] = { userId, createdAt: Date.now() };
  return token;
}

export function getUserByToken(token: string): UserRecord | null {
  const session = sessions[token];
  if (!session) return null;
  return getUserById(session.userId);
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.headers['x-session-token']) {
    token = req.headers['x-session-token'] as string;
  }

  if (token) {
    const user = getUserByToken(token);
    if (user) {
      req.user = user;
      return next();
    }
  }

  // Check custom header if provided by frontend
  const customUserId = req.headers['x-user-id'] as string;
  if (customUserId) {
    const user = getUserById(customUserId);
    if (user) {
      req.user = user;
      return next();
    }
  }

  // Fallback to default guest user
  req.user = getOrCreateDefaultGuestUser();
  next();
}

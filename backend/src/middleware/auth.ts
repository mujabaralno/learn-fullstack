import type { Request, Response, NextFunction } from "express";
import "express-session";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const userId = req.session.userId;

    if(!userId) {
        return res.status(401).json({ error: "Belum login" });
    }

    next()
}

import type { NextFunction, Request, Response } from "express";
import "express-session";
import { db } from "../prisma/db";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const userId = req.session.userId;

  if (!userId) {
    return res.status(401).json({ error: "Belum login" });
  }

  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = await db.orm.public.User.where({
    id: req.session.userId!,
  }).first();

  if(!user || user?.role === "user") {
    return res.status(403).json({error: "ANDA BUKAN ADMIN"})
  }

  next()
}

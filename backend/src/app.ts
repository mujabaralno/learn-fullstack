import express, { type Express, type Request, type Response } from "express";
import { createNoteSchema, createUserSchema } from "./validations/schema.js";
import { db } from "./prisma/db.js";
import bcrypt from "bcrypt";
import session from "express-session";
import { requireAuth } from "./middleware/auth.js";
import cors from 'cors'

const app: Express = express();

app.use(express.json());

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: false },
  }),
);

app.use(cors({ origin: "http://localhost:5173", credentials: true }))

app.post("/register", async (req: Request, res: Response) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json(parsed.error.issues);
  }

  const { email, password } = parsed.data;

  const existingEmail = await db.orm.public.User.where({
    email: parsed.data.email,
  }).first();

  if (existingEmail) {
    return res.status(409).json({ error: "Email sudah terdaftar" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const createUser = await db.orm.public.User.select("id", "email").create({
    email,
    passwordHash,
  });

  res.status(201).json(createUser);
});

app.post("/login", async (req: Request, res: Response) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json(parsed.error.issues);
  }

  const { email, password } = parsed.data;

  const user = await db.orm.public.User.where({ email: email }).first();
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Email atau password salah" });
  }

  req.session.userId = user.id;
  return res.status(200).json({ id: user.id, email: user.email });
});

app.get("/me", requireAuth, async (req: Request, res: Response) => {
  const user = await db.orm.public.User.select("id", "email")
    .where({ id: req.session.userId! })
    .first();

  if (!user) {
    return res.status(401).json({ error: "Belum login" });
  }

  return res.status(200).json(user);
});

app.post("/logout", (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Gagal logout" });
    }

    res.clearCookie("connect.sid");
    return res.status(200).json({ message: "Berhasil logout" });
  });
});

app.get("/notes", requireAuth, async (req: Request, res: Response) => {
  const notes = await db.orm.public.Note.where({
    authorId: req.session.userId!,
  }).all();
  res.json(notes);
});

app.post("/notes", requireAuth, async (req: Request, res: Response) => {
  const parsed = createNoteSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json(parsed.error.issues);
    return;
  }

  const note = await db.orm.public.Note.create({
    text: parsed.data.text,
    authorId: req.session.userId!,
  });
  res.status(201).json(note);
});

app.get("/notes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const note = await db.orm.public.Note.where({ id: id, authorId: req.session.userId! }).first();

  if (!note) {
    return res.status(404).json({ error: "Note Tidak Ditemukan" });
  }

  res.json(note);
});

app.delete("/notes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const note = await db.orm.public.Note.where({ id: id, authorId: req.session.userId! }).deleteFirst();

  if (!note) {
    return res.status(404).json({ message: "Data tidak ditemukan" });
  }

  return res.status(200).json({ message: "Data berhasil dihapus", data: note });
});

export default app;

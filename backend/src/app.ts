import express, { type Express, type Request, type Response } from "express";
import { createNoteSchema } from "./validations/schema.js";
import { db } from "./prisma/db.js";

const app: Express = express();

app.use(express.json());

app.get("/notes", async (_req: Request, res: Response) => {
  const notes = await db.orm.public.Note.all();
  res.json(notes);
});

app.post("/notes", async (req: Request, res: Response) => {
  const parsed = createNoteSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json(parsed.error.issues);
    return;
  }

  const note = await db.orm.public.Note.create({ text: parsed.data.text });
  res.status(201).json(note);
});

app.get("/notes/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const note = await db.orm.public.Note.where({ id }).first();

  if (!note) {
    return res.status(404).json({ error: "Note Tidak Ditemukan" });
  }

  res.json(note);
});

app.delete("/notes/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const note = await db.orm.public.Note.where({id}).deleteFirst();

  if (note?.id === -1) {
    return res.status(404).json({ message: "Data tidak ditemukan" });
  }

  return res
    .status(200)
    .json({ message: "Data berhasil dihapus", data: note });
});

export default app;

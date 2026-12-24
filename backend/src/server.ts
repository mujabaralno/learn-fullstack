import express, { type Express, type Request, type Response } from "express";
import { createNoteSchema } from "./validations/schema.js";

const app: Express = express();

const port = Number(process.env.PORT) || 3000;

app.use(express.json());

interface Note {
  id: number;
  text: string;
}

const notes: Note[] = [];

let nextId = 1;

app.get("/notes", (_req: Request, res: Response) => {
  res.json(notes);
});

app.post("/notes", (req: Request, res: Response) => {
  const parsed = createNoteSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json(parsed.error.issues);
    return;
  }

  const newNote: Note = { id: nextId++, text: parsed.data.text };
  notes.push(newNote);
  res.status(201).json(newNote);
});

app.get("/notes/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const note = notes.find((i) => i.id === id);

  if (!note) {
    return res.status(404).json({ error: "Note Tidak Ditemukan" });
  }

  res.json(note);
});

app.delete("/notes/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const note = notes.findIndex((d) => d.id === id);

  if (note === -1) {
    return res.status(404).json({ message: "Data tidak ditemukan" });
  }

  const [deleted] = notes.splice(note, 1);
  return res
    .status(200)
    .json({ message: "Data berhasil dihapus", data: deleted });
});

app.listen(port, () => {
  console.log(`app listening on port ${port}`);
});

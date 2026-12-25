import { Request, Response, Router } from "express";
import { db } from "../prisma/db";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { createFieldSchema } from "../validation/fieldsSchema";

const router = Router();

router.get("/fields", async (req: Request, res: Response) => {
  const getFields = await db.orm.public.Field.all();

  res.json(getFields);
});

router.get("/fields/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const getFields = await db.orm.public.Field.where({
    id: id,
  }).first();

  if (!getFields) {
    return res.status(404).json({ error: "Lapangan Tidak Ditemukan" });
  }

  res.json(getFields);
});

router.post("/fields", requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const parsed = createFieldSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(parsed.error.issues);
  }

  const { name, pricePerHour, description, imageUrl } = parsed.data;

  const existingName = await db.orm.public.Field.where({
    name: name
  }).first();

  if(existingName) {
    return res.status(409).json({error: "Nama lapangan sudah dipakai"})
  }

  const createField = await db.orm.public.Field.create({
    name: name,
    pricePerHour: pricePerHour,
    description: description,
    imageUrl: imageUrl,
  });

  res.status(201).json(createField);
});

export default router

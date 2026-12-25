import { Request, Response, Router } from "express";
import { createUserSchema, loginUserSchema } from "../validation/userSchema";
import { db } from "../prisma/db";
import bcrypt from "bcrypt";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  const parsed = createUserSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(parsed.error.issues);
  }

  const { email, password, name } = parsed.data;

  const existingEmail = await db.orm.public.User.where({
    email: email,
  }).first();

  if (existingEmail) {
    return res.status(409).json({ error: "Email sudah Terdaftar" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const createUser = await db.orm.public.User.select(
    "id",
    "email",
    "name",
  ).create({
    email,
    passwordHash,
    name,
  });

  res.status(201).json(createUser);
});

router.post("/login", async (req: Request, res: Response) => {
  const parsed = loginUserSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(parsed.error.issues);
  }

  const { email, password } = parsed.data;

  const user = await db.orm.public.User.where({
    email: email,
  }).first();

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Email atau Password Salah" });
  }

  req.session.userId = user.id;
  return res.status(200).json({ id: user.id, email: user.email });
});

router.post("/logout", async (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Gagal Logout" });
    }

    res.clearCookie("connect.sid");
    return res.status(200).json({ message: "Berhasil Logout" });
  });
});

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  const user = await db.orm.public.User.select("id", "email", "name")
    .where({
      id: req.session.userId!,
    })
    .first();

  if (!user) {
    return res.status(401).json({ error: "Anda belum login" });
  }

  return res.status(200).json(user);
});

export default router;

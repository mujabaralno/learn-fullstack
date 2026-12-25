import { Request, Response, Router } from "express";
import { db } from "../prisma/db";
import { requireAuth } from "../middleware/auth";
import { createBookingSchema } from "../validation/bookingSchema";
import { and } from "@prisma/orm-postgres/orm-client";

const router = Router();

router.post("/bookings", requireAuth, async (req: Request, res: Response) => {
  const parsed = createBookingSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(parsed.error.issues);
  }

  const { fieldId, startAt, endAt } = parsed.data;

  if (startAt >= endAt) {
    return res
      .status(400)
      .json({ error: "Waktu selesai harus setelah waktu mulai" });
  }

  const field = await db.orm.public.Field.where({
    id: fieldId,
  }).first();

  if (!field) {
    return res.status(404).json({ error: "Tidak ada lapangan" });
  }

  const conflict = await db.orm.public.Booking.where((b) =>
    and(b.fieldId.eq(fieldId), b.startAt.lt(endAt), b.endAt.gt(startAt)),
  ).first();

  if (conflict) {
    return res.status(409).json({ error: "Lapangan sudah dibooking" });
  }

  const createBooking = await db.orm.public.Booking.create({
    fieldId: fieldId,
    userId: req.session.userId!,
    startAt: startAt,
    endAt: endAt,
  })

  res.status(201).json(createBooking);
});

router.get("/bookings/me", requireAuth, async(req: Request, res: Response) => {
    const userId = req.session.userId

    if(!userId) {
        return res.status(404).json({error: "Tidak ada sesi"})
    }

    const booking = await db.orm.public.Booking.where({
        userId: userId!
    }).include("field").orderBy((b) => b.startAt.desc()).all()

    res.status(200).json(booking)
})

router.delete("/bookings/:id", requireAuth, async(req: Request, res: Response) => {
    const userId = req.session.userId
    const id = Number(req.params.id)

    const deleteBooking = await db.orm.public.Booking.where({
        id: id,
        userId: userId!
    }).deleteFirst()

    if(!deleteBooking) {
        return res.status(404).json({error: "Tidak ada data booking"})
    }

    res.status(200).json(deleteBooking)
})

export default router
import z from "zod"

export const createBookingSchema = z.object({
    fieldId: z.number().int().positive(),
    startAt: z.coerce.date(),
    endAt: z.coerce.date()
})
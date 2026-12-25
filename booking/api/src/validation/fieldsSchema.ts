import z from "zod";

export const createFieldSchema = z.object({
  name: z.string().min(1),
  pricePerHour: z.number().int().positive(),
  description: z.string().min(10),
  imageUrl: z.url(),
});

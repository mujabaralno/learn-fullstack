import z from "zod";

export const createNoteSchema = z.object({ text: z.string().trim().min(1) });

export const createUserSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

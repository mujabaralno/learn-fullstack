import z from "zod";

export const createUserSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  name: z.string().min(4),
});

export const loginUserSchema = z.object({
    email: z.email(),
    password: z.string().min(8)
})
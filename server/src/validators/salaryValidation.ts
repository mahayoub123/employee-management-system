import { z } from "zod";

export const createSalarySchema = z.object({
  employee: z
    .string()
    .refine((value) => /^[a-f\d]{24}$/i.test(value), "Invalid employee ID"),
  amount: z.number().positive(),
  currency: z.string().trim().length(3).default("USD"),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(2100),
});

export const updateSalaryStatusSchema = z.object({
  status: z.enum(["pending", "paid"]),
});

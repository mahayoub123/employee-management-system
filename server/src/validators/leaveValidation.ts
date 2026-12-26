import { z } from "zod";

const dateSchema = z
  .string()
  .refine(
    (value) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) &&
      new Date(`${value}T00:00:00.000Z`).toISOString().startsWith(value),
    "Invalid date format. Use YYYY-MM-DD",
  );

export const createLeaveSchema = z
  .object({
    leaveType: z.enum(["annual", "sick", "unpaid", "personal"]),
    startDate: dateSchema,
    endDate: dateSchema,
    reason: z.string().trim().min(3).max(1000),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be after or equal to start date",
    path: ["endDate"],
  });

export const reviewLeaveSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

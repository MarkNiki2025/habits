import { z } from "zod";

export const checkInDateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type CreateCheckInRequestDto = z.infer<typeof checkInDateSchema>;

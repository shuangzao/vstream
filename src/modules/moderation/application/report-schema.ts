import { z } from "zod";
export const reportSchema = z.object({
  reason: z.enum(["spam", "kekerasan", "pornografi", "hak-cipta", "penipuan", "lainnya"]),
  description: z.string().trim().max(1000).default(""),
});

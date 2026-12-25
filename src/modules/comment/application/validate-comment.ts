import { z } from "zod";
export const commentSchema = z.object({
  content: z.string().trim().min(1, "Komentar tidak boleh kosong").max(2000),
});

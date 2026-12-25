import { z } from "zod";
export const emailSchema = z.string().email("Email tidak valid");
export const passwordSchema = z.string().min(8, "Kata sandi minimal 8 karakter");
export const videoTitleSchema = z.string().trim().min(3, "Judul minimal 3 karakter").max(120);

import { z } from "zod";

export const UnitNameSchema = z.enum(["csgo.service", "discord-bot.service"]);
export type UnitName = z.infer<typeof UnitNameSchema>;

export const LogQuerySchema = z.object({
  unit: UnitNameSchema,
  limit: z.coerce.number().int().min(10).max(2000).default(200),
  since: z.string().datetime().optional(),
});
export type LogQuery = z.infer<typeof LogQuerySchema>;


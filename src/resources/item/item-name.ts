import { z } from "zod";

export const itemNameSchema = z.string().min(1).max(255);

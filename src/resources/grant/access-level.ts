import { z } from "zod";

export const accessLevelSchema = z.enum(["read", "comment", "edit"]);

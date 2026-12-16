import { z } from "zod";

export const itemTypeSchema = z.enum(["folder", "document"]);

import { z } from "zod";

export const teamRoleSchema = z.enum(["admin", "member"]);

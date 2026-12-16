export type NewGrantee =
  { email: string; type: "user" } | { teamId: string; type: "team" };

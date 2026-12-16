export type Grantee =
  | { displayName: string; email: string; type: "user"; userId: string }
  | { name: string; teamId: string; type: "team" };

export interface TeamMemberResource {
  displayName: string;
  email: string;
  role: "admin" | "member";
  userId: string;
}

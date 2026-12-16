export interface NewUser {
  displayName: string;
  email: string;
  isAccountAdmin?: boolean;
  mustChangePassword: boolean;
  passwordHash: string;
}

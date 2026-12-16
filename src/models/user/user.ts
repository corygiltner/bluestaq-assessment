export interface User {
  createdAt: Date;
  displayName: string;
  email: string;
  id: string;
  isAccountAdmin: boolean;
  mustChangePassword: boolean;
  updatedAt: Date;
}

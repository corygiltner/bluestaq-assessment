export interface NewUser {
  displayName: string;
  email: string;
  isAccountAdmin?: boolean;
  mustChangePassword: boolean;
  passwordHash: string;
}

export interface User {
  createdAt: Date;
  displayName: string;
  email: string;
  id: string;
  isAccountAdmin: boolean;
  mustChangePassword: boolean;
  updatedAt: Date;
}

// Kept apart from User so that returning a User can never leak the hash.
export interface UserCredentials {
  passwordHash: string;
  userId: string;
}

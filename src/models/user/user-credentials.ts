// Kept apart from User so that returning a User can never leak the hash.
export interface UserCredentials {
  passwordHash: string;
  userId: string;
}

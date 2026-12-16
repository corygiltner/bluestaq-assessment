// Services and middleware throw these. The error handler maps each category
// to one HTTP status, so nothing that throws needs to know about HTTP.
export abstract class AppError extends Error {}

export class BadRequestError extends AppError {}
export class ConflictError extends AppError {}
export class ForbiddenError extends AppError {}
export class NotFoundError extends AppError {}
export class UnauthorizedError extends AppError {}

export class EmailInUseError extends ConflictError {
  constructor() {
    super("The email is already in use.");
  }
}

export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super("The email or the password is wrong.");
  }
}

export class InvalidTokenError extends UnauthorizedError {
  constructor() {
    super("The access token is missing, invalid or expired.");
  }
}

export class PasswordChangeRequiredError extends ForbiddenError {
  constructor() {
    super("Replace your temporary password first.");
  }
}

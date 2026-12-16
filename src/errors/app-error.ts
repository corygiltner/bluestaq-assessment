// Services and middleware throw these. The error handler maps each category
// to one HTTP status, so nothing that throws needs to know about HTTP.
export abstract class AppError extends Error {}

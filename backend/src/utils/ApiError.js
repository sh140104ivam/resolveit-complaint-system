// Error with an HTTP status code. Throw it anywhere; the global error handler turns it into JSON.
export default class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

// Small helper so route code can do: throw new HttpError(404, 'Product not found')
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
module.exports = HttpError;

const HttpError = require('../utils/httpError');

// Unknown route. Mounted after all routers.
function notFound(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// One JSON shape for every error: { error: { status, message, details? } }
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  let details = err.details;

  if (err.name === 'ValidationError') {                 // Mongoose schema validation
    status = 400; message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {                // wrong type for a field
    status = 400; message = `Invalid value for "${err.path}"`;
  } else if (err.code === 11000) {                      // unique index (e.g. product name)
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists`;
  } else if (err.type === 'entity.parse.failed') {      // broken JSON body
    status = 400; message = 'Request body is not valid JSON';
  }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === 'production') message = 'Internal server error';
  }
  res.status(status).json({ error: { status, message, ...(details && { details }) } });
}
module.exports = { notFound, errorHandler };

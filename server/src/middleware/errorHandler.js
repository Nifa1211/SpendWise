class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const notFound = (req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') err = new ApiError(400, 'Malformed JSON body');
  if (err.name === 'CastError') err = new ApiError(400, 'Invalid id');
  if (err.name === 'ValidationError') err = new ApiError(400, 'Validation failed', Object.values(err.errors).map((e) => e.message));

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
    ...(err.details && { details: err.details }),
  });
};

module.exports = { ApiError, notFound, errorHandler };

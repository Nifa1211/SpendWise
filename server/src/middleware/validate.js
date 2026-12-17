const mongoose = require('mongoose');
const { ApiError } = require('./errorHandler');

// validate(schema, 'body' | 'query') -> parsed data is placed on req.valid[source]
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => `${i.path.join('.') || source}: ${i.message}`);
    return next(new ApiError(400, 'Validation failed', details));
  }
  req.valid = { ...req.valid, [source]: result.data };
  next();
};

const validateId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : next(new ApiError(400, 'Invalid id'));

module.exports = { validate, validateId };

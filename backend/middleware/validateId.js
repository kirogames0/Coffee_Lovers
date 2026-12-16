const mongoose = require('mongoose');
const HttpError = require('../utils/httpError');

// Rejects a malformed :id with a clean 400 before it ever reaches MongoDB.
module.exports = function validateId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new HttpError(400, `"${req.params.id}" is not a valid id`));
  }
  next();
};

const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};
const errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({
    message: status === 500 ? 'An unexpected server error occurred' : err.message
  });
};
module.exports = { notFound, errorHandler };

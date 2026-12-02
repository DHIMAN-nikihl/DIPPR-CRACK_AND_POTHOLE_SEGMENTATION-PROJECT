// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const isAppError = Boolean(err.status);
  const status = isAppError ? err.status : 500;
  const code = isAppError ? err.code : 'PROCESSING_FAILED';
  const message = isAppError ? err.message : 'Image processing failed.';
  if (!isAppError) console.error(err);
  res.status(status).json({ status: 'error', error: { code, message } });
}

module.exports = { errorHandler };

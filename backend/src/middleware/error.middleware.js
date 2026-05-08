const response = require('../utils/response');

module.exports = (err, req, res, next) => {
  //  Handle CSRF errors first
  if (err.code === 'EBADCSRFTOKEN') {
    return response.error(res, 'Invalid CSRF token', 403);
  }

  console.error(' Error:', err);

  // If headers already sent, delegate to default handler
  if (res.headersSent) {
    return next(err);
  }

  const isDev = process.env.NODE_ENV !== 'production';

  return response.error(
    res,
    'Internal Server Error',
    500,
    isDev ? err.message : undefined // hide details in production
  );
};
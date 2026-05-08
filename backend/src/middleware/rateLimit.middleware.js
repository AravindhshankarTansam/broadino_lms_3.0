const rateLimit = require('express-rate-limit');

// Global limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // increase limit
  skip: (req) => {
    return req.path.startsWith('/material/file');
  }
});

// Login limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many login attempts, try later',
  },
});

module.exports = {
  globalLimiter,
  loginLimiter,
};
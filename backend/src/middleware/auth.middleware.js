const response = require('../utils/response');

const INACTIVITY_LIMIT = 20 * 60 * 1000;

module.exports = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return response.error(res, 'Unauthorized', 401);
  }

  const now = Date.now();

  if (req.session.lastActivity && now - req.session.lastActivity > INACTIVITY_LIMIT) {
    req.session.destroy();
    return response.error(res, 'Session expired due to inactivity', 401);
  }

  req.session.lastActivity = now;

  //  IMPORTANT
  req.user = req.session.user;

  next();
};
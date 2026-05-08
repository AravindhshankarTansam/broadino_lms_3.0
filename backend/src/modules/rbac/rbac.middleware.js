const response = require('../../utils/response');

class RBACMiddleware {
  checkRole(requiredRole) {
    return (req, res, next) => {
      if (!req.session.user) {
        return response.error(res, 'Not authenticated', 401);
      }

      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      if (!roles.includes(req.session.user.role)) {
        return response.error(res, 'Forbidden: Insufficient permissions', 403);
      }

      next();
    };
  }
}

module.exports = new RBACMiddleware();

const authService = require('./auth.service');
const response = require('../../utils/response');

class AuthController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await authService.login(email, password);

      //  Regenerate session (IMPORTANT)
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regenerate error:', err);
          return response.error(res, 'Session creation failed', 500);
        }

        //  Store user data
        req.session.user = {
          id: user.id,
          role: user.role,
          email: user.email,
          username: user.username,
          name: user.name,
          registerNo: user.registerNo,
          organization: user.organization,
          institution: user.institution,
        };

        // Optional: fingerprint (basic hijack protection)
        req.session.userAgent = req.headers['user-agent'];

        // Save session
        req.session.save((err) => {
          if (err) {
            console.error('Session save error:', err);
            return response.error(res, 'Session save failed', 500);
          }

          //  Send CSRF token to frontend
          return res.json({
          success: true,
          message: 'Login successful',
          data: req.session.user,
        });
        });
      });
    } catch (err) {
      return response.error(res, err.message, 401);
    }
  }

  async logout(req, res) {
    if (!req.session) {
      return response.success(res, null, 'Already logged out');
    }

    req.session.destroy((err) => {
      if (err) {
        console.error('Session destruction error:', err);
        return response.error(res, 'Logout failed', 500);
      }

      res.clearCookie('broadino.sid', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
      });

      return response.success(res, null, 'Logged out successfully');
    });
  }

  async me(req, res) {
    if (req.session?.user) {
      return response.success(res, req.session.user);
    }
    return response.error(res, 'Not authenticated', 401);
  }
}

module.exports = new AuthController();
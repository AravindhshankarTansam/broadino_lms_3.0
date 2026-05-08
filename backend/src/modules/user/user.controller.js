const userService = require('./user.service');
const response = require('../../utils/response');

class UserController {
  async create(req, res) {
    try {
      const { email, password, role } = req.body;
      const newUser = await userService.createUser({ email, password, role });

      // Exclude password from response
      const { passwordHash, ...userWithoutPassword } = newUser;
      return response.success(res, userWithoutPassword, 'User created successfully', 201);
    } catch (err) {
      return response.error(res, err.message, 400);
    }
  }

  async getProfile(req, res) {
    try {
      const user = req.session.user;
      if (!user) {
        return response.error(res, 'Not authenticated', 401);
      }
      return response.success(res, user);
    } catch (err) {
      return response.error(res, err.message);
    }
  }
}

module.exports = new UserController();

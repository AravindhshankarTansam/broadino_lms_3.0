const userRepository = require('./user.repository');
const { hashPassword } = require('../../utils/crypto');
const crypto = require('crypto');

class UserService {
  async createUser(userData) {
    const { email, password, role } = userData;

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    //  hash like frontend
    const shaPassword = crypto
      .createHash('sha256')
      .update(password)
      .digest('hex');

    const passwordHash = await hashPassword(shaPassword);

    return userRepository.create({
      email,
      passwordHash,
      role: role || 'user',
    });
  }

  async getUserByEmail(email) {
    return userRepository.findByEmail(email);
  }

  async getUserById(id) {
    return userRepository.findById(id);
  }
}

module.exports = new UserService();
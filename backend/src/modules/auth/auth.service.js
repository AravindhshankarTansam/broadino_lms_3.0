const userService = require('../user/user.service');
const { comparePassword } = require('../../utils/crypto');
const crypto = require('crypto');   

class AuthService {
  async login(email, password) {
    let user = await userService.getUserByEmail(email);
    if (!user) {
      const { AppDataSource } = require('../../config/db');
      const orgUsers = await AppDataSource.query(
        `SELECT ou.*, o.name as organization_name, i.name as institution_name 
         FROM org_users ou
         LEFT JOIN organizations o ON ou.organization_id = o.id
         LEFT JOIN institutions i ON ou.institution_id = i.id
         WHERE ou.email = ? OR ou.registerNo = ?`,
        [email, email]
      );
      if (orgUsers.length > 0) {
        const u = orgUsers[0];
        // Format to match the expected structure
        user = {
          ...u,
          organization: u.organization_name ? { id: u.organization_id, name: u.organization_name } : null,
          institution: u.institution_name ? { id: u.institution_id, name: u.institution_name } : null
        };
      }
    }

    if (!user) {
      throw new Error('Invalid credentials');
    }

    
    const shaPassword = crypto
      .createHash('sha256')
      .update(password)     
      .digest('hex');

    let isPasswordValid = await comparePassword(
      shaPassword,         
      user.passwordHash
    );

    // Fallback: Check original password from frontend directly (single-hash)
    if (!isPasswordValid) {
      isPasswordValid = await comparePassword(
        password,
        user.passwordHash
      );
    }

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

module.exports = new AuthService();
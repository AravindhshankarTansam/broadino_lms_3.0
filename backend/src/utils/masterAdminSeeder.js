const userService = require('../modules/user/user.service');
const crypto = require('crypto');

const seedMasterAdmin = async () => {
  const adminEmail = 'admin@broadino.com';
  const existingAdmin = await userService.getUserByEmail(adminEmail);

  if (!existingAdmin) {
    console.log(' Seeding Master Admin...');

    try {
      //  hash like frontend
      const shaPassword = crypto
        .createHash('sha256')
        .update('admin123')
        .digest('hex');

      await userService.createUser({
        email: adminEmail,
        password: shaPassword, //  pass SHA256 version
        role: 'superadmin',
        username: 'Master Admin',
        phoneNumber: '1234567890',
      });

      console.log(' Master Admin created: admin@broadino.com / admin123');
    } catch (err) {
      console.error(' Failed to seed Master Admin:', err.message);
    }
  } else {
    console.log(' Master Admin already exists');
  }
};

module.exports = seedMasterAdmin;
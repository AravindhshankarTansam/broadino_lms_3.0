const { AppDataSource } = require('../../config/db');

class UserRepository {
  constructor() {
    this.repo = AppDataSource.getRepository('User');
  }

  async findByEmail(email) {
    return this.repo.findOneBy({ email });
  }

  async findById(id) {
    return this.repo.findOneBy({ id });
  }

  async create(userData) {
    const user = this.repo.create(userData);
    return this.repo.save(user);
  }

  async exists(email) {
    const count = await this.repo.countBy({ email });
    return count > 0;
  }
}

module.exports = new UserRepository();

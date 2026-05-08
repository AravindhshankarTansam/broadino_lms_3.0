require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3001,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'broadino_2_0',
  },
  sessionSecret: process.env.SESSION_SECRET || 'fallback-secret',
  isDev: process.env.NODE_ENV !== 'production',
};

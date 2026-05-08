const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const env = require('./env');

const options = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  clearExpired: true,
  checkExpirationInterval: 900000, 
  expiration: 86400000, 
  createDatabaseTable: true, 
};

const sessionStore = new MySQLStore(options);

const sessionConfig = {
  store: sessionStore,
  secret: env.sessionSecret,
  resave: true, 
  saveUninitialized: true, 
  name: 'broadino.sid',
  cookie: {
    httpOnly: true,
    secure: false, 
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24, 
  },
};

module.exports = session(sessionConfig);

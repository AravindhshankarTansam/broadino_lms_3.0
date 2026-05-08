const { DataSource } = require('typeorm');
const env = require('./env');
const path = require('path');
const entitiesPath = [path.join(__dirname, '..', 'entities', '**', '*.js')];

const AppDataSource = new DataSource({
  type: 'mysql',
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,

  synchronize: false, 
  logging: false, 

  entities: entitiesPath,

  
  extra: {
    connectionLimit: 10,
  },
});

const connectDB = async () => {
  try {
   
    const mysql = require('mysql2/promise');

    const connection = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
    });

    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.name}\`;`
    );

    await connection.end();

  
    await AppDataSource.initialize();


    console.log(` Database connected successfully: ${env.db.name}`);
    console.log(` Entities loaded: ${AppDataSource.entityMetadatas.length}`);
    console.log(AppDataSource.entityMetadatas.map(e => e.name));

    return AppDataSource;
  } catch (error) {
    console.error(' Database connection error:', error);
    process.exit(1);
  }
};

module.exports = { AppDataSource, connectDB };
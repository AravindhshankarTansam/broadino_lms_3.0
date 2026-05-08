const app = require('./app');
const env = require('./config/env');
const { connectDB, AppDataSource } = require('./config/db');
const seedMasterAdmin = require('./utils/masterAdminSeeder');
const { LessThan } = require("typeorm");

const bootstrap = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Token Cleanup Job ( ADD THIS HERE)
    const TokenRepo = AppDataSource.getRepository("FileAccessToken");

    // run once on startup
    await TokenRepo.delete({
      expires_at: LessThan(new Date()),
    });

    // run every 10 minutes
    setInterval(async () => {
      try {
        await TokenRepo.delete({
          expires_at: LessThan(new Date()),
        });
        console.log("Expired tokens cleaned");
      } catch (err) {
        console.error("Token cleanup error:", err);
      }
    }, 10 * 60 * 1000);

    // 3. Master Admin Seeder
    await seedMasterAdmin();

    // 4. Start Server
    app.listen(env.port, () => {
      console.log(` Modular Backend running on http://localhost:${env.port}`);
    });

  } catch (err) {
    console.error(' Failed to start server:', err);
    process.exit(1);
  }
};

bootstrap();
const { AppDataSource } = require('../config/db');

async function migrate() {
  try {
    console.log('🚀 Starting migration: org_users.course_id -> enrollments');
    
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    const queryRunner = AppDataSource.createQueryRunner();
    
    // Check if course_id column still exists in org_users
    const table = await queryRunner.getTable('org_users');
    const hasCourseId = table.columns.some(c => c.name === 'course_id');

    if (!hasCourseId) {
      console.log('ℹ️ course_id column already removed from org_users. Checking if data was already migrated...');
      await queryRunner.release();
      return;
    }

    // Get all users with a course assigned
    const usersWithCourses = await AppDataSource.query(
      'SELECT id, course_id FROM org_users WHERE course_id IS NOT NULL'
    );

    console.log(`📊 Found ${usersWithCourses.length} users with assigned courses.`);

    let migratedCount = 0;
    for (const user of usersWithCourses) {
      try {
        // Insert into enrollments (ignoring duplicates if any)
        await AppDataSource.query(
          'INSERT IGNORE INTO enrollments (user_id, course_id, status, type, createdAt) VALUES (?, ?, ?, ?, NOW())',
          [user.id, user.course_id, 'active', 'assigned']
        );
        migratedCount++;
      } catch (err) {
        console.error(`❌ Failed to migrate user ${user.id}:`, err.message);
      }
    }

    console.log(`✅ Successfully migrated ${migratedCount} enrollments.`);
    
    // Note: We don't drop the column here, TypeORM synchronize will do it eventually 
    // or the user can do it manually after verifying.
    
    await queryRunner.release();
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

migrate();

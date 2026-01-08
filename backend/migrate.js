const fs = require('fs');
const pool = require('./config/database');

const runMigration = async () => {
  try {
    console.log('Running migrations...');

    const migrations = [
      './db/add-completed-at.sql',
      './db/add-due-date.sql',
      './db/add-friendships.sql',
      './db/add-messages.sql',
    ];

    for (const path of migrations) {
      console.log(`Applying: ${path}`);
      const sql = fs.readFileSync(path, 'utf8');
      await pool.query(sql);
    }

    console.log('✅ All migrations completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
};

runMigration();

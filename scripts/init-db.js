const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

const initDatabase = async () => {
  try {
    console.log('🔄 Initializing database...');
    
    // Read SQL file
    const sqlFile = path.join(__dirname, '../config/db-init.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Execute SQL
    await pool.query(sql);
    
    console.log('✅ Database initialized successfully!');
    console.log('📋 Tables created:');
    console.log('   - users');
    console.log('   - patients');
    console.log('   - doctors');
    console.log('   - patient_doctor_mappings');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

// Run if called directly
if (require.main === module) {
  initDatabase();
}

module.exports = initDatabase;

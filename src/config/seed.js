require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('./db');

const seed = async () => {
  const client = await pool.connect();
  try {
    const passwordHash = await bcrypt.hash('password123', 10);

    // Seed principal
    await client.query(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES ('Principal Admin', 'principal@school.com', $1, 'principal')
      ON CONFLICT (email) DO NOTHING;
    `, [passwordHash]);

    // Seed teachers
    const teachers = [
      { name: 'Teacher One', email: 'teacher1@school.com' },
      { name: 'Teacher Two', email: 'teacher2@school.com' },
      { name: 'Teacher Three', email: 'teacher3@school.com' },
    ];

    for (const teacher of teachers) {
      await client.query(`
        INSERT INTO users (name, email, password_hash, role)
        VALUES ($1, $2, $3, 'teacher')
        ON CONFLICT (email) DO NOTHING;
      `, [teacher.name, teacher.email, passwordHash]);
    }

    console.log('✅ Seed completed successfully');
    console.log('📋 Default credentials (password: password123):');
    console.log('   Principal: principal@school.com');
    console.log('   Teacher 1: teacher1@school.com');
    console.log('   Teacher 2: teacher2@school.com');
    console.log('   Teacher 3: teacher3@school.com');
  } catch (err) {
    console.error('❌ Seed failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

seed().catch(console.error);

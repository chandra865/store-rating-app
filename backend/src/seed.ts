/**
 * Seed script - creates an initial admin user.
 * Run after the backend starts:
 *   npx ts-node src/seed.ts
 * OR set SEED_ON_START=true in env and call from main.ts
 */

import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

async function seed() {
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'postgres',
    database: process.env.DB_NAME || 'store_rating',
    synchronize: false,
  });

  await ds.initialize();

  const adminEmail = 'admin@ratestore.com';
  const existing = await ds.query(`SELECT id FROM users WHERE email = $1`, [adminEmail]);

  if (existing.length === 0) {
    const hashed = await bcrypt.hash('Admin@123', 10);
    await ds.query(
      `INSERT INTO users (id, name, email, password, address, role, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())`,
      [
        'System Administrator Account',  // 26 chars — passes min 20
        adminEmail,
        hashed,
        '123 Admin Street, Platform HQ',
        'admin',
      ]
    );
    console.log('✅ Admin user created:');
    console.log('   Email:    admin@ratestore.com');
    console.log('   Password: Admin@123');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  await ds.destroy();
}

seed().catch(console.error);

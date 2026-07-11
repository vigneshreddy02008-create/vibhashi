import "dotenv/config";
import process from "node:process";
import { Pool } from "pg";
import { hash } from "bcryptjs";

async function main() {
  console.log("🌱 Seeding database...");

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  const hashedPassword = await hash("admin123", 12);

  // Admin user with all permissions
  const adminPermissions = {
    dashboard: true,
    billing: true,
    products: true,
    customers: true,
    invoices: true,
    coupons: true,
    inventory: true,
    reports: true,
    settings: true,
    team: true,
  };

  const result = await pool.query(
    `INSERT INTO "User" (id, email, name, password, role, "isActive", permissions, "createdAt", "updatedAt")
     VALUES (gen_random_uuid(), 'admin@vibhashi.com', 'Admin', $1, 'admin', true, $2::jsonb, NOW(), NOW())
     ON CONFLICT (email) DO UPDATE SET name = 'Admin', permissions = $2::jsonb RETURNING id, email`,
    [hashedPassword, JSON.stringify(adminPermissions)]
  );

  console.log(`✅ Admin user created: ${result.rows[0].email}`);
  console.log("   Email:    admin@vibhashi.com");
  console.log("   Password: admin123");

  await pool.end();
}

main().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
